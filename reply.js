(()=>{
 const id=window.__guestCardId||new URLSearchParams(location.search).get('id')
 const root=document.createElement('div')
 root.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483647'
 document.body.append(root)
 const ui=root.attachShadow({mode:'open'})
 ui.innerHTML=`<style>
 *{box-sizing:border-box} [hidden]{display:none!important}
 aside,section{pointer-events:auto;position:absolute;left:50%;transform:translateX(-50%);bottom:max(15px,env(safe-area-inset-bottom));font:15px/1.45 system-ui}
 aside{display:flex;gap:7px;white-space:nowrap}
 section{width:min(94vw,400px);background:#fff9ea;color:#164336;padding:20px;border-radius:23px;box-shadow:0 10px 50px #0008;max-height:85dvh;overflow:auto}
 h2{font:700 24px Georgia;margin:0 0 12px}textarea{width:100%;font:16px system-ui;border:1px solid #c9bd9e;border-radius:12px;padding:12px;resize:vertical}
 button,a{font:600 14px system-ui;padding:11px 14px;background:#155441;color:white;border:none;border-radius:24px;cursor:pointer;display:inline-block;text-decoration:none;margin:4px 0}
 aside button,.light{background:#fff4dc;color:#174438;box-shadow:0 2px 10px #0003}
 button:disabled{opacity:.6}small{display:block;margin:8px 0}#close{float:right;margin:0;padding:5px 10px}
 #progress{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:#000b;color:white;padding:8px 12px;border-radius:18px;font:13px system-ui;white-space:nowrap}
 </style>
 <style>
 #album{--photo-width:min(80vw,53dvh,540px);position:absolute;inset:0;pointer-events:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2.2dvh,20px);overflow:hidden;background:radial-gradient(ellipse at 50% 35%,#263c34,#0b1818 56%,#070b10);color:#fff6db;font:15px system-ui;isolation:isolate}
 #album:not([hidden]){animation:memories-in .55s ease both}
 @keyframes memories-in{from{opacity:0;transform:translateX(5%)}to{opacity:1;transform:none}}
 #album header{width:min(90vw,630px);display:flex;align-items:center;justify-content:space-between;gap:10px}
 #album .kicker{font:600 10px system-ui;letter-spacing:.22em;color:#d6b977;text-transform:uppercase}
 #album h2{font:400 clamp(24px,5vw,34px) Georgia;margin:4px 0 0}
 #album button{background:transparent;color:#fff6db;border:1px solid #ffe5ad55;min-width:42px;min-height:42px;padding:8px 12px}
 #album #back{font-size:12px;white-space:nowrap}
 #album #rail{width:100%;height:calc(var(--photo-width)*1.25);position:relative;overflow:hidden;touch-action:none;cursor:grab}
 #album #rail:active{cursor:grabbing}
 #album #train{position:absolute;top:0;left:50%;display:flex;gap:12px;width:max-content;height:100%;transform:translateX(calc(-50% + var(--offset,0px)));will-change:transform}
 #album .memory{margin:0;width:var(--photo-width);height:100%;padding:6px;background:#fff4dc;border-radius:5px;box-shadow:0 10px 28px #0008;overflow:hidden}
 #album .memory img{display:block;width:100%;height:100%;object-fit:contain;background:#13161b;user-select:none;pointer-events:none}
 #album .memory[aria-hidden=true]{opacity:.68}
 #album .memory.empty{visibility:hidden}
 #album footer{display:flex;align-items:center;justify-content:center;gap:12px}
 #album #counter{font-size:12px;font-variant-numeric:tabular-nums;letter-spacing:.12em;color:#d6b977}
 #album #swipe-guide{font-size:12px;color:#e9dabc;letter-spacing:.04em;margin:0}
 #album #dots{display:flex;gap:5px;align-items:center;height:5px}
 #album #dots i{width:5px;height:5px;background:#d6b97755;border-radius:8px}
 #album #dots i.active{width:16px;background:#eac67c}
 @media(prefers-reduced-motion:reduce){#album:not([hidden]){animation:none}}
 #album::before{content:"";position:absolute;inset:-25%;z-index:-1;pointer-events:none;background:radial-gradient(ellipse at 24% 26%,#28483e 0%,transparent 45%),radial-gradient(ellipse at 78% 74%,#57354488 0%,transparent 48%),radial-gradient(ellipse at 67% 19%,#98734a55 0%,transparent 38%);opacity:.86;animation:memory-drift 19s ease-in-out infinite alternate;will-change:transform}
 @keyframes memory-drift{0%{transform:translate3d(-6%,-3%,0) rotate(-7deg) scale(1)}100%{transform:translate3d(7%,5%,0) rotate(12deg) scale(1.12)}}
 #hearts{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
 #hearts span{position:absolute;top:-6%;left:var(--x);font:var(--size) Georgia;color:var(--color);opacity:0;animation:heart-rain var(--duration) linear var(--delay) infinite;will-change:transform,opacity}
 @keyframes heart-rain{0%{opacity:0;transform:translate3d(0,-4dvh,0) rotate(-12deg)}12%{opacity:var(--alpha)}80%{opacity:var(--alpha)}100%{opacity:0;transform:translate3d(var(--drift),112dvh,0) rotate(30deg)}}
 #album>header,#album>footer,#album>#rail,#album>#dots,#album>#counter,#album>#swipe-guide{position:relative;z-index:1}
 #album[aria-busy=true] #train{visibility:hidden}
 #album .memory img:not(.loaded){visibility:hidden}
 #album .memory{position:relative;transition:opacity .42s ease}
 #album .memory.unavailable::after{content:"Memory unavailable";position:absolute;inset:0;display:grid;place-items:center;color:#fff0cf;background:#231f26;font-size:13px}
 #album .memory[aria-hidden=true]{opacity:.86}
 #album[aria-busy=true] #rail::after{content:"Opening memories...";position:absolute;inset:0;display:grid;place-items:center;color:#e9dabc;font-size:13px;letter-spacing:.12em}
 @media(prefers-reduced-motion:reduce){#album::before{animation:none}#hearts{display:none}#album .memory{transition:none}}
 @media(max-height:480px) and (orientation:landscape){#album{--photo-width:min(65vw,43dvh,540px);gap:5px}#album #swipe-guide{display:none}#album h2{font-size:22px}}
 </style>
 <div id="album" hidden role="dialog" aria-modal="true" aria-label="Memories"><div id="hearts" aria-hidden="true"></div><header><div><div class="kicker">A little more</div><h2>Remember these?</h2></div><button id="back">Back to card</button></header>
 <div id="rail" tabindex="0" aria-label="Swipe left or right to browse memories"><div id="train">
 <figure class="memory" aria-hidden="true"><img draggable="false" alt=""></figure><figure class="memory" aria-hidden="true"><img draggable="false" alt=""></figure><figure class="memory"><img draggable="false" alt=""></figure><figure class="memory" aria-hidden="true"><img draggable="false" alt=""></figure><figure class="memory" aria-hidden="true"><img draggable="false" alt=""></figure>
 </div></div>
 <div id="dots" aria-hidden="true"></div><span id="counter"></span><p id="swipe-guide">Swipe to explore &nbsp; &#8592; &#8594;</p>
 <footer><button id="prev" aria-label="Previous photo">&#8592;</button><button id="play" aria-label="Pause autoplay">Pause</button><button id="next" aria-label="Next photo">&#8594;</button></footer></div>
 <aside hidden><button id="reply">Reply</button></aside>
 <section hidden><button class="light" id="close" aria-label="Close">×</button>
 <h2></h2><textarea rows="3" maxlength="360" placeholder="Write a reply…"></textarea>
 <small id="info"></small><button id="send">Send reply</button><small role="status" id="sent"></small>
 <div id="video" hidden><hr><h2>Video status</h2><small>Your sent reply becomes the caption. Edit it here without changing the message you sent.</small><textarea id="caption" rows="2" maxlength="360" aria-label="Video caption"></textarea>
 <button id="record">Replay &amp; make video</button>
 <div id="result" hidden><button id="share">Share video</button> <a class="light">Save video</a></div>
 <small role="status" id="notice"></small></div></section><div hidden id="progress">Recording replay · Keep this page open</div>`
 const q=s=>ui.querySelector(s),panel=q('section'),bar=q('aside'),input=q('textarea'),notice=q('#notice')
 let recording=false,file,caption='',sent=''
 for(const ev of ['keydown','pointerdown','pointerup','dblclick'])root.addEventListener(ev,e=>e.stopPropagation())
 panel.querySelector('h2').textContent='Reply to '+host
 q('#info').textContent='Sent as '+who+' to '+host+'’s private inbox.'
 const slides=data.slides||[],album=q('#album'),rail=q('#rail'),train=q('#train')
 const frames=Array.from(train.querySelectorAll('.memory')),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pos=0,albumTimer,moveTimer,playing=!reduced.matches,drag=null,moving=false,openingMemories=false,recordedSlide,generation=0,ready=false
 const SLIDE_HOLD=2900,SLIDE_MOVE=470
 const hearts=q('#hearts'),colors=['#f3b2b5','#edc88a','#d9a0aa']
 for(let i=0;i<10;i++){
  const heart=document.createElement('span');heart.textContent='\u2665'
  heart.style.cssText='--x:'+((i*37+8)%96)+'%;--size:'+(9+(i*7)%10)+'px;--duration:'+(12+(i*5)%8)+'s;--delay:-'+(i*3.13)+'s;--alpha:'+(.13+(i%4)*.035)+';--drift:'+((i%2?1:-1)*(12+(i*7)%28))+'px;--color:'+colors[i%3]
  hearts.append(heart)
 }
 q('#reply').hidden=!id
 q('footer').hidden=slides.length<2
 q('#swipe-guide').hidden=slides.length<2
 q('#dots').hidden=slides.length<2
 const index=i=>(i+slides.length)%slides.length
 const offset=x=>train.style.setProperty('--offset',x+'px')
 // Each peer keeps its decoded image when moving through the five-frame ring.
 // Only the new far-edge slot is loaded after a transition.
 function loadFrame(f,i){
  if(f.photoIndex===i&&f.loadReady)return f.loadReady
  const im=f.firstElementChild
  const ticket=(f.loadTicket||0)+1;f.loadTicket=ticket
  f.photoIndex=i;f.classList.remove('unavailable');im.classList.remove('loaded')
  im.decoding='async';im.src=slides[i]
  const loaded=im.decode().then(()=>{
   if(f.loadTicket===ticket)im.classList.add('loaded')
  }).catch(()=>{
   if(f.loadTicket===ticket)f.classList.add('unavailable')
  })
  f.loadReady=loaded;return loaded
 }
 function updateLabels(active=2){
  frames.forEach((f,j)=>{
   f.classList.toggle('empty',slides.length===1&&j!==2)
   if(j===active){f.removeAttribute('aria-hidden');f.firstElementChild.alt='Memory '+(f.photoIndex+1)}
   else{f.setAttribute('aria-hidden','true');f.firstElementChild.alt=''}
  })
 }
 function updateCounter(){
  q('#counter').textContent=(pos+1)+' / '+slides.length
  const count=Math.min(7,slides.length),active=Math.round(pos*(count-1)/Math.max(1,slides.length-1)),dots=q('#dots')
  dots.replaceChildren(...Array.from({length:count},(_,i)=>{const d=document.createElement('i');if(i===active)d.className='active';return d}))
 }
 function prepare(){
  if(!slides.length)return Promise.resolve()
  const pending=frames.map((f,j)=>slides.length===1&&j!==2?Promise.resolve():loadFrame(f,index(pos+j-2)))
  updateLabels();updateCounter()
  return Promise.all(pending)
 }
 window.albumVisible=trackPhoto
 function trackPhoto(){
  if(ready&&!album.hidden&&!recording&&frames[2].firstElementChild.classList.contains('loaded'))window.photoShown?.(pos)
 }
 function schedule(){
  trackPhoto()
  clearTimeout(albumTimer)
  if(playing&&ready&&slides.length>1&&!album.hidden&&!moving&&!drag&&!document.hidden)albumTimer=setTimeout(()=>move(1),SLIDE_HOLD)
 }
 function stopMotion(){
  clearTimeout(moveTimer);moving=false;drag=null;train.style.transition='none';offset(0)
 }
 async function move(dir){
  if(album.hidden||!ready||moving||drag||slides.length<2)return
  clearTimeout(albumTimer);moving=true
  const turn=generation
  // Wait for the incoming photo and the next peek to decode before any motion.
  await Promise.all([frames[2+dir].loadReady,frames[2+dir*2].loadReady])
  if(turn!==generation||album.hidden)return
  const duration=reduced.matches?0:SLIDE_MOVE
  updateLabels(2+dir)
  train.style.transition=duration?'transform '+duration+'ms cubic-bezier(.22,.72,.24,1)':'none'
  offset(-dir*(frames[2].getBoundingClientRect().width+12))
  moveTimer=setTimeout(async()=>{
   if(turn!==generation||album.hidden)return
   pos=index(pos+dir)
   train.style.transition='none'
   let edge
   if(dir===1){edge=frames.shift();frames.push(edge);train.append(edge)}
   else{edge=frames.pop();frames.unshift(edge);train.prepend(edge)}
   offset(0)
   const waiting=loadFrame(edge,index(pos+dir*2))
   updateLabels();updateCounter();trackPhoto()
   // Do not permit another swipe until the new adjacent frame is ready.
   await waiting
   if(turn!==generation||album.hidden)return
   moving=false;schedule()
  },duration)
 }
 function setPlay(){
  q('#play').textContent=playing?'Pause':'Play'
  q('#play').setAttribute('aria-label',playing?'Pause autoplay':'Play autoplay')
 }
 async function openMemories(){
  if(!slides.length||!album.hidden||openingMemories||step!==3||busy||recording||!panel.hidden)return
  openingMemories=true;const turn=++generation
  pos=0;playing=!reduced.matches;setPlay();stopMotion();ready=false
  setMemoryMusicOnly(true);fireworksActive=false
  album.setAttribute('aria-busy','true');album.hidden=false;sync();rail.focus({preventScroll:true})
  if(enabled&&music.paused)music.play().catch(()=>{})
  await prepare()
  if(turn!==generation||album.hidden)return
  openingMemories=false;ready=true;album.setAttribute('aria-busy','false');schedule()
 }
 if(slides.length){revealMemories=openMemories;cue();prepare()}
 q('#back').onclick=()=>{
  generation++;openingMemories=false;ready=false;album.hidden=true;album.setAttribute('aria-busy','false');clearTimeout(albumTimer);stopMotion();fireworksActive=step===3;setMemoryMusicOnly(false)
  // Retain only five small decoded images, pre-warming the first ones for replay.
  pos=0;prepare();sync();interactionHint.focus({preventScroll:true})
 }
 q('#prev').onclick=()=>move(-1)
 q('#next').onclick=()=>move(1)
 q('#play').onclick=()=>{playing=!playing;setPlay();schedule()}
 rail.onpointerdown=e=>{
  if(!ready||moving||slides.length<2||e.button!==0||drag)return
  drag={id:e.pointerId,x:e.clientX};rail.setPointerCapture(e.pointerId);clearTimeout(albumTimer);train.style.transition='none'
 }
 rail.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,limit=frames[2].getBoundingClientRect().width+12
  offset(Math.max(-limit,Math.min(limit,dx)))
 }
 rail.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x;drag=null
  if(Math.abs(dx)>32)move(-Math.sign(dx))
  else{train.style.transition=reduced.matches?'none':'transform 220ms ease';offset(0);schedule()}
 }
 rail.onpointercancel=()=>{if(drag){drag=null;train.style.transition='none';offset(0);schedule()}}
 album.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();q('#back').click()}
  if(e.key==='ArrowRight'){e.preventDefault();move(1)}
  if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}
 }
 document.addEventListener('visibilitychange',schedule)
 function sync(){bar.hidden=!id||!album.hidden||recording||!panel.hidden||step!==3||busy}
 new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class']})
 sync()
 q('#reply').onclick=()=>{panel.hidden=false;sync();if(!sent)input.focus()}

 q('#close').onclick=()=>{panel.hidden=true;sync()}
 q('#caption').oninput=()=>{q('#result').hidden=true}
 input.oninput=()=>{q('#send').disabled=!!sent&&input.value.trim()===sent}
 q('#send').onclick=async()=>{
  const message=input.value.trim()
  if(!message){input.focus();return}
  q('#send').disabled=true
  try{
   const res=await fetch('/reply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,message})})
   if(!res.ok)throw Error((await res.json()).error)
   sent=message;q('#video').hidden=false;q('#result').hidden=true;q('#caption').value=sent;notice.textContent='';input.blur();q('#sent').textContent='Reply sent to '+host+'.'
  }catch(e){q('#sent').textContent=e.message}
  finally{q('#send').disabled=sent===input.value.trim()}
 }
 const delay=ms=>new Promise(ok=>setTimeout(ok,ms))
 function subtitles(g,text){
  if(!text)return
  const lines=[];let line=''
  g.font='600 28px system-ui'
  for(const c of text){if(c==='\n'||g.measureText(line+c).width>634){lines.push(line);line=''}if(c!=='\n')line+=c}
  lines.push(line)
  const top=1212-36*lines.length
  g.fillStyle='#071613dd';g.fillRect(18,top-16,684,lines.length*36+34)
  g.fillStyle='white';g.textAlign='center';lines.forEach((s,i)=>g.fillText(s,360,top+26+i*36))
 }
 q('#record').onclick=async()=>{
  if(!sent||recording||busy||step!==3)return
  if(!window.MediaRecorder||!gpu||!HTMLCanvasElement.prototype.captureStream){notice.textContent='Video recording needs a browser with WebGL and MediaRecorder.';return}
  recording=true;caption=q('#caption').value.trim();panel.hidden=true;sync();q('#result').hidden=true
  q('#progress').hidden=false;notice.textContent=''
  const out=document.createElement('canvas');out.width=720;out.height=1280
  const g=out.getContext('2d'),mirror=document.createElement('video'),clip=document.createElement('video')
  let recorder,output,frame,dest,source,locking=false
  const block=e=>{if(locking){e.preventDefault();e.stopImmediatePropagation()}}
  const events=['pointerdown','pointerup','keydown','dblclick']
  try{
   locking=true;events.forEach(k=>window.addEventListener(k,block,true))
   const type=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
   if(!type)throw Error('Recording is unavailable in this browser.')
   mirror.muted=true;mirror.playsInline=true;mirror.srcObject=document.querySelector('#webgl').captureStream(30)
   clip.src='intro.mp4';clip.playsInline=true;clip.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:black;z-index:2147483646'
   body.append(clip)
   output=out.captureStream(30)
   if(enabled){
    sound(0);music.currentTime=0
    dest=ctx.createMediaStreamDestination();master.connect(dest)
    source=ctx.createMediaElementSource(clip);source.connect(dest);source.connect(ctx.destination)
    output.addTrack(dest.stream.getAudioTracks()[0])
   }else clip.muted=true
   recorder=new MediaRecorder(output,{mimeType:type,videoBitsPerSecond:4000000})
   const parts=[]
   recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
   const done=new Promise(ok=>recorder.onstop=ok)
   let opening=true
   function draw(){
    const v=opening?clip:mirror
    g.fillStyle='black';g.fillRect(0,0,720,1280)
    if(v.readyState>=2&&v.videoWidth){
     const k=Math.min(720/v.videoWidth,1280/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k
     g.drawImage(v,(720-w)/2,(1280-h)/2,w,h)
    }
    if(!opening){
     g.fillStyle='rgba(0,0,0,'+(Number(blackout.style.opacity)||0)+')';g.fillRect(0,0,720,1280)
     if(recordedSlide){g.fillStyle='#101217';g.fillRect(0,0,720,1280);g.drawImage(recordedSlide,24,170,672,840)}
     if(step===3)subtitles(g,caption)
    }
    frame=requestAnimationFrame(draw)
   }
   const ended=new Promise(ok=>clip.onended=ok)
   await Promise.all([clip.play(),mirror.play()])
   draw();recorder.start(500)
   await Promise.race([ended,delay(14000)])
   clip.pause();firstNameShown=false;reset();clearTimeout(timer)
   if(enabled){music.currentTime=0;sound(1)}
   opening=false;clip.remove();await delay(550);await showName();await delay(950);await advance(true);await delay(2100);await advance(true);await delay(4600)
   if(slides.length){setMemoryMusicOnly(true);fireworksActive=false}
   for(const src of slides){
    const im=new Image();im.src=src;await im.decode();recordedSlide=im;await delay(2200)
   }
   recorder.stop();await done
   if(!parts.length)throw Error('No frames recorded. Try again.')
   file=new File(parts,['New-Year.'+(type.includes('mp4')?'mp4':'webm')],{type:type.split(';')[0]})
   const a=q('a');if(a.href)URL.revokeObjectURL(a.href)
   a.href=URL.createObjectURL(file);a.download=file.name
   q('#result').hidden=false;q('#share').hidden=!navigator.canShare?.({files:[file]})
   notice.textContent='Video ready. Choose where to share it.'
  }catch(e){notice.textContent='Could not record. '+e.message}
  finally{
   if(recorder?.state==='recording')recorder.stop()
   cancelAnimationFrame(frame);clip.pause();clip.remove();source?.disconnect()
   if(dest)master.disconnect(dest)
   for(const s of [mirror.srcObject,output])s?.getTracks().forEach(t=>t.stop())
   if(enabled)setMusicMix(1)
   events.forEach(k=>window.removeEventListener(k,block,true))
   fireworksActive=step===3;setMemoryMusicOnly(false);recordedSlide=null;recording=false;panel.hidden=false;q('#progress').hidden=true;sync()
  }
 }
 q('#share').onclick=async()=>{try{await navigator.share({files:[file],text:caption})}catch(e){if(e.name!=='AbortError')notice.textContent='Save the video and share it from your gallery.'}}
})()
