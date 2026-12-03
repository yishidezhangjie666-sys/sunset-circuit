/* One continuous Catmull-Rom circuit, arc-length racing line and ordered timing gates. */
(function (S) {
  'use strict';
  const knots = [[420,625],[760,625],[1020,625],[1145,590],[1170,500],[1110,415],[1010,405],[910,485],[830,500],[785,430],[810,340],[745,270],[635,295],[540,230],[400,195],[240,205],[135,280],[125,405],[215,520],[325,600]];
  const points = [];
  for (let i = 0; i < knots.length; i++) {
    const p = [-1,0,1,2].map(k => knots[(i + k + knots.length) % knots.length]);
    for (let j = 0; j < 24; j++) {
      const t = j / 24, t2 = t*t, t3 = t2*t;
      const value = a => .5*((2*p[1][a])+(-p[0][a]+p[2][a])*t+(2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*t2+(-p[0][a]+3*p[1][a]-3*p[2][a]+p[3][a])*t3);
      points.push({x:value(0), y:value(1), s:0});
    }
  }
  let length = 0;
  points.forEach((p,i) => {
    p.s = length;
    const q = points[(i+1)%points.length];
    p.len = Math.hypot(q.x-p.x,q.y-p.y);
    p.angle = Math.atan2(q.y-p.y,q.x-p.x);
    length += p.len;
  });
  function at(distance, offset = 0) {
    const s = ((distance % length) + length) % length;
    let lo = 0, hi = points.length-1;
    while (lo < hi) { const m = Math.ceil((lo+hi)/2); if (points[m].s <= s) lo=m; else hi=m-1; }
    const p=points[lo], q=points[(lo+1)%points.length], t=(s-p.s)/p.len;
    return {x:p.x+(q.x-p.x)*t-Math.sin(p.angle)*offset, y:p.y+(q.y-p.y)*t+Math.cos(p.angle)*offset, angle:p.angle, s};
  }
  function nearest(x,y) {
    let best = {distance:Infinity};
    points.forEach((p,i) => {
      const q=points[(i+1)%points.length], dx=q.x-p.x, dy=q.y-p.y;
      const t=S.clamp(((x-p.x)*dx+(y-p.y)*dy)/(p.len*p.len),0,1);
      const px=p.x+dx*t, py=p.y+dy*t, distance=Math.hypot(x-px,y-py);
      if (distance < best.distance) best={x:px,y:py,distance,s:p.s+t*p.len,angle:p.angle};
    });
    return best;
  }
  function initProgress(car, distance) {
    car.progress=distance; car.lastS=at(distance).s;
    car.nextGate=1; car.laps=0; car.lapTimes=[]; car.lapStart=0; car.wrongWay=false; car.finished=false;
  }
  function updateProgress(car, elapsed) {
    const n=nearest(car.x,car.y);
    let delta=n.s-car.lastS;
    if (delta>length/2) delta-=length;
    if (delta<-length/2) delta+=length;
    car.lastS=n.s;
    // Reject teleports and shortcuts: all eight gates must be crossed in order on asphalt.
    if (n.distance > S.ROAD+16 || Math.abs(delta)>40) return false;
    car.progress+=delta;
    const forward=car.vx*Math.cos(n.angle)+car.vy*Math.sin(n.angle);
    car.wrongWay=forward < -18;
    if (car.finished || delta<=0) return false;
    const gate=car.nextGate*length/8;
    if (car.progress >= gate) {
      car.nextGate++;
      if ((car.nextGate-1)%8===0) {
        car.laps++;
        car.lapTimes.push(elapsed-car.lapStart); car.lapStart=elapsed;
        if (car.laps===S.LAPS) { car.finished=true; car.finishTime=elapsed; }
        return true;
      }
    }
    return false;
  }
  S.track={points,length,at,nearest,initProgress,updateProgress};
})(window.SC);
