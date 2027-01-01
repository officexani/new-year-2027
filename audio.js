// Licensed existing music and paper turn; the additional non-musical SFX are synthesized locally.
const music=new Audio(data.song||'gentle-healing-intimate.mp3')
const paper=new Audio('paper-fabric-page-turn-33.mp3'), fireworks=new Audio('fireworks-03.mp3')
const tracks=[music,paper],levels=[.235,.18]
let enabled=true,ctx,master,musicGain,musicMix=1,sfxBus,memoryMusicOnly=false,ambientSources=[],ambientGains=[],boomBuffers=[]
music.loop=true
tracks.forEach((a,i)=>{a.preload='auto';a.volume=levels[i]})
function sfxBuffer(seconds,make){
 const rate=22050,n=Math.floor(seconds*rate),b=ctx.createBuffer(1,n,rate),out=b.getChannelData(0)
 let low=0,mid=0,slow=0
 for(let i=0;i<n;i++){
  const white=Math.random()*2-1
  low+=.021*(white-low);mid+=.18*(white-mid);slow+=.0015*(white-slow)
  out[i]=Math.max(-.95,Math.min(.95,make(i/rate,white,low,mid,slow,i)))
 }
 return b
}
function loopEdges(b){
 const a=b.getChannelData(0),n=a.length,fade=Math.min(1400,n/4)
 for(let i=0;i<fade;i++){const v=i/fade;a[i]*=v;a[n-1-i]*=v}
 return b
}
function ambient(){
 if(!ctx||ambientSources.length)return
 // A shallow, gently lapping river: irregular swell and tiny hiss of water on the bank.
 const river=loopEdges(sfxBuffer(17,(t,w,l,m,s)=>{
  if(data.theme==='camp')return .32*w+.44*(m-l)+.68*l+.12*Math.sin(t*8)*m
  const swell=.50+.27*Math.sin(t*2.15+.45*Math.sin(t*.92))+.18*Math.sin(t*3.27+2)
  const lap=Math.pow(Math.max(0,Math.sin(t*3.7+.85*Math.sin(t*.59))),4)
  return l*(2.0+swell*2.4)+(m-l)*(.16+.7*lap)+w*.035*lap+s*2
 }))
 // Night air, distant city wash and sparse soft insect pulses; no additional music.
 const night=loopEdges(sfxBuffer(23,(t,w,l,m,s,i)=>{
  const wind=.6+.25*Math.sin(t*.54)+.15*Math.sin(t*1.12+1)
  const beat=(t%4.7),pulses=Math.max(0,Math.sin(t*46))**7
  const cricket=(beat>1.3&&beat<2.85)?Math.sin(t*2*Math.PI*3860+.35*Math.sin(t*45))*.026*pulses:0
  const distant=(.52+.48*Math.sin(t*.36+1.5))**2
  return l*1.75*wind+s*4.2*distant+(m-l)*.16*wind+cricket
 }))
 // Distant tyres and engine hum, fading as each vehicle passes.
 const road=sfxBuffer(12,(t,w,l,m)=>{
  const phase=t/12*Math.PI*2
  const pass=Math.pow(.5+.5*Math.cos(phase*3),4)
  const engine=Math.sin(2*Math.PI*87*t+9*Math.sin(phase*3))
  return (.32+pass)*(l*1.5+(m-l)*.35+engine*.095)
 })
 for(const buffer of [river,night,road]){
  const src=ctx.createBufferSource(),g=ctx.createGain()
  src.buffer=buffer;src.loop=true;g.gain.value=0
  src.connect(g).connect(sfxBus||master);src.start();ambientSources.push(src);ambientGains.push(g)
 }
}
function refreshAmbience(){
 if(!ctx)return
 const road=!data.theme||data.theme==='howrah'||data.theme==='city'
 const shore=!data.theme||['howrah','sail','sunset','beacon'].includes(data.theme)
 const mix=fireworksActive?[.065,.032]:[0,0]
 if(!shore)mix[0]=data.theme==='camp'?.048:0
 ambientGains.forEach((g,i)=>g.gain.setTargetAtTime(bridgeRevealed&&enabled&&!memoryMusicOnly?(i===2?(road?.032:0):mix[i]):0,ctx.currentTime,.32))
}
function makeBoom(){
 const delay=.105+Math.random()*.045,freq=64+Math.random()*28,decay=.15+Math.random()*.08
 return sfxBuffer(1.55,(t,w,l,m,s)=>{
  const crack=w*Math.exp(-t*130)*.91
  const body=(l*3.7+(m-l)*.48)*Math.exp(-t/decay)
  const boom=Math.sin(2*Math.PI*(freq*t-18*t*t))*Math.exp(-t*12)*.38
  const d=Math.max(0,t-delay),echo=t>delay?(l*2.7+(m-l)*.4)*Math.exp(-d*5.2)*.27:0
  const trail=w*.075*Math.exp(-t*5)*Math.pow(Math.max(0,Math.sin(t*113)),6)
  return (crack+body+boom+echo+trail)*Math.min(1,t*500)*Math.min(1,(1.55-t)*10)
 })
}
function fireworkSfx(pan=0){
 if(memoryMusicOnly||!bridgeRevealed||!fireworksActive||!enabled||!ctx||ctx.state!=='running'||document.hidden)return false
 if(!boomBuffers.length)for(let i=0;i<3;i++)boomBuffers.push(makeBoom())
 const src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=boomBuffers[Math.floor(Math.random()*boomBuffers.length)]
 src.playbackRate.value=.86+Math.random()*.29;g.gain.value=.135+Math.random()*.04
 src.connect(g)
 if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-.88,Math.min(.88,pan));g.connect(p).connect(sfxBus||master)}
 else g.connect(sfxBus||master)
 src.start();return true
}
function setMusicMix(v){
 musicMix=Math.max(0,Math.min(1,v));if(musicGain&&ctx)musicGain.gain.setTargetAtTime(levels[0]*musicMix,ctx.currentTime,.045);else music.volume=levels[0]*musicMix
}
function sound(mix=1){
 if(!enabled)return
 setMusicMix(mix)
 if(!ctx)try{
  const Audio=window.AudioContext||window.webkitAudioContext
  ctx=new Audio();master=ctx.createGain();sfxBus=ctx.createGain();sfxBus.gain.value=memoryMusicOnly?0:1;sfxBus.connect(master)
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-8;limiter.knee.value=8;limiter.ratio.value=6
  master.connect(limiter).connect(ctx.destination)
  tracks.forEach((a,i)=>{
   const gain=ctx.createGain();gain.gain.value=levels[i]*(i===0?musicMix:1);if(i===0)musicGain=gain
   ctx.createMediaElementSource(a).connect(gain).connect(i===0?master:sfxBus);a.volume=1
  })
 }catch{}
 if(master){master.gain.setTargetAtTime(1,ctx.currentTime,.035);ctx.resume().catch(()=>{});ambient();refreshAmbience()}
 music.play().catch(()=>{})
}
function setMemoryMusicOnly(active){
 memoryMusicOnly=!!active
 if(sfxBus&&ctx){sfxBus.gain.cancelScheduledValues(ctx.currentTime);sfxBus.gain.setValueAtTime(active?0:1,ctx.currentTime)}
 if(active){paper.pause();fireworks.pause()}
 refreshAmbience()
}
function pageTurn(){
 if(memoryMusicOnly||!enabled)return
 sound();paper.currentTime=0;paper.play().catch(()=>{})
}
function pauseAll(reset=false){
 for(const a of tracks){a.pause();if(reset)a.currentTime=0}
 if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.025)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pauseAll()
 else if(enabled&&ctx&&(introFinished||introBGMStarted))sound(introFinished?1:musicMix)
})
