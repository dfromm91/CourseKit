import {readFileSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,extname} from 'node:path'
import {createHash} from 'node:crypto'

export function indexSource(path){
 const ext=extname(path).toLowerCase()
 if(!['.txt','.md','.pdf'].includes(ext))throw Error('Choose .txt, .md or a text-based .pdf')
 if(statSync(path).size>32*1024*1024)throw Error('Split sources larger than 32 MiB')
 const raw=readFileSync(path)
 const digest=createHash('sha256').update(raw).digest('hex')
 const text=ext==='.pdf'?execFileSync('pdftotext',['-enc','UTF-8',resolve(path),'-'],
  {encoding:'utf8',timeout:30000,maxBuffer:32*1024*1024}):raw.toString('utf8')
 const passages=[]
 text.split('\f').forEach((page,i)=>{
   const clean=page.replace(/\s+/gu,' ').trim()
   for(let n=0;n<clean.length;n+=720){
     passages.push({locator:'p'+(i+1)+'-'+(1+n/720),text:clean.slice(n,n+800)})
   }
 })
 if(!passages.length)throw Error('No readable text. Supply a text layer or transcript.')
 return {digest,passages}
}
export function search(index,query){
 const terms=[...new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])].slice(0,32)
 const hits=index.passages.map(p=>({...p,score:terms.filter(w=>p.text.toLowerCase().includes(w)).length}))
  .filter(p=>!terms.length||p.score).sort((a,b)=>b.score-a.score).slice(0,4)
 return {digest:index.digest,total:index.passages.length,hits}
}
export function verifyRefs(index,course,id){
 const source=course.sources?.find(s=>s.id===id)
 if(!source||source.edition!==index.digest)throw Error('Unknown source or changed digest')
 const known=new Set(index.passages.map(p=>p.locator))
 const refs=references(course).filter(r=>r.ref===id)
 if(!refs.length)throw Error('No lessons reference '+id)
 const missing=refs.filter(r=>!known.has(r.locator))
 if(missing.length)throw Error('Invalid locator in '+missing.map(r=>r.key).join(', '))
 return refs.length
}

export function references(course){
 const rows=[]
 for(const l of course.lessons){
  const add=(key,cite)=>rows.push({key:l.id+'/'+key,objective:l.goal,ref: cite?.ref,locator:cite?.locator})
  add('goal',l)
  l.claims?.forEach((cl,i)=>add('claim/'+(i+1),cl))
  for(const t of l.tasks||[])add('answer/'+t.id,t.cite)
 }
 return rows
}

export function evidence(course,indexes=new Map()){
 const sources=new Map(course.sources.map(s=>[s.id,s]))
 const locators=new Map()
 for(const [id,index] of indexes){
  if(!sources.has(id))throw Error('Unknown source '+id)
  locators.set(id,new Set(index.passages.map(p=>p.locator)))
 }
 const rows=references(course).map(r=>{
  const src=sources.get(r.ref), index=indexes.get(r.ref)
  let status='verified locator'
  if(!r.ref)status='missing'
  else if(!src||!r.locator)status='invalid'
  else if(!index)status='unchecked'
  else if(src.edition!==index.digest)status='stale'
  else if(!locators.get(r.ref).has(r.locator))status='invalid'
  return {...r,status}
 })
 return {rows,uncovered:rows.filter(r=>r.key.endsWith('/goal')&&r.status!=='verified locator').map(r=>r.key),
  complete:rows.length>0&&rows.every(r=>r.status==='verified locator')}
}
