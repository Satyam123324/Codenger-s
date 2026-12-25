import { cupRoutes } from './cup.js';
import { currentRound, Acceptance, standings } from './arena.js';
import fs from 'node:fs';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Video, Problem, Post, Article, Question } from './models.js';
import { runCode } from './runner.js';

const r = Router();
const load = (f) => JSON.parse(fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'));
const BANK = load('bank.json');   // the 550 question list, in order
const LINKS = load('links.json'); // judged problem title -> question numbers it covers
const secret = () => process.env.JWT_SECRET || 'dev-secret';
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, secret(), { expiresIn: '7d' });
const wrap = (f) => (req, res) => f(req, res).catch((e) => res.status(500).json({ error: process.env.NODE_ENV === 'production' ? 'Request failed' : e.message }));
const token = (req) => (req.headers.authorization || '').replace('Bearer ', '');
const auth = (req, res, next) => {
  try { req.user = jwt.verify(token(req), secret()); next(); }
  catch { res.status(401).json({ error: 'Please log in first' }); }
};
const optionalAuth = (req, res, next) => {
  try { req.user = jwt.verify(token(req), secret()); } catch { /* guest */ }
  next();
};
const admin = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' }));
const pub = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role,
  solved: u.solved, bookmarks: u.bookmarks, bankDone: u.bankDone, days: u.days, plan: u.plan || null, quiz: u.quiz,
});
const markDay = (uid, day) => /^\d{4}-\d{2}-\d{2}$/.test(day || '') && User.findByIdAndUpdate(uid, { $addToSet: { days: day } });

cupRoutes(r, auth, optionalAuth, wrap);

// ---- auth ----
r.post('/auth/register', wrap(async (req, res) => {
  const name = typeof req.body.name==='string' ? req.body.name.trim() : '';
  const email = typeof req.body.email==='string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body.password;
  if(name.length>60 || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password!=='string' || Buffer.byteLength(password)>72)
    return res.status(400).json({error:'Check your name, email address and password (maximum 72 bytes).'});
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email and a 6+ character password are required' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ error: 'Email already registered' });
  const role = process.env.NODE_ENV !== 'production' && email.toLowerCase() === (process.env.ADMIN_EMAIL || '').toLowerCase() ? 'admin' : 'user';
  const u = await User.create({ name, email: email.toLowerCase(), password: await bcrypt.hash(password, 10), role });
  res.json({ token: sign(u), user: pub(u) });
}));
r.post('/auth/login', wrap(async (req, res) => {
  if (typeof req.body.email !== 'string' || typeof req.body.password !== 'string') return res.status(400).json({error:'Enter an email and password.'});
  const u = await User.findOne({ email: req.body.email.trim().toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) return res.status(400).json({ error: 'Wrong email or password' });
  res.json({ token: sign(u), user: pub(u) });
}));
r.get('/me', auth, wrap(async (req, res) => res.json(pub(await User.findById(req.user.id)))));
r.put('/me/plan', auth, wrap(async (req, res) => {
  const { goal, hours, weeks } = req.body;
  const plan = { goal: String(goal).slice(0, 40), hours: Math.min(60, Math.max(1, +hours || 10)), weeks: Math.min(24, Math.max(2, +weeks || 8)) };
  await User.findByIdAndUpdate(req.user.id, { plan });
  res.json(plan);
}));

// ---- videos and articles (admin uploads study material) ----
for (const [path, Model] of [['videos', Video], ['articles', Article]]) {
  r.get('/' + path, wrap(async (_, res) => res.json(await Model.find().sort('-createdAt'))));
  r.post('/' + path, auth, admin, wrap(async (req, res) => res.json(await Model.create(req.body))));
  r.delete(`/${path}/:id`, auth, admin, wrap(async (req, res) => { await Model.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));
}

// ---- problems ----
r.get('/problems', wrap(async (_, res) => res.json(await Problem.find().select('title level tag source company').sort('_id'))));
r.get('/problems/:id', wrap(async (req, res) => {
  const p = req.previewProblem || await Problem.findById(req.params.id).lean();
  if (!p) return res.status(404).json({ error: 'Problem not found' });
  const { tests, ...rest } = p;
  res.json({ ...rest, sample: tests[0], total: tests.length });
}));
r.get('/potd', wrap(async (_, res) => {
  const ps = await Problem.find().select('title level tag source company').sort('_id');
  res.json(ps[Math.floor(Date.now() / 864e5) % ps.length] || null);
}));
r.get('/arena', wrap(async (_, res) => {
  const event = await currentRound(Date.now());
  const rows = await Acceptance.find({ round: event.round }).populate('user', 'name').lean();
  res.set('Cache-Control', 'no-store').json({ ...event, players: standings(rows) });
}));
r.post('/problems/:id/run', optionalAuth, wrap(async (req, res) => {
  const received = Date.now();
  const { language, code, day, round } = req.body;
  let task;
  if (round !== undefined) {
    if (req.previewProblem) return res.status(503).json({error:'Ranked play is not available yet.'});
    if (!req.user) return res.status(401).json({ error: 'Log in to compete' });
    const event = await currentRound(received);
    task = event.problems.find(p => String(p._id) === req.params.id);
    if (round !== event.round || !task) return res.status(409).json({ error: 'Round closed. Return to the arena.' });
  }
  if (typeof code !== "string" || !code || code.length > 20000) return res.status(400).json({ error: 'Code is empty or too long' });
  const p = req.previewProblem || await Problem.findById(req.params.id);
  if (!p) return res.status(404).json({ error: 'Problem not found' });
  const out = await runCode(language, code, p.tests.map((t) => t.input));
  if (out.error) return res.json({ error: out.error });
  const tests = out.results.map((o, i) => {
    const clean = (t) => t.replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd()).join('\n').trim();
    const expected = clean(p.tests[i].output);
    const got = clean(o.stdout);
    const msg = o.timedOut ? 'Time limit exceeded (3 seconds)' : o.code !== 0 ? (o.stderr || 'Runtime error').slice(0, 400) : null;
    const sample = i === 0;
    return { ok: !msg && got === expected, sample, msg: sample || !msg ? msg : o.timedOut ? 'Time limit exceeded' : 'Runtime error', input: sample ? p.tests[i].input.trim() : undefined, expected: sample ? expected : undefined, got: sample ? got : undefined };
  });
  const passed = tests.length > 0 && tests.every((t) => t.ok);
  if (passed && req.user) {
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { solved: p._id, ...(LINKS[p.title] && { bankDone: { $each: LINKS[p.title] } }) } });
    await markDay(req.user.id, day);
  }
  if (passed && task) {
    const key = { round, user: req.user.id, problem: req.params.id };
    await Acceptance.updateOne(key, { $setOnInsert: { points: task.points }, $min: { time: received } }, { upsert: true });
  }
  res.json({ tests, passed, scored: Boolean(passed && task) });
}));
r.post('/problems/:id/bookmark', auth, wrap(async (req, res) => {
  const u = await User.findById(req.user.id);
  const i = u.bookmarks.findIndex((b) => String(b) === req.params.id);
  i >= 0 ? u.bookmarks.splice(i, 1) : u.bookmarks.push(req.params.id);
  await u.save();
  res.json({ ok: true });
}));
r.get('/notes/:pid', auth, wrap(async (req, res) => res.json({ text: (await User.findById(req.user.id)).notes.get(req.params.pid) || '' })));
r.put('/notes/:pid', auth, wrap(async (req, res) => {
  const u = await User.findById(req.user.id);
  u.notes.set(req.params.pid, String(req.body.text || '').slice(0, 5000));
  await u.save();
  res.json({ ok: true });
}));
r.post('/compile', optionalAuth, wrap(async (req, res) => {
  const { language, code, input = '' } = req.body;
  if (typeof code !== "string" || !code || code.length > 20000) return res.status(400).json({ error: 'Code is empty or too long' });
  const out = await runCode(language, code, [String(input).slice(0, 5000)]);
  if (out.error) return res.json({ error: out.error });
  const o = out.results[0];
  res.json({ stdout: o.stdout, stderr: o.stderr, timedOut: o.timedOut, code: o.code });
}));
r.get('/leaderboard', wrap(async (_, res) => res.json(await User.aggregate([
  { $project: { name: 1, count: { $size: '$solved' } } }, { $sort: { count: -1 } }, { $limit: 10 },
]))));

// ---- mock test ----
r.get('/quiz', wrap(async (req, res) => res.json(req.previewQuiz ? req.previewQuiz.map(({_id,q,options,topic})=>({_id,q,options,topic})) : await Question.find().select('q options topic'))));
r.post('/quiz/submit', optionalAuth, wrap(async (req, res) => {
  const qs = req.previewQuiz || await Question.find();
  const a = req.body.answers || {};
  const detail = qs.map((q) => ({ id: q._id, q: q.q, options: q.options, correct: q.answer, mine: a[q._id] ?? null, why: q.why }));
  const score = detail.filter((d) => d.mine === d.correct).length;
  if (req.user) {
    await User.findByIdAndUpdate(req.user.id, { $push: { quiz: { score, total: qs.length } } });
    await markDay(req.user.id, req.body.day);
  }
  res.json({ score, total: qs.length, detail });
}));

// ---- question bank (the 550 question list) ----
r.get('/bank', wrap(async (req, res) => {
  const probs = req.previewPool || await Problem.find({ title: { $in: Object.keys(LINKS) } }).select('title');
  const byTitle = Object.fromEntries(probs.map((p) => [p.title, String(p._id)]));
  const byNumber = {};
  for (const [title, nums] of Object.entries(LINKS)) for (const n of nums) if (byTitle[title] && !byNumber[n]) byNumber[n] = byTitle[title];
  res.json({ topics: BANK.topics, items: BANK.items.map((i) => ({ ...i, problem: byNumber[i.n] || null })) });
}));
r.post('/bank/:n/toggle', auth, wrap(async (req, res) => {
  const n = +req.params.n;
  if (!(n >= 1 && n <= BANK.items.length)) return res.status(400).json({ error: 'Unknown question' });
  const u = await User.findById(req.user.id);
  const i = u.bankDone.indexOf(n);
  i >= 0 ? u.bankDone.splice(i, 1) : u.bankDone.push(n);
  await u.save();
  res.json({ bankDone: u.bankDone });
}));

// ---- community ----
const TAGS = ['Update', 'Interview', 'Doubt'];
r.get('/posts', wrap(async (_, res) => res.json(await Post.find().sort('-createdAt').limit(50).populate('author', 'name role'))));
r.post('/posts', auth, wrap(async (req, res) => {
  if (!req.body.text?.trim()) return res.status(400).json({ error: 'Write something first' });
  const tag = TAGS.includes(req.body.tag) ? req.body.tag : 'Update';
  res.json(await Post.create({ author: req.user.id, text: req.body.text.trim().slice(0, 500), tag }));
}));
r.post('/posts/:id/like', auth, wrap(async (req, res) => {
  const p = await Post.findById(req.params.id);
  const i = p.likes.findIndex((l) => String(l) === req.user.id);
  i >= 0 ? p.likes.splice(i, 1) : p.likes.push(req.user.id);
  await p.save();
  res.json({ likes: p.likes.length });
}));

export default r;
