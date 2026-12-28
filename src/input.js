import {angleDir} from './grid.js';
const KEYS={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
export class Input{
 constructor(canvas,joystick,stick,boostBtn,onPause){
  this.dir=0;this.mode='keyboard';this.keys=new Set();this.pointer=null;this.mouseBoost=false;this.touchBoost=false;this.enabled=false;
  window.addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.repeat){onPause();return}if(!this.enabled||e.target?.matches?.('select,input'))return;if(KEYS[e.code]||e.code==='Space'){e.preventDefault();this.keys.add(e.code);if(KEYS[e.code])this.mode='keyboard'}});
  window.addEventListener('keyup',e=>this.keys.delete(e.code));
  window.addEventListener('blur',()=>this.clear());
  canvas.addEventListener('pointermove',e=>{if(!this.enabled||e.pointerType==='touch')return;this.mode='mouse';this.pointer={x:e.clientX,y:e.clientY}});
  canvas.addEventListener('pointerdown',e=>{if(!this.enabled||e.pointerType==='touch')return;this.mode='mouse';this.pointer={x:e.clientX,y:e.clientY};if(e.button===0)this.mouseBoost=true});
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')this.mouseBoost=false});
  window.addEventListener('pointercancel',()=>this.clear());
  canvas.addEventListener('pointerleave',()=>{this.pointer=null;this.mouseBoost=false});
  let touchId=null;
  const move=e=>{if(!this.enabled||e.pointerId!==touchId)return;const b=joystick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,l=Math.hypot(x,y),max=b.width*.31;stick.style.transform='translate('+x*Math.min(1,max/(l||1))+'px,'+y*Math.min(1,max/(l||1))+'px)';if(l>10){this.mode='touch';this.dir=angleDir(x,y)}};
  joystick.addEventListener('pointerdown',e=>{if(!this.enabled)return;touchId=e.pointerId;joystick.setPointerCapture(touchId);move(e)});
  joystick.addEventListener('pointermove',move);
  const end=e=>{if(e.pointerId===touchId){touchId=null;stick.style.transform=''}};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(name,end);
  boostBtn.addEventListener('pointerdown',e=>{if(this.enabled){boostBtn.setPointerCapture(e.pointerId);this.touchBoost=true}});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])boostBtn.addEventListener(name,()=>this.touchBoost=false);
 }
 clear(){this.keys.clear();this.mouseBoost=false;this.touchBoost=false;this.pointer=null}
 read(screen){if(this.mode==='keyboard'){let x=0,y=0;for(const k of this.keys)if(KEYS[k]){x+=KEYS[k][0];y+=KEYS[k][1]}if(x||y)this.dir=angleDir(x,y)}
 else if(this.mode==='mouse'&&this.pointer){const x=this.pointer.x-screen.x,y=this.pointer.y-screen.y;if(Math.hypot(x,y)>24)this.dir=angleDir(x,y)}
 return {dir:this.dir,boost:this.mouseBoost||this.touchBoost||this.keys.has('Space')}}
}
