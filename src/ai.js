import {near,distance,CELLS} from './grid.js';

// Find a safe route back to any home cell without crossing a lethal own trail.
function homeRoutes(game,p,home){
 const heights=new Map(),queue=[];
 const blocked=k=>{
  const id=game.trails.get(k);
  if(id===undefined)return false;
  if(id===p.id)return game.owners.get(k)!==p.id;
  return game.trailProtected(game.players[id]);
 };
 for(const c of home){if(!blocked(c.k)){heights.set(c.k,0);queue.push(c)}}
 for(let i=0;i<queue.length;i++)for(const n of near(queue[i])){
  if(heights.has(n.k)||blocked(n.k))continue;
  heights.set(n.k,heights.get(queue[i].k)+1);queue.push(n);
 }
 return heights;
}
export function botDirection(game,p){
 const opts=near(p),home=[...game.owners].filter(([,id])=>id===p.id).map(([k])=>CELLS.get(k));
 const rivals=game.players.filter(x=>x.alive&&x.id!==p.id);
 const homeDist=c=>home.length?Math.min(...home.map(h=>distance(c,h))):99;
 const targetLength=({Blaze:6,Ghost:5,Viper:8,Nova:11,Phantom:8}[p.name]||7)+(game.difficulty==='expert'?3:game.difficulty==='easy'?-2:0);
 const exposed=[...p.trail].map(k=>CELLS.get(k));
 const threatened=exposed.length>0&&rivals.some(r=>exposed.some(t=>distance(r,t)<=2));
 const returning=p.broken||p.trail.size>=targetLength||p.trail.size>1&&(threatened||rivals.some(r=>distance(r,p)<3));
 const routes=returning?homeRoutes(game,p,home):null;
 const aggression=p.name==='Blaze'||p.name==='Viper'?1.5:.7;
 const attackRadius=game.difficulty==='expert'?7:game.difficulty==='easy'?3:5;
 const targets=[...game.trails].filter(([k,id])=>id!==p.id&&!game.trailProtected(game.players[id])&&distance(p,CELLS.get(k))<=attackRadius).map(([k])=>CELLS.get(k));
 const targetDist=c=>Math.min(...targets.map(t=>distance(c,t)),99);
 let best=-Infinity,dir=p.dir;
 for(const n of opts){
  const own=game.owners.get(n.k)===p.id,trail=game.trails.get(n.k),rivalDist=Math.min(...rivals.map(r=>distance(n,r)),99);
  let s=game.random()*(game.difficulty==='easy'?18:5)+(n.i===p.dir?3:0)-(n.i===(p.dir+3)%6?8:0);
  if(returning)s+=own?65:-((routes.get(n.k)??99)*8);
  else{s+=own?-7:8;s+=Math.min(homeDist(n),4)*2.4;if(p.trail.size>2&&own)s+=10;
    if(targets.length)s+=(targetDist(p)-targetDist(n))*16*aggression;
  }
  if(trail===p.id&&!own)s-=1000;
  if(trail!==undefined&&trail!==p.id)s+=game.trailProtected(game.players[trail])?-1200:70*aggression;
  if(rivalDist===0)s-=450;else if(rivalDist===1)s-=30;
  if(distance(n)>14)s-=6;
  if(!returning&&game.items.has(n.k))s+=14;
  if(s>best){best=s;dir=n.i}
 }
 return dir;
}
