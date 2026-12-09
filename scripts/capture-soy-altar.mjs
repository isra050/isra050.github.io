import { chromium } from 'playwright';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
const dir='public/projects';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 for(const [name,viewport,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]) {
  const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,colorScheme:'light',locale:'es-VE',reducedMotion:'reduce'});
  try {
   const page=await context.newPage();
   const response=await page.goto('https://soyaltar.com/',{waitUntil:'domcontentloaded',timeout:45000});
   if(!response?.ok()||!['soyaltar.com','www.soyaltar.com'].includes(new URL(page.url()).hostname))throw new Error('Unexpected website response');
   await page.locator('body').waitFor({state:'visible'});
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))});
   await page.waitForTimeout(1200);
   const title=await page.title(),body=await page.locator('body').innerText();
   if(!/soy\s*altar/i.test(title+' '+body)||/just a moment|access denied|verify you are human/i.test(title))throw new Error('Actual Soy Altar page not verified');
   if(name==='desktop'){
    // Use the live Open Graph image, not a screenshot or recreated artwork.
    const declared=await page.locator('meta[property="og:image"]').first().getAttribute('content').catch(()=>null);
    const share=new URL(declared||'https://soyaltar.com/fotos/soy-altar-compartir.jpg',page.url()).href;
    const image=await context.request.get(share,{timeout:30000});
    if(!image.ok()||!/^image\/jpeg/i.test(image.headers()['content-type']||''))throw new Error('Official Open Graph JPEG unavailable: '+share);
    const bytes=await image.body();if(bytes.length<1000||bytes[0]!==255||bytes[1]!==216)throw new Error('Invalid official Open Graph image');
    await writeFile(dir+'/soy-altar-share.jpg',bytes);
    console.log('Official Open Graph image:',share);
   }
   const temp=dir+'/soy-altar-'+name+'.tmp.png';await page.screenshot({path:temp,animations:'disabled',fullPage:false,timeout:20000});await rename(temp,dir+'/soy-altar-'+name+'.png');
   console.log('Captured actual website:',name,page.url(),title);
  }finally{await context.close()}
 }
}catch(e){console.error(e);for(const name of ['desktop','mobile'])await rm(dir+'/soy-altar-'+name+'.tmp.png',{force:true});process.exitCode=1}
finally{await browser.close()}
