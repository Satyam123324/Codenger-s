import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

const pages = {
  hub:['Library','Learning hub','Choose a lesson, plan your week or start a timed challenge.','/plan','Build a plan'],
  dashboard:['Progress','Dashboard','Review your streak, topic coverage and recent activity.','/practice?view=todo','Continue practice'],
  practice:['Training','Coding practice','Pick a company or a topic. Write a solution and submit it against hidden tests.','/compiler','Open compiler'],
  compiler:['Workspace','Code lab','Run a program with your own input in five languages.','/practice','Find a challenge'],
  bank:['Checklist','Question bank','Track your progress through the complete topic checklist.','/practice?company=all','Company tracks'],
  learn:['Library','Video lessons','Watch a walkthrough and follow the notes at your own pace.','/articles','Read articles'],
  articles:['Library','Articles & notes','Read topic guides and explore attached study material.','/learn','Video lessons'],
  plan:['Training','Study plan','Turn your weekly availability into a practice schedule.','/dashboard','View progress'],
  'mock-test':['Time trial','Core CS test','Test your fundamentals and review each answer after the clock stops.','/cup','Placement Cup'],
  community:['Paddock','Community','Share a question, a solution or an interview experience.','/dashboard','My stats'],
  login:['Account','Driver profile','Save your solves, keep private notes and compete in daily events.','/practice','Browse problems']
};

export default function Section({children}){
  const {pathname} = useLocation();
  const page = pathname.slice(1);
  const info = pages[page==='register'?'login':page];
  useEffect(()=>{window.scrollTo(0,0)},[pathname]);
  if(!info) return children;
  const [category,title,detail,to,label] = info;
  const number = Object.keys(pages).indexOf(page==='register'?'login':page)+1;
  return <div className={'zone zone-'+(page==='register'?'login':page)}>
    <section className="mast">
      <div><small>CH / {category}</small>
        <h1>{title}</h1><p>{detail}</p>
        <Link to={to}>{label} &rarr;</Link>
      </div>
      <svg viewBox="0 0 320 180" aria-hidden="true">
        <g transform="skewX(-16)">
          {Array.from({length:60},(_,i)=><rect key={i} x={110+i%10*23} y={23+Math.floor(i/10)*23} width="23" height="23" fill={(i+Math.floor(i/10))%2?'#fff':'transparent'} opacity=".09"/>)}
          <path fill="var(--accent)" d="M69 40h15v100H69zM47 40h8v100h-8z"/>
          <text x="101" y="141" fill="var(--accent)" fontWeight="900" fontFamily="Arial" letterSpacing="-8" fontSize="142">{String(number).padStart(2,'0')}</text>
        </g>
      </svg>
    </section>
    <div className="content">{children}</div>
  </div>;
}
