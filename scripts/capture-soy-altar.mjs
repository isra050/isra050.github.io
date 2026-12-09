import { chromium } from 'playwright';
import { mkdir, rename, rm } from 'node:fs/promises';
const dir='public/projects';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 for(const [name,viewport,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]) {
  const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,colorScheme:'light',locale:'es-VE',reducedMotion:'reduce'});
  try {
   const page=await context.newPage();
   const response=await page.goto('https://soyaltar.com/',{waitUntil:'domcontentloaded',timeout:45000});
   if(!response?.ok()||!['soyaltar.com','www.soyaltar.com'].includes(new URL(page.url()).hostname)) throw new Error('Unexpected website response');
   await page.locator('body').waitFor({state:'visible'});
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))});
   await page.waitForTimeout(1200);
   const title=await page.title(),body=await page.locator('body').innerText();
   if(!/soy\s*altar/i.test(title+' '+body)||/just a moment|access denied|verify you are human/i.test(title))throw new Error('Actual Soy Altar page not verified');
   const temp=dir+'/soy-altar-'+name+'.tmp.png';await page.screenshot({path:temp,animations:'disabled',fullPage:false,timeout:20000});
   await rename(temp,dir+'/soy-altar-'+name+'.png');
   console.log('Captured actual website:',name,page.url(),title);
  }finally{await context.close()}
 }
}catch(e){console.error(e);await rm(dir+'/soy-altar-desktop.tmp.png',{force:true});await rm(dir+'/soy-altar-mobile.tmp.png',{force:true});process.exitCode=1}
finally{await browser.close()}
