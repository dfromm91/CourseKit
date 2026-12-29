export default function graphSelect({guard,whole,esc}){
  const edge=e=>[...e].sort().join('')
  function properties(a,response){
    const deg=Object.fromEntries(a.vertices.map(v=>[v,0])),parent=new Map(a.vertices.map(v=>[v,v]))
    const root=v=>parent.get(v)===v?v:root(parent.get(v))
    let cycle=false
    for(const e of response){
      deg[e[0]]++;deg[e[1]]++
      const u=root(e[0]),v=root(e[1])
      if(u===v)cycle=true
      else parent.set(u,v)
    }
    return {deg,cycle,components:new Set(a.vertices.map(root)).size}
  }
  function grade(a,got){
    if(!Array.isArray(got)||got.some(e=>typeof e!=='string'||!a.edges.includes(e))||new Set(got).size!==got.length)
      return {score:0,feedback:'Choose distinct edges from the permitted list.'}
    const {deg,cycle,components}=properties(a,got),r=a.rules
    if(r.edgeCount!==undefined&&got.length!==r.edgeCount)return {score:0,feedback:'Check the required number of edges.'}
    if(r.connected&&components!==1)return {score:0,feedback:'There are '+components+' connected components. Join the disconnected vertices.'}
    if(r.acyclic&&cycle)return {score:0,feedback:'A cycle remains. Remove an edge from a cycle.'}
    if(r.matching&&Object.values(deg).some(d=>d>1))return {score:0,feedback:'At least two selected edges share a vertex.'}
    if(r.degrees&&r.degrees.some(([v,n])=>deg[v]!==n))return {score:0,feedback:'Check the degree of each specified vertex.'}
    return true
  }
  function draw(a,got){
    const active=new Set(got)
    const xy=Object.fromEntries(a.vertices.map((v,i)=>{
      const angle=2*Math.PI*i/a.vertices.length-Math.PI/2
      return [v,[120+85*Math.cos(angle),120+85*Math.sin(angle)]]
    }))
    return ' <svg role="img" aria-label="Selected edges: '+esc(got.join(', ')||'none')+'" viewBox="0 0 240 240">'+
      a.edges.map(e=>'<line x1="'+xy[e[0]][0]+'" y1="'+xy[e[0]][1]+'" x2="'+xy[e[1]][0]+'" y2="'+xy[e[1]][1]+
        '" stroke="'+(active.has(e)?'var(--accent)':'var(--tone)')+'" stroke-width="'+(active.has(e)?5:1)+'" '+(active.has(e)?'':'stroke-dasharray="4 4" opacity=".5"')+'/>').join('')+
      a.vertices.map(v=>'<g transform="translate('+xy[v].join(' ')+')"><circle r="15" fill="var(--sheet)" stroke="var(--accent)" stroke-width="2"/><text y="5" text-anchor="middle" fill="var(--ink)">'+esc(v)+'</text></g>').join('')+'</svg>'
  }
  return {
    id:'graph.select',version:1,summary:'Construct a simple graph from permitted edges and check connectivity, cycles, matching and degrees.',
    fields:['vertices','edges','rules','answer'],
    validate(a){
      guard(Array.isArray(a.vertices)&&a.vertices.length>=2&&a.vertices.length<=10&&a.vertices.every(v=>typeof v==='string'&&/^[A-Z]$/.test(v))&&new Set(a.vertices).size===a.vertices.length,'use distinct uppercase vertices')
      guard(Array.isArray(a.edges)&&a.edges.length>=1&&a.edges.length<=45&&a.edges.every(e=>typeof e==='string'&&e.length===2&&e[0]!==e[1]&&a.vertices.includes(e[0])&&a.vertices.includes(e[1])&&edge(e)===e)&&new Set(a.edges).size===a.edges.length,'use unique sorted simple edges')
      const r=a.rules
      guard(r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).length&&Object.keys(r).every(k=>['connected','acyclic','matching','edgeCount','degrees'].includes(k))&&
        ['connected','acyclic','matching'].every(k=>r[k]===undefined||r[k]===true)&&
        (r.edgeCount===undefined||whole(r.edgeCount,0,a.edges.length))&&
        (r.degrees===undefined||(Array.isArray(r.degrees)&&r.degrees.length>0&&r.degrees.every(d=>Array.isArray(d)&&d.length===2&&a.vertices.includes(d[0])&&whole(d[1],0,a.vertices.length-1)))),'invalid graph constraints')
      guard(grade(a,a.answer)===true,'reference graph violates constraints')
    },
    render(a,box){
      box.innerHTML='<div class="graph-choice"><div class="diagram"></div><div class="edge-options">'+
        a.edges.map(e=>'<label><input type="checkbox" value="'+esc(e)+'"> '+esc(e)+'</label>').join('')+
        '</div></div><output role="status"></output>'
      const selected=()=>[...box.querySelectorAll(':checked')].map(n=>n.value)
      box.oninput=()=>{
        const got=selected(),props=properties(a,got)
        box.querySelector('.diagram').innerHTML=draw(a,got)
        box.querySelector('output').textContent=got.length+' selected edges · '+props.components+(props.components===1?' component':' components')+' · degrees '+a.vertices.map(v=>v+': '+props.deg[v]).join(' · ')
      }
      box.oninput()
      return selected
    },
    grade,
    example:{task:{q:'Build a spanning tree.',vertices:['A','B','C'],edges:['AB','AC','BC'],rules:{connected:true,acyclic:true},answer:['AB','BC'],why:'Connect all vertices without a cycle.'},
      accept:[['AB','BC'],['AC','BC'],['AB','AC']],reject:[['AB'],['AB','AC','BC'],['AB','AB'],['XY']],invalid:{answer:['AB']}}
  }
}
