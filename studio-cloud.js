(()=>{
const status=$('#cloudStatus'),save=$('#saveCloud'),logout=$('#logout'),login=$('#login')
let token='',revision=0,dirty=false,busy=false,timer,sequence=0
function report(text){status.textContent=text}
async function request(action,fields={}){
 const res=await fetch('/manage',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||'Could not save your changes.')
 return data
}
let known=new Set()
function refs(rows){return new Set(rows.flatMap(d=>[d.photoRef,d.songRef]).filter(Boolean))}
const liveUpdates=new Map()
function note(d,text){
 const el=$('#list').children[cards.indexOf(d)]?.querySelector('.mediaStatus')
 if(el)el.textContent=text
}
async function hydrate(d,k){
 const id=d[k+'Ref']
 if(!id||d[k])return
 const {project}=await request('getMedia',{id})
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
  const id=crypto.randomUUID(),value=d[k]
  note(d,'Uploading '+k+' to Cloudflare…')
  await request('putMedia',{id,value})
  if(d[k]===value)d[k+'Ref']=id
 }
}
async function persist(){
 if(!api.authorized||busy||!dirty)return
 if($('input:disabled')){timer=setTimeout(persist,1000);return}
 busy=true;save.disabled=true;report('Saving…')
 const before=sequence
 try{
 for(const d of cards)await storeMedia(d)
 if(before!==sequence){timer=setTimeout(persist,500);return}
 const rows=cards.map(({photo,song,...d})=>d)
 const result=await request('save',{revision,project:{host:$('#host').value,defaultNote:noteDefault.value,base:$('#base').value,cards:rows}})
 revision=result.revision
 const current=refs(rows)
 for(const id of known)if(!current.has(id))request('removeMedia',{id}).catch(()=>{})
 known=current
 for(const d of cards){
  const fields=liveUpdates.get(d)
  if(!fields){if(d.photoRef||d.songRef)note(d,d.liveUrl?'Saved on Cloudflare. Your link stays the same.':'Saved privately on Cloudflare.');continue}
  if(!d.liveUrl){liveUpdates.delete(d);continue}
  if(before!==sequence)break
  const card={name:'',host:'',message:''}
  for(const k of fields)card[k]=d[k]
  await request('updateMedia',{id:d.id,fields:[...fields],card})
  if(liveUpdates.get(d)===fields){liveUpdates.delete(d);note(d,'Updated · The same QR and link now show your new media.')}
 }
 if(before===sequence){dirty=false;report('Saved on Cloudflare.')}
 else timer=setTimeout(persist,500)
 }catch(e){report(e.message+' Use Save project online to retry.');for(const d of cards)if(liveUpdates.has(d)||d.photo&&!d.photoRef||d.song&&!d.songRef)note(d,'Not saved. '+e.message)}
 finally{busy=false;save.disabled=false}
}
const api=window.cloudCards={authorized:false,hydrate,
 mediaChanged(d,k){
  delete d[k+'Ref']
  if(d.liveUrl)liveUpdates.set(d,new Set([...(liveUpdates.get(d)||[]),k]))
  note(d,d.liveUrl?'Updating this link…':'Saving privately…')
 },
 changed(){if(!api.authorized)return;dirty=true;sequence++;report('Unsaved changes');clearTimeout(timer);timer=setTimeout(persist,1400)},
 async publish(d,host){
 const ready=await prepareCard(d)
 const card={name:first(d.name),host,message:d.message,photo:ready.photo,song:ready.song}
 if(JSON.stringify(card).length>16000000)throw Error('Choose a smaller photo or song. Keep the combined files below 11 MB.')
 await request('publish',{id:d.id,card})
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
 $('#host').value=project.host;noteDefault.value=project.defaultNote;$('#base').value=project.base
 known=refs(project.cards);project.cards.forEach(add);clearTags()
 }
 api.authorized=true;login.hidden=true;logout.hidden=save.hidden=false
 $('#connectionLabel').textContent='Google connected'
 openStudio();refreshCardLinks()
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
