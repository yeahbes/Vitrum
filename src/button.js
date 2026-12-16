export const original = Object.freeze({
  refraction: .39, thickness: .22, magnification: 1, dispersion: .6, shine: .72
})

// Center the button in a positioned parent over an opaque source canvas.
// Call render after moving the parent or repainting the source.
export function installGlass(button, {source:canvas, settings={}}) {
 const params={...original,...settings}
 const events=new AbortController()
 const options={signal:events.signal}
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function follow(e){
   if(motion.matches)return
   const rect=button.getBoundingClientRect()
   button.style.setProperty('--glint',Math.max(10,Math.min(90,100*(e.clientX-rect.left)/rect.width))+'%')
 }
 button.addEventListener('pointermove',follow,options)
 button.addEventListener('pointerdown',follow,options)
 for(const event of ['pointerleave','pointercancel','blur'])button.addEventListener(event,()=>button.style.removeProperty('--glint'),options)
 const glass=button.querySelector('canvas'),output=glass.getContext('2d')
 const local=document.createElement('canvas')
 const samples=local.getContext('2d',{willReadFrequently:true})
 let map,highlights,frame,crop
 // Share the original magnification, only dispersing the curved rim.
 const wavelengths=[.93,1,1.07]

 function render(){
   const {refraction,thickness,magnification,shine:specular}=params
   const rect=canvas.getBoundingClientRect(),strip=button.parentElement.getBoundingClientRect()
   const width=button.offsetWidth,height=button.offsetHeight
   const left=strip.left+strip.width/2-rect.left-width/2
   const top=strip.top+strip.height/2-rect.top-height/2
   const w=glass.width=local.width=width*2,h=glass.height=local.height=height*2
   if(!w||!h||!rect.height||!rect.width)return
   const r=h/2
   const sx=canvas.width/rect.width,sy=canvas.height/rect.height
   crop=[left*sx,top*sy,width*sx,height*sy,0,0,w,h]
   map=new Uint32Array(w*h*3)
   highlights=new Float64Array(w*h)
   frame=output.createImageData(w,h)
   for(let y=0,i=0;y<h;y++){
     for(let x=0;x<w;x++,i++){
       const dx=x+.5-w/2,dy=y+.5-r
       const ox=Math.sign(dx)*Math.max(0,Math.abs(dx)-w/2+r)
       const len=Math.hypot(ox,dy)
       const d=1-len/r
       if(d<=0)continue
       const t=d<thickness?d/thickness:(1-d)/(1-thickness)
       const bend=refraction*r*t*t*(3-2*t)
       const nx=len?ox/len:0,ny=len?dy/len:0
       const u=x+.5-nx*bend-dx*.22*magnification*d*(1-(2*dx/w)**2)
       const v=y+.5-ny*bend-dy*.33*magnification*d
       const face=(nx+ny)*Math.SQRT1_2
       highlights[i]=(2*nx*ny)**2*face**4*Math.exp(-(((d-.09)/.11)**2))*specular
       for(let j=0;j<3;j++){
         const shift=(wavelengths[j]-1)*bend
         map[i*3+j]=(Math.floor(v-ny*shift)*w+Math.floor(u-nx*shift))*4
       }
       frame.data[i*4+3]=255
     }
   }
   refresh()
 }
 // Reuse the lens geometry while the pixels beneath it move.
 function refresh(){
   if(!frame)return
   samples.drawImage(canvas,...crop)
   const pixels=samples.getImageData(0,0,local.width,local.height).data
   const data=frame.data
   for(let i=0,k=0;i<highlights.length;i++,k+=4){
     if(!data[k+3])continue
     const center=map[3*i+1]
     for(let j=0;j<3;j++){
       const neutral=pixels[center+j]
       const band=pixels[map[3*i+j]+j]
       const tint=neutral+params.dispersion*(band-neutral)
       data[k+j]=tint+(255-tint)*highlights[i]
     }
   }
   output.putImageData(frame,0,0)
 }
 const observer=new ResizeObserver(render)
 observer.observe(button)
 return {render,refresh,
   update(values){Object.assign(params,values);render()},
   destroy(){observer.disconnect();events.abort();button.style.removeProperty('--glint')}
 }
}
