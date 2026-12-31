export function makeLetter(T,o){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.5,120),pi=Math.PI
 const group=parent=>{let g=new T.Group();parent.add(g);return g}
 const root=group(scene),mail=group(root),lid=group(mail),page=group(root),cover=group(page)
 const W=1600,H=1000
 const image=o.data.photo?new Image():null
 const maps=[],creamColor='#fff7e4'
 function surface(parent,points,z,base,paint,elevation=0){
 const c=document.createElement('canvas');const photoFace=parent===cover&&z>0;let ratio=photoFace?(innerWidth<720?1:1.5):innerWidth<720?.6:.85;c.width=W*ratio;c.height=H*ratio
 const p=c.getContext('2d',{willReadFrequently:true}),tex=new T.CanvasTexture(c)
 p.imageSmoothingQuality="high";p.scale(ratio,ratio);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 function redraw(){
 p.fillStyle=base;p.fillRect(0,0,W,H)
 const grad=p.createLinearGradient(0,0,0,H)
 grad.addColorStop(0,'#ffffff0d');grad.addColorStop(1,'#00000016');p.fillStyle=grad;p.fillRect(0,0,W,H)
 paint?.(p)
 if(photoFace){tex.needsUpdate=true;return}
 let im=p.getImageData(0,0,c.width,c.height),pixels=im.data
 for(let j=0;j<pixels.length;j+=4){let n=(Math.random()-.5)*13;for(let i=0;i<3;i++)pixels[j+i]+=n}
 p.putImageData(im,0,0);tex.needsUpdate=true
 }
 if(base===creamColor||base==="#114635")maps.push(redraw);else redraw()
 let shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 let geo=new T.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:false})
 const uv=geo.attributes.uv,pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/8+.5,(pos.getY(i)+elevation)/5+.5)
 const mesh=new T.Mesh(geo,[new T.MeshStandardMaterial({map:tex,roughness:.79}),new T.MeshStandardMaterial({color:base})])
 mesh.position.z=z;parent.add(mesh);return mesh
 }
 function text(p,s,size,y,col='#f8d998',font='Georgia',max=1350){
 p.textAlign='center';p.font=size+'px '+font;p.fillStyle=col;p.fillText(s,W/2,y,max)
 }
 function gild(p,s,size,y){
 const g=p.createLinearGradient(140,0,1460,140);['#bf8541','#fff1b0','#e7b866','#fff5c5','#c88a43'].forEach((c,i)=>g.addColorStop(i/4,c))
 p.shadowColor='#00190d';p.shadowOffsetY=5;p.shadowBlur=4;text(p,s,size,y,g);p.shadowColor='transparent'
 }
 const rect=[[-4,-2.5],[4,-2.5],[4,2.5],[-4,2.5]]
 mail.scale.set(1,.92,.50)
 // One continuous solid paper body joins the address face and folded pocket.
 const core=new T.Mesh(new T.BoxGeometry(8,5,.235),new T.MeshStandardMaterial({color:'#12493c',roughness:.87}));core.position.z=-.015;mail.add(core)
 // Thin back and narrow sealed seams remain when the solid closed core is hidden.
 const lining=new T.MeshStandardMaterial({color:'#12493c',roughness:.87}),shellEdges=[]
 function seam(w,h,d,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),lining);m.position.set(x,y,z);mail.add(m);shellEdges.push(m);return m}
 seam(8,5,.034,0,0,-.116)
 seam(.055,5,.235,-3.972,0,-.015);seam(.055,5,.235,3.972,0,-.015)
 seam(8,.055,.235,0,-2.472,-.015)

 const address=surface(mail,rect,-.14,'#114635',p=>{
 p.lineWidth=3;p.strokeStyle='#caab69';p.strokeRect(46,46,1508,908)
 p.lineWidth=1;p.strokeRect(58,58,1484,884)
 text(p,'✦   2 0 2 7   ✦',58,231)
 text(p,'To',114,421,'#ffedbb','Ani, Georgia')
 text(p,o.who,230,720,'#ffedbb','Ani, Georgia',1270)
 text(p,'✦',54,867)
 })
 address.rotation.y=pi
 for(let d of [-1,1])surface(mail,[[4*d,-2.5],[4*d,2.5],[-.08*d,-.31]],.106,'#1a5045',p=>{
 const g=p.createLinearGradient(0,340,0,650);g.addColorStop(0,'#03170d55');g.addColorStop(1,'#001f1200');p.fillStyle=g;p.fillRect(0,0,W,H)
 })
 surface(mail,[[-4,-2.5],[0,.37],[4,-2.5]],.138,'#12493c',null)
 lid.position.set(0,2.5,.161)
 surface(lid,[[-4,0],[4,0],[.15,-2.76],[0,-2.8],[-.15,-2.76]],0,'#1b5a48',null,2.5)
 surface(lid,[[-4,0],[4,0],[.15,-2.76],[0,-2.8],[-.15,-2.76]],-.025,'#103a30',null,2.5)
 const wax=group(lid);wax.position.set(0,-2.68,.035)
 const outline=new T.Shape()
 for(let i=0;i<=90;i++){
 let t=2*pi*i/90,r=.54+.005*Math.sin(7*t)+.007*Math.cos(5*t)
 outline[i?'lineTo':'moveTo'](r*Math.cos(t),r*Math.sin(t))
 }
 function solid(parent,geo,col,z,metalness=.08){
 let obj=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.24,metalness}));obj.position.z=z;parent.add(obj);return obj
 }
 solid(wax,new T.ExtrudeGeometry(outline,{depth:.08,bevelThickness:.045,bevelSize:.038,bevelSegments:5}),0xa82015,.015)
 solid(wax,new T.TorusGeometry(.439,.037,12,72),0xaf2615,.14)
 const star=new T.Shape()
 const wing=[[-.36,.15],[-.1,.13],[0,.04],[.1,.13],[.36,.15],[.27,.055],[.11,.024],[.22,-.015],[.07,-.06],[.08,-.18],[-.08,-.18],[-.07,-.06],[-.22,-.015],[-.11,.024],[-.27,.055]];wing.forEach(([x,y],i)=>star[i?'lineTo':'moveTo'](x,y));star.closePath()
 solid(wax,new T.ExtrudeGeometry(star,{depth:.025,bevelSize:.014,bevelThickness:.016,bevelSegments:2}),0xffcb65,.158,.34)
 const cream='#fff7e4',ink='#143b33'
 function frame(p){p.strokeStyle='#b88843';p.lineWidth=4;p.strokeRect(39,39,W-78,H-78);p.lineWidth=1.5;p.strokeRect(53,53,W-106,H-106)}
 surface(page,rect,-.055,cream,p=>{
 const s=o.data.message||o.message
 let size=102,lines
 do{
 p.font=size+'px Ani, Georgia';lines=[]
 for(let para of s.split('\n')){
 let line=''
 for(let word of para.split(/\s+/)){
 let next=(line+' '+word).trim()
 if(line&&p.measureText(next).width>1370){lines.push(line);line=word}else line=next
 }
 lines.push(line)
 }
 if(lines.length*size*1.15<625)break
 size-=3
 }while(size>45)
 lines.forEach((s,i)=>text(p,s,size,370+(i-(lines.length-1)/2)*size*1.15,ink,'Ani, Georgia'))
 p.fillStyle='#b88742';p.fillRect(602,697,396,3)
 text(p,'From '+o.host,114,862,ink,'Ani, Georgia')
 const g=p.createLinearGradient(0,0,0,90);g.addColorStop(0,'#694a3136');g.addColorStop(1,'transparent');p.fillStyle=g;p.fillRect(0,0,W,90)
 })
 cover.position.set(0,2.5,.013)
 const flap=[[-4,0],[4,0],[4,-5],[-4,-5]]
 surface(cover,flap,.001,cream,p=>{
 frame(p)
 if(image?.naturalWidth){
 let s=Math.min(1450/image.width,850/image.height)
 p.drawImage(image,800-image.width*s/2,500-image.height*s/2,image.width*s,image.height*s)
 }
 },2.5)
 surface(cover,flap,-.021,cream,p=>{
 p.save();p.translate(0,H);p.scale(1,-1)
 text(p,'✦   2 0 2 7   ✦',59,163,'#a7732b')
 text(p,'HAPPY',235,389,ink,'AniBold, Georgia')
 text(p,'NEW YEAR',235,635,ink,'AniBold, Georgia')
 text(p,'To '+o.who,125,877,ink,'Ani, Georgia')
 p.restore()
 },2.5)
 page.scale.set(.945,.945,1)
 const loaded=new Promise(resolve=>{
 if(!image)return resolve()
 image.onload=image.onerror=()=>resolve()
 image.src=o.data.photo
 })
 const ready=Promise.allSettled([document.fonts.load('100px Ani'),document.fonts.load('100px AniBold'),loaded]).then(()=>{
 maps.forEach(f=>f());window.dispatchEvent(new Event('cardchange'))
 })
 scene.add(new T.HemisphereLight(0xfff6eb,0xb4c8f6,1.43))
 const light=new T.DirectionalLight(0xffeed8,1.92);light.position.set(-4,7,9);scene.add(light)
 const fill=new T.DirectionalLight(0xffe5c3,1.63);fill.position.set(0,3,-8);scene.add(fill)
 // Composite the envelope as one opaque object so hidden layers never show through a fading flap.
 const layer=new T.WebGLRenderTarget(1,1,{samples:2})
 const overlay=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const fade=new T.MeshBasicMaterial({map:layer.texture,transparent:true,depthTest:false,depthWrite:false})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),fade)
 quad.position.z=-1;overlay.add(quad)
 let Wpx,Hpx,rotX=0,rotY=0,handoffLean=0
 function resize(w,h){Wpx=w;Hpx=h;cam.aspect=w/h;cam.updateProjectionMatrix()}
 function render(renderer,time,leanX,leanY,dt){
 let {open,pull,fold,x,y,turn}=o.state()
 let box=o.stage.getBoundingClientRect(),unit=box.width/8
 cam.position.z=Hpx/(2*unit*Math.tan(17*pi/180))
 root.position.y=(Hpx/2-box.top-box.height/2)/unit;root.position.x=(box.left+box.width/2-Wpx/2)/unit
 const smooth=o.still?1:1-Math.exp(-dt*19)
 rotX+=(y-rotX)*smooth;rotY+=(x-rotY)*smooth
 handoffLean+=(Number(document.body.classList.contains('intro-done'))-handoffLean)*(1-Math.exp(-dt*6));const subtle=handoffLean*(1-fold*.58)
 root.rotation.set(rotX*pi/180+leanY*.045*subtle+.085*Math.sin(turn*pi),rotY*pi/180+leanX*.062*subtle+pi*(1-turn),.038*Math.sin(turn*pi))
 lid.rotation.x=-pi*open;lid.position.z=.161-.36*Math.max(0,open-.5)*2
 wax.scale.setScalar(1.39*Math.max(.001,1-open*4))
 const dissolve=T.MathUtils.smoothstep(pull,.52,.964)
 mail.position.y=-6.55*pull-.4*pull*pull
 mail.rotation.z=-.046*pull
 mail.position.z=-.46*dissolve
 mail.visible=dissolve<1
 // Keep the smaller folded card within all four envelope edges until the flap is open.
 core.visible=open<.045&&pull<.015;shellEdges.forEach(m=>m.visible=!core.visible)
 page.visible=open>.18||pull>.008
 const cardScale=.84+.105*T.MathUtils.smoothstep(pull,.43,.89)
 page.scale.set(cardScale,cardScale,.45+.55*T.MathUtils.smoothstep(pull,.43,.89))
 // The card remains behind the front pocket and emerges through the top, not through its face.
 page.position.y=-.055*(1-pull)+Math.sin(pull*pi)*1.62-fold*2.36
 page.position.z=-.028*(1-T.MathUtils.smoothstep(pull,.48,.68))+.20*T.MathUtils.smoothstep(pull,.56,.96)
 cover.rotation.x=-pi*fold
 if(dissolve>0&&dissolve<1){
 const size=renderer.getDrawingBufferSize(new T.Vector2())
 layer.setSize(size.x,size.y)
 page.visible=false
 renderer.setRenderTarget(layer)
 renderer.setClearColor(0,0);renderer.clear()
 renderer.render(scene,cam)
 renderer.setRenderTarget(null)
 fade.opacity=1-dissolve
 renderer.render(overlay,ortho)
 mail.visible=false;page.visible=true
 }
 renderer.render(scene,cam)
 }
 return {resize,render,ready}
}
