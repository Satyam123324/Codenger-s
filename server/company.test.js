import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import express from 'express';
import routes from './routes.js';
import { seed } from './seed.js';

// Reference submissions use small-instance algorithms to independently verify fixtures.
const reference = {
  'Palette changes':'return a.filter((x,j)=>j>0&&x!==a[j-1]).length',
  'Gallery balance':'let r=sum(a),l=0;for(let j=0;j<n;j++){r-=a[j];if(l===r)return j+1;l+=a[j]}return -1',
  'Canvas skyline':'let best=0;for(let j=0;j<n;j++){let h=Infinity;for(let t=j;t<n;t++){h=Math.min(h,a[t]);best=Math.max(best,h*(t-j+1))}}return best',
  'Sale markdown':'let peak=0,best=0;for(let v of a){peak=Math.max(peak,v);best=Math.max(best,peak-v)}return best',
  'Coupon streak':'let l=0,best=0,last=new Map();for(let j=0;j<n;j++){l=Math.max(l,last.get(a[j])||0);last.set(a[j],j+1);best=Math.max(best,j-l+1)}return best',
  'Dispatch inversions':'let ans=0;for(let j=0;j<n;j++)for(let t=0;t<j;t++)if(a[t]>a[j])ans++;return ans',
  'Peak pickup minute':'let best=0;for(let j=1;j<n;j++)if(a[j]>a[best])best=j;return best+1',
  'Circular fuel credits':'let start=0,b=0,c=Math.floor(sum(a)/n);for(let j=0;j<n;j++){b+=a[j]-c;if(b<0){start=j+1;b=0}}return start+1',
  'Tunnel signal span':'let ans=Array(n).fill(0);for(let j=0;j<n;j++){let h=Infinity;for(let t=j;t<n;t++){h=Math.min(h,a[t]);ans[t-j]=Math.max(ans[t-j],h)}}return ans.join(" ")',

  'Warehouse overflow': 'return a.reduce((s,v)=>s+Math.max(v-k,0),0)',
  'Cart pair offers': 'let pairs=0; for(let i=0;i<n;i++) for(let j=0;j<i;j++) pairs+=a[i]+a[j]===k; return pairs',
  'Fleet partition': 'return partition(Math.min,Math.max, b=>sum(b))',
  'Latency recovery': 'let best=0,r=0; for(const v of a){r=v<=k?r+1:0;best=Math.max(best,r)}return best',
  'Search diversity': 'let best=0;for(let i=0;i<n;i++){let s=new Set();for(let j=i;j<n;j++){s.add(a[j]);if(s.size<=k)best=Math.max(best,j-i+1)}}return best',
  'Index merge cost': 'let f=matrix();for(let i=n-1;i>=0;i--)for(let j=i+1;j<n;j++){f[i][j]=Infinity;for(let t=i;t<j;t++)f[i][j]=Math.min(f[i][j],f[i][t]+f[t+1][j]+sum(a.slice(i,j+1)))}return f[0][n-1]',
  'Build regressions': 'return a.filter((x,i)=>i>0 && x>=a[i-1]+k).length',
  'Editor checkpoints': 'let x=0,y=0;for(const v of a)[x,y]=[y,Math.max(y,x+v)];return y',
  'Telemetry quantile': 'return sums().sort((x,y)=>x-y)[k-1]',
  'Training certificates': 'return a.reduce((c,v)=>c+Number(v>=k),0)',
  'Shuttle batches': 'a.sort((x,y)=>x-y);if(a[n-1]>k)return -1;let l=0,r=n-1,t=0;while(l<=r){if(a[l]+a[r]<=k)l++;r--;t++}return t',
  'Exam hall teams': 'return partition(Math.max,(x,y)=>x+y,b=>Math.max(...b)-Math.min(...b))',
  'Shift handoff': 'for(let j=0;j<k;j++)a.unshift(a.pop());return a.join(" ")',
  'Audit windows': 'return sums().filter(s=>s%k===0).length',
  'Server migration': 'return partition(Math.min,(x,y)=>x+y,b=>Math.max(...b))',
  'Invoice rounding': 'return a.reduce((s,x)=>s+Math.ceil(x/k)*k-x,0)',
  'Project milestones': 'let f=[];for(let i=0;i<n;i++){f[i]=1;for(let j=0;j<i;j++)if(a[j]<a[i])f[i]=Math.max(f[i],1+f[j])}return Math.max(...f)',
  'Campaign reach': 'let f=matrix();for(let g=1;g<=k;g++){let end=-Infinity;f[g][0]=-Infinity;for(let j=1;j<=n;j++){end=Math.max(end,f[g-1][Math.max(0,j-2)])+a[j-1];f[g][j]=Math.max(f[g][j-1],end)}}return f[k][n]'
};

const prelude = String.raw`
const [header,line] = require('fs').readFileSync(0,'utf8').trim().split('\n');
const [n,k] = header.split(' ').map(Number), a=line.split(' ').map(Number);
const sum = b=>b.reduce((s,x)=>s+x,0);
const matrix=()=>Array.from({length:n+1},()=>Array(n+1).fill(0));
function sums(){
  const out=[];
  for(let i=0;i<n;i++){
    let total=0;
    for(let j=i;j<n;j++) out.push(total+=a[j]);
  }
  return out;
}
function partition(best,combine,cost){
  const dp=matrix();
  for(let j=1;j<=n;j++)dp[1][j]=cost(a.slice(0,j));
  for(let g=2;g<=k;g++)for(let j=g;j<=n;j++){
    dp[g][j]=best();
    for(let i=g-1;i<j;i++)
      dp[g][j]=best(dp[g][j],combine(dp[g-1][i],cost(a.slice(i,j))));
  }
  return dp[k][n];
}
`;

test('company coding tracks accept reference submissions and persist progress',async t=>{
  const db = await MongoMemoryServer.create();
  t.after(async()=>{await mongoose.disconnect(); await db.stop()});
  await mongoose.connect(db.getUri());
  await seed();
  await seed();
  const app = express();
  app.use(express.json(),routes);
  const server=app.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  let token;
  async function request(path,body){
    const res=await fetch('http://127.0.0.1:'+server.address().port+path,{
      method:body?'POST':'GET',body:JSON.stringify(body),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+token}
    });
    assert.equal(res.status,200);
    return res.json();
  }
  token=(await request('/auth/register',{name:'QA',email:'qa@example.org',password:'testonly'})).token;
  const pool=(await request('/problems')).filter(p=>p.company);
  assert.equal(pool.length,27);
  const names=new Set(pool.map(p=>p.company));
  assert.equal(names.size,9);
  for(const name of names)assert.deepEqual(pool.filter(p=>p.company===name).map(p=>p.level).sort(),['easy','hard','medium']);
  for(const p of pool){
    const path='/problems/'+p._id;
    const detail=await request(path);
    assert.equal(detail.total,8);
    assert.equal(detail.tests,undefined);
    const code=prelude+'console.log((()=>{'+reference[p.title]+'})())';
    const verdict=await request(path+'/run',{language:'javascript',code});
    assert.ok(verdict.passed,p.title+' '+JSON.stringify(verdict));
  }
  assert.equal((await request('/me')).solved.length,27);
});
