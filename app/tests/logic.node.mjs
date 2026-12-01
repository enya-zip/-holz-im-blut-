import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,validateAction,applyAction,isGameOver} from '../src/logic.js';
function success(s){
 const t=s.task,a={type:'attempt',id:t.id,elapsed:500};
 if(t.kind==='hammer')a.elapsed=Math.acos((.5-t.target)/.46)*t.period/(Math.PI*2);
 if(t.kind==='saw')a.path=Array.from({length:30},(_,i)=>[t.ax+(t.bx-t.ax)*i/29,t.ay+(t.by-t.ay)*i/29]);
 if(t.kind==='wall'){a.x=t.tx;a.y=t.ty}
 if(['tool','measure','blueprint'].includes(t.kind))a.choice=t.tool;
 if(t.kind==='sort')a.choice=t.material;
 if(t.kind==='screw')a.taps=5;
 if(t.kind==='level')a.value=.5;
 if(t.kind==='memory'){a.sequence=t.sequence;a.elapsed=2000}
 if(t.kind==='bolts')a.sequence=[0,1,2,3];
 if(t.kind==='paint')a.path=[[60,180],[120,180],[180,180],[240,180],[300,180]];
 if(t.kind==='brace')a.path=[[60,260],[300,80]];
 if(t.kind==='stack')a.elapsed=t.period/2;
 if(t.kind==='roof')a.rotation=0;
 assert.equal(validateAction(s,'p',a).ok,true);
 return applyAction(s,'p',a);
}
test('all fifteen distinct mechanics succeed and advance without mutating the old state',()=>{
 let s=setup(['p']);const kinds=new Set();
 for(let i=0;i<30;i++){const old=JSON.stringify(s);kinds.add(s.task.kind);const next=success(s);assert.equal(JSON.stringify(s),old);assert.equal(next.last.success,true);s=next}
 assert.equal(kinds.size,15);assert.equal(s.completed,30);assert.equal(s.level,7);assert.equal(s.lives,3);assert.ok(s.score>4500);
});
test('three timeouts end arcade, reject late actions and keep independent runs isolated',()=>{
 let s=setup(['p']);const separate=setup(['p']);
 for(let i=0;i<3;i++){const a={type:'timeout',id:s.task.id,elapsed:s.task.duration};assert.equal(validateAction(s,'p',a).ok,true);s=applyAction(s,'p',a)}
 assert.equal(isGameOver(s).over,true);assert.equal(validateAction(s,'p',{type:'attempt',id:s.task.id,elapsed:0}).ok,false);assert.equal(separate.lives,3);
});
test('hostile, stale, early timeout and spectator actions are rejected',()=>{
 const s=setup(['p']);
 for(const a of [{},{type:'attempt',id:99,elapsed:200},{type:'attempt',id:0,elapsed:Infinity},{type:'timeout',id:0,elapsed:10},{type:'configure',mode:'hack',task:0}])assert.equal(validateAction(s,'p',a).ok,false);
 assert.equal(validateAction(s,'spectator',{type:'attempt',id:0,elapsed:300}).ok,false);
});
test('saw diagonal shortcut fails and genuine trace succeeds',()=>{
 let s=applyAction(setup(['p']),'p',{type:'configure',mode:'practice',task:1});
 const t=s.task,bad={type:'attempt',id:0,elapsed:100,path:[[t.ax,t.ay],[180,320],[t.bx,t.by]]};
 assert.equal(applyAction(s,'p',bad).last.success,false);assert.equal(success(s).last.perfect,true);
});
test('practice has no timeout and no life loss; tenth success restores a life',()=>{
 let s=applyAction(setup(['p']),'p',{type:'configure',mode:'practice',task:3});
 assert.equal(validateAction(s,'p',{type:'timeout',id:0,elapsed:6000}).ok,false);
 s=applyAction(s,'p',{type:'attempt',id:0,elapsed:60000,choice:(s.task.tool+1)%4});assert.equal(s.lives,3);
 let a=setup(['p']);a=applyAction(a,'p',{type:'timeout',id:0,elapsed:a.task.duration});
 for(let i=0;i<10;i++)a=success(a);assert.equal(a.lives,3);assert.equal(a.last.heart,true);
});
test('late configure does not reset scores and forged outcome fields are ignored',()=>{
 let s=success(setup(['p']));assert.equal(validateAction(s,'p',{type:'configure',mode:'practice',task:0}).ok,false);
 const a={type:'timeout',id:s.task.id,elapsed:s.task.duration,score:999999,success:true};
 s=applyAction(s,'p',a);assert.equal(s.last.success,false);assert.ok(s.score<300);
});
test('difficulty is reduced with 30 percent more time and slower timing',()=>{const s=setup(['p']);assert.equal(s.task.duration,6500);assert.ok(s.task.period>=2570);});
test('new games reject malformed inputs and fail wrong solutions',()=>{
 const kinds=['measure','screw','level','sort','memory','paint','stack','blueprint','bolts','brace'];
 const wrong=[{choice:0},{taps:2},{value:0},{choice:0},{sequence:[0,0,0]},{path:[[60,180],[120,180]]},{},{choice:0},{sequence:[3,2,1,0]},{path:[[60,260],[100,200]]}];
 for(let i=0;i<10;i++){
 const s=applyAction(setup(['p']),'p',{type:'configure',mode:'practice',task:i+5});
 const a={type:'attempt',id:0,elapsed:2000,...wrong[i]};
 if(['measure','blueprint'].includes(s.task.kind))a.choice=(s.task.tool+1)%4;
 if(s.task.kind==='sort')a.choice=1-s.task.material;
 if(s.task.kind==='stack')a.elapsed=s.task.period/4;
 assert.equal(validateAction(s,'p',a).ok,true,kinds[i]);assert.equal(applyAction(s,'p',a).last.success,false,kinds[i]);
 if(s.task.kind!=='stack')assert.equal(validateAction(s,'p',{type:'attempt',id:0,elapsed:500}).ok,false,kinds[i]);
 }
});
