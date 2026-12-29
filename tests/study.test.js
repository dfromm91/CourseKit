import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewQueue,readStudyBackup,studyBackup,restoreStudy} from '../src/study.js'
import {notePreview} from '../web/study.js'
import {record} from '../src/model.js'

test('review due exercises only, missed first, excluding stale or locked content',()=>{
 const c={id:'music',lessons:[
  {id:'pitch',needs:[],teaches:['pitch'],tasks:[{id:'one'},{id:'two'},{id:'three'}]},
  {id:'interval',needs:['pitch'],teaches:['interval'],tasks:[{id:'four'}]}
 ]}
 const s={},day=86400000
 record(s,'pitch/one',true,1)
 record(s,'pitch/two',false,2)
 record(s,'pitch/two',true,3)
 record(s,'pitch/deleted',true,0)
 record(s,'interval/four',true,0)
 const due=now=>reviewQueue([c],{music:s},now).filter(x=>x.ready).map(x=>x.t.id)
 assert.deepEqual(due(day),[])
 assert.deepEqual(due(day+2),['two','one'])
 record(s,'pitch/two',true,day+3)
 assert.equal(s['pitch/two'].due,4*day+3)
 assert.deepEqual(due(day+4),['one'])
 record(s,'pitch/two',true,day+5)
 assert.equal(s['pitch/two'].due,4*day+3)
})
test('legacy progress, versioned notes and private Markdown escaping',()=>{
 const notes={'music/pitch':'**Ear** <img src=x> `A4`'}
 const bundle=studyBackup({},notes)
 assert.deepEqual(readStudyBackup(JSON.parse(JSON.stringify(bundle))),bundle)
 assert.deepEqual(readStudyBackup({}),{progress:{}})
 assert.throws(()=>readStudyBackup({...bundle,coursekitBackup:9}))
 assert.throws(()=>studyBackup({}, {'bad/key/three':'x'}))
 assert.throws(()=>studyBackup({}, {'music/lesson':'x'.repeat(20001)}))
 const text=notePreview(notes['music/pitch'])
 assert.doesNotMatch(text,/<img/)
 assert.match(text,/<strong>Ear<\/strong>/)
 assert.match(text,/<code>A4<\/code>/)
})
test('restore rolls back progress after a note storage failure',()=>{
 const map=new Map([['ck.progress.1','old']])
 const storage={getItem:k=>map.get(k),setItem(k,v){if(k==='ck.notes.1')throw Error('quota');map.set(k,v)}}
 assert.throws(()=>restoreStudy(storage,studyBackup({},{})),/quota/)
 assert.equal(map.get('ck.progress.1'),'old')
})
