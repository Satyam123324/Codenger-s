// Explicit smoke test. Each non-JavaScript request uses one sandbox creation.
import assert from 'node:assert/strict';
const base = process.argv[2] || 'http://127.0.0.1:5000';
const programs = {
  python: 'import sys\nprint(sum(map(int,sys.stdin.read().split())))',
  java: 'import java.util.*; public class Main {public static void main(String[] args){Scanner s=new Scanner(System.in);System.out.println(s.nextLong()+s.nextLong());}}',
  c: '#include <stdio.h>\nint main(void){long long a,b;scanf("%lld%lld",&a,&b);printf("%lld",a+b);return 0;}',
  cpp: '#include <bits/stdc++.h>\nusing namespace std; int main(){long long a,b; cin>>a>>b; cout<<a+b;}',
  javascript: "console.log(require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number).reduce((a,b)=>a+b))"
};
const languages = process.argv.length>3 ? process.argv.slice(3) : Object.keys(programs);
async function api(path,body) {
  const response=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(61000)});
  if(!response.ok) throw Error('HTTP '+response.status+' on '+path);
  return response.json();
}
console.log(await api('health'));
const problem=(await api('problems')).find(p=>p.title==='Sum of two numbers');
assert.ok(problem);
for(const language of languages){
  try {
    const code=programs[language];
    assert.ok(code);
    const result=await api('problems/'+problem._id+'/run',{code,language});
    assert.ok(result.passed, JSON.stringify(result).slice(0,480));
    console.log(language,result.tests.length,'tests passed');
    if(process.env.CHECK_STDIN==='1'){
      const out=await api('compile',{code,language,input:'20 22\n'});
      assert.equal(out.stdout?.trim(),'42',JSON.stringify(out).slice(0,240));
      console.log(language,'custom input passed');
    }
  }catch(e){ console.error(language,e.message);process.exitCode=1; }
}
