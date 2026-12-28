import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {indexSource,search,verifyRefs} from '../tools/source.js'

test('source search is bounded, preserves pages and rejects stale evidence',t=>{
 const dir=mkdtempSync(join(tmpdir(),'ck-evidence-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 const path=join(dir,'source.txt')
 writeFileSync(path,'Arithmetic '.repeat(1000)+'\fA vegan basket')
 const idx=indexSource(path)
 const hits=search(idx,'arithmetic').hits
 assert.equal(hits.length,4)
 assert.ok(hits.every(p=>p.text.length<=800))
 assert.equal(search(idx,'basket').hits[0].locator,'p2-1')
 assert.equal(search(idx,'absent').hits.length,0)
 const c={sources:[{id:'lesson',edition:idx.digest}],lessons:[{id:'x',ref:'lesson',locator:'p2-1'}]}
 assert.equal(verifyRefs(idx,c,'lesson'),1)
 assert.throws(()=>verifyRefs(indexSource('docs/architecture.md'),c,'lesson'),/digest/)
 c.lessons[0].locator='p3-1'
 assert.throws(()=>verifyRefs(idx,c,'lesson'),/locator/)
 writeFileSync(path,' ')
 assert.throws(()=>indexSource(path),/readable/)
})
