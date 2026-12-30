// Trusted capability registry. Packages contain names and data only.
export function guard(ok, message) {
  if (!ok) throw Error(message)
}
export const registry = new Map()
export const isText = s => typeof s === 'string' && !!s.trim() && s.length <= 5000
export const whole = (n, low, high) => Number.isSafeInteger(n) && n >= low && n <= high
export function register(id, descriptor) {
  guard(typeof id==='string' && /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)*$/.test(id) && !registry.has(id), 'duplicate/invalid capability')
  const {view, validate, grade, version = 1, generate = a => a} = descriptor
  guard([validate, grade, generate].every(fn => typeof fn === 'function') &&
    isText(view) && whole(version,1,100), 'invalid capability manifest')
  const fields=descriptor.fields??['answer']
  guard(Array.isArray(fields)&&fields.every(isText),'invalid public fields')
  guard(descriptor.artifact===undefined||typeof descriptor.artifact==='function','invalid artifact handler')
  registry.set(id, {view, validate, grade, generate, version, fields, summary:descriptor.summary, reference:descriptor.reference, artifact:descriptor.artifact,example:descriptor.example,authoring:descriptor.authoring})
}
export function manifests(){
  return Array.from(registry,([id,{version,view,fields,summary}])=>({id,version,view,fields,summary}))
}
export function assess(a, value) {
  const {grade} = registry.get(a.type)
  const result=grade(a,value)
  const raw=result?.score??result
  guard(typeof raw==='boolean'||typeof raw==='number','invalid grade')
  const score=Number(raw)
  guard(Number.isFinite(score) && score >= 0 && score <= 1, 'invalid grade')
  return {score, correct:score===1, feedback:isText(result?.feedback)?result.feedback:a.why}
}
export function instance(a, seed=0) {
  guard(whole(seed,0,2147483647), 'bad seed')
  const item = registry.get(a.type).generate(a,seed)
  return {...a,...item}
}
const strings = xs => Array.isArray(xs) && whole(xs.length,2,12) &&
  xs.every(isText) && new Set(xs).size === xs.length
const idx = (a,i) => whole(i,0,a.options.length-1)
register('choice', {
  view:'choice',fields:['options','answer'],
  validate:a=>guard(strings(a.options) && idx(a,a.answer),'need unique options and valid zero-based answer'),
  grade:(a,v)=>a.answer===v
})
register('multi', {
  view:'multi',fields:['options','answer'],
  validate:a=>guard(strings(a.options) && Array.isArray(a.answer) && a.answer.length &&
    a.answer.every(i=>idx(a,i)) && new Set(a.answer).size===a.answer.length,'invalid multiple selection'),
  grade:(a,v)=>Array.isArray(v) && v.length===a.answer.length && a.answer.every(i=>v.includes(i))
})
const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/
function numeric(a,v) {
  return ['number','string'].includes(typeof v) && numberPattern.test(String(v).trim()) &&
    Math.abs(Number(v)-a.answer) <= (a.tolerance??0)
}
register('number', {fields:['answer','tolerance'],
  view:'input',
  validate:a=>guard(Number.isFinite(a.answer) && (a.tolerance===undefined ||
    (Number.isFinite(a.tolerance)&&a.tolerance>=0)), 'invalid number or tolerance'),
  grade:numeric
})
const norm = s=>s.trim().toLowerCase().replace(/\s+/g,' ')
for (const type of ['text','cloze']) register(type, {
  view:'input',
  validate:a=>guard(Array.isArray(a.answer)&&a.answer.length&&a.answer.every(isText)&&
    (type!=='cloze'||a.q.includes('___')),'expected aliases or missing ___'),
  grade:(a,v)=>isText(v)&&a.answer.some(s=>norm(s)===norm(v))
})
for (const type of ['order','match']) register(type, {
  view:'list',fields:type==='match'?['left','answer']:['answer'],
  validate:a=>guard(strings(a.answer)&&(type==='order'||(strings(a.left)&&a.left.length===a.answer.length)),
    'need distinct ordered answers and matching labels'),
  grade:(a,v)=>Array.isArray(v)&&v.length===a.answer.length ?
    a.answer.filter((s,i)=>s===v[i]).length/v.length : 0
})
register('math.scale', {fields:['max'],
  view:'input',
  validate:a=>guard(whole(a.max,2,1000)&&a.q.includes('{x}')&&a.q.includes('{y}')&&
    a.tolerance===undefined,'max 2–1000 and {x}, {y} required'),
  generate(a,seed) {
    const x=1+(seed*7+2)%a.max, y=1+(Math.floor(seed/a.max)+seed*3+1)%a.max
    return {q:a.q.replaceAll('{x}',x).replaceAll('{y}',y),answer:x*y,why:a.why+' '+x+' × '+y+' = '+x*y+'.'}
  },
  grade:numeric
})
export function totals(a,counts) {
  return a.items.reduce(([cost,amount],row,i)=>[cost+row[1]*counts[i],amount+row[2]*counts[i]],[0,0])
}
register('plan.basket',{
  view:'basket',fields:['items','budget','target','variety','unit','answer'],
  validate(a) {
    guard(Array.isArray(a.items)&&whole(a.items.length,2,10)&&a.items.every(r=>
      Array.isArray(r)&&r.length===3&&isText(r[0])&&whole(r[1],1,100000)&&whole(r[2],0,10000)) &&
      whole(a.budget,1,100000)&&whole(a.target,1,100000)&&whole(a.variety,1,a.items.length)&&
      isText(a.unit),'invalid basket')
    guard(assess(a,a.answer).correct,'provide a feasible reference basket')
  },
  grade(a,v) {
    if(!Array.isArray(v)||v.length!==a.items.length||!v.every(n=>whole(n,0,12))) return false
    const [cost,amount]=totals(a,v)
    return cost<=a.budget && amount>=a.target && v.filter(n=>n>0).length>=a.variety
  }
})
// A small teaching model. No eval, assembler, memory or external calls.
export function machine(code, initial=0) {
  guard(isText(code),'Enter one to ten instructions, up to 5,000 characters.')
  guard(whole(initial,0,4294967295),'Start with an unsigned 32-bit integer.')
  const lines=code.trim().toLowerCase().split('\n')
  guard(lines.length<=10,'ten lines maximum')
  const r=[initial,0,0,0], trace=[]
  for (const [i,line] of lines.entries()) {
    const m=/^\s*(mov|add|sub)\s+w([0-3])\s*,\s*(?:w([0-3])\s*,\s*)?(?:#(\d{1,3})|w([0-3]))\s*$/.exec(line)
    guard(m && (m[1]==='mov')===(m[3]===undefined),'Line '+(i+1)+': use mov wD, #N or mov wD, wS, or use add/sub with three operands. Registers w0–w3 only.')
    const n=m[4]===undefined?r[m[5]]:Number(m[4])
    r[m[2]]=(m[1]==='mov'?n:r[m[3]]+(m[1]==='add'?n:-n))>>>0
    trace.push([...r])
  }
  return trace
}
register('arm.words',{
  view:'code',fields:['cases','answer'],
  validate(a) {
    guard(Array.isArray(a.cases)&&whole(a.cases.length,2,10)&&a.cases.every(row=>
      Array.isArray(row)&&row.length===2&&row.every(n=>whole(n,0,4294967295))),'Use 2–10 input and expected pairs from 0 to 4294967295.')
    for(const [input,expected] of a.cases){
      const actual=machine(a.answer,input).at(-1)[0]
      guard(actual===expected,'Reference program returned '+actual+' for '+input+', expected '+expected+'.')
    }
  },
  grade:(a,v)=>a.cases.every(([x,y])=>machine(v,x).at(-1)[0]===y)
})
