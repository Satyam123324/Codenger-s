import { runCode } from './runner.js';
import { once } from 'node:events';
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import express from 'express';
import { MongoMemoryServer } from 'mongodb-memory-server';
import routes from './routes.js';
import { Problem } from './models.js';
import { Acceptance, standings, selectRound } from './arena.js';

test('UTC rollover and tie order', () => {
  const pool = ['easy','medium','hard','easy'].map((level,id)=>({level,id}));
  assert.equal(selectRound(pool,86399999).problems[0].id,0);
  assert.equal(selectRound(pool,86400000).problems[0].id,3);
  const rows = [3,1,2].map(time => ({user:{_id:time},points:100,time}));
  assert.deepEqual(standings(rows).map(p=>p.last),[1,2,3]);
});

test('daily sprint through HTTP',async t=>{
  const mongo = await MongoMemoryServer.create();
  t.after(async()=>{await mongoose.disconnect(); await mongo.stop()});
  await mongoose.connect(mongo.getUri());
  await Acceptance.init();
  await Problem.insertMany(['easy','medium','hard'].map(level=>({
    level, title:level, tests:[{input:'1',output:'1'},{input:'2',output:'2'}]
  })));
  const app = express();
  app.use(express.json(),routes);
  const server = app.listen(0,'127.0.0.1');
  t.after(()=>{server.close()});
  await once(server, 'listening');
  let token;
  async function request(path,body,status=200) {
    const res = await fetch('http://127.0.0.1:'+server.address().port+path,{
      method: body?'POST':'GET',headers:{'Content-Type':'application/json', Authorization:'Bearer '+token},
      body:JSON.stringify(body)
    });
    const data = await res.json();
    assert.equal(res.status,status,JSON.stringify(data));
    return data;
  }
  const {round,problems} = await request('/arena');
  const path = '/problems/'+problems[0]._id+'/run';
  const entry = {language:'javascript',code:'process.stdin.pipe(process.stdout)',round};
  await request(path,entry,401);
  token = (await request('/auth/register',{name:'Tester',email:'test@example.org',password:'examplepass'})).token;
  const duel=await request('/duel/start',{});
  const result=await request('/duel/finish',{ticket:duel.ticket,answers:duel.questions.map(()=>-1)});
  assert.equal(result.score,0);
  const rival=await request('/duel/start',{rival:result.result});
  assert.equal(rival.rival.score,0);
  await request('/duel/start',{rival:duel.ticket},400);
  const bank = await request('/placement');
  assert.equal(new Set(bank.map(q=>q.q)).size,48);
  assert.ok(bank.every(q=>q.options.length===4 && q.options[q.answer] && q.why));
  const noon = round*86400000+43200000;
  const clock = t.mock.method(Date,'now',()=>noon);
  const {day} = await request('/cup');
  await request('/cup/start',{day});
  const attempt = await request('/cup');
  assert.equal(attempt.questions.length,6);
  assert.equal(new Set(attempt.questions.map(q=>q.company)).size,6);
  assert.ok(attempt.questions.every(q=>!('answer' in q)));
  const answers = attempt.questions.map(q=>bank.find(b=>b.id===q.id).answer);
  clock.mock.mockImplementation(()=>noon+300001);
  await request('/cup/submit',{day,answers},409);
  clock.mock.mockImplementation(()=>noon+12000);
  await request('/cup/start',{day});
  assert.equal((await request('/cup')).deadline,attempt.deadline);
  await request('/cup/submit',{day,answers:[9]},400);
  assert.equal((await request('/cup/submit',{day,answers})).score,6);
  await request('/cup/submit',{day,answers},409);
  const cup = await request('/cup');
  assert.equal(cup.players[0].duration,12000);
  assert.equal(cup.finished,true);
  clock.mock.restore();
  await request(path,{...entry,round:round-1},409);
  assert.equal((await request(path,{...entry,round:undefined})).passed,true);
  assert.equal((await request(path,{...entry,code:'console.log(1)'})).passed,false);
  assert.deepEqual((await request('/arena')).players,[]);
  for(let i=0;i<2;i++) assert.equal((await request(path,entry)).scored,true);
  assert.equal((await request('/arena')).players[0].score,100);
});

test('production requires a judge and handles remote results', async t => {
  const old = process.env;
  process.env = { ...old, NODE_ENV: 'production', JUDGE_URL: '', COMPILER_SNAPSHOT: '' };
  t.after(() => { process.env = old; });
  assert.match((await runCode('python','pass',[''])).error, /isolated judge/);
  const local = await runCode('javascript',"const data=require('fs').readFileSync(0,'utf8'); console.log(Number(data)*2)",['2','3']);
  assert.deepEqual(local.results.map(r=>r.stdout.trim()),['4','6']);
  process.env.JUDGE_URL = 'https://judge.invalid';
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json({
    status: { id: 3 }, stdout: 'NDI='
  }));
  const result = await runCode('python','print(42)',['']);
  assert.equal(result.results[0].stdout, '42');
  mock.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  assert.match((await runCode('python','pass',[''])).error, /unavailable/);
});
