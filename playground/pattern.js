export function pattern(ctx, scene, dark){
  const {width:w,height:h}=ctx.canvas
  ctx.resetTransform()
  if(scene==='grid'){
    ctx.fillStyle=dark?'#0c224e':'#eaf4ff'
    ctx.fillRect(0,0,w,h)
    ctx.translate(w/2,h/2)
    const step=w/30
    for(let n=-50;n<=50;n++){
      ctx.strokeStyle=dark?'#5893ff':'#4074cf'
      ctx.globalAlpha=n%5?.5:.95
      ctx.lineWidth=w/820*(n%5?1:1.9)
      ctx.beginPath()
      ctx.moveTo(n*step,-h);ctx.lineTo(n*step,h)
      ctx.moveTo(-w,n*step);ctx.lineTo(w,n*step)
      ctx.stroke()
    }
    ctx.globalAlpha=1
    return
  }
  const colors=dark?['#030326','#312897','#a395ff','#684ccd','#132977','#9f5aaa','#31154e']:
    ['#733dd9','#fa9aac','#ffdfb2','#ff6841','#ba2b64','#9d83fa','#b3eaff']
  ctx.scale(w,h)
  // Each ribbon has its own highlight and shadow along the fold.
  for(let i=0;i<5;i++){
    const g=ctx.createLinearGradient(.18,0,.92,.32)
    for(let j=0;j<colors.length;j++)
      g.addColorStop(j/(colors.length-1),colors[(j+i)%colors.length])
    ctx.fillStyle=g
    if(!i){ctx.fillRect(0,0,1,1);continue}
    const y=i*.28
    ctx.beginPath()
    ctx.moveTo(0,y-.14)
    ctx.bezierCurveTo(.46,y+.46,.55,y-.68,1,y-.46)
    ctx.lineTo(1,1.6);ctx.lineTo(0,1.6)
    ctx.shadowColor='#43135255'
    ctx.shadowBlur=w*.038
    ctx.fill()
  }
}
