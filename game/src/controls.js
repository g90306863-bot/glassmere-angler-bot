export function createControls(canvas, game, audio) {
  const keys=new Set();let pointer={x:.62,y:.5};let down=false;let released=false;let hooked=false;let action=false;let shop=false;let pause=false;let help=false;let mute=false;let depth=0;let wheelDepth=0;let clicked=false;
  const point=e=>{const r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};};
  canvas.addEventListener('pointermove',point);
  canvas.addEventListener('pointerdown',e=>{audio.startAudio();point(e);down=true;canvas.setPointerCapture(e.pointerId);if(game.state.screen==='nibble')hooked=true;});
  canvas.addEventListener('pointerup',e=>{point(e);down=false;released=true;if(game.state.screen==='fight'){};});
  canvas.addEventListener('wheel',e=>{wheelDepth=Math.sign(e.deltaY);e.preventDefault();},{passive:false});
  window.addEventListener('keydown',e=>{
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
    if(!keys.has(e.code)){
      if(e.code==='Space'||e.code==='Enter')audio.startAudio();
      if(e.code==='Space'){if(game.state.screen==='nibble')hooked=true;else if(game.state.screen==='title'||game.state.screen==='between')action=true;}
      if(e.code==='KeyB')shop=true;if(e.code==='KeyP'||e.code==='Escape')pause=true;
      if(e.code==='KeyH')help=true;if(e.code==='KeyM'){mute=true;audio.setMuted(!game.state.muted);game.state.muted=!game.state.muted;}
      if(e.code==='KeyQ')depth=-1;if(e.code==='KeyE')depth=1;
      if(e.code==='Enter')action=true;
    }
    keys.add(e.code);
  });
  window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')released=true;if(e.code==='KeyQ'||e.code==='KeyE')depth=0;});
  canvas.addEventListener('click',e=>{if(game.state.screen==='title'||game.state.screen==='between')action=true;clicked=true;});
  return {read(dt=0){const s=game.state;const aimKeys=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);if(s.screen==='cast'&&aimKeys)pointer.x=Math.max(.05,Math.min(.95,pointer.x+aimKeys*dt*.8));const keySteer=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?-1:0);const mouseSteer=s.screen==='fight'?(pointer.x*1280<s.fishX-70?-1:pointer.x*1280>s.fishX+70?1:0):0;const keyDepth=(keys.has('KeyE')||keys.has('ArrowUp')?1:0)-(keys.has('KeyQ')||keys.has('ArrowDown')?-1:0);const out={aim:pointer.x,charge:s.screen==='cast'&&(down||keys.has('Space')),release:released,hook:hooked,reel:s.screen==='fight'&&(down||keys.has('Space')),steer:keySteer||mouseSteer,depth:depth||keyDepth||wheelDepth,action,keep:!keys.has('KeyN'),clicked};released=hooked=action=clicked=wheelDepth=0;return out;},takeShop(){const v=shop;shop=false;return v;},takePause(){const v=pause;pause=false;return v;},takeHelp(){const v=help;help=false;return v;},get pointer(){return pointer;}};
}
