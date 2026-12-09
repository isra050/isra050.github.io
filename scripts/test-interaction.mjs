import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4321'],{stdio:'inherit'});
let browser;
try {
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:4321/')).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
 browser=await chromium.launch();
 for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,568]]){
  const page=await browser.newPage({viewport:{width,height},colorScheme:'dark'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4321/');await page.waitForTimeout(250);
  assert.equal(await page.locator('.sheet').count(),3);
  assert.deepEqual(await page.locator('.sheet').evaluateAll(els=>els.map(e=>e.dataset.project)),['soy-altar','edufinance','desloque-party']);
  assert.equal(await page.locator('.sheet[data-project="soy-altar"]').getAttribute('href'),'https://soyaltar.com');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  if(await page.locator('.press-track').evaluate(el=>el.classList.contains('press-active'))){
   const mobile=width<=760;
   await page.evaluate(()=>{const t=document.querySelector('.press-track'),s=t.querySelector('.press-stage'),m=t.querySelector('.mobile-start'),header=document.querySelector('.header'),top=header.offsetHeight+5;const start=(innerWidth<=760?m.getBoundingClientRect().top:t.getBoundingClientRect().top-15)+scrollY-top;const step=innerWidth<=760?Math.max(245,Math.round(s.offsetHeight*.52)):Math.max(300,Math.round(innerHeight*.62));window.scrollTo({top:start+step,behavior:'instant'})});
   await page.waitForTimeout(500);assert.match(await page.locator('#press-count').innerText(),/01 \/ 03/);assert.equal(await page.locator('.sheet.current').count(),1);
   for(let n=2;n<=3;n++){await page.locator('#press-next').click();await page.waitForTimeout(1050);assert.match(await page.locator('#press-count').innerText(),new RegExp('0'+n+' / 03'));assert.equal(await page.locator('.sheet.current').count(),1)}
   if(mobile){await page.locator('#press-next').click();await page.waitForTimeout(1000);assert.equal(await page.locator('.sheet.current').count(),0)}
  }
  assert.deepEqual(errors,[]);await page.close();console.log('Passed:',width,height)
 }
 const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
 await page.goto('http://127.0.0.1:4321/en/');assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('.press-active').count(),0);assert.equal(await page.locator('.sheet:visible').count(),3);await page.close();
}finally{await browser?.close();server.kill()}
