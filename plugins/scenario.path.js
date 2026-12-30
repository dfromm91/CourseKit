export default function scenario({guard,isText,whole,esc}){
 const id=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(v)
 const fields=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k))
 function validate(a){
  guard(Array.isArray(a.scenes)&&whole(a.scenes.length,3,16),'Use 3–16 scenes including at least two endings.')
  const nodes=new Map()
  for(const s of a.scenes){
   guard(id(s?.id)&&!nodes.has(s.id),'Each scene needs a unique lowercase ID.')
   guard(isText(s.text)&&s.text.length<=600,'Write up to 600 characters for '+s.id+'.')
   nodes.set(s.id,s)
  }
  guard(nodes.has(a.start),'Choose an existing starting scene.')
  for(const s of a.scenes){
   if(Object.hasOwn(s,'pass')){
    guard(fields(s,['id','text','pass'])&&typeof s.pass==='boolean','An ending has only id, text and boolean pass.')
    continue
   }
   guard(fields(s,['id','text','choices'])&&Array.isArray(s.choices)&&whole(s.choices.length,2,5),'Give '+s.id+' 2–5 choices.')
   const ids=new Set(),labels=new Set()
   for(const c of s.choices){
    guard(fields(c,['id','label','feedback','next'])&&id(c.id)&&!ids.has(c.id),'Each choice in '+s.id+' needs a unique ID.')
    guard(isText(c.label)&&c.label.length<=140&&!labels.has(c.label.trim()),'Write distinct choice labels up to 140 characters in '+s.id+'.')
    guard(isText(c.feedback)&&c.feedback.length<=300,'Write feedback up to 300 characters for '+s.id+' / '+c.id+'.')
    guard(nodes.has(c.next),'Choose a destination for '+s.id+' / '+c.id+'.')
    ids.add(c.id);labels.add(c.label.trim())
   }
  }
  const pending=new Set(),done=new Set()
  function visit(key){
   if(done.has(key))return
   guard(!pending.has(key),'The path loops back to '+key+'. Choose a later scene or an ending.')
   pending.add(key)
   for(const c of nodes.get(key).choices||[])visit(c.next)
   pending.delete(key)
   done.add(key)
  }
  visit(a.start)
  for(const k of nodes.keys())guard(done.has(k),'Connect '+k+' to the starting path or remove it.')
  guard(a.scenes.some(s=>s.pass===true)&&a.scenes.some(s=>s.pass===false),'Include both a passing ending and a retry ending.')
 }
 // Walk only authored transitions. Neither the UI nor the response supplies a score.
 function replay(a,ids){
  if(!Array.isArray(ids)||ids.length>=a.scenes.length)return null
  let scene=a.scenes.find(s=>s.id===a.start)
  const path=[]
  for(const key of ids){
   const edge=scene.choices?.find(c=>c.id===key)
   if(!edge)return null
   path.push(edge)
   scene=a.scenes.find(s=>s.id===edge.next)
  }
  return {scene,path}
 }
 function reference(a){
  const queue=[[a.start,[]]],visited=new Set()
  for(const [id,steps] of queue){
   if(visited.has(id))continue
   visited.add(id)
   const s=a.scenes.find(x=>x.id===id)
   if(s.pass)return steps
   for(const c of s.choices||[])queue.push([c.next,[...steps,c.id]])
  }
 }
 return {
  id:'scenario.path',version:1,summary:'Navigate a branching scenario with decisions, feedback and endings.',
  fields:['start','scenes'],
  authoring:{tags:['troubleshooting','business','branching','decision','customer service','role play'],usage:'start is a scene ID. scenes: 3–16 reachable, acyclic {id,text,choices:[{id,label,next,feedback}]} or {id,text,pass:boolean} endings. Include pass and retry endings. Use 2–5 choices per decision, next = scene ID. IDs unique per list, ^[a-z][a-z0-9-]{0,31}$. Text ≤600, distinct labels ≤140, feedback ≤300 characters.'},
  validate,reference,
  grade(a,value){
   const result=replay(a,value)
   if(!result||result.scene.choices)return false
   return result.scene.pass?true:{score:0,feedback:result.scene.text+' Restart to try another route.'}
  },
  render(a,box){
   const ids=[]
   function show(){
    const {scene,path}=replay(a,ids)
    box.innerHTML=`<section class="ck-scenario">
     ${path.length?`<details><summary>Review decisions (${path.length})</summary><ol>${path.map(c=>`<li><strong>${esc(c.label)}</strong><p>${esc(c.feedback)}</p></li>`).join('')}</ol></details>`:''}
     <div tabindex="-1" class="scene-prompt">
      <div class="eyebrow">${scene.choices?'Decision '+(path.length+1):'Outcome'}</div>
      ${path.length?`<p class="scene-reply">${esc(path.at(-1).feedback)}</p>`:''}
      <strong>${esc(scene.text)}</strong>
     </div>
     ${scene.choices?scene.choices.map(c=>`<button type="button" class="choice" data-route="${c.id}">${esc(c.label)}</button>`).join(''):'<p>Choose Check answer to submit this path.</p>'}
     ${ids.length?'<button type="button" data-restart>Restart scenario</button>':''}
    </section>`
   }
   box.onclick=e=>{
    const button=e.target.closest('button')
    if(!button||button.disabled)return
    if(button.hasAttribute('data-restart'))ids.length=0
    else if(button.dataset.route)ids.push(button.dataset.route)
    else return
    show()
    box.dispatchEvent?.(new Event('input',{bubbles:true}))
    box.querySelector('.scene-prompt').focus()
   }
   show()
   return ()=>{
    guard(!replay(a,ids).scene.choices,'Finish the scenario before checking your answer.')
    return ids.slice()
   }
  },
  example:{
   task:{q:'Help a reader find a missing download.',start:'ask',scenes:[
    {id:'ask',text:'A reader saved a lesson but cannot find it. What do you do first?',choices:[
     {id:'look',label:'Check the browser’s download list',next:'found',feedback:'The entry shows a completed download.'},
     {id:'redo',label:'Download more copies',next:'retry',feedback:'The reader now has several copies.'}]},
    {id:'found',text:'The file is listed. What next?',choices:[
     {id:'show',label:'Show the file in its folder',next:'open',feedback:'The reader sees the saved location.'},
     {id:'guess',label:'Guess a different folder',next:'retry',feedback:'The guessed location is empty.'}]},
    {id:'open',text:'The reader can now reopen the lesson.',pass:true},
    {id:'retry',text:'The location is still unknown. Use the completed download entry.',pass:false}],
    why:'The download list records the location of the actual file.'},
   accept:[['look','show']],reject:[[],['look'],['redo'],['look','guess'],['look','show','extra'],['show'],null],
   invalid:{start:'unknown'}
  }
 }
}
