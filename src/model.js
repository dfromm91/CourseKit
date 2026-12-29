import {widgets,validateWidget} from './widgets.js'
import {guard, registry, whole, isText} from './activities.js'
export const validKey=s=>typeof s==='string' && s!=='constructor' && /^[a-z][a-z0-9-]{0,47}$/.test(s)
const distinct=xs=>new Set(xs).size===xs.length
const sequence=xs=>Array.isArray(xs)&&whole(xs.length,1,200)
function keys(xs,where) {
  guard(Array.isArray(xs)&&xs.every(validKey)&&distinct(xs),where+' must be unique identifiers')
}
// Only declared fields can cross from author files into portable artifacts.
function pickFields(o,names){
  return Object.fromEntries(names.filter(k=>Object.hasOwn(o,k)).map(k=>[k,o[k]]))
}
function publicData(c,lock){
  const cite=ref=>pickFields(ref,['ref','locator'])
  const root=pickFields(c,['id','format','version','title','description','minutes','category','level','author','rights','theme','cover'])
  const sources=c.sources.map(s=>pickFields(s,['id','title','edition','rights','url']))
  const units=c.units.map(u=>pickFields(u,['id','title']))
  if(c.forkOf)root.forkOf=pickFields(c.forkOf,['id','title','version'])
  const lessons=c.lessons.map(l=>{
    const lesson=pickFields(l,['id','unit','title','body','goal','example','needs','teaches','boss','graph','v','kind','assesses','ref','locator'])
    if(l.widget)lesson.widget=pickFields(l.widget,['type','version','prompt',...widgets.get(l.widget.type).fields])
    if(l.sections)lesson.sections=l.sections.map(s=>pickFields(s,['title','text','example']))
    if(l.writing)lesson.writing=l.writing.map(s=>pickFields(s,['prompt','solution']))
    if(l.flow)lesson.flow=l.flow.map(step=>pickFields(step,['name','detail','sample']))
    if(l.claims)lesson.claims=l.claims.map(cl=>({text:cl.text,...cite(cl)}))
    lesson.tasks=l.tasks.map(a=>{
      const out=pickFields(a,['id','type','q','why',...registry.get(a.type).fields])
      if(a.cite)out.cite=cite(a.cite)
      return out
    })
    return lesson
  })
  return {...root,sources,units,lessons,lock}
}
export function validateCourse(c) {
  guard(c?.format===1&&validKey(c.id)&&whole(c.version,1,10000),'CK01 bad format/id/version')
  if(c.forkOf!==undefined)guard(validKey(c.forkOf?.id)&&c.forkOf.id!==c.id&&isText(c.forkOf.title)&&whole(c.forkOf.version,1,10000),'CK02 invalid original course')
  for(const k of ['title','description','category','author','rights','level'])guard(isText(c[k]),'CK02 '+k)
  for(const k of ['cover','theme']) if(c[k]!==undefined) guard(validKey(c[k]),'CK02 '+k)
  guard(whole(c.minutes,1,5000)&&sequence(c.units)&&sequence(c.lessons),'CK03 invalid duration or empty path')
  keys(c.units.map(u=>u.id),'units')
  keys(c.lessons.map(l=>l.id),'lessons')
  guard(c.units.every(u=>isText(u.title)&&c.lessons.some(l=>l.unit===u.id)),'CK04 empty or untitled unit')
  guard(Array.isArray(c.sources),'CK05 sources')
  keys(c.sources.map(s=>s.id),'sources')
  for (const s of c.sources) {
    guard([s.title,s.edition,s.rights].every(isText),'CK05 source metadata')
    if (s.url!==undefined) guard(isText(s.url)&&new URL(s.url).protocol==='https:','CK05 HTTPS only')
  }
  const cited=x=>x&&c.sources.some(s=>s.id===x.ref)&&isText(x.locator)
  const skills=new Set(), deps=new Map(), used=new Set()
  for (const l of c.lessons) {
    try {
      guard(c.units.some(u=>u.id===l.unit)&&[l.title,l.goal,l.body].every(isText),'invalid unit/title/goal/body')
      if (l.example!==undefined) guard(isText(l.example),'example')
      if (l.boss!==undefined) guard(typeof l.boss==='boolean','boss')
      if (l.v!==undefined) guard(whole(l.v,1,10000),'module version')
      keys(l.needs,'needs')
      keys(l.teaches,'teaches')
      guard(l.teaches.length,'empty competency')
      for (const k of l.teaches) {
        guard(!skills.has(k),'duplicate competency '+k)
        skills.add(k)
      }
      deps.set(l.id,l.needs)
      if(l.ref!==undefined||l.locator!==undefined)guard(cited(l),'broken source reference')
      if(l.claims!==undefined)guard(sequence(l.claims)&&l.claims.every(x=>cited(x)&&isText(x.text)),'invalid claim or source')
      if(l.sections!==undefined)guard(Array.isArray(l.sections)&&whole(l.sections.length,1,12)&&
        l.sections.every(s=>s&&isText(s.title)&&isText(s.text)&&(s.example===undefined||isText(s.example))),'invalid reading sections')
      if(l.writing!==undefined)guard(Array.isArray(l.writing)&&whole(l.writing.length,1,8)&&
        l.writing.every(s=>s&&isText(s.prompt)&&isText(s.solution)),'invalid written practice')
      if(l.flow!==undefined)guard(Array.isArray(l.flow)&&whole(l.flow.length,2,8)&&
        l.flow.every(s=>s&&isText(s.name)&&s.name.length<=60&&isText(s.detail)&&
        (s.sample===undefined||isText(s.sample))),'invalid flow')
      if(l.widget!==undefined)used.add('widget:'+validateWidget(l.widget).id)
      if(l.graph!==undefined){
        guard(sequence(l.graph)&&l.graph.every(e=>typeof e==='string'&&/^[A-Z]{2}$/.test(e)&&e[0]!==e[1])&&
          distinct(l.graph.map(e=>[...e].sort().join('')))&&new Set(l.graph.join('')).size<=12,'invalid simple graph')
      }
      if(l.kind!==undefined)guard(['lesson','assessment','project'].includes(l.kind),'invalid kind')
      if(l.assesses!==undefined){
        keys(l.assesses,'assesses')
        guard(l.assesses.length&&l.assesses.every(k=>l.needs.includes(k)),'assessed competencies must be prerequisites')
      }
      guard(sequence(l.tasks),'missing tasks')
      keys(l.tasks.map(t=>t.id),'tasks')
      for (const a of l.tasks) {
        if(a.cite!==undefined)guard(cited(a.cite),a.id+' broken answer reference')
        const cap=registry.get(a.type)
        guard(cap,'unknown capability '+String(a.type).slice(0,120)+' in '+a.id)
        guard(isText(a.q)&&isText(a.why),a.id+' absent q/why')
        try {cap.validate(a)} catch(e) {throw Error(a.id+' '+e.message)}
        used.add(a.type)
      }
    } catch(e) {throw Error('CK06 '+l.id+' '+e.message)}
  }
  const reached=new Set()
  for (const ns of deps.values())for(const k of ns)guard(skills.has(k),'CK07 missing '+k)
  for (let pass=0;pass<c.lessons.length;pass++) {
    let changed=false
    for(const l of c.lessons) if(!reached.has(l.teaches[0])&&l.needs.every(k=>reached.has(k))) {
      l.teaches.forEach(k=>reached.add(k))
      changed=true
    }
    if(!changed)break
  }
  guard(reached.size===skills.size,'CK08 prerequisite cycle')
  const lock=Object.fromEntries([...used].sort().map(k=>[k,k.startsWith('widget:')?widgets.get(k.slice(7)).version:registry.get(k).version]))
  if(c.lock!==undefined)guard(c.lock&&Object.keys(c.lock).length===used.size &&
    [...used].every(k=>c.lock[k]===lock[k]),'CK09 incompatible capability lock')
  return publicData(c,lock)
}
export function readPackage(raw) {
  guard(typeof raw==='string'&&raw.length<=1_000_000,'Package exceeds limit')
  const c=JSON.parse(raw)
  guard(c?.lock,'missing lock')
  return validateCourse(c)
}
export function compile(input,modules=new Map()) {
  guard(input!==null&&typeof input==='object'&&!Array.isArray(input),'CK01 expected course object')
  const {units,defaults={},templates={},requires={},...rest}=input
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
  guard(object(defaults)&&object(templates)&&object(requires),'CK11 invalid authoring options')
  for(const [name,t] of Object.entries(templates)){
    guard(validKey(name)&&object(t)&&!('use' in t)&&!('id' in t),'CK11 invalid template '+name)
  }
  for(const [name,v] of Object.entries(requires)){
    guard((name.startsWith('widget:')?widgets.get(name.slice(7)):registry.get(name))?.version===v,'CK12 incompatible capability '+name)
  }
  function expand(raw){
    guard(object(raw),'invalid task: expected an object')
    const {use,...task}=raw
    if(use===undefined)return {...defaults,...task}
    guard(validKey(use)&&Object.hasOwn(templates,use),'CK11 unknown template '+String(use))
    return {...defaults,...templates[use],...task}
  }
  guard(sequence(units),'CK03 expected units')
  const lessons=[]
  for(const u of units) {
    guard(object(u)&&validKey(u.id),'CK03 expected unit object with valid id')
    guard(sequence(u.lessons),'CK03 expected lessons in '+u.id)
    for(const item of u.lessons) {
      const l=typeof item==='string'?modules.get(item):item
      guard(l&&(typeof item!=='string'||item===l.id+'@'+l.v),'CK10 missing module '+String(item))
      guard(object(l)&&validKey(l.id),'CK03 expected lesson object with valid id in '+u.id)
      try{
        guard(sequence(l.tasks),'missing tasks: provide a nonempty tasks array')
        lessons.push({needs:[],teaches:[l.id],...l,unit:u.id,tasks:l.tasks.map(expand)})
      }catch(e){throw Error('CK06 '+l.id+' '+e.message)}
    }
  }
  const c=validateCourse({sources:[],...rest,units:units.map(({title,id})=>({title,id})),lessons})
  return readPackage(JSON.stringify(c))
}
export function status(c,state) {
  const done=new Set(), skills=new Set()
  for(const l of c.lessons) if(l.tasks.every(t=>state[l.id+'/'+t.id]?.passed)) {
    done.add(l.id)
    l.teaches.forEach(k=>skills.add(k))
  }
  return {done,available:l=>l.needs.every(k=>skills.has(k)),next:c.lessons.find(l=>!done.has(l.id)&&l.needs.every(k=>skills.has(k)))}
}
export function record(state,key,ok,now) {
  const old=state[key], due=old?.due??0
  const stage=ok ? Math.min(4,(old?.stage??-1)+Number(now>=due)) : 0
  state[key]={tries:1+(old?.tries??0),first:old?.first??ok,passed:old?.passed||ok,
    stage,due:ok&&now<due?due:now+[1,3,7,14,30][stage]*86400000}
}
export function checkSave(data) {
  guard(data&&typeof data==='object'&&!Array.isArray(data),'Invalid progress')
  for(const [course,records] of Object.entries(data)){
    guard(validKey(course)&&records&&typeof records==='object'&&!Array.isArray(records),'Invalid course')
    for (const [k,v] of Object.entries(records)) {
      guard(k.split('/').length===2&&k.split('/').every(validKey)&&whole(v.tries,1,1000000)&&
        typeof v.first==='boolean'&&typeof v.passed==='boolean'&&whole(v.stage,0,4)&&
        whole(v.due,0,Number.MAX_SAFE_INTEGER),'Invalid record')
    }
  }
  return data
}
