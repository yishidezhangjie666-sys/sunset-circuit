/* Pure-pursuit racers use the same tyres and engine as the player. */
(function(S){
  'use strict';
  function control(c,time){
    const n=S.track.nearest(c.x,c.y), speed=Math.hypot(c.vx,c.vy);
    const wobble=Math.sin(time*.71+c.id*2.2)*3;
    const target=S.track.at(n.s+30+speed*.23,(c.id-2)*4+wobble);
    const error=S.angle(Math.atan2(target.y-c.y,target.x-c.x)-c.angle);
    const ahead=S.track.at(n.s+95);
    const bend=Math.abs(S.angle(ahead.angle-n.angle));
    const mistake=Math.sin(time*.44+c.id*3)> .985 ? 15:0;
    const wanted=180+c.id*3-Math.min(90,bend*78)-mistake;
    return {steer:S.clamp(error*2.1,-1,1),throttle:speed<wanted,brake:speed>wanted+12};
  }
  S.ai={control};
})(window.SC);
