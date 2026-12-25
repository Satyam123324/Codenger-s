import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export function Question({item,number,value,choose,review}) {
  return <article className="panel question">
    <small>{String(number).padStart(2,'0')} / {item.company} &middot; {item.topic}</small>
    <h3>{item.q}</h3>
    <div>{item.options.map((text,i)=><button key={i} disabled={review}
      className={review && item.answer===i ? 'right' : value===i ? review?'wrong':'picked' : ''}
      aria-pressed={value===i} onClick={()=>choose(i)}>
      {'ABCD'[i]} &nbsp; {text}{review && item.answer===i && ' (correct)'}
    </button>)}</div>
    {review && <p>{value === item.answer ? 'Correct. ' : value >= 0 ? 'Incorrect. ' : 'Skipped. '}{item.why}</p>}
  </article>;
}

export default function Placement() {
  const [bank,setBank] = useState([]);
  const [company,filter] = useState('');
  const [topic,narrow] = useState('');
  const [search,find] = useState('');
  const [error,fail] = useState(false);
  const [answers,save] = useState({});
  useEffect(()=>{api('/placement').then(setBank).catch(()=>fail(true))},[]);
  const list = bank.filter(q=>(!company || company===q.company) && (!topic || topic===q.topic) &&
    q.q.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <div className="intro"><small>STUDY GARAGE / {bank.length} QUESTIONS</small>
      <h1>Interview prep</h1>
      <p>Original practice sets inspired by hiring scenarios. These questions are unofficial.</p>
      <Link className="btn" to={'/practice?company='+(company || 'all')}>Solve coding problems &rarr;</Link>
      <Link className="ghost" to="/cup">Enter Placement Cup &rarr;</Link>
    </div>
    <div className="filters">
      <select aria-label="Company" value={company} onChange={e=>filter(e.target.value)}>
        <option value="">All companies</option>
        {[...new Set(bank.map(q=>q.company))].map(c=><option key={c}>{c}</option>)}
      </select>
      <select aria-label="Subject" value={topic} onChange={e=>narrow(e.target.value)}>
        <option value="">All subjects</option>
        {[...new Set(bank.map(q=>q.topic))].sort().map(c=><option key={c}>{c}</option>)}
      </select>
      <input placeholder="Search questions" aria-label="Search questions" value={search} onChange={e=>find(e.target.value)}/>
      <button className="ghost" onClick={()=>{filter(''); narrow(''); find('')}}>Clear filters</button>
    </div>
    <p aria-live="polite">{error?'Could not load questions. Reload to retry.':!bank.length?'Loading questions...':
      list.length ? list.filter(q=>answers[q.id]===q.answer).length+' correct out of '+list.length+' matching questions':'No matches. Try a different subject.'}
      {Object.keys(answers).length>0 && <> <button className="ghost small" onClick={()=>save({})}>Reset answers</button></>}</p>
    <div className="question-set">{list.map((item,i)=><Question key={item.id} item={item} number={i+1} value={answers[item.id]}
      choose={v=>save({...answers,[item.id]:v})} review={answers[item.id]!=null}/>)}</div>
  </>;
}
