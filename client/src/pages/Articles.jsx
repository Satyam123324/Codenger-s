import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';

const empty = { title: '', topic: '', link: '', body: '' };

export default function Articles() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [topic, setTopic] = useState('all');
  const [open, setOpen] = useState(null);
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const load = () => api('/articles').then(setList);
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => {
    e.preventDefault(); setErr('');
    try { await api('/articles', { method: 'POST', body: f }); setF(empty); load(); } catch (x) { setErr(x.message); }
  };
  const del = async (id) => { await api('/articles/' + id, { method: 'DELETE' }); load(); };
  const topics = [...new Set(list.map((a) => a.topic).filter(Boolean))];
  return (
    <>
      
      {user?.role === 'admin' && (
        <form className="panel form" onSubmit={add}>
          <input placeholder="Title" value={f.title} onChange={set('title')} required />
          <input placeholder="Topic (Arrays, OS, DBMS …)" value={f.topic} onChange={set('topic')} />
          <input placeholder="Link to PDF, Drive or GitHub (optional)" value={f.link} onChange={set('link')} />
          <textarea className="short" placeholder="Write the article or notes here" value={f.body} onChange={set('body')} required />
          <button className="btn">Publish article</button>
          {err && <p className="err">{err}</p>}
        </form>
      )}
      <div className="tabs">
        {['all', ...topics].map((t) => <button key={t} className={topic === t ? 'on' : ''} onClick={() => setTopic(t)}>{t}</button>)}
      </div>
      {!list.length && <div className="panel muted">No articles yet.{user?.role === 'admin' ? ' Publish your first one above.' : ' Check back soon.'}</div>}
      {list.filter((a) => topic === 'all' || a.topic === topic).map((a) => (
        <article key={a._id} className="panel">
          <div className="th">
            <h3 onClick={() => setOpen(open === a._id ? null : a._id)} className="click">{a.title}</h3>
            {a.topic && <span className="tag">{a.topic}</span>}
          </div>
          {open === a._id && <div className="statement">{a.body}</div>}
          {open === a._id && a.link && <p><a href={a.link} target="_blank" rel="noreferrer">Open the attached material</a></p>}
          {open !== a._id && <button className="ghost small" onClick={() => setOpen(a._id)}>Read</button>}
          {user?.role === 'admin' && <button className="ghost small" onClick={() => del(a._id)}>Delete</button>}
        </article>
      ))}
    </>
  );
}
