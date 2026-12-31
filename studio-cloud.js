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
async function persist(){
 if(!api.authorized||busy||!dirty)return
 if($('input:disabled')){timer=setTimeout(persist,1000);return}
 busy=true;save.disabled=true;report('Saving…')
 const before=sequence
 try{
 const result=await request('save',{revision,project:{host:$('#host').value,defaultNote:noteDefault.value,base:$('#base').value,cards}})
 revision=result.revision
 if(before===sequence){dirty=false;report('Saved privately on Cloudflare.')}
 else timer=setTimeout(persist,500)
 }catch(e){report(e.message+' You can save a local copy under Guests.')}
 finally{busy=false;save.disabled=false}
}
const api=window.cloudCards={authorized:false,
 changed(){if(!api.authorized)return;dirty=true;sequence++;report('Unsaved changes');clearTimeout(timer);timer=setTimeout(persist,1400)},
 async publish(d,host){
 const card={name:first(d.name),host,message:d.message,photoUrl:d.photoUrl,songUrl:d.songUrl}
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
 project.cards.forEach(add);clearTags()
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
