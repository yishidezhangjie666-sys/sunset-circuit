/* Held driving keys plus queued actions; actual HTML Start button supports mouse and focus. */
(function(S){
  'use strict';
  S.createInput=function(target,start){
    const held=new Set(),actions=[];
    const codes=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyP','KeyR','Enter'];
    target.addEventListener('keydown',e=>{
      if(!codes.includes(e.code))return;
      e.preventDefault();held.add(e.code);
      if(!e.repeat)actions.push(e.code);
    });
    target.addEventListener('keyup',e=>held.delete(e.code));
    target.addEventListener('blur',()=>held.clear());
    start.addEventListener('click',()=>actions.push('Enter'));
    return {read:()=>({throttle:held.has('ArrowUp')||held.has('KeyW'),brake:held.has('ArrowDown')||held.has('KeyS'),steer:Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'))}),take:()=>actions.splice(0)};
  };
})(window.SC);
