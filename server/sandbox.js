import { getQuickJS } from 'quickjs-emscripten';

// Each test has its own WebAssembly VM. Its global scope gets only strings and
// guest-side I/O shims. Never pass host objects or module loaders to submissions.
export async function judgeJS(code, inputs) {
  const engine = await getQuickJS();
  const results = [];
  for (const input of inputs) {
    const vm = engine.newContext();
    try {
      const deadline = Date.now() + 3000;
      vm.runtime.setMemoryLimit(32 * 1024 * 1024);
      vm.runtime.setMaxStackSize(512 * 1024);
      vm.runtime.setInterruptHandler(() => Date.now() >= deadline);
      const init = vm.evalCode(`
        let output = '';
        const inputText = ${JSON.stringify(input)};
        const write = s => {
          output += String(s);
          if (output.length > 100000) throw Error('Output limit exceeded');
        };
        const console = { log: (...args) => write(args.join(' ') + '\\n') };
        const process = {stdout: {write}};
        const require = name => {
          if(name !== 'fs' && name !== 'node:fs') throw Error('Only stdin is supported');
          return { readFileSync: fd => {
            if(fd !== 0 && fd !== '/dev/stdin') throw Error('Only stdin is supported');
            return inputText;
          }};
        };
      `);
      vm.unwrapResult(init).dispose();
      const result = vm.evalCode('(function(){\n'+code+'\n})(); void 0');
      if (result.error) {
        result.error.dispose();
        const timedOut = Date.now() >= deadline;
        results.push({stdout:'',stderr:'JavaScript error. Check syntax, stdin and memory usage.',timedOut,code:1});
        if (timedOut) return {error:'Time limit exceeded (3 seconds)'};
      } else {
        result.value.dispose();
        const out = vm.evalCode('typeof output === "string" && output.length <= 100000 ? output : null');
        const handle = vm.unwrapResult(out);
        const stdout = vm.dump(handle);
        handle.dispose();
        if (typeof stdout !== 'string') return {error:'Output limit exceeded'};
        results.push({stdout,stderr:'',code:0});
      }
    } finally { vm.dispose(); }
  }
  return {results};
}
