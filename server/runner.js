// Production uses isolated judges. Only trusted development code may run locally.
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const py = process.platform === 'win32' ? 'python' : 'python3';
const LANGS = {
  python:     { file: 'main.py',   run: () => [py, 'main.py'] },
  javascript: { file: 'main.js',   run: () => ['node', 'main.js'] },
  c:          { file: 'main.c',    compile: ['gcc', 'main.c', '-O2', '-o', 'main'], run: (d) => [path.join(d, 'main')] },
  cpp:        { file: 'main.cpp',  compile: ['g++', 'main.cpp', '-O2', '-std=c++17', '-o', 'main'], run: (d) => [path.join(d, 'main')] },
  java:       { file: 'Main.java', compile: ['javac', 'Main.java'], run: (d) => ['java', '-Xmx256m', '-cp', d, 'Main'] },
};

function exec(cmd, args, { cwd, input = '', timeout }) {
  return new Promise((resolve) => {
    let out = '', err = '', done = false;
    const p = spawn(cmd, args, { cwd });
    const finish = (r) => { if (!done) { done = true; clearTimeout(t); resolve({ out, err, ...r }); } };
    const t = setTimeout(() => { p.kill('SIGKILL'); finish({ timedOut: true }); }, timeout);
    p.stdout.on('data', (d) => { if (out.length < 100000) out += d; });
    p.stderr.on('data', (d) => { if (err.length < 10000) err += d; });
    p.on('error', (e) => finish({ missing: e.code === 'ENOENT', err: e.message }));
    p.on('close', (code) => finish({ code }));
    p.stdin.on('error', () => {});
    p.stdin.end(input);
  });
}

export async function runCode(lang, code, inputs) {
  if (typeof lang !== 'string' || !Object.hasOwn(LANGS, lang)) return { error: 'Unsupported language' };
  if (process.env.JUDGE_URL) return remoteJudge(lang, code, inputs);
  if (process.env.NODE_ENV === 'production' && lang === 'javascript') {
    const {judgeJS} = await import('./sandbox.js');
    return judgeJS(code,inputs);
  }
  if (process.env.NODE_ENV === 'production' && process.env.COMPILER_SNAPSHOT) {
    const {judgeCompiled} = await import('./compiler.js');
    return judgeCompiled(lang, code, inputs);
  }
  if (process.env.NODE_ENV === 'production') return { error: 'Configure an isolated judge to enable submissions.' };
  const L = LANGS[lang];
  if (!L) return { error: 'Unsupported language' };
  const dir = await mkdtemp(path.join(tmpdir(), 'codenger-'));
  try {
    await writeFile(path.join(dir, L.file), code);
    if (L.compile) {
      const c = await exec(L.compile[0], L.compile.slice(1), { cwd: dir, timeout: 20000 });
      if (c.missing) return { error: `"${L.compile[0]}" is not installed on the computer running the server.` };
      if (c.code !== 0) return { error: 'Compile error:\n' + (c.err || c.out) };
    }
    const [cmd, ...args] = L.run(dir);
    const results = [];
    for (const input of inputs) {
      const r = await exec(cmd, args, { cwd: dir, input, timeout: 3000 });
      if (r.missing) return { error: `"${cmd}" is not installed on the computer running the server.` };
      results.push({ stdout: r.out, stderr: r.err, timedOut: r.timedOut, code: r.code });
    }
    return { results };
  } finally {
    rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

async function remoteJudge(lang, code, inputs) {
  const language_id = { python: 71, javascript: 63, cpp: 54, c: 50, java: 62 }[lang];
  const results = [];
  const encode = text => Buffer.from(text).toString('base64');
  const decode = text => Buffer.from(text || '', 'base64').toString();
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.JUDGE_TOKEN) headers['X-Auth-Token'] = process.env.JUDGE_TOKEN;
  try {
    for (const input of inputs) {
      const response = await fetch(process.env.JUDGE_URL + '/submissions?base64_encoded=true&wait=true', {
        method: 'POST', headers, signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ language_id, source_code: encode(code), stdin: encode(input), cpu_time_limit: 3 })
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      const status = data.status?.id;
      if (status === 6) return { error: decode(data.compile_output) || 'Compile error' };
      if (![3,5,7,8,9,10,11,12,14].includes(status)) throw new Error();
      results.push({ code: status === 3 ? 0 : 1, timedOut: status === 5,
        stdout: decode(data.stdout), stderr: decode(data.stderr) || (status === 3 ? '' : data.status.description) });
    }
    return { results };
  } catch {
    return { error: 'Judge unavailable. Please retry later.' };
  }
}
