(()=>{
const status=$('#cloudStatus'),save=$('#saveCloud'),logout=$('#logout'),login=$('#login')
let token='',revision=0,dirty=false,busy=false,timer,sequence=0,photoQueue=false
function report(text){status.textContent=text}
async function statusCard(row,fullName){
 const modal=document.createElement('dialog')
 modal.style.cssText='padding:14px;border:0;border-radius:20px;background:#fff9ef;color:#192d31;width:min(390px,94vw);max-height:95dvh;box-sizing:border-box;overflow:auto'
 modal.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between"><strong>WhatsApp Status</strong><button type="button" data-close>Close</button></div>
 <canvas width="1080" height="1920" style="display:block;margin:12px auto;width:min(100%,32vh);height:auto;border-radius:10px"></canvas>
 <label>Show name<select style="width:100%"></select></label>
 <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button data-save>Save PNG</button><button class="primary" data-share>Share image</button></div>
 <small style="display:block;margin-top:10px" role="status"></small>`
 document.body.append(modal)
 const get=s=>modal.querySelector(s),canvas=get('canvas'),g=canvas.getContext('2d'),choice=get('select'),share=get('[data-share]'),save=get('[data-save]'),hint=get('small')
 choice.add(new Option(row.name,row.name))
 if(fullName&&fullName!==row.name)choice.add(new Option(fullName,fullName))
 choice.add(new Option('Anonymous',''))
 get('[data-close]').onclick=()=>modal.close()
 modal.onclose=()=>{canvas.width=0;modal.remove()}
 modal.showModal()
 let file,version=0
 const split=new Intl.Segmenter(undefined,{granularity:'grapheme'})
 function wrap(text){
  const lines=[]
  for(const para of text.split('\n')){
   let line=''
   for(const word of para.split(/\s+/)){
    const next=line?line+' '+word:word
    if(g.measureText(next).width<=778){line=next;continue}
    if(line)lines.push(line)
    line=''
    for(const part of split.segment(word)){
     if(g.measureText(line+part.segment).width>778){lines.push(line);line=''}
     line+=part.segment
    }
   }
   lines.push(line)
  }
  return lines
 }
 function draw(){
  const rev=++version
  save.disabled=share.disabled=true;hint.textContent='Preparing image…'
  let seed=2027
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const gold='#f6c978',ink='#162d36',cream='#fff7e7'
  const sky=g.createLinearGradient(0,0,0,1920)
  sky.addColorStop(0,'#081328');sky.addColorStop(.6,'#12414a');sky.addColorStop(1,'#06152a')
  g.fillStyle=sky;g.fillRect(0,0,1080,1920)
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  for(let i=0;i<400;i++)dot(rand()*1080,rand()*1920,rand()*2.5,gold+'88')
  for(const [x,y,r,color] of [[78,195,315,gold],[1004,350,251,'#fc9475'],[868,135,120,gold],[1070,1660,330,gold],[60,1740,270,'#f9977e']]){
   for(let j=0;j<46;j++){
    const a=j*6.283/46,l=r*(.48+rand()*.52)
    for(let k=1;k<=22;k++){
     const t=k/22
     dot(x+l*t*Math.cos(a),y+l*t*Math.sin(a)+t*t*r*.21,1+t*2.4,color+(k%3?'ae':'ff'))
    }
   }
  }
  function label(text,y,size,font,color,max=800){
   g.textAlign='center';g.textBaseline='middle';g.font=size+'px '+font;g.fillStyle=color;g.fillText(text,540,y,max)
  }
  label('N E W   Y E A R    •    2 0 2 7',251,34,'Arial',gold)
  label('A little note back',352,78,'Georgia',cream)
  g.shadowColor='#0006';g.shadowBlur=40;g.shadowOffsetY=22
  g.fillStyle=cream;g.beginPath();g.roundRect(72,468,936,1018,40);g.fill()
  g.shadowBlur=g.shadowOffsetY=0;g.strokeStyle='#cfaa6f';g.lineWidth=2
  g.beginPath();g.roundRect(90,486,900,982,30);g.stroke()
  label('“',624,190,'Georgia','#b97936')
  const text=row.message.trim().replace(/\r/g,'').replace(/\n{3,}/g,'\n\n')
  let size=80,lines
  for(;size>=26;size-=2){
   g.font=size+'px Georgia, serif';lines=wrap(text)
   if(lines.length*size*1.39<=670)break
  }
  if(size<26){size=32;g.font='32px Georgia, serif';lines=wrap(text.replace(/\s+/g,' '))}
  const dy=Math.min(size*1.39,670/lines.length)
  lines.forEach((line,i)=>label(line,952+(i-(lines.length-1)/2)*dy,size,'Georgia, serif',ink,785))
  g.fillStyle='#cfaa6f';g.fillRect(435,1316,210,2)
  label(choice.value||'A friend',1392,60,'Georgia',ink,790)
  label('✦',1615,62,'serif',gold)
  canvas.toBlob(blob=>{
   if(!modal.open||version!==rev)return
   if(!blob){hint.textContent='Image export failed. Reopen the preview to retry.';return}
   file=new File([blob],'New-Year-Reply-'+row.stamp+'.png',{type:'image/png'})
   save.disabled=false
   const can=!!navigator.canShare?.({files:[file]})
   share.hidden=!can;share.disabled=!can
   hint.textContent=can?'Choose WhatsApp, then My status.':'Save the image, then add it to your WhatsApp status.'
  },'image/png')
 }
 save.onclick=()=>download(file,file.name)
 share.onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')hint.textContent='Save the PNG and add it to your status from WhatsApp.'}}
 choice.onchange=draw
 draw()
}

async function request(action,fields={}){
 const res=await fetch('/manage',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
 const data=await res.json().catch(()=>null)
 if(!res.ok||!data){const e=Error(data?.error||('Connection/server error ('+res.status+'). Your selected photos are kept for retry.'));e.status=res.status;throw e}
 return data
}
let known=new Set()
function refs(rows){return new Set(rows.flatMap(d=>[d.photoRef,d.songRef,...(d.slides||[]).map(s=>s.photoRef)]).filter(Boolean))}
const liveUpdates=new Map()
function note(d,text){
 const el=$('#list').children[cards.indexOf(d)]?.querySelector('.mediaStatus')
 if(el)el.textContent=text
}
const hydration=new WeakMap()
async function hydrate(d,k){
 const id=d[k+'Ref']
 if(!id||d[k])return
 let pending=hydration.get(d);if(!pending){pending=new Map();hydration.set(d,pending)}
 if(!pending.has(id)){const task=request('getMedia',{id}).finally(()=>pending.delete(id));pending.set(id,task)}
 const {project}=await pending.get(id)
 if(!project)throw Error('Could not restore '+k+'. Choose the file again.')
 if(d[k+'Ref']===id)d[k]=project
}
async function storeMedia(d){
 for(const k of ['photo','song']){
  if(d[k+'Url']&&!d[k+'Ref']){
   const url=d[k+'Url']
   const imported=await prepareCard(d)
   if(url!==d[k+'Url'])return
   d[k]=imported[k]
  }
  if(!d[k]||d[k+'Ref'])continue
  const id=d.uploadId||crypto.randomUUID(),value=d[k]
  note(d,'Uploading '+k+' to Cloudflare…')
  for(let attempt=0;;attempt++){
   try{await request('putMedia',{id,value});break}catch(e){
    if(e.status===401||e.status===403||attempt===2)throw e
    if(d.uploadId)try{const {project}=await request('getMedia',{id});if(project===value)break}catch{}
    if(e.status&&e.status<500&&e.status!==409&&e.status!==429)throw e
    await new Promise(resolve=>setTimeout(resolve,500*2**attempt))
   }
  }
  if(d[k]===value)d[k+'Ref']=id
 }
}
async function saveAttachedDraft(){
 const rows=cards.map(({photo,song,slides,...d})=>({...d,slides:(slides||[]).filter(s=>s.photoRef).map(({photoRef})=>({photoRef}))}))
 const project={host:$('#host').value,defaultNote:noteDefault.value,base:$('#base').value,cards:rows},expected=revision
 let result
 for(let attempt=0;;attempt++){
  try{result=await request('save',{revision:expected,project});break}catch(e){
   if(e.status===401||e.status===403||e.status&&e.status<500&&e.status!==409&&e.status!==429)throw e
   // A timed-out response may have actually committed the draft. Do not overwrite another device's revision.
   let actual;try{actual=await request('load')}catch{}
   if(actual&&JSON.stringify(actual.project)===JSON.stringify(project)){result=actual;break}
   if(actual&&actual.revision!==expected)throw Error('Another device saved changes. Your imported photos are kept here; reopen the project and retry.')
   if(attempt>=2)throw e
   await new Promise(resolve=>setTimeout(resolve,500*2**attempt))
  }
 }
 revision=result.revision
 const attached=refs(rows),savedUploads=[]
 for(const id of attached)known.add(id)
 for(const d of cards)for(const slide of d.slides||[])if(slide.photoRef&&slide.uploadId&&attached.has(slide.photoRef)){savedUploads.push(slide.uploadId);delete slide.uploadId}
 await forgetPhotoCheckpoints(savedUploads)
 return attached
}
async function persist(){
 if(!api.authorized||busy||photoQueue||!dirty)return
 if($('input:disabled')){timer=setTimeout(persist,1000);return}
 busy=true;save.disabled=true;report('Saving…')
 const before=sequence
 try{
 for(const d of cards){await storeMedia(d);const slides=d.slides||[];let done=0;for(const slide of slides){const needsAttach=!slide.photoRef||!!slide.uploadId;await storeMedia(slide);if(needsAttach&&slide.photoRef)await saveAttachedDraft();if(slides.length)note(d,'Saving slideshow photos '+(++done)+' / '+slides.length+'.')}}
 if(before!==sequence){timer=setTimeout(persist,500);return}
 const current=await saveAttachedDraft()
 for(const id of known)if(!current.has(id))request('removeMedia',{id}).catch(()=>{})
 known=current
 for(const d of cards){
  const fields=liveUpdates.get(d)
  if(!fields){if(d.photoRef||d.songRef)note(d,d.liveUrl?'Saved on Cloudflare. Your link stays the same.':'Saved privately on Cloudflare.');continue}
  if(!d.liveUrl){liveUpdates.delete(d);continue}
  if(before!==sequence)break
  if(!first(d.name)||!sender(d)||!d.message.trim())throw Error('Complete both names and the greeting before updating.')
  if(d.slideshow&&!d.slides?.length){note(d,'Add photos to update this link.');continue}
  await api.publish(d,sender(d),false)
  if(liveUpdates.get(d)===fields){liveUpdates.delete(d);note(d,'Updated · The same QR and link now show your changes.')}
 }
 if(before===sequence){dirty=false;report('Saved on Cloudflare.')}
 else timer=setTimeout(persist,500)
 }catch(e){report(e.message+' Use Save project online to retry.');for(const d of cards)if(liveUpdates.has(d)||d.photo&&!d.photoRef||d.song&&!d.songRef)note(d,'Not saved. '+e.message)}
 finally{busy=false;save.disabled=false}
}
const api=window.cloudCards={authorized:false,hydrate,
 async beginPhotoQueue(){
  if(!api.authorized)return false
  while(photoQueue)await new Promise(resolve=>setTimeout(resolve,150))
  photoQueue=true;clearTimeout(timer)
  while(busy)await new Promise(resolve=>setTimeout(resolve,150))
  save.disabled=true
  return true
 },
 async attachPhoto(d,slide){
  if(!photoQueue||!api.authorized)throw Error('Sign in to upload photos.')
  await storeMedia(slide)
  if(!slide.photoRef)throw Error('Could not upload this photo.')
  await saveAttachedDraft()
  note(d,'Attached '+d.slides.filter(s=>s.photoRef).length+' of '+d.slides.length+' photos online.')
 },
 endPhotoQueue(){photoQueue=false;save.disabled=false;if(dirty){clearTimeout(timer);timer=setTimeout(persist,500)}},
 textChanged(d){
  if(d.liveUrl){liveUpdates.set(d,new Set(['text']));note(d,'Updating this link…')}
 },
 async activity(){
  const panel=$('#visits'),filter=$('#visitFilter')
  try{
   const {rows,now}=await request('activity')
   const known=new Map(cards.filter(c=>c.liveUrl).map(c=>[c.id,c.name]))
   const visited=new Set(rows.map(r=>r.card))
   const missing=[...known].filter(([id])=>!visited.has(id)).map(([,n])=>n)
   const key=filter.value
   filter.replaceChildren(new Option('All cards',''),...Array.from(known,([id,n])=>new Option(n,id)))
   filter.value=key
   const fmt=t=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit'})
   function draw(){
    const list=rows.filter(r=>!filter.value||r.card===filter.value)
    panel.replaceChildren()
    function line(parent,tag,text){
     const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
    }
    const complete=r=>r.stage>=3&&r.seen===r.total
    line(panel,'h3',list.length+(list.length===1?' visit · ':' visits · ')+list.filter(complete).length+' reached the end')
    if(!filter.value&&missing.length){
     const box=line(panel,'details','')
     line(box,'summary',missing.length+' cards with no recorded visit')
     line(box,'p',missing.join(', '))
    }
    if(!list.length)line(panel,'p','No visits recorded yet.')
    const counts=new Map()
    for(const r of [...list].reverse()){r.number=(counts.get(r.card)||0)+1;counts.set(r.card,r.number)}
    for(const r of list){
     const box=line(panel,'article','')
     line(box,'h3',(known.get(r.card)||r.name)+' · Visit '+r.number)
     line(box,'strong',r.device)
     const status=r.state==='hidden'?'Hidden or closed':r.state==='left'?'Left':now-r.stamp>50000?'Inactive':'Recently visible'
     const phase=['Intro','Envelope','Cover','Message','Slideshow'][r.stage]
     line(box,'p',(complete(r)?'Reached the end':'Reached '+phase)+(r.total?' · '+r.seen+'/'+r.total+' photos shown':'')+(r.opens>1?' · Message shown '+r.opens+' times':''))
     line(box,'p',status+' · '+Math.floor(r.seconds/60)+'m '+r.seconds%60+'s visible')
     line(box,'small','Opened '+fmt(r.started)+' IST')
     if(r.times?.length>1){
      const history=line(box,'details','')
      line(history,'summary','Message viewing times (IST)')
      for(const t of r.times)line(history,'p',fmt(t))
     }
     line(box,'small','Last seen '+fmt(r.stamp)+' IST')
    }
   }
   filter.onchange=draw;draw()
  }catch(e){panel.textContent=e.message}
 },
 async inbox(){
  const panel=$('#inbox')
  try{
   const {rows}=await request('inbox')
   $('#replyTab').textContent='Replies'+(rows.length?' ('+rows.length+')':'')
   panel.textContent=rows.length?'':'No replies yet.'
   const groups=new Map()
   for(const row of rows){
    if(!groups.has(row.card)){
     const box=document.createElement('article'),heading=document.createElement('h3')
     const original=cards.find(c=>c.id===row.card),guest=original?.name
     heading.textContent=guest&&first(guest)===row.name?guest:row.name
     if(original)heading.textContent+=' → '+sender(original)
     box.append(heading);panel.append(box);groups.set(row.card,box)
    }
    const stamp=document.createElement('small'),msg=document.createElement('p')
    stamp.textContent=new Date(row.stamp).toLocaleString()
    msg.textContent=row.message;msg.style.whiteSpace='pre-wrap';msg.style.overflowWrap='anywhere'
    const open=document.createElement('button')
    open.textContent='Create status image'
    open.onclick=()=>statusCard(row,cards.find(c=>c.id===row.card&&first(c.name)===row.name)?.name)
    groups.get(row.card).append(stamp,msg,open)
   }
  }catch(e){panel.textContent=e.message}
 },
 mediaChanged(d,k){
  delete d[k+'Ref']
  if(d.liveUrl)liveUpdates.set(d,new Set([...(liveUpdates.get(d)||[]),k]))
  note(d,d.liveUrl?'Updating this link…':'Saving privately…')
 },
 changed(){if(!api.authorized)return;dirty=true;sequence++;report('Unsaved changes');clearTimeout(timer);timer=setTimeout(persist,1400)},
 async publish(d,host,explicit=true){
 const ready=await prepareCard(d)
 const card={name:first(d.name),theme:d.theme,host,message:d.message,photo:ready.photo,song:ready.song,slides:slideImages(ready)}
 await fitSlideshowBudget(card)
 if(JSON.stringify(card).length>16000000)throw Error('Choose a smaller cover photo or song. Keep the combined files below 11 MB.')
 const result=await request('publish',{id:d.id,card,named:explicit||d.liveUrl?.startsWith('https://aniruddhamistry.in/')})
 if(result.url)return result.url
 return location.origin+'/view.html?id='+d.id
 },
 unpublish:id=>request('unpublish',{id})
}
save.onclick=()=>{api.changed();persist()}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
logout.onclick=()=>{google.accounts.id.disableAutoSelect();location.reload()}
async function signedIn(r){
 if(api.authorized)return
 token=r.credential;report('Opening your saved cards…')
 try{
 const data=await request('load')
 revision=data.revision
 const project=data.project
 if(project){
 cards=[];$('#list').replaceChildren()
 $('#host').value=project.host;noteDefault.value=project.defaultNote;previousDefault=defaults();$('#base').value=project.base
 known=refs(project.cards);project.cards.forEach(add);clearTags()
 }
 api.authorized=true;login.hidden=true;logout.hidden=save.hidden=false
 $('#connectionLabel').textContent='Google connected'
 openStudio();refreshCardLinks();api.inbox()
 $('#refreshVisits').onclick=()=>api.activity()
 $('#checkReplies').onclick=()=>api.inbox()
 report(project?'Your saved cards are ready.':'Changes save automatically to Cloudflare.')
 }catch(e){report(e.message)}
}
async function init(){
 const {client}=await (await fetch('/client')).json()
 await new Promise((ok,no)=>{const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.onload=ok;script.onerror=no;document.head.append(script)})
 login.replaceChildren()
 google.accounts.id.initialize({client_id:client,callback:signedIn})
 google.accounts.id.renderButton(login,{theme:'outline',shape:'pill',size:'large',text:'signin_with'})
}
init().catch(()=>{login.textContent='Google sign-in unavailable. Allow accounts.google.com and reload.'})
})()
