import assert from 'node:assert/strict';

// Chromium verifies CSS, geometry and paint, not Samsung Internet's native filter.
export async function verifyThemes(browser, root) {
  for (const [width,height] of [[1440,900],[390,844]]) {
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce',colorScheme:'light'});
    await page.goto(root);
    const cta=page.locator('header .whatsapp');
    await cta.waitFor();
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    const bounds=()=>page.locator('.masthead, .masthead .whatsapp, .opening h1, #portafolio .proyectos').evaluateAll(nodes=>
      nodes.map(n=>[n.offsetWidth,n.offsetHeight,getComputedStyle(n).fontFamily,getComputedStyle(n).fontSize]));
    const baseline=await bounds();
    assert.equal(await page.locator('meta[name="color-scheme"]').getAttribute('content'),'light dark');
    for(const colorScheme of ['light','dark']){
      await page.emulateMedia({colorScheme,forcedColors:'none'});
      await page.waitForFunction(theme=>getComputedStyle(document.documentElement).colorScheme.includes(theme),colorScheme);
      const surface=await page.locator('.masthead').evaluate(n=>getComputedStyle(n).backgroundColor);
      assert.equal(surface,colorScheme==='light'?'rgb(245, 244, 238)':'rgb(16, 16, 16)');
      assert.deepEqual(await bounds(),baseline);
      assert.equal(await page.locator('.proyectos').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 218, 0)');
      assert.equal(await cta.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 218, 0)');
      // Test the graphic fallback directly, without impersonating a Samsung device.
      await page.evaluate(()=>document.documentElement.toggleAttribute('data-samsung',true));
      if(colorScheme==='light'){
        const script=await page.locator('script[src^="/samsung-paint.js"]').getAttribute('src');
        await page.addScriptTag({url:new URL(script,page.url()).href});
      }
      assert.equal(await page.locator('.masthead').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(16, 16, 16)');
      assert(await cta.locator('canvas.gs-paint').isVisible());
      const panel=page.locator('.feature.proyectos > canvas.gs-paint');
      assert.equal(await panel.count(),1);
      assert.deepEqual(await panel.evaluate(c=>Array.from(c.getContext('2d').getImageData(0,0,1,1).data)),[255,218,0,255]);
      const png=(await cta.screenshot({animations:'disabled'})).toString('base64');
      const px=await page.evaluate(async encoded=>{
        const img=new Image();
        img.src='data:image/png;base64,'+encoded;
        await img.decode();
        const canvas=document.createElement('canvas');
        canvas.width=img.width;canvas.height=img.height;
        const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
        const data=ctx.getImageData(0,0,img.width,img.height).data;
        let gold=0,ink=0;
        for(let i=0;i<data.length;i+=4){
          if(data[i]===255&&data[i+1]===218&&data[i+2]===0)gold++;
          if(data[i]===16&&data[i+1]===16&&data[i+2]===16)ink++;
        }
        return {gold,ink,total:data.length/4};
      },png);
      assert(px.gold>px.total*.45&&px.ink>40,JSON.stringify({width,colorScheme,px}));
      assert.deepEqual(await bounds(),baseline);
      await page.evaluate(()=>document.documentElement.removeAttribute('data-samsung'));
    }
    await page.evaluate(()=>document.documentElement.toggleAttribute('data-samsung',true));
    await page.emulateMedia({forcedColors:'active'});
    await page.waitForFunction(()=>matchMedia('(forced-colors:active)').matches);
    assert.equal(await cta.locator('canvas.gs-paint').isVisible(),false);
    assert.equal(await cta.evaluate(n=>getComputedStyle(n).backgroundImage),'none');
    assert.equal(await cta.evaluate(n=>getComputedStyle(n).forcedColorAdjust),'auto');
    assert.notEqual(await cta.evaluate(n=>getComputedStyle(n).webkitTextFillColor),'rgba(0, 0, 0, 0)');
    await page.emulateMedia({forcedColors:'none'});
    await page.goto(root+'/lab/personalizados/');
    await page.locator('.gs-actions .gs-quote').waitFor({state:'visible',timeout:5000});
    assert(await page.locator('.gs-actions .gs-back').isVisible());
    await page.close();
    await verifyStarPaint(browser,root,width,height);
    console.log('Passed light, dark, graphic fallback, stars and forced colors',width);
  }
}

// Exercise the Samsung code path on the local preview. Pixel reads check
// authored colors before browser compositing, not the device's forced theme.
async function verifyStarPaint(browser,root,width,height){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,
    colorScheme:'dark',userAgent:'Local paint regression SamsungBrowser/30.0'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(root);
    const canvas=page.locator('#sculpture canvas.plates');
    const svg=page.locator('#sculpture svg.plates');
    await canvas.waitFor({state:'visible',timeout:5000});
    assert.equal(await svg.isVisible(),false);
    if(width<600)await page.locator('.stage.curtain:not(.entering)').waitFor({timeout:8000});
    await page.waitForFunction(()=>{
      const c=document.querySelector('#sculpture canvas.plates');
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let black=0,gold=0;
      for(let i=0;i<data.length;i+=16){
        if(data[i+3]!==255)continue;
        if(data[i]===16&&data[i+1]===16&&data[i+2]===16)black++;
        if(data[i]===255&&data[i+1]===218&&data[i+2]===0)gold++;
      }
      return black>40&&gold>40;
    },null,{polling:200,timeout:5500});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.emulateMedia({forcedColors:'active'});
    await svg.waitFor({state:'visible',timeout:3500});
    assert.equal(await canvas.count(),0);
    assert.equal(await svg.locator('.face').count(),7);
    await page.emulateMedia({forcedColors:'none',colorScheme:'light'});
    await canvas.waitFor({state:'visible',timeout:3500});
    assert.equal(await canvas.count(),1);
    assert.deepEqual(errors,[]);
  }finally{await page.close()}
}
