const MAX_SLIDES=100,SLIDE_DATA_LIMIT=95000
async function mapSlides(rows,work,parallel=4){
 let next=0
 await Promise.all(Array.from({length:Math.min(parallel,rows.length)},async()=>{
  while(next<rows.length){const i=next++;await work(rows[i],i)}
 }))
}
// Read picker files promptly before expensive decoding. Android's gallery can invalidate
// the original File handle; a byte-owned Blob no longer depends on that handle.
function readWithFileReader(file){
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error||Error('File read failed'));r.onabort=()=>reject(Error('File read cancelled'));r.readAsArrayBuffer(file)})
}
async function copyPickedPhoto(file){
 let last
 for(const read of [()=>file.arrayBuffer(),()=>readWithFileReader(file),async()=>{const url=URL.createObjectURL(file);try{return await (await fetch(url)).arrayBuffer()}finally{URL.revokeObjectURL(url)}}]){
  try{
   const bytes=await read()
   if(!bytes?.byteLength)throw Error('Empty file')
   const a=new Uint8Array(bytes,0,Math.min(16,bytes.byteLength))
   let mime=file.type||''
   if(a[0]===255&&a[1]===216&&a[2]===255)mime='image/jpeg'
   else if(a[0]===137&&a[1]===80&&a[2]===78&&a[3]===71)mime='image/png'
   else if(a[0]===82&&a[1]===73&&a[2]===70&&a[3]===70&&a[8]===87&&a[9]===69&&a[10]===66&&a[11]===80)mime='image/webp'
   return new Blob([bytes],{type:mime})
  }catch(e){last=e}
 }
 throw Error('Could not read from phone storage ('+(last?.name||'file unavailable')+'). Select via Browse device files.')
}
async function openPhotoStage(){
 if(!window.indexedDB)return null
 return new Promise(resolve=>{
  let request
  try{request=indexedDB.open('new-year-photo-import-v2',3)}catch{return resolve(null)}
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('files'))db.createObjectStore('files');const pending=db.objectStoreNames.contains('pending')?request.transaction.objectStore('pending'):db.createObjectStore('pending',{keyPath:'uploadId'});if(!pending.indexNames.contains('cardId'))pending.createIndex('cardId','cardId')}
  request.onerror=request.onblocked=()=>resolve(null)
  request.onsuccess=()=>{
   const db=request.result
   // Discard abandoned temporary imports from previous sessions after one hour.
   try{const tx=db.transaction('files','readwrite'),r=tx.objectStore('files').openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(c.value.created<Date.now()-3600000)c.delete();c.continue()}}}catch{}
   resolve(db)
  }
 })
}
function stageRequest(db,mode,operation,table='files'){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(table,mode),request=operation(tx.objectStore(table))
  tx.oncomplete=()=>resolve(request.result)
  tx.onerror=tx.onabort=()=>reject(tx.error||request.error||Error('Temporary photo storage unavailable'))
 })
}

async function photoCheckpoint(card,slide,db){
 if(!db)return false
 try{await stageRequest(db,'readwrite',store=>store.put({cardId:card.id,uploadId:slide.uploadId,photo:slide.photo,created:Date.now()}),'pending');return true}catch{return false}
}
async function forgetPhotoCheckpoints(ids){
 if(!ids.length)return
 const db=await openPhotoStage();if(!db)return
 try{await stageRequest(db,'readwrite',store=>{let last;for(const id of ids)last=store.delete(id);return last},'pending')}catch{}finally{db.close()}
}
function forgetPhotoCheckpoint(id){if(id)return forgetPhotoCheckpoints([id])}
async function recoverPhotos(d){
 const db=await openPhotoStage();if(!db)return 0
 try{
  const records=await stageRequest(db,'readonly',store=>store.index('cardId').getAll(d.id),'pending')
  const existing=new Set((d.slides||[]).map(s=>s.photoRef||s.uploadId))
  let recovered=0
  for(const r of records.filter(r=>r.cardId===d.id).sort((a,b)=>a.created-b.created)){
   if(existing.has(r.uploadId)){await stageRequest(db,'readwrite',store=>store.delete(r.uploadId),'pending');continue}
   if(d.slides.length>=MAX_SLIDES)break
   if(d.slides.some(s=>s.photo===r.photo)){await stageRequest(db,'readwrite',store=>store.delete(r.uploadId),'pending');continue}
   d.slides.push({photo:r.photo,uploadId:r.uploadId});existing.add(r.uploadId);recovered++
  }
  return recovered
 }catch{return 0}finally{db.close()}
}
async function decodeSelection(file,review){
 // Decode directly from the native File first; no full batch of original photos is kept in RAM.
 try{return await decodePickedPhoto(file,review)}catch{}
 const blob=await copyPickedPhoto(file)
 return decodePickedPhoto(blob,review)
}

async function decodePickedPhoto(blob,review=false){
 // Resize large files during decode where supported, rather than keeping a full-resolution
 // bitmap for every gallery photo. Fall back to the browser's separate <img> decoder.
 if(typeof createImageBitmap==='function'){
  const opts=blob.size>500000&&!review?{resizeWidth:960,resizeQuality:'medium'}:{}
  try{
   const image=await createImageBitmap(blob,opts)
   if(!image.width||!image.height){image.close();throw Error('Empty image')}
   return {image,release:()=>image.close()}
  }catch{}
 }
 const url=URL.createObjectURL(blob),image=new Image()
 try{
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('Browser could not decode image'));image.src=url})
  if(!image.naturalWidth||!image.naturalHeight)throw Error('Image has no pixels')
  return {image,release:()=>{image.src='';URL.revokeObjectURL(url)}}
 }catch(e){URL.revokeObjectURL(url);throw e}
}
function encodeSlideCanvas(source,limit=SLIDE_DATA_LIMIT){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 let width=Math.min(1080,source.width)
 try{
  while(width>=96){
   c.width=width;c.height=Math.round(width*1.25)
   g.drawImage(source,0,0,c.width,c.height)
   for(const quality of [.84,.72,.60,.48,.36]){
    for(const type of ['image/webp','image/jpeg']){
     let data=''
     try{data=c.toDataURL(type,quality)}catch{continue}
     if(/^data:image\/(webp|jpeg);base64,/.test(data)&&data.length<=limit)return data
    }
   }
   width=Math.floor(width*.78)
  }
  throw Error('Could not compress the photo')
 }finally{c.width=c.height=0}
}
function autoFrameSlide(image){
 const c=document.createElement('canvas');c.width=Math.max(160,Math.min(720,Math.ceil(Math.max(image.width,image.height*.8))));c.height=Math.round(c.width*1.25)
 const g=c.getContext('2d'),scale=Math.min(c.width/image.width,c.height/image.height)
 const w=image.width*scale,h=image.height*scale
 g.fillStyle='#101217';g.fillRect(0,0,c.width,c.height)
 g.drawImage(image,(c.width-w)/2,(c.height-h)/2,w,h)
 try{return encodeSlideCanvas(c)}finally{c.width=c.height=0}
}
async function fitSlideshowBudget(card){
 if(!card.slides?.length||JSON.stringify(card).length<=16000000)return
 const available=15900000-JSON.stringify({...card,slides:[]}).length
 const each=Math.min(SLIDE_DATA_LIMIT,Math.floor(available/card.slides.length)-4)
 if(each<12000)throw Error('The cover photo or song is too large for this slideshow. Choose a smaller one.')
 const result=[]
 for(const src of card.slides){
  if(src.length<=each){result.push(src);continue}
  const image=await createImageBitmap(await (await fetch(src)).blob())
  try{
   const c=document.createElement('canvas');c.width=Math.max(160,Math.min(720,Math.ceil(Math.max(image.width,image.height*.8))));c.height=Math.round(c.width*1.25)
   const g=c.getContext('2d'),scale=Math.min(c.width/image.width,c.height/image.height)
   const w=image.width*scale,h=image.height*scale
   g.fillStyle='#101217';g.fillRect(0,0,c.width,c.height)
   g.drawImage(image,(c.width-w)/2,(c.height-h)/2,w,h)
   result.push(encodeSlideCanvas(c,each))
  }finally{image.close()}
 }
 card.slides=result
}
function slideImages(d){
 if(!d.slideshow)return []
 if(!d.slides?.length||d.slides.length>MAX_SLIDES||d.slides.some(s=>!s.photo))throw Error('Add slideshow photos before sharing.')
 return d.slides.map(s=>s.photo)
}
function setupSlides(editor,d){
 d.slides??=[]
 const box=document.createElement('div')
 editor.querySelector('details').after(box)
 box.innerHTML='<label style="display:flex;align-items:center;gap:10px;margin:18px 0"><input type=checkbox style="width:21px;height:21px;margin:0;accent-color:#175041">Photo slideshow after the greeting</label><div hidden><button type=button data-browse>Choose photos from device files (up to 100)</button><input type=file multiple data-files hidden style="display:none"><label>Or select from gallery<input type=file multiple accept="image/*"></label><p class="small-note">If your phone limits a selection, add another batch. Previously added photos stay in the list.</p><label style="display:flex;align-items:center;gap:10px"><input type=checkbox style="width:21px;height:21px;margin:0;accent-color:#175041">Adjust each photo manually (optional)</label><p class="small-note" role="status"></p><details data-errors hidden><summary>Photos that could not be added</summary><ul style="overflow-wrap:anywhere"></ul></details><div style="display:flex;gap:12px;overflow:auto"></div></div>'
 const [toggle,browsePicker,picker,manual]=box.querySelectorAll('input'),area=box.lastChild,list=area.lastChild,status=area.querySelector('[role=status]'),browse=area.querySelector('[data-browse]'),errors=area.querySelector('[data-errors]')
 let importing=false,restoring=true
 toggle.checked=!!d.slideshow
 function render(){
  area.hidden=!d.slideshow
  list.replaceChildren()
  if(area.hidden)return
  if(!importing)status.textContent=d.slides.length?d.slides.length+' of '+MAX_SLIDES+' photos. Play in this order.':'Select multiple photos, then confirm once. Photos are automatically fitted and compressed.'
  picker.hidden=browse.hidden=d.slides.length>=MAX_SLIDES
  const pending=[]
  d.slides.forEach((s,i)=>{
   const item=document.createElement('div'),img=new Image()
   item.style.flex='0 0 112px'
   img.style.cssText='width:100%;aspect-ratio:4/5;border-radius:10px'
   img.alt='Photo '+(i+1);img.loading='lazy'
   item.append(img);list.append(item)
   if(s.photo)img.src=s.photo
   else if(editor.parentElement.open)pending.push({s,img})
   function button(label,action){
    const b=document.createElement('button')
    b.textContent=label;b.onclick=()=>{action();change()};item.append(b)
   }
   if(i)button('Move left',()=>d.slides.splice(i-1,0,...d.slides.splice(i,1)))
   button('Remove',()=>{forgetPhotoCheckpoint(s.uploadId);d.slides.splice(i,1)})
  })
  mapSlides(pending,async({s,img})=>{try{await window.cloudCards.hydrate(s,'photo');if(img.isConnected)img.src=s.photo}catch{img.alt='Reopen to retry'}})
 }
 function change(){render();window.cloudCards.textChanged(d);clearTags()}
 editor.parentElement.addEventListener('toggle',()=>{if(editor.parentElement.open)render()})
 toggle.onchange=()=>{d.slideshow=toggle.checked;change();if(d.slideshow&&!d.slides.length)browsePicker.click()}
 browse.onclick=()=>browsePicker.click()
 async function importSelection(input){
  if(importing||restoring)return
  const files=[...input.files],failed=[];let duplicates=0,added=0,checkpointFailed=0
  if(!files.length)return
  if(files.length>MAX_SLIDES){input.value='';return alert('Choose up to 100 photos at a time.')}
  const review=manual.checked
  importing=true;picker.disabled=browsePicker.disabled=browse.disabled=toggle.disabled=manual.disabled=true
  errors.hidden=true;errors.querySelector('ul').replaceChildren()
  let db
  try{
   db=await openPhotoStage()
   const existing=new Set(d.slides.map(s=>s.photo).filter(Boolean))
   for(const slide of d.slides){
    if(!slide.photo&&slide.photoRef)try{await window.cloudCards.hydrate(slide,'photo');if(slide.photo)existing.add(slide.photo)}catch{}
   }
   for(const [i,f] of files.entries()){
    if(d.slides.length>=MAX_SLIDES)break
    status.textContent='Preparing '+(i+1)+' / '+files.length+' - '+d.slides.length+' kept in list...'
    await new Promise(resolve=>setTimeout(resolve,0))
    let decoded
    try{
     decoded=await decodeSelection(f,review)
     const photo=review?await cropSlide(decoded.image,i+1,files.length):autoFrameSlide(decoded.image)
     if(photo){
      if(existing.has(photo))duplicates++
      else{
       const slide={photo,uploadId:crypto.randomUUID()}
       if(!await photoCheckpoint(d,slide,db))checkpointFailed++
       d.slides.push(slide);existing.add(photo);added++
       window.cloudCards.textChanged(d)
       if(added%15===0){render();clearTags()}
      }
     }
    }catch(e){failed.push({name:f.name,message:e?.message||'Unknown image error'})}
    finally{decoded?.release()}
   }
  }finally{
   db?.close()
   input.value='';importing=false;picker.disabled=browsePicker.disabled=browse.disabled=toggle.disabled=manual.disabled=false;render()
  }
  if(added)clearTags()
  if(checkpointFailed)status.textContent=d.slides.length+' photos added; local recovery unavailable. Keep this page open until online saving finishes.'
  if(duplicates&&!failed.length)status.textContent=d.slides.length+' of '+MAX_SLIDES+' photos. '+duplicates+' already-added photo(s) skipped.'
  if(failed.length){
   status.textContent=d.slides.length+' of '+MAX_SLIDES+' photos kept. '+failed.length+' could not be opened. Choose only the missing photos from device files in another batch; this list will stay.'
   errors.hidden=false
   for(const f of failed){const li=document.createElement('li');li.textContent=f.name+' - '+f.message;errors.querySelector('ul').append(li)}
  }
 }
 picker.onchange=()=>importSelection(picker)
 browsePicker.onchange=()=>importSelection(browsePicker)
 render()
 picker.disabled=browsePicker.disabled=browse.disabled=true
 recoverPhotos(d).then(count=>{restoring=false;picker.disabled=browsePicker.disabled=browse.disabled=false;if(count){d.slideshow=true;toggle.checked=true;change();status.textContent='Recovered '+count+' unfinished photos. Saving online.'}else render()})
}
function cropSlide(image,index,total){
 return new Promise(resolve=>{
  const modal=document.createElement('dialog')
  modal.style.cssText='border:none;border-radius:20px;padding:18px;background:#fff9ed;color:#164438;width:min(94vw,450px);text-align:center'
  modal.innerHTML='<strong>Frame photo '+index+' / '+total+'</strong><p>Drag to position · Pinch or slide to zoom</p><canvas width="1080" height="1350" style="display:block;width:min(100%,44dvh);height:auto;margin:auto;touch-action:none;cursor:grab"></canvas><input aria-label="Zoom" type=range min=1 max=6 step=.01 value=1><div class=actions><button>Skip</button><button>Use photo</button></div>'
  document.body.append(modal)
  const c=modal.querySelector('canvas'),g=c.getContext('2d'),slider=modal.querySelector('input'),points=new Map()
  const scale=Math.max(c.width/image.width,c.height/image.height)
  let x=540,y=675,z=1
  function draw(){
   const w=image.width*scale*z,h=image.height*scale*z
   x=Math.max(1080-w/2,Math.min(w/2,x));y=Math.max(1350-h/2,Math.min(h/2,y))
   g.fillStyle='#fff';g.fillRect(0,0,1080,1350);g.drawImage(image,x-w/2,y-h/2,w,h)
  }
  function adjust(next,a=540,b=675,u=a,v=b){
   next=Math.min(6,Math.max(1,next))
   x=u+(x-a)*next/z;y=v+(y-b)*next/z;z=next;slider.value=z;draw()
  }
  function gesture(){
   const [a,b=a]=points.values()
   return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))]
  }
  function point(e){
   const r=c.getBoundingClientRect()
   points.set(e.pointerId,{x:(e.clientX-r.left)*1080/r.width,y:(e.clientY-r.top)*1350/r.height})
  }
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);point(e)}
  c.onlostpointercapture=e=>points.delete(e.pointerId)
  c.onpointermove=e=>{
   if(!points.has(e.pointerId))return
   const [a,b,d]=gesture();point(e);const [u,v,f]=gesture()
   adjust(z*f/d,a,b,u,v)
  }
  slider.oninput=e=>{e.stopPropagation();adjust(+slider.value)}
  modal.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>modal.close(i?'use':'skip'))
  modal.onclose=()=>{
   let photo=null
   try{if(modal.returnValue==='use')photo=encodeSlideCanvas(c)}catch{}
   modal.remove();resolve(photo)
  }
  modal.showModal();draw()
 })
}
