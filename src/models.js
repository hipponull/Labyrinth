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

function eyes(p,y,z,s,gap){[-1,1].forEach(function(k){ball(.09*s,0xd8a020,k*gap,y,z,p,true);box(.025*s,.11*s,.03,0x140a04,k*gap,y,z-.09*s,p,true);});}
function brows(p,y,z,gap){[-1,1].forEach(function(k){var b=box(.22,.055,.05,0x2a1a1a,k*gap,y,z,p);b.rotation.z=k*.35;});}
function evil(p,y,z,gap,c){[-1,1].forEach(function(k){ball(.07,c,k*gap,y,z,p,true).scale.set(1.3,.7,1);});}

/* monsters also face -z */
function mobModel(type){
  var d=MOBS[type],c=d.col,g=new THREE.Group(),b=grp(0,0,0,g),parts={g:g,b:b,wings:[],h:1.6};
  if(type==='slime'||type==='ooze'){
    var j=mesh(geo('jel',function(){return new THREE.SphereGeometry(.75,14,10);}),c,0,.6,0,b);j.material=new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.85});j.scale.y=.82;
    evil(b,.78,-.68,.24,0xfff080);box(.36,.05,.05,0x10201a,0,.48,-.73,b);
    if(type==='ooze'){var cr=hatModel('crown',c);cr.position.y=1.17;cr.scale.set(1.5,1.5,1.5);b.add(cr);}
  }else if(type==='fungus'){
    cyl(.34,.46,.8,0xf2e4c8,0,.45,0,b);var cp=mesh(geo('mcap',function(){return new THREE.SphereGeometry(.8,14,8,0,6.283,0,Math.PI/2);}),c,0,.8,0,b);cp.scale.y=.75;cyl(.78,.78,.05,0xf2e4c8,0,.8,0,b,14);
    [[0,1.4,0],[.45,1.15,-.45],[-.5,1.15,.2],[.3,1.15,.55]].forEach(function(p){ball(.13,0xffffff,p[0],p[1],p[2],b).scale.y=.55;});evil(b,.55,-.42,.16,0xffb040);brows(b,.68,-.46,.17);
  }else if(type==='bat'){
    ball(.42,c,0,1.3,0,b);evil(b,1.38,-.4,.15,0xff5040);[-1,1].forEach(function(s){cone(.11,.28,c,s*.24,1.72,0,b,4);var w=grp(s*.34,1.34,0,b);var m=cone(.3,.85,shade(c,.7),s*.4,0,0,w,3);m.rotation.z=-s*Math.PI/2;m.scale.z=.12;parts.wings.push(w);cone(.035,.13,0xffffff,s*.09,1.13,-.38,b,4).rotation.x=Math.PI;});parts.h=2;
  }else if(type==='goblin'){
    cyl(.24,.34,.6,0x8a6a4a,0,.55,0,b,7);ball(.36,c,0,1.13,0,b);[-1,1].forEach(function(s){var e=cone(.13,.55,c,s*.55,1.22,0,b,4);e.rotation.z=-s*1.45;box(.16,.3,.18,c,s*.15,.15,0,b);box(.12,.45,.14,c,s*.38,.62,0,b);});
    evil(b,1.2,-.34,.13,0xffe040);ball(.09,shade(c,.8),0,1.08,-.38,b);box(.24,.04,.04,0x2a3a1a,0,.96,-.33,b);
    var cl=cyl(.13,.06,.7,0x5a3a22,.5,.72,-.2,b,7);cl.rotation.x=-.5;ball(.15,0x5a3a22,.5,1.02,-.36,b);
  }else if(type==='wraith'){
    var gm=new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.72,emissive:0x10142a});
    var h=mesh(geo('gh',function(){return new THREE.SphereGeometry(.55,14,10);}),c,0,1.25,0,b);h.material=gm;
    var s1=mesh(geo('ghs',function(){return new THREE.CylinderGeometry(.55,.68,.8,14,1,true);}),c,0,.85,0,b);s1.material=gm;
    for(var i=0;i<7;i++){var a=i/7*6.283;var t=cone(.17,.34,c,Math.cos(a)*.52,.3,Math.sin(a)*.52,b,6);t.rotation.x=Math.PI;t.material=gm;}
    var hood=mesh(geo('wh',function(){return new THREE.SphereGeometry(.6,12,8,0,6.283,0,Math.PI/1.8);}),0x242438,0,1.34,.08,b);hood.rotation.x=.3;ball(.36,0x0c0c16,0,1.25,-.28,b,true);evil(b,1.3,-.64,.13,0x8affe0);parts.h=2.1;
  }else if(type==='imp'){
    ball(.4,c,0,.7,0,b).scale.set(1,1.15,.9);ball(.34,c,0,1.32,0,b);evil(b,1.38,-.31,.13,0xffe040);[-1,1].forEach(function(s){var h=cone(.08,.3,0xf6e2b0,s*.2,1.68,0,b,5);h.rotation.z=-s*.35;box(.14,.34,.16,c,s*.18,.18,0,b);var w=grp(s*.3,1,.2,b);var m=cone(.25,.7,shade(c,.6),s*.33,0,0,w,3);m.rotation.z=-s*1.4;m.scale.z=.12;parts.wings.push(w);});
    ball(.16,0xffa030,0,1,-.6,b,true);glow(0xff7a2a,1.3,0,1,-.6,b);parts.h=2;
  }else if(type==='mimic'){
    box(1.2,.55,.85,c,0,.35,0,b);var lid=grp(0,.62,.42,b);var lm=cyl(.43,.43,1.2,c,0,0,-.42,lid,10);lm.rotation.z=Math.PI/2;lid.rotation.x=.55;parts.lid=lid;
    for(var k=-2;k<3;k++){cone(.08,.2,0xffffff,k*.22,.7,-.42,b,4);cone(.08,.2,0xffffff,k*.22,-.14,-.82,lid,4).rotation.x=Math.PI;}
    [-.45,.45].forEach(function(x){box(.1,.58,.88,0xa8843c,x,.35,0,b);});var tn=box(.3,.1,.5,0xff6a8a,0,.58,-.5,b);eyes(lid,.45,-.6,1.2,.25);
  }else if(type==='minotaur'){
    [-1,1].forEach(function(s){box(.34,.8,.4,shade(c,.7),s*.3,.4,0,b);box(.38,.18,.5,0x201410,s*.3,.09,-.05,b);box(.3,.95,.34,c,s*.85,1.35,0,b);ball(.2,c,s*.85,.85,0,b);var h=cone(.13,.7,0xe8dcc0,s*.55,2.85,-.1,b,7);h.rotation.z=-s*1.0;});
    cyl(.68,.45,1.15,c,0,1.4,0,b,9);box(1,.2,.7,0x4a3222,0,.86,0,b);ball(.46,c,0,2.4,-.1,b);box(.4,.34,.4,shade(c,1.25),0,2.25,-.52,b);ring(.13,.035,0xa8843c,0,2.1,-.74,b);evil(b,2.52,-.52,.18,0xff4030);
    cyl(.07,.07,1.8,0x5a3a22,1,1.4,-.35,b,7);box(.7,.55,.09,0xc0c8d4,1,2.2,-.35,b);parts.h=3.3;
  }else if(type==='dragon'){
    var bb=ball(.75,c,0,.95,.1,b);bb.scale.set(1,1.1,1);ball(.55,0xf6d28a,0,.85,-.32,b).scale.set(.9,1.1,.8);ball(.48,c,0,2,-.25,b);ball(.27,c,0,1.88,-.68,b).scale.set(1.2,.8,1.2);
    evil(b,2.18,-.69,.2,0xffd030);[-1,1].forEach(function(s){cone(.11,.4,0xf6e2b0,s*.25,2.5,-.15,b,6);var w=grp(s*.6,1.4,.35,b);var m=cone(.55,1.2,shade(c,.7),s*.6,.1,0,w,3);m.rotation.z=-s*1.35;m.scale.z=.12;parts.wings.push(w);box(.35,.3,.55,c,s*.42,.16,-.15,b);ball(.04,0x301008,s*.12,1.94,-.99,b,true);});
    var tl=cone(.3,1.4,c,0,.55,1.2,b,7);tl.rotation.x=1.85;parts.h=3;
  }
  if(d.boss)g.scale.set(1.25,1.25,1.25);
  return parts;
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
