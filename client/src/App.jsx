import Duel from './pages/Duel';
import Section from './components/Section';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import Arena from './pages/Arena';

import Placement from './pages/Placement';
import Cup from './pages/Cup';
import { useState } from 'react';

import { useAuth } from './auth';
import { CHANNEL } from './api';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Learn from './pages/Learn';
import Articles from './pages/Articles';
import Practice from './pages/Practice';
import Bank from './pages/Bank';
import Solve from './pages/Solve';
import Compiler from './pages/Compiler';
import Plan from './pages/Plan';
import Quiz from './pages/Quiz';
import Community from './pages/Community';
import Login from './pages/Login';

const LINKS = [['/duel','Guest challenge'],['/practice?company=all','Company coding'],['/dashboard','Dashboard'],['/compiler','Compiler'],['/bank','Question bank'],['/mock-test','Mock test'],['/plan','Study plan'],['/learn','Videos'],['/articles','Articles'],['/community','Community'],['/hub','Learning hub']];

export default function App() {
  const [open,setOpen] = useState(false);

  const { user, logout } = useAuth();
  return (
    <>
      <header className="pit" onKeyDown={e=>{if(e.key==='Escape') setOpen(false)}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
        <Link to="/" className="logo" onClick={()=>setOpen(false)}>
          <svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true"><path fill="currentColor" d="M12 2h24l-5 8H15l-4 6 4 6h16l-5 8H10L0 16Z"/><path fill="#fff" d="M18 13h15l-4 6H14Z"/></svg>
          Codenger<span>Hub</span>
        </Link>
        <nav aria-label="Primary" onClick={()=>setOpen(false)}>
          <NavLink to="/">Arena</NavLink><NavLink to="/cup">Placement Cup</NavLink>
          <NavLink to="/practice">Practice</NavLink><NavLink to="/placement">Interview prep</NavLink>
        </nav>
        <div className="tools">
          <button className="more" aria-expanded={open} onClick={()=>setOpen(!open)}>Explore &#8964;</button>
          {open && <div className="fly" onClick={()=>setOpen(false)}>
            {LINKS.map(([to,t])=><NavLink key={to} to={to}>{t}</NavLink>)}
            <a href={CHANNEL} target="_blank" rel="noreferrer">YouTube &#8599;</a>
          </div>}
        </div>
        <div className="auth" onClick={()=>setOpen(false)}>
          {user ? (
            <>
              <span className="who">{user.name}{user.role === 'admin' && ' (admin)'}</span>
              <button className="ghost" onClick={logout}>Log out</button>
            </>
          ) : (
            <><Link className="signin" to="/login">Log in</Link><Link className="btn signup" to="/register">Sign up</Link></>
          )}
        </div>
      </header>
      <main>
        <Section><Routes>
          <Route path="/" element={<Arena />} />
          <Route path="/placement" element={<Placement />} />
          <Route path="/duel" element={<Duel />} />
          <Route path="/cup" element={<Cup key={user?.id || 'guest'} />} />
          <Route path="/hub" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/practice/:id" element={<Solve />} />
          <Route path="/bank" element={<Bank />} />
          <Route path="/compiler" element={<Compiler />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/mock-test" element={<Quiz />} />
          <Route path="/community" element={<Community />} />
          <Route path="/login" element={<Login key="login" />} />
          <Route path="/register" element={<Login key="register" register />} />
        </Routes></Section>
      </main>
      <footer>Built by Satyam for Codenger’s</footer>
    </>
  );
}
