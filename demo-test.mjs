import {chromium} from "playwright-core"
import assert from "node:assert/strict"
const browser=await chromium.launch({channel:"chrome"})
try {
 const p=await browser.newPage({viewport:{width:1180,height:740}})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on("pageerror",e=>{errors.push(e); console.error(e.message)})
 await p.addInitScript(()=>{
   const create=AudioContext.prototype.createGain
   AudioContext.prototype.createGain=function(){
     const gain=create.call(this)
     if(!window.meter){window.meter=this.createAnalyser();gain.connect(window.meter)}
     return gain
   }
 })
 const peak=()=>p.evaluate(()=>{
   const a=window.meter,b=new Float32Array(a.fftSize)
   a.getFloatTimeDomainData(b)
   return Math.max(...b.map(Math.abs))
 })
 await p.goto(process.argv[2]||"http://127.0.0.1:4177/")
 await p.waitForSelector(".roster button")
 assert.equal(await p.locator(".roster button").count(),7)
 await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await p.locator(".sound input").fill("36")
 await p.locator(".start").click()
 await p.waitForSelector(".quest")
 await p.waitForTimeout(900)
 const ambient=await peak()
 if(!process.argv[2])await p.screenshot({path:"public/breakwater/preview.jpeg",quality:93})
 await p.keyboard.press("n")
 await p.waitForTimeout(700)
 const muted=await peak()
 await p.keyboard.press("n")
 await p.keyboard.press("x")
 await p.keyboard.down("w")
 await p.waitForTimeout(1100)
 const driving=await peak()
 console.log({ambient,muted,driving},await p.locator("#hud").innerText())
 assert(ambient>0&&muted<0.00001&&driving>0)
 await p.keyboard.up("w")
 await p.keyboard.press("Escape")
 await p.locator(".sound button").click()
 await p.reload()
 assert.equal(await p.locator(".sound input").inputValue(),"36")
 assert.equal(await p.locator(".sound button").textContent(),"Sound off")
 assert.deepEqual(errors,[])
} finally {await browser.close()}

