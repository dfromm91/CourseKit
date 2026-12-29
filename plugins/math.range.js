export default function range({guard,whole}){
  const finite=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1e12
  const number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d{1,3})?$/i
  function grade(a,v){
    if(!['number','string'].includes(typeof v)||String(v).length>40||!number.test(String(v).trim()))return false
    const n=Number(v)
    if(!finite(n)||a.integer&&!Number.isSafeInteger(n))return {score:0,feedback:a.integer?'Enter a whole number.':'Enter a finite number.'}
    return (a.min===undefined||(a.openMin?n>a.min:n>=a.min))&&(a.max===undefined||(a.openMax?n<a.max:n<=a.max))?true:{score:0,feedback:'Check each bound and whether the endpoint itself is allowed.'}
  }
  return {
    id:'math.range',version:1,summary:'Find a number meeting inclusive or exclusive bounds; optional integer constraint.',
    fields:['min','max','openMin','openMax','integer','answer'],view:'input',
    authoring:{tags:['math','science','finance','engineering'],usage:'At least min or max is required; either may be omitted for an unbounded side. openMin/openMax default false (inclusive). integer defaults false. answer is a numeric witness satisfying the constraints.'},
    validate(a){
      guard((a.min!==undefined||a.max!==undefined)&&[a.min,a.max].every(n=>n===undefined||finite(n))&&
       [a.openMin,a.openMax,a.integer].every(v=>v===undefined||typeof v==='boolean')&&
       (!a.openMin||a.min!==undefined)&&(!a.openMax||a.max!==undefined)&&finite(a.answer)&&grade(a,a.answer)===true,'invalid bounds or reference number')
    },grade,
    example:{task:{q:'Choose an integer strictly between 2 and 8.',min:2,max:8,openMin:true,openMax:true,integer:true,answer:4,why:'Any of 3 through 7 is valid.'},accept:[3,'4',7],reject:[2,8,4.5,'NaN',null],invalid:{max:3,openMax:true}}
  }
}
