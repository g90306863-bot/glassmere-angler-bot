import { W,H } from './game.js';
import { SPECIES, speciesById } from './species.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rounded=(ctx,x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}};
const text=(ctx,s,x,y,size=20,color='#f5f1df',weight=700,align='left')=>{ctx.font=`${weight} ${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y);};
const gradient=(ctx,x,y,w,h,stops)=>{const g=ctx.createLinearGradient(x,y,x,y+h);for(const [p,c] of stops)g.addColorStop(p,c);return g;};

export function createRenderer(canvas){
  const ctx=canvas.getContext('2d');let width=0,height=0,dpr=1;
  const resize=()=>{dpr=Math.min(devicePixelRatio||1,2);width=innerWidth;height=innerHeight;canvas.width=width*dpr;canvas.height=height*dpr;};window.addEventListener('resize',resize);resize();
  function backdrop(s,t){
    const day=s.clock/720, dawn=day<.5?day*2:(1-day)*2;
    const sky=ctx.createLinearGradient(0,0,0,440);sky.addColorStop(0,day<.46?'#19395a':day<.75?'#5792aa':'#293d5b');sky.addColorStop(.62,day<.5?'#f5ad79':'#d88975');sky.addColorStop(1,'#e5c49a');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    const sx=970-day*190, sy=128+Math.sin(day*Math.PI)*18;
    ctx.fillStyle=day>.91?'#e9e9d3':'#ffe3a5';ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(sx,sy,day>.87?26:43,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    for(let i=0;i<4;i++){const x=(i*390+100+t*(7+i*2))%(W+320)-160,y=72+i*25;ctx.save();ctx.filter='blur(8px)';ctx.fillStyle='rgba(255,244,222,.22)';ctx.beginPath();ctx.ellipse(x,y,86,17,0,0,Math.PI*2);ctx.ellipse(x+45,y-4,62,18,0,0,Math.PI*2);ctx.fill();ctx.restore();}
    ctx.strokeStyle='rgba(28,51,57,.74)';ctx.lineWidth=3;for(let i=0;i<4;i++){const x=(155+i*285+t*8)%W,y=238+(i%2)*25;ctx.beginPath();ctx.moveTo(x-11,y);ctx.quadraticCurveTo(x,y-7,x+1,y);ctx.quadraticCurveTo(x+11,y-7,x+21,y);ctx.stroke();}
    ctx.fillStyle='#547b82';ctx.beginPath();ctx.moveTo(0,344);for(let x=0;x<=W;x+=40)ctx.lineTo(x,260+Math.sin(x*.007)*36+Math.sin(x*.017)*15);ctx.lineTo(W,468);ctx.lineTo(0,468);ctx.fill();
    ctx.fillStyle='#304e58';ctx.beginPath();ctx.moveTo(0,389);for(let x=0;x<=W;x+=30)ctx.lineTo(x,320+Math.sin(x*.009+2)*24+Math.sin(x*.025)*10);ctx.lineTo(W,490);ctx.lineTo(0,490);ctx.fill();
    // Pine silhouettes along both shores.
    for(let i=0;i<33;i++){const x=(i*47+11)%W;const base=385+(Math.sin(i*4)*16);pine(x,base,30+(i%4)*7,i%2?'#253e47':'#29454c');}
    ctx.fillStyle=gradient(ctx,0,410,W,390,[[0,'#8ec2bd'],[.22,'#508f92'],[.7,'#1e566a'],[1,'#102f46']]);ctx.fillRect(0,410,W,390);
    // Long broken reflections and sun glitter give the water a gentle shimmer.
    for(let i=0;i<82;i++){const x=(i*91+t*(9+i%4)*4)%W,y=418+(i*37%370);ctx.globalAlpha=.10+(i%4)*.025;ctx.fillStyle=i%3?'#d6e4c7':'#f7c896';ctx.fillRect(x,y,18+(i*13%100),1+(i%3));}
    ctx.globalAlpha=.3;for(let i=0;i<32;i++){const x=(950+i*27+t*(13+i%3))%W,y=411+(i*19%72);ctx.fillStyle='#fff2c2';ctx.fillRect(x,y,9+i%8,1);}ctx.globalAlpha=1;
    underwater(s,t);
    // A small dock and sign sit on the far shore.
    ctx.fillStyle='#493f36';ctx.fillRect(1032,365,164,13);ctx.fillRect(1050,374,9,49);ctx.fillRect(1172,374,9,49);
    ctx.strokeStyle='#b18a5b';ctx.lineWidth=3;ctx.strokeRect(1110,329,84,39);text(ctx,'OLD DOCK',1152,348,12,'#fff0cb',900,'center');
    // Boat hull, planked floor, raised rim and bow lantern.
    ctx.fillStyle='#503d31';ctx.beginPath();ctx.moveTo(104,378);ctx.quadraticCurveTo(230,420,366,378);ctx.lineTo(339,420);ctx.quadraticCurveTo(237,442,132,416);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#c09a68';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(126,385);ctx.quadraticCurveTo(235,425,347,385);ctx.stroke();
    ctx.strokeStyle='rgba(226,188,126,.48)';ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(153+i*37,402-i%2*2);ctx.lineTo(169+i*33,418);ctx.stroke();}
    rounded(ctx,279,380,40,27,5,'#815b3b','#c59a63');ctx.strokeStyle='#c99b60';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(284,386+i*7);ctx.lineTo(314,386+i*7);ctx.stroke();}
    const lamp=ctx.createRadialGradient(143,375,2,143,375,54);lamp.addColorStop(0,'rgba(255,216,132,.7)');lamp.addColorStop(1,'rgba(255,216,132,0)');ctx.fillStyle=lamp;ctx.fillRect(95,327,100,100);
    ctx.fillStyle='#493a30';ctx.fillRect(136,352,16,27);ctx.fillStyle='#eac77a';ctx.fillRect(140,358,8,12);ctx.strokeStyle='#d6b477';ctx.lineWidth=2;ctx.strokeRect(136,352,16,27);
    // Seated angler with hat, jacket, bent arms, hands and resting legs.
    ctx.fillStyle='#263c43';ctx.beginPath();ctx.moveTo(200,369);ctx.lineTo(218,353);ctx.lineTo(249,357);ctx.lineTo(268,386);ctx.lineTo(250,401);ctx.lineTo(211,397);ctx.closePath();ctx.fill();
    ctx.fillStyle='#b57852';ctx.beginPath();ctx.ellipse(231,335,15,19,-.1,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#d2b277';ctx.beginPath();ctx.ellipse(231,320,28,5,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(213,320);ctx.quadraticCurveTo(215,298,231,299);ctx.quadraticCurveTo(250,300,251,320);ctx.closePath();ctx.fill();
    ctx.fillStyle='#66765f';ctx.beginPath();ctx.moveTo(212,367);ctx.quadraticCurveTo(230,356,249,366);ctx.lineTo(265,397);ctx.lineTo(213,397);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#293a3b';ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(223,392);ctx.lineTo(214,407);ctx.lineTo(239,410);ctx.moveTo(246,393);ctx.lineTo(251,407);ctx.lineTo(271,407);ctx.stroke();
    // The rod bends more as line strain rises. Both hands hold its grip.
    const tension=clamp(s.tension||.12,0,1.2),tipX=276,tipY=296,bend=18+tension*58;
    ctx.strokeStyle='#422f25';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(243,370);ctx.quadraticCurveTo(253,335,tipX,tipY);ctx.quadraticCurveTo(308+bend*.38,tipY-25,362+bend,tipY+6);ctx.stroke();
    ctx.strokeStyle='#b57852';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(226,370);ctx.quadraticCurveTo(238,357,251,350);ctx.moveTo(246,376);ctx.quadraticCurveTo(255,365,260,352);ctx.stroke();
    const rodTip={x:362+bend,y:tipY+6};
    if(['flight','wait','nibble','fight','title','shop','catch'].includes(s.screen)){
      const bx=s.screen==='title'?825:(s.bobber?.x??825),by=s.screen==='title'?408:(s.bobber?.y??406),entryY=410;
      const taut=s.screen==='fight',target=taut&&s.fish?{x:s.fishX+(s.fishDir>=0?84:-84),y:s.fishY}:s.screen==='title'?{x:790,y:372}:null;
      ctx.strokeStyle=tension>.8?'#ffae83':'rgba(250,247,226,.9)';ctx.lineWidth=taut?2.6:2;ctx.beginPath();ctx.moveTo(rodTip.x,rodTip.y);if(s.screen==='title'&&target)ctx.lineTo(target.x,target.y);else{ctx.quadraticCurveTo(510,entryY-88,bx,entryY);if(target)ctx.quadraticCurveTo(bx+(target.x-bx)*.48,entryY+(target.y-entryY)*.48,target.x,target.y);else ctx.lineTo(bx,by);}ctx.stroke();
      ctx.fillStyle='#e36b54';ctx.beginPath();ctx.ellipse(bx,by,8,13,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0d1';ctx.fillRect(bx-6,by-2,12,3);
      if(taut){ctx.save();ctx.globalAlpha=.35;ctx.strokeStyle=tension>.8?'#ffae83':'#eff9e6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(bx,entryY);ctx.lineTo(bx,entryY+18);ctx.stroke();ctx.restore();}
      if(s.screen==='title'||s.screen==='nibble'||taut){ctx.strokeStyle='rgba(236,255,241,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(bx,entryY+4,30+(s.ripple||0)*7,6,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<9;i++){const a=i*2.4,rr=10+(i%3)*6;ctx.fillStyle=`rgba(220,248,236,${.72-i*.055})`;ctx.beginPath();ctx.arc(bx+Math.cos(a)*rr,entryY-5+Math.sin(a)*rr*.5,2+i%2,0,Math.PI*2);ctx.fill();}}
    }
    vignette();
  }
  function pine(x,y,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x-h*.42,y-h*.5);ctx.lineTo(x-h*.2,y-h*.53);ctx.lineTo(x-h*.52,y-h*.08);ctx.lineTo(x-h*.2,y-h*.15);ctx.lineTo(x,y);ctx.lineTo(x+h*.18,y-h*.13);ctx.lineTo(x+h*.48,y-h*.06);ctx.lineTo(x+h*.2,y-h*.55);ctx.lineTo(x+h*.43,y-h*.52);ctx.closePath();ctx.fill();}
  function underwater(s,t){
    ctx.fillStyle='rgba(8,37,53,.46)';ctx.fillRect(0,450,W,350);
    if(s.upgrades?.lamp&&s.clock>500){const glow=ctx.createRadialGradient(s.bobber.x||820,505,8,s.bobber.x||820,505,320);glow.addColorStop(0,'rgba(255,217,133,.23)');glow.addColorStop(1,'rgba(255,217,133,0)');ctx.fillStyle=glow;ctx.fillRect(400,450,640,350);}
    ctx.save();ctx.globalAlpha=.11;ctx.fillStyle='#c9f4df';for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(180+i*180,425);ctx.lineTo(125+i*180,800);ctx.lineTo(220+i*180,800);ctx.closePath();ctx.fill();}ctx.restore();
    for(let i=0;i<10;i++){const x=(i*137+t*13)%W,y=500+(i*67+t*8)%270;ctx.strokeStyle='rgba(195,235,218,.25)';ctx.beginPath();ctx.arc(x,y,3+(i%4),0,6.28);ctx.stroke();}
    for(let i=0;i<12;i++){const x=(i*113+20)%W;ctx.strokeStyle='#3d7772';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,800);ctx.quadraticCurveTo(x-15+Math.sin(t+i)*14,710,x+Math.sin(t*.8+i)*22,650+(i%3)*32);ctx.stroke();}
    const residents=[['glassfin',250,522,56],['reedrunner',560,638,82],['sunscale',1040,560,71],['ribbonfin',750,735,86]];for(const [id,x,y,z] of residents){fishArt(speciesById(id),x+Math.sin(t*1.2+x)*9,y,z,(Math.floor(x/200)%2)?-1:1);}
    for(let i=0;i<9;i++){ctx.fillStyle=i%2?'#254c58':'#315b60';ctx.beginPath();ctx.ellipse(i*163,798,70,23,0,Math.PI,Math.PI*2);ctx.fill();}
  }
  function vignette(){const g=ctx.createRadialGradient(W/2,H/2,270,W/2,H/2,790);g.addColorStop(0,'rgba(0,12,23,0)');g.addColorStop(1,'rgba(0,12,23,.42)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
  function panel(x,y,w,h){rounded(ctx,x,y,w,h,18,'rgba(12,35,46,.88)','rgba(215,230,204,.35)');}
  function bar(x,y,w,h,p,color,bg='#183844'){rounded(ctx,x,y,w,h,7,bg);rounded(ctx,x,y,w*clamp(p,0,1),h,7,color);}
  function fishArt(sp,x,y,size,dir=1){
    if(!sp)return;
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);const [light,base]=sp.colors,z=size,shape=sp.shape;
    const profile=shape==='ray'?[.48,.28]:shape==='disc'?[.43,.4]:shape==='eel'?[.62,.13]:shape==='lantern'?[.40,.32]:shape==='ancient'?[.5,.34]:['pike','long','jaw','slim'].includes(shape)?[.57,.19]:[.49,.27];
    const [half,h]=profile;
    // Forked tail sits behind a tapered body.
    ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(-z*half*.72,0);ctx.quadraticCurveTo(-z*.69,-z*.07,-z*.84,-z*.22);ctx.quadraticCurveTo(-z*.80,-z*.06,-z*.91,0);ctx.quadraticCurveTo(-z*.80,z*.06,-z*.84,z*.22);ctx.quadraticCurveTo(-z*.69,z*.07,-z*half*.72,0);ctx.closePath();ctx.fill();
    // Body profile changes by family while keeping a clear pointed snout.
    ctx.beginPath();
    if(shape==='ray'){
      ctx.moveTo(-z*.48,0);ctx.quadraticCurveTo(-z*.31,-z*.24,-z*.05,-z*.25);ctx.quadraticCurveTo(z*.22,-z*.27,z*.39,-z*.12);ctx.quadraticCurveTo(z*.53,-z*.03,z*.57,0);ctx.quadraticCurveTo(z*.49,z*.09,z*.3,z*.2);ctx.quadraticCurveTo(z*.06,z*.29,-z*.2,z*.2);ctx.quadraticCurveTo(-z*.39,z*.14,-z*.48,0);
    }else if(shape==='disc'){
      ctx.moveTo(-z*.43,0);ctx.quadraticCurveTo(-z*.42,-z*.3,-z*.13,-z*.39);ctx.quadraticCurveTo(z*.17,-z*.43,z*.37,-z*.22);ctx.quadraticCurveTo(z*.46,-z*.12,z*.49,0);ctx.quadraticCurveTo(z*.34,z*.3,z*.05,z*.35);ctx.quadraticCurveTo(-z*.3,z*.33,-z*.43,0);
    }else if(shape==='eel'){
      ctx.moveTo(-z*.6,-z*.075);ctx.quadraticCurveTo(-z*.23,-z*.15,z*.2,-z*.115);ctx.quadraticCurveTo(z*.44,-z*.09,z*.58,-z*.035);ctx.lineTo(z*.65,0);ctx.lineTo(z*.57,z*.035);ctx.quadraticCurveTo(z*.3,z*.12,-z*.13,z*.12);ctx.quadraticCurveTo(-z*.44,z*.11,-z*.6,z*.075);ctx.closePath();
    }else{
      const snout=shape==='pike'||shape==='jaw'?.64:.54, crown=shape==='ancient'?.31:h;
      ctx.moveTo(-z*half,0);ctx.quadraticCurveTo(-z*half*.88,-z*crown*.72,-z*.28,-z*crown*.84);ctx.quadraticCurveTo(z*.02,-z*crown*1.05,z*.29,-z*crown*.72);ctx.quadraticCurveTo(z*.43,-z*crown*.56,z*snout,-z*.025);ctx.quadraticCurveTo(z*snout*.88,z*.07,z*.35,z*crown*.64);ctx.quadraticCurveTo(z*.06,z*crown*1.04,-z*.25,z*crown*.83);ctx.quadraticCurveTo(-z*.52,z*crown*.62,-z*half,0);
    }
    const body=ctx.createLinearGradient(0,-z*h,0,z*h);body.addColorStop(0,light);body.addColorStop(.45,base);body.addColorStop(1,'#263f48');ctx.fillStyle=body;ctx.fill();ctx.strokeStyle='rgba(18,39,46,.75)';ctx.lineWidth=Math.max(1,z*.009);ctx.stroke();
    // Dorsal and pectoral fins are curved, scaled to each silhouette.
    if(shape==='ray'||shape==='disc'){
      ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(-z*.12,-z*.18);ctx.quadraticCurveTo(z*.03,-z*.43,z*.3,-z*.2);ctx.quadraticCurveTo(z*.06,-z*.12,-z*.12,-z*.18);ctx.fill();
      ctx.beginPath();ctx.moveTo(-z*.15,z*.16);ctx.quadraticCurveTo(z*.02,z*.34,z*.25,z*.19);ctx.quadraticCurveTo(z*.02,z*.13,-z*.15,z*.16);ctx.fill();
    }else{
      const dorsal=shape==='eel'?-.15:-.39;
      ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(-z*.27,-z*h*.68);ctx.quadraticCurveTo(-z*.1,z*dorsal,z*.11,-z*h*.72);ctx.quadraticCurveTo(z*.29,-z*h*.75,z*.36,-z*h*.38);ctx.quadraticCurveTo(z*.04,-z*h*.55,-z*.27,-z*h*.68);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(-z*.03,z*h*.2);ctx.quadraticCurveTo(z*.15,z*h*.48,z*.4,z*h*.32);ctx.quadraticCurveTo(z*.17,z*h*.22,-z*.03,z*h*.2);ctx.closePath();ctx.fill();
    }
    // Pectoral fin has a visible rib and rounded edge.
    ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(-z*.02,z*.015);ctx.quadraticCurveTo(z*.06,z*h*.13,z*.26,z*h*.52);ctx.quadraticCurveTo(z*.08,z*h*.46,-z*.1,z*h*.18);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(34,55,59,.45)';ctx.lineWidth=Math.max(1,z*.008);ctx.beginPath();ctx.moveTo(z*.02,z*.07);ctx.quadraticCurveTo(z*.1,z*h*.26,z*.21,z*h*.43);ctx.stroke();
    // Soft belly highlight follows the body contour.
    ctx.save();ctx.globalAlpha=.72;ctx.fillStyle='#f5e3bd';ctx.beginPath();ctx.ellipse(z*.02,z*h*.46,z*.32,z*h*.23,0,0,Math.PI);ctx.fill();ctx.restore();
    // Gill curve and lateral line make the head and body read as fish anatomy.
    ctx.strokeStyle='rgba(30,49,54,.68)';ctx.lineWidth=Math.max(1,z*.012);ctx.beginPath();ctx.moveTo(z*.23,-z*h*.47);ctx.quadraticCurveTo(z*.13,0,z*.23,z*h*.52);ctx.stroke();
    ctx.strokeStyle='rgba(255,235,183,.62)';ctx.lineWidth=Math.max(1,z*.009);ctx.beginPath();ctx.moveTo(-z*.43,0);ctx.quadraticCurveTo(-z*.02,-z*.025,z*.28,z*.015);ctx.stroke();
    // Species-specific scale, spot, stripe and marking language, clipped to body.
    ctx.save();ctx.beginPath();ctx.moveTo(-z*half,0);ctx.quadraticCurveTo(-z*.28,-z*h,z*.28,-z*h*.82);ctx.quadraticCurveTo(z*.48,-z*h*.4,z*.55,0);ctx.quadraticCurveTo(z*.4,z*h*.72,z*.05,z*h*.82);ctx.quadraticCurveTo(-z*.35,z*h,-z*half,0);ctx.closePath();ctx.clip();
    if(['bars','rings'].includes(sp.pattern)){ctx.strokeStyle=sp.pattern==='rings'?'rgba(255,222,183,.53)':'rgba(49,48,38,.44)';ctx.lineWidth=z*.035;for(let i=-2;i<=2;i++){const xx=i*z*.15;ctx.beginPath();ctx.moveTo(xx,-z*h*1.3);ctx.quadraticCurveTo(xx+z*.08,0,xx,z*h*1.3);ctx.stroke();}}
    if(['spots','speckles','mottled','stars','crown','jaw'].includes(sp.pattern)){for(let i=0;i<10;i++){const xx=-z*.32+i*z*.065, yy=Math.sin(i*7.4)*z*h*.48,rr=z*(sp.pattern==='stars'?.025:.018);ctx.fillStyle=sp.pattern==='crown'?'rgba(249,219,145,.8)':'rgba(244,220,162,.7)';ctx.beginPath();ctx.arc(xx,yy,rr*(i%3===0?1.35:1),0,Math.PI*2);ctx.fill();}}
    if(sp.pattern==='stripe'||sp.pattern==='crown'){ctx.strokeStyle='rgba(245,222,160,.72)';ctx.lineWidth=z*.025;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-z*.22+i*z*.19,-z*h*.58);ctx.quadraticCurveTo(-z*.16+i*z*.19,0,-z*.22+i*z*.19,z*h*.58);ctx.stroke();}}
    if(sp.pattern==='glow'){ctx.shadowColor='#ffe38c';ctx.shadowBlur=z*.12;ctx.fillStyle='#ffe49a';ctx.beginPath();ctx.arc(z*.06,0,z*.055,0,Math.PI*2);ctx.fill();}
    if(sp.pattern==='ripple'){ctx.strokeStyle='rgba(245,231,204,.55)';ctx.lineWidth=z*.018;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-z*.03,0,z*(.10+i*.08),-.9,.9);ctx.stroke();}}
    ctx.restore();
    // Distinct glossy eye and mouth at the pointed snout.
    ctx.fillStyle='#10242c';ctx.beginPath();ctx.arc(z*.36,-z*h*.23,z*.035,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff4d6';ctx.beginPath();ctx.arc(z*.37,-z*h*.25,z*.012,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(27,37,40,.78)';ctx.lineWidth=Math.max(1,z*.009);ctx.beginPath();ctx.moveTo(z*.48,z*.045);ctx.quadraticCurveTo(z*.54,z*.065,z*.59,z*.045);ctx.stroke();
    ctx.restore();
  }
  function hud(s){
    panel(24,22,1232,83);text(ctx,'GLASSMERE',48,50,22,'#c6e7d6',900);text(ctx,'ANGLER',48,76,14,'#9cb9b8',800);
    text(ctx,'B  SHOP     P  PAUSE     H  HELP     M  SOUND',1227,36,13,'#f2f0dc',800,'right');
    text(ctx,`DAY ${Math.floor(s.clock/240)+1}`,278,54,14,'#bcd5cd');text(ctx,timeLabel(s.clock),278,81,22);
    text(ctx,`COINS  ${s.coins}  ◈`,430,55,20,'#f5d67c',900);text(ctx,`CAUGHT ${s.catches.length}  /  QUOTA ${s.quota}`,430,82,14,'#f6f0d9',800);
    text(ctx,'PRIZE FISH',785,55,13,'#a9c9c0',800);text(ctx,'CROWN TROUT  +55 ◈',785,82,16,'#f5d67c',800);
  }
  function timeLabel(clock){const mins=5+clock/12,h=Math.floor(mins/60),m=Math.floor(mins%60);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;}
  function title(s){
    ctx.save();ctx.shadowColor='rgba(8,24,32,.9)';ctx.shadowBlur=13;ctx.shadowOffsetY=3;text(ctx,'ONE DAWN,',790,158,22,'#d8e9dc',800,'center');text(ctx,'TWELVE FISH',790,201,39,'#fff1ce',900,'center');text(ctx,'A Glassmere Angler story',790,238,17,'#e1e9d8',600,'center');ctx.restore();
    panel(482,612,634,92);text(ctx,'CAST INTO THE QUIET',799,640,18,'#e6f0d9',900,'center');text(ctx,'Hold SPACE or mouse to charge • release to cast',799,675,17,'#fff4d9',700,'center');
    rounded(ctx,408,728,784,42,12,'rgba(10,31,40,.72)');text(ctx,'Aim with mouse / ← →     •     Q / E choose depth     •     reel with SPACE',800,749,15,'#e7eee0',700,'center');
  }
  function castUI(s){panel(420,584,520,126);text(ctx,'AIM YOUR CAST',680,610,18,'#f2e9d0',900,'center');bar(500,642,360,18,s.charge,'#f1c66f');text(ctx,`POWER  ${Math.round(s.charge*100)}%`,680,682,17,'#fff3d7',800,'center');ctx.strokeStyle='#edca7b';ctx.beginPath();ctx.moveTo(420+s.aim*510,456);ctx.lineTo(420+s.aim*510,580);ctx.stroke();}
  function fightUI(s){
    panel(28,126,312,212);text(ctx,'LINE TENSION',54,156,22,'#fff1d0',900);const p=s.tension;bar(54,186,250,28,p,p>.83?'#ee665c':p>.65?'#edbe62':'#74d7b2');text(ctx,p>.83?'DANGER':p>.65?'CAREFUL':'SAFE',180,230,15,'#fff',900,'center');text(ctx,'FISH STAMINA',54,270,16,'#bcd7cc',800);bar(54,289,250,18,s.stamina,'#8bd5be');
    panel(950,133,288,188);text(ctx,'DEPTH',974,160,17,'#cee0d0',800);text(ctx,`${Math.round(s.depth*100)} m`,1208,160,22,'#fff0cc',900,'right');for(let i=0;i<5;i++){const yy=201+i*21;ctx.strokeStyle='rgba(223,239,222,.28)';ctx.beginPath();ctx.moveTo(982,yy);ctx.lineTo(1198,yy);ctx.stroke();text(ctx,`${i*20}m`,1230,yy,12,'#c6dad3',700,'right');}ctx.fillStyle='#f2d18a';ctx.fillRect(981,201+s.depth*80,217,4);
    panel(412,680,456,76);text(ctx,'REEL: HOLD SPACE / CLICK',640,709,18,'#fff3d8',900,'center');text(ctx,'STEER: A / D OR MOVE MOUSE',640,737,14,'#bfd6cd',700,'center');
    if(Math.sin(s.fightTime*1.8+s.castNo)>.79){rounded(ctx,480,350,330,48,12,'rgba(228,118,68,.9)');text(ctx,'RUN!  EASE OFF THE REEL',645,375,21,'#fff4df',900,'center');}
  }
  function prompt(s){if(s.prompt){rounded(ctx,410,513,460,48,12,'rgba(12,38,47,.82)');text(ctx,s.prompt,640,537,19,s.screen==='nibble'?'#ffe28a':'#f3edda',900,'center');}}
  function journalStrip(s){panel(25,673,360,95);text(ctx,'FIELD JOURNAL',46,697,15,'#c7ddd0',900);text(ctx,`${s.journal.size} / 12 SPECIES`,355,697,15,'#f2d586',900,'right');for(let i=0;i<12;i++){const x=52+i*26,y=733;ctx.fillStyle=s.journal.has(SPECIES[i].id)?SPECIES[i].colors[0]:'rgba(177,202,198,.24)';ctx.beginPath();ctx.ellipse(x,y,9,5,0,0,6.28);ctx.fill();ctx.beginPath();ctx.moveTo(x-8,y);ctx.lineTo(x-15,y-5);ctx.lineTo(x-14,y+5);ctx.fill();}}
  function catchCard(s){
    panel(310,135,660,584);const c=s.lastCatch||{},sp=speciesById(c.id);text(ctx,'A GLASSMERE CATCH',640,172,17,'#c8ded2',900,'center');fishArt(sp,640,290,228,1);text(ctx,c.name||sp.name,640,420,37,'#fff0cb',900,'center');text(ctx,`${c.weight||7.8} kg     •     ${c.length||76} cm`,640,464,22,'#d8e5d8',800,'center');text(ctx,'★'.repeat(c.rarity||4),640,510,25,'#f4d47b',900,'center');text(ctx,`${c.value||164} COINS`,640,564,31,'#f6dc87',900,'center');if(c.quest)text(ctx,'PRIZE FISH  +55 BONUS',640,600,17,'#e9b678',900,'center');
    panel(992,181,250,442);text(ctx,'TODAY’S LOG',1117,211,18,'#f4edda',900,'center');s.catches.slice(0,7).forEach((r,i)=>{const y=257+i*48;fishArt(speciesById(r.id),1020,y,25,1);text(ctx,r.name,1050,y-7,13,'#f4f0dd',800);text(ctx,`${r.value} ◈`,1215,y+11,14,'#f2d57e',900,'right');});text(ctx,`DAY TOTAL  ${s.earned} ◈`,1117,583,17,'#f6d97e',900,'center');text(ctx,'NEXT CAST IN A MOMENT…',640,681,16,'#cbded4',800,'center');
  }
  function shop(s){
    rounded(ctx,118,120,1044,630,24,'rgba(10,31,40,.94)','rgba(238,222,181,.5)');text(ctx,'THE OLD DOCK SHOP',640,157,30,'#fff0cd',900,'center');text(ctx,`PURSE  ${s.coins} ◈`,640,191,19,'#f3d985',900,'center');
    const items=[['rod','Split-cane rod','Longer casts, steadier fights'],['line','Silk braid','Takes more strain before snapping'],['lure','Silver spoon','Brings curious fish sooner'],['lamp','Amber lamp','Lights the deep after dusk']];
    items.forEach(([key,name,desc],i)=>{const x=157+i*252;panel(x,231,228,206);text(ctx,name,x+114,263,20,'#fff0cd',900,'center');text(ctx,desc,x+114,301,13,'#bcd4ca',700,'center');for(let lv=0;lv<3;lv++){ctx.fillStyle=lv<s.upgrades[key]?'#f3d27b':'#294853';ctx.beginPath();ctx.arc(x+78+lv*36,343,11,0,6.28);ctx.fill();}const price=[[55,115,195],[45,95,165],[38,82,145],[50,105,180]][i][s.upgrades[key]];rounded(ctx,x+27,374,174,45,12,price===undefined?'#315b54':'#b57e45');text(ctx,price===undefined?'MAXED':`BUY  ${price} ◈`,x+114,397,17,'#fff4d8',900,'center');});
    text(ctx,'JOURNAL OF THE LAKE',640,480,21,'#e8ead6',900,'center');
    SPECIES.forEach((sp,i)=>{const col=i%6,row=Math.floor(i/6),x=245+col*158,y=535+row*77;const got=s.journal.has(sp.id);panel(x-68,y-28,151,59);ctx.save();ctx.beginPath();ctx.rect(x-64,y-25,39,53);ctx.clip();fishArt(sp,x-43,y,35,1);ctx.restore();text(ctx,got?sp.name:'????????',x-17,y-6,got?11:13,got?'#f3edda':'#8fa9a4',800);text(ctx,got?`VALUE ${sp.value} ◈`:`DEPTH ${Math.round(sp.depth[0]*100)}+ m`,x-17,y+14,10,'#bacfc5',700);});
    text(ctx,'Click a card to buy   •   B or ESC to return',640,706,15,'#ccded3',700,'center');
  }
  function endCard(s){panel(340,160,600,500);text(ctx,'DUSK ON GLASSMERE',640,205,31,'#ffedc9',900,'center');text(ctx,s.earned>=s.quota?'QUOTA REACHED':'DAY’S END',640,266,23,s.earned>=s.quota?'#9de1ba':'#f1c788',900,'center');text(ctx,`${s.earned} / ${s.quota} COINS`,640,317,28,'#f4d780',900,'center');bar(435,350,410,s.earned/s.quota,'#9ed7b3');text(ctx,`Journal: ${s.journal.size} / 12 species`,640,407,20,'#dce7d8',800,'center');text(ctx,s.best?`Best fish: ${s.best.name} · ${s.best.weight} kg`:'No fish landed today',640,453,18,'#e2e5d5',700,'center');text(ctx,'ENTER: keep journal + upgrades for another dawn',640,527,16,'#f1e6ce',800,'center');text(ctx,'N: start fresh',640,560,15,'#bacfc3',700,'center');}
  function overlay(s,help){if(s.screen==='paused'||help){rounded(ctx,370,250,540,280,22,'rgba(10,29,38,.96)','#adc8bc');text(ctx,help?'ANGLER’S FIELD NOTES':'PAUSED',640,295,28,'#fff1d1',900,'center');text(ctx,'Hold and release to cast • Space or click hooks the bite',640,354,17,'#d7e4d7',700,'center');text(ctx,'Hold Space / mouse to reel • A / D steer against the run',640,390,16,'#d7e4d7',700,'center');text(ctx,'Q / E or wheel changes lure depth • B opens the shop',640,426,16,'#d7e4d7',700,'center');text(ctx,'Press P / Esc / H to return',640,481,16,'#f2d682',800,'center');}}
  function draw(s,controls,t,help=false){
    ctx.setTransform(dpr*width/W,0,0,dpr*height/H,0,0);ctx.clearRect(0,0,W,H);backdrop(s,t);hud(s);
    if(s.screen==='title'){fishArt(speciesById('bluebell'),744,373,90,1);for(let i=0;i<9;i++){const a=i*2.4,rr=19+(i%3)*8;ctx.fillStyle=`rgba(225,249,239,${.75-i*.055})`;ctx.beginPath();ctx.arc(744+Math.cos(a)*rr,373+Math.sin(a)*rr*.7,2+i%3,0,Math.PI*2);ctx.fill();}title(s);journalStrip(s);}
    if(s.screen==='cast')castUI(s);
    if(s.screen==='fight'){fishArt(s.fish,s.fishX,s.fishY,142,s.fishDir);fightUI(s);prompt(s);}
    if(s.screen==='wait'||s.screen==='nibble'){fishArt(speciesById('sunscale'),s.bobber.x+95,585,74,1);prompt(s);text(ctx,'CHOOSE A DEPTH  •  E / Q OR WHEEL',640,735,17,'#eef1dd',800,'center');}
    if(s.screen==='flight'){for(let i=0;i<12;i++){ctx.fillStyle=`rgba(211,248,239,${i/25})`;ctx.beginPath();ctx.arc(s.bobber.x-50+i*9,s.bobber.y+i*2,2,0,6.28);ctx.fill();}}
    if(s.screen==='catch')catchCard(s);
    if(s.screen==='shop')shop(s);
    if(s.screen==='end')endCard(s);
    if(s.screen==='lost'){panel(394,317,492,130);text(ctx,'THE LINE FALLS QUIET',640,354,26,'#f2d8ae',900,'center');text(ctx,s.toast||'The fish got away',640,403,17,'#e1e7d9',700,'center');}
    if(s.screen==='between'){panel(420,594,440,104);text(ctx,'READY FOR ANOTHER CAST?',640,627,20,'#fff0cd',900,'center');text(ctx,'SPACE / CLICK TO CONTINUE     B  SHOP',640,668,16,'#cee1d5',800,'center');}
    if(s.toastTime>0&&s.toast&&s.screen!=='lost'){rounded(ctx,500,118,280,43,12,'rgba(11,34,44,.88)');text(ctx,s.toast,640,140,16,'#f2d786',900,'center');}
    overlay(s,help);
  }
  return {draw};
}
