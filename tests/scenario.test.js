import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {registry,assess} from '../src/activities.js'
import {selectCapabilities} from '../src/catalog.js'
import {studioCompile} from '../src/studio.js'
import {readPackage} from '../src/model.js'
import {readFileSync} from 'node:fs'

const plugin=registry.get('scenario.path'),a={type:'scenario.path',...plugin.example.task}
const valid=path=>assess(a,path).correct
test('branch replay requires the whole route and never trusts a claimed ending',()=>{
 assert.ok(valid(['look','show']))
 for(const path of [null,undefined,[],['show'],['look'],['open'],['look','show','redo'],['redo','show'],{score:1},[{}],['look','guess']])
  assert.ok(!valid(path))
 assert.match(assess(a,['redo']).feedback,/Restart/)
 assert.ok(selectCapabilities({topic:'customer service'}).some(s=>s.id===a.type))
 const draft=JSON.parse(readFileSync('examples/minimal.json'))
 draft.units[0].lessons[0].tasks=[{...a,id:'choose'}]
 const saved=studioCompile(JSON.stringify(draft))
 assert.deepEqual(readPackage(JSON.stringify(saved)),saved)
})
test('branch authoring rejects broken transitions, unreachable scenes, ambiguity and cycles',()=>{
 for(const change of [
  s=>s[2].pass='yes',s=>s[3].pass=true,s=>s[2].pass=false,s=>s[0].pass=true,
  s=>s[0].choices[0].next='oops',s=>s[1].choices[0].next='ask',
  s=>s.push({id:'other',text:'Extra',pass:true}),s=>s[0].choices[0].next='ask',
  s=>s[1].choices[1].id='show',s=>s[0].choices[0].label=s[0].choices[1].label,
  s=>s[0].choices[0].feedback=' ',s=>s[1].id='ask',s=>s[1].choices.pop(),
  s=>s[0].choices[0].action='javascript',s=>s[1].text='x'.repeat(601),
  s=>s[0].choices[0].feedback='x'.repeat(301),s=>s[0].choices[1].label='x'.repeat(141)
 ]){
  const b=structuredClone(a)
  change(b.scenes)
  assert.throws(()=>plugin.validate(b),Error,String(change))
 }
})
test('multiple outcomes and reconverging paths can reach a shared decision',()=>{
 const b=structuredClone(a)
 b.scenes.push({id:'another',text:'Resolved',pass:true})
 b.scenes[0].choices.push({id:'visit',label:'Check recent files',next:'found',feedback:'The file is there.'})
 b.scenes[1].choices.push({id:'read',label:'Open file',next:'another',feedback:'You can now read the file.'})
 plugin.validate(b)
 for(const path of [['look','read'],['visit','show'],['visit','read'],plugin.reference(b)])assert.ok(assess(b,path).correct)
})
