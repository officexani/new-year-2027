const fs=require('fs')
let s=fs.readFileSync('index.html','utf8')

fs.writeFileSync('index.html',s)
fs.writeFileSync('template.js','const template='+JSON.stringify(s)+',font="data:font/ttf;base64,'+fs.readFileSync('ani.ttf').toString('base64')+'"')

fs.appendFileSync('template.js',';const artFiles='+JSON.stringify(Object.fromEntries(['land-howrah.png', 'land-city.png', 'land-aurora.png', 'land-camp.png', 'land-dawn.png', 'land-sikkim.png', 'land-sunset.png', 'land-sail.png', 'land-beacon.png','intro.mp4','intro-final.jpg','ani-bold.ttf','midnight.png','hooghly.png','gentle-healing-intimate.mp3','paper-fabric-page-turn-33.mp3','fireworks-03.mp3'].map(f=>[f,fs.readFileSync(f).toString('base64')]))))

// Keep the online shell small. The offline template above retains the embedded New Year cover.
const cover='data:image/png;base64,'+fs.readFileSync('new-year-cover.png').toString('base64')
fs.writeFileSync('index.html',s.replace(cover,'new-year-cover.png'))
