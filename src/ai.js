import {near,distance,CELLS} from './grid.js';
export function botDirection(game,p){
 const opts=near(p), home=[...game.owners].filter(([,id])=>id===p.id).map(([k])=>CELLS.get(k));
 const rivals=game.players.filter(x=>x.alive&&x.id!==p.id);
 const homeDist=c=>home.length?Math.min(...home.map(h=>distance(c,h))):99;
 const targetLength=({Blaze:6,Ghost:5,Viper:8,Nova:11,Phantom:8}[p.name]||7)+(game.difficulty==='expert'?3:game.difficulty==='easy'?-2:0);
 const returning=p.broken||p.trail.size>=targetLength||p.trail.size>1&&rivals.some(r=>distance(r,p)<3);
 const aggression=p.name==='Blaze'||p.name==='Viper'?1.5:0.7;
 let best=-Infinity,dir=p.dir;
 for(const n of opts){
  const own=game.owners.get(n.k)===p.id, trail=game.trails.get(n.k), rivalDist=Math.min(...rivals.map(r=>distance(n,r)),99);
  let s=game.random()*(game.difficulty==='easy'?18:5)+(n.i===p.dir?3:0)-(n.i===(p.dir+3)%6?8:0);
  if(returning)s+=own?42:-homeDist(n)*8;
  else{s+=own?-7:8;s+=Math.min(homeDist(n),4)*2.4;if(p.trail.size>2&&own)s+=10;}
  if(trail===p.id)s-=35;
  if(trail!==undefined&&trail!==p.id)s+=22*aggression;
  if(rivalDist===0)s-=70;else if(rivalDist===1)s-=16;
  if(distance(n)>14)s-=6;
  if(!returning&&game.items.has(n.k))s+=14;
  if(s>best){best=s;dir=n.i}
 }
 return dir;
}
