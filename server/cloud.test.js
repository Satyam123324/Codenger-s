import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';
import mongoose from 'mongoose';
import {MongoMemoryServer} from 'mongodb-memory-server';

test('hosted configuration supports accounts, sandbox submissions and saved progress',async t=>{
  const db=await MongoMemoryServer.create();
  t.after(async()=>{await mongoose.disconnect(); await db.stop()});
  process.env.NODE_ENV='production';
  process.env.MONGODB_URI=db.getUri();
  process.env.JWT_SECRET=randomBytes(48).toString('hex');
  process.env.JUDGE_URL='';
  const {default:app}=await import('./cloud.js');
  const server=app.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  let token;
  async function request(path,body){
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/api'+path,{
      method:body?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
      body:JSON.stringify(body)
    });
    assert.equal(res.status,200,path);
    return res.json();
  }
  assert.equal((await request('/health')).accounts,true);
  const account={name:'Tester',email:'sample@example.org',password:'temporary-pass'};
  await request('/auth/register',account);
  token=(await request('/auth/login',account)).token;
  assert.equal((await request('/bank')).items.length,550);
  assert.equal((await request('/quiz')).length,8);
  const pool=await request('/problems');
  assert.equal(pool.length,159);
  const id=pool.find(p=>p.title==='Palette changes')._id;
  const code="const [, ...a]=require('fs').readFileSync(0,'utf8').trim().split(/\\s+/);console.log(a.filter((v,i)=>i&&v!==a[i-1]).length)";
  const result=await request('/problems/'+id+'/run',{language:'javascript',code});
  assert.equal(result.passed,true);
  assert.ok((await request('/me')).solved.includes(id));
  assert.equal((await request('/arena')).problems.length,3);
  assert.ok((await request('/cup')).day);
});

test('public practice works before account setup',async t=>{
  process.env.NODE_ENV='production';
  process.env.JWT_SECRET=randomBytes(48).toString('hex');
  delete process.env.MONGODB_URI;
  delete process.env.MONGO_URI;
  const {default:app}=await import('./cloud.js?preview');
  const server=app.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const get=async path=>(await fetch('http://127.0.0.1:'+server.address().port+'/api/'+path)).json();
  assert.equal((await get('health')).accounts,false);
  assert.equal((await get('problems')).length,159);
  assert.equal((await get('bank')).items.length,550);
  assert.equal((await get('quiz')).length,8);
  assert.equal((await get('arena')).preview,true);
});
