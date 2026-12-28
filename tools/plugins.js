import {readFileSync,lstatSync} from 'node:fs'
import {install} from '../src/plugins.js'
import {assess,guard,instance} from '../src/activities.js'
import {compile} from '../src/model.js'
import assert from 'node:assert/strict'

// Resolve only the maintainers' manifest next to the CLI. No course paths.
const root=new URL('../plugins/',import.meta.url)
const enabled=JSON.parse(readFileSync(new URL('enabled.json',root)))
guard(enabled&&typeof enabled==='object'&&!Array.isArray(enabled),'CK15 invalid plugin list')
const installed=new Map()
for(const [id,v] of Object.entries(enabled).sort()){
 guard(/^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)+$/.test(id),'CK15 invalid plugin name')
 const url=new URL(id+'.js',root)
 guard(lstatSync(url).isFile(),'CK15 expected regular file')
 const {default:factory}=await import(url.href)
 const body=factory?.toString()
 guard(body&&!/<\/script/i.test(body)&&readFileSync(url,'utf8').trim()===('export default '+body),
   'CK15 expected a single self-contained default function in '+id)
 const descriptor=install(id,v,factory)
 installed.set(id,{descriptor,body,v})
}
export const bundledPlugins=[...installed].map(([id,{body,v}])=>
 'install('+JSON.stringify(id)+','+v+',('+body+'));').join('\n')

export function testPlugins(only){
 if(only)guard(installed.has(only),'CK15 unknown plugin '+only)
 for(const [id,{descriptor:p}] of installed){
  if(only&&only!==id)continue
  const {task,accept,reject,invalid}=p.example||{}
  guard(task&&accept?.length&&reject?.length&&invalid,'CK15 supply test cases for '+id)
  const course=JSON.parse(readFileSync(new URL('../examples/minimal.json',import.meta.url)))
  const make=data=>{
   course.units[0].lessons[0].tasks=[{...data,id:'example',type:id}]
   return compile(course).lessons[0].tasks[0]
  }
  const a=make(task)
  assert.throws(()=>make({...task,...invalid}),/CK06/,id+' must reject invalid config')
  const item=instance(a,0)
  assert.deepEqual(item,instance(a,0),id+' must reproduce a seed')
  for(const answer of accept)assert.ok(assess(item,answer).correct,id+' rejected a valid answer')
  for(const answer of reject)assert.ok(!assess(item,answer).correct,id+' accepted an invalid answer')
  console.log(id+'@'+p.version+' passed · '+p.summary)
 }
}
