import {BOARD,DIRS,SIZE,world,key,CELLS} from './grid.js';
import {TICK} from './engine.js';
const TAU=Math.PI*2;
export const ITEM_COLORS={energy:'#42e5ff',shield:'#7eaaff',pulse:'#ed90ff',patch:'#57e6a0',phase:'#c7a6ff',nitro:'#ffd35c'};
const ITEM_LABELS={energy:'+',shield:'S',pulse:'P',patch:'T',phase:'Φ',nitro:'N'};
function hex(ctx,x,y,r){ctx.beginPath();for(let i=0;i<6;i++){const a=(i*60-30)*Math.PI/180;const px=x+r*Math.cos(a),py=y+r*Math.sin(a);i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath()}
function rect(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
export function kart(ctx,x,y,angle,color,scale=1,boost=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
 ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(0,5,28,16,0,0,TAU);ctx.fill();
 if(boost){const g=ctx.createLinearGradient(-63,0,-18,0);g.addColorStop(0,color+'00');g.addColorStop(1,color);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-18,-8);ctx.lineTo(-63,0);ctx.lineTo(-18,8);ctx.fill()}
 for(const s of [-1,1])for(const x of [-15,14]){rect(ctx,x-6,s*13-5,12,10,3,'#06101a','#537181');ctx.fillStyle='#243441';ctx.fillRect(x-3,s*13-4,2,8)}
 rect(ctx,-24,-11,46,24,7,'#0b1723','#456a7d');rect(ctx,-23,-13,46,21,6,color+'99',color);
 ctx.beginPath();ctx.moveTo(22,-9);ctx.lineTo(30,0);ctx.lineTo(22,9);ctx.lineTo(10,8);ctx.lineTo(10,-8);ctx.closePath();ctx.fillStyle=color;ctx.fill();
 rect(ctx,-10,-8,20,16,5,'#0a1b2a','#d9f6ff88');
 const g=ctx.createLinearGradient(-10,-8,10,8);g.addColorStop(0,'#c5f8ff88');g.addColorStop(.5,'#23495c');g.addColorStop(1,'#081925');rect(ctx,-8,-6,16,12,3,g);
 ctx.fillStyle='#edfcff';ctx.fillRect(21,-7,4,3);ctx.fillRect(21,4,4,3);ctx.fillStyle='#ff5672';ctx.fillRect(-23,-7,3,4);ctx.fillRect(-23,3,3,4);
 ctx.restore();
}
export class Renderer{
 constructor(canvas,minimap){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.mini=minimap;this.mc=minimap.getContext('2d');this.cam={x:0,y:0};this.fx=[];this.particles=[];this.angles=new Map();this.resize();window.addEventListener('resize',()=>this.resize())}
 resize(){const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);this.w=r.width;this.h=r.height;this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);this.ctx.setTransform(d,0,0,d,0,0);this.zoom=Math.min(1.05,Math.max(.54,this.w/1000));}
 reset(g){const p=g.players[0];this.cam=world(p.q,p.r);this.angles.clear();this.fx=[];this.particles=[]}
 pos(p,sub){const a=world(p.fromQ,p.fromR),b=world(p.q,p.r),t=Math.min(1,Math.max(0,(sub-p.moveTick)/p.movePeriod));return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}}
 screen(p,sub){const pt=this.pos(p,sub);return{x:this.w/2+(pt.x-this.cam.x)*this.zoom,y:this.h/2+(pt.y-this.cam.y)*this.zoom}}
 event(type,p,data){if(!p)return;let msg=type==='capture'?'+'+data+' HEX':type==='cut'?'TRAIL CUT':type==='ko'?(p.deathReason==='trail'?'TRAIL K.O.':p.deathReason==='self-trail'?'SELF K.O.':'K.O.'):type==='pickup'?String(data).toUpperCase():type==='shield'?'BLOCKED':type==='respawn'?'RE-ENTRY':'';if(!msg)return;const pt=world(p.q,p.r);this.fx.push({...pt,msg,color:p.color,life:1.3});for(let i=0;i<(type==='ko'?28:10);i++){const a=Math.random()*TAU,s=20+Math.random()*130;this.particles.push({...pt,vx:Math.cos(a)*s,vy:Math.sin(a)*s,color:p.color,life:.4+Math.random()*.4})}}
 draw(g,sub,dt,menu=false){
  const c=this.ctx,w=this.w,h=this.h,z=this.zoom;
  if(!w||!h)return;c.clearRect(0,0,w,h);c.fillStyle='#07131d';c.fillRect(0,0,w,h);
  const focus=g.players[0].alive?g.players[0]:g.players.find(p=>p.alive);
  if(menu){this.cam.x+= (120-this.cam.x)*Math.min(1,dt*2);this.cam.y+=(0-this.cam.y)*Math.min(1,dt*2)}
  else if(focus){const p=this.pos(focus,sub),s=1-Math.exp(-dt*9);this.cam.x+=(p.x-this.cam.x)*s;this.cam.y+=(p.y-this.cam.y)*s}
  c.save();c.translate(w/2,h/2);c.scale(z,z);c.translate(-this.cam.x,-this.cam.y);
  const visible=(x,y)=>Math.abs(x-this.cam.x)<w/(2*z)+80&&Math.abs(y-this.cam.y)<h/(2*z)+80;
  for(const tile of BOARD){const {x,y,k}=tile;if(!visible(x,y))continue;const owner=g.owners.get(k),trail=g.trails.get(k),p=g.players[trail??owner];const fill=p?(trail!==undefined?p.color+'a8':p.color+'34'):'#101f2b';
   if(p){hex(c,x,y+4,SIZE-2);c.fillStyle=p.color+'25';c.fill()}
   hex(c,x,y,SIZE-2);c.fillStyle=fill;c.fill();c.strokeStyle=p?(trail!==undefined?p.color:p.color+'8a'):'#2c4554';c.lineWidth=trail!==undefined?2:1;c.stroke();
   if(p&&trail!==undefined){hex(c,x,y,SIZE-8);c.strokeStyle=g.trailProtected(p)?'#c7a6ff':'#ffffff65';c.lineWidth=g.trailProtected(p)?2:1;c.stroke()}
  }
  for(const [k,item] of g.items){const t=CELLS.get(k);if(!visible(t.x,t.y))continue;const color=ITEM_COLORS[item];c.save();c.translate(t.x,t.y+Math.sin(sub*.12+t.x)*3);c.shadowBlur=14;c.shadowColor=color;hex(c,0,0,13);c.fillStyle='#091923';c.fill();c.strokeStyle=color;c.lineWidth=2;c.stroke();c.shadowBlur=0;c.fillStyle=color;c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(ITEM_LABELS[item],0,0);c.restore()}
  for(const p of g.players){if(!p.alive)continue;const pt=this.pos(p,sub);if(!visible(pt.x,pt.y))continue;const target=DIRS[p.dir].angle;let a=this.angles.get(p.id)??target;a+=Math.atan2(Math.sin(target-a),Math.cos(target-a))*(1-Math.exp(-dt*17));this.angles.set(p.id,a);
   if(p.spawnProtection>0||p.shield>0||p.phase>0){c.beginPath();c.arc(pt.x,pt.y,30,0,TAU);c.strokeStyle=p.spawnProtection>0?'#57e6a0':p.shield>0?'#b6dfff':'#c7a6ff';c.lineWidth=2;c.stroke()}
   kart(c,pt.x,pt.y,a,p.color,1,p.boosting);c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#06131b';c.fillRect(pt.x-28,pt.y-34,56,16);c.fillStyle=p.id?p.color:'#fff';c.fillText(p.name.toUpperCase(),pt.x,pt.y-22);
  }
  for(const p of this.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=Math.max(0,p.life);c.fillStyle=p.color;c.fillRect(p.x,p.y,4,4)}this.particles=this.particles.filter(p=>p.life>0);c.globalAlpha=1;
  for(const f of this.fx){f.life-=dt;f.y-=dt*32;c.globalAlpha=Math.min(1,Math.max(0,f.life));c.font='900 16px system-ui';c.textAlign='center';c.fillStyle=f.color;c.fillText(f.msg,f.x,f.y-35)}this.fx=this.fx.filter(f=>f.life>0);c.globalAlpha=1;c.restore();
 }
 radar(g){const c=this.mc,w=this.mini.width,h=this.mini.height,s=.081;c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);for(const t of BOARD){hex(c,t.x*s,t.y*s,2.6);c.fillStyle=g.owners.has(t.k)?g.players[g.owners.get(t.k)].color+'a0':'#29404b';c.fill()}for(const [k] of g.items){const t=CELLS.get(k);c.fillStyle='#e5f5ffc0';c.fillRect(t.x*s-1,t.y*s-1,2,2)}for(const p of g.players)if(p.alive){const t=world(p.q,p.r);c.beginPath();c.arc(t.x*s,t.y*s,p.id?2.7:4,0,TAU);c.fillStyle=p.id?p.color:'#fff';c.fill();if(!p.id){c.strokeStyle='#42e5ff';c.stroke()}}c.restore()}
}
