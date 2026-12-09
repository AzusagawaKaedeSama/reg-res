// 作者：Codex（GPT-6）· 2026-10-29
const fs=require('fs'),path=require('path');
const puppeteer=require('D:/2-视频制作/1-调研与工具/261018-AI动效工作流配置/C-MidwayMaterials/runtime/node_modules/puppeteer-core');
(async()=>{
 const work='E:/AgentData/Work/lab-market-20261029-v0002';
 const browser=await puppeteer.launch({executablePath:'C:/Users/10939/.cache/puppeteer/chrome-headless-shell/win64-154.0.8037.57/chrome-headless-shell-win64/chrome-headless-shell.exe',headless:true,userDataDir:path.join(work,'qa-chrome'),args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'],timeout:25000});
 try{
  const page=await browser.newPage();await page.setViewport({width:1920,height:1080,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('file:///'+path.resolve(__dirname,'v0002_初稿.html').replaceAll('\\','/'),{waitUntil:'load',timeout:25000});await page.evaluate(()=>document.fonts.ready);
  const times=process.argv.slice(2).map(Number);if(!times.length)times.push(5,30,60,80,100,128,152,181,208,233,257,285,313,340,380,435);
  for(const t of times){await page.evaluate(t=>LabVideo.seek(t),t);await page.screenshot({path:path.join(work,`frame_${String(t).replace('.','_')}.png`)});}
  fs.writeFileSync(path.join(work,'preview-check.json'),JSON.stringify({author:'Codex (GPT-6)',times,errors},null,2));console.log(JSON.stringify({times,errors}));
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
