const MAX_SLIDES=100,SLIDE_DATA_LIMIT=95000
async function mapSlides(rows,work,parallel=4){
 let next=0
 await Promise.all(Array.from({length:Math.min(parallel,rows.length)},async()=>{
  while(next<rows.length){const i=next++;await work(rows[i],i)}
 }))
}
function encodeSlideCanvas(source,limit=SLIDE_DATA_LIMIT){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 let width=Math.min(1080,source.width)
 while(width>=160){
  c.width=width;c.height=Math.round(width*1.25)
  g.drawImage(source,0,0,c.width,c.height)
  for(const quality of [.84,.72,.60,.48,.36]){
   let data=c.toDataURL('image/webp',quality)
   if(!data.startsWith('data:image/webp'))data=c.toDataURL('image/jpeg',quality)
   if(data.length<=limit)return data
  }
  width=Math.floor(width*.78)
 }
 throw Error('Could not compress this photo enough. Choose a smaller file.')
}
function autoFrameSlide(image){
 const c=document.createElement('canvas');c.width=Math.max(160,Math.min(720,Math.ceil(Math.max(image.width,image.height*.8))));c.height=Math.round(c.width*1.25)
 const g=c.getContext('2d'),scale=Math.min(c.width/image.width,c.height/image.height)
 const w=image.width*scale,h=image.height*scale
 g.fillStyle='#101217';g.fillRect(0,0,c.width,c.height)
 g.drawImage(image,(c.width-w)/2,(c.height-h)/2,w,h)
 return encodeSlideCanvas(c)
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
 box.innerHTML='<label style="display:flex;align-items:center;gap:10px;margin:18px 0"><input type=checkbox style="width:21px;height:21px;margin:0;accent-color:#175041">Photo slideshow after the greeting</label><div hidden><label>Select photos (up to 100 at once)<input type=file multiple accept="image/*"></label><label style="display:flex;align-items:center;gap:10px"><input type=checkbox style="width:21px;height:21px;margin:0;accent-color:#175041">Adjust each photo manually (optional)</label><p class="small-note" role="status"></p><div style="display:flex;gap:12px;overflow:auto"></div></div>'
 const [toggle,picker,manual]=box.querySelectorAll('input'),area=box.lastChild,list=area.lastChild,status=area.querySelector('p')
 let importing=false
 toggle.checked=!!d.slideshow
 function render(){
  area.hidden=!d.slideshow
  list.replaceChildren()
  if(area.hidden)return
  if(!importing)status.textContent=d.slides.length?d.slides.length+' of '+MAX_SLIDES+' photos. Play in this order.':'Select multiple photos, then confirm once. Photos are automatically fitted and compressed.'
  picker.hidden=d.slides.length>=MAX_SLIDES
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
   button('Remove',()=>d.slides.splice(i,1))
  })
  mapSlides(pending,async({s,img})=>{try{await window.cloudCards.hydrate(s,'photo');if(img.isConnected)img.src=s.photo}catch{img.alt='Reopen to retry'}})
 }
 function change(){render();window.cloudCards.textChanged(d);clearTags()}
 editor.parentElement.addEventListener('toggle',()=>{if(editor.parentElement.open)render()})
 toggle.onchange=()=>{d.slideshow=toggle.checked;change();if(d.slideshow&&!d.slides.length)picker.click()}
 picker.onchange=async()=>{
  if(importing)return
  const files=[...picker.files],batch=[],failed=[]
  picker.value=''
  if(!files.length)return
  if(files.length+d.slides.length>MAX_SLIDES)return alert('Choose up to '+(MAX_SLIDES-d.slides.length)+' more photos.')
  const review=manual.checked
  importing=true;picker.disabled=toggle.disabled=manual.disabled=true
  try{
   for(const [i,f] of files.entries()){
    status.textContent='Preparing '+(i+1)+' / '+files.length+' photos...'
    await new Promise(resolve=>setTimeout(resolve,0))
    let image
    try{
     image=await createImageBitmap(f)
     const photo=review?await cropSlide(image,i+1,files.length):autoFrameSlide(image)
     if(photo)batch.push({photo})
    }catch{failed.push(f.name)}
    finally{image?.close()}
   }
   if(batch.length){d.slides.push(...batch);change()}
  }finally{
   importing=false;picker.disabled=toggle.disabled=manual.disabled=false;render()
  }
  if(failed.length)status.textContent=d.slides.length+' of '+MAX_SLIDES+' photos added. Could not open '+failed.length+' file(s); try JPEG or PNG.'
 }
 render()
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
