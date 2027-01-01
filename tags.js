const glyphs='0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f'.split(' ')
function tagName(d){
 const key=first(d.name).toLowerCase()
 return cards.filter(c=>first(c.name).toLowerCase()===key).length>1?d.name.trim():first(d.name)
}
function tag(d,url){
 let c=document.createElement('canvas');c.width=900;c.height=1035
 let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,900,1035);g.fillStyle='black'
 g.setLineDash([14,12]);g.lineWidth=3;g.strokeRect(2,2,896,1031)
 for(let i=0;i<2;i++){
 g.fillRect(90,30,720,10);g.fillRect(30,90,10,855)
 for(let x of [40,60,80])for(let y of [x,900-x-10]){g.fillRect(y,110-x,10,30);g.fillRect(y<450?y:y-20,110-x,30,10)}
 g.translate(900,1035);g.rotate(Math.PI)
 }
 function label(t,y,s){
 t=t.toUpperCase();s=Math.min(s,Math.floor(720/(6*t.length-1)))
 if(/[^A-Z ]/.test(t)||s<3){g.font='bold 76px monospace';g.textAlign='center';g.fillText(t,450,y+70,720);return}
 let x=Math.round(450-(6*t.length-1)*s/2)
 for(let a of t){
 let h=glyphs[a.charCodeAt(0)-65]
 if(h)for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(parseInt(h.slice(2*j,2*j+2),16)&(16>>k))g.fillRect(x+k*s,y+j*s,s,s)
 x+=6*s
 }
 }
 label('HAPPY NEW YEAR',95,8);label(tagName(d),194,15)
 let q=QR.create(url,{errorCorrectionLevel:'M'}).modules,size=q.size,u=Math.floor(540/(size+8)),offset=Math.round(size*u/2)
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(q.get(i,j))g.fillRect(450-offset+j*u,580-offset+i*u,u,u)
 label('SCAN IT',873,10)
 for(let x of [140,760])for(let [j,row] of ['0110110','1111111','1111111','0111110','0011100','0001000'].entries())for(let k=0;k<7;k++)if(row[k]==='1')g.fillRect(x-35+k*10,878+j*10,10,10)
 $('#sheet').append(c)
}
async function make(){
 if(!valid()||!window.cloudCards?.authorized)return
 const button=$('#tags')
 button.disabled=true;document.querySelector("nav").inert=true
 clearTags()
 try{
 for(const [i,d] of cards.entries()){
 statusEl.textContent='Creating '+(i+1)+' of '+cards.length+' Â· '+first(d.name)
 const url=await window.cloudCards.publish(d,sender(d))
 d.liveUrl=url;saveDraft()
 $('#list').children[i].querySelector('.linkbox').textContent=url
 $('#list').children[i].querySelector('.resync').hidden=false
 tag(d,url)
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener'
 a.textContent=tagName(d)+' â†—';$('#links').append(a)
 }
 $('#pdfAgain').hidden=$('#downloadTags').hidden=$('#print').hidden=false;exportPDF()
 statusEl.textContent=cards.length+' cards ready. Open a name to check its greeting.'
 }catch(e){statusEl.textContent+=' Â· '+e.message+' Earlier links remain active.'}
 finally{button.disabled=false;document.querySelector('nav').inert=false}
}
$('#tags').onclick=make
$('#downloadTags').onclick=async()=>{
 const archive=new JSZip()
 Array.from($('#sheet').children).forEach((canvas,i)=>{
 const n=tagName(cards[i]).replace(/[^a-z0-9_-]/gi,'_')
 archive.file((i+1)+'-'+n+'.png',canvas.toDataURL().split(',')[1],{base64:true})
 })
 archive.file('links.txt',Array.from($('#links a'),a=>a.href).join('\n'))
 download(await archive.generateAsync({type:'blob'}),'New-Year-QR-tags.zip')
}
$('#print').onclick=()=>{window.print()}
function plan(count){
 const mode=$('#layout').value
 const pages=mode==='pages'?14:Math.ceil(count/(mode==='a4'?12:14))
 const sizes=Array.from({length:pages},(_,i)=>mode==='pages'?Math.floor(count/pages)+(i<count%pages?1:0):Math.min(mode==='a4'?12:14,count-i*(mode==='a4'?12:14)))
 return sizes
}
window.updatePdfInfo=()=>{
 const count=cards.filter(d=>d.name.trim()).length
 const sizes=plan(count)
 $('#pdfInfo').textContent=count+' guests Â· '+sizes.length+' pages in one PDF.'+(sizes.includes(0)?' Unused pages will be blank. Choose 12 per sheet to save paper.':'')
}
$('#layout').onchange=updatePdfInfo
updatePdfInfo()
function exportPDF(){
 const canvases=Array.from($('#sheet').children)
 if(!canvases.length||canvases.length!==cards.length)return
 const chunks=[],offsets=[0],pages=[]
 let bytes=0,index=0
 function put(part){chunks.push(part);bytes+=part.length}
 function obj(id,value,stream){
  offsets[id]=bytes;put(id+' 0 obj\n<< '+value)
  if(stream){put(' /Length '+stream.length+' >>\nstream\n');put(stream);put('\nendstream')}
  else put(' >>')
  put('\nendobj\n')
 }
 put('%PDF-1.4\n')
 obj(1,'/Type /Catalog /Pages 2 0 R')
 let next=3
 const sizes=plan(canvases.length)
 const capacity=Math.max(...sizes)
 const columns=capacity===1?1:capacity<=6?2:capacity<=12?3:Math.ceil(Math.sqrt(capacity*.82))
 const rows=Math.ceil(capacity/columns)
 const width=Math.min(330,(551-6*(columns-1))/columns,(798-6*(rows-1))/rows/1.15),height=width*1.15
 for(const size of sizes){
  let content='',images=''
  for(let i=0;i<size;i++){
   const canvas=canvases[index++],w=canvas.width,h=canvas.height
   const rgba=canvas.getContext('2d').getImageData(0,0,w,h).data
   const stride=Math.ceil(w/8),bits=new Uint8Array(stride*h)
   for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4)if(rgba[k]>127)bits[y*stride+(x>>3)]|=128>>(x%8)
   images+='/T'+i+' '+next+' 0 R '
   obj(next++,'/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceGray /BitsPerComponent 1 /Interpolate false',bits)
   const x=(595.28-columns*(width+6)+6)/2+i%columns*(width+6)
   const y=(841.89+rows*(height+6)-6)/2-height-Math.floor(i/columns)*(height+6)
   content+='q '+[width,0,0,height,x,y].map(n=>n.toFixed(3)).join(' ')+' cm /T'+i+' Do Q\n'
  }
  const commands=next++
  obj(commands,'',content||'\n')
  pages.push(next+' 0 R')
  obj(next++,'/Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << '+images+'>> >> /Contents '+commands+' 0 R')
 }
 obj(2,'/Type /Pages /Count '+pages.length+' /Kids ['+pages.join(' ')+']')
 const start=bytes
 put('xref\n0 '+next+'\n0000000000 65535 f \n')
 for(const offset of offsets.slice(1))put(String(offset).padStart(10,'0')+' 00000 n \n')
 put('trailer\n<< /Size '+next+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
 download(new Blob(chunks,{type:'application/pdf'}),'New-Year-QR-tags.pdf')
}
$('#pdfAgain').onclick=exportPDF
