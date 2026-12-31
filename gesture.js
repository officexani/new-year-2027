let lid3=0,pull3=0,fold3=0,turn=1,step=0,start,x=0,y=0,progress=0,busy=false,timer
const letter=$('#letter'),body=document.body,still=matchMedia('(prefers-reduced-motion:reduce)').matches
/*MOTION*/
stage.tabIndex=0
stage.setAttribute('role','button')
const back=document.createElement('div')
back.className='address'
back.textContent=who
mail.append(back)
$('#name').textContent=''
let bridgeRevealed=false
let fireworksActive=false,introFinished=false,firstNameShown=false
const intro=document.createElement("video");intro.id="intro-video";intro.src="intro.mp4";intro.muted=false;intro.volume=1;intro.playsInline=true;intro.setAttribute("playsinline","");intro.setAttribute("webkit-playsinline","");intro.preload="auto";intro.setAttribute("aria-label","New Year envelope delivery");body.append(intro)
const introFreeze=new Image();introFreeze.id="intro-freeze";introFreeze.src="intro-final.jpg";introFreeze.alt="";introFreeze.hidden=true;body.append(introFreeze)
// The intro waits for an intentional user gesture; same position and appearance as the envelope cue.
const introCurtain=document.createElement('div');introCurtain.id='intro-curtain';body.append(introCurtain)
const soundDot=document.createElement("button");soundDot.id="intro-sound-dot";soundDot.type="button";soundDot.hidden=true;soundDot.setAttribute("aria-label","Play greeting with sound");const introLabel=document.createElement("span");introLabel.textContent="Tap to begin";soundDot.append(introLabel);body.append(soundDot)
function positionIntroDot(){const r=stage.getBoundingClientRect();soundDot.style.left=(r.left+r.width/2)+'px';soundDot.style.top=Math.min(innerHeight-76,r.bottom+27)+'px'}
window.addEventListener('resize',positionIntroDot)
soundDot.addEventListener("click",enableIntroSound)
let introBGMStarted=false,introFadeFrame=0,introHadVideo=false
const fadeStart=7,fadeSeconds=1.1
function introMix(){
 if(introFinished||intro.paused)return
 if(!intro.muted&&intro.currentTime>=fadeStart&&enabled){
  const time=Math.max(0,intro.currentTime-fadeStart),mix=Math.sin(Math.min(1,time/fadeSeconds)*Math.PI/2)
  if(!introBGMStarted||music.paused){
   try{music.currentTime=time}catch{}
   introBGMStarted=true;sound(mix)
  }else setMusicMix(mix)
 }
 introFadeFrame=requestAnimationFrame(introMix)
}
function startIntro(){
 if(introFinished)return
 positionIntroDot();soundDot.hidden=false
}
function enableIntroSound(){
 if(introFinished||!intro.paused)return
 intro.muted=false
 if(enabled)sound(0)
 intro.play().then(()=>{soundDot.hidden=true;introCurtain.hidden=true}).catch(()=>{intro.pause();music.pause();soundDot.hidden=false;introCurtain.hidden=false})
}
intro.addEventListener("playing",()=>{introHadVideo=true;soundDot.hidden=true;introCurtain.hidden=true;body.classList.add("intro-playing");cancelAnimationFrame(introFadeFrame);introMix()})
async function finishIntro(){
 if(introFinished)return
 introFinished=true;soundDot.remove();introCurtain.remove();cancelAnimationFrame(introFadeFrame);intro.pause();body.classList.remove("intro-playing")
 if(!intro.muted&&enabled){if(!introBGMStarted||music.paused){try{music.currentTime=Math.max(0,intro.currentTime-fadeStart)}catch{};sound(1)}else setMusicMix(1)}
 else setMusicMix(1)
 const frozen=introHadVideo&&introFreeze.complete&&introFreeze.naturalWidth>0
 if(frozen){introFreeze.hidden=false;intro.style.visibility="hidden"}
 // Hold the still while the first full-resolution 3D envelope frame is ready, then dissolve.
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 await tween(1,0,900,v=>(frozen?introFreeze:intro).style.opacity=v)
 intro.remove();introFreeze.remove();body.classList.add("intro-done");cue()
}
intro.addEventListener("ended",finishIntro,{once:true});intro.addEventListener("error",finishIntro,{once:true});window.addEventListener("cardready",startIntro,{once:true})
const blackout=document.createElement('div')
blackout.id='bridge-blackout';blackout.setAttribute('aria-hidden','true');body.append(blackout)
function bridgeLocked(){return busy||step>=2||body.classList.contains('open')}
async function revealBridge(){
 await tween(0,1,380,v=>blackout.style.opacity=v)
 await new Promise(resolve=>setTimeout(resolve,240))
 body.classList.add('out');letter.removeAttribute('style');step=2
 bridgeRevealed=true;if(!gpu)paint();refreshAmbience()
 await tween(1,0,850,v=>blackout.style.opacity=v)
}
let revealMemories=null
const interactionHint=document.createElement('button')
interactionHint.id='interaction-hint'
interactionHint.type='button'
interactionHint.hidden=true
interactionHint.setAttribute('aria-live','polite')
body.append(interactionHint)
interactionHint.addEventListener('click',()=>advance())
function cue(){
 clearTimeout(timer)
 const label=step===0?(firstNameShown?'Tap to open the envelope':'Tap to turn over'):step===2?'Tap or swipe up to open the card':(revealMemories?'Tap or swipe left for a surprise':'Tap to close the card')
 if(interactionHint.textContent!==label)interactionHint.textContent=label
 interactionHint.hidden=!body.classList.contains('intro-done')||busy||!!start||!!bridgeDrag

 body.classList.toggle('waiting',!busy&&!start&&step!==3)
 stage.setAttribute('aria-label',step===0?(firstNameShown?'Open the envelope for '+who:'Turn over to see the recipient'):step===2?'Swipe up to unfold; swipe down to return to envelope':(revealMemories?'Tap or swipe left for a surprise; swipe down to close':'Swipe down to close the greeting'))
 if(step!==0||firstNameShown||busy||start||bridgeDrag||document.hidden||!introFinished||!body.classList.contains('intro-done'))return
 timer=setTimeout(showName,1350)
}
document.addEventListener('visibilitychange',cue)
function tween(from,to,ms,draw){
 return new Promise(resolve=>{
 let elapsed=0,previous=performance.now()
 function frame(t){
 if(!document.hidden)elapsed+=Math.max(0,Math.min(65,t-previous))
 previous=t
 let u=still||ms<=0?1:Math.min(1,elapsed/ms)
 draw(from+(to-from)*(u*u*(3-2*u)))
 if(u<1)requestAnimationFrame(frame);else resolve()
 }
 frame(previous)
 })
}
function turnTo(v){
 turn=v
 mail.style.transform='rotateX('+y+'deg) rotateY('+(x+180*(1-v))+'deg)'
}
async function rotateTo(target,ms=920){
 const from=turn,dx=x,dy=y
 await tween(0,1,ms,v=>{x=dx*(1-v);y=dy*(1-v);turnTo(from+(target-from)*v)})
}
async function showName(){
 if(busy||start||step!==0)return;busy=true;cue();body.classList.add('busy');await rotateTo(0,1050);firstNameShown=true;body.classList.remove('busy');busy=false;cue()
}
async function flipEnvelope(){
 if(busy||start||step!==0)return;busy=true;cue();const side=turn>.5?0:1;await rotateTo(side);if(side===0)firstNameShown=true;busy=false;cue()
}
function pull(t){
 pull3=t
 const lift=.32*Math.sin(Math.PI*t),drop=.95*Math.min(1,t/.75),edge=(drop+lift-.07)*100/.86
 letter.style.visibility='visible'
 letter.style.transform='translateY('+(-lift*100/.86)+'%)'
 letter.style.clipPath='polygon(0 -120%,100% -120%,100% '+edge+'%,50% '+(edge+55.32)+'%,0 '+edge+'%)'
 mail.style.transform='translateY('+drop*100+'%)'
 mail.style.opacity=1-Math.min(1,Math.max(0,(t-.54)/.43))
}
function fold(t){
 progress=fold3=t
 $('#cover').style.transform='rotateX('+180*t+'deg)'
 letter.style.transform='translateY('+50*t+'%) translateZ(10px)'
}
function reset(){
 bridgeRevealed=false;refreshAmbience();if(!gpu)paint();if(enabled&&ctx?.state==='running')sound();blackout.style.opacity=0;fireworksActive=false;step=progress=x=y=lid3=pull3=fold3=0;turn=1
 body.classList.remove('open','out','read','busy','centering')
 for(const el of [mail,letter,$('#cover')])el.removeAttribute('style')
 turnTo(1);cue()
}
async function closeCard(){
 if(busy||step!==3)return;busy=true;fireworksActive=false;refreshAmbience();body.classList.add("busy");cue();if(enabled&&ctx?.state==="running")pageTurn();await tween(progress,0,920,fold);body.classList.remove("read","centering","busy");letter.removeAttribute("style");$("#cover").removeAttribute("style");step=2;busy=false;cue()
}
async function returnToEnvelope(){
 if(busy||step!==2)return;busy=true;cue();body.classList.add('busy');fireworksActive=false;refreshAmbience();await tween(0,1,380,v=>blackout.style.opacity=v);bridgeRevealed=false;refreshAmbience();if(!gpu)paint();body.classList.remove('out','read','centering');body.classList.add('open');step=0;progress=fold3=0;turnTo(1);pull(1);await tween(1,0,720,v=>blackout.style.opacity=v);if(enabled&&ctx?.state==='running')pageTurn();await tween(1,0,1320,pull);body.classList.remove('open');await tween(lid3,0,750,v=>lid3=v);for(const el of [mail,letter,$('#cover')])el.removeAttribute('style');turnTo(1);body.classList.remove('busy');busy=false;cue()
}
async function advance(auto=false){
 if(busy||start||bridgeDrag||!body.classList.contains("intro-done"))return
 if(step===3){if(revealMemories&&!auto)revealMemories();else closeCard();return}
 if(step===0&&!firstNameShown){showName();return}
 busy=true;cue();body.classList.add('busy')
 if(!auto||enabled&&ctx?.state==='running')sound()
 if(step===0){
 mail.style.transition='none'
 await rotateTo(1,turn<.95?850:300)
 await tween(0,1,310,()=>{})
 body.classList.add('open')
 if(enabled&&ctx?.state==='running')pageTurn()
 await tween(0,1,755,v=>lid3=v)
 await tween(0,1,1780,pull)
 await revealBridge()
 }else{
 if(enabled&&ctx?.state==='running')pageTurn()
 body.classList.add('centering');await tween(progress,1,1150*(1-progress),fold)
 body.classList.add('read');fit()
 step=3;fireworksActive=true;refreshAmbience();burst(innerWidth*.17,innerHeight*.13);burst(innerWidth*.82,innerHeight*.11)
 }
 body.classList.remove('busy');busy=false;cue()
}
stage.onpointerdown=e=>{
 if(busy||start||bridgeDrag||e.button!==0||!body.classList.contains("intro-done"))return
 start=[e.clientX,e.clientY,x,y,e.pointerId,turn,progress];stage.setPointerCapture(e.pointerId)
 mail.style.transition='none';cue()
}
stage.onpointermove=e=>{
 if(!start||start[4]!==e.pointerId)return
 let dx=e.clientX-start[0],dy=e.clientY-start[1]
 if(!step){
 x=start[2]+dx*.65;y=Math.max(-38,Math.min(38,start[3]+dy*.45));turnTo(start[5])
 }else if(step===2){if(dy<0){body.classList.add("centering");fold(Math.min(1,Math.max(0,-dy/(stage.clientHeight*.67))))}}
 else if(step===3&&dy>0){fold(Math.max(0,Math.min(1,1-dy/(stage.clientHeight*.67))));if(fireworksActive&&dy>8){fireworksActive=false;refreshAmbience()}}
}
stage.onpointerup=async e=>{
 if(!start||start[4]!==e.pointerId)return
 let dx=e.clientX-start[0],dy=e.clientY-start[1],tap=Math.hypot(dx,dy)<8
 start=null
 if(step===3){if(revealMemories&&(tap||dx<-35&&Math.abs(dx)>Math.abs(dy))){fold(1);cue();revealMemories();return}if(tap||dy>35&&Math.abs(dy)>Math.abs(dx)){closeCard();return}busy=true;await tween(progress,1,260,fold);fireworksActive=true;refreshAmbience();busy=false;cue();return}
 if(step===2&&dy>45&&Math.abs(dy)>Math.abs(dx)){returnToEnvelope();return}
 if(step===0&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){flipEnvelope();return}
 if(tap||dy<-35&&Math.abs(dx)<Math.abs(dy)){advance();return}
 busy=true
 if(step===2){await tween(progress,0,240,fold);body.classList.remove('centering')}
 else{let a=x,b=y,side=turn;await tween(0,1,350,v=>{x=a*(1-v);y=b*(1-v);turnTo(side)})}
 busy=false;cue()
}
stage.onpointercancel=()=>{start=null;if(!busy){if(!step){x=y=0;turnTo(turn)}else if(step===2){fold(0);body.classList.remove('centering')}else if(step===3){fold(1);fireworksActive=true;refreshAmbience()}}cue()}
window.addEventListener('cardready',cue,{once:true})
turnTo(1)
document.addEventListener('pointerup',()=>{if(body.classList.contains('intro-done')&&enabled&&(!ctx||music.paused))sound()})
stage.addEventListener('contextmenu',e=>e.preventDefault())
stage.addEventListener('selectstart',e=>e.preventDefault())
document.addEventListener('keydown',e=>{
 if(!introFinished)return
 if(['Enter',' ','ArrowUp'].includes(e.key)&&!e.repeat){e.preventDefault();advance()}
 if(e.key==='ArrowDown'&&!e.repeat){e.preventDefault();if(step===3)closeCard();else if(step===2)returnToEnvelope()}
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&step===0&&!e.repeat){e.preventDefault();flipEnvelope()}
 if(e.key==='m')toggleAudio()
})
document.addEventListener('pointerdown',e=>{
 
})
function toggleAudio(){
 enabled=!enabled
 if(enabled)sound();else pauseAll()
}
document.addEventListener('dblclick',e=>{if(!stage.contains(e.target)&&e.clientY>innerHeight*.6)toggleAudio()})


let bridgeDrag=null
document.addEventListener('pointerdown',e=>{
 if(fireworksActive&&bridgeRevealed&&!busy&&!start&&!stage.contains(e.target)&&e.button===0&&!bridgeDrag&&e.clientY<innerHeight*.55){
 clearTimeout(timer);bridgeDrag=[e.pointerId,e.clientX,e.clientY,!bridgeLocked()&&e.clientY>innerHeight*(innerHeight>innerWidth?.26:.185)&&e.clientY<innerHeight*(innerHeight>innerWidth?.384:.48)]
 document.body.setPointerCapture(e.pointerId)
 }
})
document.addEventListener('pointermove',e=>{
 if(!bridgeLocked()&&bridgeDrag?.[0]===e.pointerId&&bridgeDrag[3])orbit((e.clientX-bridgeDrag[1])*Math.max(1,850/innerWidth))
})
function centerBridge(e){
 if(bridgeDrag?.[0]!==e.pointerId)return
 if(fireworksActive&&e.type==='pointerup'&&Math.hypot(e.clientX-bridgeDrag[1],e.clientY-bridgeDrag[2])<7)burst(e.clientX,e.clientY)
 bridgeDrag=null;if(!bridgeLocked())orbit(0);cue()
}
document.addEventListener('pointerup',centerBridge)
document.addEventListener('pointercancel',centerBridge)

new MutationObserver(()=>{if(still)window.dispatchEvent(new Event('cardchange'))}).observe(body,{attributes:true,attributeFilter:['class']})
