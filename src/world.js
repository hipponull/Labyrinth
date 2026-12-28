/* ---------- the town, the taverns and your home ---------- */
/* Places use the same tile grid as the maze. L.blocks are round obstacles (furniture, people),
   L.triggers fire when you walk into them, L.spots show an action button when you're near. */
function blankGrid(W){var g=[],x,y;for(y=0;y<W;y++){g.push([]);for(x=0;x<W;x++)g[y].push(x===0||y===0||x===W-1||y===W-1?1:0);}return g;}
function placeBase(type,W,sky,fog,far,light,floorColor,floor2){
  clearWorld();mood.th=PLACES[type];lamp.intensity=.6;mood.fight=false;
  scene.background.setHex(sky);scene.fog.color.setHex(fog);scene.fog.near=18;scene.fog.far=far;hemi.intensity=light;sun.intensity=light*.4;
  L={type:type,g:blankGrid(W),W:W,theme:{n:PLACES[type].n},chests:[],blocks:[],triggers:[],spots:[],drops:[],seen:new Array(W*W).fill(1),done:false,armed:false};
  var fm=new THREE.MeshPhongMaterial({map:floorTexture({floor:floorColor,floor2:floor2},W),color:0xffffff,shininess:6,specular:0x151515}),fl=new THREE.Mesh(new THREE.PlaneGeometry(W*T,W*T),fm);
  fl.rotation.x=-Math.PI/2;fl.position.set(W*T/2,0,W*T/2);fl.userData.own=1;world.add(fl);
}
function block2(x,z,r){L.blocks.push({x:x,z:z,r:r});}
function npc(look,x,z,face){
  var n=heroModel({race:look.race,cls:'npc',color:look.color,hat:''});n.g.position.set(x,0,z);n.g.rotation.y=face;world.add(n.g);block2(x,z,.8);return n;
}
function label(text,x,y,z){var s=textSprite(text);s.position.set(x,y,z);world.add(s);return s;}

/* a house covering tiles x0..x0+2, y0..y0+2 with its door in the middle of the south wall */
function house(x0,y0,wallCol,roofCol,name){
  for(var y=y0;y<y0+3;y++)for(var x=x0;x<x0+3;x++)L.g[y][x]=1;
  var cx=(x0+1.5)*T,cz=(y0+1.5)*T,w=3*T-.4,front=cz+w/2;
  texBox(w,3.6,w,wallCol,cx,1.8,cz,world,plankTex());
  var roof=cone(w*.74,3,roofCol,cx,5.1,cz,world,4);roof.rotation.y=Math.PI/4;
  box(.9,2.2,.9,0x6a5a52,cx+w*.28,5.4,cz-1,world);
  [-w/2+.15,-1.7,1.7,w/2-.15].forEach(function(o){box(.3,3.6,.12,0x4a3222,cx+o,1.8,front+.02,world);});
  box(w,.3,.12,0x4a3222,cx,3.45,front+.03,world);
  box(2,2.7,.2,0x5a3418,cx,1.35,front+.06,world);ball(.11,0xf2c53d,cx+.6,1.3,front+.22,world);
  [-3.6,3.6].forEach(function(o){box(1.5,1.3,.14,0xffd070,cx+o,1.9,front+.05,world,true);box(.1,1.3,.16,0x4a3222,cx+o,1.9,front+.08,world);box(1.5,.1,.16,0x4a3222,cx+o,1.9,front+.08,world);glow(0xffb040,2.6,cx+o,1.9,front+.3,world,.45);});
  label(name,cx,4.2,front+.6);
}
function tree(x,y){var cx=mid(x),cz=mid(y);cyl(.3,.45,2,0x5a3a22,cx,1,cz,world,7);cone(1.7,2.6,0x1e3a26,cx,3,cz,world,8);cone(1.25,2,0x264830,cx,4.3,cz,world,8);block2(cx,cz,.9);}

function buildTown(from){
  var W=15;placeBase('town',W,0x1c2438,0x262c3c,62,.62,0x57524a,0x4c4841);
  var i,x,y;
  for(y=0;y<W;y++)for(x=0;x<W;x++)if(L.g[y][x]){var h=2.6+((x+y)%2)*.35;texBox(T,h,T,0x6a665e,mid(x),h/2,mid(y),world,stoneTex());}
  house(2,2,0x8a7456,0x4a241a,'The Rusty Tankard');
  house(10,2,0x5c5662,0x1c1a26,'The Black Drake');
  house(2,8,0x827660,0x263c2c,'Your home');
  /* the gate down into the labyrinth */
  var gx=mid(7),gz=mid(1);
  box(1.4,5,1.6,0x55505e,gx-2.6,2.5,gz,world);box(1.4,5,1.6,0x55505e,gx+2.6,2.5,gz,world);box(6.6,1.3,1.8,0x44404e,gx,5.4,gz,world);
  box(3.8,4.6,.3,0x0a0812,gx,2.3,gz-.6,world,true);glow(0x6affd8,6,gx,2,gz-.2,world,.55);
  label('Labyrinth, floor '+H.floor,gx,6.6,gz+.6);
  [[-3.6,1.4],[3.6,1.4]].forEach(function(p){cyl(.12,.15,2.2,0x3a2a1a,gx+p[0],1.1,gz+p[1],world,6);ball(.26,0xffa030,gx+p[0],2.4,gz+p[1],world,true);glow(0xff8a2a,2.6,gx+p[0],2.4,gz+p[1],world,.8);});
  /* well, trees, lamps and a few townsfolk */
  var wx=mid(7),wz=mid(7);cyl(1.4,1.5,1,0x8a8478,wx,.5,wz,world,10);cyl(1.1,1.1,.1,0x2a5a7a,wx,1.02,wz,world,10);
  [-1.25,1.25].forEach(function(o){box(.18,2.4,.18,0x4a3222,wx+o,1.9,wz,world);});var wr=cone(1.9,1,0x6a3a2a,wx,3.5,wz,world,4);wr.rotation.y=Math.PI/4;block2(wx,wz,1.7);
  [[13,8],[13,10],[11,12],[6,12],[13,13],[1,12],[1,6],[13,6]].forEach(function(t){tree(t[0],t[1]);});
  [[5,6],[9,6],[5,10],[9,10]].forEach(function(t){var lx=mid(t[0]),lz=mid(t[1]);cyl(.1,.14,3,0x2a2420,lx,1.5,lz,world,6);ball(.24,0xffd880,lx,3.1,lz,world,true);glow(0xffc860,2.8,lx,3.1,lz,world,.6);block2(lx,lz,.3);});
  /* the waystone: a ring of old stone that leads to floors already reached */
  var sx=mid(11),sz=mid(7);cyl(1.3,1.5,.3,0x5a564e,sx,.15,sz,world,8);
  [-1.1,1.1].forEach(function(o){texBox(.5,2.8,.5,0x6a665e,sx+o,1.6,sz,world,stoneTex());});texBox(2.9,.5,.6,0x6a665e,sx,3.2,sz,world,stoneTex());
  ring(.75,.08,0x6ab0ff,sx,1.7,sz,world,true);glow(0x4a90ff,3.6,sx,1.7,sz,world,.75);label('Waystone',sx,4.2,sz).scale.set(3.6,.7,1);block2(sx,sz,1.2);
  L.spots.push({x:sx,z:sz,r:3.2,label:'🌀 Use the waystone',fn:function(){panelWaystone();}});
  npc({race:'orc',color:0x8a6a4a},mid(10),mid(9),-2.2);npc({race:'gnome',color:0x3fae6a},mid(5),mid(7)+1,1.9);
  L.spots.push({x:mid(10),z:mid(9),r:3.2,label:'💬 Talk',fn:function(){toast('"Those taverns buy anything you haul up. Bram likes metal, Vexa likes gems."');}});
  L.spots.push({x:mid(5),z:mid(7)+1,r:3.2,label:'💬 Talk',fn:function(){toast('"Pack full? Leave things in the chest at your home. It\'s the green-roofed house."');}});
  function door(tx,ty,to,key){var px=mid(tx),pz=ty*T+1.1;L.triggers.push({x:px,z:pz,r:1.3,go:function(){enter(to);}});if(from===key){P.x=px;P.z=ty*T+3.6;P.yaw=Math.PI;}}
  P.x=mid(7);P.z=mid(11);P.yaw=0;
  door(3,5,'tav0','tav0');door(11,5,'tav1','tav1');door(3,11,'home','home');
  L.triggers.push({x:gx,z:gz+1,r:1.9,go:function(){enter('maze');}});
  if(from==='maze'){P.x=gx;P.z=mid(3);P.yaw=Math.PI;}
  if(from==='sky'){P.x=mid(11);P.z=mid(8);P.yaw=0;}
}

function room(type,sky,wallCol,floorColor,floor2){
  var W=7;placeBase(type,W,sky,sky,70,.8,floorColor,floor2);
  for(var y=0;y<W;y++)for(var x=0;x<W;x++)if(L.g[y][x]){var south=y===W-1,h=south?.8:WH+.6;texBox(T,h,T,(x+y)%2?wallCol:shade(wallCol,.9),mid(x),h/2,mid(y),world,sky===0x120e1c?stoneTex():plankTex());if(!south)box(T,.3,T,0x3a2618,mid(x),h+.15,mid(y),world);}
  /* way out */
  var dx=mid(3),dz=(W-1)*T;
  box(3,.06,1.6,0x8a3a2a,dx,.04,dz-.9,world);label('Way out',dx,2,dz+.2).scale.set(3.6,.7,1);
  L.triggers.push({x:dx,z:dz-.7,r:1.2,go:function(){enter('town',type);}});
  P.x=dx;P.z=dz-4;P.yaw=0;
}
function table(x,z){cyl(1.1,1.1,.16,0x7a4a28,x,1,z,world,10);cyl(.18,.3,1,0x5a3418,x,.5,z,world,7);cyl(.14,.12,.34,0x9a9aa8,x+.35,1.25,z,world,8);ball(.09,0xffd070,x-.3,1.22,z+.2,world,true);
  [[-1.55,0],[1.55,0]].forEach(function(o){cyl(.38,.38,.14,0x6a4224,x+o[0],.62,z+o[1],world,8);cyl(.1,.1,.6,0x4a2e18,x+o[0],.3,z+o[1],world,6);});block2(x,z,1.3);}
function barrel(x,z){cyl(.6,.6,1.4,0x8a5a30,x,.7,z,world,10);[.3,1.1].forEach(function(h){var r=ring(.62,.05,0x55505e,x,h,z,world);r.rotation.x=Math.PI/2;});block2(x,z,.65);}
function fireplace(x,z){box(3.4,2.6,.8,0x6a6460,x,1.3,z,world);box(2,1.4,.2,0x100806,x,.8,z+.36,world,true);[-.45,0,.45].forEach(function(o,i){cone(.28,.7+(i===1?.3:0),i===1?0xffd23f:0xff7a2a,x+o,.6,z+.5,world,6,true);});glow(0xff8a2a,5,x,1,z+.8,world,.75);box(3.8,.25,1,0x4a3222,x,2.7,z,world);block2(x-1,z,1);block2(x+1,z,1);}
function buildTavern(id){
  var t=TAVERNS[id],dark=id==='tav1';
  room(id,dark?0x120e1c:0x1e120a,dark?0x4a4256:0x7a5a3a,dark?0x3a3038:0x7a5434,dark?0x342a32:0x6e4a2e);
  lamp.intensity=.7;
  /* bar along the north wall, barkeep behind it */
  box(9,1.25,1.2,dark?0x33243a:0x6a3a1c,mid(3),.62,9.2,world);box(9.4,.18,1.5,0x9a6a3a,mid(3),1.33,9.2,world);
  for(var i=-4;i<=4;i+=.9){block2(mid(3)+i,9.2,.75);}
  for(var k=0;k<11;k++)cyl(.13,.16,.5,[0x4a8a5a,0x8a3a3a,0x3a5a8a,0xc89a3a][k%4],mid(3)-4+k*.8,2.4,4.35,world,7);
  box(9.4,.14,.5,0x4a2e18,mid(3),2.1,4.3,world);
  var keep=npc({race:t.race,color:t.color},mid(3),6.6,Math.PI);
  label(t.keeper,mid(3),keep.eye+1.4,6.6).scale.set(3.6,.7,1);
  table(7.5,15.5);table(20.5,15.5);barrel(5,11.5);barrel(23,11.5);barrel(23,12.9);fireplace(dark?21.8:6.2,4.4);
  npc({race:dark?'orc':'human',color:dark?0x55505e:0x4a6ee0},dark?22.8:9.6,15.5,dark?1.57:-1.57);
  L.spots.push({x:mid(3),z:10.4,r:3,label:'💬 Talk to '+t.keeper,fn:function(){panelTalk(id,t.greet);}});
  L.spots.push({x:dark?22.8:9.6,z:15.5,r:3,label:'💬 Talk',fn:function(){toast(dark?'"I went four floors down once. Came back with one boot."':'"Best stew in Hollowford. Only stew in Hollowford."');}});
}
function buildHome(){
  room('home',0x141008,0x9a8a6a,0x8a6440,0x7e5a38);lamp.intensity=.5;
  fireplace(mid(3),4.4);
  if(H.won){ /* the Tyrant's horns over the fire */
    var hx=mid(3),hy=3.9,hz=4.45;box(1.8,1.1,.15,0x4a2e18,hx,hy,hz,world);blob(world,.34,0x2a1c18,hx,hy,hz+.25,1,1.1,.8);
    [-1,1].forEach(function(s){ball(.07,0xffa020,hx+s*.13,hy+.04,hz+.54,world,true);bone(world,[hx+s*.25,hy+.15,hz+.25],[hx+s*.9,hy+.5,hz+.35],.14,.1,0x0c0808);bone(world,[hx+s*.9,hy+.5,hz+.35],[hx+s*1.0,hy+1.1,hz+.2],.1,.06,0x0c0808);spike(world,[hx+s*1.0,hy+1.1,hz+.2],[hx+s*.75,hy+1.45,hz+.1],.06,0x0c0808);});
    glow(0xff7a20,3,hx,hy,hz+.6,world,.45);label("The Tyrant's horns",hx,6,hz+.4).scale.set(4.2,.8,1);
  }
  /* bed */
  box(2.6,.6,4,0x5a3418,6.4,.3,7,world);box(2.4,.3,3.8,0x8a2a3a,6.4,.72,7,world);box(2,.3,.9,0xf0ead8,6.4,.95,5.6,world);block2(6.4,6,1.5);block2(6.4,8,1.5);
  /* the big storage chest */
  var c=chestModel();c.scale.set(1.8,1.6,1.6);c.position.set(21.5,0,7);world.add(c);block2(21.5,7,1.4);glow(0xffe0a0,2.4,21.5,1.6,7,world,.4);label('Storage chest',21.5,3,7).scale.set(4.2,.8,1);
  box(7,.05,5,0x6a2a2a,mid(3),.03,14,world);table(21,17);barrel(5.2,21);
  L.spots.push({x:21.5,z:7,r:3.6,label:'🧰 Open chest',fn:function(){panelStash();}});
  L.spots.push({x:6.4,z:7,r:3.8,label:'🛏️ Rest',fn:function(){P.hp=maxHp();SFX.heal();toast('You rest by the fire and feel whole again.');save();}});
}
