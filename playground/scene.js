import {installGlass} from '../src/button.js'
import {pattern} from './pattern.js'

const passage=[
 'There is an hour before', 'the city wakes when', 'every window holds', 'a different sky.',
 'A train crosses the river.', 'For a moment, the water', 'carries two of everything.',
 'Then a little wind', 'comes down the street', 'and scatters the light.',
 'By the time I look up,', 'the first café is open.', 'Someone turns a page.',
 'The morning begins.'
]
const paper=document.querySelector('.paper')
const canvas=paper.querySelector('.scene')
const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
const button=paper.querySelector('#read')
const reverse=paper.querySelector('#reverse')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export const lens=installGlass(button,{source:canvas})
let scene='type', dark=false, playing=!reduced.matches, direction=1
let offset=1.7, drag=null, previous=0, raf=0, resumeAt=0
let w,h,spacing,font
const isType=()=>scene==='type'

function controls(){
 const pause=isType()&&playing
 const path=isType()?(pause?'M4 3h6v18H4zM14 3h6v18h-6z':'M5 2l16 10L5 22z'):'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z'
 const label=isType()?(pause?'Pause':'Play'):'Vitrum'
 button.querySelector('span').innerHTML=`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>${label}`
 reverse.hidden=!isType()
 reverse.textContent=direction===1?'↓ Scroll down':'↑ Scroll up'
}
function paint(){
 if(!w||!h)return
 const background=dark?'#111c35':'#e1eafc'
 ctx.fillStyle=background
 ctx.fillRect(0,0,w,h)
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 const first=Math.floor(offset-h/(2*spacing))
 for(let i=first;i<=offset+h/(2*spacing)+1;i++){
   const j=(i%passage.length+passage.length)%passage.length
   const y=h/2+(i-offset)*spacing
   const accent=[3,6,9,13].includes(j)
   ctx.font=(accent?'italic ':'')+font+'px Georgia,serif'
   ctx.fillStyle=accent?(dark?'#a4c4ff':'#3563b0'):(dark?'#eef2ff':'#233552')
   ctx.globalAlpha=Math.max(0,Math.min(1,Math.min(y,h-y)/(.27*h)))
   ctx.fillText(passage[j],w/2,y,w*.91)
 }
 ctx.globalAlpha=1
}
function draw(){
 w=canvas.clientWidth;h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,devicePixelRatio,Math.sqrt(3500000/(w*h)))
 canvas.width=Math.round(w*ratio)
 canvas.height=Math.round(h*ratio)
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 font=Math.min(w*.077,h*.085,50)
 spacing=font*1.26
 if(isType())paint()
 else pattern(ctx,scene,dark)
 lens.render()
}
function move(pixels){
 offset=(offset+pixels/spacing)%passage.length
 paint()
 lens.refresh()
}
function animate(now){
 if(previous&&now>resumeAt)move(direction*spacing*Math.min(now-previous,60)/2100)
 previous=now
 raf=requestAnimationFrame(animate)
}
function schedule(){
 cancelAnimationFrame(raf)
 previous=0
 if(isType()&&playing&&!drag&&!document.hidden)raf=requestAnimationFrame(animate)
}
export function choose(value){
 scene=paper.dataset.scene=value
 drag=null
 controls()
 draw()
 schedule()
}
export function toggleLight(){
 dark=paper.classList.toggle('vitrum-night')
 draw()
 return dark
}
button.onclick=()=>{
 if(!isType())return document.querySelector('#light').click()
 playing=!playing
 resumeAt=0
 controls()
 schedule()
}
reverse.onclick=()=>{
 direction*=-1
 playing=true
 resumeAt=0
 controls()
 schedule()
}
canvas.onpointerdown=e=>{
 if(!isType()||!e.isPrimary||e.button!==0)return
 drag={id:e.pointerId,y:e.clientY}
 canvas.setPointerCapture(e.pointerId)
 schedule()
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 move(drag.y-e.clientY)
 drag.y=e.clientY
}
canvas.onlostpointercapture=e=>{
 if(drag?.id!==e.pointerId)return
 drag=null
 resumeAt=performance.now()+900
 schedule()
}
canvas.addEventListener('wheel',e=>{
 if(!isType()||e.ctrlKey||!e.deltaY)return
 e.preventDefault()
 move(e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?h:1))
 resumeAt=performance.now()+900
},{passive:false})
reduced.addEventListener('change',()=>{
 playing=!reduced.matches
 controls()
 schedule()
})
document.addEventListener('visibilitychange',schedule)
new ResizeObserver(draw).observe(canvas)
choose(scene)
