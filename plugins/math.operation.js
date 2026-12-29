export default function operation({guard,whole}){
  const validRange=r=>Array.isArray(r)&&r.length===2&&whole(r[0],-1000,1000)&&whole(r[1],r[0],1000)
  const signs={add:'+',subtract:'−',multiply:'×',divide:'÷'}
  function pick(range,seed,salt){return range[0]+((seed+salt)*48271%2147483647)%(range[1]-range[0]+1)}
  return {
    id:'math.operation',version:1,summary:'Seeded integer arithmetic with configurable operands and exact division.',
    fields:['operation','left','right'],view:'input',
    authoring:{tags:['math','general','science'],usage:'operation add|subtract|multiply|divide. left/right inclusive [min,max] integer ranges within ±1000. For divide, left is the quotient range; right is a positive divisor range; displayed dividend=left×right. q must contain {x} and {y}; both substituted. Answer is computed and variants deterministic.'},
    validate(a){
      guard(Object.hasOwn(signs,a.operation)&&validRange(a.left)&&validRange(a.right)&&
       (a.operation!=='divide'||a.right[0]>0)&&a.q.includes('{x}')&&a.q.includes('{y}'),'valid operation, ranges and {x}/{y} placeholders required')
    },
    generate(a,seed){
      let x=pick(a.left,seed,17),y=pick(a.right,Math.floor(seed/Math.max(1,a.left[1]-a.left[0]+1)),71)
      const answer=a.operation==='add'?x+y:a.operation==='subtract'?x-y:a.operation==='multiply'?x*y:x
      if(a.operation==='divide')x*=y
      return {q:a.q.replaceAll('{x}',x).replaceAll('{y}',y),answer,why:a.why+' '+x+' '+signs[a.operation]+' '+y+' = '+answer+'.'}
    },
    grade(a,v){return ['string','number'].includes(typeof v)&&String(v).length<=32&&/^[+-]?\d+$/.test(String(v).trim())&&Number(v)===a.answer},
    example:{task:{q:'What is {x} ÷ {y}?',operation:'divide',left:[4,4],right:[3,3],why:'Find the exact quotient.'},accept:['4',4],reject:['12','4.5','',null],invalid:{right:[0,3]}}
  }
}
