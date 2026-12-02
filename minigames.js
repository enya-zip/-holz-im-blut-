export const extraKinds=['measure','screw','level','sort','memory','paint','stack','blueprint','bolts','brace'];
const entries=[
 ['measure','MASSARBEIT!','Lies die Länge am Massstab ab.','LÄNGE WÄHLEN','Wie lang ist der Balken?','Der Balken beginnt bei null. Lies seine Länge am rechten Ende ab und tippe auf die passende Zahl.'],
 ['screw','FEST VERSCHRAUBT!','Tippe fünfmal auf die Schraube.','SCHRAUBE ANTIPPEN','Fünf Drehungen. Fester Halt.','Tippe fünfmal auf den grossen Schraubenkopf. Mit jedem Tipp sitzt die Schraube tiefer im Holz.'],
 ['level','IM WASSER!','Schiebe die Blase in die goldene Mitte.','BLASE VERSCHIEBEN','Alles schön gerade.','Ziehe die Blase mit dem Finger zwischen die beiden goldenen Markierungen. Lass sie dort los.'],
 ['sort','SAUBER GETRENNT!','Holz oder Metall? Wähle die richtige Kiste.','KISTE ANTIPPEN','Ordnung auf der Baustelle.','Oben liegt ein Reststück. Tippe auf Holz für den Holzblock oder Metall für die Schraube.'],
 ['memory','GUT GEMERKT!','Merke dir die drei Lichter. Tippe sie nach.','REIHENFOLGE MERKEN','Erst schauen. Dann tippen.','Drei Felder leuchten nacheinander auf. Sobald «Du bist dran» erscheint, tippe sie in derselben Reihenfolge an.'],
 ['paint','FRISCH GESTRICHEN!','Streiche mit dem Finger über alle fünf Bretter.','ÜBER DAS HOLZ STREICHEN','Ein neuer Anstrich.','Ziehe den Finger quer über die fünf Bretter. Jedes Brett muss einmal mit dem Roller berührt werden.'],
 ['stack','GENAU GESTAPELT!','Stoppe den Balken über dem Stapel.','BALKEN ABLEGEN','Balken auf Balken.','Der obere Balken bewegt sich seitlich. Tippe auf «Balken ablegen», wenn er über dem unteren Stapel steht.'],
 ['blueprint','NACH PLAN!','Welches Dach passt genau zur Vorlage?','FORM ANTIPPEN','Ein Blick für die Form.','Vergleiche die goldene Dachform oben mit den vier Bauplänen darunter. Tippe auf die gleiche Form.'],
 ['bolts','DER REIHE NACH!','Ziehe die Schrauben von 1 bis 4 an.','1 · 2 · 3 · 4 ANTIPPEN','Die Reihenfolge zählt.','Tippe die vier Schrauben in aufsteigender Reihenfolge an: zuerst 1, dann 2, dann 3 und zuletzt 4.'],
 ['brace','GUT ABGESTÜTZT!','Ziehe vom unteren zum oberen Anschluss.','STREBE HOCHZIEHEN','Gib dem Rahmen Halt.','Setze den Finger auf den unteren goldenen Anschluss links. Ziehe die Strebe zum Anschluss oben rechts und lass dort los.']
];
export const extraCopy=Object.fromEntries(entries.map(([k,title,hint,action,teach,detail])=>[k,{title,hint,action,teach,detail}]));
export function createMini(t,submit,sound){
 let taps=0,value=.15,seq=[],points=[],held=false,painted=new Set(),end={x:60,y:260};
 const box=(p,x,y,w,h)=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;
 const cell=p=>{for(let i=0;i<4;i++)if(box(p,30+i%2*160,140+Math.floor(i/2)*90,140,75))return i;return -1};
 function add(p){if(points.length<150)points.push([p.x,p.y]);for(let i=0;i<5;i++)if(Math.abs(p.x-(60+i*60))<35&&p.y>=120&&p.y<=240)painted.add(i)}
 function down(p,e){
  const k=t.kind;
  if(['measure','blueprint'].includes(k)){const choice=cell(p);if(choice>=0)submit({choice})}
  if(k==='sort'){if(box(p,30,210,140,90))submit({choice:0});if(box(p,190,210,140,90))submit({choice:1})}
  if(k==='screw'&&Math.hypot(p.x-180,p.y-170)<85){sound();taps++;if(taps===5)submit({taps})}
  if(k==='memory'&&e>=1500){const c=cell(p);if(c>=0){sound();seq.push(c);if(seq.length===3)submit({sequence:seq})}}
  if(k==='bolts'){const c=cell(p);if(c>=0){sound();seq.push((c+t.tool)%4);if(seq.length===4)submit({sequence:seq})}}
  if(k==='level'&&box(p,30,120,300,100)){held=true;value=Math.max(0,Math.min(1,(p.x-50)/260))}
  if(k==='paint'){held=true;add(p)}
  if(k==='brace'&&Math.hypot(p.x-60,p.y-260)<45){held=true;points=[[p.x,p.y]];end=p}
  if(k==='stack')submit({});
 }
 function move(p){if(!held)return;if(t.kind==='level')value=Math.max(0,Math.min(1,(p.x-50)/260));if(t.kind==='brace'){end=p;if(points.length<150)points.push([p.x,p.y])}if(t.kind==='paint'){add(p);if(painted.size===5){held=false;submit({path:points.length>1?points:[points[0],points[0]]})}}}
 function up(p){if(!held)return;move(p);if(!held)return;held=false;if(t.kind==='level')submit({value});if(t.kind==='brace'){points.push([p.x,p.y]);submit({path:points})}}
 function draw(c,e,h){
  const {wood,label,rounded,drawTool,P}=h,k=t.kind;
  const text=(s,x,y,z=18,col=P.cream)=>label(c,s,x,y,z,col);
  const rect=(x,y,w,ht,color)=>{c.fillStyle=color;rounded(c,x,y,w,ht,8);c.fill()};
  const cards=(fn)=>{for(let i=0;i<4;i++){const x=30+i%2*160,y=140+Math.floor(i/2)*90;rect(x,y,140,75,'#24513f');fn(i,x,y)}};
  function shape(which,x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);c.strokeStyle=P.gold;c.lineWidth=5;c.beginPath();const a=[[-50,20],[0,-30],[50,20]],b=[[-50,20],[-25,-20],[25,-20],[50,20]],d=[[-50,20],[50,-20],[50,20]],f=[[-50,20],[-50,-15],[50,-15],[50,20]];for(const [i,p]of [a,b,d,f][which].entries())i?c.lineTo(...p):c.moveTo(...p);c.stroke();c.restore()}
  function screw(x,y,r=40){c.save();c.translate(x,y);c.rotate(taps*.6);c.fillStyle='#a6b9b1';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='#263b34';c.lineWidth=8;c.beginPath();c.moveTo(-r*.55,0);c.lineTo(r*.55,0);c.moveTo(0,-r*.55);c.lineTo(0,r*.55);c.stroke();c.restore()}
  if(k==='measure'){wood(c,40,52,80+t.tool*40,38,true);rect(40,95,240,22,'#dbc18b');for(let i=0;i<=6;i++){c.fillStyle='#16372c';c.fillRect(40+i*40,95,2,10);text(String(i*20),40+i*40,122,14)}cards((i,x,y)=>text((40+i*20)+' cm',x+70,y+38,23));}
  if(k==='screw'){wood(c,40,55,280,225,true);screw(180,170,60-taps*5);text(taps+' / 5',180,310,24);}
  if(k==='level'){rect(25,130,310,80,'#d5af69');rect(40,148,280,44,'#123c2b');c.strokeStyle=P.gold;c.lineWidth=3;for(const x of [145,215]){c.beginPath();c.moveTo(x,146);c.lineTo(x,195);c.stroke()}rect(38+value*260,156,24,28,'#e7f6bc');text('MITTE',180,240,18,P.gold);}
  if(k==='sort'){if(t.material===0)wood(c,105,60,150,90,true);else screw(180,105,45);rect(30,210,140,90,'#685338');rect(190,210,140,90,'#385653');text('HOLZ',100,258,23);text('METALL',260,258,23);}
  if(k==='memory'){text(e<1500?'MERKEN':'DU BIST DRAN',180,70,23,P.gold);text(e<1500?'':seq.length+' / 3',180,105,16);cards((i,x,y)=>{if(e<1500&&t.sequence[Math.min(2,Math.floor(e/500))]===i)rect(x,y,140,75,P.gold);text(String(i+1),x+70,y+38,28,e<1500&&t.sequence[Math.min(2,Math.floor(e/500))]===i?P.dark:P.cream)});}
  if(k==='paint'){for(let i=0;i<5;i++){wood(c,33+i*60,100,54,160,true);if(painted.has(i))rect(33+i*60,100,54,160,'#d8b270');}text(painted.size+' / 5 BRETTER',180,300,19);if(points.length){const p=points.at(-1);rect(p[0]-27,p[1]-12,54,24,'#f3e9d5');c.strokeStyle='#c7d4cb';c.lineWidth=6;c.beginPath();c.moveTo(p[0],p[1]+12);c.lineTo(p[0],p[1]+42);c.stroke()}}
  if(k==='stack'){for(let i=0;i<3;i++)wood(c,120,205+i*25,120,22,true);c.strokeStyle=P.gold;c.setLineDash([6,6]);c.strokeRect(115,160,130,40);c.setLineDash([]);wood(c,120+120*Math.sin(e/t.period*Math.PI*2),80,120,32,true);}
  if(k==='blueprint'){shape(t.tool,180,75,1.1);cards((i,x,y)=>shape(i,x+70,y+40,.7));}
  if(k==='bolts'){text('1 · 2 · 3 · 4',180,75,25,P.gold);cards((i,x,y)=>{const n=(i+t.tool)%4;if(seq.includes(n))rect(x,y,140,75,'#446b40');screw(x+37,y+37,24);text(String(n+1),x+98,y+38,29)});}
  if(k==='brace'){wood(c,45,65,270,18,true);wood(c,45,65,18,210,true);wood(c,297,65,18,210,true);wood(c,45,257,270,18,true);c.strokeStyle=P.gold;c.lineWidth=4;for(const p of [[60,260],[300,80]]){c.beginPath();c.arc(...p,22,0,7);c.stroke()}if(held){c.strokeStyle='#d4ae72';c.lineWidth=18;c.beginPath();c.moveTo(60,260);c.lineTo(end.x,end.y);c.stroke()}text('START',90,310,18,P.gold);}
 }
 return {down,move,up,draw,cancel:()=>{held=false},action:()=>{if(t.kind==='stack')submit({})}};
}
