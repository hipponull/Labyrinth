/* ---------- the finale and the Sky Maze ---------- */
var FINAL=30,SHARDS=5;

/* first win over floor 30: crown, title, trophy and the way up */
function victory(bonus){
  H.won=true;if(H.hats.indexOf('victor')<0)H.hats.push('victor');H.hat='victor';
  setupHero();var got=addCoins(3000);SFX.level();setTimeout(function(){SFX.chest();},600);
  openPanel('victory','<div class="animal">👑</div><p class="kicker">The labyrinth is conquered</p><p class="big">'+esc(H.name)+', Tyrantbane</p>'+
    '<p class="mid2">The Tyrant Lord is slain. You receive the Victor\'s Crown, '+(got+bonus)+' gold, and his horns for your wall.</p>'+
    '<p class="mid2">The waystone in Hollowford now leads up to the <b>Sky Maze</b>.</p><div class="actions center">'+btn('totown','Return in triumph','go')+'</div>');
}

/* walkways are the open cells of a maze; everything else is a long way down */
function buildSky(){
  clearWorld();
  if(!H.sky)H.sky={seed:1+Math.floor(Math.random()*2e9),got:[]};
  var m=genMaze(4,H.sky.seed),W=m.W,x,y;
  mood.th=PLACES.sky;mood.fight=false;
  scene.background.setHex(0x0b1030);scene.fog.color.setHex(0x1a2050);scene.fog.near=30;scene.fog.far=110;
  hemi.intensity=.85;sun.intensity=.5;lamp.intensity=.6;
  L={type:'sky',g:m.g,W:W,theme:{n:PLACES.sky.n},chests:[],blocks:[],triggers:[],spots:[],drops:[],shards:[],seen:new Array(W*W).fill(1),done:false,armed:false};
  var cells=[];for(y=0;y<W;y++)for(x=0;x<W;x++)if(!m.g[y][x])cells.push([x,y]);
  var slab=new THREE.InstancedMesh(geo('slab',function(){return new THREE.BoxGeometry(T,.7,T);}),new THREE.MeshPhongMaterial({color:0xffffff,map:stoneTex(),shininess:8,specular:0x202028}),cells.length);
  var mx=new THREE.Matrix4(),col=new THREE.Color(),r=mulberry(H.sky.seed%9973);
  cells.forEach(function(c,i){
    mx.makeTranslation(mid(c[0]),-.35,mid(c[1]));slab.setMatrixAt(i,mx);col.setHex((c[0]+c[1])%2?0x9a98a8:0x87869a);slab.setColorAt(i,col);
    if(r()<.3){var h=1.5+r()*3;cone(.7+r(),h,0x4a4658,mid(c[0])+(r()-.5),-.7-h/2,mid(c[1])+(r()-.5),world,6).rotation.x=Math.PI;}
  });
  slab.frustumCulled=false;world.add(slab);
  /* stars, a moon and a sea of cloud */
  var pts=[];for(var s=0;s<700;s++){var a=r()*6.283,d=40+r()*50;pts.push(W*T/2+Math.cos(a)*d,-25+r()*60,W*T/2+Math.sin(a)*d);}
  var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  var stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.8,fog:false,map:glowTex,transparent:true,depthWrite:false}));stars.userData.own=1;world.add(stars);
  glow(0xdfe8ff,26,W*T/2,14,-40,world,.9);
  for(var k=0;k<170;k++){var cl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xb8bce8,transparent:true,opacity:.3+r()*.3,depthWrite:false}));
    var cs=14+r()*22;cl.scale.set(cs,cs*.5,1);cl.position.set(-20+r()*(W*T+40),-9-r()*9,-20+r()*(W*T+40));world.add(cl);}
  /* shards in the far dead ends, and the gate at the far end */
  var dist=flood(m.g,1,1),ends=cells.filter(function(c){return dist[c[1]][c[0]]>4&&(c[0]&1)&&(c[1]&1)&&!(c[0]===m.exit[0]&&c[1]===m.exit[1]);});
  ends.sort(function(a,b){var na=open(a),nb=open(b);return na-nb||dist[b[1]][b[0]]-dist[a[1]][a[0]];});
  function open(c){return 4-(m.g[c[1]-1][c[0]]+m.g[c[1]+1][c[0]]+m.g[c[1]][c[0]-1]+m.g[c[1]][c[0]+1]);}
  ends.slice(0,SHARDS).forEach(function(c,i){
    if(H.sky.got.indexOf(i)>=0)return;
    var g=grp(mid(c[0]),1.4,mid(c[1]),world);mesh(geo('shard',function(){return new THREE.OctahedronGeometry(.45);}),0xfff0a0,0,0,0,g,true).scale.y=1.5;glow(0xffe070,3,0,0,0,g,.8);
    L.shards.push({i:i,x:g.position.x,z:g.position.z,g:g});
  });
  var ex=mid(m.exit[0]),ez=mid(m.exit[1]),pg=grp(ex,0,ez,world);
  ring(1.3,.16,0xfff0c0,0,1.7,0,pg,true);ring(.9,.08,0x8ad0ff,0,1.7,0,pg,true);glow(0xbfe0ff,4.5,0,1.7,0,pg,.85);
  L.gate={x:ex,z:ez,g:pg};
  P.x=mid(1);P.z=mid(1);P.yaw=-Math.PI/2;P.fall=0;
}
/* true once the hero is clearly past the edge; a toe over is forgiven */
function overDrop(){var e=.35;return isWall(P.x-e,P.z-e)&&isWall(P.x+e,P.z-e)&&isWall(P.x-e,P.z+e)&&isWall(P.x+e,P.z+e);}
function updateSky(dt){
  if(overDrop()){P.fall=1.1;SFX.hurt();return;}
  for(var i=L.shards.length-1;i>=0;i--){var s=L.shards[i];
    if(Math.hypot(s.x-P.x,s.z-P.z)<1.7){H.sky.got.push(s.i);world.remove(s.g);L.shards.splice(i,1);SFX.chest();burst(P.x,1.6,P.z,0xffe27a,24,5);
      toast(L.shards.length?'Star shard! '+L.shards.length+' to go.':'All the shards. The sky gate is open.');save();}}
  var d=Math.hypot(L.gate.x-P.x,L.gate.z-P.z);
  if(d<1.7&&!L.shards.length)skyCleared();
  else if(d<2.2&&L.shards.length&&!L.told){L.told=true;toast('The gate waits for '+L.shards.length+' more star shards.');}
  else if(d>5)L.told=false;
}
/* the fall is harmless: back to the start, keeping the shards */
function fallStep(dt){
  P.fall-=dt;
  if(P.fall<=0){P.fall=0;P.x=mid(1);P.z=mid(1);P.yaw=P.face=-Math.PI/2;releaseInput();toast('You fell. The wind sets you back at the start.');}
}
function skyCleared(){
  L.done=true;SFX.level();var got=addCoins(1500),gems=[rollItem(2),rollItem(2)];
  gems.forEach(function(i){if(H.stash.length<STASH_MAX)H.stash.push(i);});H.sky=null;H.place='town';save();
  openPanel('skydone','<div class="animal">⭐</div><p class="big">Sky Maze crossed!</p><p class="mid2">'+got+' gold, and '+gems.map(function(i){return ITEMS[i][0].toLowerCase();}).join(' and ')+' sent to your chest at home. A new sky maze awaits next time.</p><div class="actions center">'+btn('totown','Back to Hollowford','go')+'</div>');
}

