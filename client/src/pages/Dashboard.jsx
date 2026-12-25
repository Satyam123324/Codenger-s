import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { lastDays, streak } from '../util';

export default function Dashboard() {
  const { user } = useAuth();
  const [ps, setPs] = useState([]);
  const [potd, setPotd] = useState(null);
  useEffect(() => { api('/problems').then(setPs); api('/potd').then(setPotd); }, []);
  if (!user) return <div className="panel"><Link to="/login">Log in</Link> to see your dashboard.</div>;
  const solved = new Set(user.solved);
  const done = ps.filter((p) => solved.has(p._id)).length;
  const topics = [...new Set(ps.map((p) => p.tag))];
  const next = ps.find((p) => !solved.has(p._id));
  const best = user.quiz.length ? Math.max(...user.quiz.map((q) => Math.round((q.score / q.total) * 100))) + '%' : '-';
  const active = new Set(user.days);
  return (
    <>
      <h2 className="title">Welcome back, {user.name}</h2>
      <div className="stats">
        <div className="panel"><b>{done}/{ps.length}</b><span>problems solved</span></div>
        <div className="panel"><b>{streak(user.days)}</b><span>day streak</span></div>
        <div className="panel"><b>{best}</b><span>best mock test</span></div>
        <div className="panel"><b>{user.bookmarks.length}</b><span>starred to revise</span></div>
        <div className="panel"><b>{user.bankDone.length}/550</b><span>bank questions done</span></div>
      </div>
      <div className="split">
        <div className="panel">
          <h3>Sheet progress</h3>
          {topics.map((t) => {
            const all = ps.filter((p) => p.tag === t);
            const d = all.filter((p) => solved.has(p._id)).length;
            return (
              <div key={t} className="prog">
                <div className="th"><span>{t}</span><span className="muted">{d}/{all.length}</span></div>
                <div className="bar"><i style={{ width: (d / all.length) * 100 + '%' }} /></div>
              </div>
            );
          })}
        </div>
        <aside>
          {next && <Link to={'/practice/' + next._id} className="panel mod"><span className="tag">Continue</span><h3>{next.title}</h3><p>Next unsolved problem in your sheet.</p></Link>}
          {potd && <Link to={'/practice/' + potd._id} className="panel mod"><span className="tag">Problem of the day</span><h3>{potd.title}</h3><p>{potd.tag}</p></Link>}
          <div className="panel">
            <h3>Last 14 days</h3>
            <div className="strip">{lastDays(14).map((d) => <i key={d} title={d} className={active.has(d) ? 'on' : ''} />)}</div>
          </div>
        </aside>
      </div>
    </>
  );
}
