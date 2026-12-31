import {createRemoteJWKSet,jwtVerify} from 'jose'
const client='152235312371-dtdf655rslg28cqqapjidjhkts3a5nus.apps.googleusercontent.com'
const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
const error=(message,status=400)=>reply({error:message},status)
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)
export default {
 async fetch(req,env){
  const url=new URL(req.url),path=url.pathname
  const room=name=>env.ROOM.get(env.ROOM.idFromName(name))
  if(path==='/client')return reply({client})
  if(path==='/greeting'){
   const id=url.searchParams.get('id')
   return validId(id)?room('card:'+id).fetch('https://room/read'):error('Invalid card')
  }
  if(path!=='/manage')return env.ASSETS.fetch(req)
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin)return error('Invalid request',403)
  let owner
  try{
   const {payload}=await jwtVerify((req.headers.get('Authorization')||'').replace(/^Bearer /,''),keys,{audience:client,issuer:['accounts.google.com','https://accounts.google.com'],algorithms:['RS256'],requiredClaims:['sub','email','exp','iat'],maxTokenAge:'65m'})
   if(payload.email_verified!==true)throw Error()
   owner=payload.sub
  }catch{return error('Sign in with Google again to continue.',401)}
  if(Number(req.headers.get('Content-Length'))>32000000)return error('Project exceeds 32 MB. Use media links or save a local project.',413)
  let d
  try{d=await req.json()}catch{return error('Invalid data')}
  const card=['publish','unpublish'].includes(d?.action)
  if(card?!validId(d.id):!['load','save'].includes(d?.action))return error('Unknown request')
  if(d.action==='save'&&(!Array.isArray(d.project?.cards)||!d.project.cards.every(c=>validId(c.id)&&typeof c.name==='string'&&typeof c.message==='string')))return error('Invalid draft')
  if(d.action==='publish'){
   const v=d.card
   if(!v||!['name','host','message'].every(k=>typeof v[k]==='string'&&v[k].length<=180)||JSON.stringify(v).length>12000)return error('Invalid greeting')
   d.card=Object.fromEntries(['name','host','message','photoUrl','songUrl'].filter(k=>typeof v[k]==='string').map(k=>[k,v[k]]))
  }
  return room(card?'card:'+d.id:'draft:'+owner).fetch('https://room/write',{method:'POST',body:JSON.stringify({...d,owner})})
 }
}
export class Room{
 constructor(ctx){this.store=ctx.storage;this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS chunks (n INTEGER PRIMARY KEY, part TEXT)')}
 async fetch(req){
  const d=req.method==='GET'?null:await req.json()
  const row=this.sql.exec('SELECT part FROM chunks WHERE n=0').toArray()[0]
  const meta=row?JSON.parse(row.part):{}
  if(!d)return meta.card?reply(meta.card):error('This greeting is no longer available.',404)
  if(meta.owner&&meta.owner!==d.owner)return error('This card belongs to a different account.',403)
  if(d.action==='load'){
   const raw=this.sql.exec('SELECT part FROM chunks WHERE n>0 ORDER BY n').toArray().map(r=>r.part).join('')
   return reply({project:raw?JSON.parse(raw):null,revision:meta.revision||0})
  }
  if(d.action==='save'&&d.revision!==(meta.revision||0))return error('Another device saved changes. Save a local copy before reloading.',409)
  const raw=d.action==='save'?JSON.stringify(d.project):''
  const next={owner:d.owner,revision:(meta.revision||0)+1,card:d.action==='publish'?d.card:null}
  this.store.transactionSync(()=>{
   this.sql.exec('DELETE FROM chunks')
   this.sql.exec('INSERT INTO chunks VALUES(0,?)',JSON.stringify(next))
   for(let i=0,n=1;i<raw.length;n++){
    let end=Math.min(i+400000,raw.length)
    if(/[\uD800-\uDBFF]/.test(raw[end-1]))end--
    this.sql.exec('INSERT INTO chunks VALUES(?,?)',n,raw.slice(i,end));i=end
   }
  })
  return reply({revision:next.revision})
 }
}

