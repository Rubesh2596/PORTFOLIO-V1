const links=[...document.querySelectorAll('nav a')]
const panels=links.map(a=>document.querySelector(a.hash))
let active=-1
function markSection(){
const line=document.querySelector('header').offsetHeight+innerHeight*.32
let index=panels.findLastIndex(panel=>panel.getBoundingClientRect().top<=line)
if(index===active)return
active=index
links.forEach((link,i)=>{if(i===index)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})
}
addEventListener('scroll',markSection,{passive:true})
addEventListener('resize',markSection)
document.querySelector('.logo').onclick=()=>toggle(false)
markSection()
