/* ---------- data ---------- */
var VERSION='__VERSION__';
var SKEY='labyrinth-save-v1';
var T=4, WH=3.2;                       /* maze tile size, wall height */

var RACES=[
 {id:'human',n:'Human',e:'🧑',perk:'Quick learner: +20% XP',skin:0xf2c29a,h:1,w:1,xp:1.2},
 {id:'elf',n:'Elf',e:'🧝',perk:'Keen eyes: sees more of the map',skin:0xf6d7b0,h:1.1,w:.9,sight:2},
 {id:'dwarf',n:'Dwarf',e:'⛏️',perk:'Sturdy: +30 health',skin:0xe8ab82,h:.8,w:1.2,hp:30},
 {id:'halfling',n:'Halfling',e:'🥧',perk:'Lucky pockets: +30% coins',skin:0xf0bd92,h:.72,w:.95,coin:1.3},
 {id:'catfolk',n:'Catfolk',e:'🐱',perk:'Nimble paws: runs faster',skin:0xe8a04a,h:.95,w:.95,spd:1.15},
 {id:'frogfolk',n:'Frogfolk',e:'🐸',perk:'Springy: special recharges faster',skin:0x6fcf6a,h:.85,w:1.05,cd:.7},
 {id:'mushling',n:'Mushling',e:'🍄',perk:'Spore nap: slowly heals',skin:0xf6ead2,h:.82,w:1,regen:1.6},
 {id:'dragonkin',n:'Dragonkin',e:'🐲',perk:'Hot temper: +20% damage',skin:0xc85a7a,h:1.05,w:1.1,dmg:1.2}
];

var CLASSES=[
 {id:'knight',n:'Knight',e:'🛡️',d:'Big sword, tough armour',hp:130,dmg:22,cool:.5,range:2.9,spd:6.2,kind:'melee',sp:'Whirlwind',spe:'🌀',spd2:'Spin and bonk everything nearby',spcd:6},
 {id:'wizard',n:'Wizard',e:'🧙',d:'Zaps sparkles from afar',hp:80,dmg:20,cool:.6,range:13,spd:6.2,kind:'bolt',shot:0x9a7aff,sp:'Glitter Nova',spe:'✨',spd2:'Burst that freezes monsters',spcd:9},
 {id:'ranger',n:'Ranger',e:'🏹',d:'Quick arrows',hp:95,dmg:16,cool:.42,range:14,spd:6.8,kind:'bolt',shot:0xd8b070,sp:'Arrow Fan',spe:'🎯',spd2:'Seven arrows at once',spcd:6},
 {id:'rogue',n:'Rogue',e:'🗡️',d:'Very fast daggers',hp:95,dmg:13,cool:.24,range:2.5,spd:7.4,kind:'melee',sp:'Shadow Dash',spe:'💨',spd2:'Zoom through monsters',spcd:4},
 {id:'bard',n:'Bard',e:'🎵',d:'Fights with loud notes',hp:100,dmg:15,cool:.45,range:11,spd:6.5,kind:'bolt',shot:0xff7ac0,sp:'Lullaby',spe:'💤',spd2:'Sends monsters to sleep',spcd:11},
 {id:'baker',n:'Baker',e:'🧁',d:'Rolling pin and pies',hp:115,dmg:19,cool:.52,range:2.8,spd:6.2,kind:'melee',sp:'Pie Party',spe:'🥧',spd2:'Heals you and splats monsters',spcd:10}
];

var COLORS=[0xd9485f,0xf08c2e,0xf2c53d,0x3fae6a,0x2fa7c9,0x4a6ee0,0x8a5ad9,0xe66bb0,0x8a6a4a,0x3a3f55];

var HATS=[
 {id:'',n:'Class hat',e:'🎩',cost:0},
 {id:'crown',n:'Tiny Crown',e:'👑',cost:250},
 {id:'duck',n:'Head Duck',e:'🦆',cost:120},
 {id:'cake',n:'Birthday Cake',e:'🎂',cost:180},
 {id:'leaf',n:'Lucky Sprout',e:'🌱',cost:60},
 {id:'halo',n:'Wobbly Halo',e:'😇',cost:320},
 {id:'party',n:'Party Cone',e:'🥳',cost:90},
 {id:'teapot',n:'Teapot Helm',e:'🫖',cost:400}
];

var RELICS=[
 ['🧦','The Other Sock'],['🥄','Spoon of Mild Destiny'],['🔔','Bell that Burps'],['🪶','Ticklish Quill'],['🧀','Ancient Cheese'],['🐚','Shell of Small Gossip'],
 ['🗝️','Key to Nothing'],['🕯️','Candle that Hums'],['🍪','Never-Crumbs Cookie'],['🎲','Seven-ish Die'],['🧸','Brave Button Bear'],['🪞','Compliment Mirror'],
 ['🫙','Jar of Giggles'],['🥾','Left Boot of Haste'],['🌰','Acorn of Patience'],['🧵','Endless Thread'],['🐌','Golden Snail Trail'],['🌙','Pocket Moon'],
 ['🪄','Retired Wand'],['🍯','Dragon Honey'],['📯','Horn of Lunchtime'],['💎','Suspiciously Big Gem'],['🏺','Urn of Odd Smells'],['👑',"Goose King's Crown"]
];

var THEMES=[
 {n:'Hedge Maze',wall:0x3f9a52,wall2:0x52b060,top:0x7ed06a,floor:0xc9b27a,floor2:0xbda46c,sky:0x9fd8ff,fog:0xcfeadf,far:52,light:.95,glow:0xfff2a0,deco:'flower',root:50,mode:[0,2,4,7,9]},
 {n:'Crystal Caverns',wall:0x4a3f72,wall2:0x5a4c8a,top:0x8a74c8,floor:0x3a3456,floor2:0x332e4c,sky:0x140c2a,fog:0x241844,far:40,light:.62,glow:0x7ae8ff,deco:'crystal',root:45,mode:[0,3,5,7,10]},
 {n:'Candy Catacombs',wall:0xf08ab8,wall2:0xffa6cc,top:0xfff4f8,floor:0xf6dcae,floor2:0xecca94,sky:0xffd8ee,fog:0xffe6f2,far:50,light:.9,glow:0xff7ad0,deco:'candy',root:53,mode:[0,2,4,6,7,11]},
 {n:'Mushroom Grotto',wall:0x6a5442,wall2:0x7c6450,top:0x8fae5a,floor:0x4f6a4a,floor2:0x466042,sky:0x102a26,fog:0x1c403a,far:38,light:.66,glow:0x8affb0,deco:'shroom',root:48,mode:[0,2,3,7,9]},
 {n:'Moonlit Library',wall:0x5a3a2e,wall2:0x6e4838,top:0xc89a50,floor:0x34406a,floor2:0x2e395e,sky:0x0c1234,fog:0x18224e,far:42,light:.66,glow:0xffd870,deco:'books',root:43,mode:[0,2,3,5,7,10]},
 {n:'Dragon Bakery',wall:0x8a4432,wall2:0x9c5440,top:0xf0b25a,floor:0x5a4048,floor2:0x503840,sky:0x2a0e0a,fog:0x4a1e12,far:42,light:.72,glow:0xff9a3a,deco:'lava',root:47,mode:[0,1,4,5,7,8]}
];

/* hp/dmg are floor-1 values */
var MOBS={
 jelly:{n:'Giggly Jelly',hp:40,dmg:8,spd:2.6,xp:10,coin:6,col:0x6ae0a0},
 shroom:{n:'Grumpy Mushroom',hp:60,dmg:10,spd:2.1,xp:14,coin:8,col:0xe0504a},
 bat:{n:'Puffbat',hp:30,dmg:6,spd:4.4,xp:11,coin:6,col:0x7a5ab0},
 goblin:{n:'Sock Goblin',hp:50,dmg:9,spd:3.8,xp:15,coin:14,col:0x8ac040},
 ghost:{n:'Shy Ghost',hp:45,dmg:9,spd:3,xp:15,coin:9,col:0xe8f0ff},
 teapot:{n:'Angry Teapot',hp:55,dmg:8,spd:1.8,xp:18,coin:12,col:0x5ab0e0,shoot:true},
 mimic:{n:'Toothy Chest',hp:90,dmg:13,spd:3.2,xp:30,coin:45,col:0xa06a30},
 goose:{n:'Sir Honksalot',hp:260,dmg:14,spd:3.6,xp:90,coin:120,col:0xf4f4f4,boss:true},
 king:{n:'King Wobble',hp:300,dmg:16,spd:2.6,xp:100,coin:140,col:0xc070ff,boss:true},
 dragon:{n:'Baker Dragon',hp:340,dmg:14,spd:2.8,xp:130,coin:180,col:0xe8603a,boss:true,shoot:true}
};

function clamp(v,a,b){return v<a?a:v>b?b:v;}
function byId(a,id){for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return a[0];}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
