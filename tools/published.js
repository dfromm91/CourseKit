// The same selection drives the hosted catalog and the standalone player.
// Courses outside this list can still be checked or built by explicit path.
export const publicIds=['academy','discrete','linear-algebra']
export const publicInputs=publicIds.map(id=>'courses/'+id+'.json')
export function verifySelection(courses){
 if(courses.length!==publicIds.length||courses.some((c,i)=>c.id!==publicIds[i]))
  throw Error('Published course IDs must match tools/published.js in order.')
 return courses
}
