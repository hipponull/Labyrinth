/* ---------- save ---------- */
function defSave(){return {labyrinth:1,opt:{music:2,sfx:true,view:'third'},cur:null,heroes:[]};}
function num(v,d,a,b){v=+v;return isFinite(v)?clamp(v,a,b):d;}
/* every hero passes through here, from storage or from a file, so bad data can't break the game */
function cleanHero(h){
  if(!h||typeof h!=='object')return null;
  var r=byId(RACES,h.race),c=byId(CLASSES,h.cls==='baker'?'cleric':h.cls);
  var o={id:String(h.id||'').replace(/[^a-z0-9]/gi,'').slice(0,20)||newId(),name:String(h.name||'Hero').slice(0,18),race:r.id,cls:c.id,
    color:COLORS.indexOf(h.color)>=0?h.color:COLORS[0],hat:byId(HATS,h.hat).id,hats:[],relics:{},
    level:Math.floor(num(h.level,1,1,99)),xp:Math.floor(num(h.xp,0,0,1e9)),coins:Math.floor(num(h.coins,0,0,1e9)),potions:Math.floor(num(h.potions,2,0,99)),
    wpn:Math.floor(num(h.wpn,0,0,20)),arm:Math.floor(num(h.arm,0,0,8)),floor:Math.floor(num(h.floor,1,1,999)),deep:Math.floor(Math.max(num(h.deep,1,1,999),num(h.floor,1,1,999))),seed:Math.floor(num(h.seed,1,1,2147483647)),
    kills:Math.floor(num(h.kills,0,0,1e9)),won:!!h.won,
    sky:h.sky&&typeof h.sky==='object'?{seed:Math.floor(num(h.sky.seed,1,1,2147483647)),got:(Array.isArray(h.sky.got)?h.sky.got:[]).filter(Number.isInteger).slice(0,9)}:null,played:num(h.played,0,0,4e12),run:null,
    place:['maze','town','tav0','tav1','home'].concat(h.won?['sky']:[]).indexOf(h.place)>=0?h.place:(h.run?'maze':'town'),bag:cleanItems(h.bag,40),stash:cleanItems(h.stash,STASH_MAX)};
  HATS.forEach(function(t){if(t.id&&Array.isArray(h.hats)&&h.hats.indexOf(t.id)>=0)o.hats.push(t.id);});
  RELICS.forEach(function(_,i){var n=h.relics&&+h.relics[i];if(n>0)o.relics[i]=Math.floor(n);});
  var u=h.run;
  if(u&&typeof u==='object')o.run={killed:Array.isArray(u.killed)?u.killed.filter(Number.isInteger).slice(0,99):[],opened:Array.isArray(u.opened)?u.opened.filter(Number.isInteger).slice(0,99):[],
    key:!!u.key,x:num(u.x,0,0,200),z:num(u.z,0,0,200),yaw:num(u.yaw,0,-1e4,1e4),hp:num(u.hp,1,1,1e5),
    drops:(Array.isArray(u.drops)?u.drops:[]).filter(function(d){return d&&ITEMS[d[0]]&&isFinite(d[1])&&isFinite(d[2]);}).slice(0,60),seen:typeof u.seen==='string'?u.seen.slice(0,1000):''};
  return o;
}
function cleanItems(a,max){return (Array.isArray(a)?a:[]).filter(function(i){return Number.isInteger(i)&&!!ITEMS[i];}).slice(0,max);}
function cleanSave(raw){
  var s=defSave();if(!raw||!Array.isArray(raw.heroes))return s;
  s.heroes=raw.heroes.map(cleanHero).filter(Boolean).slice(0,200);
  var o=raw.opt||{};s.opt.music=Math.floor(num(o.music,2,0,3));s.opt.sfx=o.sfx!==false;s.opt.mini=o.mini===true;s.opt.ministat=o.ministat===true;s.opt.map=Math.floor(num(o.map,1,0,2));s.opt.mprev=Math.floor(num(o.mprev,2,1,3));s.opt.view=o.view==='first'?'first':'third';
  s.cur=raw.cur||null;return s;
}
function newId(){return Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);}
var SAVE;try{SAVE=cleanSave(JSON.parse(localStorage.getItem(SKEY)));}catch(e){SAVE=defSave();}
var H=null; /* the hero being played */

function save(){
  if(H&&L&&!L.done){
    H.place=L.type;H.played=Date.now();
    if(L.type==='maze'){
      var nap=P.hp<=0; /* closed during a nap: wake at the start */
      H.run={killed:L.killed,opened:L.opened,key:L.key,x:nap?mid(1):+P.x.toFixed(2),z:nap?mid(2):+P.z.toFixed(2),yaw:+P.yaw.toFixed(2),hp:nap?maxHp():Math.max(1,Math.round(P.hp)),seen:packSeen(),
        drops:L.drops.map(function(d){return [d.i,+d.x.toFixed(1),+d.z.toFixed(1)];})};
    }
  }
  try{localStorage.setItem(SKEY,JSON.stringify(SAVE));}catch(e){toast('Could not save on this device. Use Save to file.');}
}
function packSeen(){var s='';for(var i=0;i<L.seen.length;i+=4)s+=((L.seen[i]|0)|(L.seen[i+1]|0)<<1|(L.seen[i+2]|0)<<2|(L.seen[i+3]|0)<<3).toString(16);return s;}

/* ---------- hero stats ---------- */
function maxHp(){var C=byId(CLASSES,H.cls),R=byId(RACES,H.race);return C.hp+(R.hp||0)+(H.level-1)*9;}
function power(){var C=byId(CLASSES,H.cls),R=byId(RACES,H.race);return C.dmg*(R.dmg||1)*(1+.11*(H.level-1))*(1+.18*H.wpn);}
function xpNeed(){return Math.round(30*Math.pow(H.level,1.45));}
function gainXp(n){
  H.xp+=Math.round(n*(byId(RACES,H.race).xp||1));
  while(H.level<99&&H.xp>=xpNeed()){H.xp-=xpNeed();H.level++;P.hp=maxHp();SFX.level();toast('Level '+H.level+'! You feel extra mighty.');burst(P.x,1.6,P.z,0xffe27a,30,6);}
}
function bagCap(){return BAG_BASE+(byId(RACES,H.race).bag||0);}
function addCoins(n){var v=Math.round(n*(byId(RACES,H.race).coin||1));H.coins+=v;return v;}

/* ---------- renderer ---------- */
var canvas=document.getElementById('view'),renderer;
renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.autoClear=false;
var scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,.1,200);
scene.background=new THREE.Color(0x140c2a);scene.fog=new THREE.Fog(0x140c2a,14,50);
var hemi=new THREE.HemisphereLight(0xc8c8d8,0x3a2c20,.9);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xfff2dd,.45);sun.position.set(5,12,3);scene.add(sun);
var lamp=new THREE.PointLight(0xffa860,.8,19);scene.add(lamp);
/* first person weapon is drawn in its own pass so it never pokes into walls */
var vmScene=new THREE.Scene(),vmCam=new THREE.PerspectiveCamera(55,1,.05,10),vm=null;
vmScene.add(new THREE.HemisphereLight(0xffffff,0x776688,1));
function resize(){var w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h,false);camera.aspect=vmCam.aspect=w/h;
  camera.fov=w<h?78:62;camera.updateProjectionMatrix();vmCam.updateProjectionMatrix();if(preview)framePreview();}
window.addEventListener('resize',resize);

/* ---------- maze ---------- */
function genMaze(floor,seed){
  var rnd=mulberry(seed+floor*7919),n=Math.min(12,5+Math.ceil(floor*.8)),W=n*2+1,g=[],x,y;
  for(y=0;y<W;y++){g.push([]);for(x=0;x<W;x++)g[y].push(1);}
  var vis={},st=[[0,0]];vis['0,0']=1;g[1][1]=0;
  while(st.length){
    var c=st[st.length-1],opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(d){var a=c[0]+d[0],b=c[1]+d[1];return a>=0&&b>=0&&a<n&&b<n&&!vis[a+','+b];});
    if(!opts.length){st.pop();continue;}
    var d=opts[Math.floor(rnd()*opts.length)],nx=c[0]+d[0],ny=c[1]+d[1];
    g[c[1]*2+1+d[1]][c[0]*2+1+d[0]]=0;g[ny*2+1][nx*2+1]=0;vis[nx+','+ny]=1;st.push([nx,ny]);
  }
  /* a few loops so you can dodge round monsters */
  for(y=1;y<W-1;y++)for(x=1;x<W-1;x++)if(g[y][x]&&((x+y)&1)&&rnd()<.09)g[y][x]=0;
  function room(cx,cy){for(var j=0;j<3;j++)for(var i=0;i<3;i++)g[cy*2+1+j][cx*2+1+i]=0;}
  room(0,0);
  for(var r=0;r<2+Math.floor(floor/3);r++)room(1+Math.floor(rnd()*(n-2)),1+Math.floor(rnd()*(n-2)));
  var dist=flood(g,1,1),cells=[],dead=[];
  for(y=1;y<W;y+=2)for(x=1;x<W;x+=2){
    cells.push([x,y,dist[y][x]]);
    if(g[y-1][x]+g[y+1][x]+g[y][x-1]+g[y][x+1]===3&&dist[y][x]>3)dead.push([x,y,dist[y][x]]);
  }
  cells.sort(function(a,b){return b[2]-a[2];});dead.sort(function(a,b){return b[2]-a[2];});
  var used={'1,1':1};
  function take(list){for(var i=0;i<list.length;i++){var k=list[i][0]+','+list[i][1];if(!used[k]){used[k]=1;return list[i];}}return null;}
  var exit=take(cells),boss=!!bossFor(floor),key=boss?null:(take(dead)||take(cells));
  var mix=cells.filter(function(c2){return c2[2]>5;});
  for(var i=mix.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=mix[i];mix[i]=mix[j];mix[j]=t;}
  var chests=[],mobs=[],want=3+Math.min(4,Math.floor(floor/2)),ch;
  while(chests.length<want&&(ch=take(dead)||take(mix))){var trap=floor>1&&rnd()<.18;if(trap)mobs.push({t:'mimic',x:ch[0],y:ch[1]});else chests.push({x:ch[0],y:ch[1]});}
  if(boss){var bc=take(cells);mobs.unshift({t:bossFor(floor),x:bc[0],y:bc[1]});}
  var kinds=['orc','brute','wolf','goblin','skeleton','sorcerer'].slice(0,Math.min(6,2+floor));
  var count=Math.min(20,4+Math.round(floor*1.3)),m;
  for(var q=0;q<count&&(m=take(mix));q++)mobs.push({t:kinds[Math.floor(rnd()*kinds.length)],x:m[0],y:m[1]});
  return {g:g,W:W,exit:exit,keyCell:key,boss:boss,chests:chests,mobs:mobs,rnd:rnd};
}
function flood(g,sx,sy){
  var W=g.length,d=[],q=[[sx,sy]],h=0;for(var y=0;y<W;y++){d.push(new Array(W).fill(9999));}
  d[sy][sx]=0;
  while(h<q.length){var c=q[h++];[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(s){var x=c[0]+s[0],y=c[1]+s[1];if(g[y]&&g[y][x]===0&&d[y][x]>d[c[1]][c[0]]+1){d[y][x]=d[c[1]][c[0]]+1;q.push([x,y]);}});}
  return d;
}
function tileOf(v){return Math.floor(v/T);}
function mid(t){return (t+.5)*T;}
function isWall(x,z){var r=L.g[tileOf(z)];return !r||r[tileOf(x)]!==0;}
function blocked(x,z,r){
  for(var i=0;i<L.blocks.length;i++){var b=L.blocks[i];if(Math.hypot(x-b.x,z-b.z)<b.r+r*.6)return true;}
  if(L.type==='sky')return false; /* nothing stops you walking off */
  return isWall(x-r,z-r)||isWall(x+r,z-r)||isWall(x-r,z+r)||isWall(x+r,z+r);}
function moveBy(o,dx,dz,r){
  var n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.4));
  for(var i=0;i<n;i++){if(!blocked(o.x+dx/n,o.z,r))o.x+=dx/n;if(!blocked(o.x,o.z+dz/n,r))o.z+=dz/n;}
}
function sees(ax,az,bx,bz){var d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.8);for(var i=1;i<n;i++)if(isWall(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true;}

/* ---------- level ---------- */
var L=null,world=null;
var P={x:0,z:0,yaw:0,face:0,hp:1,cool:0,spcd:0,inv:0,swing:0,walk:0,spin:0,aim:null,aimT:0,model:null};
var ents=[],shots=[],parts=[],coinsFx=[];

function floorTexture(th,W){
  var c=document.createElement('canvas'),s=256;c.width=c.height=s;var x=c.getContext('2d'),r=mulberry(5);
  function hex(n){return '#'+('000000'+n.toString(16)).slice(-6);}
  x.fillStyle='#14110e';x.fillRect(0,0,s,s);
  for(var j=0;j<3;j++)for(var i=0;i<3;i++){var w=s/3,px=i*w+2+r()*3,py=j*w+2+r()*3;x.fillStyle=hex((i+j)%2?th.floor:th.floor2);x.fillRect(px,py,w-4-r()*3,w-4-r()*3);
    x.fillStyle='rgba(255,255,255,.08)';x.fillRect(px,py,w-7,2);}
  grime(x,r,1100);for(var k=0;k<8;k++)crack(x,r);
  var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(W,W);t.anisotropy=4;return t;
}
function decorate(th,m){
  var r=mulberry(99+H.floor),cols=[0x6a3440,0x7a6a34,0x8a8478,0x405a70,0x6a4228],glows=0;
  for(var y=0;y<m.W;y++)for(var x=0;x<m.W;x++){
    if(!m.g[y][x])continue;
    var faces=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(d){return m.g[y+d[1]]&&m.g[y+d[1]][x+d[0]]===0;});
    if(!faces.length||r()>.3)continue;
    var f=faces[Math.floor(r()*faces.length)],o=(r()-.5)*2.6;
    var px=mid(x)+f[0]*(T/2+.06)+(f[0]?0:o),pz=mid(y)+f[1]*(T/2+.06)+(f[1]?0:o),g=grp(px,0,pz,world);
    g.rotation.y=Math.atan2(f[0],f[1]);L.deco[y*m.W+x]=g;
    if(r()<.3){ /* lantern */
      box(.12,.5,.12,0x5a3a22,0,1.9,.04,g);ball(.16,th.glow,0,2.25,.1,g,true);
      if(glows++<60)glow(th.glow,1.9,0,2.25,.22,g,.7);
    }else if(th.deco==='flower'){var c=cols[Math.floor(r()*5)],h=.6+r()*1.6;for(var i=0;i<5;i++){var a=i/5*6.283;ball(.1,c,Math.cos(a)*.14,h+Math.sin(a)*.14,.02,g);}ball(.08,0xffd23f,0,h,.08,g);}
    else if(th.deco==='crystal'){var cc=r()<.5?0x7ae8ff:0xd88aff;for(var k=0;k<3;k++){var s=cone(.15,.5+r()*.7,cc,(k-1)*.28,.3+r()*.25,.18,g,5,true);s.rotation.z=(k-1)*-.4;}if(glows++<60)glow(cc,2,0,.6,.3,g,.45);}
    else if(th.deco==='bones'){for(var n2=0;n2<3;n2++){var sk=(n2-1)*.6;ball(.2,0xe8e2d0,sk,.22+(n2===1?.25:0),.25,g);box(.06,.06,.04,0x101010,sk-.07,.25+(n2===1?.25:0),.44,g);box(.06,.06,.04,0x101010,sk+.07,.25+(n2===1?.25:0),.44,g);}var bn=box(1.4,.09,.09,0xd8d2c0,0,.08,.4,g);bn.rotation.y=.4;}
    else if(th.deco==='shroom'){for(var j=0;j<3;j++){var hh=.2+r()*.5,sx=(j-1)*.38;cyl(.07,.1,hh,0xf2e4c8,sx,hh/2,.28,g,6);var cap=ball(.2+r()*.1,j===1?0xe0504a:0x8affb0,sx,hh,.28,g,j!==1);cap.scale.y=.55;}if(glows++<60)glow(0x8affb0,1.6,0,.5,.4,g,.35);}
    else if(th.deco==='books'){for(var sh=0;sh<3;sh++){box(2.4,.08,.34,0x3a2418,0,.5+sh*.8,.12,g);for(var b=0;b<9;b++){var bh=.35+r()*.28;box(.18,bh,.24,[0xc84a4a,0x4a7ac8,0x4aa86a,0xd8a83a,0x8a5ab8][Math.floor(r()*5)],-1+b*.24,.54+sh*.8+bh/2,.12,g);}}}
    else{box(.5,1.5+r(),.08,0xff7a2a,0,1,.0,g,true);box(.2,1,.1,0xffd23f,0,.7,.01,g,true);if(glows++<60)glow(0xff7a2a,2.4,0,.8,.3,g,.4);}
  }
}
function clearWorld(){
  if(world){scene.remove(world);world.traverse(function(o){
    if(o.isInstancedMesh){o.material.dispose();o.dispose&&o.dispose();}
    else if(o.userData.tex){o.material.map.dispose();o.material.dispose();}
    else if(o.userData.own){o.geometry.dispose();o.material.map&&o.material.map.dispose();o.material.dispose();}});}
  world=new THREE.Group();scene.add(world);ents=[];shots=[];parts=[];coinsFx=[];
}
/* builds wherever the hero is: a maze floor, the town or a building. from = the place just left */
function buildLevel(from){
  var p=H.place;
  if(p==='town')buildTown(from);else if(p==='home')buildHome();else if(p==='tav0'||p==='tav1')buildTavern(p);else if(p==='sky')buildSky();else buildMaze();
  setupHero();
  if(p!=='maze'){if(!P.hp||P.hp<=0)P.hp=maxHp();P.hp=Math.min(P.hp,maxHp());}
  P.face=P.yaw;P.cool=0;P.spcd=0;P.inv=2;P.spin=0;P.swing=0;P.aim=null;P.faceT=0;
  document.body.classList.toggle('peace',p!=='maze');document.body.classList.toggle('indoors',p==='tav0'||p==='tav1'||p==='home');
}
function setupHero(){
  if(P.model)scene.remove(P.model.g);
  P.model=heroModel(H);scene.add(P.model.g);
  if(vm)vmScene.remove(vm);
  vm=new THREE.Group();var w=weapon(H.cls,H.color);vm.add(w);vm.userData.w=w;vmScene.add(vm);
}
function addDrop(item,x,z,held){
  var g=lootModel(ITEMS[item][4]);g.position.set(x,0,z);world.add(g);L.drops.push({i:item,x:x,z:z,g:g,held:!!held});
}
/* put loot near a spot, kept off the walls */
function scatter(item,x,z){
  for(var k=0;k<8;k++){var nx=x+(Math.random()-.5)*2.6,nz=z+(Math.random()-.5)*2.6;if(!blocked(nx,nz,.4)){addDrop(item,nx,nz);return;}}
  addDrop(item,x,z);
}
function buildMaze(){
  clearWorld();
  var ti=(H.floor-1)%THEMES.length,th=THEMES[ti],m=genMaze(H.floor,H.seed),run=H.run;
  mood.th=th;mood.fight=false;
  scene.background.setHex(th.sky);scene.fog.color.setHex(th.fog);scene.fog.far=th.far;scene.fog.near=12;
  hemi.intensity=th.light;sun.intensity=th.light*.45;lamp.intensity=1.05;
  L={type:'maze',blocks:[],triggers:[],spots:[],drops:[],armed:false,g:m.g,W:m.W,theme:th,m:m,killed:run?run.killed.slice():[],opened:run?run.opened.slice():[],key:run?run.key:false,done:false,
     seen:new Array(m.W*m.W).fill(0),chests:[],field:null,fieldT:0,boss:null};
  if(run&&run.seen){for(var i=0;i<run.seen.length;i++){var v=parseInt(run.seen[i],16)||0;for(var b=0;b<4;b++)if(i*4+b<L.seen.length)L.seen[i*4+b]=(v>>b)&1;}}
  /* floor */
  var fg=new THREE.PlaneGeometry(m.W*T,m.W*T),fm=new THREE.MeshPhongMaterial({map:floorTexture(th,m.W),color:0xffffff,shininess:6,specular:0x151515}),fl=new THREE.Mesh(fg,fm);
  fl.rotation.x=-Math.PI/2;fl.position.set(m.W*T/2,0,m.W*T/2);fl.userData.own=1;world.add(fl);
  /* walls */
  var walls=[];for(var y=0;y<m.W;y++)for(var x=0;x<m.W;x++)if(m.g[y][x])walls.push([x,y]);
  var body=new THREE.InstancedMesh(geo('wall',function(){return new THREE.BoxGeometry(T,WH,T);}),new THREE.MeshPhongMaterial({color:0xffffff,map:stoneTex(),shininess:4,specular:0x111111}),walls.length);
  var cap=new THREE.InstancedMesh(geo('cap2',function(){return new THREE.BoxGeometry(T,.28,T);}),new THREE.MeshLambertMaterial({color:0xffffff}),walls.length);
  var mx=new THREE.Matrix4(),col=new THREE.Color(),r=mulberry(3);
  walls.forEach(function(w,i){
    mx.makeTranslation(mid(w[0]),WH/2,mid(w[1]));body.setMatrixAt(i,mx);col.setHex(r()<.5?th.wall:th.wall2);body.setColorAt(i,col);
    mx.makeTranslation(mid(w[0]),WH+.14,mid(w[1]));cap.setMatrixAt(i,mx);col.setHex(th.top).multiplyScalar(.66+r()*.12);cap.setColorAt(i,col);
  });
  body.frustumCulled=cap.frustumCulled=false;world.add(body);world.add(cap);
  /* see-through twins of the walls, empty until a wall gets between the camera and the hero */
  var ghost=new THREE.InstancedMesh(body.geometry,new THREE.MeshPhongMaterial({color:0xffffff,map:stoneTex(),shininess:4,specular:0x111111,transparent:true,opacity:.28,depthWrite:false}),walls.length);
  var ghostCap=new THREE.InstancedMesh(cap.geometry,new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.32,depthWrite:false}),walls.length);
  var none=new THREE.Matrix4().makeScale(0,0,0);
  L.walls=walls.map(function(w,i){
    ghost.setMatrixAt(i,none);ghostCap.setMatrixAt(i,none);
    body.getColorAt(i,col);ghost.setColorAt(i,col);cap.getColorAt(i,col);ghostCap.setColorAt(i,col);
    return {x:mid(w[0]),z:mid(w[1]),k:w[1]*m.W+w[0],see:false};});
  ghost.frustumCulled=ghostCap.frustumCulled=false;world.add(ghost);world.add(ghostCap);
  L.wallSets=[[body,ghost,WH/2],[cap,ghostCap,WH+.14]];L.deco={};
  decorate(th,m);
  /* portal */
  var ex=mid(m.exit[0]),ez=mid(m.exit[1]),pg=grp(ex,0,ez,world);
  var r1=ring(1.25,.18,0xf2c53d,0,1.6,0,pg,true),r2=ring(.85,.09,0xffffff,0,1.6,0,pg,true),pl=glow(0x7a7a8a,3.8,0,1.6,0,pg,.9);
  cyl(1.5,1.7,.25,0x8a8a9a,0,.12,0,pg,12);
  L.portal={x:ex,z:ez,g:pg,r1:r1,r2:r2,gl:pl};
  /* key */
  if(m.keyCell&&!L.key){
    var kg=grp(mid(m.keyCell[0]),1.3,mid(m.keyCell[1]),world);ring(.28,.09,0xffd23f,0,.3,0,kg,true);box(.13,.75,.13,0xffd23f,0,-.3,0,kg,true);box(.3,.12,.12,0xffd23f,.17,-.6,0,kg,true);box(.22,.12,.12,0xffd23f,.13,-.38,0,kg,true);glow(0xffd23f,2.6,0,0,0,kg);
    L.keyObj={x:kg.position.x,z:kg.position.z,g:kg};
  }else L.keyObj=null;
  m.chests.forEach(function(c,i){
    var g=chestModel();g.position.set(mid(c.x),0,mid(c.y));
    var open=[[0,1],[1,0],[0,-1],[-1,0]].filter(function(d){return !m.g[c.y+d[1]][c.x+d[0]];})[0]||[0,1];
    g.rotation.y=Math.atan2(-open[0],-open[1]);world.add(g);
    var ch={i:i,x:mid(c.x),z:mid(c.y),g:g,open:L.opened.indexOf(i)>=0};if(ch.open)g.userData.lid.rotation.x=1.9;else ch.gl=glow(0xffe27a,1.6,0,1.1,0,g,.55);
    L.chests.push(ch);
  });
  m.mobs.forEach(function(s,i){
    if(L.killed.indexOf(i)>=0)return;
    var d=MOBS[s.t];if(s.t==='tyrant'&&H.floor===FINAL)d=Object.assign({},d,{n:'The Tyrant Lord',hp:Math.round(d.hp*1.25),coin:d.coin*2});
    var md=mobModel(s.t),scale=1+.17*(H.floor-1);
    md.g.position.set(mid(s.x),0,mid(s.y));world.add(md.g);
    var bar=glowBar();bar.position.y=md.h+.35;md.g.add(bar);
    var e={i:i,t:s.t,d:d,md:md,x:mid(s.x),z:mid(s.y),hx:mid(s.x),hz:mid(s.y),hp:d.hp*scale,max:d.hp*scale,px:mid(s.x),pz:mid(s.y),bar:bar,cool:1,wind:0,stun:0,hit:0,aggro:false,yaw:Math.random()*6.28,ph:Math.random()*6,r:d.boss?1.1:.7};
    ents.push(e);if(d.boss)L.boss=e;
  });
  /* stairs back up to town */
  var sx=mid(1),sz=mid(1);
  for(var st=0;st<4;st++)box(2.4,.3,.55,0x8a8478,sx,.15+st*.3,sz+.7-st*.55,world);
  glow(0xffe8b0,3.4,sx,2,sz-.8,world,.6);label('Up to town',sx,3.2,sz-.6).scale.set(3.6,.7,1);
  L.triggers.push({x:sx,z:sz+.4,r:1.5,go:function(){enter('town','maze');}});L.stairs={x:sx,z:sz};
  /* a tenth floor already won keeps its way home open, in the demon's old lair */
  if(H.floor%10===0&&L.killed.indexOf(0)>=0)townPortal(mid(m.mobs[0].x),mid(m.mobs[0].y));
  if(run){P.x=run.x;P.z=run.z;P.yaw=run.yaw;P.hp=Math.min(run.hp,maxHp());(run.drops||[]).forEach(function(d){addDrop(d[0],d[1],d[2]);});}
  if(!run||blocked(P.x,P.z,.5)){P.x=mid(1);P.z=mid(2);P.yaw=-Math.PI/2;P.hp=run?P.hp:maxHp();}
}
/* walls between the camera and the hero turn partly see-through: each swaps to its ghost twin.
   f is the camera's forward direction, or null in first person (all solid). */
var cutM=new THREE.Matrix4(),cutNone=new THREE.Matrix4().makeScale(0,0,0);
function cutWalls(f){
  var changed=false;
  L.walls.forEach(function(w,i){
    var dx=w.x-P.x,dz=w.z-P.z,along=f?dx*f.x+dz*f.z:0,side=f?Math.abs(dx*f.z-dz*f.x):0;
    var see=along<-1&&along>-16&&side<10;
    if(w.see===see)return;
    w.see=see;changed=true;
    L.wallSets.forEach(function(set){cutM.makeTranslation(w.x,set[2],w.z);set[0].setMatrixAt(i,see?cutNone:cutM);set[1].setMatrixAt(i,see?cutM:cutNone);});
    if(L.deco[w.k])L.deco[w.k].visible=!see;
  });
  if(changed)L.wallSets.forEach(function(set){set[0].instanceMatrix.needsUpdate=set[1].instanceMatrix.needsUpdate=true;});
}
/* a button rather than a doorway, so gathering the hoard can't trigger it by accident */
function townPortal(x,z){
  var g=grp(x,0,z,world);ring(1.2,.14,0x6ab0ff,0,1.6,0,g,true);ring(.8,.07,0xffe0a0,0,1.6,0,g,true);glow(0x4a90ff,4,0,1.6,0,g,.8);
  label('Portal to Hollowford',x,3.6,z).scale.set(4.6,.86,1);
  L.spots.push({x:x,z:z,r:2.6,label:'🌀 Return to Hollowford',fn:leaveByPortal});
}
function glowBar(){
  var g=new THREE.Group(),bg=new THREE.Sprite(new THREE.SpriteMaterial({color:0x201828,depthTest:false,fog:false})),fg=new THREE.Sprite(new THREE.SpriteMaterial({color:0xff5d73,depthTest:false,fog:false}));
  bg.scale.set(1.3,.17,1);fg.scale.set(1.22,.11,1);bg.renderOrder=5;fg.renderOrder=6;g.add(bg);g.add(fg);g.userData.fg=fg;g.visible=false;return g;
}

/* ---------- effects ---------- */
function burst(x,y,z,color,n,speed){
  for(var i=0;i<n&&parts.length<220;i++){
    var m=new THREE.Mesh(geo('bit',function(){return new THREE.BoxGeometry(.13,.13,.13);}),mat(color<0?[0x8a1c14,0xd88a20,0x5a120c,0xf0b040,0x6a5a4a][i%5]:color,true));
    m.position.set(x,y,z);world.add(m);
    parts.push({m:m,vx:(Math.random()-.5)*speed,vy:Math.random()*speed*.8+1,vz:(Math.random()-.5)*speed,t:.7+Math.random()*.5});
  }
}
function coinShower(x,z,n){
  for(var i=0;i<n;i++){
    var m=cyl(.2,.2,.06,0xffd23f,x,1,z,world,10,true);m.rotation.x=Math.PI/2;
    coinsFx.push({m:m,vx:(Math.random()-.5)*5,vy:4+Math.random()*3,vz:(Math.random()-.5)*5,t:0});
  }
}

/* ---------- combat ---------- */
function nearest(range){
  var best=null,bd=range;
  ents.forEach(function(e){var d=Math.hypot(e.x-P.x,e.z-P.z)-e.r*.6;if(d<bd&&sees(P.x,P.z,e.x,e.z)){bd=d;best=e;}});
  return best;
}
function yawTo(x,z){return Math.atan2(-(x-P.x),-(z-P.z));}
function angDiff(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
function hurtMob(e,dmg,push){
  if(e.hp<=0)return;
  dmg=Math.round(dmg*(.85+Math.random()*.3));e.hp-=dmg;e.hit=.18;e.aggro=true;if(e.stun>0&&e.sleeping){e.stun=0;e.sleeping=false;}
  floatText(e.x,e.md.h+.2,e.z,dmg,'#fff');burst(e.x,1,e.z,e.d.col,5,4);SFX.bonk();
  if(push&&!e.d.boss){var d=Math.hypot(e.x-P.x,e.z-P.z)||1;moveBy(e,(e.x-P.x)/d*push,(e.z-P.z)/d*push,.5);}
  e.bar.visible=true;var k=Math.max(0,e.hp/e.max);e.bar.userData.fg.scale.x=1.22*k;
  if(e.hp<=0)defeat(e);
}
function defeat(e){
  L.killed.push(e.i);H.kills++;world.remove(e.md.g);ents.splice(ents.indexOf(e),1);
  SFX.poof();if(e.t==='minotaur'||e.t==='tyrant')SFX.roar();burst(e.x,1.2,e.z,-1,e.d.boss?70:26,e.d.boss?9:6);
  var got=addCoins(e.d.coin*(1+.25*(H.floor-1))*(.8+Math.random()*.4));
  coinShower(e.x,e.z,e.d.boss?14:4);floatText(e.x,1.4,e.z,'+'+got+' gold','#ffe27a');SFX.coin();
  if(e.t==='tyrant'){for(var q=0;q<3;q++)scatter(rollItem(2),e.x,e.z);townPortal(e.x,e.z);}
  if(e.d.boss){scatter(rollItem(2),e.x,e.z);scatter(rollItem(2),e.x,e.z);scatter(rollItem(1),e.x,e.z);}
  else if(Math.random()<.5)scatter(rollItem(rarityFor(H.floor)),e.x,e.z);
  if(Math.random()<.09){H.potions=Math.min(99,H.potions+1);toast('It dropped a healing potion.');}
  if(e.d.boss){L.key=true;L.boss=null;toast(e.d.n+' falls and drops the key!');giveRelic(e.t==='minotaur'?23:-1);
    if(e.t==='tyrant')toast('The Cinder Tyrant falls! A portal home opens where it stood.');}
  else if(e.t==='mimic'&&Math.random()<.6)giveRelic(-1);
  gainXp(e.d.xp*(1+.15*(H.floor-1)));save();
}
function attack(){
  if(P.cool>0||!L)return;
  var C=byId(CLASSES,H.cls),tg=nearest(C.range+1.2);
  var dir=tg?yawTo(tg.x,tg.z):(SAVE.opt.view==='first'?P.yaw:P.face);
  P.face=dir;P.cool=C.cool*(byId(RACES,H.race).haste||1);P.swing=1;P.faceT=.4;
  if(tg&&SAVE.opt.view==='first'){P.aim=dir;P.aimT=.25;}
  if(C.kind==='melee'){
    SFX.swing();
    ents.slice().forEach(function(e){var d=Math.hypot(e.x-P.x,e.z-P.z)-e.r*.6;if(d<C.range&&Math.abs(angDiff(yawTo(e.x,e.z),dir))<1.15&&sees(P.x,P.z,e.x,e.z))hurtMob(e,power(),.6);});
  }else{SFX.zap();shoot(dir,C,power());}
}
function shoot(dir,C,dmg){
  var g=new THREE.Group();
  if(H.cls==='ranger'){var a=box(.07,.07,.9,0xe8c890,0,0,0,g);cone(.1,.22,0xdfe6f0,0,0,-.5,g,4).rotation.x=-Math.PI/2;box(.22,.02,.18,0xd9485f,0,0,.4,g);}
  else if(H.cls==='bard'){ball(.17,C.shot,0,0,0,g,true).scale.y=.75;box(.05,.5,.05,C.shot,.14,.25,0,g,true);box(.2,.09,.05,C.shot,.23,.47,0,g,true);glow(C.shot,1.1,0,0,0,g,.6);}
  else{ball(.2,0xffffff,0,0,0,g,true);glow(C.shot,1.4,0,0,0,g);}
  g.position.set(P.x,1.35,P.z);g.rotation.y=dir;world.add(g);
  shots.push({g:g,x:P.x,z:P.z,vx:-Math.sin(dir)*24,vz:-Math.cos(dir)*24,life:C.range/24+.1,dmg:dmg,mine:true});
}
function around(r,fn){ents.slice().forEach(function(e){if(Math.hypot(e.x-P.x,e.z-P.z)-e.r*.6<r&&sees(P.x,P.z,e.x,e.z))fn(e);});}
function ringBurst(r,color){for(var i=0;i<26;i++){var a=i/26*6.283,x=P.x+Math.cos(a)*r*.7,z=P.z+Math.sin(a)*r*.7;if(!isWall(x,z))burst(x,.8,z,color,2,2);}}
function special(){
  if(P.spcd>0||!L)return;
  var C=byId(CLASSES,H.cls),R=byId(RACES,H.race),dmg=power(),tg=nearest(14),dir=tg?yawTo(tg.x,tg.z):(SAVE.opt.view==='first'?P.yaw:P.face);
  P.spcd=C.spcd*(R.cd||1);P.spcdMax=P.spcd;P.face=dir;P.faceT=.4;SFX.special();
  if(H.cls==='knight'){P.spin=.55;ringBurst(4.5,0xdfe6f0);around(4.6,function(e){hurtMob(e,dmg*1.8,1.6);});}
  else if(H.cls==='wizard'){ringBurst(7,0xb89aff);around(7.5,function(e){e.stun=e.d.boss?1.5:3.5;e.wind=0;hurtMob(e,dmg*1.2);});}
  else if(H.cls==='ranger'){for(var i=-3;i<=3;i++)shoot(dir+i*.13,C,dmg);}
  else if(H.cls==='rogue'){var hit=[];P.inv=Math.max(P.inv,.8);for(var s=0;s<12;s++){moveBy(P,-Math.sin(dir)*.75,-Math.cos(dir)*.75,.55);burst(P.x,.9,P.z,0x8a7ab8,2,1.5);around(2,function(e){if(hit.indexOf(e)<0){hit.push(e);hurtMob(e,dmg*2.4);}});}}
  else if(H.cls==='bard'){ringBurst(8,0xff7ac0);around(9,function(e){hurtMob(e,dmg*.5);e.stun=e.d.boss?2.5:6;e.sleeping=true;e.wind=0;});toast('The monsters doze off.');}
  else{var h=Math.round(maxHp()*.35);P.hp=Math.min(maxHp(),P.hp+h);floatText(P.x,2.4,P.z,'+'+h,'#7dffb0');SFX.heal();ringBurst(5,0xffe0a0);around(5.5,function(e){hurtMob(e,dmg*1.4,1);});}
}
function drink(){
  if(!L)return;
  if(H.potions<1){toast('No potions left. The taverns sell them.');return;}
  if(P.hp>=maxHp()){toast('You are already at full health.');return;}
  H.potions--;P.hp=Math.min(maxHp(),P.hp+maxHp()*.6);SFX.heal();burst(P.x,1.4,P.z,0x7dffb0,16,4);
}
function hurtHero(d,from){
  if(P.inv>0||L.done)return;
  d=Math.max(1,Math.round(d*(byId(CLASSES,H.cls).kind==='melee'?.6:.8)*(1+.07*(H.floor-1))*(1-.07*H.arm)));
  P.hp-=d;P.inv=.7;SFX.hurt();floatText(P.x,2.3,P.z,'-'+d,'#ff8a9a');document.body.classList.remove('ouch');void document.body.offsetWidth;document.body.classList.add('ouch');
  if(P.hp<=0){P.hp=0;panelNap(from);}
}

/* ---------- treasure ---------- */
function giveRelic(i){
  if(i<0){var missing=RELICS.map(function(_,k){return k;}).filter(function(k){return !H.relics[k]&&k!==23;});
    i=missing.length?missing[Math.floor(Math.random()*missing.length)]:Math.floor(Math.random()*23);}
  var fresh=!H.relics[i];H.relics[i]=(H.relics[i]||0)+1;
  if(fresh)setTimeout(function(){if(L&&overlay.hidden&&P.hp>0)panelRelic(i);},700);else addCoins(40);
}
function openChest(c){
  c.open=true;L.opened.push(c.i);c.g.userData.lid.rotation.x=1.9;if(c.gl)c.gl.visible=false;SFX.chest();burst(c.x,1.2,c.z,0xffe27a,22,5);coinShower(c.x,c.z,7);
  var got=addCoins((10+Math.random()*16)*(1+.3*(H.floor-1))),msg='Treasure! '+got+' gold';
  var n=1+(Math.random()<.45?1:0);for(var k=0;k<n;k++)scatter(rollItem(Math.max(rarityFor(H.floor),Math.random()<.35?1:0)),c.x,c.z);
  if(Math.random()<.4){H.potions=Math.min(99,H.potions+1);msg+=' and a potion';}
  var hats=HATS.filter(function(h){return h.id&&H.hats.indexOf(h.id)<0;});
  if(hats.length&&Math.random()<.1){var h=hats[Math.floor(Math.random()*hats.length)];H.hats.push(h.id);msg+=' and a '+h.n+'!';}
  toast(msg);if(Math.random()<.5)giveRelic(-1);save();
}
