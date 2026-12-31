const fs=require('fs')
let s=fs.readFileSync('index.html','utf8')
for(let f of ['midnight.png','new-year-cover.png','intro.mp4','intro-final.jpg','ani-bold.ttf','ani.ttf','hooghly.png','gentle-healing-intimate.mp3','paper-fabric-page-turn-33.mp3','fireworks-03.mp3']){
 let mime=f.endsWith('mp4')?'video/mp4':f.endsWith('jpg')?'image/jpeg':f.endsWith('ttf')?'font/ttf':f.endsWith('png')?'image/png':'audio/mpeg'
 s=s.replace(f,()=> 'data:'+mime+';base64,'+fs.readFileSync(f).toString('base64'))
}
fs.writeFileSync('New-Year-3D.html',s)
