import { useState } from 'react';
import { api } from '../api';
import Languages, { preferredLanguage } from '../components/Languages';
import { STARTERS } from '../starters';

export default function Compiler() {
  const [lang, setLang] = useState(preferredLanguage);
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
        <Languages value={lang} busy={busy} onChange={k=>{setLang(k);setOut(null)}} />
        <textarea aria-label="Source code" readOnly={busy} spellCheck="false" value={code} onChange={(e) => setCodes({ ...codes, [lang]: e.target.value })} />
        </div><div className="panel"><h3>Input (stdin)</h3>
        <textarea aria-label="Standard input" readOnly={busy} className="short" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn" onClick={run} disabled={busy}>{busy ? 'Running…' : 'Run'}</button>
        <h3>Output</h3>{!out && <p className="muted">Run your code to see the output here.</p>}{out?.error && <pre className="err">{out.error}</pre>}
        {out && !out.error && (
          <pre className="sample">
            {out.timedOut ? 'Time limit exceeded (3 seconds)' : out.stdout || (!out.stderr && (out.code ? 'Program failed' : 'Program finished without output.'))}
            {out.stderr && <span className="bad">{'\n' + out.stderr}</span>}
          </pre>
        )}
      </div></div>
    </>
  );
}
