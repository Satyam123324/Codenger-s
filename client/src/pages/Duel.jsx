import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { Question } from './Placement';

const summary = p => p.score + '/6 in ' + (p.duration/1000).toFixed(1) + 's';

export default function Duel(){
  const [params] = useSearchParams();
  const rival=params.get('rival');
  const [run,set] = useState();
  const [answers,save] = useState([]);
  const [error,fail] = useState('');
  const [busy,wait] = useState(false);
  const [now,tick] = useState(Date.now);
  const [copied,copy] = useState(false);
  const auto=useRef(false);
  const active=run && !run.result;
  const left=active && Math.max(0,Math.ceil((run.stop-now)/1000));
  const link=run?.result && window.location.origin+'/duel?rival='+run.result;
  async function play(){
    wait(true); fail('');
    try {
      if(!active){
        const result=await api('/duel/start',{method:'POST',body:{rival}});
        save(result.questions.map(()=>-1));
        auto.current=false;
        copy(false);
        tick(Date.now());
        set({...result,stop:Date.now()+result.deadline-result.now});
      }else{
        const result=await api('/duel/finish',{method:'POST',body:{ticket:run.ticket,answers}});
        set({...run,...result});
        window.scrollTo(0,0);
      }
    }catch(e){fail(e.message)}
    finally{wait(false)}
  }
  useEffect(()=>{
    if(!active)return;
    const timer=setInterval(()=>tick(Date.now()),300);
    return ()=>clearInterval(timer);
  },[active]);
  useEffect(()=>{
    if(active && left<=3 && left>0 && !busy && !auto.current){auto.current=true; play()}
  },[left,active,busy]);
  const other=run?.rival;
  const lead=run?.result && other && (run.score-other.score || other.duration-run.duration);
  return <>
    <div className="intro">
      <small>GUEST CHALLENGE / 6 QUESTIONS</small>
      <h1>Beat my score</h1>
      <p>Take a five-minute interview quiz and share your score link. Highest score wins, then fastest time. Unlimited practice attempts. Links and rounds close at midnight UTC.</p>
      {!active && <button className="btn" disabled={busy} onClick={play}>{run?'Try again':rival?'Accept challenge':'Start challenge'}</button>}
      <Link to="/placement" className="ghost">Interview prep</Link>
    </div>
    {error && <p role="alert">{error} <Link to="/duel">New challenge</Link></p>}
    {active && (left>0 ? <div className="lap">
      <b>{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</b>
      <span>{answers.filter(x=>x>=0).length}/6 answered</span>
      <button className="btn" disabled={busy} onClick={play}>Submit</button>
    </div> : <p>Time expired. <button className="ghost" onClick={()=>set(null)}>Reset</button></p>)}
    {link && <section className="panel">
      <h2>{other?(lead===0?'Tie':lead>0?'You won':'Your rival won'):'Challenge complete'}</h2>
      <p>Your score &middot; {summary(run)}</p>
      {other && <p>Rival &middot; {summary(other)}</p>}
      <input aria-label="Challenge link" readOnly value={link} onFocus={e=>e.target.select()}/>
      <button className="ghost small" onClick={async()=>{try{await navigator.clipboard.writeText(link);copy(true)}catch{fail('Select and copy the link above.')}}}>{copied?'Copied':'Copy challenge link'}</button>
    </section>}
    {run && run.questions.map((item,i)=><Question item={item} key={item.id} value={answers[i]} number={i+1} review={Boolean(link)}
      choose={v=>save(answers.map((x,j)=>j===i?v:x))}/>)}
  </>;
}
