// Twelve lake residents, tuned as distinct encounters rather than palette swaps.
export const SPECIES = [
  { id:'glassfin', name:'Glassfin Minnow', shape:'slim', colors:['#b8f4df','#4d9d93'], pattern:'stripe', depth:[.08,.34], rarity:1, weight:[.18,.55], strength:.22, value:8, activity:[1,.8,.55] },
  { id:'sunscale', name:'Sunscale Perch', shape:'round', colors:['#ffd67a','#cf704b'], pattern:'bars', depth:[.16,.52], rarity:1, weight:[.45,1.6], strength:.34, value:13, activity:[.8,1,.68] },
  { id:'reedrunner', name:'Reedrunner', shape:'long', colors:['#9bc96f','#476c45'], pattern:'spots', depth:[.06,.3], rarity:1, weight:[.35,1.1], strength:.43, value:16, activity:[1,.72,.62] },
  { id:'bluebell', name:'Bluebell Char', shape:'torpedo', colors:['#8bd9ef','#397c9d'], pattern:'speckles', depth:[.24,.62], rarity:2, weight:[.8,2.4], strength:.48, value:25, activity:[.72,1,.76] },
  { id:'moonray', name:'Moonray', shape:'ray', colors:['#c0b9ed','#685f9d'], pattern:'ripple', depth:[.58,.95], rarity:3, weight:[2.2,7.5], strength:.72, value:56, activity:[.42,.68,1] },
  { id:'copperjaw', name:'Copperjaw', shape:'jaw', colors:['#e7a363','#95553f'], pattern:'jaw', depth:[.26,.68], rarity:2, weight:[1.2,4.4], strength:.67, value:38, activity:[.75,.9,.78] },
  { id:'needleback', name:'Needleback Pike', shape:'pike', colors:['#c9d58a','#687a4c'], pattern:'bars', depth:[.2,.66], rarity:3, weight:[2.8,8.2], strength:.84, value:72, activity:[.92,.82,.48] },
  { id:'ribbonfin', name:'Ribbonfin', shape:'eel', colors:['#d59bd4','#795b9d'], pattern:'rings', depth:[.46,.88], rarity:2, weight:[.7,2.8], strength:.56, value:34, activity:[.56,.78,.96] },
  { id:'lanternling', name:'Lanternling', shape:'lantern', colors:['#f4b773','#995e73'], pattern:'glow', depth:[.68,.99], rarity:3, weight:[1.5,5.5], strength:.63, value:61, activity:[.35,.6,1] },
  { id:'stoneback', name:'Stoneback', shape:'disc', colors:['#b7c5bd','#607d7a'], pattern:'mottled', depth:[.7,.99], rarity:2, weight:[3,10], strength:.55, value:43, activity:[.5,.75,.88] },
  { id:'crowntrout', name:'Crown Trout', shape:'torpedo', colors:['#f1bc86','#bb5968'], pattern:'crown', depth:[.3,.78], rarity:4, weight:[2.5,9.5], strength:.91, value:105, activity:[.88,.92,.86] },
  { id:'dawnkeeper', name:'Dawnkeeper', shape:'ancient', colors:['#f6e2a0','#ce8752'], pattern:'stars', depth:[.52,.98], rarity:5, weight:[7,19], strength:1, value:180, activity:[.8,.74,1] },
];

export const QUEST_SPECIES = 'crowntrout';
export const speciesById = id => SPECIES.find(s => s.id === id) ?? SPECIES[0];

export function fishAtDepth(species, depth) {
  return depth >= species.depth[0] - .12 && depth <= species.depth[1] + .12;
}
