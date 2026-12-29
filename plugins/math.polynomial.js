export default function polynomial({guard,isText}){
  // Closed parser for sums of signed integer terms, not general expression evaluation.
  function parse(s){
    guard(isText(s)&&s.length<=256,'Enter a polynomial up to 256 characters.')
    s=s.trim().replaceAll(' ', '').replaceAll('\t','')
    guard(/^[0-9xX^*+-]+$/.test(s),'Use integer terms like 2x^2 - 3x + 1.')
    if(!/^[+-]/.test(s))s='+'+s
    const terms=s.match(/[+-][^+-]+/g)||[]
    guard(terms.join('')===s&&terms.length<=20,'Use at most 20 signed terms.')
    const c=Array(9).fill(0)
    for(const term of terms){
      const m=/^([+-])(?:(\d{1,6})|(?:(\d{1,6})\*?)?x(?:\^([0-8]))?)$/i.exec(term)
      guard(m,'Each term must be an integer, x, or a coefficient times x^0–x^8.')
      const exp=m[2]!==undefined?0:Number(m[4]??1)
      c[exp]+=(m[1]==='-'?-1:1)*Number(m[2]??m[3]??1)
    }
    return c
  }
  return {
    id:'math.polynomial',version:1,summary:'Compare expanded single-variable integer polynomials exactly, regardless of term order or like terms.',
    fields:['answer'],view:'input',
    authoring:{tags:['math','algebra','science'],usage:'answer is an expanded polynomial string in x (integer coefficients with ≤6 digits per term; exponent 0–8, ≤20 terms). Learner may reorder and combine like terms. Supports optional * and spaces, not parentheses, multiplication of polynomials, division or general symbolic equivalence.'},
    validate(a){parse(a.answer)},
    grade(a,v){
      try{const got=parse(v);return parse(a.answer).every((c,i)=>c===got[i])}
      catch(e){return {score:0,feedback:e.message}}
    },
    example:{task:{q:'Expand (x + 2)(x + 3). Give a sum of terms.',answer:'x^2+5x+6',why:'Multiply all four terms and combine like terms.'},accept:['6+5x+x^2','x^2+2x+3x+6','1*x^2+5*x+6'],reject:['x^2+6x+5','(x+2)(x+3)','x^9','alert(1)',null],invalid:{answer:'x^50'}}
  }
}
