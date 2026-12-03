/* Velocity-based handling: progressive steering, lateral slip, forgiving soft edges. */
(function(S){
  'use strict';
  function car(id,distance,offset=0){
    const p=S.track.at(distance,offset);
    const c={id,x:p.x,y:p.y,angle:p.angle,vx:0,vy:0,speed:0,steer:0,slip:0,grass:false,scrape:0,trail:[]};
    S.track.initProgress(c,distance); return c;
  }
  function drive(c,control,dt){
    const n=S.track.nearest(c.x,c.y);
    c.grass=n.distance>S.ROAD+2;
    let f=c.vx*Math.cos(c.angle)+c.vy*Math.sin(c.angle);
    let lateral=-c.vx*Math.sin(c.angle)+c.vy*Math.cos(c.angle);
    const acceleration=control.throttle ? 100 : control.brake ? (f>8?-210:-60) : -Math.sign(f)*17;
    f+=acceleration*dt;
    f*=Math.exp(-(c.grass?2.5:.12)*dt);
    f=S.clamp(f,-65,c.grass?90:235);
    c.steer+=(control.steer-c.steer)*Math.min(1,dt*10);
    const turn=c.steer*2.55*S.clamp(Math.abs(f)/65,0,1)*(f<0?-1:1)/(1+Math.abs(f)/240);
    c.angle+=turn*dt;
    // Rotation leaves some velocity in its old direction; grip catches it over time.
    lateral-=turn*f*dt*.8;
    lateral*=Math.exp(-(c.grass?5:6.8)*dt);
    c.vx=Math.cos(c.angle)*f-Math.sin(c.angle)*lateral;
    c.vy=Math.sin(c.angle)*f+Math.cos(c.angle)*lateral;
    c.x+=c.vx*dt; c.y+=c.vy*dt;
    c.slip=Math.abs(lateral); c.speed=f;
    c.scrape=Math.max(0,c.scrape-dt);
    if(n.distance>S.ROAD-2 && n.distance<S.ROAD+9 && Math.abs(f)>100){
      c.vx*=Math.exp(-1.4*dt); c.vy*=Math.exp(-1.4*dt); c.scrape=.12;
    }
    if(c.x<55||c.x>1225||c.y<145||c.y>685){
      c.x=S.clamp(c.x,55,1225); c.y=S.clamp(c.y,145,685); c.vx*=.92; c.vy*=.92; c.scrape=.2;
    }
    if(c.slip>12||c.scrape){
      c.trail.push({x:c.x,y:c.y,angle:c.angle,life:1});
      if(c.trail.length>90)c.trail.shift();
    }
    c.trail.forEach(t=>t.life-=dt*.35); c.trail=c.trail.filter(t=>t.life>0);
  }
  function collide(cars){
    for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
      const a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      if(d<24){const nx=d?dx/d:1,ny=d?dy/d:0,push=(24-d)*.5;
        a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
        const impact=Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.55+8;
        a.vx-=nx*impact;a.vy-=ny*impact;b.vx+=nx*impact;b.vy+=ny*impact;a.scrape=b.scrape=.16;
      }
    }
  }
  S.physics={car,drive,collide};
})(window.SC);
