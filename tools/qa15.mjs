import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const require=createRequire(import.meta.url),{chromium}=require('/usr/local/lib/node_modules/playwright');
const dir=path.resolve('app/public');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.ttf':'font/ttf','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const server=createServer(async(req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const f=path.join(dir,name==='/'?'index.html':name);if(!f.startsWith(dir+'/'))throw Error();const body=await readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(body)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(4173,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const errors=[];const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
page.on('pageerror',e=>{errors.push(String(e));console.log('BROWSER ERROR:',e.stack)});
const url='http://127.0.0.1:4173/?debug=1';
await page.goto(url);await page.locator('#enter').waitFor();await page.waitForTimeout(500);await page.screenshot({path:'/tmp/holz-cover.jpg',type:'jpeg',quality:70});
await page.locator('#enter').click();await page.waitForTimeout(500);await page.screenshot({path:'/tmp/holz-menu.jpg',type:'jpeg',quality:70});
const coords=async(x,y)=>{const r=await page.locator('#stage').boundingBox();const s=Math.min(r.width/360,r.height/340);return{x:r.x+(r.width-360*s)/2+x*s,y:r.y+(r.height-340*s)/2+y*s}};
async function tap(x,y){const p=await coords(x,y);await page.touchscreen.tap(p.x,p.y)}
async function training(i){await page.locator('#trainingButton').click();await page.locator('[data-training="'+i+'"]').click();await page.waitForTimeout(150);console.log('TRAINING',i,await page.evaluate(()=>({phase:window.__holz.phase(),modal:document.querySelector('#modal').hidden,html:document.querySelector('#modalContent').innerHTML.slice(0,250)})));await page.locator('#lessonReady').click({timeout:2000});await page.waitForFunction(()=>window.__holz.phase()==='active')}
async function leave(){await page.waitForFunction(()=>window.__holz.phase()==='active');await page.locator('#pause').click();await page.locator('#quit').click()}

const report=[];
try{
for(let i=0;i<15;i++){
 await training(i);
 const t=await page.evaluate(()=>window.__holz.state().task);
 const choose=async(n)=>tap(100+(n%2)*160,177+Math.floor(n/2)*90);
 const dragTo=async(ax,ay,bx,by)=>{const a=await coords(ax,ay),b=await coords(bx,by);await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:35});await page.mouse.up()};
 if([5,6,7,10,12,14].includes(i)){await page.waitForTimeout(200);await page.screenshot({path:'/tmp/holz-new-'+i+'.jpg',type:'jpeg',quality:65})}
 if(i===0||i===11)await page.evaluate(()=>new Promise(resolve=>{function hit(){const t=window.__holz.state().task,e=window.__holz.elapsed(),distance=t.kind==='hammer'?Math.abs(.5-.46*Math.cos(e/t.period*Math.PI*2)-t.target):Math.abs(Math.sin(e/t.period*Math.PI*2));if(distance<.025){document.querySelector('#actionButton').click();resolve()}else requestAnimationFrame(hit)}hit()}));
 if(i===1)await dragTo(t.ax,t.ay,t.bx,t.by);
 if(i===2)await dragTo(180,265,t.tx,t.ty);
 if(i===3)await tap(95+(t.tool%2)*170,120+Math.floor(t.tool/2)*132);
 if(i===4){for(let j=0;j<(4-t.rotation)%4;j++)await tap(180,140);await page.locator('#actionButton').click()}
 if(i===5||i===12)await choose(t.tool);
 if(i===6)for(let j=0;j<5;j++)await tap(180,170);
 if(i===7)await dragTo(90,170,180,170);
 if(i===8)await tap(t.material===0?100:260,255);
 if(i===9){await page.waitForTimeout(1600);for(const n of t.sequence)await choose(n)}
 if(i===10)await dragTo(60,180,300,180);
 if(i===13)for(let n=0;n<4;n++)await choose((n-t.tool+4)%4);
 if(i===14)await dragTo(60,260,300,80);
 await page.waitForFunction(()=>window.__holz.state().round>0);
 const state=await page.evaluate(()=>window.__holz.state());if(!state.last.success)throw Error('Failed task '+i+': '+JSON.stringify(state.last));
 report.push({kind:t.kind,success:true});await leave();
}
await page.setViewportSize({width:320,height:568});
await page.locator('#settingsButton').click();await page.locator('[data-pref="large"]').click();await page.locator('#modalClose').click();
await page.locator('#trainingButton').click();
if(await page.locator('[data-training]').count()!==15)throw Error('Training count');
await page.locator('[data-training="14"]').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/holz-training15.jpg',type:'jpeg',quality:70});
await page.locator('#modalClose').click();await page.locator('#trainingButton').click();await page.locator('[data-training="14"]').click();await page.locator('#lessonReady').click();
await page.waitForTimeout(300);await page.screenshot({path:'/tmp/holz-compact15.jpg',type:'jpeg',quality:70});
const layout=await page.evaluate(()=>({overflow:document.querySelector('#app').scrollHeight>innerHeight,buttonBottom:document.querySelector('#actionButton').getBoundingClientRect().bottom,stageHeight:document.querySelector('#stage').getBoundingClientRect().height}));
if(layout.overflow||layout.buttonBottom>568||layout.stageHeight<100)throw Error(JSON.stringify(layout));
await leave();await page.locator('#play').click();await page.waitForFunction(()=>window.__holz.phase()==='active');
await page.locator('#pause').click();const paused=await page.evaluate(()=>window.__holz.elapsed());await page.waitForTimeout(150);if(await page.evaluate(()=>window.__holz.elapsed())!==paused)throw Error('Pause clock advanced');
await page.locator('#resume').click();await page.waitForFunction(()=>window.__holz.screen()==='result',{},{timeout:30000});await page.locator('#retry').click();
const restart=await page.evaluate(()=>window.__holz.state());if(restart.lives!==3||restart.score!==0)throw Error('Restart failed');
if(errors.length)throw Error(errors.join('\n'));
console.log(JSON.stringify({games:report,layout,errors}));
}finally{await browser.close();server.close()}
