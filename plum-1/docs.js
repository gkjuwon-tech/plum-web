const menu=document.querySelector('#menu')
const links=[...document.querySelectorAll('#contents a')]
const sections=links.map(link=>document.querySelector(link.hash))
function toggle(open){
  menu.setAttribute('aria-expanded',open)
  menu.textContent=open?'On this page −':'On this page ＋'
}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
links.forEach(link=>link.onclick=()=>toggle(false))
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
let current=-1
function update(){
  let index=0
  sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<120)index=i})
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)index=sections.length-1
  if(current===index)return
  links[current]?.removeAttribute('aria-current')
  links[index].setAttribute('aria-current','location')
  current=index
}
addEventListener('scroll',update,{passive:true})
update()
const tabs=[...document.querySelectorAll('.switch button')]
function select(i){
  tabs.forEach((button,n)=>button.setAttribute('aria-pressed',i===n))
  document.querySelectorAll('#samples pre').forEach((block,n)=>block.hidden=i!==n)
}
tabs.forEach((button,i)=>button.onclick=()=>select(i))
select(0)
document.querySelectorAll('pre').forEach(block=>{
  const button=document.createElement('button')
  button.className='copy'
  button.textContent='Copy'
  button.onclick=async()=>{
    const code=block.querySelector('code')
    try{
      await navigator.clipboard.writeText(code.textContent)
      button.textContent='Copied'
    }catch{
      const r=document.createRange()
      r.selectNodeContents(code)
      getSelection().removeAllRanges()
      getSelection().addRange(r)
      button.textContent='Selected'
    }
    setTimeout(()=>button.textContent='Copy',1600)
  }
  block.prepend(button)
})
