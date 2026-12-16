const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error))
  await page.goto(process.env.URL||'http://127.0.0.1:4178/')
  const snapshot=()=>page.locator('#read canvas').evaluate(c=>c.toDataURL())
  for(const width of [1366,390]){
   await page.setViewportSize({width,height:850})
   await page.waitForTimeout(250)
   assert.equal(await page.textContent('#read'),'Play')
   for(const theme of ['light','dark']){
    if(theme==='dark')await page.click('#light')
    const initial=await snapshot()
    const {x,y}=await page.locator('.scene').boundingBox()
    await page.mouse.move(x+70,y+125)
    await page.mouse.down()
    await page.mouse.move(x+70,y+147)
    await page.mouse.up()
    const moved=await snapshot()
    assert(moved!==initial)
    await page.evaluate(async()=>{(await import('/playground/scene.js')).lens.render()})
    assert(moved===await snapshot())
    await page.click('#read')
    await page.waitForTimeout(350)
    assert(moved!==await snapshot())
    await page.click('#reverse')
    await page.waitForTimeout(300)
    await page.click('#read')
    const paused=await snapshot()
    await page.waitForTimeout(200)
    assert(paused===await snapshot())
    console.log(width,theme,'drag, redraw, play and pause passed')
   }
   await page.click('#light')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
