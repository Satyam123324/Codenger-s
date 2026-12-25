import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [board, setBoard] = useState([]);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('Update');
  const [view, setView] = useState('all');
  const [err, setErr] = useState('');
  const load = () => { api('/posts').then(setPosts); api('/leaderboard').then(setBoard); };
  useEffect(load, []);
  const post = async (e) => {
    e.preventDefault(); setErr('');
    try { await api('/posts', { method: 'POST', body: { text, tag } }); setText(''); load(); }
    catch (x) { setErr(x.message); }
  };
  const like = async (id) => { try { await api(`/posts/${id}/like`, { method: 'POST' }); load(); } catch (x) { setErr(x.message); } };
  return (
    <>
      
      <div className="split feed">
        <div>
          {user ? (
            <form className="panel form" onSubmit={post}>
              <textarea className="short" placeholder="Share what you learned or built…" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} />
              <select value={tag} onChange={(e) => setTag(e.target.value)}>
                <option>Update</option><option>Interview</option><option>Doubt</option>
              </select>
              <button className="btn">Post</button>
            </form>
          ) : (
            <div className="panel"><Link to="/login">Log in</Link> to post and like.</div>
          )}
          {err && <p className="err">{err}</p>}
          <div className="tabs">
            {['all', 'Update', 'Interview', 'Doubt'].map((t) => <button key={t} className={view === t ? 'on' : ''} onClick={() => setView(t)}>{t === 'Interview' ? 'Interview experiences' : t}</button>)}
          </div>
          {posts.filter((p) => view === 'all' || p.tag === view).map((p) => (
            <article key={p._id} className="panel post">
              <b>{p.author?.name || 'Unknown'}</b>{p.author?.role === 'admin' && <span className="tag">creator</span>}<span className="tag">{p.tag}</span>
              <p>{p.text}</p>
              <button className="ghost small" onClick={() => like(p._id)}>♥ {p.likes.length}</button>
            </article>
          ))}
        </div>
        <aside className="panel">
          <h3>Leaderboard</h3>
          {board.map((b, i) => (
            <div key={b._id} className="item"><span>{i + 1}. {b.name}</span><span className="muted">{b.count} solved</span></div>
          ))}
          {!board.length && <p className="muted">No one yet. Be the first.</p>}
        </aside>
      </div>
    </>
  );
}
