import test from 'node:test';
import assert from 'node:assert/strict';
import {Input} from '../src/input.js';
class Surface extends EventTarget{style={};getBoundingClientRect(){return{left:0,top:0,width:100,height:100}}setPointerCapture(){}}
function fire(target,type,fields={}){const ev=new Event(type,{cancelable:true});Object.assign(ev,fields);target.dispatchEvent(ev)}
test('mouse, keyboard, touch steering, boost and pause switch correctly',()=>{
 globalThis.window=new Surface();const canvas=new Surface(),joy=new Surface(),stick=new Surface(),boost=new Surface();let paused=0;
 const input=new Input(canvas,joy,stick,boost,()=>paused++);input.enabled=true;
 fire(canvas,'pointermove',{pointerType:'mouse',clientX:90,clientY:50});assert.equal(input.read({x:50,y:50}).dir,0);
 fire(canvas,'pointermove',{pointerType:'mouse',clientX:10,clientY:50});assert.equal(input.read({x:50,y:50}).dir,3);
 fire(canvas,'pointerdown',{pointerType:'mouse',clientX:10,clientY:50,button:0});assert.equal(input.read({x:50,y:50}).boost,true);
 fire(window,'pointerup',{pointerType:'mouse'});assert.equal(input.read({x:50,y:50}).boost,false);
 // Browser key events carry a focused DOM element; mock it on the window target.
 window.matches=()=>false;
 fire(window,'keydown',{code:'KeyD'});assert.equal(input.read({x:50,y:50}).dir,0);
 fire(window,'keydown',{code:'Space'});assert.equal(input.read({x:50,y:50}).boost,true);
 fire(window,'keyup',{code:'Space'});fire(window,'keyup',{code:'KeyD'});
 fire(joy,'pointerdown',{pointerId:7,clientX:10,clientY:50});assert.equal(input.read({x:50,y:50}).dir,3);
 fire(boost,'pointerdown',{pointerId:8});assert.equal(input.read({x:50,y:50}).boost,true);
 fire(boost,'pointerup',{pointerId:8});assert.equal(input.read({x:50,y:50}).boost,false);
 fire(window,'keydown',{code:'Escape',repeat:false});assert.equal(paused,1);
});
