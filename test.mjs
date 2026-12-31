import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {Room,validSlides} from './worker.mjs'
const db=new DatabaseSync(':memory:')
const storage={transactionSync:f=>f(),sql:{exec(q,...args){const rows=db.prepare(q).all(...args);return {toArray:()=>rows}}}}
const room=new Room({storage})
const send=async d=>room.fetch(new Request('https://room/write',{method:'POST',body:JSON.stringify({owner:'a',...d})}))
const project={cards:[{name:'Ana',photo:'a'.repeat(810000)}]}
assert.equal((await send({action:'save',project,revision:0})).status,200)
assert.deepEqual((await (await send({action:'load'})).json()).project,project)
assert.equal((await send({action:'load',owner:'b'})).status,403)
assert.equal((await send({action:'save',project,revision:0})).status,409)
const card={name:'Ben',photo:'data:image/webp;base64,'+'A'.repeat(900000)}
await send({action:'publish',card})
assert.deepEqual(await (await room.fetch(new Request('https://room/read'))).json(),card)
await send({action:'updateMedia',fields:['song'],card:{song:'replacement'}})
assert.deepEqual(await (await room.fetch(new Request('https://room/read'))).json(),{...card,song:'replacement'})
assert.deepEqual(await (await send({action:'identify'})).json(),{owner:'a',name:'Ben'})
const message={action:'receive',name:'Ben',id:'b',message:'Thanks!'}
assert.equal((await send(message)).status,200)
assert.equal((await send(message)).status,429)
assert.equal((await send({action:'inbox',owner:'other'})).status,403)
assert.equal((await (await send({action:'inbox'})).json()).rows[0].message,'Thanks!')
await send({action:'unpublish'})
assert.equal((await send({action:'updateMedia',fields:['song'],card:{song:'late'}})).status,409)
assert.equal((await room.fetch(new Request('https://room/read'))).status,404)
console.log('Storage test passed')

const directory=async(action,slug,id)=> (await room.fetch(new Request('https://room/names',{method:'POST',body:JSON.stringify({action,slug,id})}))).json()
assert.equal((await directory('claim','riya','one')).slug,'riya')
assert.equal((await directory('claim','riya','two')).slug,'riya-2')
assert.equal((await directory('claim','renamed','one')).slug,'riya')
assert.equal((await directory('claim','setup','three')).slug,'setup-2')
assert.equal((await directory('resolve','riya-2')).id,'two')
assert.equal((await directory('resolve','riya')).id,'one')
assert.ok((await directory('resolve','unknown')).error)
console.log('Named link tests passed')

db.exec('DELETE FROM chunks')
await send({action:'save',revision:0,project})
const demoBatch=[{id:'one',name:'Ana',message:'Skip'},{id:'two',name:'Sample Guest',message:'Welcome',theme:'city'}]
const imported=await (await send({action:'load',importBatch:demoBatch})).json()
assert.equal(imported.project.cards.length,2)
assert.equal(imported.project.cards[0].photo,project.cards[0].photo)
assert.equal(imported.project.cards[1].theme,'city')
await send({action:'save',revision:imported.revision,project})
assert.equal((await (await send({action:'load',importBatch:demoBatch})).json()).project.cards.length,1)
console.log('Private draft merge passed')


const photos=Array.from({length:100},()=> 'data:image/webp;base64,'+'A'.repeat(90000))
assert(validSlides(photos))
assert(!validSlides([...photos,photos[0]]))
assert(!validSlides(['https://example.org/photo.jpg']))
const album={name:'Album',host:'Host',message:'Happy New Year',slides:photos}
assert(JSON.stringify(album).length<16000000)
db.exec('DELETE FROM chunks')
assert.equal((await send({action:'publish',card:album})).status,200)
assert.deepEqual((await (await room.fetch(new Request('https://room/read'))).json()).slides,photos)
console.log('100-photo slideshow validation and snapshot test passed')
