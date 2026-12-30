import '../tools/plugins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assess} from '../src/activities.js'
import {compile,readPackage} from '../src/model.js'

test('author guide examples compile, round-trip and accept and reject the intended answers',()=>{
 const guide=readFileSync('docs/interactions.md','utf8')
 const examples=Array.from(guide.matchAll(/```json\n([\s\S]*?)\n```/g),match=>JSON.parse(match[1]))
 const sample=JSON.parse(readFileSync('examples/minimal.json','utf8'))
 sample.units[0].lessons[0].tasks=examples
 const built=compile(sample)
 const [evidence,sentence,triple,dispatch]=readPackage(JSON.stringify(built)).lessons[0].tasks
 assert.equal(examples.length,4)
 for(const [a,yes,no] of [
   [evidence,['dry','size'],['taste','dry']],
   [sentence,['b','and','r','verb'],['r','and','b','bad']],
   [triple,'add w2, w0, w0\nadd w0, w0, w2','add w0, w0, w0'],
   [dispatch,['check','send'],['check','wait']]
 ]){
   assert.ok(assess(a,yes).correct,a.id)
   assert.ok(!assess(a,no).correct,a.id)
 }
})
