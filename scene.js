let raf,view=0,burst=()=>{},orbit=()=>{}
const scenery=new Image()
scenery.onload=()=>paint()
const landFallback={'city': 'land-city.png', 'aurora': 'land-aurora.png', 'camp': 'land-camp.png', 'dawn': 'land-dawn.png', 'sikkim': 'land-sikkim.png', 'sunset': 'land-sunset.png', 'sail': 'land-sail.png', 'beacon': 'land-beacon.png'}
function loadFallback(){if(!scenery.src)scenery.src=Object.hasOwn(landFallback,data.theme)?landFallback[data.theme]:'hooghly.png'}
function paint(){
 loadFallback()
 cancelAnimationFrame(raf)
 const c=$('canvas'),g=c.getContext('2d'),w=innerWidth,h=innerHeight,D=Math.min(2.5,Math.max(1.5,devicePixelRatio)),narrow=h>w
 const river=h*(narrow?.365:.465),scale=Math.min(w/690,h/385),deck=river-29*scale
 c.width=w*D;c.height=h*D;c.style.width=w+'px';c.style.height=h+'px'
 g.scale(D,D)
 function surface(){let a=document.createElement('canvas');a.width=c.width;a.height=c.height;let ctx=a.getContext('2d');ctx.scale(D,D);return ctx}
 const base=surface(),b=surface(),bg=b.canvas
 let seed=7027,r=()=> (seed=seed*16807%2147483647)/2147483647
 function glow(ctx,x,y,R,col){
 let a=ctx.createRadialGradient(x,y,0,x,y,R);a.addColorStop(0,col);a.addColorStop(1,'transparent');ctx.fillStyle=a;ctx.fillRect(x-R,y-R,R*2,R*2)
 }
 base.fillStyle='#10141b';base.fillRect(0,0,w,h)
 if(scenery.naturalWidth){
 const W=scenery.width,H=scenery.height,L=H*.644,crop=Math.min(W,L*w/river)
 base.drawImage(scenery,(W-crop)/2,0,crop,L,0,0,w,river+1)
 base.drawImage(scenery,(W-crop)/2,L,crop,H-L,0,river,w,h-river)
 }
 // Camera looks at the middle of the river span. World units are metres.
 const beams=[],lamps=[]
 function beam(a,b,width,depth,color,edge){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1
 const nx=-dy*width/(2*len),ny=dx*width/(2*len)
 const corners=[]
 for(let p of [a,b])for(let k of [-1,1])for(let z of [-1,1])
 corners.push([p[0]+k*nx,p[1]+k*ny,p[2]+depth*z/2])
 beams.push({corners,color,edge})
 }
 const pitch=231/16.5,top=[25,25,25,25,25,25,25,26,28,30,33,37,42,48,55,63,72,72,63,54,45,36,27,18,9,0]
 const high=i=>top[Math.min(Math.abs(i),25)]
 const under=i=>Math.max(0,Math.min(9,25-Math.abs(i)))
 for(let side of [-1,1]){
 const X=231*side
 beam([X,-35,0],[X,-1,0],25,51,'#161413','#29231c')
 beam([X,-8,0],[X,-1,0],32,55,'#241e15','#634a2a')
 beam([X,-31,0],[X,-25,0],34,56,'#100f10','#191715')
 }
 beam([-420,-1,0],[420,-1,0],3,31,'#18130f','#61422b')
 for(let z of [15,-15]){
 let steel=z>0?'#23201c':'#0e0e0f',rim=z>0?'#494236':'#393329'
 function girder(a,d,t){beam(a,d,t,t,steel,rim)}
 for(let i=-27;i<27;i++){
 const x=i*pitch,X=x+pitch,A=[x,high(i),z],B=[X,high(i+1),z],U=[x,under(i),z],V=[X,under(i+1),z]
 if(Math.abs(i+.5)<25){
 if(z>0){
 girder(A,[X,B[1],-z],.68);girder(B,[x,A[1],-z],.68);girder(A,[x,A[1],-z],1.25)
 girder(U,[x,U[1],-z],.66)
 }
 girder(A,B,1.65);girder(U,V,1.48);girder(A,U,1.04)
 girder(U,[x,0,z],.77)
 let mid=[(x+X)/2,(A[1]+B[1]+U[1]+V[1])/4,z]
 if(Math.abs(i+.5)>6){
 for(let p of [A,B,U,V])girder(p,mid,1.32)
 if(A[1]>36){
 girder([x,(A[1]+U[1])/2,z],mid,.65);girder([X,(B[1]+V[1])/2,z],mid,.65)
 }
 }else{girder(A,V,1.32);girder(B,U,.66)}
 if(Math.abs(i+.5)===16.5){
 for(let q of [x,X])girder([q,0,z],[q,72,z],2.9)
 for(let j=0;j<4;j++){
 girder([x,j*18,z],[X,j*18+18,z],1.3)
 girder([X,j*18,z],[x,j*18+18,z],1.3)
 }
 lamps.push([x,73,z,1])
 }
 }
 if(z<0){
 beam([x,1,z],[X,1,z],.64,.5,'#775120','#ffe7ad')
 for(let k=0;k<2;k++){
 let q=x+k*pitch/2
 beam([q,0,z],[q,7,z],.25,.25,'#9e763e','#fff0b2')
 lamps.push([q,6.8,z,0])
 }
 }
 }
 }
 function drawBridge(angle){
 b.drawImage(base.canvas,0,0,w,h)
 const cos=Math.cos(angle),sin=Math.sin(angle)
 function project([x,y,z]){
 const depth=cos*z+sin*x,p=635/(635+depth)
 return [w/2+(x*cos-z*sin)*p*scale,river-((y+26)*p+3)*scale,depth]
 }
 b.save();b.beginPath();b.rect(0,0,w,river);b.clip()
 const mesh=beams.map(m=>{let v=m.corners.map(project);return {...m,v,dist:v[0][2]+v[7][2]}})
 mesh.sort((a,b)=>b.dist-a.dist)
 b.lineJoin='round'
 for(let {v,color,edge} of mesh){
 function face(ids,col){
 b.beginPath()
 for(let id of ids)b.lineTo(v[id][0],v[id][1])
 b.closePath();b.fillStyle=b.strokeStyle=col;b.lineWidth=.28;b.fill();b.stroke()
 }
 face([1,3,7,5],color);face([1,5,4,0],edge);face([3,7,6,2],edge)
 face([4,5,7,6],color);face([0,1,3,2],color);face([0,2,6,4],color)
 }
 b.globalCompositeOperation='lighter'
 for(let p of lamps){
 const [x,y]=project(p),red=p[3]
 glow(b,x,y,scale*(red?2.6:8),red?'#ee3016aa':'#ffb75055')
 glow(b,x,y,scale*2.3,red?'#ff2f16':'#ffdc86')
 b.fillStyle=red?'#ff5244':'#ffffcc';b.fillRect(x-scale*.62,y-.4,scale*1.24,1)
 }
 b.restore()
 }
 drawBridge(view)
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches
 let goal=view
 orbit=dx=>{if(!still&&!bridgeLocked())goal=Math.max(-.32,Math.min(.32,dx*.0016))}
 const ripples=Array.from({length:145},()=>r()*7)
 function water(time){
 const band=Math.min(h-river,scale*128),step=Math.max(1,band/120)
 for(let i=0;i<band;i+=step){
 let k=i/band,j=Math.floor(i/step),f=ripples[j],offset=(Math.sin(time*.0018+f)+Math.cos(f*9+time*.001))*(1+14*k)
 g.globalAlpha=.58*(1-k)**2
 g.drawImage(bg,0,(river-i*.85-step)*D,c.width,step*D,offset,river+i,w,step+.2)
 }
 g.globalAlpha=1
 }
 let shots=[],last=-1,side=1
 function launch(time,x,y){
 if(!fireworksActive)return
 let color=['#ffc77d','#ff957e','#ffeec9','#ffecca'][Math.floor(r()*4)]
 if(shots.length>10)shots.shift();shots.push({time,x,y,color,sounded:false,R:Math.min(w*.13,river*.235)*(r()*.45+.7),sparks:Array.from({length:90},(_,i)=>[i*2.4,.35+r()*.72,r()])})
 }
 burst=(x,y)=>{if(!still&&fireworksActive)launch(performance.now()-680,x,Math.min(y,deck*.72))}
 let now=performance.now()
 launch(now-982,w*.16,deck*(narrow?.26:.28));launch(now-810,w*.84,deck*(narrow?.28:.33))
 function frame(time){
 if(!bridgeRevealed){g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,w,h);shots=[];last=-1;if(!still)raf=requestAnimationFrame(frame);return}
 if(bridgeLocked()){if(goal!==0||view!==0){goal=view=0;drawBridge(view)}}else if(Math.abs(goal-view)>.001){view+=.24*(goal-view);drawBridge(view)}
 if(Object.hasOwn(landFallback,data.theme)){
  if(scenery.naturalWidth){
   const ratio=Math.max(w/scenery.width,h/scenery.height)
   g.drawImage(scenery,(w-scenery.width*ratio)/2,0,scenery.width*ratio,scenery.height*ratio)
  }
 }else{g.drawImage(bg,0,0,w,h);water(time)}
 if(!fireworksActive){shots=[];last=-1;if(!still)raf=requestAnimationFrame(frame);return}
 if(last<0){last=time;launch(time-780,w*.17,deck*.26);launch(time-650,w*.82,deck*.32)}
 if(time-last>1050){last=time;side*=-1;launch(time,w*(.5+side*(.26+r()*.12)),deck*(.22+r()*.27))}
 g.globalCompositeOperation='lighter'
 shots=shots.filter(o=>time-o.time<2600)
 for(const shot of shots){
 let {time:t,x,y,R,color,sparks}=shot,age=(time-t-780)/1000
 if(age>=0&&!shot.sounded){shot.sounded=true;if(age<.4)fireworkSfx(2*x/w-1)}
 g.strokeStyle=color;g.fillStyle=color
 if(age<0){
 let Y=y+(deck-y)*(-age/.78)**1.55
 for(let i=0;i<24;i++){g.globalAlpha=(1-i/24)**2;g.fillRect(x+Math.sin(i*7+time)*1.2,Y+i*1.5,1.5,2)}
 g.globalAlpha=1;glow(g,x,Y,10,'#ffb355');continue
 }
 g.globalAlpha=Math.max(0,.37-age*.35);glow(g,x,y,R,color)
 for(let [a,v,k] of sparks){
 g.globalAlpha=Math.max(0,Math.min(1,1.4-age*(.85+k*.65)))*(.72+.28*Math.sin(k*50+age*22))
 g.lineWidth=.6+k*.65;g.beginPath()
 for(let j of [Math.max(0,age-.095),age]){
 let distance=R*v*(1-Math.exp(-3*j))
 g.lineTo(x+Math.cos(a)*distance,y+Math.sin(a)*distance+R*.31*j*j)
 }
 g.stroke()
 }
 g.globalAlpha=1
 }
 g.globalCompositeOperation='source-over'
 if(!still)raf=requestAnimationFrame(frame)
 }
 frame(now)
}



