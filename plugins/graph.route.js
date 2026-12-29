export default function route({guard,whole,isText,esc}){
  const node=s=>isText(s)&&s.length<=24&&!s.includes(',')
  function costs(a){
    const d=new Map(a.nodes.map(n=>[n,Infinity]))
    d.set(a.start,0)
    for(let i=1;i<a.nodes.length;i++)for(const [u,v,w] of a.edges){
      d.set(v,Math.min(d.get(v),d.get(u)+w))
      if(!a.directed)d.set(u,Math.min(d.get(u),d.get(v)+w))
    }
    return d.get(a.end)
  }
  function grade(a,got){
    if(typeof got!=='string'||got.length>512)return false
    const path=got.split(',').map(s=>s.trim())
    if(path.length<2||path.length>a.nodes.length||new Set(path).size!==path.length||path[0]!==a.start||path.at(-1)!==a.end||path.some(x=>!a.nodes.includes(x)))return {score:0,feedback:'Start at '+a.start+', end at '+a.end+', and list distinct vertices separated by commas.'}
    let total=0
    for(let i=1;i<path.length;i++){
      const e=a.edges.find(([u,v])=>u===path[i-1]&&v===path[i]||!a.directed&&v===path[i-1]&&u===path[i])
      if(!e)return {score:0,feedback:'No permitted edge from '+path[i-1]+' to '+path[i]+'.'}
      total+=e[2]
    }
    const limit=a.shortest?costs(a):a.maxCost
    return total<=limit?true:{score:0,feedback:'This route costs '+total+'. Look for a less expensive route.'}
  }
  return {
    id:'graph.route',version:1,summary:'Find a simple directed or undirected weighted path under a budget or with minimum total cost.',
    fields:['nodes','edges','start','end','directed','shortest','maxCost','answer'],
    authoring:{tags:['math','algorithms','logistics','engineering','business'],usage:'nodes 2–15 distinct non-comma labels; edges 1–100 unique [from,to,positive integer cost ≤100000] triples. directed optional false. Set exactly one of shortest:true or maxCost (positive integer ≤1500000). start/end distinct. answer is verified comma-separated witness, not a unique solution. No vertex revisits.'},
    validate(a){
      guard(Array.isArray(a.nodes)&&whole(a.nodes.length,2,15)&&a.nodes.every(s=>node(s)&&s.trim()===s)&&new Set(a.nodes).size===a.nodes.length&&a.nodes.includes(a.start)&&a.nodes.includes(a.end)&&a.start!==a.end,'invalid vertices or endpoints')
      guard(a.directed===undefined||typeof a.directed==='boolean','directed must be Boolean')
      guard(Array.isArray(a.edges)&&whole(a.edges.length,1,100)&&a.edges.every(e=>Array.isArray(e)&&e.length===3&&a.nodes.includes(e[0])&&a.nodes.includes(e[1])&&e[0]!==e[1]&&whole(e[2],1,100000)),'invalid weighted edges')
      guard(new Set(a.edges.map(e=>JSON.stringify(a.directed?e.slice(0,2):e.slice(0,2).sort()))).size===a.edges.length,'duplicate edge')
      guard((a.shortest===true&&a.maxCost===undefined)||(a.shortest===undefined&&whole(a.maxCost,1,1500000)),'choose shortest or maxCost')
      guard(grade(a,a.answer)===true,'reference route does not meet the constraints')
    },
    render(a,box){
      box.innerHTML='<p>'+esc(a.start)+' → '+esc(a.end)+' · '+(a.shortest?'Minimum cost':'Cost at most '+a.maxCost)+'</p><div class="table-scroll"><table class="practice-table"><thead><tr><th scope="col">From</th><th scope="col">To</th><th scope="col">Cost</th></tr></thead><tbody>'+a.edges.map(([u,v,w])=>'<tr><td>'+esc(u)+'</td><td>'+esc(v)+'</td><td>'+w+'</td></tr>').join('')+'</tbody></table></div><label class="field">Route (comma-separated vertices; '+(a.directed?'directed':'two-way')+' edges)<input class="answer" maxlength="512" placeholder="'+esc(a.start)+', …, '+esc(a.end)+'"></label>'
      return ()=>box.querySelector('input').value
    },grade,
    example:{task:{q:'Find a cheapest route from A to D.',nodes:['A','B','C','D'],edges:[['A','B',2],['B','D',3],['A','C',1],['C','D',4],['A','D',7]],start:'A',end:'D',shortest:true,answer:'A,B,D',why:'Both indirect routes cost five.'},accept:['A,B,D','A, C, D'],reject:['A,D','D,A','A,B,C,D','A,B,A,C,D',null],invalid:{answer:'A,D'}}
  }
}
