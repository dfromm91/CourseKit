export default function fraction({guard,isText}){
  function pair(s){
    if(!isText(s))return
    const m=/^([+-]?\d{1,6})\s*\/\s*([+-]?\d{1,6})$/.exec(s.trim())
    if(m&&Number(m[2])!==0)return [Number(m[1]),Number(m[2])]
  }
  return {
    id:'math.fraction',version:1,summary:'Accept any equivalent fraction written as a/b.',
    view:'input',fields:['answer'],
    validate(a){guard(pair(a.answer),'use an integer fraction with a nonzero denominator')},
    grade(a,value){
      const got=pair(value)
      if(!got)return {score:0,feedback:'Use a/b with up to six digits per integer and a nonzero denominator.'}
      const [n,d]=pair(a.answer)
      return n*got[1]===got[0]*d
    },
    example:{
      task:{q:'Write one half as a fraction.',answer:'1/2',why:'Both parts scale together.'},
      accept:['1/2','2/4',' -3 / -6 '],reject:['1/0','1/3','-1/2','0.5','',null],invalid:{answer:'1/0'}
    }
  }
}
