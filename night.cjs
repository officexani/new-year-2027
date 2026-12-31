const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const parts={
 GESTURES:read('gesture.js').replace('/*MOTION*/',()=>read('motion.js')),
 AUDIO:read('audio.js'),SCENE:read('scene.js'),NIGHT:read('night.css')
}
const result=read('card.html').replace(/\/\*(GESTURES|AUDIO|SCENE|NIGHT)\*\//g,(_,key)=>parts[key])
fs.writeFileSync('index.html',result.replace('/*DEFAULT_COVER*/',()=>JSON.stringify('data:image/png;base64,'+fs.readFileSync('new-year-cover.png').toString('base64'))))
