/* ---------- low-poly models built from primitives ---------- */
var MATS={},GEOS={};
function mat(c,glow){var k=c+(glow?'g':'');return MATS[k]||(MATS[k]=glow?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshPhongMaterial({color:c,flatShading:true,shininess:14,specular:0x1c1a18}));}
function geo(k,fn){return GEOS[k]||(GEOS[k]=fn());}
function mesh(g,c,x,y,z,parent,glow){var m=new THREE.Mesh(g,mat(c,glow));m.position.set(x||0,y||0,z||0);if(parent)parent.add(m);return m;}
function ball(r,c,x,y,z,p,glow){return mesh(geo('s'+r,function(){return new THREE.SphereGeometry(r,8,6);}),c,x,y,z,p,glow);}
function box(w,h,d,c,x,y,z,p,glow){return mesh(geo('b'+w+','+h+','+d,function(){return new THREE.BoxGeometry(w,h,d);}),c,x,y,z,p,glow);}
function cyl(a,b,h,c,x,y,z,p,n,glow){n=n||10;return mesh(geo('c'+a+','+b+','+h+','+n,function(){return new THREE.CylinderGeometry(a,b,h,n);}),c,x,y,z,p,glow);}
function cone(r,h,c,x,y,z,p,n,glow){n=n||10;return mesh(geo('k'+r+','+h+','+n,function(){return new THREE.ConeGeometry(r,h,n);}),c,x,y,z,p,glow);}
function ring(r,t,c,x,y,z,p,glow){return mesh(geo('t'+r+','+t,function(){return new THREE.TorusGeometry(r,t,6,18);}),c,x,y,z,p,glow);}
function grp(x,y,z,p){var g=new THREE.Group();g.position.set(x||0,y||0,z||0);if(p)p.add(g);return g;}
function shade(c,f){var col=new THREE.Color(c);col.multiplyScalar(f);return col.getHex();}

var glowTex=(function(){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function glow(c,s,x,y,z,p,op){var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:op||.8,blending:THREE.AdditiveBlending,depthWrite:false}));
  sp.scale.set(s,s,1);sp.position.set(x||0,y||0,z||0);if(p)p.add(sp);return sp;}

function canvasTex(key,draw){return geo('tex'+key,function(){var c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'),mulberry(key.length*31+7));var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;});}
function grime(x,r,n){for(var i=0;i<n;i++){var v=r()<.6?0:255;x.fillStyle='rgba('+v+','+v+','+v+','+(r()*.14)+')';x.fillRect(r()*256,r()*256,1+r()*5,1+r()*5);}}
function crack(x,r){var px=r()*256,py=r()*256;x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=1.5;x.beginPath();x.moveTo(px,py);for(var k=0;k<5;k++){px+=(r()-.5)*34;py+=r()*20;x.lineTo(px,py);}x.stroke();}
function blockwork(x,r,rows,perRow){
  x.fillStyle='#3a3836';x.fillRect(0,0,256,256);
  var h=256/rows,w=256/perRow;
  for(var j=0;j<rows;j++)for(var i=-1;i<perRow;i++){var px=i*w+(j%2)*w/2+2,py=j*h+2,v=Math.floor(150+r()*75);
    x.fillStyle='rgb('+v+','+v+','+(v-6)+')';x.fillRect(px,py,w-4,h-4);
    x.fillStyle='rgba(255,255,255,.18)';x.fillRect(px,py,w-4,3);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(px,py+h-8,w-4,4);
    if(i===perRow-1){x.fillStyle='rgb('+v+','+v+','+(v-6)+')';x.fillRect(px-256,py,w-4,h-4);}}
  grime(x,r,1400);for(var c=0;c<7;c++)crack(x,r);
}
function stoneTex(){return canvasTex('stone',function(x,r){blockwork(x,r,4,3);});}
function plankTex(){return canvasTex('planks',function(x,r){
  for(var i=0;i<8;i++){var v=Math.floor(150+r()*70);x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(i*32,0,32,256);x.fillStyle='rgba(0,0,0,.55)';x.fillRect(i*32,0,2,256);x.fillRect(i*32,r()*256,32,2);
    x.fillStyle='rgba(0,0,0,.12)';for(var g=0;g<6;g++)x.fillRect(i*32+4+r()*24,r()*200,1,20+r()*60);}
  grime(x,r,600);});}
function texBox(w,h,d,c,x,y,z,p,tex){var k='tm'+c+tex.uuid;var m=new THREE.Mesh(geo('b'+w+','+h+','+d,function(){return new THREE.BoxGeometry(w,h,d);}),MATS[k]||(MATS[k]=new THREE.MeshPhongMaterial({color:c,map:tex,shininess:4,specular:0x111111})));m.position.set(x,y,z);p.add(m);return m;}

/* earthier version of a chosen colour: heroes keep their saved value, but are drawn weathered */
function mute(c){var k=new THREE.Color(c),h={};k.getHSL(h);k.setHSL(h.h,h.s*.62,h.l*.7);return k.getHex();}

/* the weapon hangs from a pivot so it can swing; local -z is forward */
function weapon(cls,color){
  var g=new THREE.Group();
  if(cls==='knight'){box(.1,1.05,.04,0xdfe6f0,0,.68,0,g);cone(.07,.2,0xdfe6f0,0,1.3,0,g,4);box(.4,.09,.1,0xa8843c,0,.14,0,g);cyl(.05,.05,.28,0x6a4a2a,0,0,0,g);}
  else if(cls==='wizard'){cyl(.05,.06,1.3,0x8a5a34,0,.35,0,g);ball(.15,0xb89aff,0,1.07,0,g,true);glow(0x9a7aff,.8,0,1.07,0,g);}
  else if(cls==='ranger'){var b=mesh(geo('bow',function(){return new THREE.TorusGeometry(.55,.045,6,16,Math.PI*1.1);}),0x9a6a3a,0,.2,0,g);b.rotation.set(0,Math.PI/2,-Math.PI*.55);box(.012,1.06,.012,0xf0f0f0,0,.2,.1,g);}
  else if(cls==='rogue'){box(.08,.55,.03,0xcfd8e8,0,.4,0,g);cone(.055,.14,0xcfd8e8,0,.75,0,g,4);box(.22,.06,.08,color,0,.11,0,g);cyl(.045,.045,.2,0x2a2a3a,0,0,0,g);}
  else if(cls==='bard'){var bd=ball(.3,0xd08a40,0,.18,0,g);bd.scale.set(1,1.15,.45);ball(.09,0x3a2414,0,.2,-.13,g);box(.09,.7,.06,0x6a4226,0,.72,0,g);box(.16,.16,.07,0x6a4226,0,1.1,0,g);}
  else if(cls==='cleric'){cyl(.045,.05,.85,0x6a4a2a,0,.32,0,g);ball(.17,0x8a9098,0,.82,0,g);for(var i=0;i<6;i++){var a=i/6*6.283;var k=cone(.05,.14,0xa8843c,Math.cos(a)*.19,.82,Math.sin(a)*.19,g,4);k.rotation.set(Math.sin(a)*1.57,0,-Math.cos(a)*1.57);}}
  return g;
}

function hatModel(id,color){
  var g=new THREE.Group();
  if(id==='crown'){cyl(.29,.27,.16,0xa8843c,0,.08,0,g,8);for(var i=0;i<5;i++){var a=i/5*6.283;cone(.07,.18,0xa8843c,Math.cos(a)*.24,.24,Math.sin(a)*.24,g,5);}ball(.05,0xb02a3a,0,.09,-.29,g,true);}
  else if(id==='cap'){var c=cyl(.3,.42,.16,color,0,.06,0,g,12);c.rotation.z=.12;var f=cone(.08,.55,0xf0ead8,.28,.34,.05,g,5);f.rotation.z=-.7;f.scale.z=.3;}
  else if(id==='hood'){mesh(geo('hood2',function(){return new THREE.SphereGeometry(.42,12,8,0,6.283,0,Math.PI/2.2);}),shade(color,.55),0,-.22,.04,g);cone(.2,.4,shade(color,.55),0,-.14,.36,g,7).rotation.x=2.1;}
  else if(id==='horns'){mesh(geo('helm2',function(){return new THREE.SphereGeometry(.39,12,8,0,6.283,0,Math.PI/2.1);}),0x808896,0,-.2,0,g);[-1,1].forEach(function(k){var h=cone(.09,.45,0xe8dcc0,k*.44,.08,0,g,6);h.rotation.z=-k*.8;});}
  else if(id==='circlet'){var r=ring(.33,.028,0xd8e0ec,0,-.08,0,g,true);r.rotation.x=Math.PI/2;ball(.055,0x5ad8ff,0,-.07,-.34,g,true);}
  else if(id==='victor'){cyl(.31,.29,.14,0xe0b040,0,.07,0,g,12);for(var v=0;v<8;v++){var va=v/8*6.283,tall=v%2?.2:.38;cone(.07,tall,0xf0c850,Math.cos(va)*.27,.14+tall/2,Math.sin(va)*.27,g,5);ball(.04,v%2?0x60d0ff:0xfff0b0,Math.cos(va)*.31,v%2?.08:.53,Math.sin(va)*.31,g,true);}ball(.07,0xff3040,0,.08,-.31,g,true);glow(0xffd860,1.3,0,.3,0,g,.45);}
  return g;
}

/* returns {g, legs, arms, wpn, head}; the hero faces -z */
function heroModel(c){
  var R=byId(RACES,c.race),g=new THREE.Group(),body=grp(0,0,0,g),col=mute(c.color),dark=shade(col,.6),skin=R.skin,legs=[],arms=[];
  [-1,1].forEach(function(s){var l=grp(s*.17,.72,0,body);box(.2,.72,.22,dark,0,-.36,0,l);box(.24,.2,.34,0x2a1c12,0,-.66,-.05,l);legs.push(l);});
  var torso=cyl(.33,.36,.72,col,0,1.05,0,body,8);
  cyl(.37,.385,.12,0x2a1c12,0,.83,0,body,8);box(.14,.1,.04,0xa8843c,0,.83,-.375,body);
  if(c.cls!=='npc'){var ck=box(.66,1.05,.06,shade(col,.45),0,.88,.37,body);ck.rotation.x=-.12;}
  [-1,1].forEach(function(s){ball(.15,0x4a3a2c,s*.4,1.34,0,body).scale.y=.7;});
  [-1,1].forEach(function(s){var a=grp(s*.42,1.3,0,body);var u=box(.17,.55,.19,col,s*.03,-.24,0,a);ball(.11,skin,s*.03,-.55,0,a);a.rotation.z=s*.12;arms.push(a);});
  var head=grp(0,1.66,0,body);head.scale.set(.76,.8,.76);
  var hd=ball(.34,skin,0,0,0,head);
  [-1,1].forEach(function(s){ball(.04,0x140e0a,s*.12,.04,-.31,head);box(.14,.035,.06,shade(skin,.6),s*.12,.11,-.31,head);});
  if(R.id!=='frogfolk'&&R.id!=='catfolk')ball(.05,shade(skin,.85),0,-.05,-.34,head);
  function ears(len,tilt){[-1,1].forEach(function(s){var e=cone(.08,len,skin,s*(.3+len*.35),.05,0,head,5);e.rotation.z=-s*tilt;});}
  function tusks(){[-1,1].forEach(function(s){cone(.04,.14,0xf6efd8,s*.11,-.11,-.32,head,5);});}
  function longHair(hc){ball(.36,hc,0,.07,.08,head);box(.5,.55,.16,hc,0,-.18,.26,head);}
  if(R.id==='human'){var h=ball(.36,0x6a4020,0,.07,.07,head);h.scale.set(1,.95,.95);}
  if(R.id==='elf'){ears(.34,1.25);longHair(0xf0d070);}
  if(R.id==='darkelf'){ears(.4,1.15);longHair(0xe8e8f4);}
  if(R.id==='dwarf'){var bd=cone(.3,.55,0xb8502a,0,-.38,-.2,head,7);bd.rotation.x=Math.PI+.35;ball(.09,0xb8502a,-.12,-.13,-.3,head);ball(.09,0xb8502a,.12,-.13,-.3,head);ball(.36,0xb8502a,0,.07,.08,head);}
  if(R.id==='gnome'){ball(.11,shade(skin,.85),0,-.04,-.36,head);ears(.2,1.3);var gb=cone(.24,.34,0xe8e4dc,0,-.32,-.2,head,7);gb.rotation.x=Math.PI+.3;[-1,1].forEach(function(s){ball(.17,0xe8e4dc,s*.26,.06,.1,head);});ball(.2,0xe8e4dc,0,.14,.2,head);}
  if(R.id==='orc'){ears(.26,1.35);tusks();box(.4,.06,.08,shade(skin,.7),0,.13,-.3,head);var mh=box(.12,.2,.5,0x201818,0,.36,.04,head);}
  if(R.id==='ogre'){hd.scale.set(1.08,.95,1.05);ears(.2,1.5);tusks();box(.46,.09,.1,shade(skin,.72),0,.14,-.3,head);ball(.1,shade(skin,.85),0,-.04,-.36,head);ball(.3,shade(col,.7),0,1.0,-.12,body).scale.set(1.1,.9,.9);}
  if(c.hat){var hm=hatModel(c.hat,col);hm.position.y=.27;head.add(hm);}
  else{
    if(c.cls==='knight'){mesh(geo('helm',function(){return new THREE.SphereGeometry(.38,12,8,0,6.283,0,Math.PI/2.1);}),0x8a9098,0,.06,0,head);box(.06,.2,.55,0x8a9098,0,.34,0,head);var pl=ball(.13,col,0,.52,.14,head);pl.scale.set(.6,1,1.6);}
    if(c.cls==='wizard'){cyl(.55,.55,.04,dark,0,.24,0,head,14);var wh=cone(.31,.75,dark,0,.62,.03,head);wh.rotation.x=.14;ball(.06,0xffe27a,0,.5,-.24,head,true);}
    if(c.cls==='ranger'){mesh(geo('hood',function(){return new THREE.SphereGeometry(.4,12,8,0,6.283,0,Math.PI/2.2);}),0x2f5a3a,0,.05,.04,head);cone(.2,.4,0x2f5a3a,0,.12,.36,head,7).rotation.x=2.1;}
    if(c.cls==='rogue'){box(.7,.13,.1,0x2a2a3a,0,.04,-.27,head);[-1,1].forEach(function(s){ball(.04,0xffffff,s*.12,.04,-.33,head,true);});var bn=ball(.36,col,0,.12,.05,head);bn.scale.y=.75;}
    if(c.cls==='bard'){var hb=cyl(.3,.45,.16,col,0,.31,0,head,12);hb.rotation.z=.12;var fe=cone(.09,.6,0xffffff,.3,.6,.05,head,5);fe.rotation.z=-.7;fe.scale.z=.3;}
    if(c.cls==='cleric'){var ci=ring(.34,.03,0xffe27a,0,.2,0,head,true);ci.rotation.x=Math.PI/2;}
  }
  if(c.cls==='knight'){var sh=cyl(.34,.34,.08,col,-.1,-.38,-.18,arms[0],6);sh.rotation.x=Math.PI/2;ball(.09,0xa8843c,-.1,-.38,-.25,arms[0]);}
  if(c.cls==='cleric'){box(.34,.62,.05,0xb8ae98,0,.92,-.37,body);box(.06,.3,.02,0xa8843c,0,1.02,-.4,body);box(.2,.06,.02,0xa8843c,0,1.08,-.4,body);}
  if(c.cls==='npc'){box(.46,.62,.05,0x8a7a60,0,.92,-.37,body);}
  if(c.cls==='ranger'){var q=cyl(.11,.11,.6,0x5a3a22,.18,1.25,.44,body,7);q.rotation.z=-.5;}
  var wpn=c.cls==='npc'?new THREE.Group():weapon(c.cls,col);wpn.position.set(.05,-.55,-.08);wpn.rotation.x=-.45;arms[1].add(wpn);
  body.scale.set(R.w,R.h,R.w);
  return {g:g,body:body,legs:legs,arms:arms,wpn:wpn,head:head,eye:1.76*R.h};
}

/* ---------- monsters: jointed creatures, all facing -z ---------- */
/* a tapered limb from point a to point b */
var UP=new THREE.Vector3(0,1,0);
function bone(p,a,b,r1,r2,c){
  var d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=d.length();
  var m=mesh(geo('n'+r1+','+r2+','+len.toFixed(3),function(){return new THREE.CylinderGeometry(r2,r1,len,7);}),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,p);
  m.quaternion.setFromUnitVectors(UP,d.normalize());return m;
}
function blob(p,r,c,x,y,z,sx,sy,sz){var m=ball(r,c,x,y,z,p);m.scale.set(sx||1,sy||1,sz||1);return m;}
function spike(p,a,b,r,c){var m=bone(p,a,b,r,.004,c);return m;}
/* a two-part leg with a knee: hip group swings, knee group bends */
function leg(p,x,y,z,up,low,r,c,boot,rig,phase){
  var hip=grp(x,y,z,p);bone(hip,[0,0,0],[0,-up,-.04],r,r*.75,c);var knee=grp(0,-up,-.04,hip);
  bone(knee,[0,0,0],[0,-low,.04],r*.75,r*.55,c);box(r*2,.11,r*3.2,boot,0,-low,-r*.6,knee);rig.legs.push({hip:hip,knee:knee,ph:phase});
}
function arm(p,x,y,z,up,low,r,c,skin,rest,bend,side){
  var sh=grp(x,y,z,p);bone(sh,[0,0,0],[side*.07,-up,0],r,r*.75,c);var el=grp(side*.07,-up,0,sh);
  bone(el,[0,0,0],[0,-low,0],r*.8,r*.55,skin);ball(r*.75,skin,0,-low,0,el);var hand=grp(0,-low,0,el);
  sh.rotation.x=rest;el.rotation.x=bend;sh.rotation.z=side*.12;return {sh:sh,el:el,hand:hand,rest:rest,bend:bend};
}
/* weapons are built upright in the fist, then tipped forward */
function blade(hand,len,w,steel){var g=grp(0,0,0,hand);bone(g,[0,-.14,0],[0,.1,0],.04,.04,0x2e2016);box(w*3,.05,.08,0x5a5048,0,.12,0,g);box(w,len,.035,steel,0,.14+len/2,0,g);spike(g,[0,.14+len,0],[0,.14+len+w*1.6,0],w*.55,steel);g.rotation.x=-1.5;return g;}
function axe(hand,len,size,both){var g=grp(0,0,0,hand);bone(g,[0,-.25,0],[0,len,0],.05,.045,0x3a2818);(both?[-1,1]:[-1]).forEach(function(k){
  var h=mesh(geo('axe'+size,function(){return new THREE.CylinderGeometry(size,size,.06,10,1,false,0,Math.PI);}),0x767a80,0,len-size*.7,0,g);h.rotation.set(0,0,Math.PI/2);h.rotation.y=k<0?0:Math.PI;h.position.z=k*.04;});
  spike(g,[0,len,0],[0,len+.18,0],.05,0x767a80);g.rotation.x=-1.35;return g;}
function club(hand){var g=grp(0,0,0,hand);bone(g,[0,-.2,0],[0,1.05,0],.07,.2,0x4a3420);[[.18,.85,0],[-.18,.75,.04],[0,.95,-.18],[.05,.65,.17],[-.1,1.02,-.1]].forEach(function(q){spike(g,[q[0]*.5,q[1],q[2]*.5],[q[0]*1.6,q[1]+.05,q[2]*1.6],.05,0x8a8a86);});g.rotation.x=-1.4;return g;}
function staff(hand,orb){var g=grp(0,0,0,hand);bone(g,[0,-.9,0],[0,.95,0],.035,.045,0x2e2016);blob(g,.11,0xc8bfa8,0,1.05,0,1,1.1,1);[-1,1].forEach(function(k){ball(.028,0x140a04,k*.04,1.07,-.1,g);spike(g,[k*.07,1.02,0],[k*.18,1.32,0],.03,0x2e2016);});ball(.085,orb,0,1.3,0,g,true);glow(orb,1,0,1.3,0,g,.7);return g;}
/* head with brow, nose, jaw and small glowing eyes; kind sets the ears and tusks */
function face(p,y,z,skin,eye,o){
  var h=grp(0,y,z,p);blob(h,.23,skin,0,.02,0,1,1.08,1.02);box(.3,.07,.12,shade(skin,.78),0,.08,-.18,h);
  blob(h,.13,shade(skin,.92),0,-.14,-.09,1.35,.75,1.1);box(.17,.028,.03,0x1c0c08,0,-.115,-.232,h);
  [-1,1].forEach(function(k){ball(.033,eye,k*.085,.025,-.215,h,true);
    if(o.ears)spike(h,[k*.2,.02,.02],[k*(.2+o.ears),.02+o.ears*.45,.1],.075,skin);
    if(o.tusks)spike(h,[k*.09,-.16,-.2],[k*.12,-.03,-.25],.03,0xd8cfae);});
  if(o.nose)spike(h,[0,-.01,-.2],[0,-.07,-.2-o.nose],.055,shade(skin,.9));else box(.09,.11,.08,shade(skin,.88),0,-.035,-.23,h);
  return h;
}
/* the shared two-legged body */
function humanoid(rig,b,o){
  var skin=o.skin,cloth=o.cloth,k=o.bulk||1,lr=.13*k;
  [-1,1].forEach(function(s,i){leg(b,s*.19*k,.94,0,.46,.46,lr,o.legs||cloth,0x1e140c,rig,i*Math.PI);});
  var t=grp(0,.94,0,b);t.rotation.x=-(o.hunch||.08);
  bone(t,[0,-.04,0],[0,.36,0],.24*k,.22*k,o.belly||skin);
  var ch=bone(t,[0,.3,0],[0,.8,0],.23*k,.38*k,o.chest||skin);ch.scale.z=.72;
  blob(t,.38*k,o.chest||skin,0,.78,0,1,.42,.72);
  bone(t,[0,-.02,0],[0,.1,0],.27*k,.27*k,0x2a1a0e);box(.14,.11,.05,0x8a7440,0,.04,-.27*k,t);
  [-1,0,1].forEach(function(s){var f=box(.16,.34,.04,o.flap||0x3a2a1c,s*.17*k,-.2,-.22*k,t);f.rotation.z=s*.12;});
  bone(t,[0,.8,0],[0,.98,-.04],.13*k,.11,skin);
  var sx=.43*k;
  rig.arms=[arm(t,-sx,.74,0,.4,.4,.11*k,o.sleeve||skin,skin,.15,.35,-1),arm(t,sx,.74,0,.4,.4,.11*k,o.sleeve||skin,skin,.3,.8,1)];
  return t;
}
function roundShield(a,c,rim){var g=grp(-.09,0,-.04,a.hand);var d=cyl(.34,.34,.06,c,0,0,0,g,10);d.rotation.x=Math.PI/2;var r=ring(.33,.03,rim,0,0,-.03,g);ball(.08,rim,0,0,-.07,g);g.rotation.x=-.4;}

function quadLegs(rig,b,w,y,z0,z1,r,c,paw){
  [[-w,z0,0],[w,z0,Math.PI],[-w,z1,Math.PI],[w,z1,0]].forEach(function(q){leg(b,q[0],y,q[1],y*.5,y*.5,r,c,paw,rig,q[2]);});
}
function wing(rig,b,s,c){
  var w=grp(s*.42,1.55,.1,b),pts=[[0,0,0],[.7,.75,.15],[1.9,.55,.45],[1.55,-.05,.6],[1.15,.1,.55],[.95,-.4,.65],[.55,-.15,.5],[.15,-.45,.35]];
  var v=[],P0=pts[0];for(var i=1;i<pts.length-1;i++)[P0,pts[i],pts[i+1]].forEach(function(p){v.push(p[0]*s,p[1],p[2]);});
  var gm=geo('wingm'+s,function(){var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;});
  var key='wing'+c,m=new THREE.Mesh(gm,MATS[key]||(MATS[key]=new THREE.MeshPhongMaterial({color:c,side:THREE.DoubleSide,flatShading:true})));w.add(m);
  [1,2,5].forEach(function(i){bone(w,[0,0,0],[pts[i][0]*s,pts[i][1],pts[i][2]],.05,.015,shade(c,1.5));});rig.wings.push(w);
}

function mobModel(type){
  var d=MOBS[type],c=d.col,g=new THREE.Group(),b=grp(0,0,0,g),rig={g:g,b:b,wings:[],legs:[],arms:[],h:2.1},t,h;
  if(type==='orc'){
    t=humanoid(rig,b,{skin:c,cloth:0x3a2a1e,chest:0x4a3422,sleeve:c,bulk:1.12,hunch:.2});
    face(t,1.1,-.12,c,0xff5030,{ears:.17,tusks:true});bone(t,[0,1.3,-.14],[0,1.36,.1],.06,.04,0x14100c);
    [-1,1].forEach(function(s){blob(t,.17,0x55565a,s*.47,.8,0,1.1,.7,1.1);spike(t,[s*.5,.86,0],[s*.66,1.08,0],.05,0x9a9a92);});
    var strap=box(.09,.75,.04,0x1e140c,0,.52,-.29,t);strap.rotation.z=.7;
    axe(rig.arms[1].hand,.75,.24);
  }else if(type==='brute'){
    t=humanoid(rig,b,{skin:c,cloth:0x3c3022,legs:shade(c,.8),belly:shade(c,1.15),bulk:1.5,hunch:.32});
    blob(t,.36,shade(c,1.15),0,.2,-.1,1.15,1,1);face(t,1.04,-.28,shade(c,.95),0xffb030,{ears:.12,tusks:true});
    [[-.25,.9,.2],[.1,.98,.24],[.32,.82,.22],[0,.7,.3]].forEach(function(q){blob(t,.1,shade(c,.65),q[0],q[1],q[2]);});
    club(rig.arms[1].hand);g.scale.set(1.08,1.08,1.08);rig.h=2.35;
  }else if(type==='goblin'){
    t=humanoid(rig,b,{skin:c,cloth:0x4a3420,legs:c,chest:0x5a4028,bulk:.82,hunch:.38});
    h=face(t,1.14,-.16,c,0xffd030,{ears:.42,nose:.2});h.scale.set(1.2,1.2,1.2);
    blade(rig.arms[1].hand,.42,.09,0x8a8e94);box(.3,.3,.18,0x3a2a1a,.05,.45,.3,t);
    g.scale.set(.74,.74,.74);rig.h=1.75;
  }else if(type==='skeleton'){
    var bn=c,dk=shade(c,.62);
    [-1,1].forEach(function(s,i){leg(b,s*.15,.94,0,.46,.46,.06,bn,dk,rig,i*Math.PI);});
    t=grp(0,.94,0,b);t.rotation.x=-.12;blob(t,.17,dk,0,0,0,1.4,.6,.9);bone(t,[0,0,.04],[0,.92,.02],.05,.045,bn);
    [.34,.47,.6,.73].forEach(function(y,i){var r=ring(.19+i*.022,.03,bn,0,y,-.02,t);r.rotation.x=Math.PI/2;r.scale.y=.75;});
    bone(t,[-.36,.8,0],[.36,.8,0],.045,.045,bn);
    h=grp(0,1.08,-.05,t);blob(h,.21,bn,0,.03,0,1,1.05,1.05);box(.2,.08,.16,dk,0,-.19,-.07,h);for(var i=-3;i<4;i++)box(.018,.05,.02,bn,i*.028,-.13,-.19,h);
    [-1,1].forEach(function(s){blob(h,.062,0x0c0806,s*.075,.02,-.17,1,1,.6);ball(.022,0x6ae0ff,s*.075,.02,-.215,h,true);});
    box(.035,.05,.03,0x1a100a,0,-.06,-.2,h);
    rig.arms=[arm(t,-.36,.8,0,.4,.4,.05,bn,bn,.3,.9,-1),arm(t,.36,.8,0,.4,.4,.05,bn,bn,.3,.8,1)];
    blade(rig.arms[1].hand,.75,.09,0x8a6a54);roundShield(rig.arms[0],0x4a3420,0x6a625a);
  }else if(type==='sorcerer'){
    var robe=c,trim=0x8a6a2a,skin=0xb4a896;
    bone(b,[0,.04,0],[0,1.3,0],.56,.25,robe);box(.14,1.16,.04,trim,0,.66,-.42,b).rotation.x=.25;
    t=grp(0,1.2,0,b);bone(t,[0,0,0],[0,.45,0],.24,.32,robe).scale.z=.75;bone(t,[0,-.02,0],[0,.08,0],.27,.27,trim);
    h=face(t,.72,-.08,skin,0xc060ff,{nose:.1});spike(h,[0,-.14,-.14],[0,-.62,-.2],.13,0x9a968c);
    var hood=mesh(geo('shood',function(){return new THREE.SphereGeometry(.34,10,8,Math.PI*1.78,Math.PI*1.44,0,Math.PI*.68);}),shade(robe,.75),0,.77,-.04,t);hood.material=new THREE.MeshPhongMaterial({color:shade(robe,.75),side:THREE.DoubleSide,flatShading:true});hood.userData.own=1;
    spike(t,[0,.98,.08],[0,1.22,.4],.2,shade(robe,.75));
    blob(t,.3,shade(robe,.75),0,.46,0,1.25,.4,.9);
    rig.arms=[arm(t,-.34,.4,0,.34,.36,.12,robe,skin,.35,1,-1),arm(t,.34,.4,0,.34,.36,.12,robe,skin,.35,.9,1)];
    var st=staff(rig.arms[1].hand,0xb050ff);st.rotation.x=-1.2;rig.caster=true;rig.h=2.5;
  }else if(type==='wolf'){
    var f2=shade(c,1.35);
    bone(b,[0,.82,.45],[0,.9,-.3],.25,.34,c);blob(b,.34,c,0,.9,-.3);blob(b,.26,c,0,.82,.45);blob(b,.24,f2,0,.76,-.34,1,1,1.2);
    bone(b,[0,.98,-.4],[0,1.2,-.72],.24,.16,c);for(var j=0;j<6;j++)spike(b,[0,1.16-j*.035,-.55+j*.2],[0,1.36-j*.045,-.4+j*.2],.07,shade(c,.7));
    h=grp(0,1.22,-.78,b);blob(h,.19,c,0,0,0,1,.95,1);bone(h,[0,-.02,-.08],[0,-.08,-.44],.12,.065,c);blob(h,.05,0x0c0806,0,-.06,-.45);bone(h,[0,-.14,-.06],[0,-.22,-.36],.08,.04,f2);
    [-1,1].forEach(function(s){ball(.03,0xffb020,s*.09,.05,-.155,h,true);spike(h,[s*.11,.11,.02],[s*.17,.38,.06],.07,c);spike(h,[s*.05,-.09,-.38],[s*.05,-.19,-.38],.02,0xe8e0c8);});
    bone(b,[0,.88,.6],[0,.7,1],.11,.09,c);spike(b,[0,.7,1],[0,.58,1.38],.09,shade(c,.8));
    quadLegs(rig,b,.2,.76,-.38,.46,.085,c,shade(c,.6));rig.h=1.75;
  }else if(type==='mimic'){
    box(1.2,.55,.85,c,0,.35,0,b);var lid=grp(0,.62,.42,b);var lm=cyl(.43,.43,1.2,c,0,0,-.42,lid,10);lm.rotation.z=Math.PI/2;lid.rotation.x=.55;rig.lid=lid;
    for(var k=-3;k<4;k++){spike(b,[k*.16,.62,-.4],[k*.165,.84+(k%2)*.05,-.42],.045,0xd8cfae);spike(lid,[k*.16,-.06,-.8],[k*.165,-.3-(k%2)*.05,-.8],.045,0xd8cfae);}
    [-.45,.45].forEach(function(x){box(.1,.58,.88,0x6a5a34,x,.35,0,b);});bone(b,[0,.6,-.2],[0,.5,-.7],.13,.1,0x7a2a30);bone(b,[0,.5,-.7],[0,.22,-.92],.1,.04,0x7a2a30);
    [-1,1].forEach(function(s){ball(.055,0xffa020,s*.22,.42,-.8,lid,true);});
    [-1,1].forEach(function(s){bone(b,[s*.55,.3,-.3],[s*.85,.02,-.55],.08,.03,0x3a2414);bone(b,[s*.55,.3,.3],[s*.85,.02,.5],.08,.03,0x3a2414);});rig.h=1.6;
  }else if(type==='minotaur'){
    t=humanoid(rig,b,{skin:c,cloth:0x3a2818,legs:shade(c,.7),bulk:1.45,hunch:.18});
    blob(t,.3,shade(c,.75),0,.86,.14,1.5,.9,1);
    h=grp(0,1.14,-.2,t);blob(h,.28,c,0,.02,0,1.05,1.05,1);bone(h,[0,-.04,-.12],[0,-.22,-.46],.2,.13,shade(c,1.2));blob(h,.135,0x6a4a40,0,-.23,-.47,1.1,.8,.6);
    [-1,1].forEach(function(s){ball(.04,0xff3020,s*.14,.07,-.24,h,true);ball(.03,0x140806,s*.06,-.22,-.55,h);
      bone(h,[s*.2,.14,0],[s*.52,.24,-.02],.085,.06,0xc8bc9c);spike(h,[s*.52,.24,-.02],[s*.58,.58,-.14],.06,0xc8bc9c);spike(h,[s*.25,.02,.04],[s*.46,-.06,.1],.07,shade(c,.8));});
    var nr=ring(.085,.022,0xa8843c,0,-.32,-.52,h);
    axe(rig.arms[1].hand,1.2,.36,true);g.scale.set(1.12,1.12,1.12);rig.h=2.5;
  }else if(type==='warlord'){
    t=humanoid(rig,b,{skin:c,cloth:0x2a2420,chest:0x45464c,legs:0x34343a,sleeve:c,bulk:1.32,hunch:.14});
    var cape=box(.85,1.35,.06,0x5a1410,0,.12,.36,t);cape.rotation.x=-.16;
    h=face(t,1.12,-.12,c,0xff3010,{ears:.17,tusks:true});
    mesh(geo('whelm',function(){return new THREE.SphereGeometry(.27,10,6,0,6.283,0,Math.PI/2.3);}),0x55565c,0,.05,0,h);box(.05,.2,.06,0x55565c,0,.06,-.26,h);
    [-1,1].forEach(function(s){spike(h,[s*.22,.14,0],[s*.52,.46,-.05],.08,0xc8bc9c);blob(t,.22,0x55565c,s*.56,.82,0,1.15,.75,1.15);spike(t,[s*.6,.9,0],[s*.8,1.2,0],.06,0x9a9a92);spike(t,[s*.66,.86,-.1],[s*.92,1.02,-.16],.05,0x9a9a92);});
    axe(rig.arms[1].hand,1.15,.34,true);rig.h=2.45;
  }else if(type==='tyrant'){ /* a horned giant of cracked basalt with fire underneath */
    var ember=0xff6a10,hot=0xffc030;
    t=humanoid(rig,b,{skin:c,cloth:0x140c0a,legs:c,chest:c,belly:0x3a201a,flap:0x4a1208,bulk:1.5,hunch:.16});
    [[-.2,.66,-.41,.5],[.18,.54,-.4,-.6],[0,.36,-.37,.2],[-.26,.3,-.32,-.4],[.28,.76,-.39,.8]].forEach(function(q){var k=box(.04,.3,.03,ember,q[0],q[1],q[2],t,true);k.rotation.z=q[3];});
    ball(.11,hot,0,.56,-.4,t,true);glow(ember,2.2,0,.6,-.5,t,.55);
    h=face(t,1.14,-.16,c,hot,{tusks:true});h.scale.set(1.25,1.25,1.25);box(.16,.03,.03,ember,0,-.115,-.245,h,true);
    [-1,1].forEach(function(s){bone(h,[s*.18,.14,0],[s*.44,.34,.1],.09,.07,0x0c0808);bone(h,[s*.44,.34,.1],[s*.46,.62,-.06],.07,.04,0x0c0808);spike(h,[s*.46,.62,-.06],[s*.34,.8,-.2],.04,0x0c0808);
      blob(t,.26,0x140c0a,s*.66,.82,0,1.2,.8,1.2);[0,1,2].forEach(function(i){spike(t,[s*(.56+i*.13),.92,.05-i*.06],[s*(.66+i*.18),1.3-i*.1,.05-i*.06],.07,0x3a201a);});
      cone(.1,.34,ember,s*.66,1.08,0,t,6,true);});
    for(var f=-2;f<3;f++)cone(.06,.34-Math.abs(f)*.06,f%2?hot:ember,f*.09,.34-Math.abs(f)*.04,.04,h,6,true);
    var w=grp(0,0,0,rig.arms[1].hand);bone(w,[0,-.3,0],[0,.5,0],.06,.05,0x140c0a);box(.46,1.25,.07,0x2a2224,-.12,1.1,0,w);box(.05,1.25,.09,ember,-.36,1.1,0,w,true);spike(w,[-.12,1.7,0],[-.34,2.05,0],.2,0x2a2224);glow(ember,1.8,-.3,1.2,0,w,.5);w.rotation.set(-1.0,0,-.75);w.position.x=.1;
    glow(ember,4.5,0,1.2,.2,b,.3);g.scale.set(1.2,1.2,1.2);rig.h=2.75;
  }else{ /* dragon */
    var sc=c,bel=0x9a7444;
    bone(b,[0,1,.6],[0,1.2,-.35],.44,.56,sc);blob(b,.56,sc,0,1.2,-.35);blob(b,.45,sc,0,1,.6);blob(b,.45,bel,0,1,-.4,.9,1,1.15);
    var neck=[[0,1.4,-.62],[0,1.82,-.92],[0,2.26,-.94],[0,2.5,-1.12]];
    for(var n=0;n<3;n++){bone(b,neck[n],neck[n+1],.3-n*.055,.26-n*.055,sc);blob(b,.26-n*.055,sc,neck[n+1][0],neck[n+1][1],neck[n+1][2]);spike(b,[0,neck[n][1]+.22,neck[n][2]+.14],[0,neck[n][1]+.45,neck[n][2]+.36],.07,0xc8b48a);}
    h=grp(0,2.54,-1.18,b);blob(h,.23,sc,0,0,0,1,.9,1.1);bone(h,[0,0,-.1],[0,-.06,-.62],.17,.08,sc);bone(h,[0,-.16,-.06],[0,-.3,-.52],.11,.045,bel);
    [-1,1].forEach(function(s){ball(.042,0xffc020,s*.14,.07,-.18,h,true);ball(.025,0x200804,s*.05,-.01,-.65,h);spike(h,[s*.13,.13,.04],[s*.3,.4,.5],.075,0xc8b48a);
      for(var q=0;q<3;q++)spike(h,[s*.07,-.09-q*.012,-.3-q*.11],[s*.07,-.21-q*.012,-.3-q*.11],.022,0xe8e0c8);});
    var tail=[[0,1,.85],[0,.75,1.45],[0,.45,1.95],[0,.34,2.45],[0,.45,2.85]];
    for(var u=0;u<4;u++){bone(b,tail[u],tail[u+1],.3-u*.068,.24-u*.068,sc);blob(b,.23-u*.065,sc,tail[u+1][0],tail[u+1][1],tail[u+1][2]);}
    spike(b,tail[4],[0,.75,3.15],.11,0xc8b48a);
    for(var v=0;v<4;v++)spike(b,[0,1.68-v*.09,-.3+v*.28],[0,1.98-v*.12,-.12+v*.28],.08,0xc8b48a);
    quadLegs(rig,b,.4,.9,-.45,.65,.16,sc,0x2a1410);
    [-1,1].forEach(function(s){wing(rig,b,s,shade(c,.62));});rig.h=3.1;
  }
  if(d.boss)g.scale.multiplyScalar(1.22);
  return rig;
}

/* walking, the raised weapon during a wind-up, and the blow that follows */
function animateMob(e,dt){
  var m=e.md,b=m.b,moved=Math.hypot(e.x-e.px,e.z-e.pz)||0;e.px=e.x;e.pz=e.z;
  e.step=(e.step||0)+moved*(e.t==='wolf'?2.6:3.1);
  e.amp=(e.amp||0)+((moved>dt*.4?1:0)-(e.amp||0))*Math.min(1,dt*9);
  e.strike=Math.max(0,(e.strike||0)-dt);
  var wind=e.wind>0?clamp(1-e.wind/.6,0,1):0,hit=e.strike/.25;
  m.legs.forEach(function(l){l.hip.rotation.x=Math.sin(e.step+l.ph)*.55*e.amp;l.knee.rotation.x=-Math.max(0,Math.cos(e.step+l.ph))*.75*e.amp;});
  m.arms.forEach(function(a,i){
    var x=a.rest+Math.sin(e.step+(i?0:Math.PI))*.3*e.amp,el=a.bend;
    if(i===1||m.caster){
      var top=m.caster?1.5:2.7;
      if(wind){x=a.rest+(top-a.rest)*wind;el=a.bend+(m.caster?-.6:.3)*wind;}
      else if(hit){x=m.caster?a.rest+(1.5-a.rest)*hit:a.rest+(1.3-a.rest)*hit;el=a.bend*(1-hit*.8);}
    }
    a.sh.rotation.x=x;a.el.rotation.x=el;
  });
  b.position.y=Math.abs(Math.cos(e.step))*.05*e.amp+Math.sin(e.ph*2)*.012;
  if(e.t==='mimic'&&e.aggro&&!(e.stun>0))b.position.y+=Math.abs(Math.sin(e.ph*6))*.3;
  /* beasts draw back and then lunge; people lean into the blow */
  b.position.z=(m.arms.length?.0:wind*.25)-hit*(m.arms.length?.18:.55);
  b.rotation.x=m.arms.length?wind*.08-hit*.18:wind*.1-hit*.1;
  b.rotation.z=e.stun>0?.18:0;
  b.scale.setScalar(e.hit>0?1.06:1);
  m.wings.forEach(function(w,k){w.rotation.z=(k?1:-1)*(Math.sin(e.ph*(wind?9:2.5))*.25+wind*.3);});
  if(m.lid)m.lid.rotation.x=e.aggro?.6+Math.sin(e.ph*11)*.45:0;
}

function chestModel(){
  var g=new THREE.Group();
  box(1.2,.55,.85,0x9a5a28,0,.3,0,g);var lid=grp(0,.57,.42,g);var l=cyl(.43,.43,1.2,0xb06a30,0,0,-.42,lid,10);l.rotation.z=Math.PI/2;
  [-.45,.45].forEach(function(x){box(.11,.58,.88,0xa8843c,x,.3,0,g);});box(.22,.24,.1,0xa8843c,0,.48,-.43,g);
  g.userData.lid=lid;return g;
}
function textSprite(text){
  var c=document.createElement('canvas');c.width=512;c.height=96;var x=c.getContext('2d');x.font='700 46px Palatino,Georgia,serif';x.textAlign='center';x.textBaseline='middle';
  var w=Math.min(500,x.measureText(text).width+48);x.fillStyle='rgba(30,20,14,.85)';x.fillRect(256-w/2,14,w,68);x.fillStyle='#f6e2b0';x.fillText(text,256,50,480);
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,fog:false}));sp.scale.set(6.4,1.2,1);sp.renderOrder=8;sp.userData.tex=1;return sp;
}
function lootModel(rarity){
  var g=new THREE.Group(),c=[0x8a6a3a,0x4a7ab0,0xa84a8a][rarity];ball(.3,c,0,.28,0,g).scale.y=.85;cone(.14,.24,c,0,.6,0,g,7).rotation.x=Math.PI;ring(.09,.03,0xa8843c,0,.54,0,g).rotation.x=Math.PI/2;
  glow([0xffe0a0,0x70c0ff,0xff80d0][rarity],1.5,0,.35,0,g,.6);return g;
return g;
}
