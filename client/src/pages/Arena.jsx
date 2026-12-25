import Circuit from '../components/Circuit';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

function Countdown({ deadline }) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <strong>{new Date(Math.max(0, deadline - now)).toISOString().slice(11,19)}</strong>;
}

export default function Arena() {
  const { user } = useAuth();
  const [paused,pause] = useState(false);
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let stop = false, timer;
    async function load() {
      try {
        const data = await api('/arena');
        if (stop) return;
        setEvent({ ...data, deadline: Date.now() + data.ends - data.now });
        setError(false);
        timer = setTimeout(load, Math.min(15000, data.ends - data.now + 100));
      } catch {
        if (!stop) { setError(true); timer = setTimeout(load, 5000); }
      }
    }
    load();
    return () => { stop = true; clearTimeout(timer); };
  }, []);
  const rank = event?.players.findIndex(p => p.id === user?.id);
  const me = event?.players[rank];
  const url = p => event.preview ? '/practice/'+p._id : user ? '/practice/' + p._id + '?round=' + event.round : '/login?arena';
  const next = event?.problems.find(p => !me?.solved.includes(p._id));
  return <section className="arena">
    <div className={'banner'+(paused?' paused':'')}>
      <Circuit/>
      <button className="motion" aria-label={paused?'Play animation':'Pause animation'} onClick={()=>pause(!paused)}>{paused?'Play':'II'}</button>
      <div className="clock">{event ? <>ENDS IN <Countdown deadline={event.deadline}/></> : 'DAILY CONTEST'}</div>
      <h1>Daily <em>Sprint</em></h1>
      <p>Three problems. 600 points. A fresh start at midnight UTC.</p>
      {next && <Link className="btn" to={url(next)}>{event.preview ? 'Solve as guest' : !user ? 'Log in to compete' : me ? 'Continue sprint' : 'Start sprint'} &rarr;</Link>}
      {event && !next && <b>All three solved!</b>}
      <Link className="ghost" to="/practice">Practice</Link>
    </div>
    {event?.preview && <p role="status">Practice mode &middot; Guest submissions are open. Accounts and ranked events are pending database setup.</p>}
    <div className="events">
      <Link to={event?.preview?"/duel":"/cup"}><i>01</i><span>{event?.preview?"Beat my score":"Placement Cup"}<small>6 questions &middot; 5 minutes</small></span><b>&#8599;</b></Link>
      <Link to="/placement"><i>02</i><span>Interview prep<small>6 companies &middot; 48 questions</small></span><b>&#8599;</b></Link>
    </div>
    {error && <p role="alert">Standings unavailable. Retrying automatically.</p>}
    {!event && !error && <p>Loading round...</p>}
    {event && <>
      {!event.preview && <div className="metrics">
        <div>Your score <b>{me?.score || 0} / 600</b></div>
        <div>Your rank <b>{me ? '#' + (rank+1) : '--'}</b></div>
        <div>Solved <b>{me?.solved.length || 0} / 3</b></div>
      </div>}
      <div className="boards">
        <div><h2>Today's problems</h2>
          {event.problems.map((p,i) => <Link className="task" to={url(p)} key={p._id}>
            <b>{'ABC'[i]}</b>
            <div>{p.title}<small><span className={p.level}>{p.level}</span> &middot; {p.tag}</small></div>
            <strong>{me?.solved.includes(p._id) ? 'Solved' : p.points + ' pts'}</strong>
          </Link>)}
          {!event.preview && <p className="muted">Submit through the arena to score once per problem. Ties go to the earlier final scoring submission. Practice submissions are separate.</p>}
        </div>
        {event.preview ? <div><h2>Challenge a friend</h2><div className="panel"><p>Answer six questions and share a score link. Your friend gets the same questions until midnight UTC.</p><Link to="/duel" className="btn">Start a challenge</Link></div></div> : <div><h2>Standings <small>{event.players.length} ranked</small></h2>
          <div className="ladder">
            {!event.players.length && <p>First place is open. Solve a problem to claim it.</p>}
            {event.players.map((p,i) => <div className={i===rank?'mine':''} key={p.id}>
              <span>#{i+1}</span><b>{p.name}{i===rank?' (you)':''}</b><strong>{p.score}</strong>
            </div>)}
          </div>
          <p className="muted">Updates every 15 seconds</p>
        </div>}
      </div>
    </>}
  </section>;
}
