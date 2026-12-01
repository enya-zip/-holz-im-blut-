import { SELF } from "cloudflare:test";
import { expect,it } from "vitest";
async function connect(room:string,id:string){
 const response=await SELF.fetch("https://game.test/ws/"+room,{headers:{Upgrade:"websocket"}});
 const ws=response.webSocket!;ws.accept();const frames:any[]=[];
 ws.addEventListener("message",e=>{try{frames.push(JSON.parse(String(e.data)))}catch{}});
 ws.send(JSON.stringify({type:"join",playerId:id}));
 const next=async(pred:(x:any)=>boolean)=>{for(let i=0;i<100;i++){const f=frames.find(pred);if(f)return f;await scheduler.wait(10)}throw Error("Frame timeout")};
 return {ws,frames,next};
}
it("starts a solo session, rejects a spectator and persists the result",async()=>{
 const room="holz-"+crypto.randomUUID().slice(0,8);
 const a=await connect(room,"a");let view=(await a.next(f=>f.type==="state"&&f.status==="playing")).view;
 expect(view.lives).toBe(3);
 const b=await connect(room,"b");await b.next(f=>f.type==="state");
 b.ws.send(JSON.stringify({type:"action",action:{type:"timeout",id:0,elapsed:5000}}));
 expect((await b.next(f=>f.type==="error")).error).toBe("spectators cannot act");
 for(let i=0;i<3;i++){a.ws.send(JSON.stringify({type:"action",action:{type:"timeout",id:i,elapsed:view.task.duration}}));view=(await a.next(f=>f.type==="state"&&f.view?.round===i+1)).view}
 expect(view.lives).toBe(0);expect((await a.next(f=>f.status==="over")).result.over).toBe(true);
 a.ws.close();b.ws.close();
});
it("rejects non-upgrade traffic",async()=>{expect((await SELF.fetch("https://game.test/ws/a")).status).toBe(426)});