import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile,readPackage,status,record} from '../src/model.js'
import {registry,assess,instance} from '../src/activities.js'
import {views} from '../web/views.js'
const json=f=>JSON.parse(readFileSync(f))
const source=()=>json('courses/discrete.json')
const modules=new Map([['groups@1',json('modules/groups.json')]])
test('discrete curriculum is complete, sequentially reachable, portable and has a cumulative exam',()=>{
 const c=readPackage(JSON.stringify(compile(source(),modules)))
 assert.equal(c.lessons.length,62)
 assert.equal(c.lessons.reduce((n,l)=>n+l.tasks.length,0),225)
 assert.equal(c.lessons.reduce((n,l)=>n+(l.writing?.length||0),0),55)
 assert.ok(c.lessons.filter(l=>l.id!=='groups').every(l=>l.sections.length>=2&&l.tasks.length>=3))
 assert.ok(c.lessons.at(-1).assesses.length>=9)
 const save={}
 for(const l of c.lessons){
  assert.ok(status(c,save).available(l),l.id)
  for(const task of l.tasks){
   const a=instance(task,0),cap=registry.get(a.type)
   const answer=cap.reference?.(a)??a.answer
   assert.ok(assess(a,answer).correct,l.id+'/'+a.id)
   record(save,l.id+'/'+a.id,true,0)
  }
 }
 assert.equal(status(c,save).done.size,c.lessons.length)
 assert.equal(status(c,save).next,undefined)
})
test('reading and writing fields are bounded and projected without private fields',()=>{
 const c=source(),l=c.units[0].lessons[0]
 l.sections=[{title:'Definition',text:'<script>bad</script>',example:'Example',private:'hidden'}]
 l.writing=[{prompt:'Show a proof.',solution:'Reason.',private:'hidden'}]
 const lesson=compile(c,modules).lessons[0]
 assert.deepEqual(lesson.sections,[{title:'Definition',text:'<script>bad</script>',example:'Example'}])
 assert.deepEqual(lesson.writing,[{prompt:'Show a proof.',solution:'Reason.'}])
 l.sections[0].text='a'.repeat(5001)
 assert.throws(()=>compile(c,modules),/reading sections/)
 l.sections[0].text='valid'
 l.writing[0].solution=''
 assert.throws(()=>compile(c,modules),/written practice/)
})
test('truth-table operators agree with separately enumerated truth columns, including blanks and malformed expressions',()=>{
 const t={type:'logic.table',variables:['p','q'],expr:['p','q','implies']}
 const cap=registry.get(t.type)
 const truth={and:[true,false,false,false],or:[true,true,true,false],xor:[false,true,true,false],implies:[true,false,true,true],iff:[true,false,false,true]}
 for(const [op,want] of Object.entries(truth)){
  t.expr=['p','q',op];cap.validate(t)
  assert.deepEqual(cap.reference(t),want)
  assert.ok(assess(t,want).correct)
  const wrong=[...want];wrong[1]=!wrong[1]
  assert.equal(assess(t,wrong).score,.75)
 }
 t.expr=['p','q','and','not']
 assert.deepEqual(cap.reference(t),[false,true,true,true])
 for(const expr of [['p','and'],['p','q'],['p','evil'],[],['not']]){
  t.expr=expr;assert.throws(()=>cap.validate(t))
 }
 t.expr=['p','q','implies']
 const box={querySelectorAll:()=>[{value:'T'},{value:'F'},{value:''},{value:'T'}]}
 const read=views.get(cap.view)(t,box)
 assert.match(box.innerHTML,/aria-label="Result for p=true, q=false"/)
 assert.equal(assess(t,read()).score,0)
})
test('congruence validator accepts every residue witness in range and rejects invalid integers',()=>{
 const a={type:'math.congruence',min:-50,max:50,rules:[['mod',5,-2],['mod',7,4]],answer:18}
 registry.get(a.type).validate(a)
 for(let n=-51;n<=51;n++){
  assert.equal(assess(a,String(n)).correct,n>=-50&&n<=50&&(n-18)%35===0)
 }
 for(const s of ['','0x12','18.0','1.8e1','18 18',null])assert.equal(assess(a,s).correct,false)
})
test('graph construction accepts all sixteen spanning trees of K4, and rejects disconnected or cyclic selections',()=>{
 const a={type:'graph.select',vertices:['A','B','C','D'],edges:['AB','AC','AD','BC','BD','CD'],rules:{connected:true,acyclic:true},answer:['AB','AC','AD']}
 const cap=registry.get(a.type)
 cap.validate(a)
 let passed=0
 for(let i=0;i<64;i++){
  const got=a.edges.filter((_,n)=>i&(1<<n))
  if(assess(a,got).correct){passed++;assert.equal(got.length,3)}
 }
 assert.equal(passed,16)
 const nodes=[{value:'AB'},{value:'BC'}],diagram={},output={}
 const box={querySelectorAll:()=>nodes,querySelector:s=>s==='.diagram'?diagram:output}
 const read=views.get(cap.view)(a,box)
 assert.match(output.textContent,/2 components/)
 assert.match(diagram.innerHTML,/Selected edges: AB, BC/)
 nodes.push({value:'CD'});box.oninput()
 assert.match(output.textContent,/1 component/)
 assert.ok(assess(a,read()).correct)
})
