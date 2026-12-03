/* Explicit deterministic fixtures, frozen until a driving key or action is received. */
(function(S){
  'use strict';
  S.stageShot=function(state,name){
    state.reset();state.frozen=true;state.shot=name;
    if(name==='start'){state.mode='title';return;}
    state.mode='racing';state.countdown=-1;state.elapsed=51.84;
    const p=state.cars[0];
    const base=name==='race'?S.track.length*.425:S.track.length+(name==='end'?24:-2);
    state.cars.forEach((c,i)=>{
      const distance=base+(name==='race'?[0,65,-68,-135]:[0,-65,-125,-185])[i];
      const a=S.track.at(distance,[0,-8,10,-5][i]);
      Object.assign(c,{x:a.x,y:a.y,angle:a.angle+(i===0&&name==='race'?.13:0),speed:164-i*6,vx:Math.cos(a.angle)*(164-i*6),vy:Math.sin(a.angle)*(164-i*6),laps:name==='race'?1:2,progress:S.track.length*(name==='race'?1:2)+distance,lastS:a.s,nextGate:16,lapTimes:name==='race'?[34.27]:[34.27,33.14],lapStart:name==='race'?34.27:67.41});
      c.nextGate=Math.floor(c.progress/(S.track.length/8))+1;
    });
    if(name==='race'){
      p.slip=23;state.position=2;
      for(let i=0;i<25;i++){const q=S.track.at(base-i*2.8);p.trail.push({x:q.x,y:q.y,angle:q.angle,life:1-i*.025});}
    }else{
      state.elapsed=100.26;state.position=1;
      if(name==='end'){
        p.laps=3;p.finished=true;p.finishTime=100.26;p.lapTimes=[34.27,33.14,32.85];state.mode='results';
      }
    }
  };
})(window.SC);
