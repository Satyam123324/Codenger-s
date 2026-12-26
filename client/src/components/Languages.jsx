import { LANGS } from '../starters';

export function preferredLanguage(){
  const saved = localStorage.getItem('lang');
  return LANGS.find(([id])=>id===saved)?.[0] || LANGS[0][0];
}

const guidance = {
  python: 'Read from standard input and print the answer.',
  java: 'Use a public class named Main with no package declaration.',
  c: 'Read from stdin and write to stdout.',
  cpp: 'Use C++17, cin and cout. The standard library is available.',
  javascript: 'Use the provided stdin reader and console.log.'
};

export default function Languages({value,onChange,busy}){
  return <>
    <div className="tabs language-tabs" role="group" aria-label="Programming language">
      {LANGS.map(([id,name])=><button key={id} type="button" disabled={busy}
        aria-pressed={value===id} className={value===id?'on':''}
        onClick={()=>{
          if(value===id)return;
          localStorage.setItem('lang',id);
          onChange(id);
        }}>{name}</button>)}
    </div>
    <p className="muted language-note" role="status">
      {busy ? 'Running your code. This may take a few seconds.' : guidance[value]}
    </p>
  </>;
}
