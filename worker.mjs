import {createRemoteJWKSet,jwtVerify} from 'jose'
const client='152235312371-dtdf655rslg28cqqapjidjhkts3a5nus.apps.googleusercontent.com'
const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
const error=(message,status=400)=>reply({error:message},status)
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)
export const validSlides=slides=>Array.isArray(slides)&&slides.length<=100&&slides.every(x=>typeof x==='string'&&/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(x))
const slugFor=name=>name.normalize('NFC').trim().split(/\s+/)[0].toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,60)||'guest'
const reserved=new Set(['secret','public-chat','demo','setup','studio','view','index','404','new-year-2027','client','reply','greeting','manage','resolve'])
export default {
 async fetch(req,env){
  const url=new URL(req.url),path=url.pathname
  const room=name=>env.ROOM.get(env.ROOM.idFromName(name))
  const directory=body=>room('public-names:v1').fetch('https://room/names',{method:'POST',body:JSON.stringify(body)})
  if(path==='/public-chat'){
   if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return error('WebSocket required',426)
   if(!['https://aniruddhamistry.in',url.origin].includes(req.headers.get('Origin')))return error('Unknown origin',403)
   return room('public-chat:v1').fetch(req)
  }
  if(path==='/resolve'){
   const slug=(url.searchParams.get('guest')||'').normalize('NFC').toLowerCase()
   if(!/^[\p{L}\p{M}\p{N}-]{1,80}$/u.test(slug))return error('Invalid name',404)
   return directory({action:'resolve',slug})
  }
  if(path==='/client')return reply({client})
  if(path==='/greeting'){
   const id=url.searchParams.get('id')
   return validId(id)?room('card:'+id).fetch('https://room/read'):error('Invalid card')
  }
  if(path==='/visit'){
   if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||Number(req.headers.get('Content-Length'))>2048)return error('Invalid visit',403)
   const v=await req.json().catch(()=>null)
   if(!validId(v?.id)||!validId(v.sid)||!['visible','hidden','left'].includes(v.state)||
    ![v.seq,v.seconds,v.stage,v.seen,v.total,v.opens].every(x=>Number.isInteger(x)&&x>=0&&x<=10000000)||v.stage>4||v.seen>v.total||v.total>100)return error('Invalid visit')
   const lookup=await room('card:'+v.id).fetch('https://room/identify',{method:'POST',body:JSON.stringify({action:'identify'})})
   if(!lookup.ok)return lookup
   const {owner,name}=await lookup.json()
   const device=String(v.device||'Unknown').replace(/[^a-z0-9 ._()+\/-]/gi,'').slice(0,85)
   const times=Array.isArray(v.times)?v.times.slice(-25).filter(x=>Number.isSafeInteger(x)&&Math.abs(Date.now()-x)<86400000):[]
   const info={device,times,state:v.state,stage:v.stage,seconds:v.seconds,seen:v.seen,total:v.total,opens:v.opens}
   return room('draft:'+owner).fetch('https://room/activity',{method:'POST',body:JSON.stringify({owner,action:'visit',id:v.id,name,sid:v.sid,seq:v.seq,info})})
  }
  if(path==='/reply'){
   if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||Number(req.headers.get('Content-Length'))>4096)return error('Invalid request',403)
   const data=await req.json().catch(()=>null)
   if(!validId(data?.id)||typeof data.message!=='string'||!data.message.trim()||data.message.length>360)return error('Enter a reply of up to 360 characters.')
   const lookup=await room('card:'+data.id).fetch('https://room/identify',{method:'POST',body:JSON.stringify({action:'identify'})})
   if(!lookup.ok)return lookup
   const {owner,name}=await lookup.json()
   return room('draft:'+owner).fetch('https://room/inbox',{method:'POST',body:JSON.stringify({owner,action:'receive',id:data.id,name,message:data.message.trim()})})
  }
  if(path!=='/manage')return env.ASSETS.fetch(req)
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin)return error('Invalid request',403)
  let owner,canName=false
  try{
   const {payload}=await jwtVerify((req.headers.get('Authorization')||'').replace(/^Bearer /,''),keys,{audience:client,issuer:['accounts.google.com','https://accounts.google.com'],algorithms:['RS256'],requiredClaims:['sub','email','exp','iat'],maxTokenAge:'65m'})
   if(payload.email_verified!==true)throw Error()
   owner=payload.sub
   canName=!!env.DOMAIN_OWNER&&payload.email.toLowerCase()===env.DOMAIN_OWNER.trim().toLowerCase()
  }catch{return error('Sign in with Google again to continue.',401)}
  if(Number(req.headers.get('Content-Length'))>32000000)return error('Project exceeds 32 MB. Use media links or save a local project.',413)
  let d
  try{d=await req.json()}catch{return error('Invalid data')}
  if(['putMedia','getMedia','removeMedia'].includes(d?.action)){
   if(!validId(d.id))return error('Invalid file')
   if(d.action==='putMedia'&&(typeof d.value!=='string'||d.value.length>15500000||!/^data:(image|audio)\/[a-z0-9.+-]+;base64,/i.test(d.value)))return error('Invalid photo or audio')
   const body=d.action==='getMedia'?{action:'load',owner}:d.action==='removeMedia'?{action:'erase',owner}:{action:'save',revision:0,owner,project:d.value}
   return room('media:'+owner+':'+d.id).fetch('https://room/write',{method:'POST',body:JSON.stringify(body)})
  }
  const card=['publish','unpublish','updateMedia'].includes(d?.action)
  if(card?!validId(d.id):!['load','save','inbox','activity','deleteReply'].includes(d?.action))return error('Unknown request')
  if(d.action==='save'&&(!Array.isArray(d.project?.cards)||!d.project.cards.every(c=>validId(c.id)&&typeof c.name==='string'&&typeof c.message==='string')))return error('Invalid draft')
  if(d.action==='publish'||d.action==='updateMedia'){
   const v=d.card
   if(!v||!['name','host','message'].every(k=>typeof v[k]==='string'&&v[k].length<=180)||JSON.stringify(v).length>16000000)return error('Invalid greeting')
   if([v.name,v.host,v.message].join('').length>320)return error('Greeting too long')
   if(v.photo&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v.photo))return error('Choose a PNG, JPEG or WebP photo')
   if(v.slides!==undefined&&!validSlides(v.slides))return error('Invalid slideshow')
   if(v.song&&!/^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(v.song))return error('Choose an audio file')
   d.card=Object.fromEntries(['name','host','message','photoUrl','songUrl','photo','song'].filter(k=>typeof v[k]==='string').map(k=>[k,v[k]]))
   if(['howrah','city','aurora','beacon','sail','camp','dawn','sikkim','sunset'].includes(v.theme))d.card.theme=v.theme
   if(v.slides?.length)d.card.slides=v.slides
  }
  delete d.importBatch
  if(canName&&d.action==='load'&&env.PRIVATE_DRAFT_BATCH)d.importBatch=JSON.parse(env.PRIVATE_DRAFT_BATCH)
  const saved=await room(card?'card:'+d.id:'draft:'+owner).fetch('https://room/write',{method:'POST',body:JSON.stringify({...d,owner})})
  if(!saved.ok||d.action!=='publish'||!canName||!d.named)return saved
  const link=await directory({action:'claim',id:d.id,slug:slugFor(d.card.name)})
  if(!link.ok)return link
  const {slug}=await link.json()
  return reply({...await saved.json(),url:'https://aniruddhamistry.in/'+encodeURIComponent(slug)})
 }
}
export class Room{
 constructor(ctx){this.ctx=ctx;this.store=ctx.storage;this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS chunks (n INTEGER PRIMARY KEY, part TEXT)')}
 openChat(){
  const active=this.ctx.getWebSockets()
  if(active.length>=150)return error('Chat full',503)
  this.sql.exec('CREATE TABLE IF NOT EXISTS chat (n INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT UNIQUE, nick TEXT, body TEXT, stamp INTEGER, parent INTEGER)')
  const [client,ws]=Object.values(new WebSocketPair())
  this.ctx.acceptWebSocket(ws)
  const rows=this.sql.exec('SELECT * FROM chat ORDER BY n DESC LIMIT 500').toArray().reverse()
  ws.send(JSON.stringify({type:'history',rows}))
  this.broadcast({type:'online',count:active.length+1})
  return new Response(null,{status:101,webSocket:client})
 }
 broadcast(event,skip){
  const data=JSON.stringify(event)
  for(const peer of this.ctx.getWebSockets())if(peer!==skip)try{peer.send(data)}catch{}
 }
 webSocketClose(ws,code){
  try{ws.close(1000,'Closed')}catch{}
  this.broadcast({type:'online',count:this.ctx.getWebSockets().filter(p=>p!==ws).length},ws)
 }
 webSocketError(ws){this.webSocketClose(ws)}
 webSocketMessage(ws,raw){
  if(typeof raw!=='string'||raw.length>5000)return ws.close(1009,'Too large')
  let d
  try{d=JSON.parse(raw)}catch{return}
  if(d?.type==='ping'){ws.send('{"type":"pong"}');return}
  if(typeof d?.nick!=='string')return
  const nick=d.nick
  if(!['Megha','Ani'].includes(nick))return
  const now=Date.now(),state=ws.deserializeAttachment()||{key:crypto.randomUUID(),typed:0,sent:0}
  if(d.type==='typing'){
   if(now-state.typed<800)return
   state.typed=now;ws.serializeAttachment(state)
   this.broadcast({type:'typing',key:state.key,nick},ws);return
  }
  if(d.type!=='send'||typeof d.body!=='string'||!d.body.trim()||d.body.length>1000||!validId(d.uid))return
  const fail=message=>ws.send(JSON.stringify({type:'error',message}))
  if(now-state.sent<500)return fail('Please wait a moment before sending again.')
  state.sent=now;ws.serializeAttachment(state)
  const existing=this.sql.exec('SELECT * FROM chat WHERE uid=?',d.uid).toArray()[0]
  if(existing){ws.send(JSON.stringify({type:'message',row:existing}));return}
  const parent=Number.isSafeInteger(d.parent)&&d.parent>0?d.parent:null
  const row=this.sql.exec('INSERT INTO chat(uid,nick,body,stamp,parent) VALUES(?,?,?,?,?) RETURNING *',d.uid,nick,d.body.trim(),now,parent).toArray()[0]
  this.sql.exec('DELETE FROM chat WHERE n<=?',row.n-500)
  this.broadcast({type:'message',row,key:state.key})
 }
 async fetch(req){
  if(new URL(req.url).pathname==='/public-chat')return this.openChat()
  const d=req.method==='GET'?null:await req.json()
  if(new URL(req.url).pathname==='/names'&&d){
   this.sql.exec('CREATE TABLE IF NOT EXISTS names (slug TEXT PRIMARY KEY, card TEXT UNIQUE)')
   if(d.action==='resolve'){
    const row=this.sql.exec('SELECT card FROM names WHERE slug=?',d.slug).toArray()[0]
    return row?reply({id:row.card}):error('Greeting unavailable',404)
   }
   const prior=this.sql.exec('SELECT slug FROM names WHERE card=?',d.id).toArray()[0]
   if(prior)return reply(prior)
   let slug=d.slug,n=1
   while(reserved.has(slug)||this.sql.exec('SELECT card FROM names WHERE slug=?',slug).toArray().length)slug=d.slug+'-'+(++n)
   this.sql.exec('INSERT INTO names(slug,card) VALUES(?,?)',slug,d.id)
   return reply({slug})
  }
  const row=this.sql.exec('SELECT part FROM chunks WHERE n=0').toArray()[0]
  const meta=row?JSON.parse(row.part):{}
  if(!d&&meta.snapshot)return new Response(this.sql.exec('SELECT part FROM chunks WHERE n>0 ORDER BY n').toArray().map(r=>r.part).join(''),{headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
  if(!d)return meta.card?reply(meta.card):error('This greeting is no longer available.',404)
  if(d.action==='identify'){
   if(!meta.owner||!meta.snapshot&&!meta.card)return error('This card is unavailable.',404)
   const name=meta.name||meta.card?.name||JSON.parse(this.sql.exec('SELECT part FROM chunks WHERE n>0 ORDER BY n').toArray().map(r=>r.part).join('')).name
   return reply({owner:meta.owner,name})
  }
  if(meta.owner&&meta.owner!==d.owner)return error('This card belongs to a different account.',403)
  if(d.action==='visit'||d.action==='activity'){
   const now=Date.now()
   this.sql.exec('CREATE TABLE IF NOT EXISTS visits (sid TEXT PRIMARY KEY, card TEXT, name TEXT, started INTEGER, stamp INTEGER, seq INTEGER, info TEXT)')
   this.sql.exec('DELETE FROM visits WHERE stamp<?',now-90*86400000)
   if(d.action==='activity'){
    const rows=this.sql.exec('SELECT card,name,started,stamp,info FROM visits ORDER BY started DESC LIMIT 500').toArray().map(({info,...r})=>({...r,...JSON.parse(info)}))
    return reply({rows,now})
   }
   const key=d.id+':'+d.sid
   if(d.seq===1&&this.sql.exec('SELECT count(*) n FROM visits WHERE card=? AND started>?',d.id,now-60000).toArray()[0].n>=40)return error('Busy',429)
   this.sql.exec('INSERT INTO visits VALUES(?,?,?,?,?,?,?) ON CONFLICT(sid) DO UPDATE SET stamp=excluded.stamp,seq=excluded.seq,info=excluded.info WHERE excluded.seq>visits.seq',key,d.id,d.name,now,now,d.seq,JSON.stringify(d.info))
   this.sql.exec('DELETE FROM visits WHERE sid IN (SELECT sid FROM visits ORDER BY started DESC LIMIT -1 OFFSET 500)')
   return reply({ok:true})
  }
  if(['receive','inbox','deleteReply'].includes(d.action)){
   this.sql.exec('CREATE TABLE IF NOT EXISTS replies (n INTEGER PRIMARY KEY, card TEXT, name TEXT, message TEXT, stamp INTEGER)')
   if(d.action==='deleteReply'){
    if(!Number.isSafeInteger(d.replyId)||!Number.isSafeInteger(d.stamp)||!validId(d.cardId))return error('Invalid reply')
    const deleted=this.sql.exec('DELETE FROM replies WHERE n=? AND card=? AND stamp=? RETURNING n',d.replyId,d.cardId,d.stamp).toArray()
    return reply({deleted:deleted.length===1})
   }
   if(d.action==='inbox')return reply({rows:this.sql.exec('SELECT n AS replyId,card,name,message,stamp FROM replies ORDER BY n DESC LIMIT 500').toArray()})
   const now=Date.now()
   if(this.sql.exec('SELECT 1 FROM replies WHERE card=? AND stamp>? LIMIT 1',d.id,now-15000).toArray().length)return error('Wait 15 seconds before replying again.',429)
   this.sql.exec('INSERT INTO replies(card,name,message,stamp) VALUES(?,?,?,?)',d.id,d.name,d.message,now)
   return reply({ok:true})
  }
  if(d.action==='updateMedia'){
   if(!meta.card&&!meta.snapshot)return error('Link is disabled.',409)
   const old=meta.card||JSON.parse(this.sql.exec('SELECT part FROM chunks WHERE n>0 ORDER BY n').toArray().map(r=>r.part).join(''))
   for(const k of ['photo','song'])if(d.fields?.includes(k)){
    delete old[k+'Url']
    if(d.card[k])old[k]=d.card[k];else delete old[k]
   }
   if(JSON.stringify(old).length>16000000)return error('Keep combined media below 11 MB.')
   d.card=old;d.action='publish'
  }
  if(d.action==='load'){
   const raw=this.sql.exec('SELECT part FROM chunks WHERE n>0 ORDER BY n').toArray().map(r=>r.part).join('')
   const project=raw?JSON.parse(raw):{host:'Aniruddha',cards:[],base:'https://officexani-new-year-2027.officexani.workers.dev/'}
   if(!d.importBatch||meta.batch===d.importBatch[0]?.id)return reply({project:raw?project:null,revision:meta.revision||0})
   const names=new Set(project.cards.map(c=>c.name.trim().toLowerCase()))
   for(const card of d.importBatch){
    const key=card.name.trim().toLowerCase()
    if(names.has(key))continue
    project.cards.push(card);names.add(key)
   }
   d.action='save';d.project=project;d.revision=meta.revision||0

  }
  if(d.action==='save'&&d.revision!==(meta.revision||0))return error('Another device saved changes. Save a local copy before reloading.',409)
  const raw=d.action==='save'?JSON.stringify(d.project):d.action==='publish'?JSON.stringify(d.card):''
  const next={batch:d.importBatch?.[0]?.id||meta.batch,owner:d.owner,revision:(meta.revision||0)+1,name:d.card?.name,snapshot:d.action==='publish'}
  this.store.transactionSync(()=>{
   this.sql.exec('DELETE FROM chunks')
   this.sql.exec('INSERT INTO chunks VALUES(0,?)',JSON.stringify(next))
   for(let i=0,n=1;i<raw.length;n++){
    let end=Math.min(i+400000,raw.length)
    if(/[\uD800-\uDBFF]/.test(raw[end-1]))end--
    this.sql.exec('INSERT INTO chunks VALUES(?,?)',n,raw.slice(i,end));i=end
   }
  })
  return reply({revision:next.revision,...(d.importBatch?{project:d.project}:{})})
 }
}

