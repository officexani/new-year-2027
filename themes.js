import * as T from 'three'
export const themes=['city','aurora','beacon','sail','camp','dawn','sikkim','sunset']
export function landscape(kind,world,sprite){
 let seed=723
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const day=kind==='sail',polar=kind==='aurora',city=kind==='city'
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024
 const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,0,690)
 const palette=kind==='dawn'?['#484494','#f49885','#ffdf8a']:kind==='sunset'?['#331355','#ff6653','#ffbb54']:kind==='camp'?['#070e20','#233752','#627281']:kind==='sikkim'?['#14143e','#764771','#ffac71']:day?['#218dcc','#8fd9ed','#ffe4bc']:polar?['#040a20','#10354c','#79ccc5']:city?['#090923','#362455','#ec8878']:['#050e25','#153767','#ee9575']
 palette.forEach((v,i)=>g.addColorStop([0,.68,1][i],v))
 c.fillStyle=g;c.fillRect(0,0,2048,1024)
 if(day||kind==='dawn'||kind==='camp'||kind==='sunset'){
  for(let i=0;i<22;i++){
   const x=rand()*2048,y=rand()*510
   for(let j=0;j<50;j++){
    c.fillStyle=kind==='camp'?'rgba(14,24,42,.095)':'rgba(255,250,231,.065)';c.beginPath()
    c.ellipse(x+rand()*220,y-rand()*27,24+rand()*68,3+rand()*21,0,0,7);c.fill()
   }
  }
 }else{
  for(let i=0;i<1750;i++){
   c.fillStyle='rgba(245,243,255,'+rand()*.86+')';c.fillRect(rand()*2048,rand()*604,rand()*2.2,1.8)
  }
  if(polar)for(let k=0;k<3;k++)for(let i=0;i<2048;i++){
   const y=280+75*k+86*Math.sin(i*.005+k)+35*Math.sin(i*.009)
   const a=c.createLinearGradient(0,y-275,0,y+38)
   a.addColorStop(0,'#aa65ff00');a.addColorStop(.47,'#5caaff20')
   a.addColorStop(.91,'rgba(59,255,185,'+(.16+rand()*.18)+')');a.addColorStop(1,'#48deba00')
   c.fillStyle=a;c.fillRect(i,y-275,1,313)
  }
 }
 const batches=new Map(),temp=new T.Object3D()
 function part(type,x,y,z,w,h,d,col,rot=0){
  if(!batches.has(type))batches.set(type,[])
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,0,rot);temp.updateMatrix()
  batches.get(type).push([temp.matrix.clone(),new T.Color(col)])
 }
 const box=(...args)=>part('box',...args),lit=(...args)=>part('light',...args)
 if(city){
  for(let row=0;row<3;row++)for(let i=-21;i<=21;i++){
   const x=i*37+rand()*9,z=245-row*100+rand()*26,h=28+rand()**2*94+row*4,w=21+rand()*14
   box(x,h/2-29,z,w,h,29,[0x423758,0x282447,0x161930][row])
   if(i%4===0)box(x,h-24,z,w*.65,11,17,0x28233d)
   const accent=[0x64e8ff,0xf79adc,0xffc578][(i+21)%3]
   if(i%3===0)lit(x-w*.46,h/2-29,z-15,1,h,1,accent)
   for(let j=3;j<h-2;j+=5)for(let a=-w*.4;a<w*.43;a+=4)if(rand()<.43)
    lit(x+a,j-29,z-15,2.1,1.55,.3,rand()<.72?0xffc686:accent)
  }
  for(let i=-13;i<14;i++)sprite(world,i*26,-24,6,24,0xff993b)
 }else{
  for(let i=-12;i<13;i++){
   const h=35+rand()*(polar?139:55),x=i*88,z=330+rand()*130
   if(kind==='sunset'||kind==='camp')continue
   part('peak',x,h/2-30,z,155,h,130,day?0x538993:polar?0x344569:0x263853)
   if(polar)part('peak',x,h*.83-29,z,55,h*.35,47,0xe8fbff)
  }
  if(['dawn','camp','sikkim'].includes(kind)){
   const dawn=kind==='dawn'
   for(let layer=0;layer<3;layer++){
    const z=210-layer*250,range=630+z
    const pts=[]
    for(let i=-75;i<=75;i++){
     const h=range*(.078+.068*Math.sin(.18*i+layer*4)+.027*Math.cos(.51*i)+rand()*.021)*(.98-layer*.22)
     pts.push([i*range/75,h-27,z])
    }
    const verts=[]
    for(let i=1;i<pts.length;i++){
     const a=pts[i-1],b=pts[i],u=[a[0],-39,z],v=[b[0],-39,z]
     verts.push(...a,...b,...u,...b,...v,...u)
    }
    const m=new T.BufferGeometry()
    m.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    world.add(new T.Mesh(m,new T.MeshBasicMaterial({side:T.DoubleSide,color:(dawn?[0xc0817a,0x885a71,0x423953]:[0x4c4663,0x302e4b,0x1a2330])[layer]})))
   }
   if(dawn)world.add(new T.HemisphereLight(0xffe6a2,0xb7867a,1.16))
  }else if(polar){
   for(let i=0;i<185;i++){
    const x=rand()*960-480,z=15+rand()*165,h=9+rand()*29
    part('pine',x,h/2-29,z,h*.23,h,h*.23,0x092737)
    part('pine',x,h*.65-29,z,h*.17,h*.74,h*.17,0xc9ecff)
   }
   for(let i=-5;i<=5;i++){
    const x=i*76+rand()*21
    box(x,-20,-4,30,18,18,0x643631)
    for(let j of [-1,1]){
     box(x+j*8,-7,-4,22,2,24,0xd7efff,-j*.53)
     lit(x+j*7,-20,-14,5,6,1,0xffc569)
    }
    sprite(world,x,-20,-16,38,0xff992d)
   }
  }else if(kind==='beacon'){
   for(let i=0;i<65;i++){
    const x=-204+rand()*205
    part('rock',x,-31,rand()*46,17+rand()*17,9+rand()*18,26,0x253348)
   }
   for(let i=0;i<7;i++)part('tower',-112,-9+i*10,-9,12-i*.67,10.1,12-i*.67,i%2?0xb6302d:0xffedda)
   part('tower',-112,57,-9,12,3,12,0x151c38)
   lit(-112,63,-9,12,9,12,0xffe6a2)
   part('pine',-112,73,-9,11,11,11,0x8e2829)
   sprite(world,-112,63,-19,82,0xffca68)
  }
  if(['sail','beacon','sunset'].includes(kind))for(let i=0;i<7;i++){
   const x=i*101-310,z=-60+rand()*155,h=day?35+rand()*42:18+rand()*16
   box(x,-27,z,h*.7,4,9,day?0x985337:0x1d1c32)
   box(x,-26+h/2,z,.9,h,1,0x463e3a)
   for(let j of [-1,1])part('sail',x+j*1.5,-24,z,j*h*.31,h*(j===1?.89:.68),1,day&&i%2&&j===1?0xff7045:day?0xfff3d9:0x8793ae)
   if(!day)sprite(world,x,-22,z-6,12,0xffbc45)
  }
 }
 const triangle=new T.BufferGeometry()
 triangle.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3));triangle.computeVertexNormals()
 const geo={box:new T.BoxGeometry(),light:new T.BoxGeometry(),peak:new T.ConeGeometry(1,1,7),pine:new T.ConeGeometry(1,1,12),tower:new T.CylinderGeometry(.95,1,1,24),rock:new T.DodecahedronGeometry(1),sail:triangle}
 for(const [type,rows] of batches){
  const mat=type==='light'||type==='sail'?new T.MeshBasicMaterial({side:T.DoubleSide}):new T.MeshLambertMaterial()
  const mesh=new T.InstancedMesh(geo[type],mat,rows.length)
  rows.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col)})
  world.add(mesh)
 }
 if(day)world.add(new T.HemisphereLight(0xffffff,0x97cced,1.9))
 return new T.CanvasTexture(canvas)
}
