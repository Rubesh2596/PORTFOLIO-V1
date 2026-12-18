import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
await Promise.all(['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].map(async executablePath=>{
const browser=await chromium.launch({executablePath})
try{
await Promise.all(['reduce','no-preference'].map(async reducedMotion=>{
const p=await browser.newPage({viewport:{width:reducedMotion==='reduce'?1360:390,height:850},reducedMotion})
p.setDefaultTimeout(7000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto('http://127.0.0.1:4317/')
const pet=p.locator('#mochi'),toggle=p.locator('.cat-option')
if(reducedMotion==='reduce'){await toggle.click();await p.reload()}
await pet.waitFor()
const a=await pet.boundingBox()
await p.waitForTimeout(1500)
const b=await pet.boundingBox()
console.log(errors,a,b,reducedMotion,await pet.getAttribute("data-state"));assert.ok(Math.abs(b.x-a.x)>18)
const samples=await pet.evaluate(async el=>{
window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})
const start=performance.now(),rows=[]
do{
await new Promise(requestAnimationFrame)
const r=el.getBoundingClientRect()
rows.push([r.x,r.y,r.width,el.dataset.pose,el.dataset.state])
}while(performance.now()-start<2200)
return rows
})
assert.ok(await p.evaluate(()=>scrollY>500))
assert.ok(samples.every(([x,y,w,,state])=>w>0&&x>=0&&y>=0&&y<850&&state==='walk'))
const gap=Math.max(...samples.map(([x,y],i)=>i?Math.hypot(x-samples[i-1][0],y-samples[i-1][1]):0))
assert.ok(gap<12)
assert.ok(new Set(samples.map(r=>r[3])).size>=6)
await p.waitForFunction(()=>document.querySelector('#mochi').dataset.perch!=='walking',{},{timeout:15000})
await toggle.click()
await pet.waitFor({state:'hidden'})
await toggle.click()
await pet.waitFor()
assert.deepEqual(errors,[])
console.log(executablePath,reducedMotion,'movement',b.x-a.x,'max scroll step',gap)
}))
}finally{await browser.close()}
}))
