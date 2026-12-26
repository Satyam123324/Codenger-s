import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, CHANNEL } from '../api';

const MODS = [
  ['Company coding', 'Solve original coding challenges across nine tracks.', '/practice?company=all'],
  ['Interview prep', 'Review aptitude and core subjects with explanations.', '/placement'],
  ['Placement Cup', 'Take on a five-minute daily competition.', '/cup'],
  ['Articles', 'Read topic guides and study notes.', '/articles'],
  ['Video lessons', 'Watch the Codenger’s lessons with notes beside each one.', '/learn'],
  ['Problem sheet', 'Topic-wise problems with hints, notes and revision stars.', '/practice'],
  ['Question bank', 'All 550 questions from arrays to advanced graphs and DP, with progress ticks.', '/bank'],
  ['Online compiler', 'Run Python, Java, C, C++ or JavaScript with custom input.', '/compiler'],
  ['Study plan', 'Tell us your goal and hours. Get a week-by-week plan.', '/plan'],
  ['Mock test', 'Timed core CS quiz on OS, DBMS, networks and OOP.', '/mock-test'],
  ['Community', 'Share interview experiences, ask doubts, climb the board.', '/community'],
];

export default function Home() {

  const [potd, setPotd] = useState(null);
  useEffect(() => { api('/potd').then(setPotd).catch(() => {}); }, []);
  return (
    <section>
      <div className="cta">
        <Link className="btn" to="/practice">Open the problem sheet</Link>
        <a className="ghost" href={CHANNEL} target="_blank" rel="noreferrer">Watch on YouTube</a>
      </div>
      {potd && (
        <Link to={'/practice/' + potd._id} className="panel potd">
          <span className="tag">Problem of the day</span> <b>{potd.title}</b> <span className={'tag ' + potd.level}>{potd.level}</span>
        </Link>
      )}
      <div className="mods">
        {MODS.map(([t, d, to],i) => (
          <Link key={t} to={to} className="panel mod"><small>{String(i+1).padStart(2,"0")} &#8599;</small><h3>{t}</h3><p>{d}</p></Link>
        ))}
      </div>
    </section>
  );
}
