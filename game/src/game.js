import { SPECIES, QUEST_SPECIES, fishAtDepth, speciesById } from './species.js';
import { sound } from './audio.js';

export const W = 1280, H = 800;
export const initialUpgrades = () => ({ rod:0, line:0, lure:0, lamp:0 });

export function makeGame(seed = 1) {
  let rngState = seed >>> 0 || 1;
  const rand = () => { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; };
  const state = {
    screen:'title', clock:0, coins:42, earned:0, quota:260, catches:[], journal:new Set(), upgrades:initialUpgrades(),
    castNo:0, combo:0, best:null, fish:null, depth:.3, tension:0, stamina:1, biteTimer:0, biteAge:0,
    charge:0, aim:.24, power:.72, bobber:{x:800,y:350}, fishX:0, fishY:0, fishDir:1, fightTime:0,
    slackTime:0, strainTime:0, castTime:0, timeInScreen:0, toast:'', toastTime:0, prompt:'', particles:[], ripple:0, loot:null,
    prize:SPECIES[Math.floor(rand()*SPECIES.length)].id, prizeClaimed:false, lastCatch:null, mouseDown:false,
    muted:false, newDayKeeps:true, rng:rand,
  };
  state.prize = QUEST_SPECIES;
  const resetDay = keep => {
    const oldJournal = state.journal, oldUpgrades = state.upgrades;
    state.screen='title'; state.clock=0; state.coins=42; state.earned=0; state.catches=[]; state.castNo=0;
    state.combo=0; state.best=null; state.journal=keep ? oldJournal : new Set(); state.upgrades=keep ? oldUpgrades : initialUpgrades();
    state.prizeClaimed=false; state.lastCatch=null; state.toast=''; state.timeInScreen=0;
  };
  const notify = (message, time=2) => { state.toast=message; state.toastTime=time; };
  const cast = () => {
    if (state.screen !== 'cast') return;
    state.screen='flight'; state.castTime=0; state.castNo++; state.power=Math.max(.22, Math.min(1,state.charge));
    state.bobber={x:420 + state.aim*610, y:220 + state.power*55}; sound('cast');
  };
  const pickFish = () => {
    const hour = Math.min(2,Math.floor(state.clock/240));
    const eligible = SPECIES.filter(s => fishAtDepth(s,state.depth) && rand() < Math.min(.98,s.activity[hour]+(state.upgrades.lamp&&hour===2&&s.depth[0]>.6?.25:0)));
    const weighted = eligible.length ? eligible : SPECIES.filter(s => fishAtDepth(s,state.depth));
    return weighted[Math.floor(rand()*weighted.length)] ?? SPECIES[0];
  };
  const startFight = () => {
    state.fish=pickFish(); state.screen='fight'; state.biteAge=0; state.tension=.34; state.stamina=1;
    const find=rand();state.loot=find<.035?'treasure':find<.09?'trash':null;
    state.fishX=state.bobber.x+30; state.fishY=488+state.depth*160; state.fishDir=rand()<.5?-1:1;
    state.fightTime=0; state.slackTime=0; state.strainTime=0; state.prompt='HOOK NOW  •  SPACE / CLICK'; sound('bite');
  };
  const loseFish = message => {
    state.screen='lost'; state.timeInScreen=0; state.combo=0; state.fish=null; notify(message,2); sound('strain');
  };
  const catchFish = () => {
    const fish=state.fish;
    const weight=fish.weight[0]+rand()*(fish.weight[1]-fish.weight[0])*(.75+state.upgrades.rod*.08);
    const length=Math.round(18+weight*8+rand()*11);
    const rarityBonus=fish.rarity*4;
    const quest=fish.id===state.prize&&!state.prizeClaimed;
    const bonus=state.loot==='treasure'?{name:'Sunken Brass Compass',value:48,rarity:2}:state.loot==='trash'?{name:'Old Tin Cup',value:2,rarity:1}:null;
    const value=bonus?bonus.value:Math.round((fish.value+weight*fish.value*.42+rarityBonus)*(1+Math.min(state.combo,5)*.08)+(quest?55:0));
    const record={id:fish.id,name:bonus?bonus.name:fish.name,weight:+weight.toFixed(1),length,value,rarity:bonus?bonus.rarity:fish.rarity,quest};
    state.lastCatch=record; state.catches.unshift(record); if(!bonus)state.journal.add(fish.id); state.coins+=value; state.earned+=value;
    if (quest) state.prizeClaimed=true;
    state.best=!state.best||weight>state.best.weight?record:state.best;
    state.combo++; state.screen='catch'; state.timeInScreen=0; state.fish=null; state.loot=null; notify(bonus?(bonus.value>2?'TREASURE!':'TRASH!'):'LANDED!',1.5); sound('catch');
  };
  const startCast = () => { state.screen='cast'; state.charge=.25; state.aim=.25; state.timeInScreen=0; state.depth=.3; };
  const advanceCast = () => {
    state.clock=Math.min(720,state.clock+62);
    if(state.clock>=720){state.screen='end';state.timeInScreen=0;} else startCast();
  };
  const update = (dt, controls={}) => {
    state.timeInScreen+=dt; state.ripple+=dt; state.toastTime=Math.max(0,state.toastTime-dt);
    for(const p of state.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}
    state.particles=state.particles.filter(p=>p.life>0);
    if(state.screen==='cast'){
      if(controls.aim!==undefined) state.aim=Math.max(0,Math.min(1,controls.aim));
      if(controls.charge) state.charge=Math.min(1,state.charge+dt*.58);
      if(controls.release) cast();
    } else if(state.screen==='flight'){
      state.castTime+=dt; state.bobber.y=Math.min(407,state.bobber.y+dt*220); state.ripple=Math.max(0,state.ripple-dt*2);
      if(state.castTime>.25&&state.castTime<.5)sound('splash');
      if(state.castTime>1.4){state.screen='wait';state.castTime=0;state.prompt='LURE SINKING  •  Q / E TO CHOOSE DEPTH';}
    } else if(state.screen==='wait'){
      if(controls.depth) state.depth=Math.max(.05,Math.min(.96,state.depth+controls.depth*dt*.4));
      state.castTime+=dt;
      const chance=.045+state.upgrades.lure*.018+(state.depth>.55?.012:0);
      if(state.castTime>2.8 && (rand()<chance*dt || state.castTime>15)) {state.screen='nibble';state.biteAge=0;state.prompt='!  BITE!  HOOK NOW';sound('bite');}
    } else if(state.screen==='nibble'){
      state.biteAge+=dt;
      if(controls.hook){
        if(state.biteAge<.22){loseFish('Too early — wait for the bobber to dip');}
        else if(state.biteAge<.92){startFight();state.tension=.24;state.prompt=state.biteAge<.58?'PERFECT HOOK!':'GREAT HOOK!';state.combo++;}
        else if(state.biteAge<1.38){startFight();state.stamina=.72;state.tension=.57;state.prompt='LATE HOOK!  HOLD ON';state.combo=0;}
        else loseFish('The fish spit the hook');
      } else if(state.biteAge>1.45)loseFish('The fish slipped away');
    } else if(state.screen==='fight'){
      const f=state.fish; state.fightTime+=dt;
      const run=(Math.sin(state.fightTime*1.8+state.castNo)>0.79);
      const reeling=!!controls.reel;
      const steer=controls.steer||0;
      if(reeling){state.tension+=(.19+f.strength*.1-state.upgrades.line*.025)*dt;state.stamina-=(.09+state.upgrades.rod*.012)*dt;}
      else {state.tension-=dt*(steer!==0?.11:.19); state.stamina-=dt*(run?.012:.025);}
      if(run){state.tension+=dt*(reeling?.24:.08);state.stamina-=dt*.17;state.fishDir=Math.sign(Math.sin(state.fightTime*3))||1;}
      state.tension=Math.max(0,Math.min(1.2,state.tension)); state.stamina=Math.max(0,state.stamina);
      state.fishX+=state.fishDir*(35+f.strength*70+(run?100:0))*dt;
      if((state.fishX<570&&steer<0)||(state.fishX>1090&&steer>0))state.tension=Math.max(0,state.tension-.22*dt);
      state.fishX=Math.max(480,Math.min(1130,state.fishX));
      state.fishY=490+state.depth*165+Math.sin(state.fightTime*2)*15;
      state.strainTime=state.tension>.92?state.strainTime+dt:0;
      state.slackTime=state.tension<.12&&!reeling?state.slackTime+dt:0;
      if(state.tension>.82)sound('strain');
      if(state.strainTime>1.15){loseFish('The line snapped! Ease off the reel');}
      else if(state.slackTime>2.1)loseFish('Too much slack — keep a little tension');
      else if(state.stamina<=0)catchFish();
      if(reeling&&state.fightTime%0.22<dt)sound('reel');
    } else if(state.screen==='catch'){
      if(state.timeInScreen>2.5){state.screen='between';state.timeInScreen=0;}
    } else if(state.screen==='lost'){
      if(state.timeInScreen>1.3){state.screen='between';state.timeInScreen=0;}
    }
    if(controls.action){
      if(state.screen==='title')startCast();
      else if(state.screen==='between')advanceCast();
      else if(state.screen==='end')resetDay(controls.keep!==false);
      else if(state.screen==='shop')state.screen='between';
    }
  };
  const openShop=()=>{if(['between','cast','wait'].includes(state.screen)){state.screen='shop';state.timeInScreen=0;}};
  const buy=(key)=>{
    const prices={rod:[55,115,195],line:[45,95,165],lure:[38,82,145],lamp:[50,105,180]};
    const level=state.upgrades[key];const cost=prices[key]?.[level];
    if(cost===undefined)return false;
    if(state.coins<cost){notify('NOT ENOUGH COINS');return false;}
    state.coins-=cost;state.upgrades[key]++;sound('coin');notify(`${key.toUpperCase()} UPGRADED`);return true;
  };
  const setScreen=name=>{state.screen=name;state.timeInScreen=0;};
  const stage=(mode)=>{
    state.clock=mode==='start'?105:365;state.coins=mode==='catch'?188:126;state.earned=mode==='catch'?392:126;
    state.catches=[{id:'sunscale',name:'Sunscale Perch',weight:1.2,length:27,value:29,rarity:1},{id:'glassfin',name:'Glassfin Minnow',weight:.4,length:21,value:13,rarity:1},{id:'reedrunner',name:'Reedrunner',weight:.9,length:25,value:22,rarity:1}];
    state.journal=new Set(state.catches.map(c=>c.id));state.upgrades={rod:1,line:1,lure:1,lamp:0};state.castNo=4;
    state.fish=speciesById(mode==='play'?'needleback':'crowntrout');state.tension=.66;state.stamina=.55;state.depth=.46;state.aim=.64;state.power=.83;state.bobber={x:818,y:399};state.fishX=927;state.fishY=597;
    state.lastCatch={id:'crowntrout',name:'Crown Trout',weight:7.8,length:76,value:164,rarity:4,quest:true};state.best=state.lastCatch;state.prizeClaimed=false;
    state.screen=mode==='start'?'title':mode==='play'?'fight':mode==='catch'?'catch':'shop';
    state.timeInScreen=1;state.prompt='RUN COMING  •  EASE OFF, STEER LEFT';
  };
  return {state,update,cast,startCast,advanceCast,openShop,buy,setScreen,resetDay,stage,notify,rand};
}
