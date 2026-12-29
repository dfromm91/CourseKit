export default function aggregate({guard,whole}){
  const operations=['sum','mean','median','min','max','range','count']
  function expected(a){
    const sorted=[...a.values].sort((x,y)=>x-y),n=sorted.length,sum=sorted.reduce((x,y)=>x+y,0)
    return {sum,mean:sum/n,median:n%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2,min:sorted[0],max:sorted[n-1],range:sorted[n-1]-sorted[0],count:n}[a.operation]
  }
  return {
    id:'data.aggregate',version:1,summary:'Compute a statistic from supplied data values; answer is derived automatically.',
    fields:['values','operation','tolerance'],view:'input',
    authoring:{tags:['statistics','math','science','business'],usage:'values: 1–100 finite numbers within ±1,000,000. operation sum|mean|median|min|max|range|count. Optional nonnegative tolerance (default 0). {values} placeholder required in q; replaced by comma-separated values. No answer key needed.'},
    validate(a){
      guard(Array.isArray(a.values)&&whole(a.values.length,1,100)&&a.values.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1000000)&&operations.includes(a.operation)&&a.q.includes('{values}')&&(a.tolerance===undefined||typeof a.tolerance==='number'&&Number.isFinite(a.tolerance)&&a.tolerance>=0&&a.tolerance<=1000000),'invalid statistic, sample or tolerance')
    },
    generate(a){return {q:a.q.replaceAll('{values}',a.values.join(', ')),answer:expected(a)}},
    reference:a=>String(expected(a)),
    grade(a,v){
      return ['string','number'].includes(typeof v)&&String(v).length<=40&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d{1,3})?$/i.test(String(v).trim())&&Math.abs(Number(v)-expected(a))<=(a.tolerance??0)+Number.EPSILON*8*Math.abs(expected(a))
    },
    example:{task:{q:'Find the median of {values}.',values:[9,2,5,1],operation:'median',why:'Sort the values; average the middle two.'},accept:[3.5,'3.50'],reject:[5,2,'',null],invalid:{operation:'mode'}}
  }
}
