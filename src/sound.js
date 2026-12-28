// Original procedural arcade sound effects (no music, no external assets).
export class Sound{
 constructor(){this.enabled=true;this.ctx=null}
 unlock(){try{this.ctx??=new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})}catch{}}
 play(type){if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
 const sounds={capture:[420,1000,.26,'sine'],cut:[800,220,.15,'triangle'],ko:[170,41,.45,'sawtooth'],pickup:[570,1190,.17,'sine'],shield:[220,660,.18,'triangle'],respawn:[260,620,.25,'sine'],finish:[350,700,.5,'triangle'],start:[280,520,.19,'sine']};const [a,b,d,w]=sounds[type]||sounds.start;
 const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=w;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+d+.02);
 }
}
