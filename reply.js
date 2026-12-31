(()=>{
 const id=new URLSearchParams(location.search).get('id')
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
 <aside hidden><button id="reply">Reply</button><button id="video">Video status</button></aside>
 <section hidden><button class="light" id="close" aria-label="Close">×</button>
 <h2></h2><textarea rows="3" maxlength="360" placeholder="Write a reply…"></textarea>
 <small id="info"></small><button id="send">Send reply</button><small role="status" id="sent"></small>
 <hr><small>Your reply will appear on the video as a caption. Edit or clear it before recording. Sharing is optional.</small>
 <button id="record">Replay &amp; make video</button>
 <div id="result" hidden><button id="share">Share video</button> <a class="light">Save video</a></div>
 <small role="status" id="notice"></small></section><div hidden id="progress">Recording replay · Keep this page open</div>`
 const q=s=>ui.querySelector(s),panel=q('section'),bar=q('aside'),input=q('textarea'),notice=q('#notice')
 let recording=false,file,caption='',sent=''
 for(const ev of ['keydown','pointerdown','pointerup','dblclick'])root.addEventListener(ev,e=>e.stopPropagation())
 q('h2').textContent='Reply to '+host
 q('#info').textContent='Sent as '+who+' to '+host+'’s private inbox.'
 function sync(){bar.hidden=recording||!panel.hidden||step!==3||busy}
 new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['class']})
 sync()
 q('#reply').onclick=()=>{panel.hidden=false;sync();input.focus()}
 q('#video').onclick=()=>{panel.hidden=false;sync();q('#record').focus()}
 q('#close').onclick=()=>{panel.hidden=true;sync()}
 input.oninput=()=>{q('#result').hidden=true;q('#send').disabled=!!sent&&input.value.trim()===sent}
 q('#send').onclick=async()=>{
  const message=input.value.trim()
  if(!message){input.focus();return}
  q('#send').disabled=true
  try{
   const res=await fetch('/reply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,message})})
   if(!res.ok)throw Error((await res.json()).error)
   sent=message;q('#sent').textContent='Reply sent to '+host+'.'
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
  if(recording||busy||step!==3)return
  if(!window.MediaRecorder||!gpu||!HTMLCanvasElement.prototype.captureStream){notice.textContent='Video recording needs a browser with WebGL and MediaRecorder.';return}
  recording=true;caption=input.value.trim();panel.hidden=true;sync();q('#result').hidden=true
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
   recording=false;panel.hidden=false;q('#progress').hidden=true;sync()
  }
 }
 q('#share').onclick=async()=>{try{await navigator.share({files:[file],text:caption})}catch(e){if(e.name!=='AbortError')notice.textContent='Save the video and share it from your gallery.'}}
})()
