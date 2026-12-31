import {terrain} from './terrain'
import {themes,landscape} from './themes'
import * as T from 'three'
import {truss} from './truss'
import {makeLetter} from './paper'
const V=T.Vector3,pi=Math.PI
export function start3D(o){
 const canvas=document.createElement('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const world=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.22,2800)
 let done
 const skyReady=new Promise(resolve=>done=resolve)
 const kind=themes.includes(o.data.theme)?o.data.theme:'howrah',classic=kind==='howrah'
 const wet=classic||['sail','beacon','sunset'].includes(kind),city=kind==='city'
 const texture=classic?new T.TextureLoader().load('midnight.png',done,undefined,done):new T.Texture()
 texture.colorSpace=T.SRGBColorSpace
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{orb:{value:new T.Vector3(kind==='city'?.77:.225,kind==='sail'?.70:.65,classic?0:kind==='sail'?.052:.033)},ratio:{value:1},photo:{value:texture},zoom:{value:1},level:{value:.5}},depthWrite:false,depthTest:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D photo;uniform float level,zoom,ratio;uniform vec3 orb;
 void main(){gl_FragColor=texture2D(photo,vec2(.5+(v.x-.5)/zoom,.328+.672*(v.y-level)/((1.-level)*zoom)));
 if(orb.z>0.){
  vec2 p=vec2(.5+(v.x-.5)/zoom,(v.y-level)/((1.-level)*zoom));
  float r=length((p-orb.xy)*vec2(ratio,1.))/orb.z;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.93,.71),.4*exp(-.07*r*r)+.62*(1.-smoothstep(.9,1.,r)));
 }
 #include <colorspace_fragment>
 }`}))
 sky.frustumCulled=false;sky.renderOrder=-100;world.add(sky)
 const boxes=[],lamps=[],cube=new T.BoxGeometry(),steel=new T.MeshStandardMaterial({metalness:.19,roughness:.74})
 function beam(a,b,width,depth,color){
 const p=new V(...a),q=new V(...b),delta=q.clone().sub(p),obj=new T.Object3D()
 obj.position.copy(p).lerp(q,.5);obj.scale.set(delta.length(),width,depth)
 obj.quaternion.setFromUnitVectors(new V(1,0,0),delta.normalize());obj.updateMatrix()
 boxes.push([obj.matrix,new T.Color(color).multiplyScalar(.7+Math.random()*.4)])
 }
 if(classic){truss(beam,lamps)
 for(let z of [-16,16]){
 for(let y of [.6,1.3,1.8])beam([-380,y,z],[380,y,z],.14,.14,0x847164)
 for(let i=-180;i<180;i++)beam([i*2,0,z],[i*2,1.8,z],.12,.14,0x584b43)
 }
 }
 const bridge=new T.InstancedMesh(cube,steel,boxes.length)
 boxes.forEach(([m,c],i)=>{bridge.setMatrixAt(i,m);bridge.setColorAt(i,c)})
 world.add(bridge,new T.HemisphereLight(0xb8caed,0xffc38a,1.08))
 const moon=new T.DirectionalLight(0xffe0b4,1.55);moon.position.set(-220,58,-110);world.add(moon)
 const wash=new T.PointLight(0xffae64,3600,180,2);wash.position.set(-225,1,-36);world.add(wash)
 const halo=document.createElement('canvas');halo.width=halo.height=128
 let pen=halo.getContext('2d'),gr=pen.createRadialGradient(64,64,0,64,64,64)
 for(let [a,b] of [[0,'#fff'],[.06,'#fffc'],[.18,'#fff4'],[.5,'#fff1'],[1,'#fff0']])gr.addColorStop(a,b)
 pen.fillStyle=gr;pen.fillRect(0,0,128,128)
 const dot=new T.CanvasTexture(halo)
 function sprite(parent,x,y,z,size,color,opacity=1){
 const s=new T.Sprite(new T.SpriteMaterial({map:dot,color,opacity,blending:T.AdditiveBlending,depthWrite:false}))
 s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s
 }
 if(!classic){
  if(kind==='dawn'||kind==='sunset')sky.material.uniforms.orb.value.set(.72,kind==='dawn'?.37:.22,.078)
  if(kind==='camp')sky.material.uniforms.orb.value.z=0
  const backdrop=landscape(kind,world,sprite)
  backdrop.colorSpace=T.SRGBColorSpace;sky.material.uniforms.photo.value=backdrop;done()
 }
 for(let [x,y,z,red] of lamps){
 if(red||Math.round(x/14)%2===0)sprite(world,x,y,z-1,red?4:17,red?0xff3924:0xff953b,.96)
 if(!red)sprite(world,x,y,z-1,3.2,0xffedbe)
 }
 // Four lanes of taxis, cars and buses. Shared geometry keeps the traffic to two draw calls.
 const land=wet?null:terrain(kind,world,sprite)
 const vehicles=[],bodyParts=[],wheels=[],lights=[],matrix=new T.Matrix4()
 const palette=[0xfcb828,0xd4c8af,0x6f777e,0xbd5031,0xf9b121,0x416580]
 for(let lane=0;(classic||city)&&lane<4;lane++){
  const dir=lane<2?1:-1,z=[-10,-4,4,10][lane],count=lane%2?17:21
  for(let i=0;i<count;i++){
   const bus=(i+lane*3)%8===0,length=bus?10:4.8,height=bus?3.65:1.95
   const car={z,dir,speed:[8,11,10,7][lane],start:(i+.22*Math.sin(i*7+lane)+lane*.36)*760/count}
   if(city){car.start*=.40;car.speed*=1.12}
   vehicles.push(car)
   const part=(list,x,y,d,w,h,depth,color)=>list.push({car,x:x*dir,y,z:z+d,w,h,depth,color})
   const color=bus?0x3478a0:palette[(i+lane)%palette.length]
   part(bodyParts,0,1.28,0,length,1.03,2.25,color)
   part(bodyParts,-.14,1.75+(height-1.75)*.5,0,bus?9.8:3,bus?1.65:.65,2.02,0x142634)
   part(bodyParts,-.14,bus?3.5:2.12,0,bus?9.9:3.1,.21,2.12,bus?0xe9c782:color)
   for(const end of [-1,1]){
    if(city){
     part(wheels,end*length*.32,.83,0,.9,2.36,.9,0x0c0c14)
     part(wheels,end*length*.32,.83,0,.46,2.39,.46,0x8a8c98)
    }else part(bodyParts,end*length*.32,.81,0,.79,.68,2.32,0x100f13)
    part(lights,end*length*.5,1.63,-1.13,city?.38:.88,city?.29:.64,city?.2:.55,end>0?0xfff4cc:0xff3514)
   }
   if(bus)for(let j=-4;j<5;j++)part(lights,j,2.61,-1.03,.76,.66,.08,0xffcb74)
  }
 }
 function fleet(parts,material){
  const mesh=new T.InstancedMesh(parts===wheels?new T.CylinderGeometry(.5,.5,1,16):cube,material,parts.length)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parts.forEach((p,i)=>mesh.setColorAt(i,new T.Color(p.color)))
  if(city){mesh.position.set(0,-.37,26);mesh.scale.set(1,1,1.12);land.add(mesh)}
  else world.add(mesh)
  return ()=>{parts.forEach((p,i)=>{
   matrix.makeScale(p.w,p.h,p.depth);if(parts===wheels)matrix.premultiply(wheelAxis);matrix.setPosition(p.car.x+p.x,p.y,p.z);mesh.setMatrixAt(i,matrix)
  });mesh.instanceMatrix.needsUpdate=true}
 }
 const wheelAxis=new T.Matrix4().makeRotationX(Math.PI/2)
 const moveWheels=city?fleet(wheels,new T.MeshStandardMaterial()):null
 const moveBodies=fleet(bodyParts,new T.MeshStandardMaterial({roughness:.56}))
 const moveLights=fleet(lights,new T.MeshBasicMaterial({toneMapped:false}))
 const target=new T.WebGLRenderTarget(800,500,{samples:0})
 // Project a logarithmic grid onto the river. Most vertices stay near the boat.
 const reflectedCamera=new T.PerspectiveCamera()
 const water=new T.Mesh(new T.PlaneGeometry(2,2,164,144),new T.ShaderMaterial({
 uniforms:{daylight:{value:kind==='sail'?1:0},mirror:{value:target.texture},current:{value:0},clock:{value:0},zoom:{value:1},level:{value:.5},resolution:{value:new T.Vector2()}},
 vertexShader:`uniform float clock;varying vec3 wp;
 void main(){
  float d=.42*exp(8.14*uv.y);
  vec3 ray=vec3(position.x*1.12/projectionMatrix[0][0],0.,-1.);
  wp=cameraPosition+ray*mat3(viewMatrix)*d;
  vec2 q=wp.xz-vec2(.54,.08)*clock;
  float h=.077*sin(dot(q,vec2(.71,1.26))-clock*1.14)
         +.046*sin(dot(q,vec2(-1.31,1.89))-clock*1.51)
         +.023*sin(dot(q,vec2(2.43,3.64))+clock*1.9)
         +.009*sin(dot(q,vec2(-3.6,6.07))-clock*2.3);
  wp.y=-29.+h*(1.-smoothstep(9.,65.,d));
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
 fragmentShader:`uniform mat4 projectionMatrix;uniform float clock,level,zoom,current,daylight;uniform vec2 resolution;uniform sampler2D mirror;varying vec3 wp;
 float hash(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y)-.5;}
 void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  float f=clamp((level-uv.y)/level,0.,1.);
  vec2 q=wp.xz-vec2(.54,.08)*clock;
  // Keep distant ripples below the pixel frequency and break up nearby highlights.
  float detail=1.-smoothstep(.025,.35,length(fwidth(q)));
  vec2 p=vec2((uv.x-.5)*resolution.x/(resolution.y*zoom)*87.,log(1.+f*5./zoom)*155.);
  // Carry broad crests and fine ripples together. The distant bank stays calmer.
  float travel=current*mix(.48,4.65,smoothstep(.0,.8,f/zoom));
  p.x-=travel;
  float t=clock;
  float swell=n(p*vec2(.135,.108)+vec2(0.,.25*t));
  p.y+=1.24*swell;
  float chop=n(p*vec2(.68,.84)+vec2(0.,-.32*t));
  float fine=n(p*vec2(1.65,1.93)+vec2(.16,.38)*t+chop);
  float ridge=n(p*vec2(.235,.62)+vec2(0.,.12*t));
  float wave=.84*chop+.42*fine+.38*ridge+.24*swell;
  vec3 N=normalize(cross(dFdx(wp),dFdy(wp)));
  float grazing=1.-clamp(dot(N,normalize(cameraPosition-wp)),0.,1.);
  float fresnel=.035+.83*pow(grazing,3.);
  // Mirror horizon sits at 3% of the texture, leaving room for offscreen sky.
  float dy=level-uv.y;
  // At grazing angles the far bank should resolve into short, shallow ripples.
  float shore=smoothstep(.0,.30,f);
  float width=(.001+.014*sqrt(f))*mix(.32,1.,shore);
  vec2 r=vec2(uv.x+width*(wave+.4*chop),.03+dy+mix(.002,.011+.15*f,shore)*wave+.06*detail*N.z*shore);
  vec2 blur=vec2(.0007,.0006+.016*f);
  vec3 reflection=texture2D(mirror,r).rgb*.4
    +.3*(texture2D(mirror,r-blur).rgb+texture2D(mirror,r+blur).rgb);
  // Follow the projected road, including its perspective across the span.
  vec3 ray=normalize(wp-cameraPosition);
  float road=.03+17.5*projectionMatrix[1][1]*ray.z/(-cameraPosition.z*max(.1,dot(ray.xz,normalize(-cameraPosition.xz))));
  vec2 lamp=vec2(r.x+width*fine,road+.013*wave);
  vec3 lights=texture2D(mirror,lamp).rgb;
  lights=max(lights-vec3(.045),vec3(0.));
  float glint=smoothstep(.10,.59,chop+.68*fine+.18*swell*detail);
  vec3 base=mix(vec3(.0018,.003,.005),vec3(.012,.016,.021),clamp(.37+wave+.5*N.z,0.,1.));
  float foam=smoothstep(.20,.53,ridge+.33*chop+.12*fine)*smoothstep(.04,.42,f);
  base+=vec3(.022,.026,.031)*foam;
  vec3 color=base+reflection*fresnel+lights*glint*mix(.52,1.35,shore)*exp(-3.2*f);
  if(daylight>.5)color=mix(vec3(.009,.22,.29),vec3(.09,.59,.64),clamp(.52+.46*wave,0.,1.))*(1.-.36*f)+reflection*(.13+.4*fresnel)+foam*.18;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`}))
 water.frustumCulled=false;world.add(water)
 const boat=new T.Group();world.add(boat)
 function part(parent,geo,mat,x,y,z){
 const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const wood=new T.MeshStandardMaterial({color:0x663a24,roughness:.85})
 const rope=new T.MeshStandardMaterial({color:0x98704a})
 for(let i=0;i<5;i++)part(boat,cube,wood,0,-i*.21,0).scale.set(21,.202,.45)
 part(boat,cube,new T.MeshStandardMaterial({color:0x984632}),0,.1,0).scale.set(21,.12,.52)
 for(let i=0;i<4;i++)part(boat,new T.TorusGeometry(.36,.052,8,32),rope,1+i*.105,-.1,0).rotation.y=pi/2
 for(let j=0;j<2;j++)for(let i=0;i<25;i++){
 let a=i*2.4,r=.031*Math.sqrt(i)
 part(boat,new T.IcosahedronGeometry(.07),new T.MeshStandardMaterial({color:j?0xcf214f:0xff8a0c}),.42-j*.41+r*Math.cos(a),.21+Math.random()*.07,r*Math.sin(a)).scale.y=1.46
 }
 const explosions=[]
 let leanX=0,leanY=0,previous=0,clock=0
 let W,H,aspect,level,dist,angle=-.115,goal=-.115,last=0
 function burst(x,y,offset=940,fan=0){
 if(!o.fireworksActive()||explosions.length>=18)return
 if(o.still)offset=-540
 const radius=(.86+Math.random()*.58)*(aspect<1?1.5:1)
 const rocketGeo=new T.BufferGeometry(),tail=new Float32Array(36*3)
 rocketGeo.setAttribute('position',new T.BufferAttribute(tail,3))
 const rocket=new T.Points(rocketGeo,new T.PointsMaterial({color:0xffbf72,size:aspect<1?4.6:2.6,map:dot,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 rocket.frustumCulled=false
 
 const group=new T.Group(),geo=new T.BufferGeometry(),count=88,steps=8,buf=new Float32Array(count*steps*6),colors=new Float32Array(buf.length)
 const tint=new T.Color([0xff5439,0xffbf78,0xffdfac,0x78cafb,0xff9960,0xffbf78][Math.floor(Math.random()*6)])
 const stars=Array.from({length:count},()=>new V().randomDirection().multiplyScalar(radius*(36+Math.random()*70)))
 for(let j=0;j<colors.length;j+=3)tint.clone().multiplyScalar(Math.pow(1-Math.floor(j/6)%steps/steps,2)*(1+Math.random())).toArray(colors,j)
 geo.setAttribute('position',new T.BufferAttribute(buf,3));geo.setAttribute('color',new T.BufferAttribute(colors,3))
 const lines=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 lines.frustumCulled=false;group.add(lines,rocket)
 const flash=sprite(group,0,0,0,125,tint,.22)
 let pos=new V(x/W*2-1,1-2*y/H,.5).unproject(camera).sub(camera.position).normalize()
 group.position.copy(camera.position).addScaledVector(pos,(dist+95)/pos.z)
 group.position.y=Math.max(53,group.position.y)
 world.add(group);explosions.push({group,lines,flash,stars,buf,rocket,tail,fan,pan:2*x/W-1,sounded:false,start:(o.still?last||performance.now():performance.now())+offset})
 }
 function animateFire(now){
 for(let i=explosions.length-1;i>=0;i--){
 const shot=explosions[i]
 let {group,lines,flash,stars,buf,rocket,tail,fan,start}=shot,age=(now-start)/1000
 if(age>=0&&!shot.sounded){shot.sounded=true;if(age<.4)o.onFirework?.(shot.pan)}
 if(age>2.15){world.remove(group);rocket.geometry.dispose();rocket.material.dispose();lines.geometry.dispose();lines.material.dispose();flash.material.dispose();explosions.splice(i,1);continue}
 group.visible=age>=-1
 if(!group.visible)continue
 lines.visible=age>=0
 rocket.visible=age<0;rocket.material.opacity=T.MathUtils.smoothstep(age,-1,-.87)*(1-T.MathUtils.smoothstep(age,-.12,0))
 if(age<0){
 for(let k=0;k<36;k++){
 let f=Math.min(1,-age+k*.006)
 tail[k*3]=fan*f+Math.sin(k*21+now*.014)*k*.025
 tail[k*3+1]=-(group.position.y-5)*(.30*f+.70*f*f)
 tail[k*3+2]=k*.07
 }
 rocket.geometry.attributes.position.needsUpdate=true
 }
 flash.position.x=age<0?-fan*age:0
 flash.position.y=age<0?-(group.position.y-5)*(-.30*age+.70*age*age):0
 const ignition=T.MathUtils.smoothstep(age,-.025,.13)
 flash.scale.setScalar(17+138*ignition);flash.material.opacity=(.88-.64*ignition)*Math.exp(-2.5*Math.max(0,age))*T.MathUtils.smoothstep(age,-1,-.88)
 if(age<0)continue
 lines.material.opacity=Math.max(0,1-age*.47)
 let j=0
 for(let v of stars)for(let k=0;k<8;k++)for(let end=0;end<2;end++){
 let t=Math.max(0,age-(k+end)*.042),d=(1-Math.exp(-1.65*t))*.64
 buf[j++]=v.x*d;buf[j++]=v.y*d-11*t*t;buf[j++]=v.z*d
 }
 lines.geometry.attributes.position.needsUpdate=true
 }
 }
 const card=makeLetter(T,o)
 let push=0,currentTime=0
 function pose(){
 const ease=push*push*(3-2*push)
 // Optical zoom about a fixed horizon. Never translate the observer through the waves.
 const zoom=1+(aspect<1?.105:.12)*ease
 if(camera.zoom!==zoom){
  camera.zoom=zoom
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[9]=1-2*level
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 sky.material.uniforms.zoom.value=water.material.uniforms.zoom.value=zoom
 camera.position.set(dist*Math.sin(angle),-26,-dist*Math.cos(angle));camera.lookAt(0,-26,0)
 camera.updateMatrixWorld()
 }
 function resize(){
 W=innerWidth;H=innerHeight;aspect=W/H;level=aspect<1?.752:.58;dist=630
 if(land){
  land.position.y=-26-(aspect<1?11:city?4.6:6)
  if(kind==='sikkim')land.scale.set(aspect<1?.89:.78,aspect<1?.95:.54,aspect<1?1:1.28)
  if(kind==='camp')land.scale.set(.85,aspect<1?1:.9,1)
 }
 sky.material.uniforms.ratio.value=aspect/(1-level)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2.5,Math.sqrt(3200000/(W*H))))
 renderer.setSize(W,H)
 camera.aspect=aspect;camera.fov=360/pi*Math.atan(Math.max(334/aspect,185)/dist)
 camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=1-2*level;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();pose()
 sky.material.uniforms.level.value=water.material.uniforms.level.value=level
 renderer.getDrawingBufferSize(water.material.uniforms.resolution.value)
 target.setSize(Math.min(1300,W),Math.min(900,H))
 card.resize(W,H)
 }
 resize();addEventListener('resize',resize)
 function draw(now){
 const elapsed=previous?Math.max(0,Math.min(1,(now-previous)*.001)):0
 const dt=previous?Math.min(.065,Math.max(0,(now-previous)*.001)):1/60
 previous=now
 if(document.body.classList.contains('intro-playing')){if(!o.still)requestAnimationFrame(draw);return}
 if(!o.still)clock+=dt
 const time=clock
 const damp=1-Math.exp(-dt*5)
 leanX+=(o.tilt.x-leanX)*damp;leanY+=(o.tilt.y-leanY)*damp
 if(!o.still)push=o.state().fold>.98?Math.min(1,push+elapsed/12):Math.max(0,push-elapsed/1.2)
 if(o.bridgeLocked()){angle=goal=-.115}else angle+=(goal-angle)*(1-Math.exp(-dt*8));pose()
 if(!o.sceneVisible()){
  if(explosions.length){for(const {group,rocket,lines,flash} of explosions){world.remove(group);rocket.geometry.dispose();rocket.material.dispose();lines.geometry.dispose();lines.material.dispose();flash.material.dispose()}explosions.length=0}
  last=0;renderer.setRenderTarget(null);renderer.setClearColor(0x000000,1);renderer.autoClear=true;renderer.clear(true,true,true);renderer.autoClear=false
  card.render(renderer,time,leanX,leanY,dt)
  if(!o.still)requestAnimationFrame(draw);return
 }
 const boatDepth=Math.min(2.6,1.28*aspect);const span=2*Math.tan(camera.fov*pi/360)*boatDepth/camera.zoom
 boat.position.copy(camera.position).add(new V(-span*.37*aspect,-span*(level-.065),-boatDepth).applyQuaternion(camera.quaternion))
 
 boat.scale.setScalar(span*aspect*.073)
 boat.rotation.set(0,-angle,.285+Math.sin(time*.81)*.016)
 for(const car of vehicles)car.x=car.dir*((car.start+car.speed*time)%(city?304:760)-(city?152:380))
 land?.userData.tick?.(time)
 moveBodies();moveLights();moveWheels?.()
 if(!o.fireworksActive()){if(explosions.length){for(const {group,rocket,lines,flash} of explosions){world.remove(group);rocket.geometry.dispose();rocket.material.dispose();lines.geometry.dispose();lines.material.dispose();flash.material.dispose()}explosions.length=0}last=0}else if(!last){last=now;burst(.18*W,.129*H,-520);burst(.8*W,.155*H,-790);burst(.47*W,.09*H,-410);if(!o.still){burst(.36*W,.185*H,580,-66);burst(.63*W,.16*H,675,66)}}
 if(o.fireworksActive()&&!o.still&&now-last>1470){
 last=now
 const center=.24+.52*Math.random()
 for(let j=-1;j<=1;j++)burst(W*(center+j*.16),H*(.078+.074*Math.abs(j)+Math.random()*.052),1000+(j+1)*172,j*97)
 }
 animateFire(now)
 if(!o.still)currentTime+=Math.min(elapsed,.25)
 water.material.uniforms.current.value=currentTime
 water.material.uniforms.clock.value=currentTime*.38
 boat.visible=water.visible=false
 renderer.autoClear=true
 if(wet){
 renderer.setRenderTarget(target)
 reflectedCamera.copy(camera);reflectedCamera.position.y=-32
 // Reflect across y = -29. Move the projection horizon down for the water pass.
 reflectedCamera.projectionMatrix.elements[9]=.94
 reflectedCamera.projectionMatrixInverse.copy(reflectedCamera.projectionMatrix).invert()
 sky.material.uniforms.level.value=.03
 renderer.render(world,reflectedCamera)
 sky.material.uniforms.level.value=level
 boat.visible=classic;water.visible=true
 }
 renderer.setRenderTarget(null);renderer.render(world,camera)
 renderer.autoClear=false;renderer.clearDepth()
 card.render(renderer,time,leanX,leanY,dt)
 if(!o.still)requestAnimationFrame(draw)
 }
 document.body.prepend(canvas);canvas.id='webgl';draw(performance.now())
 document.body.classList.add('gpu')
 if(o.still){let redraw=()=>requestAnimationFrame(()=>draw(last));setTimeout(redraw,340);texture.onUpdate=()=>{texture.onUpdate=null;redraw()};for(let ev of ['resize','pointerup','keydown','pointermove','cardchange'])addEventListener(ev,()=>setTimeout(redraw,140));document.fonts.ready.then(redraw)}
 const ready=Promise.all([card.ready]).then(()=>new Promise(resolve=>requestAnimationFrame(()=>{if(o.still)draw(last);resolve()})))
 return {ready,burst:(x,y)=>{
 if(o.still||!o.sceneVisible()||!o.fireworksActive())return
 if(o.state().fold>.98&&Math.abs(x-W*.17)<.01){for(let k=-2;k<=2;k++)burst(W*(.5+k*.17),H*(.066+.026*Math.abs(k)),1020+Math.abs(k)*155,k*114)}
 else burst(x,Math.min(y,H*.23),985,Math.random()*120-60)
 },orbit:d=>{if(!o.bridgeLocked())goal=-.115+Math.min(.32,Math.max(-.32,d*.002))}}
}
