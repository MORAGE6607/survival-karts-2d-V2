import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
class El extends EventTarget{
 constructor(){super();this.children=[];this.style={};this.dataset={};this.attrs={};this.classList={hidden:false,toggle:(k,v)=>{if(k==='hidden')this.classList.hidden=v}}}
 append(...x){this.children.push(...x)} prepend(x){this.children.unshift(x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this.attrs[k]=v} getBoundingClientRect(){return{width:1280,height:720,left:0,top:0}} getContext(){const grad={addColorStop(){}};return new Proxy({createLinearGradient(){return grad}},{get:(t,k)=>t[k]??(()=>{}),set:()=>true})} matches(){return false}blur(){} remove(){} get lastChild(){return {remove:()=>this.children.pop()}}
}
test('UI module initializes, renders menu, starts a match, updates HUD and pauses using mocked DOM and Canvas',async()=>{
 const ids=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));
 const modes=['classic','survival','endless'].map(mode=>{const el=new El();el.dataset.mode=mode;return el});
 globalThis.document=new El();Object.assign(document,{getElementById:id=>ids.get(id),querySelectorAll:()=>modes,createElement:()=>new El(),createTextNode:s=>s,activeElement:new El()});
 globalThis.window=new El();Object.defineProperty(globalThis,'navigator',{value:{maxTouchPoints:0},configurable:true});globalThis.devicePixelRatio=1;globalThis.matchMedia=()=>({matches:false});globalThis.localStorage={getItem:()=>null,setItem:()=>{}};let frame;globalThis.requestAnimationFrame=fn=>{frame=fn};
 ids.get('difficulty').value='normal';ids.get('endless-respawn').checked=true;await import('../src/main.js');
 assert.equal(ids.get('kart-list').children.length,6);frame(100);modes[2].onclick();assert.equal(ids.get('respawn-option').classList.hidden,false);modes[0].onclick();assert.equal(ids.get('respawn-option').classList.hidden,true);ids.get('kart-list').children[2].onclick();ids.get('start').onclick();
 assert.equal(ids.get('menu').classList.hidden,true);assert.equal(ids.get('hud').classList.hidden,false);
 for(let t=200;t<=3800;t+=100) frame(t);
 assert.equal(ids.get('countdown').classList.hidden,true);assert.equal(ids.get('ranking').children.length,6);
 ids.get('pause').onclick();assert.equal(ids.get('dialog').classList.hidden,false);
 ids.get('resume').onclick();assert.equal(ids.get('dialog').classList.hidden,true);
 ids.get('pause').onclick();ids.get('leave').onclick();assert.equal(ids.get('menu').classList.hidden,false);
});
