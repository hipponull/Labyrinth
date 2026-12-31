/* ---------- UI ---------- */
function $(s){return document.querySelector(s);}
var overlay=$('#overlay'),card=$('#card'),paused=true,preview=null,draft=null,panelKind='',pending=null;
function openPanel(kind,html){
  panelKind=kind;card.innerHTML=html;card.scrollTop=0;overlay.hidden=false;paused=true;releaseInput();
  overlay.className=kind==='create'?'side':'';document.body.classList.toggle('menu',kind==='title'||kind==='create');
}
function closePanel(){overlay.hidden=true;paused=false;panelKind='';document.body.classList.remove('menu');}
function btn(act,label,cls,extra){return '<button class="'+(cls||'chip')+'" data-act="'+act+'" '+(extra||'')+'>'+label+'</button>';}
function xbtn(act){return btn(act,'✕','x','aria-label="Close"');}

var toastEl=$('#toast'),toastTimer=0;
function toast(m){toastEl.textContent=m;toastEl.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.hidden=true;},3600);}
var floats=[];
function floatText(x,y,z,txt,color){
  if(floats.length>24)return;var d=document.createElement('div');d.className='float';d.textContent=txt;d.style.color=color;$('#floats').appendChild(d);
  floats.push({d:d,p:new THREE.Vector3(x,y,z),t:1});
}

function heroLine(h){return (h.won?'Tyrantbane · ':'')+'Level '+h.level+' '+byId(RACES,h.race).n+' '+byId(CLASSES,h.cls).n+' · floor '+h.floor;}
/* deleting always asks first */
function panelDelete(id){
  var h=SAVE.heroes.filter(function(x){return x.id===id;})[0];if(!h){panelTitle();return;}
  openPanel('delete','<h2 class="h">Are you sure?</h2><div class="trow">'+'<div class="face">'+byId(RACES,h.race).e+'<small>'+byId(CLASSES,h.cls).e+'</small></div><div class="grow"><b>'+esc(h.name)+'</b><span>'+heroLine(h)+'</span></div></div><p>'+esc(h.name)+' and everything they have earned will be gone for good.</p>'+
    '<div class="actions">'+btn('delyes','Yes, delete','chip','data-id="'+h.id+'"')+btn('title','No, keep '+esc(h.name),'go')+'</div>');
}
function panelTitle(){
  stopPreview();
  var list=SAVE.heroes.slice().sort(function(a,b){return b.played-a.played;}).map(function(h){
    return '<div class="trow"><div class="face">'+byId(RACES,h.race).e+'<small>'+byId(CLASSES,h.cls).e+'</small></div><div class="grow"><b>'+esc(h.name)+'</b><span>'+heroLine(h)+'</span></div>'+
      btn('del','🗑','chip','data-id="'+h.id+'" aria-label="Delete '+esc(h.name)+'"')+btn('play','Play','go sm','data-id="'+h.id+'"')+'</div>';}).join('');
  openPanel('title','<h1>The Labyrinth</h1><p>Delve below Hollowford, haul up treasure and make your name.</p>'+list+
    '<div class="actions center">'+btn('new',SAVE.heroes.length?'+ New hero':'Make your hero','go')+'</div>'+
    '<div class="actions center">'+(SAVE.heroes.length?btn('export','💾 Save to file'):'')+btn('import','📂 Load from file')+btn('update','🔄 Check for updates')+btn('mute',SAVE.opt.music?'🎵 Music on':'🔇 Music off')+'</div>'+
    '<p class="ver">Version '+VERSION+'</p><p class="ver" id="offl">'+offlineNote+'</p>');
  checkOffline();
}
/* say plainly whether the game is saved on this device, and put it back if it has been cleared */
var offlineNote='';
function checkOffline(){
  if(!('serviceWorker' in navigator)||!window.caches||location.protocol.indexOf('http')!==0)return;
  function say(t){offlineNote=t;var el=$('#offl');if(el)el.textContent=t;}
  if(!offlineNote)say('Saving for offline play...');
  navigator.serviceWorker.ready.then(function(){return caches.open('labyrinth-app');}).then(function(c){
    return Promise.all(['index.html'].map(function(f){return c.match(f).then(function(m){return m||c.add(f);});}));
  }).then(function(){say('✓ Ready to play offline');}).catch(function(){say('Not saved for offline yet. Open once with a connection.');});
}
var NAMES=['Aldric','Bryn','Corin','Dara','Edda','Fenn','Garrick','Hale','Isolde','Joren','Kestrel','Lyra','Morrow','Nessa','Orin','Perrin','Rook','Sable','Thorne','Wren'];
var SUR=['Ashford','Blackwood','Copperhand','Duskwalker','Emberly','Flint','Greymoor','Hollow','Ironfoot','Marsh','Stormborn','Vale'];
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function randomName(){return (pick(NAMES)+' '+pick(SUR)).slice(0,18);}
function panelCreate(){
  var R=byId(RACES,draft.race),C=byId(CLASSES,draft.cls);
  var keep=card.scrollTop,was=panelKind==='create';
  openPanel('create',xbtn('title')+'<h2 class="h">New hero</h2>'+
    '<div class="namerow"><input id="nm" maxlength="18" autocomplete="off" aria-label="Hero name" value="'+esc(draft.name)+'">'+btn('rname','🎲 Name')+btn('rand','Surprise me')+'</div>'+
    '<h3>Race</h3><div class="chips">'+RACES.map(function(r){return btn('race',r.e+' '+r.n,'chip','data-v="'+r.id+'" aria-pressed="'+(r.id===draft.race)+'"');}).join('')+'</div><p class="note">'+R.perk+'</p>'+
    '<h3>Class</h3><div class="chips">'+CLASSES.map(function(c){return btn('cls',c.e+' '+c.n,'chip','data-v="'+c.id+'" aria-pressed="'+(c.id===draft.cls)+'"');}).join('')+'</div><p class="note">'+C.d+'. Special: '+C.spe+' '+C.sp+', '+C.spd2.toLowerCase()+'.</p>'+
    '<h3>Colour</h3><div class="chips">'+COLORS.map(function(c,i){return btn('color','','sw','data-v="'+c+'" aria-label="Colour '+(i+1)+'" aria-pressed="'+(c===draft.color)+'" style="background:#'+('000000'+mute(c).toString(16)).slice(-6)+'"');}).join('')+'</div>'+
    '<div class="actions center">'+btn('create','Start adventure','go')+'</div>');
  if(was)card.scrollTop=keep;
  showPreview();
}
function showPreview(){
  if(!preview){preview={scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(40,1,.1,50),m:null,a:0};
    preview.scene.background=new THREE.Color(0x14100c);preview.scene.add(new THREE.HemisphereLight(0xd8d0c8,0x3a2a1c,.9));var d=new THREE.DirectionalLight(0xfff0dd,.55);d.position.set(-3,5,-4);preview.scene.add(d);
    cyl(1,1.15,.3,0x55504a,0,-.16,0,preview.scene,18);glow(0xff9a40,5,0,1,1.5,preview.scene,.4);
    for(var i=0;i<40;i++)ball(.025,0xc86a20,(Math.random()-.5)*9,Math.random()*5-1,1+Math.random()*3,preview.scene,true);}
  if(preview.m)preview.scene.remove(preview.m.g);
  preview.m=heroModel(draft);preview.scene.add(preview.m.g);framePreview();
}
/* shift the camera so the hero sits in the space the card leaves free */
function framePreview(){
  var w=window.innerWidth,h=window.innerHeight,c=preview.cam;c.aspect=w/h;c.position.set(0,1.9,-6);c.lookAt(0,1.15,0);
  if(w>h){c.fov=40;c.setViewOffset(w,h,w*.28,0,w,h);}else{c.fov=68;c.setViewOffset(w,h,0,h*.33,w,h);}
  c.updateProjectionMatrix();
}
function stopPreview(){if(preview){preview.scene.remove(preview.m.g);preview=null;}}

function arrive(){
  if(L.type==='maze')toast('Floor '+H.floor+': '+L.theme.n+'. '+(L.m.boss?'Something big guards the key.':'Find the key, then the portal.'));
  else if(L.type==='sky')toast('The Sky Maze. Gather '+SHARDS+' star shards, then find the gate. Mind the edges.');
  else toast(L.type==='town'?'Hollowford. The gate to the north leads down.':L.theme.n);
}
/* walk from one place to another */
function enter(to,from){
  save();
  if(to==='maze'&&H.run){H.run.x=mid(1);H.run.z=mid(2);H.run.yaw=-Math.PI/2;H.run.hp=Math.max(1,Math.round(P.hp));}
  H.place=to;releaseInput();SFX.door();buildLevel(from);save();updateHud();arrive();
}
function startHero(h){
  H=h;SAVE.cur=h.id;audio();stopPreview();P.hp=0;buildLevel();closePanel();updateHud();save();arrive();
}
function panelMenu(){
  var o=SAVE.opt,C=byId(CLASSES,H.cls),R=byId(RACES,H.race);
  openPanel('menu',xbtn('resume')+'<h2 class="h">'+esc(H.name)+'</h2><p>'+heroLine(H)+'</p>'+
    '<div class="stat"><div><b>'+Math.round(power())+'</b><span>Power</span></div><div><b>'+maxHp()+'</b><span>Health</span></div><div><b>'+H.xp+'/'+xpNeed()+'</b><span>XP</span></div><div><b>'+H.kills+'</b><span>Slain</span></div></div>'+
    '<p class="note">'+R.perk+'. '+C.spe+' '+C.sp+': '+C.spd2.toLowerCase()+'.</p>'+
    '<div class="row"><span>View</span><span class="chips">'+[['third','See my hero'],['first','Through my eyes']].map(function(v){return btn('view',v[1],'chip','data-v="'+v[0]+'" aria-pressed="'+(o.view===v[0])+'"');}).join('')+'</span></div>'+
    '<div class="row"><span>Music</span><span class="chips">'+['Off','Soft','Medium','Loud'].map(function(n,i){return btn('music',n,'chip','data-v="'+i+'" aria-pressed="'+(o.music===i)+'"');}).join('')+'</span></div>'+
    '<div class="row"><span>Sound effects</span>'+btn('sfx',o.sfx?'On':'Off','chip','aria-pressed="'+o.sfx+'"')+'</div>'+
    '<div class="actions center">'+btn('bag','🎒 Pack '+H.bag.length+'/'+bagCap())+btn('book','📖 Legends')+btn('wardrobe','🎩 Headgear')+(L.type==='maze'||L.type==='sky'?btn('totown','🏘️ Return to town'):'')+'</div>'+
    '<div class="actions center">'+btn('export','💾 Save to file')+btn('import','📂 Load from file')+btn('update','🔄 Check for updates')+'</div>'+
    '<p class="note">Walk with your left thumb, low on the screen. Drag elsewhere to look around, or twist two fingers to turn the field. Keys: WASD move, arrows or drag turn, Space attack, E special, Q potion, V view.</p>'+
    '<div class="actions">'+btn('quit','Change hero','link')+btn('resume','Resume','go')+'</div><p class="ver">Version '+VERSION+'</p>');
}
function panelBook(){
  var n=Object.keys(H.relics).length;
  openPanel('book',xbtn('menu')+'<h2 class="h">Legends found '+n+' of '+RELICS.length+'</h2><div class="grid">'+RELICS.map(function(r,i){
    return H.relics[i]?'<div class="acard"><div class="e">'+r[0]+'</div><div class="n">'+r[1]+(H.relics[i]>1?' ×'+H.relics[i]:'')+'</div></div>':'<div class="acard lock"><div class="e">?</div><div class="n">Not found</div></div>';}).join('')+'</div>');
}
function hatRows(shop){
  return HATS.filter(function(h){var mine=!h.id||H.hats.indexOf(h.id)>=0;return mine||(shop&&!h.prize);}).map(function(h){
    var own=!h.id||H.hats.indexOf(h.id)>=0,on=H.hat===h.id;
    return '<div class="trow"><div class="face">'+h.e+'</div><div class="grow"><b>'+h.n+'</b></div>'+
      (on?'<span class="tagx">Wearing</span>':own?btn('wear','Wear','go sm','data-v="'+h.id+'"'):btn('buyhat',h.cost+' 🪙','go sm','data-v="'+h.id+'"'+(H.coins<h.cost?' disabled':'')))+'</div>';}).join('');
}
function panelWardrobe(){openPanel('wardrobe',xbtn('menu')+'<h2 class="h">Headgear</h2><p>The taverns sell more, and some turn up in chests.</p>'+hatRows(false));}
function shopCost(k){return k==='potion'?25:k==='wpn'?Math.round(80*Math.pow(1.6,H.wpn)):Math.round(100*Math.pow(1.8,H.arm));}
function faceRow(e,name,sub,right){return '<div class="trow"><div class="face">'+e+'</div><div class="grow"><b>'+name+'</b><span>'+sub+'</span></div>'+right+'</div>';}
var tavern='tav0';
function panelShop(){
  function row(k,e,n,d,max){var c=shopCost(k);return faceRow(e,n,d,max?'<span class="tagx">Maxed</span>':btn('buy',c+' 🪙','go sm','data-v="'+k+'"'+(H.coins<c?' disabled':'')));}
  openPanel('shop',xbtn('backtalk')+'<h2 class="h">'+PLACES[tavern].n+'</h2><p>You have <b>'+H.coins+'</b> gold.</p>'+
    row('potion','🧪','Healing potion','You have '+H.potions,H.potions>=99)+row('wpn','⚔️','Sharpen weapon','Level '+H.wpn+', +18% power each',H.wpn>=20)+row('arm','🧥','Better armour','Level '+H.arm+', monsters hurt 7% less each',H.arm>=8)+'<h3>Headgear</h3>'+hatRows(true));
}
function panelTalk(id,line){
  tavern=id;var t=TAVERNS[id];
  openPanel('talk',xbtn('resume')+'<h2 class="h">'+t.keeper+'</h2><p class="say">"'+line+'"</p>'+
    '<div class="choices">'+btn('say','Heard any rumours?','chip','data-v="rumour"')+btn('say','Tell me about yourself','chip','data-v="self"')+btn('below','What is waiting down there?')+
    btn('sellmenu','💰 I have things to sell')+btn('shop','🛒 What have you got?')+btn('stew','🍲 Hot stew, 8 gold')+btn('resume','Farewell')+'</div>');
}
function price(i,id){var t=ITEMS[i];return Math.round(t[2]*(TAVERNS[id].likes===t[3]?1.3:1));}
function grouped(list){var n={};list.forEach(function(i){n[i]=(n[i]||0)+1;});return Object.keys(n).map(Number).sort(function(a,b){return ITEMS[b][2]-ITEMS[a][2];}).map(function(i){return {i:i,n:n[i]};});}
function itemRows(list,right){return grouped(list).map(function(g){var t=ITEMS[g.i];return faceRow(t[1],t[0]+(g.n>1?' ×'+g.n:''),right.sub(g.i),right.buttons(g));}).join('');}
function panelSell(){
  var t=TAVERNS[tavern],total=H.bag.reduce(function(a,i){return a+price(i,tavern);},0);
  openPanel('sell',xbtn('backtalk')+'<h2 class="h">Sell to '+t.keeper+'</h2><p>'+t.keeper+' pays 30% extra for '+(t.likes==='metal'?'metalwork':'gems')+'. You have <b>'+H.coins+'</b> gold.</p>'+
    (H.bag.length?itemRows(H.bag,{sub:function(i){return price(i,tavern)+' gold each'+(ITEMS[i][3]===t.likes?', bonus':'');},buttons:function(g){return btn('sell','Sell 1','go sm','data-v="'+g.i+'"');}})+
      '<div class="actions center">'+btn('sellall','Sell everything for '+total+' gold','go')+'</div>':'<p>Your pack is empty. Bring something up from below, or fetch it from your chest at home.</p>'));
}
function panelBag(){
  openPanel('bag',xbtn('resume')+'<h2 class="h">Pack '+H.bag.length+' of '+bagCap()+'</h2>'+
    (H.bag.length?itemRows(H.bag,{sub:function(i){return 'Worth about '+ITEMS[i][2]+' gold';},buttons:function(g){return L.type==='maze'?btn('drop','Drop','chip','data-v="'+g.i+'"'):'';}})
      :'<p>Nothing yet. Monsters and chests drop loot; walk over it to pick it up.</p>')+
    '<p class="note">Sell at either tavern, or store it in the chest at your home.</p>');
}
function panelStash(){
  var full=H.bag.length>=bagCap(),val=function(i){return ITEMS[i][2]+' gold each';};
  openPanel('stash',xbtn('resume')+'<h2 class="h">Storage chest</h2><h3>Your pack '+H.bag.length+' of '+bagCap()+'</h3>'+
    (H.bag.length?itemRows(H.bag,{sub:val,buttons:function(g){return btn('store','Store','go sm','data-v="'+g.i+'"');}})+'<div class="actions center">'+btn('storeall','Store everything')+'</div>':'<p>Empty.</p>')+
    '<h3>In the chest '+H.stash.length+'</h3>'+(H.stash.length?itemRows(H.stash,{sub:val,buttons:function(g){return btn('take','Take','go sm','data-v="'+g.i+'"'+(full?' disabled':''));}}):'<p>Nothing stored yet.</p>'));
}
function redraw(fn){var s=card.scrollTop;save();updateHud();fn();card.scrollTop=s;}
function moveItem(from,to,i){var k=from.indexOf(i);if(k<0)return false;from.splice(k,1);if(to)to.push(i);return true;}
function panelRelic(i){
  SFX.chest();openPanel('relic','<p class="kicker">A legend recovered</p><div class="animal">'+RELICS[i][0]+'</div><p class="big">'+RELICS[i][1]+'</p><p class="ver">It is recorded in your journal.</p><div class="actions center">'+btn('resume','Onward','go')+'</div>');
}
function panelNap(from){
  openPanel('nap','<div class="animal">💀</div><p class="big">You were knocked out</p><p class="mid2">'+esc(from||'Something')+' got the better of you. You keep your gold and loot, and wake at the start of this floor.</p><div class="actions center">'+btn('wake','Wake up','go')+'</div>');
}
function panelCleared(bonus){
  openPanel('cleared','<div class="animal">🏆</div><p class="big"></p><p class="mid2"></p><div class="actions center">'+btn('totown','Back to town','go')+btn('next','Go deeper','go')+'</div>');
}
function clearFloor(){
  L.done=true;SFX.level();var bonus=addCoins(30+H.floor*15);
  var finale=H.floor===FINAL&&!H.won;
  /* move the save on straight away, so closing the app here loses nothing */
  if(!finale)panelCleared(bonus);H.floor++;H.deep=Math.max(H.deep,H.floor);H.seed=1+Math.floor(Math.random()*2e9);H.run=null;H.place='town';
  if(finale){victory(bonus);save();return;}
  card.querySelector('.big').textContent='Floor '+(H.floor-1)+' cleared!';
  card.querySelector('.mid2').textContent='Bonus: '+bonus+' gold. Next: '+THEMES[(H.floor-1)%THEMES.length].n+'.';
  save();
}

/* the waystone in town: step straight to any floor already reached */
function panelWaystone(){
  var list='';for(var f=1;f<=H.deep;f++){var boss=bossFor(f);list+=btn('descend',(f===FINAL?'⭐ ':boss==='tyrant'?'🔥 ':boss?'👑 ':'')+f,'chip','data-v="'+f+'" aria-pressed="'+(f===H.floor)+'"');}
  var sky=H.won?'<div class="actions center">'+btn('sky','☁️ Up to the Sky Maze','go')+'</div>':'<p class="note">Slay the Tyrant Lord on floor '+FINAL+' to open the way up.</p>';
  openPanel('waystone',xbtn('resume')+'<h2 class="h">Waystone</h2>'+sky+'<p>Step down to any floor you have reached. 👑 marks a boss, 🔥 the Cinder Tyrant.</p>'+
    (H.run?'<p class="note">You are part way through floor '+H.floor+'. Choosing another floor starts that one over.</p>':'')+'<div class="chips">'+list+'</div>');
  var cur=card.querySelector('[aria-pressed=true]');if(cur)cur.scrollIntoView({block:'nearest'});
}
/* through the Tyrant's portal: the floor counts as cleared and you arrive home */
function leaveByPortal(){clearFloor();if(panelKind==='victory')return;closePanel();buildLevel('maze');save();updateHud();SFX.door();arrive();}

/* ---------- files ---------- */
function exportSave(b){
  save();var txt=JSON.stringify({labyrinth:1,saved:new Date().toISOString(),heroes:SAVE.heroes,opt:SAVE.opt},null,1),name='Labyrinth-save.json';
  var file=null;try{file=new File([txt],name,{type:'application/json'});}catch(e){}
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:'Labyrinth save'}).catch(function(e){if(e&&e.name!=='AbortError')download(txt,name,b);});return;}
  download(txt,name,b);
}
function download(txt,name,b){
  try{var u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);b.textContent='Saved';}
  catch(e){b.textContent='Not supported here';}
}
function importSave(b){
  var i=document.createElement('input');i.type='file';i.accept='.json,application/json,text/plain';i.id='filein';i.style.cssText='position:fixed;left:-9999px;opacity:0';
  var old=$('#filein');if(old)old.remove();document.body.appendChild(i);
  i.onchange=function(){var f=i.files&&i.files[0];if(!f)return;
    if(f.size>2e6){b.textContent='That file is too big';return;}
    var r=new FileReader();
    r.onload=function(){try{var o=JSON.parse(r.result);if(!o||o.labyrinth!==1||!Array.isArray(o.heroes))throw 0;
        pending=cleanSave(o).heroes;if(!pending.length)throw 0;panelImport();
      }catch(e){b.textContent='Not a Labyrinth save';}};
    r.onerror=function(){b.textContent='Could not read the file';};
    r.readAsText(f);};
  i.click();
}
function panelImport(){
  openPanel('import','<h2 class="h">Load these heroes?</h2>'+pending.map(function(h){
    var cur=SAVE.heroes.filter(function(x){return x.id===h.id;})[0];
    return '<div class="trow"><div class="face">'+byId(RACES,h.race).e+'</div><div class="grow"><b>'+esc(h.name)+'</b><span>'+heroLine(h)+', '+h.coins+' gold</span>'+(cur?'<span class="warn">Replaces the one here: '+heroLine(cur)+', '+cur.coins+' gold</span>':'')+'</div></div>';}).join('')+
    '<div class="actions">'+btn('title','Cancel','link')+btn('doimport','Load','go')+'</div>');
}

/* one tap silences the music; the next brings back the level you had */
function toggleMusic(){var o=SAVE.opt;if(o.music){o.mprev=o.music;o.music=0;}else o.music=o.mprev||2;audio();applyVolumes();save();showMute();}
function showMute(){var b=$('#bMute'),off=!SAVE.opt.music;b.textContent=off?'🔇':'🎵';b.setAttribute('aria-pressed',off);b.setAttribute('aria-label',off?'Unmute music':'Mute music');}

/* boxes shrink one at a time (tap the hero box or the map) or all at once (the arrows button) */
function showBoxes(){
  var o=SAVE.opt,c=document.body.classList,size=o.map==null?1:o.map;
  c.toggle('mini',!!o.mini);c.toggle('ministat',!!(o.mini||o.ministat));
  var m=$('#map');m.classList.toggle('small',o.mini?size!==2:size===0);m.classList.toggle('big',size===2);
  var b=$('#bMini');b.textContent=o.mini?'⤢':'⤡';b.setAttribute('aria-label',o.mini?'Expand all boxes':'Shrink all boxes');
}
function toggleAll(){var o=SAVE.opt;o.mini=!o.mini;if(!o.mini){o.ministat=false;if(o.map===0)o.map=1;}else if(o.map===2)o.map=1;save();showBoxes();}
function tapStat(){var o=SAVE.opt;if(o.mini){toggleAll();return;}o.ministat=!o.ministat;save();showBoxes();}
/* the map cycles: normal, large, small. While everything is shrunk it just opens and closes. */
function tapMap(){var o=SAVE.opt,size=o.map==null?1:o.map;o.map=o.mini?(size===2?1:2):[1,2,0][size];save();showBoxes();}

/* ---------- panel buttons ---------- */
var acts={
  play:function(b){var h=SAVE.heroes.filter(function(x){return x.id===b.dataset.id;})[0];if(h)startHero(h);},
  del:function(b){panelDelete(b.dataset.id);},
  delyes:function(b){SAVE.heroes=SAVE.heroes.filter(function(x){return x.id!==b.dataset.id;});if(SAVE.cur===b.dataset.id)SAVE.cur=null;H=null;L=null;save();panelTitle();},
  'new':function(){audio();draft={id:newId(),name:randomName(),race:'human',cls:'knight',color:COLORS[0],hat:''};panelCreate();},
  title:function(){H=null;L=null;panelTitle();},
  quit:function(){save();H=null;L=null;panelTitle();},
  rname:function(){draft.name=randomName();$('#nm').value=draft.name;},
  rand:function(){draft.name=randomName();draft.race=pick(RACES).id;draft.cls=pick(CLASSES).id;draft.color=pick(COLORS);panelCreate();},
  race:function(b){draft.race=b.dataset.v;panelCreate();},
  cls:function(b){draft.cls=b.dataset.v;panelCreate();},
  color:function(b){draft.color=+b.dataset.v;panelCreate();},
  create:function(){
    var h=cleanHero({id:draft.id,name:draft.name.trim()||randomName(),race:draft.race,cls:draft.cls,color:draft.color,potions:2,floor:1,seed:1+Math.floor(Math.random()*2e9)});
    if(SAVE.heroes.length>=200){toast('That is a lot of heroes! Delete one first.');return;}
    SAVE.heroes.push(h);startHero(h);
  },
  resume:function(){P.inv=Math.max(P.inv,1);closePanel();},
  menu:function(){panelMenu();},
  view:function(b){setView(b.dataset.v);panelMenu();},
  mute:function(b){toggleMusic();b.textContent=SAVE.opt.music?'🎵 Music on':'🔇 Music off';},
  music:function(b){SAVE.opt.music=+b.dataset.v;audio();applyVolumes();save();panelMenu();},
  sfx:function(){SAVE.opt.sfx=!SAVE.opt.sfx;audio();applyVolumes();save();SFX.coin();panelMenu();},
  book:function(){panelBook();},
  wardrobe:function(){panelWardrobe();},
  wear:function(b){H.hat=byId(HATS,b.dataset.v).id;scene.remove(P.model.g);P.model=heroModel(H);scene.add(P.model.g);save();panelKind==='shop'?panelShop():panelWardrobe();},
  buyhat:function(b){var h=byId(HATS,b.dataset.v);if(!h.id||H.coins<h.cost||H.hats.indexOf(h.id)>=0)return;H.coins-=h.cost;H.hats.push(h.id);SFX.coin();acts.wear(b);},
  buy:function(b){var k=b.dataset.v,c=shopCost(k);if(H.coins<c)return;H.coins-=c;if(k==='potion')H.potions++;else H[k]++;SFX.coin();save();var s=card.scrollTop;panelShop();card.scrollTop=s;},
  wake:function(){P.hp=maxHp();H.run={killed:L.killed,opened:L.opened,key:L.key,x:mid(1),z:mid(2),yaw:-Math.PI/2,hp:maxHp(),seen:packSeen(),drops:L.drops.map(function(d){return [d.i,d.x,d.z];})};buildLevel();closePanel();save();},
  next:function(){H.place='maze';P.hp=maxHp();buildLevel();closePanel();save();arrive();},
  descend:function(b){var f=Math.floor(+b.dataset.v);if(!(f>=1&&f<=H.deep))return;
    if(f!==H.floor){H.floor=f;H.seed=1+Math.floor(Math.random()*2e9);H.run=null;}
    closePanel();enter('maze');},
  sky:function(){if(H.won){closePanel();enter('sky','town');}},
  totown:function(){var from=L.type;closePanel();enter('town',from);},
  bag:function(){panelBag();},
  shop:function(){panelShop();},
  sellmenu:function(){panelSell();},
  backtalk:function(){panelTalk(tavern,'Anything else?');},
  say:function(b){panelTalk(tavern,pick(TAVERNS[tavern][b.dataset.v]));},
  below:function(){var next=H.floor;while(!bossFor(next))next++;var boss=MOBS[bossFor(next)].n;
    panelTalk(tavern,'You\'re on floor '+H.floor+', the '+THEMES[(H.floor-1)%THEMES.length].n+'. '+(next===H.floor?boss+' holds the key this time. Keep moving and watch for the wind-up.':'They say '+boss+' waits on floor '+next+'.'));},
  stew:function(){if(H.coins<8){panelTalk(tavern,'No coin, no stew.');return;}H.coins-=8;P.hp=maxHp();SFX.heal();save();updateHud();panelTalk(tavern,'Get that down you. You look better already.');},
  sell:function(b){var i=+b.dataset.v;if(moveItem(H.bag,null,i)){H.coins+=price(i,tavern);SFX.coin();redraw(panelSell);}},
  sellall:function(){H.bag.forEach(function(i){H.coins+=price(i,tavern);});H.bag=[];SFX.coin();redraw(panelSell);},
  store:function(b){if(H.stash.length<STASH_MAX&&moveItem(H.bag,H.stash,+b.dataset.v))redraw(panelStash);},
  storeall:function(){while(H.bag.length&&H.stash.length<STASH_MAX)H.stash.push(H.bag.pop());redraw(panelStash);},
  take:function(b){if(H.bag.length<bagCap()&&moveItem(H.stash,H.bag,+b.dataset.v))redraw(panelStash);},
  drop:function(b){var i=+b.dataset.v;if(L.type==='maze'&&moveItem(H.bag,null,i)){addDrop(i,P.x,P.z,true);redraw(panelBag);}},
  'export':function(b){exportSave(b);},
  'import':function(b){importSave(b);},
  doimport:function(){
    pending.forEach(function(h){var i=SAVE.heroes.findIndex(function(x){return x.id===h.id;});if(i>=0)SAVE.heroes[i]=h;else SAVE.heroes.push(h);});
    SAVE.heroes=SAVE.heroes.slice(0,200);var n=pending.length;pending=null;H=null;L=null;save();panelTitle();toast('Loaded '+n+(n>1?' heroes':' hero'));
  },
  update:function(b){
    b.textContent='Checking...';
    checkUpdate(function(r){b.textContent=r==='new'?'New version found':r==='same'?'You are up to date':r==='wait'?'Nearly ready, try in a few minutes':'Offline, try later';});
  },
  updatenow:function(){save();if(updV)location.replace(location.pathname+'?v='+encodeURIComponent(updV));else location.reload();}
};
card.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b||b.disabled)return;var f=acts[b.dataset.act];if(f){audio();f(b);}});
card.addEventListener('input',function(e){if(e.target.id==='nm'&&draft)draft.name=e.target.value;});

/* ---------- updates: compare with version.json on GitHub Pages ---------- */
/* GitHub can go on serving the old page for some minutes after a release, though version.json is already new.
   So fetch the new page first, make sure it really is the new one and keep it. Only then offer it. */
var updV='';
function checkUpdate(cb){
  function say(r){if(cb)cb(r);}
  if(location.protocol.indexOf('http')!==0){say('off');return;}
  fetch('version.json?'+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    var v=j&&String(j.v||'');
    if(!v||v<=VERSION){$('#upd').hidden=true;say('same');return;}
    if(v===updV){$('#upd').hidden=false;say('new');return;}
    return fetch('index.html?v='+encodeURIComponent(v),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
      if(t.indexOf("var VERSION='"+v+"'")<0){say('wait');return;}
      function ready(){updV=v;$('#upd').hidden=false;say('new');}
      if(!window.caches||!navigator.serviceWorker||!navigator.serviceWorker.controller){ready();return;}
      return caches.open('labyrinth-app').then(function(c){return c.put('index.html',new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));}).then(ready);
    });
  }).catch(function(){say('off');});
}
$('#upd').addEventListener('click',acts.updatenow);
