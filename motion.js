const tilt={x:0,y:0}
let reference=null,tiltStarted=false
function calibrate(){reference=null;tilt.x=tilt.y=0}
function orientation(e){
 if(document.hidden||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
 if(!reference)reference=[e.beta,e.gamma]
 const pitch=(e.beta-reference[0]+540)%360-180,roll=e.gamma-reference[1]
 if(Math.abs(pitch)>58||Math.abs(roll)>65){calibrate();return}
 const rad=(screen.orientation?.angle??window.orientation??0)*Math.PI/180
 const limit=v=>Math.max(-1,Math.min(1,Math.sign(v)*Math.max(0,Math.abs(v)-.7)/21))
 tilt.x=limit(roll*Math.cos(rad)+pitch*Math.sin(rad))
 tilt.y=limit(pitch*Math.cos(rad)-roll*Math.sin(rad))
}
async function enableTilt(){
 if(tiltStarted||still||!window.isSecureContext||!window.DeviceOrientationEvent)return
 tiltStarted=true
 try{
 if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return
 window.addEventListener('deviceorientation',orientation,{passive:true})
 }catch{}
}
if(typeof window.DeviceOrientationEvent?.requestPermission==='function'){
 window.addEventListener('click',enableTilt,{once:true,capture:true})
}else enableTilt()
screen.orientation?.addEventListener?.('change',calibrate)
document.addEventListener('visibilitychange',calibrate)
