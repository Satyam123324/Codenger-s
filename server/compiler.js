import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { Sandbox } from '@vercel/sandbox';

const driver = readFileSync(new URL('./compiler.py', import.meta.url), 'utf8');

export async function judgeCompiled(language, code, inputs) {
  let box;
  const signal = AbortSignal.timeout(51000);
  try {
    box = await Sandbox.create({
      source: {type:'snapshot', snapshotId:process.env.COMPILER_SNAPSHOT.trim()},
      persistent:false, timeout:44000, networkPolicy:'deny-all', signal
    });
    const command = await box.runCommand({
      cmd:'/vercel/runtimes/python/bin/python3', args:['-I','-c',driver],
      sudo:true, stdin:Readable.from([Buffer.from(JSON.stringify({language,code,inputs}))]), signal
    });
    if (command.exitCode !== 0) {
      console.error('Compiler supervisor exited', command.exitCode, (await command.stderr()).split('\n').slice(-2)[0]?.slice(0,150));
      return {error:'Compiler failed to start. Please retry.'};
    }
    const result = JSON.parse(await command.stdout());
    if (result.error) return {error:String(result.error).slice(0,5200)};
    if (result.results?.length !== inputs.length) throw new Error('Incomplete result');
    return result;
  } catch (e) {
    const status = e.status || e.response?.status;
    console.error('Compiler service error',e.name,status,e.code);
    if (status===402) return {error:'Monthly compiler quota reached. JavaScript is still available.'};
    if (status===429) return {error:'Compiler busy. Please retry in a minute.'};
    return {error:'Compiler unavailable. Please retry shortly.'};
  } finally {
    if(box) await box.stop({signal:AbortSignal.timeout(3000)}).catch(()=>{});
  }
}
