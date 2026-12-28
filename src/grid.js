export const RADIUS=16, SIZE=34;
export const DIRS=[{q:1,r:0},{q:1,r:-1},{q:0,r:-1},{q:-1,r:0},{q:-1,r:1},{q:0,r:1}].map((d,i)=>({...d,angle:-i*Math.PI/3}));
export const key=(q,r)=>q+','+r;
// Axial distance uses differences in q, r and q+r.
export const distance=(a,b={q:0,r:0})=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));
export const inside=(q,r)=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=RADIUS;
export const world=(q,r)=>({x:SIZE*Math.sqrt(3)*(q+r/2),y:SIZE*1.5*r});
export const BOARD=[];
for(let q=-RADIUS;q<=RADIUS;q++)for(let r=-RADIUS;r<=RADIUS;r++)if(inside(q,r))BOARD.push({q,r,k:key(q,r),...world(q,r)});
export const CELLS=new Map(BOARD.map(c=>[c.k,c]));
export const near=(c)=>DIRS.map((d,i)=>({q:c.q+d.q,r:c.r+d.r,i,k:key(c.q+d.q,c.r+d.r)})).filter(n=>inside(n.q,n.r));
export const ring=(c,r=1)=>BOARD.filter(n=>distance(c,n)<=r);
export const angleDir=(x,y)=>((Math.round(-Math.atan2(y,x)/(Math.PI/3))%6)+6)%6;
export function enclosed(blocked){
 const outside=new Set(), queue=[];
 for(const c of BOARD)if(distance(c)===RADIUS&&!blocked.has(c.k)){outside.add(c.k);queue.push(c)}
 for(let i=0;i<queue.length;i++)for(const n of near(queue[i]))if(!blocked.has(n.k)&&!outside.has(n.k)){outside.add(n.k);queue.push(n)}
 return BOARD.filter(c=>!outside.has(c.k)).map(c=>c.k);
}
