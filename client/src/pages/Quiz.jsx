import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { today } from '../util';

export default function Quiz() {
  const { user, refresh } = useAuth();
  const [qs, setQs] = useState([]);
  const [on, setOn] = useState(false);
  const [ans, setAns] = useState({});
  const [left, setLeft] = useState(300);
  const [res, setRes] = useState(null);
  useEffect(() => { api('/quiz').then(setQs); }, []);
  const submit = async () => {
    setOn(false);
    setRes(await api('/quiz/submit', { method: 'POST', body: { answers: ans, day: today() } }));
    if (user) refresh();
  };
  useEffect(() => {
    if (!on) return;
    if (left <= 0) { submit(); return; }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [on, left]);
  const start = () => { setAns({}); setRes(null); setLeft(300); setOn(true); };
  const clock = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  return (
    <>
      
      {!on && !res && (
        <div className="panel">
          <p>{qs.length} questions on OS, DBMS, networks, OOP and DSA. You get 5 minutes.</p>
          <button className="btn" onClick={start} disabled={!qs.length}>Start the test</button>
        </div>
      )}
      {on && (
        <>
          <div className="panel th"><b>Time left {clock}</b><button className="btn" onClick={submit}>Submit</button></div>
          {qs.map((q, i) => (
            <div key={q._id} className="panel">
              <p><b>{i + 1}. {q.q}</b> <span className="tag">{q.topic}</span></p>
              {q.options.map((o, j) => (
                <label key={j} className="opt"><input type="radio" name={q._id} checked={ans[q._id] === j} onChange={() => setAns({ ...ans, [q._id]: j })} /> {o}</label>
              ))}
            </div>
          ))}
        </>
      )}
      {res && (
        <>
          <div className="panel"><h3>You scored {res.score} out of {res.total}</h3><button className="btn" onClick={start}>Try again</button>{!user && <p className="muted">Log in to save your scores.</p>}</div>
          {res.detail.map((d, i) => (
            <div key={d.id} className="panel">
              <p><b>{i + 1}. {d.q}</b></p>
              <p className={d.mine === d.correct ? 'ok' : 'bad'}>{d.mine === d.correct ? '✓ Correct' : `✗ ${d.mine === null ? 'Not answered' : 'Your answer: ' + d.options[d.mine]}`}</p>
              <p className="muted">Answer: {d.options[d.correct]}. {d.why}</p>
            </div>
          ))}
        </>
      )}
    </>
  );
}
