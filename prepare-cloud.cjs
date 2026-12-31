const fs=require('node:fs')
fs.mkdirSync('public',{recursive:true})
for(const file of fs.readdirSync('.')){
 if(/^(index|setup|studio|view)\.html$|^(studio-cloud|slides|reply|tags|jszip.min|qr|template)\.js$|^(land-[a-z]+|new-year-cover|hooghly|midnight)\.png$|^ani(-bold)?\.ttf$|^intro(-final\.jpg|\.mp4|-audio\.m4a)$|^(fireworks-03|gentle-healing-intimate|paper-fabric-page-turn-33)\.mp3$|^flowers\.svg$/.test(file))fs.copyFileSync(file,'public/'+file)
}
