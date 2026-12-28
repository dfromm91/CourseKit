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
 const lessons=course.lessons.filter(l=>l.ref===id)
 if(!lessons.length)throw Error('No lessons reference '+id)
 const missing=lessons.filter(l=>!known.has(l.locator))
 if(missing.length)throw Error('Invalid locator in '+missing.map(l=>l.id).join(', '))
 return lessons.length
}
