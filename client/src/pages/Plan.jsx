import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

const FOCUS = {
  'SDE Intern': ['Basics, Math and Arrays', 'Strings and Hashing', 'Two Pointers, Sliding Window, Binary Search', 'Sorting, Stack and Queue', 'Linked List and Trees', 'Recursion, Backtracking and DP', 'Graphs, Greedy and Heap', 'Core CS and mock tests'],
  'Software Engineer': ['Arrays, Strings and Hashing', 'Two Pointers, Sliding Window, Binary Search', 'Stack, Queue, Linked List', 'Trees and Graphs', 'Dynamic Programming', 'Greedy, Heap, Bit tricks', 'Core CS: OS, DBMS, CN', 'OOPs, design and mock tests'],
};
const DAYS = ['Watch the lesson', 'Solve easy problems', 'Solve medium problems', 'Read an article, write notes', 'Revise starred problems', 'Mock test or timed practice', 'Rest day'];

export default function Plan() {
  const { user } = useAuth();
  const [f, setF] = useState({ goal: 'SDE Intern', hours: 10, weeks: 8 });
  const [msg, setMsg] = useState('');
  useEffect(() => { if (user?.plan) setF(user.plan); }, [user?.id]);
  const set = (k) => (e) => setF({ ...f, [k]: k === 'goal' ? e.target.value : +e.target.value });
  const list = FOCUS[f.goal];
  const weeks = Array.from({ length: f.weeks }, (_, w) => list[Math.floor((w * list.length) / f.weeks)]);
  const perDay = Math.round((f.hours / 6) * 10) / 10;
  const save = async () => { try { await api('/me/plan', { method: 'PUT', body: f }); setMsg('Plan saved'); } catch (x) { setMsg(x.message); } };
  return (
    <>
      
      <div className="panel form row">
        <label>I am preparing for <select value={f.goal} onChange={set('goal')}>{Object.keys(FOCUS).map((g) => <option key={g}>{g}</option>)}</select></label>
        <label>Hours per week <input type="number" min="1" max="60" value={f.hours} onChange={set('hours')} /></label>
        <label>Weeks <input type="number" min="2" max="24" value={f.weeks} onChange={set('weeks')} /></label>
        {user ? <button className="btn" onClick={save}>Save my plan</button> : <Link className="ghost" to="/login">Log in to save</Link>}
        {msg && <span className="muted">{msg}</span>}
      </div>
      <p className="muted">About {perDay} hours a day, six days a week. The same rhythm repeats each week.</p>
      <div className="grid">
        {weeks.map((focus, i) => (
          <article key={i} className="panel">
            <h3>Week {i + 1}</h3>
            <p><b>{focus}</b></p>
            {DAYS.map((d, j) => <div key={j} className="muted">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][j]}: {d}</div>)}
          </article>
        ))}
      </div>
    </>
  );
}
