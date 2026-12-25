import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { LANGS, STARTERS } from '../starters';
import { today } from '../util';

const SITES = { LeetCode: 'leetcode.com', GFG: 'geeksforgeeks.org', CodeChef: 'codechef.com' };

export default function Solve() {
  const [params] = useSearchParams();
  const round = params.has('round') ? Number(params.get('round')) : undefined;
  const location = useLocation();
  const { id } = useParams();
  const { user, refresh } = useAuth();
  const [p, setP] = useState(null);
  const [all, setAll] = useState([]);
  const [lang, setLang] = useState(LANGS.find(([key])=>key===localStorage.getItem('lang'))?.[0] || LANGS[0][0]);
  const [codes, setCodes] = useState({});
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [side, setSide] = useState('problem');
  const [hints, setHints] = useState(0);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState('');
  useEffect(() => {
    api('/problems/' + id).then(setP).catch(()=>setP({missing:true}));
    api('/problems').then(setAll);
    setCodes({}); setRes(null); setHints(0); setSide('problem'); setNote('');
    if (localStorage.getItem('token')) api('/notes/' + id).then((d) => setNote(d.text)).catch(() => {});
  }, [id]);

  const draft = ['draft', user?.id || 'guest', id, lang].join(':');
  const code = codes[draft] ?? sessionStorage.getItem(draft) ?? STARTERS[lang];
  const setCode = (v) => {
    setCodes({ ...codes, [draft]: v });
    try { sessionStorage.setItem(draft, v); } catch { /* storage full */ }
  };
  const pick = (l) => { setLang(l); localStorage.setItem('lang', l); setRes(null); };
  const run = async () => {
    setBusy(true); setRes(null);
    try {
      const r = await api(`/problems/${id}/run`, { method: 'POST', body: { language: lang, code, round, day: today() } });
      setRes(r);
      if (r.passed && user) refresh();
    } catch (x) { setRes({ error: x.message }); }
    setBusy(false);
  };
  const star = async () => { await api(`/problems/${id}/bookmark`, { method: 'POST' }); refresh(); };
  const saveNote = async () => { await api('/notes/' + id, { method: 'PUT', body: { text: note } }); setSaved('Saved'); setTimeout(() => setSaved(''), 1500); };
  const tab = (e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const s = e.target.selectionStart;
    setCode(code.slice(0, s) + '    ' + code.slice(e.target.selectionEnd));
    requestAnimationFrame(() => e.target.setSelectionRange(s + 4, s + 4));
  };
  if (p?.missing) return <p>This link is no longer available. <Link to="/practice">Browse the current practice catalog</Link></p>;
  if (!p) return <p className="muted">Loading…</p>;
  const similar = all.filter((x) => x.tag === p.tag && x._id !== id).slice(0, 3);
  return (
    <>
    {round === undefined && <p className="return"><Link to={location.state?.from || '/practice'}>&larr; Coding practice</Link> {p.company && <Link to={'/practice?company='+p.company}>{p.company} track &rarr;</Link>}</p>}
    {round !== undefined && <p><Link className="ghost" to="/">Back to standings</Link> &nbsp; Daily contest &middot; Ends at 00:00 UTC</p>}
    <div className="solve">
      <div className="panel">
        <div className="th">
          <h2>{p.title}</h2>
          {user && <button className="ghost small" onClick={star}>{user.bookmarks.includes(id) ? '★ Starred' : '☆ Star'}</button>}
        </div>
        {p.company && <span className="tag">{p.company}</span>}<span className={'tag ' + p.level}>{p.level}</span><span className="tag">{p.tag}</span>
        {p.source && SITES[p.source] && (
          <p className="muted src">
            A classic {p.source} problem, rewritten in our own words.{' '}
            <a href={`https://www.google.com/search?q=${encodeURIComponent(p.title + ' site:' + SITES[p.source])}`} target="_blank" rel="noreferrer">Find the original on {p.source}</a>
          </p>
        )}
        <div className="tabs side">
          {['problem', 'hints', 'notes'].map((s) => <button key={s} className={side === s ? 'on' : ''} onClick={() => setSide(s)}>{s}</button>)}
        </div>
        {side === 'problem' && (
          <>
            <p className="statement">{p.statement}</p>
            <h4>Constraints</h4><p className="muted">{p.constraints}</p>
            <h4>Sample</h4>
            <pre className="sample">Input:{'\n'}{p.sample.input}{'\n'}Output:{'\n'}{p.sample.output}</pre>
            <p className="muted">{p.total - 1} more hidden tests check your solution.</p>
            {similar.length > 0 && <><h4>Similar problems</h4>{similar.map((s) => <div key={s._id}><Link to={'/practice/' + s._id}>{s.title}</Link></div>)}</>}
          </>
        )}
        {side === 'hints' && (
          <>
            {p.hints.slice(0, hints).map((h, i) => <p key={i} className="hint"><b>Hint {i + 1}.</b> {h}</p>)}
            {hints < p.hints.length
              ? <button className="ghost" onClick={() => setHints(hints + 1)}>{hints ? 'Show next hint' : 'Show a hint'}</button>
              : <p className="muted">No more hints. Try the Notes tab to write your approach.</p>}
          </>
        )}
        {side === 'notes' && (user ? (
          <>
            <textarea className="short" placeholder="Write your approach, mistakes, and what to revise…" value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn" onClick={saveNote}>Save notes</button> <span className="ok">{saved}</span>
          </>
        ) : <p><Link to="/login">Log in</Link> to keep notes for each problem.</p>)}
      </div>
      <div className="panel"><h3>Solution editor</h3>
        {LANGS.length===1 && <p className="muted">JavaScript sandbox &middot; Use the provided stdin reader and console.log.</p>}
          <div className="tabs">
          {LANGS.map(([k, name]) => <button key={k} className={lang === k ? 'on' : ''} onClick={() => pick(k)}>{name}</button>)}
        </div>
        <textarea spellCheck="false" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={tab} />
        <button className="btn" onClick={run} disabled={busy}>{busy ? 'Running…' : 'Run and submit'}</button>
        {res?.error && <pre className="err">{res.error}</pre>}
        {res?.tests && (
          <div className="results">
            {res.tests.map((t, i) => (
              <div key={i} className={t.ok ? 'ok' : 'bad'}>
                {t.ok ? '✓' : '✗'} {t.sample ? 'Sample test' : 'Hidden test ' + i}
                {!t.ok && <pre>{t.sample && !t.msg ? `input: ${t.input}\nexpected: ${t.expected}\ngot: ${t.got}` : t.msg || 'Wrong answer'}</pre>}
              </div>
            ))}
            {res.passed && <div className="ok big">All tests passed. {res.scored ? <Link to='/'>Counted in standings. View rank</Link> : user ? 'Saved to your progress.' : id.startsWith('preview-') ? 'Guest solution accepted.' : 'Log in to save your progress.'}</div>}
          </div>
        )}
      </div>
    </div></>
  );
}
