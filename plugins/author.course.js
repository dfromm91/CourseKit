export default function author({guard,isText,compile,instance,assess}){
  const inputs=['choice','multi','text','cloze','number','match','order']
  function build(raw){
    guard(isText(raw),'Use up to 5,000 characters of JSON.')
    const d=JSON.parse(raw)
    guard(d&&typeof d==='object'&&inputs.includes(d.task?.type),'Choose a fixed exercise type from the list.')
    guard(Object.hasOwn(d,'pass')&&Object.hasOwn(d,'fail'),'Provide both pass and fail responses.')
    const lesson={id:'intro',title:d.title,goal:d.goal,body:d.body,tasks:[{...d.task,id:'check'}]}
    const source={format:1,id:d.id,title:d.title,description:d.goal,version:1,level:'Beginner',
      author:'Learner',rights:'Personal project',category:'Workshop',minutes:3,
      units:[{id:'one',title:'Practice',lessons:[lesson]}]}
    const course=compile(source)
    const a=instance(course.lessons[0].tasks[0],0)
    for(const key of ['pass','fail']){
      const v=d[key]
      if(a.type==='choice')guard(Number.isInteger(v)&&v>=0&&v<a.options.length,key+' must be an available option index.')
      if(a.type==='multi')guard(Array.isArray(v)&&v.length&&new Set(v).size===v.length&&v.every(i=>Number.isInteger(i)&&i>=0&&i<a.options.length),key+' needs distinct option indices.')
      if(a.type==='number')guard(Number.isFinite(v),key+' must be a JSON number.')
      if(['text','cloze'].includes(a.type))guard(isText(v),key+' needs a nonempty string.')
      if(['order','match'].includes(a.type))guard(Array.isArray(v)&&v.length===a.answer.length&&v.every(s=>a.answer.includes(s))&&new Set(v).size===v.length,key+' needs a permutation of the entries.')
    }
    guard(assess(a,d.pass).correct,'The pass example was rejected. Compare it with the key and type.')
    guard(!assess(a,d.fail).correct,'The fail example passed. Try a plausible wrong response outside the accepted answers.')
    return course
  }
  const solution=JSON.stringify({id:'tiles',title:'Tiles',goal:'Double a quantity.',body:'Add two equal amounts.',
    task:{type:'number',q:'Double 4.',answer:8,why:'4 + 4 = 8.'},pass:8,fail:7})
  const starter=solution.replace('"answer":8','"answer":0')
  return {
    id:'author.course',version:1,summary:'Build one portable lesson and run positive and negative tests through its real grader.',
    fields:['starter','answer'],
    validate(a){
      guard(isText(a.starter),'expected a draft')
      build(a.answer)
      let valid=true
      try{build(a.starter)}catch{valid=false}
      guard(!valid,'draft must require a change')
    },
    render(a,box){
      box.innerHTML='<label class="editor">Your mini-course<textarea rows="17" spellcheck="false" autocomplete="off"></textarea></label><small>Types · '+inputs.join(', ')+'</small><div class="workbar"><button type="button">Test draft</button><button type="button">Reset draft</button></div><output role="status"></output><details hidden><summary>Inspect compiled package</summary><pre></pre></details>'
      const area=box.querySelector('textarea'),out=box.querySelector('output'),details=box.querySelector('details')
      const [test,reset]=box.querySelectorAll('button')
      area.value=a.starter
      area.oninput=()=>{out.textContent='';details.hidden=true}
      reset.onclick=()=>{area.value=a.starter;area.oninput();area.focus()}
      test.onclick=()=>{
        try{
          const c=build(area.value)
          details.querySelector('pre').textContent=JSON.stringify(c,null,2)
          details.hidden=false
          out.textContent='✓ Compiled · pass accepted · fail rejected. Check your answer to unlock the download.'
        }catch(e){out.textContent='Draft check · '+e.message.slice(0,240)}
      }
      return ()=>area.value
    },
    grade(a,raw){
      try{build(raw);return true}
      catch(e){return {score:0,feedback:e.message.slice(0,240)}}
    },
    artifact(a,raw){return build(raw)},
    example:{task:{q:'Make a lesson.',starter,answer:solution,why:'Both tests passed.'},
      accept:[solution],reject:[starter,'{}',solution.replace('"fail":7','"fail":8')],invalid:{answer:'{}'}}
  }
}
