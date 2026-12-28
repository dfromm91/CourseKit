import {createHash} from 'node:crypto'
import {compile,validKey} from '../src/model.js'
import {guard} from '../src/activities.js'

function revision(input){
 return createHash('sha256').update(JSON.stringify(input)).digest('hex')
}
// Return only the targeted material and the public identifiers it can use.
export function scope(input,unitId,mods){
 guard(validKey(unitId),'CK13 invalid unit id')
 const c=compile(input,mods)
 const unit=input.units.find(u=>u.id===unitId)
 return {base:revision(input),course:c.id,level:c.level,
  available:c.lessons.filter(l=>l.unit!==unitId).flatMap(l=>l.teaches),
  modules:[...mods.keys()],sources:c.sources.map(s=>s.id),
  templates:Object.keys(input.templates||{}),
  unit:unit??{id:unitId,title:'',lessons:[]}}
}
export function applyUnit(input,patch,mods){
 guard(patch?.base===revision(input),'CK13 stale patch, repeat scope')
 const unit=patch.unit
 guard(validKey(unit?.id),'CK13 invalid unit')
 const units=input.units.slice()
 const position=units.findIndex(u=>u.id===unit.id)
 const old=units[position]
 const unchanged=JSON.stringify(old)===JSON.stringify(unit)
 if(!unchanged)units[position<0?units.length:position]=unit
 const result={...input,version:input.version+Number(!unchanged),units}
 compile(result,mods)
 return result
}

// Log one normalized record per model request. Subsets never increase totals.
export function usage(records){
 guard(Array.isArray(records)&&records.length>0,'CK14 expected nonempty usage array')
 const seen=new Set()
 const sums={input:0,output:0,cached:0,reasoning:0}
 for(const row of records){
  guard(typeof row?.id==='string'&&row.id.trim()&&!seen.has(row.id),'CK14 missing or duplicate request id')
  seen.add(row.id)
  for(const key of Object.keys(sums)){
   const n=row[key]
   if((key==='cached'||key==='reasoning')&&n==null){sums[key]=null;continue}
   guard(Number.isSafeInteger(n)&&n>=0,'CK14 invalid '+key)
   if(sums[key]!==null)sums[key]+=n
  }
  guard(!(row.cached>row.input||row.reasoning>row.output),'CK14 subset exceeds total')
 }
 const total=sums.input+sums.output
 guard(Number.isSafeInteger(total),'CK14 invalid aggregate')
 return {requests:seen.size,...sums,uncached:sums.cached===null?null:sums.input-sums.cached,total}
}
