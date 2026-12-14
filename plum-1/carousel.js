const main = document.querySelector('main')
const strip = document.querySelector('.strip')
const counter = document.querySelector('output')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const portrait = matchMedia('(max-width:700px) and (orientation:portrait)')
// x, width and height measured from the approved 1585 x 992 artboard.
const desktop = [[0,73,201],[82,146,319],[235,160,492],[403,118,663],
  [527,274,663],[808,176,587],[992,115,587],[1116,150,418],[1273,102,285]]
const mobile = [[-320,100,260],[-215,100,350],[0,110,432],[126,225,561],
  [367,641,663],[1024,225,540],[1265,110,375],[1450,110,262],[1575,95,200]]
const mod = n => (n%9+9)%9
const cards = Array.from(strip.children)
const sources = cards.map(img=>img.src)
const edge = new Image()
edge.alt=''
strip.append(edge)
cards.push(edge)
main.classList.add('ready')
let offset=0, target=0, frame=0, last=0
function draw(){
  const range=main.offsetHeight-main.firstElementChild.offsetHeight
  const progress=range>0?Math.min(9,Math.max(0,scrollY/range*9)):0
  const step=Math.floor(progress)
  const t=Math.max(0,Math.min(1,(progress-step-.16)/.68))
  const pos=step+t*t*(3-2*t)+offset
  const base=Math.floor(pos), f=pos-base
  const slots=portrait.matches?mobile:desktop
  const mix=(a,b)=>a+(b-a)*f
  cards.forEach((img,i)=>{
    const a=slots[i]||[1384,0,160]
    const b=slots[i-1]||[0,0,140]
    const id=mod(base+i)
    if(img.dataset.id!==String(id)){
      img.src=sources[id]
      img.dataset.id=id
    }
    img.style.left=mix(a[0],b[0])/13.75+'%'
    img.style.width=mix(a[1],b[1])/13.75+'%'
    img.style.height=mix(a[2],b[2])/6.63+'%'
  })
  const text='0'+(mod(Math.round(pos))+1)+' / 09'
  if(counter.textContent!==text) counter.textContent=text
}
function animate(now){
  const dt=Math.min(50,now-last)
  last=now
  offset+=(target-offset)*(1-Math.exp(-dt/85))
  if(reduced.matches||Math.abs(target-offset)<.001) offset=target
  draw()
  frame=offset===target?0:requestAnimationFrame(animate)
}
function advance(n){
  target+=n
  if(!frame) frame=requestAnimationFrame(animate)
}
document.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>advance(i?1:-1))
document.querySelector('.gallery').onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    advance(e.key==='ArrowLeft'?-1:1)
  }
}
let start
strip.onpointerdown=e=>{
  start=e.clientX
  strip.setPointerCapture(e.pointerId)
}
strip.onpointerup=e=>{
  const dx=start-e.clientX
  if(Math.abs(dx)>32) advance(Math.sign(dx))
}
addEventListener('scroll',draw,{passive:true})
addEventListener('resize',draw)
reduced.addEventListener('change',draw)
draw()
