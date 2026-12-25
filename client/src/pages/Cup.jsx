import Duel from './Duel';
import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { api } from '../api';
import { Question } from './Placement';

export default function Cup(){
  const {user} = useAuth();
  const [data,set] = useState();
  const [answers,save] = useState([]);
  const [now,tick] = useState(Date.now);
  const [error,fail] = useState('');
  const [busy,wait] = useState(false);
  const auto = useRef(false);
  const key = day => 'cup:'+user?.id+':'+day;
  async function load(){
    const result = await api('/cup');
    const offset = Date.now()-result.now;
    if(!result.finished && result.questions.length){
      const stored = sessionStorage.getItem(key(result.day));
      save(stored ? JSON.parse(stored) : result.questions.map(()=>-1));
    }
    set({...result,offset});
    tick(Date.now());
  }
  useEffect(()=>{
    load().catch(e=>fail(e.message));
    const timer = setInterval(()=>tick(Date.now()),500);
    return ()=>clearInterval(timer);
  },[]);
  async function post(action){
    wait(true); fail('');
    try {
      await api('/cup/'+action,{method:'POST',body:{day:data.day,answers}});
      await load();
    } catch(e){ fail(e.message); }
    finally {wait(false)}
  }
  const left = data && Math.ceil((data.deadline+data.offset-now)/1000);
  const active = data && !data.finished && data.questions.length>0 && left>0;
  useEffect(()=>{
    if(active && left<=3 && !busy && !auto.current){
      auto.current=true;
      post('submit');
    }
  },[active,left,busy]);
  if(!data) return <p>{error || 'Loading cup...'}</p>;
  if(data.preview) return <Duel/>;
  const expired = data.deadline && !active && !data.finished;
  return <>
    <div className="intro">
      <small>DAILY COMPETITION / 05:00</small>
      <h1>Placement Cup</h1>
      <p>Six questions, one from each company track. One attempt per day. Most correct answers wins, then fastest finish. Resets at midnight UTC.</p>
      {data.finished ? <h2>Your result &middot; {data.score} / 6</h2> : expired ?
        <p>Time expired. Try again next round.</p> : !user ?
        <Link to="/login?cup" className="btn">Log in to compete</Link> : !active &&
        <button disabled={busy} className="btn" onClick={()=>post('start')}>Start 5-minute attempt</button>}
      {!active && <Link to="/placement" className="ghost">Practice first</Link>}
    </div>
    {active && <p>Keep this tab open. Automatic submission starts with 3 seconds left. The clock keeps running if you leave.</p>}
    {active && <div className="lap"><strong>{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</strong>
      <span>{answers.filter(v=>v>=0).length}/6 answered</span>
      <button className="btn" disabled={busy} onClick={()=>post('submit')}>{busy?'Saving...':'Submit'}</button></div>}
    {error && <p role="alert">{error}</p>}
    {!active && <section className="panel">
      <h2>Today's standings</h2>
      {!data.players.length && <p>No finishes yet.</p>}
      {data.players.map((p,i)=><div className="finish" key={i}>
        <b>#{i+1} &nbsp; {p.name}{p.id===user?.id?' (you)':''}</b>
        <span>{p.score}/6 &middot; {(p.duration/1000).toFixed(2)}s</span>
      </div>)}
      <button className="ghost small" onClick={()=>load().catch(e=>fail(e.message))}>Refresh standings</button>
    </section>}
    {(active || data.finished) && data.questions.map((item,i)=><Question key={item.id}
      item={item} number={i+1} value={(data.finished?data.answers:answers)[i]} review={data.finished}
      choose={v=>{
        const copy = [...answers]; copy[i]=v; save(copy);
        sessionStorage.setItem(key(data.day),JSON.stringify(copy));
      }}/>)}
  </>;
}
