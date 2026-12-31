const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const js=require('esbuild').buildSync({entryPoints:['world.js'],bundle:true,write:false,minify:true,globalName:'Midnight',legalComments:'inline'}).outputFiles[0].text
let s=read('index.html').replace('<html lang="en">','<html lang="en"><style>html{background:#000}html:has(body:not(.ready))::after{content:"";position:fixed;z-index:2147483647;left:50%;top:50%;width:36px;height:36px;border:3px solid #ffe5ad38;border-top-color:#ffe5ad;border-radius:50%;pointer-events:none;opacity:0;animation:orbitRing .88s linear infinite,showRing .16s .35s forwards}@keyframes orbitRing{from{transform:translate(-50%,-50%) rotate(0)}to{transform:translate(-50%,-50%) rotate(360deg)}}@keyframes showRing{to{opacity:1}}body:not(.ready){opacity:0;pointer-events:none}body.ready{opacity:1;transition:opacity .38s}</style>')
.replace('scenery.onload=()=>paint()','scenery.onload=()=>{if(!gpu)paint()}')
.replace('let raf,view','let gpu=false;let raf,view')
.replace("()=>{paint();fit()});paint()","()=>{if(!gpu)paint();fit()})")
.replace('</html>',()=>`<style>.gpu #stage>*{opacity:0!important}.gpu header{visibility:hidden}.gpu canvas:not(#webgl){display:none}#webgl{z-index:-1}body.gpu{background:transparent}html{background:#000}</style>
<script>${js.replace(/<\/script/gi,'<\\/script')}</script>
<script>
function reveal(){
 document.body.classList.add('ready')
 window.dispatchEvent(new Event('cardready'))
}
try{
 const api=Midnight.start3D({data,stage,still,who,host,tilt,message:'I hope 2027 brings you more of those evenings when you laugh so hard you forget to check the time.',state:()=>({open:lid3,pull:pull3,fold:fold3,x,y,turn}),active:()=>busy,bridgeLocked,sceneVisible:()=>bridgeRevealed,fireworksActive:()=>fireworksActive,onFirework:pan=>fireworkSfx(pan)})
 gpu=true;burst=api.burst;orbit=api.orbit;api.ready.then(reveal,reveal)
}catch(error){console.warn(error);document.querySelector('#webgl')?.remove();paint();reveal()}
</script></html>`)
fs.writeFileSync('index.html',s.replace('<head>', '<head>').replace('<html lang="en">',()=>'<html lang="en"><!-- '+read('node_modules/three/LICENSE')+' -->'))
