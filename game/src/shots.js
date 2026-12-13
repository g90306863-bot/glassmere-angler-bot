export const SHOT_NAMES=['start','play','catch','shop'];
export function stageShot(game,name){if(SHOT_NAMES.includes(name))game.stage(name);}
