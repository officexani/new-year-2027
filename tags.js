const glyphs='0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f'.split(' ')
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
 label('HAPPY NEW YEAR',95,8);label(first(d.name),194,15)
 let q=QR.create(url,{errorCorrectionLevel:'M'}).modules,size=q.size,u=Math.floor(540/(size+8)),offset=Math.round(size*u/2)
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(q.get(i,j))g.fillRect(450-offset+j*u,580-offset+i*u,u,u)
 label('SCAN IT',873,10)
 for(let x of [140,760])for(let [j,row] of ['0110110','1111111','1111111','0111110','0011100','0001000'].entries())for(let k=0;k<7;k++)if(row[k]==='1')g.fillRect(x-35+k*10,878+j*10,10,10)
 $('#sheet').append(c)
}
function make(){
 if(!valid())return false
 let u
 try{u=new URL($('#base').value);if(u.protocol!=='https:'||u.search||u.hash||u.username||u.password)throw Error()}catch{alert('Enter the published HTTPS folder address first.');return false}
 $('#sheet').replaceChildren()
 $('#links').replaceChildren()
 let media=0
 for(let d of cards){
  const root=u.href.replace(/\/?$/,'/')
  const params=new URLSearchParams({to:first(d.name),from:sender(d)})
  if(d.message!==standard)params.set('note',d.message)
  const hosted=!!(d.photo||d.song||d.photoUrl||d.songUrl)&&!d.liveUrl
  if(hosted)media++
  const url=d.liveUrl||(hosted?root+d.id+'/':root+'#'+params)
  tag(d,url)
  const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener'
  a.textContent=first(d.name)+(hosted?' · publish media first':'')+' ↗'
  $('#links').append(a)
 }
 statusEl.textContent=cards.length+' QR tags created.'+(media?' Publish the website ZIP before using the '+media+' media tag(s).':'')
 if(media)$('#mediaHelp').open=true
 return true
}
$('#tags').onclick=()=>{if(make())statusEl.scrollIntoView({block:'start'})}
$('#downloadTags').onclick=async()=>{
 if(!make())return
 const archive=new JSZip()
 Array.from($('#sheet').children).forEach((canvas,i)=>{
 const n=first(cards[i].name).replace(/[^a-z0-9_-]/gi,'_')
 archive.file((i+1)+'-'+n+'.png',canvas.toDataURL().split(',')[1],{base64:true})
 })
 archive.file('links.txt',Array.from($('#links a'),a=>a.href).join('\n'))
 download(await archive.generateAsync({type:'blob'}),'New-Year-QR-tags.zip')
}
$('#print').onclick=()=>{if(make())window.print()}
