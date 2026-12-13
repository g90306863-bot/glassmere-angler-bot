import { makeGame } from './game.js';
import { createControls } from './controls.js';
import { createRenderer } from './draw.js';
import { startAudio, setMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas=document.getElementById('game');
const status=document.getElementById('status');
const params=new URLSearchParams(location.search);
const seedValue=Number.parseInt(params.get('seed')||'1',10);
const game=makeGame(Number.isFinite(seedValue)?seedValue:1);
const controls=createControls(canvas,game,{startAudio,setMuted});
const renderer=createRenderer(canvas);
const shot=params.get('shot');
let now=0,last=performance.now(),pausedFrom='title',help=false;

function announce(){const s=game.state;status.textContent=`${s.screen}. ${s.coins} coins. ${s.catches.length} fish caught. Journal ${s.journal.size} of 12.`;}
function handleInput(input){
  const s=game.state;
  if(controls.takePause()&&s.screen==='shop'){s.screen='between';}
  else if(controls.takePause()&&!['title','end'].includes(s.screen)){pausedFrom=s.screen;s.screen=s.screen==='paused'?pausedFrom:'paused';}
  if(controls.takeHelp())help=!help;
  if(controls.takeShop()){if(s.screen==='shop')s.screen='between';else game.openShop();}
  if(s.screen==='paused'&&input.action){s.screen=pausedFrom;input.action=false;}
  if(s.screen==='end'&&input.action){game.resetDay(input.keep);input.action=false;}
  if(s.screen==='shop'&&input.clicked){
    const p=controls.pointer;const ix=Math.floor((p.x*1280-157)/252);
    if(p.y*800>230&&p.y*800<438&&ix>=0&&ix<4)game.buy(['rod','line','lure','lamp'][ix]);
    else if(p.y*800>675)s.screen='between';
    input.clicked=false;
  }
  if(['between','cast'].includes(s.screen)&&input.action&&s.screen==='between'){input.action=false;}
}
function frame(ts){
  requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000);last=ts;now+=dt;
  const input=controls.read(dt);
  if(!shot){handleInput(input);if(game.state.screen!=='paused')game.update(dt,input);}
  help=help&&!['shop','catch','end'].includes(game.state.screen);
  renderer.draw(game.state,controls,now,help);
  if(!shot)announce();else if(!window.__shotReady){window.__shotReady=true;}
}
if(shot)stageShot(game,shot);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!shot&&game.state.screen!=='paused'){pausedFrom=game.state.screen;game.state.screen='paused';}});
requestAnimationFrame(frame);
