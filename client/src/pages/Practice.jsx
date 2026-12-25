import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

export default function Practice() {
  const {user} = useAuth();
  const [pool,set] = useState(null);
  const [err,fail] = useState('');
  const [params,change] = useSearchParams();
  const company = params.get('company') || '';
  const level = params.get('level') || '';
  const q = params.get('q') || '';
  const view = params.get('view') || '';
  const filter = (key,v) => {
    const next = new URLSearchParams(params);
    if(v) next.set(key,v); else next.delete(key);
    change(next,{replace:true});
  };
  useEffect(()=>{api('/problems').then(set).catch(e=>fail(e.message))},[]);
  if (!pool) return <p role="status">{err || 'Loading problems...'}</p>;
  const solved = new Set(user?.solved);
  const starred = new Set(user?.bookmarks);
  const tracks = [...new Set(pool.map(p=>p.company).filter(Boolean))];
  const levels = ['easy','medium','hard'];
  const rows = pool.filter(p=>
    (!company || (company==='all' ? p.company : company===p.company)) &&
    (!level || level===p.level) &&
    (view==='starred' ? starred.has(p._id) : view==='todo' ? !solved.has(p._id) : view==='done' ? solved.has(p._id) : true) &&
    [p.title,p.company,p.tag,p.source].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  const groups = [...new Set(rows.map(p=>p.company || p.tag))];
  return <>
    <div className="th"><h2>Company tracks</h2><Link to="/placement">Try interview quizzes &rarr;</Link></div>
    <p className="muted">Original coding challenges inspired by company scenarios. Each track has three difficulty levels.</p>
    <div className="tracks">
      {tracks.map((name,i)=>{
        const tasks = pool.filter(p=>p.company===name);
        return <button key={name} aria-pressed={company===name} onClick={()=>filter('company',company===name?'':name)}>
          <small>0{i+1} / {tasks.filter(p=>solved.has(p._id)).length} solved</small>
          <b>{name}</b>
          <span>{levels.map(l=><i key={l} className={l} title={l} />)}</span>
        </button>;
      })}
    </div>
    <div className="filters">
      <select aria-label="Collection" value={company} onChange={e=>filter('company',e.target.value)}>
        <option value="">All problems</option><option value="all">All company tracks</option>
        {tracks.map(c=><option key={c}>{c}</option>)}
      </select>
      <select aria-label="Difficulty" value={level} onChange={e=>filter('level',e.target.value)}>
        <option value="">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
      </select>
      <input type="search" aria-label="Search problems" placeholder="Search titles or topics" value={q} onChange={e=>filter('q',e.target.value)}/>
      <select aria-label="Progress" value={view} onChange={e=>filter('view',e.target.value)}>
        <option value="">All progress</option><option value="todo">Unsolved</option><option value="done">Solved</option><option value="starred">Revise list</option>
      </select>
    </div>
    <div className="th"><p aria-live="polite">{rows.length} of {pool.length} problems</p>
      <button className="ghost small" onClick={()=>change({})}>Clear filters</button></div>
    {!rows.length && <p>No matches. Try another filter.</p>}
    {groups.map(name=>{
      const items = rows.filter(p=>(p.company || p.tag)===name).sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level));
      const count = items.filter(p=>solved.has(p._id)).length;
      return <section key={name} className="panel list">
        <div className="th"><h3>{name}</h3><span className="muted">{count}/{items.length} solved</span></div>
        <div className="bar"><i style={{width:count/items.length*100+'%'}}/></div>
        {items.map(p=><Link key={p._id} to={'/practice/'+p._id} state={{from:'/practice?'+params}} className="item">
          <span>{solved.has(p._id)?'\u2713 ':''}{starred.has(p._id)?'\u2605 ':''}{p.title}</span>
          <span className="muted src">{p.company?p.tag:p.source}</span>
          <span className={'tag '+p.level}>{p.level}</span>
        </Link>)}
      </section>;
    })}
  </>;
}
