export default function congruence({guard,whole}){
  const mod=(a,m)=>((a%m)+m)%m
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a)
  function grade(a,v){
    if(typeof v==='string'){
      if(!/^[+-]?\d{1,8}$/.test(v.trim()))return {score:0,feedback:'Enter one integer.'}
      v=Number(v)
    }
    if(!whole(v,a.min,a.max))return {score:0,feedback:'Choose an integer in ['+a.min+', '+a.max+'].'}
    for(const [op,m,r] of a.rules){
      if(op==='mod'&&mod(v,m)!==mod(r,m))return {score:0,feedback:'Recheck the remainder modulo '+m+'.'}
      if(op==='coprime'&&gcd(v,m)!==1)return {score:0,feedback:'The greatest common divisor with '+m+' must be 1.'}
    }
    return true
  }
  return {
    id:'math.congruence',version:1,summary:'Find any integer satisfying several residue or coprimality constraints.',
    view:'input',fields:['min','max','rules','answer'],
    validate(a){
      guard(whole(a.min,-1000000,1000000)&&whole(a.max,a.min,1000000)&&Array.isArray(a.rules)&&
        a.rules.length>=1&&a.rules.length<=8&&a.rules.every(r=>Array.isArray(r)&&
          whole(r[1],2,1000000)&&((r[0]==='mod'&&r.length===3&&whole(r[2],-1000000,1000000))||
          (r[0]==='coprime'&&r.length===2))),'invalid bounds or rules')
      guard(grade(a,a.answer)===true,'provide a valid integer witness')
    },
    grade,
    example:{task:{q:'Find an odd multiple of 3 from 1 to 20.',min:1,max:20,rules:[['mod',2,1],['mod',3,0]],answer:3,why:'Any of 3, 9 or 15 works.'},
      accept:[3,'9',15],reject:[6,21,'1.5','',null],invalid:{answer:6}}
  }
}
