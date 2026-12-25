import { api } from '../api';
import { useEffect } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Login({register=false}) {
  const [preview,setPreview]=useState(false);
  useEffect(()=>{if(import.meta.env.PROD) api('/health').then(d=>setPreview(d.accounts===false)).catch(()=>{});},[]);
  const { login } = useAuth();
  const nav = useNavigate();
  const [reg, setReg] = useState(register);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { await login(reg ? '/auth/register' : '/auth/login', f); nav(window.location.search === '?cup' ? '/cup' : window.location.search === '?arena' ? '/' : '/dashboard'); }
    catch (x) { setErr(x.message); }
  };
  if(preview) return <div className="panel"><h2>Guest practice is open</h2><p>Account registration and saved rankings are pending database setup.</p><button className="btn" onClick={()=>nav('/duel')}>Start a guest challenge</button></div>;
  return (
    <form className="panel form" onSubmit={submit}>
      <h2>{reg ? 'Create account' : 'Log in'}</h2>
      {reg && <input aria-label="Name" autoComplete="name" required placeholder="Name" value={f.name} onChange={set('name')} />}
      <input aria-label="Email" autoComplete="email" required placeholder="Email" type="email" value={f.email} onChange={set('email')} />
      <input aria-label="Password" autoComplete={reg?"new-password":"current-password"} minLength={6} required placeholder="Password (6+ characters)" type="password" value={f.password} onChange={set('password')} />
      {err && <p className="err">{err}</p>}
      <button className="btn">{reg ? 'Create account' : 'Log in'}</button>
      <button type="button" className="ghost" onClick={() => setReg(!reg)}>
        {reg ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  );
}
