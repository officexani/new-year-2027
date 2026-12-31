function slideImages(d){
 if(!d.slideshow)return []
 if(!d.slides?.length||d.slides.some(s=>!s.photo))throw Error('Add slideshow photos before sharing.')
 return d.slides.map(s=>s.photo)
}
function setupSlides(editor,d){
 d.slides??=[]
 const box=document.createElement('div')
 editor.querySelector('details').after(box)
 box.innerHTML='<label style="display:flex;align-items:center;gap:10px;margin:18px 0"><input type=checkbox style="width:21px;height:21px;margin:0;accent-color:#175041">Photo slideshow after the greeting</label><div hidden><label>Add photos · up to 10<input type=file multiple accept="image/*"></label><p class="small-note"></p><div style="display:flex;gap:12px;overflow:auto"></div></div>'
 const [toggle,picker]=box.querySelectorAll('input'),area=box.lastChild,list=area.lastChild
 toggle.checked=!!d.slideshow
 function render(){
  area.hidden=!d.slideshow
  list.replaceChildren()
  if(area.hidden)return
  area.querySelector('p').textContent=d.slides.length?d.slides.length+' of 10 · Photos play in this order.':'Choose one or more photos to start.'
  picker.hidden=d.slides.length>=10
  d.slides.forEach((s,i)=>{
   const item=document.createElement('div'),img=new Image()
   item.style.flex='0 0 112px'
   img.style.cssText='width:100%;aspect-ratio:4/5;border-radius:10px'
   img.alt='Photo '+(i+1)
   item.append(img);list.append(item)
   if(s.photo)img.src=s.photo
   else if(editor.parentElement.open)window.cloudCards.hydrate(s,'photo').then(()=>img.src=s.photo).catch(()=>img.alt='Reopen to retry')
   function button(label,action){
    const b=document.createElement('button')
    b.textContent=label;b.onclick=()=>{action();change()};item.append(b)
   }
   if(i)button('Move left',()=>d.slides.splice(i-1,0,...d.slides.splice(i,1)))
   button('Remove',()=>d.slides.splice(i,1))
  })
 }
 function change(){render();window.cloudCards.textChanged(d);clearTags()}
 editor.parentElement.addEventListener('toggle',()=>{if(editor.parentElement.open)render()})
 toggle.onchange=()=>{d.slideshow=toggle.checked;change();if(d.slideshow&&!d.slides.length)picker.click()}
 picker.onchange=async()=>{
  const files=[...picker.files],batch=[]
  picker.value=''
  if(files.length+d.slides.length>10)return alert('Choose up to '+(10-d.slides.length)+' more photos.')
  for(const [i,f] of files.entries()){
   let image
   try{
    image=await createImageBitmap(f)
    const photo=await cropSlide(image,i+1,files.length)
    if(photo)batch.push({photo})
   }catch{alert('Could not open '+f.name+'. Try a JPEG or PNG.')}
   finally{image?.close()}
  }
  if(batch.length){d.slides.push(...batch);change()}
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
   const photo=modal.returnValue==='use'?c.toDataURL('image/webp',.88):null
   modal.remove();resolve(photo)
  }
  modal.showModal();draw()
 })
}
