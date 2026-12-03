// No browser package needed: execute the actual classic scripts in an instrumented browser shell.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const listeners={},docListeners={},buttonListeners={},labels=[];
const gradient={addColorStop(){}};
let draws=0,frame;
const context=new Proxy({}, {get:(_,key)=>key==='createLinearGradient'?()=>gradient:key==='fillText'?(t)=>labels.push(t):()=>{draws++;},set:()=>true});
const canvas={width:1280,height:800,getContext:()=>context};
const button={style:{},hidden:false,addEventListener:(n,fn)=>buttonListeners[n]=fn};
const status={textContent:''};
const window={innerWidth:1280,innerHeight:800,devicePixelRatio:1,location:{search:'?shot=race'},addEventListener:(n,fn)=>(listeners[n]??=[]).push(fn)};
const document={hidden:false,createElement:()=>({...canvas}),getElementById:id=>({game:canvas,start:button,status}[id]),addEventListener:(n,fn)=>docListeners[n]=fn};
const env=vm.createContext({window,document,URLSearchParams,performance:{now:()=>0},requestAnimationFrame:fn=>frame=fn,console});
for(const name of ['config','track','physics','ai','render','input','shots','main'])vm.runInContext(readFileSync(new URL(`../game/src/${name}.js`,import.meta.url),'utf8'),env,{filename:name+'.js'});
const S=window.SC,T=S.track,P=S.physics;
assert(T.length>2500&&T.points.length>300);
for(let s=0;s<T.length;s+=37){const a=T.at(s),b=T.nearest(a.x,a.y);assert(b.distance<.01);assert(Math.abs(b.s-a.s)<.01);}
const fast=P.car(0,90);for(let i=0;i<240;i++)P.drive(fast,{throttle:true,steer:0},S.STEP);
assert(fast.speed>150,'acceleration');
const before=fast.speed;for(let i=0;i<60;i++)P.drive(fast,{brake:true,steer:0},S.STEP);assert(fast.speed<before-50,'braking');
const turning=P.car(0,90);turning.vx=120;const heading=turning.angle;for(let i=0;i<40;i++)P.drive(turning,{throttle:true,steer:1},S.STEP);assert(turning.angle>heading+.2,'speed-dependent steering');
const road=P.car(0,100),grass=P.car(0,100);Object.assign(grass,{x:500,y:430});road.vx=grass.vx=180;
for(let i=0;i<50;i++){P.drive(road,{throttle:true,steer:0},S.STEP);P.drive(grass,{throttle:true,steer:0},S.STEP);}assert(grass.speed<road.speed*.6,'grass slowdown');
const reverse=P.car(0,200);reverse.vx=-60;reverse.vy=0;T.updateProgress(reverse,1);assert(reverse.wrongWay,'wrong-way detection');
const gate=P.car(0,-10);let elapsed=0;
for(let distance=-5;distance<T.length*3+5;distance+=5){const p=T.at(distance);Object.assign(gate,{x:p.x,y:p.y,vx:Math.cos(p.angle)*140,vy:Math.sin(p.angle)*140});elapsed+=.04;T.updateProgress(gate,elapsed);}
assert.equal(gate.laps,3);assert(gate.finished);assert.equal(gate.lapTimes.length,3);assert(gate.finishTime>0);
const shortcut=P.car(0,10);const far=T.at(T.length*.9);Object.assign(shortcut,far);T.updateProgress(shortcut,2);assert.equal(shortcut.laps,0,'teleport cannot award lap');
const bots=[1,2,3].map(id=>P.car(id,-30-id*31,10));let maxOff=0;
for(let i=0;i<120*45;i++)for(const bot of bots){P.drive(bot,S.ai.control(bot,i*S.STEP),S.STEP);T.updateProgress(bot,i*S.STEP);maxOff=Math.max(maxOff,T.nearest(bot.x,bot.y).distance);}
for(const bot of bots)assert(bot.progress>T.length*2,`AI ${bot.id} completes circuit: ${bot.progress}/${T.length}, max off ${maxOff}`);
assert(maxOff<S.ROAD+12,`AI recover small verge excursions: max distance ${maxOff.toFixed(1)}px`);
const race=S.createRace();race.start();race.countdown=-1;
const player=race.cars[0],f=T.at(T.length-1);Object.assign(player,{x:f.x,y:f.y,angle:f.angle,vx:160,vy:0,progress:T.length*3-1,lastS:T.length-1,nextGate:24,laps:2,lapTimes:[30,31],lapStart:61});race.elapsed=91;
for(let i=0;i<5;i++)race.step(S.STEP,{throttle:true,steer:0});assert.equal(race.mode,'results');assert.equal(player.lapTimes.length,3);
for(const name of ['start','race','finish','end']){
  window.race.shot(name);assert(window.__shotReady);const original=JSON.stringify(window.race.state);
  if(name==='race'||name==='finish')assert.equal(window.race.state.cars[0].nextGate,Math.floor(window.race.state.cars[0].progress/(T.length/8))+1,'preset resumes at correct checkpoint');
  frame(1000);frame(2000);assert.equal(JSON.stringify(window.race.state),original,`${name} frozen`);
  window.race.shot(name);assert.equal(JSON.stringify(window.race.state),original,`${name} deterministic`);
}
assert(draws>1000&&labels.includes('LAP 2/3')&&labels.includes('km/h')&&labels.includes('CHEQUERED FLAG'),'renderer and HUD wiring');
window.race.shot('start');buttonListeners.click();frame(2100);assert.equal(window.race.state.mode,'racing');assert(!window.race.state.frozen);assert(button.hidden);
const key=code=>listeners.keydown.forEach(fn=>fn({code,repeat:false,preventDefault(){}}));
key('KeyP');frame(2200);assert.equal(window.race.state.mode,'paused');key('KeyP');frame(2300);assert.equal(window.race.state.mode,'racing');
key('KeyR');frame(2400);assert.equal(window.race.state.cars[0].laps,0);
assert(docListeners.visibilitychange&&listeners.blur&&listeners.resize,'lifecycle handlers');
const a=P.car(0,200),b=P.car(1,201);a.vx=100;b.vx=90;P.collide([a,b]);assert(Math.hypot(a.x-b.x,a.y-b.y)>=23.9,'car collision separates both');
console.log(`PASS: track/checkpoints, physics, wrong way, three laps/results, all three AI (${bots.map(bot=>(bot.progress/T.length).toFixed(2)).join('/')} laps; max line deviation ${maxOff.toFixed(1)}px), four frozen presets, HUD/render, keyboard/button/pause/restart. ${Math.round(T.length)}px circuit.`);
