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

function heroLine(h){return 'Level '+h.level+' '+byId(RACES,h.race).n+' '+byId(CLASSES,h.cls).n+' · floor '+h.floor;}
function panelTitle(){
  stopPreview();
  var list=SAVE.heroes.slice().sort(function(a,b){return b.played-a.played;}).map(function(h){
    return '<div class="trow"><div class="face">'+byId(RACES,h.race).e+'<small>'+byId(CLASSES,h.cls).e+'</small></div><div class="grow"><b>'+esc(h.name)+'</b><span>'+heroLine(h)+'</span></div>'+
      btn('del','🗑','chip','data-id="'+h.id+'" aria-label="Delete '+esc(h.name)+'"')+btn('play','Play','go sm','data-id="'+h.id+'"')+'</div>';}).join('');
  openPanel('title','<h1>Whimsy Labyrinth</h1><p>Bonk silly monsters, find the key and fill your treasure book.</p>'+list+
    '<div class="actions center">'+btn('new',SAVE.heroes.length?'+ New hero':'Make your hero','go')+'</div>'+
    '<div class="actions center">'+(SAVE.heroes.length?btn('export','💾 Save to file'):'')+btn('import','📂 Load from file')+btn('update','🔄 Check for updates')+'</div>'+
    '<p class="ver">Version '+VERSION+'</p>');
}
var NAMES=['Pip','Bramble','Nettle','Fizz','Mossop','Juniper','Bobbin','Tansy','Wimble','Clover','Sprocket','Marmalade','Noodle','Thistle','Biscuit','Quill','Pickle','Hazel'];
var SUR=['Toes','Whisk','Button','Puddle','Bean','Sparks','Snoot','Fern','Muffin','Wobble'];
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function randomName(){return (pick(NAMES)+' '+pick(SUR)).slice(0,18);}
function panelCreate(){
  var R=byId(RACES,draft.race),C=byId(CLASSES,draft.cls);
  var keep=card.scrollTop,was=panelKind==='create';
  openPanel('create',xbtn('title')+'<h2 class="h">New hero</h2>'+
    '<div class="namerow"><input id="nm" maxlength="18" autocomplete="off" aria-label="Hero name" value="'+esc(draft.name)+'">'+btn('rname','🎲 Name')+btn('rand','Surprise me')+'</div>'+
    '<h3>Race</h3><div class="chips">'+RACES.map(function(r){return btn('race',r.e+' '+r.n,'chip','data-v="'+r.id+'" aria-pressed="'+(r.id===draft.race)+'"');}).join('')+'</div><p class="note">'+R.perk+'</p>'+
    '<h3>Class</h3><div class="chips">'+CLASSES.map(function(c){return btn('cls',c.e+' '+c.n,'chip','data-v="'+c.id+'" aria-pressed="'+(c.id===draft.cls)+'"');}).join('')+'</div><p class="note">'+C.d+'. Special: '+C.spe+' '+C.sp+', '+C.spd2.toLowerCase()+'.</p>'+
    '<h3>Colour</h3><div class="chips">'+COLORS.map(function(c,i){return btn('color','','sw','data-v="'+c+'" aria-label="Colour '+(i+1)+'" aria-pressed="'+(c===draft.color)+'" style="background:#'+('000000'+c.toString(16)).slice(-6)+'"');}).join('')+'</div>'+
    '<div class="actions center">'+btn('create','Start adventure','go')+'</div>');
  if(was)card.scrollTop=keep;
  showPreview();
}
function showPreview(){
  if(!preview){preview={scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(40,1,.1,50),m:null,a:0};
    preview.scene.background=new THREE.Color(0x2a1a4a);preview.scene.add(new THREE.HemisphereLight(0xffffff,0x554477,.95));var d=new THREE.DirectionalLight(0xfff0dd,.55);d.position.set(-3,5,-4);preview.scene.add(d);
    cyl(1,1.15,.3,0x8a74c8,0,-.16,0,preview.scene,18);glow(0xb08aff,5,0,1,1.5,preview.scene,.5);
    for(var i=0;i<40;i++)ball(.025,0xffe27a,(Math.random()-.5)*9,Math.random()*5-1,1+Math.random()*3,preview.scene,true);}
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

function startHero(h){
  H=h;SAVE.cur=h.id;audio();stopPreview();buildLevel();closePanel();updateHud();save();
  toast('Floor '+H.floor+': '+L.theme.n+'. '+(L.m.boss?'A big grump guards the key!':'Find the golden key, then the portal.'));
}
function panelMenu(){
  var o=SAVE.opt,C=byId(CLASSES,H.cls),R=byId(RACES,H.race);
  openPanel('menu',xbtn('resume')+'<h2 class="h">'+esc(H.name)+'</h2><p>'+heroLine(H)+'</p>'+
    '<div class="stat"><div><b>'+Math.round(power())+'</b><span>Power</span></div><div><b>'+maxHp()+'</b><span>Health</span></div><div><b>'+H.xp+'/'+xpNeed()+'</b><span>XP</span></div><div><b>'+H.kills+'</b><span>Bonked</span></div></div>'+
    '<p class="note">'+R.perk+'. '+C.spe+' '+C.sp+': '+C.spd2.toLowerCase()+'.</p>'+
    '<div class="row"><span>View</span><span class="chips">'+[['third','See my hero'],['first','Through my eyes']].map(function(v){return btn('view',v[1],'chip','data-v="'+v[0]+'" aria-pressed="'+(o.view===v[0])+'"');}).join('')+'</span></div>'+
    '<div class="row"><span>Music</span><span class="chips">'+['Off','Soft','Medium','Loud'].map(function(n,i){return btn('music',n,'chip','data-v="'+i+'" aria-pressed="'+(o.music===i)+'"');}).join('')+'</span></div>'+
    '<div class="row"><span>Sound effects</span>'+btn('sfx',o.sfx?'On':'Off','chip','aria-pressed="'+o.sfx+'"')+'</div>'+
    '<div class="actions center">'+btn('book','📖 Treasure book')+btn('wardrobe','🎩 Hats')+'</div>'+
    '<div class="actions center">'+btn('export','💾 Save to file')+btn('import','📂 Load from file')+btn('update','🔄 Check for updates')+'</div>'+
    '<p class="note">Left thumb walks, right thumb looks around. Keys: WASD move, arrows or drag turn, Space attack, E special, Q potion, V view.</p>'+
    '<div class="actions">'+btn('quit','Change hero','link')+btn('resume','Resume','go')+'</div><p class="ver">Version '+VERSION+'</p>');
}
function panelBook(){
  var n=Object.keys(H.relics).length;
  openPanel('book',xbtn('menu')+'<h2 class="h">Treasure book '+n+' of '+RELICS.length+'</h2><div class="grid">'+RELICS.map(function(r,i){
    return H.relics[i]?'<div class="acard"><div class="e">'+r[0]+'</div><div class="n">'+r[1]+(H.relics[i]>1?' ×'+H.relics[i]:'')+'</div></div>':'<div class="acard lock"><div class="e">?</div><div class="n">Not found</div></div>';}).join('')+'</div>');
}
function hatRows(shop){
  return HATS.filter(function(h){return shop||!h.id||H.hats.indexOf(h.id)>=0;}).map(function(h){
    var own=!h.id||H.hats.indexOf(h.id)>=0,on=H.hat===h.id;
    return '<div class="trow"><div class="face">'+h.e+'</div><div class="grow"><b>'+h.n+'</b></div>'+
      (on?'<span class="tagx">Wearing</span>':own?btn('wear','Wear','go sm','data-v="'+h.id+'"'):btn('buyhat',h.cost+' 🪙','go sm','data-v="'+h.id+'"'+(H.coins<h.cost?' disabled':'')))+'</div>';}).join('');
}
function panelWardrobe(){openPanel('wardrobe',xbtn('menu')+'<h2 class="h">Hats</h2><p>Buy more from the snail, or find them in chests.</p>'+hatRows(false));}
function shopCost(k){return k==='potion'?25:k==='wpn'?Math.round(80*Math.pow(1.6,H.wpn)):Math.round(100*Math.pow(1.8,H.arm));}
function panelShop(){
  function row(k,e,n,d,max){var c=shopCost(k);return '<div class="trow"><div class="face">'+e+'</div><div class="grow"><b>'+n+'</b><span>'+d+'</span></div>'+
    (max?'<span class="tagx">Maxed</span>':btn('buy',c+' 🪙','go sm','data-v="'+k+'"'+(H.coins<c?' disabled':'')))+'</div>';}
  openPanel('shop',xbtn('resume')+'<h2 class="h">🐌 Sheldon\'s Slow Shop</h2><p>"No rush. No really. None." You have <b>'+H.coins+'</b> coins.</p>'+
    row('potion','🧪','Fizzy potion','You have '+H.potions,H.potions>=99)+row('wpn','⚔️','Sharpen weapon','Level '+H.wpn+', +18% power each',H.wpn>=20)+row('arm','🧥','Padded undies','Level '+H.arm+', monsters hurt 7% less each',H.arm>=8)+'<h3>Hats</h3>'+hatRows(true));
}
function panelRelic(i){
  SFX.chest();openPanel('relic','<p class="kicker">New treasure!</p><div class="animal">'+RELICS[i][0]+'</div><p class="big">'+RELICS[i][1]+'</p><p class="ver">It goes in your treasure book.</p><div class="actions center">'+btn('resume','Shiny!','go')+'</div>');
}
function panelNap(from){
  openPanel('nap','<div class="animal">😴</div><p class="big">You need a little nap</p><p class="mid2">'+esc(from||'Something')+' tired you out. You keep all your treasure and wake up at the start of this floor.</p><div class="actions center">'+btn('wake','Wake up','go')+'</div>');
}
function panelCleared(bonus){
  openPanel('cleared','<div class="animal">🎉</div><p class="big">Floor '+H.floor+' cleared!</p><p class="mid2">Bonus: '+bonus+' coins. Next stop: '+THEMES[H.floor%THEMES.length].n+'.</p><div class="actions center">'+btn('next','Onwards!','go')+'</div>');
}
function clearFloor(){
  L.done=true;SFX.level();var bonus=addCoins(30+H.floor*15);
  /* move the save on straight away, so closing the app here loses nothing */
  panelCleared(bonus);H.floor++;H.seed=1+Math.floor(Math.random()*2e9);H.run=null;
  card.querySelector('.big').textContent='Floor '+(H.floor-1)+' cleared!';
  card.querySelector('.mid2').textContent='Bonus: '+bonus+' coins. Next stop: '+THEMES[(H.floor-1)%THEMES.length].n+'.';
  save();
}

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
    return '<div class="trow"><div class="face">'+byId(RACES,h.race).e+'</div><div class="grow"><b>'+esc(h.name)+'</b><span>'+heroLine(h)+', '+h.coins+' coins</span>'+(cur?'<span class="warn">Replaces the one here: '+heroLine(cur)+', '+cur.coins+' coins</span>':'')+'</div></div>';}).join('')+
    '<div class="actions">'+btn('title','Cancel','link')+btn('doimport','Load','go')+'</div>');
}

/* ---------- panel buttons ---------- */
var acts={
  play:function(b){var h=SAVE.heroes.filter(function(x){return x.id===b.dataset.id;})[0];if(h)startHero(h);},
  del:function(b){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Delete?';return;}SAVE.heroes=SAVE.heroes.filter(function(x){return x.id!==b.dataset.id;});H=null;L=null;save();panelTitle();},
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
    if(SAVE.heroes.length>=30){toast('That is a lot of heroes! Delete one first.');return;}
    SAVE.heroes.push(h);startHero(h);
  },
  resume:function(){P.inv=Math.max(P.inv,1);closePanel();},
  menu:function(){panelMenu();},
  view:function(b){setView(b.dataset.v);panelMenu();},
  music:function(b){SAVE.opt.music=+b.dataset.v;audio();applyVolumes();save();panelMenu();},
  sfx:function(){SAVE.opt.sfx=!SAVE.opt.sfx;audio();applyVolumes();save();SFX.coin();panelMenu();},
  book:function(){panelBook();},
  wardrobe:function(){panelWardrobe();},
  wear:function(b){H.hat=byId(HATS,b.dataset.v).id;scene.remove(P.model.g);P.model=heroModel(H);scene.add(P.model.g);save();panelKind==='shop'?panelShop():panelWardrobe();},
  buyhat:function(b){var h=byId(HATS,b.dataset.v);if(!h.id||H.coins<h.cost||H.hats.indexOf(h.id)>=0)return;H.coins-=h.cost;H.hats.push(h.id);SFX.coin();acts.wear(b);},
  buy:function(b){var k=b.dataset.v,c=shopCost(k);if(H.coins<c)return;H.coins-=c;if(k==='potion')H.potions++;else H[k]++;SFX.coin();save();var s=card.scrollTop;panelShop();card.scrollTop=s;},
  wake:function(){H.run={killed:L.killed,opened:L.opened,key:L.key,x:mid(1),z:mid(2),yaw:-Math.PI/2,hp:maxHp(),seen:packSeen()};P.hp=maxHp();buildLevel();closePanel();save();},
  next:function(){buildLevel();closePanel();save();toast('Floor '+H.floor+': '+L.theme.n+'. '+(L.m.boss?'A big grump guards the key!':'Find the golden key, then the portal.'));},
  'export':function(b){exportSave(b);},
  'import':function(b){importSave(b);},
  doimport:function(){
    pending.forEach(function(h){var i=SAVE.heroes.findIndex(function(x){return x.id===h.id;});if(i>=0)SAVE.heroes[i]=h;else SAVE.heroes.push(h);});
    SAVE.heroes=SAVE.heroes.slice(0,30);var n=pending.length;pending=null;H=null;L=null;save();panelTitle();toast('Loaded '+n+(n>1?' heroes':' hero'));
  },
  update:function(b){
    b.textContent='Checking...';
    checkUpdate(function(r){b.textContent=r==='new'?'New version found':r==='same'?'You are up to date':'Offline, try later';});
  },
  updatenow:function(){save();location.reload();}
};
card.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b||b.disabled)return;var f=acts[b.dataset.act];if(f){audio();f(b);}});
card.addEventListener('input',function(e){if(e.target.id==='nm'&&draft)draft.name=e.target.value;});

/* ---------- updates: compare with version.json on GitHub Pages ---------- */
function checkUpdate(cb){
  if(location.protocol.indexOf('http')!==0){if(cb)cb('off');return;}
  fetch('version.json?'+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    var fresh=j&&j.v&&j.v!==VERSION;if(fresh)$('#upd').hidden=false;if(cb)cb(fresh?'new':'same');
  }).catch(function(){if(cb)cb('off');});
}
$('#upd').addEventListener('click',acts.updatenow);
