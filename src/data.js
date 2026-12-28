/* ---------- data ---------- */
var VERSION='__VERSION__';
var SKEY='labyrinth-save-v1';
var T=4, WH=3.2;                       /* maze tile size, wall height */

var RACES=[
 {id:'human',n:'Human',e:'🧑',perk:'Quick learner: +20% XP',skin:0xf2c29a,h:1,w:1,xp:1.2},
 {id:'gnome',n:'Gnome',e:'🔧',perk:'Clever: special recharges faster, smaller pack',skin:0xf0bd92,h:.68,w:.95,cd:.7,bag:-2},
 {id:'dwarf',n:'Dwarf',e:'⛏️',perk:'Sturdy: +30 health, bigger pack',skin:0xe8ab82,h:.8,w:1.2,hp:30,bag:3},
 {id:'ogre',n:'Ogre',e:'🪨',perk:'Huge: +40 health, hits hard, huge pack, a bit slow',skin:0xb8a878,h:1.25,w:1.4,hp:40,dmg:1.15,bag:6,spd:.9},
 {id:'orc',n:'Orc',e:'🪓',perk:'Fierce: +20% damage',skin:0x6f9a58,h:1.08,w:1.18,dmg:1.2},
 {id:'elf',n:'Elf',e:'🧝',perk:'Keen: faster on foot, sees more of the map',skin:0xf6d7b0,h:1.1,w:.9,sight:2,spd:1.1},
 {id:'darkelf',n:'Dark elf',e:'🌙',perk:'Swift hands: attacks faster',skin:0x7a6a9a,h:1.08,w:.9,haste:.82,sight:1}
];

var CLASSES=[
 {id:'knight',n:'Knight',e:'🛡️',atk:'⚔️',d:'Big sword, tough armour',hp:130,dmg:22,cool:.5,range:2.9,spd:6.2,kind:'melee',sp:'Whirlwind',spe:'🌀',spd2:'Spin and strike everything nearby',spcd:6},
 {id:'wizard',n:'Wizard',e:'🧙',atk:'🪄',d:'Arcane bolts from afar',hp:80,dmg:20,cool:.6,range:13,spd:6.2,kind:'bolt',shot:0x9a7aff,sp:'Frost Nova',spe:'❄️',spd2:'Burst that freezes monsters',spcd:9},
 {id:'ranger',n:'Ranger',e:'🏹',atk:'🏹',d:'Quick arrows',hp:95,dmg:16,cool:.42,range:14,spd:6.8,kind:'bolt',shot:0xd8b070,sp:'Arrow Fan',spe:'🎯',spd2:'Seven arrows at once',spcd:6},
 {id:'rogue',n:'Rogue',e:'🗡️',atk:'🗡️',d:'Very fast daggers',hp:95,dmg:13,cool:.24,range:2.5,spd:7.4,kind:'melee',sp:'Shadow Dash',spe:'💨',spd2:'Rush through monsters',spcd:4},
 {id:'bard',n:'Bard',e:'🎵',atk:'🎵',d:'Fights with spell songs',hp:100,dmg:15,cool:.45,range:11,spd:6.5,kind:'bolt',shot:0x7ad8c0,sp:'Lullaby',spe:'💤',spd2:'Sends monsters to sleep',spcd:11},
 {id:'cleric',n:'Cleric',e:'✨',atk:'🔨',d:'Mace and healing prayers',hp:115,dmg:19,cool:.52,range:2.8,spd:6.2,kind:'melee',sp:'Healing Light',spe:'🌟',spd2:'Heals you and burns nearby monsters',spcd:10}
];

var COLORS=[0xd9485f,0xf08c2e,0xf2c53d,0x3fae6a,0x2fa7c9,0x4a6ee0,0x8a5ad9,0xe66bb0,0x8a6a4a,0x3a3f55];

var HATS=[
 {id:'',n:'Class headgear',e:'🎩',cost:0},
 {id:'cap',n:'Feathered Cap',e:'🪶',cost:90},
 {id:'hood',n:'Travelling Hood',e:'🧥',cost:120},
 {id:'horns',n:'Horned Helm',e:'🐂',cost:220},
 {id:'circlet',n:'Silver Circlet',e:'💍',cost:320},
 {id:'crown',n:'Old Crown',e:'👑',cost:500},
 {id:'victor',n:"Victor's Crown",e:'👑',cost:0,prize:true}
];

/* legends for the journal: they take no pack space */
var RELICS=[
 ['🗡️','Blade of the First Warden'],['🛡️','Shield of Emberfall'],['📜','Map of the Under-Roads'],['🔔','The Silent Bell'],['🪶','Gryphon Quill'],['🐚','Tide Caller'],
 ['🗝️','Key of the Ninth Door'],['🕯️','Everburning Candle'],['🎲','Gambler\'s Bone'],['🪞','Mirror of Far Sight'],['🫙','Bottled Storm'],['🥾','Boots of the Courier'],
 ['🌰','Seed of the Elder Tree'],['🌙','Moonstone Shard'],['🪄','Broken Wand of Ysolde'],['🍯','Mead of the Old Kings'],['📯','Horn of the Watch'],['💎','Heart of the Mountain'],
 ['🏺','Urn of Ancestors'],['📕','The Black Ledger'],['🧿','Warding Eye'],['⚒️','Hammer of Durn'],['🐉','Wyrm\'s Tooth'],['🐂',"The Minotaur's Ring"]
];

/* things that fill your pack and sell for gold: name, icon, value, kind, rarity */
var ITEMS=[
 ['Copper goblet','🏆',10,'metal',0],['Dented helm','⛑️',12,'metal',0],['Old coins','🪙',8,'metal',0],['Wolf fang','🦷',9,'curio',0],['Wolf pelt','🐺',7,'curio',0],['Glowcap','🍄',11,'curio',0],['Quartz shard','🔹',14,'gem',0],
 ['Silver ring','💍',30,'metal',1],['Amber bead','🟠',28,'gem',1],['Spell scroll','📜',35,'curio',1],['Carved idol','🗿',40,'curio',1],['Silver dagger','🔪',38,'metal',1],
 ['Ruby','🔴',90,'gem',2],['Gold chalice','🏆',100,'metal',2],['Dragon scale','🐲',110,'curio',2],['Sapphire','🔷',95,'gem',2],['Ancient crown','👑',200,'metal',2]
];
var BAG_BASE=10, STASH_MAX=300;
function rollItem(rarity){var l=[];ITEMS.forEach(function(t,i){if(t[4]===rarity)l.push(i);});return l[Math.floor(Math.random()*l.length)];}
function rarityFor(floor){var r=Math.random(),deep=Math.min(.2,floor*.015);return r<.06+deep*.6?2:r<.34+deep?1:0;}

var THEMES=[
 {n:'Hedge Maze',wall:0x4a5a3c,wall2:0x56604a,top:0x343c28,floor:0x6a5c42,floor2:0x5e523c,sky:0x141c24,fog:0x222c2e,far:34,light:0.55,glow:0xffa850,deco:'flower',root:50,mode:[0,2,3,7,9]},
 {n:'Crystal Caverns',wall:0x4a4660,wall2:0x565270,top:0x34304a,floor:0x3a3850,floor2:0x34324a,sky:0x8060e,fog:0x100e1c,far:32,light:0.45,glow:0x6ac0e0,deco:'crystal',root:45,mode:[0,3,5,7,10]},
 {n:'Sunken Crypt',wall:0x6a6c66,wall2:0x76786e,top:0x3e443a,floor:0x55564e,floor2:0x4c4d46,sky:0x5080a,fog:0x10161a,far:32,light:0.46,glow:0xa0d890,deco:'bones',root:43,mode:[0,2,3,7,8]},
 {n:'Mushroom Grotto',wall:0x685444,wall2:0x74604c,top:0x3a4428,floor:0x46503a,floor2:0x3e4834,sky:0x70e0a,fog:0x101c14,far:31,light:0.45,glow:0x80d890,deco:'shroom',root:48,mode:[0,2,3,7,9]},
 {n:'Moonlit Library',wall:0x5c4438,wall2:0x684e40,top:0x382a20,floor:0x3c3a44,floor2:0x34323c,sky:0x6070f,fog:0x10121f,far:33,light:0.45,glow:0xe0a850,deco:'books',root:43,mode:[0,2,3,5,7,10]},
 {n:'Ember Depths',wall:0x6c4438,wall2:0x7a4c3e,top:0x3e241c,floor:0x4c3a36,floor2:0x42322f,sky:0xe0504,fog:0x220e08,far:33,light:0.48,glow:0xf07820,deco:'lava',root:41,mode:[0,1,4,5,7,8]}
];
var PLACES={
 town:{n:'Hollowford',root:50,mode:[0,2,4,7,9],spb:.34},
 tav0:{n:'The Rusty Tankard',root:55,mode:[0,2,3,5,7,9,10],spb:.24},
 tav1:{n:'The Black Drake',root:48,mode:[0,2,3,5,7,8,10],spb:.3},
 home:{n:'Your home',root:53,mode:[0,2,4,7,9],spb:.42},
 sky:{n:'The Sky Maze',root:57,mode:[0,2,4,6,7,9,11],spb:.4}
};
var TAVERNS={
 tav0:{keeper:'Bram',likes:'metal',race:'dwarf',color:0x8a6a4a,
  greet:'Boots off the table and you\'re welcome here. What can I get you?',
  self:['Thirty years I swung a pick under this town. Now I swing a mop.','I pay over the odds for good metal. My brother has a forge.','That crown in the window? Not real. Don\'t tell anyone.'],
  rumour:['The maze rearranges itself once you beat a floor. Nobody draws maps twice.','A chest that sits too quietly may have teeth.','Every third floor something big holds the key. Eat first.','Monsters wind up before they strike. Step back and they hit air.','Every tenth floor burns. The thing down there sleeps on more gold than this town has seen.','Miners swear there\'s a crown down deep worth a year\'s wages.']},
 tav1:{keeper:'Vexa',likes:'gem',race:'darkelf',color:0x3a3f55,
  greet:'Sit where you like. The corner table is taken, even when it looks empty.',
  self:['I came up from the deep roads and never went back. The beer is worse here. The company is better.','Gems, I pay well for. Don\'t ask where they go.','I was a sellsword once. Ask me again after closing.'],
  rumour:['The Ember Depths lie below the library. Bring potions.','A sleeping monster wakes if you hit it again. Make the first blow count.','Sharpen your weapon before armour, if you ask me.','Some say the Minotaur was a gardener who got lost.','Old legends turn up in chests. Your journal remembers them.']}
};

/* hp/dmg are floor-1 values */
var MOBS={
 orc:{n:'Orc Raider',hp:40,dmg:8,spd:2.6,xp:10,coin:4,col:0x66804a},
 brute:{n:'Cave Troll',hp:60,dmg:10,spd:2.1,xp:14,coin:5,col:0x6e6a5c},
 wolf:{n:'Dire Wolf',hp:30,dmg:6,spd:4.4,xp:11,coin:4,col:0x4a4440},
 goblin:{n:'Goblin',hp:50,dmg:9,spd:3.8,xp:15,coin:9,col:0x7a8a38},
 skeleton:{n:'Skeleton',hp:45,dmg:9,spd:3,xp:15,coin:6,col:0xcfc4a6},
 sorcerer:{n:'Dark Wizard',hp:55,dmg:8,spd:2.4,xp:18,coin:8,col:0x3c2458,shoot:true},
 mimic:{n:'Mimic',hp:90,dmg:13,spd:3.2,xp:30,coin:30,col:0x5a3a1c},
 tyrant:{n:'The Cinder Tyrant',hp:430,dmg:16,spd:2.9,xp:260,coin:420,col:0x2c1c18,boss:true},
 minotaur:{n:'The Minotaur',hp:280,dmg:15,spd:3.4,xp:90,coin:80,col:0x5a3a28,boss:true},
 warlord:{n:'The Orc Warlord',hp:300,dmg:16,spd:2.6,xp:100,coin:90,col:0x52683a,boss:true},
 dragon:{n:'Young Dragon',hp:340,dmg:14,spd:2.8,xp:130,coin:130,col:0x70221c,boss:true,shoot:true}
};

/* which boss holds the key on a floor, if any */
function bossFor(f){return f%10===0?'tyrant':f%3===0?['minotaur','warlord','dragon'][(f/3-1)%3]:null;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function byId(a,id){for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return a[0];}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
