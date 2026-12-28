export default function palindrome({guard,whole}){
  return {
    id:'text.palindrome',version:1,summary:'Accept any palindromic word of a minimum length.',
    view:'input',fields:['minimum'],
    validate(a){guard(whole(a.minimum,2,30),'minimum must be an integer from 2 to 30')},
    grade(a,value){
      if(typeof value!=='string'||!/^[a-z]+$/i.test(value.trim()))return false
      const word=value.trim().toLowerCase()
      if(word.length<a.minimum)return {score:0,feedback:'Try a longer word.'}
      return word===[...word].reverse().join('')
    },
    example:{
      task:{q:'Enter a palindrome with at least five letters.',minimum:5,why:'Read the same letters backward.'},
      accept:['Level','radar','racecar'],reject:['sunset','eye','a b a',null],invalid:{minimum:0}
    }
  }
}
