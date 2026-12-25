import { useEffect, useState } from 'react';
import { api, CHANNEL } from '../api';
import { useAuth } from '../auth';

const ytId = (s) => (s.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || [])[1] || s.trim();
const empty = { title: '', youtubeId: '', topic: '', notes: '' };

export default function Learn() {
  const { user } = useAuth();
  const [vs, setVs] = useState([]);
  const [open, setOpen] = useState(null);
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const load = () => api('/videos').then(setVs);
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => {
    e.preventDefault(); setErr('');
    try { await api('/videos', { method: 'POST', body: { ...f, youtubeId: ytId(f.youtubeId) } }); setF(empty); load(); }
    catch (x) { setErr(x.message); }
  };
  const del = async (id) => { await api('/videos/' + id, { method: 'DELETE' }); load(); };
  return (
    <>
      
      {user?.role === 'admin' && (
        <form className="panel form row" onSubmit={add}>
          <input placeholder="Title" value={f.title} onChange={set('title')} required />
          <input placeholder="YouTube link or video ID" value={f.youtubeId} onChange={set('youtubeId')} required />
          <input placeholder="Topic (e.g. Python)" value={f.topic} onChange={set('topic')} />
          <input placeholder="Notes or code link" value={f.notes} onChange={set('notes')} />
          <button className="btn">Add video</button>
          {err && <p className="err">{err}</p>}
        </form>
      )}
      {!vs.length && (
        <div className="panel">
          <p>No lessons yet. {user?.role === 'admin' ? 'Add your first video above.' : 'Check back soon, or watch on YouTube now.'}</p>
          <a className="btn" href={CHANNEL} target="_blank" rel="noreferrer">Open the channel</a>
        </div>
      )}
      <div className="grid">
        {vs.map((v) => (
          <article key={v._id} className="panel">
            {open === v._id ? (
              <iframe className="vid" src={`https://www.youtube.com/embed/${v.youtubeId}?autoplay=1`} title={v.title} allow="autoplay; encrypted-media" allowFullScreen />
            ) : (
              <button className="thumb" onClick={() => setOpen(v._id)} aria-label={'Play ' + v.title}>
                <img src={`https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" />
                <span className="play">▶</span>
              </button>
            )}
            <h3>{v.title}</h3>
            {v.topic && <span className="tag">{v.topic}</span>}
            {v.notes && <p className="muted">{v.notes}</p>}
            {user?.role === 'admin' && <button className="ghost small" onClick={() => del(v._id)}>Delete</button>}
          </article>
        ))}
      </div>
    </>
  );
}
