import {Game,KARTS,MODES,TICK} from './engine.js';
import {BOARD} from './grid.js';
import {Renderer,kart} from './render.js';
import {Input} from './input.js';
import {Sound} from './sound.js';
const $=id=>document.getElementById(id),show=(id,yes)=>$(id).classList.toggle('hidden',!yes);
const sound=new Sound(),render=new Renderer($('arena'),$('minimap'));
let state='menu',mode='classic',selected=0,game,acc=0,prev=0,countdown=3,hudTimer=0;
let prefs={};try{prefs=JSON.parse(localStorage.getItem('hex-karts-v2')||'{}')||{}}catch{}
const save=()=>{try{localStorage.setItem('hex-karts-v2',JSON.stringify(prefs))}catch{}};
sound.enabled=prefs.sound!==false;$('sound').textContent=sound.enabled?'♫':'×';
const input=new Input($('arena'),$('joystick'),$('stick'),$('touchboost'),togglePause);
const pct=n=>(n/BOARD.length*100).toFixed(1)+'%';
const time=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function record(){$('record').textContent='PERSONAL BEST — '+pct(prefs.best||0)}
function buildGarage(){const el=$('kart-list');el.replaceChildren();for(const [i,k] of KARTS.entries()){const b=document.createElement('button');b.type='button';b.className=i===selected?'selected':'';b.setAttribute('aria-pressed',String(i===selected));const c=document.createElement('canvas');c.width=160;c.height=55;kart(c.getContext('2d'),80,26,0,k.color,.9);b.append(c,document.createTextNode(k.name));b.onclick=()=>{selected=i;buildGarage()};el.append(b)}}
buildGarage();record();
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;show('respawn-option',mode==='endless');for(const x of document.querySelectorAll('[data-mode]')){x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))}};
function event(type,p,data){render.event(type,p,data);if(p.id===0||type==='ko'&&data?.id===0)sound.play(type);if(type==='respawn'&&p.id===0){input.dir=p.dir;input.clear();}
 if(state!=='playing')return;
 let msg=type==='capture'?p.name+' captured '+data+' hexes':
 type==='ko'?(p.deathReason==='self-trail'?p.name+' crossed their own trail':data?data.name+' eliminated '+p.name+(p.deathReason==='trail'?' · trail cut':' · collision'):p.name+' knocked out'):
 type==='pickup'&&p.id===0?'Picked up '+data:type==='respawn'&&p.id===0?'Back in the arena':null;
 if(msg){const row=document.createElement('div');row.textContent=msg;$('feed').prepend(row);while($('feed').children.length>3)$('feed').lastChild.remove();setTimeout(()=>row.remove(),4200)}
}
function menu(){state='menu';input.enabled=false;input.clear();show('menu',true);show('hud',false);show('pause',false);show('dialog',false);show('countdown',false);show('reentry',false);game=new Game({kart:selected});render.reset(game);acc=0;record()}
function start(){sound.unlock();sound.play('start');game=new Game({mode,difficulty:$('difficulty').value,kart:selected,onEvent:event,endlessRespawn:$('endless-respawn').checked});render.reset(game);state='countdown';countdown=3;acc=0;input.clear();input.dir=0;input.mode='keyboard';input.enabled=false;$('feed').replaceChildren();show('menu',false);show('dialog',false);show('reentry',false);show('hud',true);show('pause',true);show('countdown',true);show('touch',matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0);$('mode-label').textContent=MODES[mode].name.toUpperCase();$('countdown').textContent='3';updateHud()}
function togglePause(){if(state==='playing'){state='paused';input.enabled=false;input.clear();show('dialog',true);$('dialog-label').textContent='MATCH PAUSED';$('dialog-title').textContent='Take a breath.';$('dialog-text').textContent='Your match is frozen.';$('results').replaceChildren();show('resume',true);show('again',false)}else if(state==='paused'){state='playing';input.enabled=true;show('dialog',false)}}
function finish(){state='result';input.enabled=false;input.clear();show('dialog',true);show('reentry',false);show('pause',false);show('resume',false);show('again',true);const r=game.result;prefs.best=Math.max(prefs.best||0,r.peak);save();$('dialog-label').textContent=r.reason.toUpperCase();$('dialog-title').textContent=r.winner==='You'?'Arena owned.':r.winner?r.winner+' wins.':'Run complete.';$('dialog-text').textContent='Rank #'+r.rank+' · '+time(r.time)+' played';const fields=[['Territory',pct(r.territory)],['Peak control',pct(r.peak)],['Knockouts',r.ko],['Trail cuts',r.cuts],['Hexes captured',r.captured],['Deaths',r.deaths]];$('results').replaceChildren(...fields.map(([label,value])=>{const d=document.createElement('div'),s=document.createElement('small'),b=document.createElement('b');s.textContent=label;b.textContent=value;d.append(s,b);return d}));}
function updateHud(){const counts=game.counts(),p=game.players[0],rank=[...game.players].sort((a,b)=>counts[b.id]-counts[a.id]||b.peak-a.peak||a.id-b.id);$('territory').textContent=pct(counts[0]);$('territory-bar').style.width=pct(counts[0]);$('rank').textContent='#'+(rank.indexOf(p)+1)+' / 6 · '+p.ko+' KOs';$('timer').textContent=time(mode==='classic'?180-game.time:game.time);$('alive').textContent=game.players.filter(p=>p.alive).length+'/6';
 $('ranking').replaceChildren(...rank.map((p,i)=>{const row=document.createElement('div');row.className='leader-row'+(p.id===0?' you':'');const n=document.createElement('small'),dot=document.createElement('i'),name=document.createElement('span'),score=document.createElement('span');n.textContent=i+1;dot.style.background=p.color;name.textContent=p.name;score.textContent=p.alive?pct(counts[p.id]):'OUT';row.append(n,dot,name,score);return row}));
 // Keep the best even when the player leaves a continuous Endless session.
 if(p.peak>(prefs.best||0)){prefs.best=p.peak;save()}
 const waiting=!p.alive&&!game.over&&game.canRespawn(p);
 show('reentry',waiting);
 if(waiting){const remaining=Math.max(0,Math.ceil(p.respawnAt-game.time));
  $('reentry-label').textContent=p.deathReason==='trail'?'TRAIL CUT':p.deathReason==='self-trail'?'SELF TRAIL':'COLLISION';
  $('reentry-time').textContent=remaining?String(remaining):'…';
  $('reentry-detail').textContent=remaining?'Re-entering arena':'Waiting for safe spawn';
 }
 $('energy').textContent=Math.floor(p.energy)+'%';$('nitro-bar').style.width=p.energy+'%';$('status').textContent=p.spawnProtection>0?'SPAWN PROTECTED':p.shield>0?'SHIELD ACTIVE':p.phase>0?'PHASE ACTIVE':p.slow>0?'SLOWED':p.patchPending?'PATCH ON RETURN':p.boosting?'BOOSTING':p.forcedBoost>0?'NITRO PICKUP':'SPACE / HOLD CLICK';$('tip').textContent=!p.alive?(waiting?'Territory lost · re-entry pending':'Eliminated · territory lost'):p.trail.size?'Trail exposed! Return home to capture '+p.trail.size+' hexes.':'Leave your territory to begin a trail.';render.radar(game)}
$('start').onclick=start;$('again').onclick=start;$('resume').onclick=togglePause;$('pause').onclick=togglePause;$('leave').onclick=menu;$('home').onclick=e=>{e.preventDefault();if(state==='playing')togglePause();else menu()};$('sound').onclick=()=>{sound.unlock();sound.enabled=!sound.enabled;prefs.sound=sound.enabled;save();$('sound').textContent=sound.enabled?'♫':'×';$('sound').setAttribute('aria-pressed',String(sound.enabled))};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')togglePause()});
function loop(now){const dt=Math.min(.1,(now-(prev||now))/1000);prev=now;if(state==='countdown'){countdown-=dt;$('countdown').textContent=Math.max(1,Math.ceil(countdown));if(countdown<=0){state='playing';input.enabled=true;document.activeElement?.blur();show('countdown',false);sound.play('start')}}
 if(state==='playing'){acc+=dt;while(acc>=TICK&&!game.over){const p=game.players[0],screen=render.screen(p,game.ticks+acc/TICK);game.step(input.read(screen));acc-=TICK}hudTimer+=dt;if(hudTimer>.15||game.over){updateHud();hudTimer=0}if(game.over)finish()}
 render.draw(game,game.ticks+acc/TICK,state==='paused'?0:dt,state==='menu');requestAnimationFrame(loop)}
menu();requestAnimationFrame(loop);
