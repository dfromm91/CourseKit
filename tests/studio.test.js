import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {studioCompile,studioAppend,studioRepair,studioApplyRepair,makeCourseRequest,makeUnitRequest,parseStudioText} from '../src/studio.js'
import {record,status} from '../src/model.js'
const get=p=>JSON.parse(readFileSync(p))
const mods=new Map([['groups@1',get('modules/groups.json')]])
const fixture=()=>get('examples/minimal.json')
test('studio accepts fenced author JSON and portable packages with identical output',()=>{
 const f=fixture(),raw=JSON.stringify(f)
 const c=studioCompile(raw,mods)
 assert.deepEqual(studioCompile('```json\n'+raw+'\n```',mods),c)
 assert.deepEqual(studioCompile(JSON.stringify(c),mods),c)
 assert.throws(()=>parseStudioText('<script>alert(1)</script>'),/not a complete course file/)
 assert.throws(()=>parseStudioText('x'.repeat(1_000_001)),/too large/)
 f.units[0].lessons[0].tasks[0].type='javascript.eval'
 assert.throws(()=>studioCompile(JSON.stringify(f),mods),/unknown capability/)
})
test('one-unit append preserves content and existing progress, rejects duplicate units and competencies',()=>{
 const original=studioCompile(JSON.stringify(fixture()),mods)
 const l={...fixture().units[0].lessons[0],id:'next',needs:['count']}
 const p={courseId:original.id,baseVersion:original.version,unit:{id:'two',title:'More',lessons:[l]},minutes:5}
 const c=studioAppend(original,JSON.stringify(p),mods)
 assert.equal(c.version,original.version+1)
 assert.equal(c.minutes,original.minutes+5)
 assert.deepEqual(c.lessons[0],original.lessons[0])
 const progress={}
 record(progress,'count/blocks',true,0)
 assert.ok(status(c,progress).done.has('count'))
 assert.equal(status(c,progress).next.id,'next')
 assert.throws(()=>studioAppend(c,JSON.stringify(p),mods),/current version/)
 p.baseVersion=c.version
 assert.throws(()=>studioAppend(c,JSON.stringify(p),mods),/new unit ID/)
 p.unit.id='three';assert.throws(()=>studioAppend(c,JSON.stringify(p),mods),/duplicate competency|unique identifiers/)
})
test('targeted correction changes only intended lesson and allows sequential repairs',()=>{
 const f=fixture(),a=f.units[0].lessons[0]
 const b={...structuredClone(a),id:'next',needs:['count']}
 f.units[0].lessons.push(b)
 const correct=structuredClone(a),correctB=structuredClone(b)
 a.tasks[0].max=-1;b.tasks[0].max=-1
 let raw=JSON.stringify(f)
 const scoped=studioRepair(raw,'CK06 count blocks max invalid')
 assert.equal(scoped.lesson.id,'count')
 assert.throws(()=>studioApplyRepair(raw,scoped,JSON.stringify(correctB),mods),/same lesson ID/)
 const step=studioApplyRepair(raw,scoped,JSON.stringify(correct),mods)
 assert.match(step.error,/CK06 next/)
 assert.deepEqual(JSON.parse(step.raw).units[0].lessons[0],correct)
 const next=studioRepair(step.raw,step.error)
 const done=studioApplyRepair(step.raw,next,JSON.stringify(correctB),mods)
 assert.equal(done.course.lessons.length,2)
})
test('prompt includes portable specification and extension contains outline instead of full content',()=>{
 const c=studioCompile(JSON.stringify(fixture()),mods)
 const q=makeCourseRequest({topic:'Jazz',level:'Beginner',depth:'Practical',goal:'Read chord charts',source:'I have a PDF'})
 assert.match(q,/Topic: Jazz/);assert.match(q,/COURSEKIT AUTHORING KIT/)
 assert.match(q,/Return a single valid JSON object/)
 const u=makeUnitRequest(c,'Division')
 assert.match(u,/"id":"count"/)
 assert.ok(!u.includes(c.lessons[0].body))
 assert.match(u,/Do not return the full course/)
})
