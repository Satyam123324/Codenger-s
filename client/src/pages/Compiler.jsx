import { useState } from 'react';
import { api } from '../api';
import { LANGS, STARTERS } from '../starters';

export default function Compiler() {
  const [lang, setLang] = useState(LANGS.find(([key])=>key===localStorage.getItem('lang'))?.[0] || LANGS[0][0]);
  const [codes, setCodes] = useState({});
  const [input, setInput] = useState('');
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);
  const code = codes[lang] ?? STARTERS[lang];
  const run = async () => {
    setBusy(true); setOut(null);
    try { setOut(await api('/compile', { method: 'POST', body: { language: lang, code, input } })); }
    catch (x) { setOut({ error: x.message }); }
    setBusy(false);
  };
  return (
    <>
      
      <div className="workbench"><div className="panel">
        {LANGS.length===1 && <p className="muted">JavaScript sandbox &middot; Use the provided stdin reader and console.log.</p>}
          <div className="tabs">
          {LANGS.map(([k, name]) => <button key={k} className={lang === k ? 'on' : ''} onClick={() => { setLang(k); setOut(null); }}>{name}</button>)}
        </div>
        <textarea spellCheck="false" value={code} onChange={(e) => setCodes({ ...codes, [lang]: e.target.value })} />
        </div><div className="panel"><h3>Input (stdin)</h3>
        <textarea className="short" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn" onClick={run} disabled={busy}>{busy ? 'Running…' : 'Run'}</button>
        <h3>Output</h3>{!out && <p className="muted">Run your code to see the output here.</p>}{out?.error && <pre className="err">{out.error}</pre>}
        {out && !out.error && (
          <pre className="sample">
            {out.timedOut ? 'Time limit exceeded (3 seconds)' : out.stdout}
            {out.stderr && <span className="bad">{'\n' + out.stderr}</span>}
          </pre>
        )}
      </div></div>
    </>
  );
}
