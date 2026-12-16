import {original} from '../src/button.js'
import {lens,choose,toggleLight} from './scene.js'
import {pattern} from './pattern.js'

const $=s=>document.querySelector(s)
const paths={
 code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 close:'M5 5l14 14M19 5 5 19',
 moon:'M20.8 14a9 9 0 0 1-11-11A9.2 9.2 0 1 0 20.8 14Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
 copy:'M9 9h12v12H9zM15 5V3H3v12h2',
 refraction:'M3 5l9 7 9 3M3 12h18M12 2v3m0 3v8m0 3v3',
 thickness:'M7 3Q0 12 7 21M17 3q7 9 0 18M7 12h10m-7-3-3 3 3 3m4-6 3 3-3 3',
 magnification:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6m-3-3v6',
 dispersion:'M2 18 12 3l10 15zM2 18l12-9m-12 9 15-5',
 shine:'M10 3Q10 12 2 13q8 1 8 9 1-8 9-9-8-1-9-10ZM19 2v6m-3-3h6'
}
function icon(id){
 return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const presets=[original,{...original,dispersion:0,refraction:.18,shine:.38,magnification:.65},{...original,refraction:.69,dispersion:1,thickness:.36,shine:.94}]
let values={...original}
const fields=[
 ['refraction','Refraction',0,.85],['thickness','Rim thickness',.05,.5],
 ['magnification','Magnification',0,2],['dispersion','Dispersion',0,1],['shine','Specular light',0,1]
]
for(const [key,title,min,max] of fields){
 const label=document.createElement('label')
 label.innerHTML=`<span class="row"><span data-icon>${icon(key)}${title}</span><output></output></span><input aria-label="${title}" type="range" min="${min}" max="${max}" step=".01" id="${key}">`
 $('#params').append(label)
 $('#'+key).oninput=e=>{
   values[key]=Number(e.target.value)
   sync(3)
 }
}
function sync(index){
 $('select').selectedIndex=index
 if(index!==3)values={...presets[index]}
 for(const [key,,min,max] of fields){
   const input=$('#'+key)
   input.value=values[key]
   input.style.setProperty('--pos',100*(values[key]-min)/(max-min)+'%')
   input.parentElement.querySelector('output').textContent=values[key].toFixed(2)
 }
 lens.update(values)
}
sync(0)
$('select').onchange=e=>sync(e.target.selectedIndex)
$('#reset').onclick=()=>sync(0)
$('#light').onclick=()=>{
 const dark=toggleLight()
 $('#light').ariaPressed=String(dark)
 $('#light').innerHTML=icon(dark?'sun':'moon')
}
function expand(){
 const big=$('.preview').classList.toggle('big')
 $('#expand').innerHTML=icon(big?'close':'expand')
 $('#expand').ariaLabel=big?'Close preview':'Expand preview'
 $('header').inert=$('.panel').inert=big
}
$('#expand').onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.big')&&!$('dialog').open)expand()})
for(const b of document.querySelectorAll('[data-id]')){
 const c=b.querySelector('canvas')
 c.width=162;c.height=120
 const ctx=c.getContext('2d')
 if(b.dataset.id==='type'){
   ctx.fillStyle='#dfe9fc'
   ctx.fillRect(0,0,c.width,c.height)
   ctx.fillStyle='#32466f'
   ctx.font='italic 96px Georgia,serif'
   ctx.fillText('Aa',21,91)
 }else pattern(ctx,b.dataset.id,false)
 b.onclick=()=>{
   document.querySelector('[data-id][aria-pressed=true]').ariaPressed='false'
   b.ariaPressed='true'
   choose(b.dataset.id)
   $('.scene').ariaLabel=b.textContent
 }
}
function show(title,html){
 $('h2').textContent=title
 $('#content').innerHTML=html
 $('dialog').showModal()
}
$('#close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()}
$('#home').onclick=()=>$('#read').focus()
$('#notes').onclick=()=>show('Design notes',`
<p><b>01 &nbsp; A curved rim</b><br>Follow a line across the Grid background. It bends most at 22% of the radius from the edge, then gradually straightens towards the center.</p>
<p><b>02 &nbsp; Three samples per pixel</b><br>Red, green and blue follow slightly different paths through the rim. Try Prism, then take dispersion down to zero.</p>
<p><b>03 &nbsp; Type under glass</b><br>Drag the text up or down. Pause on a letter and move the refraction slider to see its outline bend. Use the moon to change the contrast.</p>
<a href="README.zh-CN.md" target="_blank">中文设计笔记 ↗</a>`)
async function copy(button,data){
 const html=button.innerHTML
 try{
   await navigator.clipboard.writeText(data)
   button.textContent='Copied ✓'
   button.disabled=true
   setTimeout(()=>{button.innerHTML=html;button.disabled=false},1250)
 }catch{window.prompt('Copy manually',data)}
}
$('#copy').onclick=e=>copy(e.currentTarget,JSON.stringify(values,null,2))
$('#code').onclick=()=>{
 show('Get code',`<p>Save <a href="src/button.js" download>button.js</a> and <a href="src/button.css" download>button.css</a> beside this HTML. Use a painted canvas as the background.</p><pre></pre><button class="dark">Copy snippet</button> <a href="example.html" target="_blank">Live example ↗</a>`)
 const snippet=`<link rel="stylesheet" href="./button.css">
<div style="position:relative;width:320px">
  <canvas id="bg" width="320" height="150" style="display:block"></canvas>
  <button class="vitrum">
    <canvas aria-hidden="true"></canvas>Vitrum
  </button>
</div>
<script type="module">
import {installGlass} from './button.js'
const source=document.querySelector('#bg')
const ctx=source.getContext('2d')
ctx.fillStyle='#ddeaff'
ctx.fillRect(0,0,320,150)
ctx.fillStyle='#6899da'
for(let i=0;i<320;i+=12)ctx.fillRect(i,0,2,150)
installGlass(document.querySelector('.vitrum'),{
  source, settings:${JSON.stringify(values,null,2)}
})
</script>`
 $('pre').textContent=snippet
 $('#content button').onclick=e=>copy(e.currentTarget,snippet)
}
