import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

const find = (t) => `https://www.google.com/search?q=${encodeURIComponent(t + ' DSA problem')}`;

export default function Bank() {
  const { user, refresh } = useAuth();
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [view, setView] = useState('all');
  const [open, setOpen] = useState({});
  const [err, setErr] = useState('');
  useEffect(() => { api('/bank').then(setData).catch((x) => setErr(x.message)); }, []);
  if (!data) return <p className={err ? 'err' : 'muted'}>{err || 'Loading…'}</p>;

  const done = new Set(user?.bankDone || []);
  const toggle = async (n) => {
    if (!user) { setErr('Log in to tick off questions.'); return; }
    setErr('');
    try { await api(`/bank/${n}/toggle`, { method: 'POST' }); refresh(); } catch (x) { setErr(x.message); }
  };
  const keep = (i) => i.title.toLowerCase().includes(q.toLowerCase())
    && (view === 'all' || (view === 'todo' && !done.has(i.n)) || (view === 'site' && i.problem));
  const onSite = data.items.filter((i) => i.problem).length;

  return (
    <>
      <div className="panel"><b>{done.size} / {data.items.length} complete</b><div className="bar"><i style={{width:(100*done.size/data.items.length)+"%"}} /></div></div>
      <p className="muted">
        {data.items.length} questions in {data.topics.length} topics, ordered from easier to harder. {onSite} of them can be solved and
        checked right here (marked "Solve here"), and solving one ticks it off for you. For the others, solve them anywhere and tick them yourself.
      </p>
      <div className="tabs">
        {[['all', 'All'], ['todo', 'Not done'], ['site', 'Solve here']].map(([k, name]) => (
          <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{name}</button>
        ))}
        <input className="search" placeholder="Search questions" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {err && <p className="err">{err}</p>}
      <div className="topic-set">{data.topics.map((t, ti) => {
        const all = data.items.filter((i) => i.topic === ti);
        const rows = all.filter(keep);
        if (!rows.length) return null;
        const d = all.filter((i) => done.has(i.n)).length;
        const isOpen = open[ti] ?? q !== '';
        return (
          <section key={ti} className="panel list">
            <button className="th head" onClick={() => setOpen({ ...open, [ti]: !isOpen })} aria-expanded={isOpen}>
              <h3>{ti + 1}. {t}</h3>
              <span className="muted">{d}/{all.length} done {isOpen ? '▲' : '▼'}</span>
            </button>
            <div className="bar"><i style={{ width: (d / all.length) * 100 + '%' }} /></div>
            {isOpen && rows.map((i) => (
              <div key={i.n} className="brow">
                <label className="chk">
                  <input type="checkbox" checked={done.has(i.n)} onChange={() => toggle(i.n)} />
                  <span className={done.has(i.n) ? 'muted' : ''}>{i.n}. {i.title}</span>
                </label>
                {i.problem
                  ? <Link className="tag ok" to={'/practice/' + i.problem}>Solve here</Link>
                  : <a className="tag" href={find(i.title)} target="_blank" rel="noreferrer">Find it</a>}
              </div>
            ))}
          </section>
        );
      })}</div>
    </>
  );
}
