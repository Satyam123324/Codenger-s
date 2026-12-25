import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import fs from 'node:fs';

const bank = JSON.parse(fs.readFileSync(new URL('./placement.json', import.meta.url)));
const DAY = 86400000;
const Attempt = mongoose.model('CupAttempt', new mongoose.Schema({
  _id: String, day: Number, user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  start: Number, duration: Number, score: Number, answers: [Number]
}));
const groups = [...new Set(bank.map(q => q.company))].map(name => bank.filter(q => q.company === name));
const pick = day => groups.map((pool,i) => pool[(day * (2*i+1) + 3*i) % pool.length]);
const publicQuestion = ({answer,why,...rest}) => rest;

export function cupRoutes(r, auth, optionalAuth, wrap) {
  const key = () => (process.env.JWT_SECRET || 'dev-secret') + ':guest-challenge';
  const read = (token,kind) => {
    try {
      const value = jwt.verify(token,key(),{algorithms:['HS256'],audience:kind});
      if(value.day===Math.floor(Date.now()/DAY)) return value;
    } catch { /* An expired challenge cannot be replayed in a later round. */ }
    return null;
  };
  r.post('/duel/start', (req,res)=>{
    const now = Date.now(), day = Math.floor(now/DAY);
    const rival = req.body.rival ? read(req.body.rival,'result') : null;
    if(req.body.rival && !rival) return res.status(400).json({error:'Challenge expired or invalid. Start a new challenge.'});
    const deadline = Math.min(now+300000,(day+1)*DAY);
    const ticket = jwt.sign({day,start:now},key(),{audience:'attempt',expiresIn:300});
    res.json({now,deadline,ticket,questions:pick(day).map(publicQuestion),rival:rival && {score:rival.score,duration:rival.duration}});
  });
  r.post('/duel/finish',(req,res)=>{
    const {ticket,answers} = req.body;
    const run=read(ticket,'attempt');
    if(!run) return res.status(409).json({error:'Challenge expired. Start a new round.'});
    const tasks=pick(run.day);
    if(!Array.isArray(answers)||answers.length!==tasks.length||!answers.every(n=>Number.isInteger(n)&&n>=-1&&n<=3))
      return res.status(400).json({error:'Invalid answers.'});
    const score=tasks.filter((q,i)=>answers[i]===q.answer).length;
    const duration=Date.now()-run.start;
    const result=jwt.sign({day:run.day,score,duration},key(),{audience:'result',expiresIn:86400});
    res.json({result,score,duration,questions:tasks});
  });
  r.get('/placement', (_,res) => res.json(bank));
  r.get('/cup', optionalAuth, wrap(async (req,res) => {
    const now = Date.now(), day = Math.floor(now/DAY);
    const my = req.user && await Attempt.findById(day + ':' + req.user.id).lean();
    const players = await Attempt.find({ day, score: { $exists:true } })
      .sort({score:-1,duration:1,start:1}).populate('user','name').lean();
    const ends = (day+1)*DAY;
    const deadline = my && Math.min(ends,my.start+300000);
    const finished = my?.score != null;
    res.set('Cache-Control','no-store').json({
      day, now, ends, deadline, finished, score:my?.score, answers:my?.answers,
      questions: finished ? pick(day) : deadline > now ? pick(day).map(publicQuestion) : [],
      players: players.map(p=>({id:p.user?._id,name:p.user?.name || 'Former member',score:p.score,duration:p.duration}))
    });
  }));
  r.post('/cup/start', auth, wrap(async (req,res) => {
    const start = Date.now(), day = Math.floor(start/DAY);
    if (day !== req.body.day || (day+1)*DAY-start < 300000)
      return res.status(409).json({error:'Registration opens again at midnight UTC.'});
    await Attempt.updateOne({_id:day+':'+req.user.id},{$setOnInsert:{day,start,user:req.user.id}},{upsert:true});
    res.json({ok:true});
  }));
  r.post('/cup/submit', auth, wrap(async (req,res) => {
    const now = Date.now(), day = Math.floor(now/DAY);
    const { answers } = req.body;
    const tasks = pick(day);
    if (req.body.day !== day || !Array.isArray(answers) || answers.length !== tasks.length ||
      !answers.every(n=>Number.isInteger(n) && n>=-1 && n<=3))
      return res.status(400).json({error:'Invalid round or answers.'});
    const score = tasks.filter((q,i)=>answers[i]===q.answer).length;
    const key = {_id:day+':'+req.user.id,score:{$exists:false},start:{$gte:now-300000}};
    const result = await Attempt.findOneAndUpdate(key,[{$set:{score,answers,duration:{$subtract:[now,'$start']}}}]);
    if (!result) return res.status(409).json({error:'Attempt expired or already submitted.'});
    res.json({score});
  }));
}
