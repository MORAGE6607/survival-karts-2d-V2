import {BOARD,DIRS,key,inside,near,ring,distance,enclosed,CELLS} from './grid.js';
import {botDirection} from './ai.js';
export const TICK=.08;
export const MODES={classic:{name:'Conquest',duration:180,respawn:'all'},survival:{name:'Last Kart',duration:0,respawn:'none'},endless:{name:'Endless',duration:0,respawn:'bots'}};
export const KARTS=[{name:'Phantom',color:'#42e5ff'},{name:'Inferno',color:'#ff804d'},{name:'Spectre',color:'#ae8cff'},{name:'Viper',color:'#57e6a0'},{name:'Apex',color:'#ffd35c'},{name:'Ronin',color:'#e9edf9'}];
export const ITEMS=['energy','shield','pulse','patch','phase','nitro'];
const SPAWNS=[[-7,4,0],[7,-4,3],[0,-9,5],[0,9,2],[-9,-2,0],[9,2,3]];
const BOT_NAMES=['Blaze','Ghost','Viper','Nova','Phantom'];
export class Game{
 constructor({mode='classic',difficulty='normal',kart=0,random=Math.random,onEvent=()=>{},botPolicy=botDirection}={}){
  this.mode=mode;this.difficulty=difficulty;this.botPolicy=botPolicy;this.random=random;this.event=onEvent;this.owners=new Map();this.trails=new Map();this.items=new Map();this.time=0;this.ticks=0;this.over=false;this.result=null;
  const colors=KARTS.filter((_,i)=>i!==kart).map(k=>k.color);
  this.players=SPAWNS.map(([q,r,dir],id)=>({id,name:id?BOT_NAMES[id-1]:'You',color:id?colors[id-1]:KARTS[kart].color,q,r,fromQ:q,fromR:r,dir,alive:true,trail:new Set(),broken:false,energy:100,shield:0,phase:0,slow:0,forcedBoost:0,patchPending:false,boosting:false,next:3,moveTick:0,movePeriod:3,respawnAt:0,ko:0,deaths:0,cuts:0,captured:0,peak:0,lastScore:0}));
  for(const p of this.players)this.seed(p);this.updateStats();for(let i=0;i<12;i++)this.spawnItem();
 }
 seed(p){for(const c of ring(p))this.owners.set(c.k,p.id)}
 counts(){const a=this.players.map(()=>0);for(const id of this.owners.values())a[id]++;return a}
 updateStats(){const a=this.counts();for(const p of this.players)if(p.alive)p.peak=Math.max(p.peak,a[p.id]);return a}
 clearTrail(p){for(const k of p.trail)if(this.trails.get(k)===p.id)this.trails.delete(k);p.trail.clear()}
 cut(p,by){if(!p.alive||p.phase>0)return false;this.clearTrail(p);p.broken=this.owners.get(key(p.q,p.r))!==p.id;if(by){by.cuts++;this.event('cut',by,p)}return true}
 eliminate(p,by){if(!p.alive)return;p.lastScore=this.counts()[p.id];p.peak=Math.max(p.peak,p.lastScore);p.deaths++;p.alive=false;this.clearTrail(p);for(const [k,id] of this.owners)if(id===p.id)this.owners.delete(k);
  if(by&&by!==p)by.ko++;p.respawnAt=this.time+3;this.event('ko',p,by);
 }
 spawn(p){const available=BOARD.filter(c=>distance(c)<=12&&ring(c).every(n=>!this.owners.has(n.k)&&!this.trails.has(n.k)&&!this.items.has(n.k))&&this.players.every(r=>!r.alive||distance(c,r)>=5));if(!available.length)return false;const c=available[Math.floor(this.random()*available.length)];Object.assign(p,{q:c.q,r:c.r,fromQ:c.q,fromR:c.r,dir:Math.floor(this.random()*6),alive:true,broken:false,energy:100,shield:2,phase:0,slow:0,forcedBoost:0,patchPending:false,boosting:false,next:this.ticks+3,moveTick:this.ticks,movePeriod:3});this.seed(p);this.event('respawn',p);return true}
 spawnItem(){const a=BOARD.filter(c=>!this.owners.has(c.k)&&!this.trails.has(c.k)&&!this.items.has(c.k)&&this.players.every(p=>!p.alive||distance(p,c)>1));if(a.length){const c=a[Math.floor(this.random()*a.length)];this.items.set(c.k,ITEMS[Math.floor(this.random()*ITEMS.length)])}}
 pickup(p,k){const item=this.items.get(k);if(!item)return;this.items.delete(k);if(item==='energy')p.energy=100;if(item==='shield')p.shield=6;if(item==='phase')p.phase=5;if(item==='nitro')p.forcedBoost=3;if(item==='pulse')for(const r of this.players)if(r.alive&&r!==p&&distance(p,r)<=4)r.slow=3;
  if(item==='patch')p.patchPending=true;
  this.event('pickup',p,item);
 }
 finish(reason){if(this.over)return;this.over=true;const scores=this.counts();const order=[...this.players].sort((a,b)=>(this.mode==='survival'?Number(b.alive)-Number(a.alive):0)||scores[b.id]-scores[a.id]||b.peak-a.peak||a.id-b.id);const h=this.players[0];const winner=this.mode==='classic'?order[0]:this.mode==='survival'?order.find(p=>p.alive):null;
 this.result={reason,winner:winner?.name??null,rank:order.indexOf(h)+1,territory:h.alive?scores[0]:h.lastScore,peak:h.peak,ko:h.ko,deaths:h.deaths,cuts:h.cuts,captured:h.captured,time:this.time};this.event('finish',h,this.result)}
 step(input={}){
  if(this.over)return;this.ticks++;this.time=this.ticks*TICK;const mode=MODES[this.mode];
  for(const p of this.players){
   if(!p.alive){if((mode.respawn==='all'||mode.respawn==='bots'&&p.id)&&this.time>=p.respawnAt)this.spawn(p);continue}
   for(const status of ['shield','phase','slow','forcedBoost'])p[status]=Math.max(0,p[status]-TICK);
   p.boosting=p.slow<=0&&(p.forcedBoost>0||(p.id?this.difficulty==='expert'&&p.trail.size>8:input.boost)&&p.energy>1);
   p.energy=Math.max(0,Math.min(100,p.energy+(p.boosting&&p.forcedBoost<=0?-30:p.boosting?0:13)*TICK));
  }
  const active=this.players.filter(p=>p.alive), moves=new Map();
  for(const p of active){
   const from={q:p.q,r:p.r};let to={...from},dir=p.dir,moving=this.ticks>=p.next;
   if(moving){dir=p.id?this.botPolicy(this,p):(input.dir??p.dir);let d=DIRS[dir];if(!inside(p.q+d.q,p.r+d.r)){const opts=near(p);dir=opts.sort((a,b)=>Math.min((a.i-dir+6)%6,(dir-a.i+6)%6)-Math.min((b.i-dir+6)%6,(dir-b.i+6)%6))[0].i;d=DIRS[dir]}
    to={q:p.q+d.q,r:p.r+d.r};}
   moves.set(p.id,{from,to,dir,moving});
  }
  // Resolve all contacts from the same snapshot, including swaps and stationary karts.
  const contacts=new Map();const hit=(p,r)=>{if(!contacts.has(p.id))contacts.set(p.id,new Set());contacts.get(p.id).add(r.id)};
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){const a=active[i],b=active[j],x=moves.get(a.id),y=moves.get(b.id);if(!x.moving&&!y.moving)continue;
   const same=key(x.to.q,x.to.r)===key(y.to.q,y.to.r),swap=key(x.to.q,x.to.r)===key(y.from.q,y.from.r)&&key(y.to.q,y.to.r)===key(x.from.q,x.from.r);
   if(same||swap){hit(a,b);hit(b,a);}
  }
  // A shielded kart stops at its origin. Propagate contacts to karts entering that origin.
  let changed=true;while(changed){changed=false;for(const [id] of [...contacts])if(this.players[id].shield>0){const origin=moves.get(id).from;for(const p of active)if(p.id!==id&&key(moves.get(p.id).to.q,moves.get(p.id).to.r)===key(origin.q,origin.r)&&!contacts.get(id).has(p.id)){hit(this.players[id],p);hit(p,this.players[id]);changed=true}}}
  const protectedIds=new Set([...contacts].filter(([id])=>this.players[id].shield>0).map(([id])=>id));
  for(const [id,others] of contacts){const p=this.players[id];if(protectedIds.has(id)){p.shield=0;this.event('shield',p);continue}const attacker=[...others].sort((a,b)=>a-b)[0];this.eliminate(p,this.players[attacker]);}
  // Protected karts involved in a collision stay put. No overlapping survivors.
  for(const p of active){if(!p.alive)continue;const m=moves.get(p.id);if(!m.moving)continue;p.fromQ=p.q;p.fromR=p.r;p.dir=m.dir;p.moveTick=this.ticks;p.movePeriod=p.slow>0?5:p.boosting?2:3;p.next=this.ticks+p.movePeriod;
   if(!contacts.has(p.id)){p.q=m.to.q;p.r=m.to.r}
  }
  const cuts=[];
  for(const p of active)if(p.alive&&moves.get(p.id).moving&&!contacts.has(p.id)){const id=this.trails.get(key(p.q,p.r));if(id!==undefined&&id!==p.id)cuts.push([this.players[id],p]);}
  const seen=new Set();for(const [p,by] of cuts)if(!seen.has(p.id)&&this.cut(p,by))seen.add(p.id);
  const claims=new Map();
  for(const p of active){if(!p.alive||!moves.get(p.id).moving||contacts.has(p.id))continue;const k=key(p.q,p.r);
   if(this.owners.get(k)===p.id){p.broken=false;if(p.patchPending){p.patchPending=false;for(const c of ring(p))if(!this.owners.has(c.k)&&!this.trails.has(c.k)){if(!claims.has(c.k))claims.set(c.k,[]);claims.get(c.k).push(p.id)}}if(p.trail.size){const blocked=new Set([...this.owners].filter(([,id])=>id===p.id).map(([k])=>k));for(const t of p.trail)blocked.add(t);
    for(const c of enclosed(blocked))if(this.owners.get(c)!==p.id){if(!claims.has(c))claims.set(c,[]);claims.get(c).push(p.id)}this.clearTrail(p);}
   }else if(!p.broken&&!this.trails.has(k)){p.trail.add(k);this.trails.set(k,p.id);}else if(!p.broken&&this.trails.get(k)!==p.id){this.clearTrail(p);p.broken=true;}
  }
  const gained=new Map();for(const [k,ids] of claims)if(new Set(ids).size===1){const id=ids[0];this.owners.set(k,id);gained.set(id,(gained.get(id)||0)+1)}
  for(const [id,n] of gained){const p=this.players[id];p.captured+=n;this.event('capture',p,n)}
  for(const p of active)if(p.alive&&moves.get(p.id).moving&&!contacts.has(p.id))this.pickup(p,key(p.q,p.r));
  // A player who loses every home cell must re-establish a safe seed.
  for(const p of active)if(p.alive&&![...this.owners.values()].includes(p.id)){const k=key(p.q,p.r);if(!this.trails.has(k)||this.trails.get(k)===p.id){this.clearTrail(p);this.owners.set(k,p.id);p.broken=false}}
  if(this.ticks%25===0&&this.items.size<12)this.spawnItem();
  this.updateStats();
  if(this.mode==='classic'&&this.time>=mode.duration)this.finish('Time up');
  if(this.mode==='survival'&&(!this.players[0].alive||this.players.filter(p=>p.alive).length===1))this.finish(this.players[0].alive?'Last kart standing':'Knocked out');
  if(this.mode==='endless'&&!this.players[0].alive)this.finish('Knocked out');
 }
}
