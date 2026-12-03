/* Fixed-step race lifecycle. State is public for capture and local inspection. */
(function(S){
  'use strict';
  function createRace(){
    const state={mode:'title',cars:[],elapsed:0,countdown:3,position:1,frozen:false,shot:null};
    state.reset=function(){
      state.cars=[0,1,2,3].map(i=>S.physics.car(i,-32-i*31,(i%2?1:-1)*15));
      Object.assign(state,{mode:'title',elapsed:0,countdown:3,position:1,frozen:false,shot:null});
    };
    state.start=function(){state.reset();state.mode='racing';};
    state.step=function(dt,control){
      if(state.frozen||state.mode!=='racing')return;
      state.countdown-=dt;
      if(state.countdown>0)return;
      state.elapsed+=dt;
      state.cars.forEach(c=>{
        S.physics.drive(c,c.id?S.ai.control(c,state.elapsed):control,dt);
        S.track.updateProgress(c,state.elapsed);
      });
      S.physics.collide(state.cars);
      const p=state.cars[0];
      state.position=1+state.cars.slice(1).filter(c=>c.finished?(p.finished?c.finishTime<p.finishTime:true):!p.finished&&c.progress>p.progress).length;
      if(p.finished)state.mode='results';
    };
    state.reset();return state;
  }
  S.createRace=createRace;
  const canvas=document.getElementById('game'),button=document.getElementById('start'),status=document.getElementById('status');
  const renderer=S.createRenderer(canvas),input=S.createInput(window,button),state=createRace();
  let accumulator=0,last=performance.now(),oldMode='';
  function layout(){
    button.hidden=state.mode!=='title';
    const v=renderer.view(),ratio=Math.min(window.devicePixelRatio||1,2);
    const scale=v.scale/ratio;
    button.style.left=`${(v.x+555*v.scale)/ratio}px`;button.style.top=`${(v.y+493*v.scale)/ratio}px`;
    button.style.width=`${280*scale}px`;button.style.height=`${43*scale}px`;button.style.fontSize=`${12*scale}px`;
    if(oldMode!==state.mode){status.textContent=state.mode==='results'?`Race complete. ${S.ordinal(state.position)} place. Total ${S.time(state.cars[0].finishTime)}.`:state.mode==='title'?'Sunset Circuit. Press Enter or click Start.':state.mode==='paused'?'Paused. Press P to resume.':'Race started. Three laps. Use arrows or WASD.';oldMode=state.mode;}
  }
  function shot(name){
    window.__shotReady=false;S.stageShot(state,['start','race','finish','end'].includes(name)?name:'start');
    accumulator=0;layout();renderer.draw(state);window.__shotReady=true;
  }
  window.race={state,shot};
  function frame(now){
    const actions=input.take();
    if(actions.length){
      state.frozen=false;state.shot=null;window.__shotReady=false;
      for(const action of actions){
        if(action==='KeyR'){state.start();accumulator=0;}
        else if(action==='Enter'&&(state.mode==='title'||state.mode==='results')){state.start();accumulator=0;}
        else if(action==='KeyP'&&['racing','paused'].includes(state.mode))state.mode=state.mode==='paused'?'racing':'paused';
        else if(state.mode==='title'&&['ArrowUp','KeyW'].includes(action))state.start();
      }
    }
    const dt=Math.min((now-last)/1000,.1);last=now;
    if(!state.frozen&&state.mode==='racing'){
      accumulator+=dt;while(accumulator>=S.STEP){state.step(S.STEP,input.read());accumulator-=S.STEP;}
    }else accumulator=0;
    layout();renderer.draw(state);requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!state.frozen&&state.mode==='racing'){state.mode='paused';}});
  window.addEventListener('blur',()=>{if(!state.frozen&&state.mode==='racing')state.mode='paused';});
  const preset=new URLSearchParams(window.location.search).get('shot');
  if(preset)shot(preset);else{layout();renderer.draw(state);}
  requestAnimationFrame(frame);
})(window.SC);
