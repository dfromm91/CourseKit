export default function dependencies({guard,whole,isText,esc}){
  function sorted(a){
    const order=[]
    while(order.length<a.steps.length){
      const next=a.steps.find(s=>!order.includes(s)&&a.before.filter(e=>e[1]===s).every(([p])=>order.includes(p)))
      guard(next!==undefined,'dependency cycle')
      order.push(next)
    }
    return order
  }
  return {
    id:'sequence.dependencies',version:1,summary:'Order steps respecting a partial order; accept any topological ordering.',
    fields:['steps','before'],
    authoring:{tags:['general','programming','logic','cooking','business'],usage:'steps: 2–12 distinct labels (≤120 characters). before: 1–60 unique [earlierLabel,laterLabel] pairs. No cycles, distinct endpoints; unrelated steps may appear in either order. Reference is calculated. Grade verifies a permutation and every dependency.'},
    validate(a){
      guard(Array.isArray(a.steps)&&whole(a.steps.length,2,12)&&a.steps.every(s=>isText(s)&&s.length<=120)&&new Set(a.steps).size===a.steps.length&&
        Array.isArray(a.before)&&whole(a.before.length,1,60)&&a.before.every(e=>Array.isArray(e)&&e.length===2&&e[0]!==e[1]&&e.every(s=>a.steps.includes(s)))&&new Set(a.before.map(e=>JSON.stringify(e))).size===a.before.length,'invalid steps or dependency pairs')
      sorted(a)
    },
    reference:sorted,
    render(a,box){
      box.innerHTML=a.steps.map((_,i)=>'<label class="row">Step '+(i+1)+'<select class="answer"><option value="">Choose…</option>'+a.steps.slice().sort().map(s=>'<option>'+esc(s)+'</option>').join('')+'</select></label>').join('')
      return ()=>[...box.querySelectorAll('select')].map(x=>x.value)
    },
    grade(a,v){
      if(!Array.isArray(v)||v.length!==a.steps.length||new Set(v).size!==a.steps.length||!v.every(s=>a.steps.includes(s)))return {score:0,feedback:'Use every step exactly once.'}
      const bad=a.before.find(([x,y])=>v.indexOf(x)>v.indexOf(y))
      return bad?{score:0,feedback:bad[0]+' must come before '+bad[1]+'.'}:true
    },
    example:{task:{q:'Order the workflow: approve after review, publish after approve, and collect data before review. Archive may happen at any point.',steps:['collect','review','approve','publish','archive'],before:[['collect','review'],['review','approve'],['approve','publish']],why:'Follow the dependency chain; archive is independent in this example.'},accept:[['collect','review','approve','publish','archive'],['archive','collect','review','approve','publish']],reject:[['publish','collect','review','approve','archive'],['collect','review','approve','publish','publish'],null],invalid:{before:[['collect','review'],['review','collect']]}}
  }
}
