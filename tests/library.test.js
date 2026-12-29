import test from 'node:test'
import assert from 'node:assert/strict'
import {courseProgress,duration} from '../web/library.js'
import {record} from '../src/model.js'
test('resume finds a partial first lesson and respects unfinished prerequisites',()=>{
 const course={lessons:['first','second','third'].map((id,i)=>({id,teaches:[id],needs:i===2?['first']:[],tasks:[{id:'a'},{id:'b'}]}))}
 const records={}
 assert.equal(courseProgress(course,records).started,false)
 record(records,'second/a',false,1)
 assert.equal(courseProgress(course,records).next.id,'second')
 record(records,'first/a',true,2)
 assert.equal(courseProgress(course,records,'second').next.id,'second')
 assert.equal(courseProgress(course,records,'third').next.id,'first')
 assert.equal(duration(89),'1 hr 29 min')
 assert.equal(duration(120),'2 hr')
})
