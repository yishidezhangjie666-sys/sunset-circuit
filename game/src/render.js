/* Original procedural Canvas art; a cached circuit under a crisp, fixed-layout race HUD. */
(function(S){
  'use strict';
  S.createRenderer=function(canvas){
    const ctx=canvas.getContext('2d');
    const scenery=document.createElement('canvas');scenery.width=S.WIDTH;scenery.height=S.HEIGHT;
    const g=scenery.getContext('2d');
    let view={scale:1,x:0,y:0};
    function box(c,x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
    function text(c,t,x,y,size=16,color='#f6eee1',weight=600,align='left'){
      c.font=`${weight} ${size}px Arial, sans-serif`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=color;c.fillText(t,x,y);
    }
    function line(c,x,y,xx,yy,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    function path(c,width,color){
      c.beginPath();S.track.points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.lineJoin='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    function disc(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
    function tree(x,y,r){
      g.save();g.translate(x,y);g.scale(1,.6);disc(g,9,12,r+4,'#243e39');g.restore();
      disc(g,x,y,r,'#304e3d');disc(g,x-4,y-5,r*.8,'#4c6947');disc(g,x-6,y-8,r*.5,'#647c50');
    }
    function tyres(x,y,count,angle=0){
      g.save();g.translate(x,y);g.rotate(angle);
      for(let i=0;i<count;i++){disc(g,i*11,3,6,'#1e2a2a');disc(g,i*11,0,5,'#3a4541');disc(g,i*11,0,2,'#182626');}g.restore();
    }
    function bakeTrack(){
      const grass=g.createLinearGradient(0,100,1200,700);grass.addColorStop(0,'#667355');grass.addColorStop(.55,'#4b6550');grass.addColorStop(1,'#38584c');
      g.fillStyle=grass;g.fillRect(0,0,1280,800);
      // Alternating mowing bands and sparse deterministic ground flecks.
      for(let i=0;i<17;i++){g.fillStyle=i%2?'#ffffff04':'#00000004';g.fillRect(i*80,110,80,590);}
      for(let i=0;i<640;i++){const x=(i*157.13)%1280,y=120+(i*71.9)%575;box(g,x,y,2,1,'#dbe6aa13');}
      path(g,100,'#293c3655');path(g,89,'#9e9b7a');path(g,82,'#d4d5bc');path(g,76,'#39454a');
      path(g,67,'#414b50');path(g,2,'#4b5456');
      // Alternating rumble strips live on curved portions of both verges.
      for(let s=0;s<S.track.length;s+=13){
        const p=S.track.at(s),q=S.track.at(s+14);
        if(Math.abs(S.angle(q.angle-p.angle))<.017)continue;
        for(const side of [-1,1]){
          const a=S.track.at(s,side*40),b=S.track.at(s+13,side*40);
          line(g,a.x,a.y,b.x,b.y,Math.floor(s/13)%2?'#e8e0c8':'#c15f52',7);
        }
      }
      // A few rubbered-in braking lines, all aligned with the racing line.
      g.globalAlpha=.24;
      for(const start of [630,1080,1500,2200])for(let side=-1;side<=1;side+=2){g.beginPath();for(let s=start;s<start+85;s+=3){const p=S.track.at(s,side*7);s===start?g.moveTo(p.x,p.y):g.lineTo(p.x,p.y);}g.strokeStyle='#151f25';g.lineWidth=2;g.stroke();}g.globalAlpha=1;
      // The physical start/finish plane is arc distance zero.
      const f=S.track.at(0);g.save();g.translate(f.x,f.y);g.rotate(f.angle);
      for(let row=0;row<10;row++)for(let col=0;col<3;col++)box(g,(col-1.5)*7,-35+row*7,7,7,(row+col)%2?'#f4eed9':'#17232c');
      g.restore();
      text(g,'START / FINISH',420,690,11,'#e7dcc2',700,'center');
      // Staggered grid boxes on the long straight behind the line.
      for(let i=0;i<4;i++){const p=S.track.at(-35-i*29,(i%2?1:-1)*16);g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.strokeStyle='#d4d5bc88';g.lineWidth=1.5;g.strokeRect(-16,-11,30,22);g.restore();}
      // Direction arrows help the first lap read without a tutorial.
      for(const s of [210,730,1320,1890,2550]){const p=S.track.at(s);g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.beginPath();g.moveTo(-6,-6);g.lineTo(3,0);g.lineTo(-6,6);g.strokeStyle='#c6c8b349';g.lineWidth=2;g.stroke();g.restore();}
      // Small grandstand outside the straight, canvas seats and a cantilever roof.
      box(g,575,663,231,34,'#283b3a',3);
      for(let row=0;row<3;row++)for(let col=0;col<29;col++)box(g,583+col*7.5,667+row*8,5,5,['#b69d78','#667d83','#c27962'][(row+col)%3]);
      box(g,565,654,251,9,'#d0b18a',2);line(g,574,657,805,657,'#f4d09a',2);
      tyres(1180,374,6,.45);tyres(854,555,6,-.15);tyres(82,443,5,1.05);tyres(807,222,6,.3);
      for(let i=0;i<65;i++){
        const x=45+(i*193.7)%1190,y=150+(i*137.2)%535;
        if(S.track.nearest(x,y).distance<72)continue;
        if(x>295&&x<765&&y>325&&y<575)continue;
        if(x>550&&x<825&&y>640)continue;
        tree(x,y,9+(i%5)*2);
      }
      // Infield crest, painted onto the landscape rather than over the road.
      disc(g,558,387,47,'#d7a97315');
      for(let i=0;i<5;i++)line(g,522,369+i*8,594,369+i*8,'#d7b58222',3);
      text(g,'GOLDEN HOUR MOTOR CLUB',554,566,11,'#bec5a377',700,'center');
      text(g,'01  /  SUNSET CIRCUIT',1040,231,13,'#d9dfbb88',700,'center');
      text(g,'THE HOOK',1006,550,10,'#d9dfbb88',700,'center');
      text(g,'THE S',666,354,10,'#d9dfbb88',700,'center');
    }
    bakeTrack();
    function resize(){
      const ratio=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(window.innerWidth*ratio);canvas.height=Math.round(window.innerHeight*ratio);
      const scale=Math.min(canvas.width/1280,canvas.height/800);view={scale,x:(canvas.width-1280*scale)/2,y:(canvas.height-800*scale)/2};
    }
    function car(c){
      c.trail.forEach(t=>{ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.angle);ctx.globalAlpha=t.life*.3;line(ctx,-11,-7,1,-7,'#111b22',2);line(ctx,-11,7,1,7,'#111b22',2);ctx.restore();});
      // A quiet gold halo makes the player's silhouette readable at contact-sheet scale.
      if(c.id===0){ctx.beginPath();ctx.arc(c.x,c.y,25,0,Math.PI*2);ctx.strokeStyle='#ffdb8c66';ctx.lineWidth=2;ctx.stroke();}
      ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.angle);
      box(ctx,-14,-8,34,20,'#10252b66',5);
      box(ctx,-12,-12,7,5,'#131f28',1);box(ctx,6,-12,7,5,'#131f28',1);box(ctx,-12,7,7,5,'#131f28',1);box(ctx,6,7,7,5,'#131f28',1);
      box(ctx,-17,-9,34,18,S.COLORS[c.id],5);box(ctx,-7,-7,14,14,'#182d38',3);
      box(ctx,-2,-6,5,12,'#7a9d9f',1);box(ctx,7,-8,7,16,S.COLORS[c.id],2);
      box(ctx,-18,-11,4,22,'#22343c',1);box(ctx,14,-7,3,4,'#fff4c5',1);box(ctx,14,3,3,4,'#fff4c5',1);
      box(ctx,-16,-7,2,4,'#e77b64');box(ctx,-16,3,2,4,'#e77b64');
      if(c.scrape){line(ctx,-7,12,-24,17,'#ffcf73',2);line(ctx,-12,9,-31,8,'#fff0a5',1);}
      ctx.restore();
      if(c.id===0){disc(ctx,c.x,c.y-29,3,'#ffcc73');text(ctx,'YOU',c.x,c.y-38,10,'#ffdf9c',800,'center');}
    }
    function minimap(state){
      ctx.save();ctx.translate(31,711);ctx.scale(.145,.13);ctx.translate(-60,-130);
      path(ctx,25,'#80918c');path(ctx,14,'#28383b');
      const f=S.track.at(0);line(ctx,f.x,f.y-45,f.x,f.y+45,'#fff4d7',12);
      state.cars.slice().reverse().forEach(c=>disc(ctx,c.x,c.y,c.id?15:20,S.COLORS[c.id]));ctx.restore();
      text(ctx,'CIRCUIT MAP',27,790,9,'#9aafa9',700);
    }
    function hud(state){
      box(ctx,0,0,1280,112,'#15232a');box(ctx,0,109,1280,3,'#e5ae68');
      disc(ctx,47,45,20,'#eab278');for(let i=0;i<4;i++)line(ctx,26,47+i*5,68,47+i*5,'#15232a',2);
      text(ctx,'SUNSET',81,43,27,'#ffdfab',800);text(ctx,'CIRCUIT',81,69,24,'#f5eddf',500);
      text(ctx,'GOLDEN HOUR • 3 LAP SPRINT',28,94,10,'#9daea7',700);
      line(ctx,367,23,367,87,'#405053');
      text(ctx,`LAP ${Math.min(state.cars[0].laps+1,3)}/3`,404,64,32,'#faf3e4',800);
      text(ctx,'RACE PROGRESS',406,87,10,'#9eafa9');
      for(let i=0;i<3;i++){
        box(ctx,406+i*53,97,46,3,'#405053',1);
        const fraction=S.clamp((state.cars[0].progress/S.track.length)-i,0,1);
        if(fraction>0)box(ctx,406+i*53,97,46*fraction,3,'#ffce80',1);
      }
      text(ctx,S.ordinal(state.position),640,65,44,'#ffce80',800);text(ctx,'POSITION / 4',642,88,10,'#9eafa9');
      text(ctx,'RACE TIMER',814,32,10,'#9eafa9');text(ctx,S.time(state.elapsed),812,65,29,'#faf3e4',600);
      text(ctx,'LOCAL CIRCUIT  /  DRY',814,88,9,'#9eafa9');
      text(ctx,String(Math.round(Math.abs(state.cars[0].speed)*.82)).padStart(3,'0'),1190,72,57,'#ffdfab',800,'right');
      text(ctx,'km/h',1202,70,12,'#c3ccc3',500);text(ctx,'SPEED',1192,91,9,'#9eafa9',700,'right');
      box(ctx,0,704,1280,96,'#15232a');line(ctx,0,704,1280,704,'#7f958252');
      minimap(state);
      const c=state.cars[0],last=c.lapTimes.at(-1),best=c.lapTimes.length?Math.min(...c.lapTimes):null;
      const items=[['CURRENT LAP',c.finished?last:state.elapsed-c.lapStart],['LAST LAP',last],['BEST LAP',best],['TOTAL TIME',c.finishTime??state.elapsed]];
      items.forEach(([label,value],i)=>{const x=251+i*200;line(ctx,x-20,724,x-20,779,'#405053');text(ctx,label,x,736,10,'#9eafa9');text(ctx,S.time(value),x,767,25,i===2?'#a4d4bc':'#f8efde',600);});
      text(ctx,'↑ / W  THROTTLE',1060,736,10,'#c3ccc3');text(ctx,'↓ / S  BRAKE · REVERSE',1060,755,10,'#c3ccc3');text(ctx,'← → / A D  STEER   P  PAUSE',1060,775,10,'#c3ccc3');
    }
    function panel(state){
      if(state.mode==='title'){
        box(ctx,342,325,426,219,'#14242bf5',12);box(ctx,342,325,5,219,'#efb777',2);
        text(ctx,'GOLDEN HOUR. FULL THROTTLE.',368,359,11,'#e9bc7e',700);
        text(ctx,'Own the last light.',368,397,31,'#fff0d8',800);
        text(ctx,'One circuit. Four drivers. Three laps.',368,426,16,'#c1cec2',500);
        text(ctx,'Brake early. Let the rear slide. Find your line.',368,451,13,'#a6bab2',500);
        text(ctx,'ARROWS / WASD  DRIVE     P  PAUSE     R  RESTART',555,530,10,'#a6bab2',700,'center');
      }else if(state.mode==='results'){
        box(ctx,331,284,440,317,'#14242bf5',12);box(ctx,331,284,440,5,'#efb777',2);
        text(ctx,'CHEQUERED FLAG',357,320,11,'#e9bc7e',700);
        text(ctx,`${S.ordinal(state.position)}  /  RACE COMPLETE`,357,359,28,'#fff0d8',800);
        const c=state.cars[0];text(ctx,`TOTAL  ${S.time(c.finishTime)}`,357,396,20);text(ctx,`BEST  ${S.time(Math.min(...c.lapTimes))}`,357,425,16,'#a4d4bc');
        c.lapTimes.forEach((t,i)=>{text(ctx,`LAP 0${i+1}`,357,459+i*28,12,'#a6bab2');text(ctx,S.time(t),741,459+i*28,17,'#f6eee1',600,'right');});
        text(ctx,'Press R to race again',551,575,17,'#ffcf86',700,'center');
      }else if(state.mode==='paused'){
        box(ctx,420,356,350,120,'#14242bf5',10);text(ctx,'PAUSED',595,405,32,'#fff0d8',800,'center');text(ctx,'Press P to return to the circuit',595,442,15,'#bfcec2',500,'center');
      }
    }
    function draw(state){
      ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#10191e';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(view.scale,0,0,view.scale,view.x,view.y);ctx.drawImage(scenery,0,0);
      state.cars.slice().reverse().forEach(car);hud(state);panel(state);
      if(state.mode==='racing'&&state.countdown>-.7){
        const label=state.countdown>0?String(Math.ceil(state.countdown)):'GO';
        box(ctx,510,365,220,110,'#14242be8',12);text(ctx,label,620,445,64,'#ffcf86',800,'center');
      }
      if(state.cars[0].wrongWay&&state.mode==='racing'){box(ctx,490,133,300,38,'#a55143',5);text(ctx,'↶  WRONG WAY',640,160,18,'#fff0db',800,'center');}
      else if(state.cars[0].grass&&state.mode==='racing'){box(ctx,492,133,296,34,'#14242be8',5);text(ctx,'OFF TRACK  •  FIND THE ASPHALT',640,156,12,'#ffcf86',700,'center');}
      if(state.shot==='finish'){box(ctx,505,128,270,37,'#14242be8',4);text(ctx,'FINAL LAP  •  TO THE LINE',640,153,13,'#ffcf86',800,'center');}
    }
    resize();window.addEventListener('resize',resize);
    return {draw,view:()=>view};
  };
})(window.SC);
