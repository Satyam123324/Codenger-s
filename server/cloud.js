import express from 'express';
import mongoose from 'mongoose';
import {createHash} from 'node:crypto';
import {seed,catalog,quizBank} from './seed.js';
import {Problem,Question,User} from './models.js';
import {Acceptance,selectRound} from './arena.js';
import routes from './routes.js';

const app = express();
const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
const preview = !uri;
let ready;
const Budget = mongoose.models.Budget || mongoose.model('Budget',new mongoose.Schema({
  _id:String, count:Number, expires:{type:Date,expires:0}
}));
async function open(){
  await mongoose.connect(uri,{maxPoolSize:5,serverSelectionTimeoutMS:8000});
  await Promise.all([Problem,Question,User,Acceptance,Budget].map(m=>m.init()));
  await seed();
}
const pool = preview ? catalog().map((p,i)=>({...p,_id:'preview-'+i})) : [];
const cards = pool.map(({_id,title,level,tag,source,company})=>({_id,title,level,tag,source,company}));
const limited = new Map();
app.disable('x-powered-by');
app.use(express.json({limit:'100kb'}));
app.use('/api',async(req,res,next)=>{
  res.set('Cache-Control','private, no-store');
  if(process.env.NODE_ENV!=='production' || !(process.env.JWT_SECRET?.trim().length>=32))
    return res.status(503).json({error:'Deployment configuration incomplete.'});
  try {
    if(!preview) await (ready ||= open().catch(e=>{ready=null;throw e}));
    if(req.method==='POST' && /^\/(auth\/|duel\/|compile|problems\/[^/]+\/run|posts|quiz\/submit)/.test(req.path)){
      const minute = Math.floor(Date.now()/60000);
      const key = createHash('sha256').update([process.env.JWT_SECRET,req.headers['x-vercel-forwarded-for'] || req.ip,minute].join(':')).digest('hex');
      let count;
      if(preview){
        if(limited.size>3000) limited.clear();
        count=(limited.get(key)||0)+1;
        limited.set(key,count);
      }else{
        count=(await Budget.findByIdAndUpdate(key,{$inc:{count:1},$setOnInsert:{expires:new Date(Date.now()+120000)}},{upsert:true,new:true})).count;
      }
      if(count>15) return res.status(429).json({error:'Too many attempts. Retry in one minute.'});
    }
    if(req.path==='/health')return res.json({accounts:!preview,judge:process.env.JUDGE_URL?'remote':process.env.COMPILER_SNAPSHOT?'sandbox':'javascript'});
    if(!preview || req.path.startsWith('/duel/')) return next();
    if(req.path==='/bank' || req.path==='/quiz' || req.path==='/quiz/submit'){
      req.previewQuiz=quizBank().map((q,i)=>({...q,_id:'question-'+i}));
      req.previewPool=cards;
      req.headers.authorization='';
      return next();
    }
    if(req.method==='GET'){
      if(req.path==='/problems') return res.json(cards);
      if(req.path==='/arena')return res.json({...selectRound(cards.filter(p=>!p.company),Date.now()),players:[],preview:true});
      if(req.path==='/potd')return res.json(cards[Math.floor(Date.now()/86400000)%cards.length]);
      if(req.path==='/cup')return res.json({preview:true,players:[],questions:[],now:Date.now()});
      if(req.path==='/placement')return next();
      if(['/articles','/videos','/posts','/leaderboard'].includes(req.path))return res.json([]);
    }
    if(req.method==='POST' && req.path==='/compile')return next();
    const match = req.path.match(/^\/problems\/preview-(\d+)(\/run)?$/);
    if(match && pool[match[1]] && req.method===(match[2]?'POST':'GET')){
      req.previewProblem=pool[match[1]];
      req.headers.authorization='';
      return next();
    }
    return res.status(503).json({error:'Practice mode. Accounts and competitions are awaiting database setup.'});
  } catch(e) {
    console.error('Service unavailable',e.name,e.code);
    res.status(503).json({error:'Database unavailable. Try again shortly.'});
  }
});
app.use('/api',routes);
app.use((_,res)=>res.status(404).json({error:'Unknown endpoint'}));
export default app;
