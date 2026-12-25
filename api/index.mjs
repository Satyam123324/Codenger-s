import app from '../server/cloud.js';
export default function handler(req,res){
  const path = new URL(req.url,'https://local').searchParams.get('__route');
  if(path && /^[\w/-]+$/.test(path)) req.url='/api/'+path;
  return app(req,res);
}
