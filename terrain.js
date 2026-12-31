import * as T from 'three'

// Distances in metres from the viewpoint. Local +Z runs away from the viewer.
export function terrain(kind,world,sprite){
 const root=new T.Group(),city=kind==='city',snow=kind==='aurora',camp=kind==='camp',temple=kind==='sikkim',sun=kind==='dawn'
 root.rotation.y=.115
 root.position.set(-630*Math.sin(.115),-35,-630*Math.cos(.115))
 world.add(root)
 let seed=899
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const entries={},o=new T.Object3D()
 function put(type,x,y,z,w,h,d,c,rz=0,ry=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz);o.updateMatrix()
  ;(entries[type]??=[]).push([o.matrix.clone(),new T.Color(c)])
 }
 const box=(...args)=>put('box',...args),glow=(...args)=>put('glow',...args)
 const floor=new T.Mesh(new T.PlaneGeometry(1600,900),new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(city?0x252338:snow?0x91aed1:sun?0x87764e:temple?0x63515a:0x263b32)}},
  vertexShader:'varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform vec3 tint;
  float hash(vec2 i){return fract(sin(dot(i,vec2(21.76,38.18)))*1727.21);}
  float n(vec2 v){vec2 i=floor(v),f=smoothstep(0.,1.,fract(v));return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  void main(){float a=.5*n(p*.22)+.26*n(p*1.6)+.15*n(p*4.)+.09*n(p*12.);
  gl_FragColor=vec4(tint*(.25+a*1.1),1.);
  #include <colorspace_fragment>
  }`
 }))
 floor.rotation.x=-Math.PI/2;floor.position.z=449;root.add(floor)
 function pine(x,z,h){
  box(x,h*.18,z,h*.055,h*.36,h*.055,0x39232b)
  for(let j=0;j<3;j++){
   const w=h*(.22-j*.045),y=h*(.37+j*.19)
   put('cone',x,y,z,w,h*.53,w,camp?0x0b2624:0x153336)
   if(snow)put('cone',x,y+.054*h,z,w*.88,h*.46,w*.88,0xc5e4ef)
  }
 }
 if(city){
  for(const z of [12,19,26,33,40])for(let x=-65;x<=65;x+=7)
   box(x,.014,z,3.4,.02,.12,0xe1dac5)
  for(const z of [25.75,26.25])box(0,.03,z,155,.03,.12,0xffb04f)
  for(const z of [10,42]){
   box(0,.12,z,155,.23,2.3,0x675567)
   for(let x=-53;x<60;x+=15){
    box(x,3,z,.13,6,.13,0x35344a)
    glow(x,6,z,.9,.14,.43,0xffd292)
    sprite(root,x,6,z-.1,4.7,0xffaf62,.9)
    for(let j=0;j<5;j++)box(x-6+j*2,.39,z,1.95,.34,.33,j%2?0xdddbd1:0x233956)
   }
  }
  for(let j=0;j<18;j++){
   const x=(j-8.5)*8
   box(x,4,60,7.8,8,9,0x17172c)
   glow(x,5,55.4,7.3,.22,.2,[0x26cada,0xfe656b,0xffbb77][j%3])
   for(let i=-1;i<2;i++)glow(x+i*2.3,2.3,55.4,1.9,3.6,.2,j%2?0x786178:0x97674f)
  }
 }else{
  for(let i=0;i<210;i++){
   const z=16+random()*230,x=(random()-.5)*z*2.4
   if(Math.abs(x/z)>(camp?.46:.32)||z>110)pine(x,z,(sun?.59:1)*(3+random()*Math.min(24,z*.28)))
  }
  for(let i=0;i<760;i++){
   const z=7+random()*78,x=(random()-.5)*z*1.8,r=.04+random()**3*.42
   if(temple&&Math.abs(x)<4)continue
   put('stone',x,.04,z,r,r*.65,r*.9,snow?0xcbe7ff:sun?0x776238:0x394344)
   if(!snow&&!temple)put('cone',x,.15,z,.12,.36+random()*.48,.12,sun?0xdab55c:0x24452c,random()*.6)
  }
 }
 if(temple){
  for(let j=0;j<45;j++)box(0,j*.04,9+j*1.14,6+.08*j,.2,1.13,0x9d8382)
  for(const side of [-1,1])for(let i=0;i<8;i++){
   const z=16+6*i,x=side*(4+i*.26)
   box(x,1.4+i*.2,z,.28,3,.28,0x8c2d1b)
   glow(x,3+i*.2,z,.8,.91,.8,0xffce71)
   sprite(root,x,3+i*.2,z-.5,4,0xffa538)
   box(x,3.6+i*.2,z,1.1,.18,1.1,0x543032)
  }
  for(const side of [-1,0,1]){
   const x=side*23,z=side?79:71
   for(let j=0;j<(side?2:3);j++){
    const y=2+j*9,w=(side?19:26)-j*4
    box(x,y+4,z,w,8,16,j===0?0xe9d2ac:0xab291a)
    for(let k=-2;k<=2;k++){
     box(x+k*w*.18,y+4,z-8.1,2.8,5,.3,0x492329)
     glow(x+k*w*.18,y+4,z-8.3,1.7,3,.2,0xffba52)
     box(x+k*w*.18,y+4,z-8.5,.2,3,.1,0x45111b)
    }
    for(let k=0;k<4;k++)box(x,y+8+k*.53,z,w+5-k*2,.6,20-k*1.6,k?0x752219:0xd59a39)
    glow(x,y+8,z-10.1,w+5,.19,.2,0xffc552)
    for(let sign of [-1,1])box(x+sign*(w*.5+2),y+8.8,z,3,.48,20,0xffaf32,sign*.44)
   }
   put('cone',x,side?22:31,z,1.4,5,1.4,0xffba39)
  }
  box(0,5,62.1,7.6,7.8,1,0x652617)
  for(const sign of [-1,1]){
   box(sign*1.53,5,61.5,2.96,7,.26,0xa63721)
   glow(sign*.56,5,61.3,.48,.5,.2,0xffc35b)
  }
  glow(0,9,61.3,8.5,.4,.4,0xffb031)
  for(let j=-22;j<=22;j++){
   const y=15+.017*j*j
   box(j*1.11,y,48,1.2,.065,.07,0x402122,j*.03)
   put('glow',j*1.11,y-.64,48,.84,1.23,.09,[0x225ac4,0xfff3cf,0xc92121,0x118457,0xffb919][(j+25)%5],j*.03)
  }
 }
 if(camp){
  for(const [x,z,h] of [[-11,34,7],[13,48,6],[0,63,5]]){
   for(const sign of [-1,1]){
    put('canvas',x+sign*.46*h,h*.52,z,h*1.47,.16,h*1.5,0xffffff,-sign*.84)
    box(x+sign*.46*h,h*.52,z-h*.76,h*1.47,.12,.1,0xffcf76,-sign*.84)
   }
   for(let j=0;j<48;j++)glow(x,(j+.5)*h/48,z-h*.74,1.79*h*(1-j/48),h/47,.05,0xf29639)
   sprite(root,x,h*.41,z-h*.8,h*2.3,0xffa331,.84)
   box(x,h*.34,z-h*.77,.12,h*.67,.15,0x612c1b)
  }
  for(let i=0;i<28;i++){
   const x=i*1.18-16,y=8+x*x*.022
   box(x,y,29,1.3,.05,.06,0x2d211d,x*.044)
   glow(x,y-.16,29,.18,.28,.18,0xffda86);sprite(root,x,y-.2,29,2,0xffa640)
  }
 }
 let fabric
 if(camp){
  const tile=document.createElement('canvas');tile.width=tile.height=256
  const ctx=tile.getContext('2d');ctx.fillStyle='#707047';ctx.fillRect(0,0,256,256)
  for(let i=0;i<62;i++){
   const x=random()*256,y=random()*256
   ctx.fillStyle=['#393d29','#a48a55','#525e3b','#888454'][i%4]
   for(let j=0;j<6;j++){
    ctx.beginPath();ctx.ellipse(x+random()*27,y+random()*26,11+random()*16,6+random()*9,random()*2,0,7);ctx.fill()
   }
  }
  const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace
  fabric=new T.MeshLambertMaterial({map})
 }
 const geo={canvas:new T.BoxGeometry(),box:new T.BoxGeometry(),glow:new T.BoxGeometry(),stone:new T.DodecahedronGeometry(),cone:new T.ConeGeometry(1,1,8)}
 for(const [key,rows] of Object.entries(entries)){
  const mesh=new T.InstancedMesh(geo[key],key==='canvas'?fabric:key==='glow'?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),rows.length)
  rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});root.add(mesh)
 }
 if(camp){
  const drops=[]
  for(let i=0;i<2300;i++){
   const x=random()*96-48,y=random()*38,z=5+random()*69
   drops.push(x,y,z,x+.11,y-.65,z)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
  const mat=new T.ShaderMaterial({uniforms:{time:{value:0}},transparent:true,depthWrite:false,
   vertexShader:'uniform float time;void main(){vec3 p=position;float tip=mod(float(gl_VertexID),2.);p.y=mod(p.y+.65*tip-time*16.,38.)-.65*tip;p.x-=p.y*.17;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:'void main(){gl_FragColor=vec4(.71,.82,.94,.24);}'})
  root.add(new T.LineSegments(geo,mat))
  root.userData.tick=t=>mat.uniforms.time.value=t
 }
 return root
}
