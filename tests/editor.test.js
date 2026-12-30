import test from 'node:test'
import assert from 'node:assert/strict'
import {changeList,reviewChanges} from '../web/editor.js'
import {practiceWarnings,splitSource} from '../src/studio.js'
test('compare exercises by ID, escape markup and surface key changes',()=>{
 const course=tasks=>({lessons:[{id:'one',tasks}]})
 const a=course([{id:'a',answer:1},{id:'b'}])
 const b=course([{id:'c',q:'<script>'},{id:'a',answer:0}])
 const html=reviewChanges(a,b)
 assert.equal(changeList(a,b).length,3)
 assert.match(html,/Removed Lesson one · exercise b/)
 assert.match(html,/Added Lesson one · exercise c/)
 assert.match(html,/Answer key/)
 assert.doesNotMatch(html,/<script>/)
 const branch=pass=>course([{id:'branch',scenes:[{id:'end',pass}]}])
 assert.match(reviewChanges(branch(true),branch(false)),/Answer key · scenes/)
})
test('lint catches missing explanations and disguised duplicates',()=>{
 const a={type:'choice',options:['Earth',' earth ']}
 const c={units:[{lessons:[{tasks:[a]}]}]}
 assert.equal(practiceWarnings(c).length,2)
 a.why='Earth is the third planet.'
 assert.match(practiceWarnings(c)[1],/repeats/)
})
test('split mixed Markdown and Unicode without gaps or broken pairs',()=>{
 const text='# Notes\n'+'a'.repeat(491)+'🌊'.repeat(504)+'\n## End\nDone'
 for(const headings of [true,false]){
  const parts=splitSource(text,500,headings)
  assert.equal(parts.join(''),text)
  assert.ok(parts.every(s=>s.length<=500&&s.isWellFormed()))
 }
 assert.throws(()=>splitSource(text,0))
})
