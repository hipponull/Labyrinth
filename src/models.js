/* ---------- low-poly models built from primitives ---------- */
var MATS={},GEOS={};
function mat(c,glow){var k=c+(glow?'g':'');return MATS[k]||(MATS[k]=glow?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshLambertMaterial({color:c}));}
function geo(k,fn){return GEOS[k]||(GEOS[k]=fn());}
function mesh(g,c,x,y,z,parent,glow){var m=new THREE.Mesh(g,mat(c,glow));m.position.set(x||0,y||0,z||0);if(parent)parent.add(m);return m;}
function ball(r,c,x,y,z,p,glow){return mesh(geo('s'+r,function(){return new THREE.SphereGeometry(r,10,8);}),c,x,y,z,p,glow);}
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

/* the weapon hangs from a pivot so it can swing; local -z is forward */
function weapon(cls,color){
  var g=new THREE.Group();
  if(cls==='knight'){box(.1,1.05,.04,0xdfe6f0,0,.68,0,g);cone(.07,.2,0xdfe6f0,0,1.3,0,g,4);box(.4,.09,.1,0xf2c53d,0,.14,0,g);cyl(.05,.05,.28,0x6a4a2a,0,0,0,g);}
  else if(cls==='wizard'){cyl(.05,.06,1.3,0x8a5a34,0,.35,0,g);ball(.15,0xb89aff,0,1.07,0,g,true);glow(0x9a7aff,.8,0,1.07,0,g);}
  else if(cls==='ranger'){var b=mesh(geo('bow',function(){return new THREE.TorusGeometry(.55,.045,6,16,Math.PI*1.1);}),0x9a6a3a,0,.2,0,g);b.rotation.set(0,Math.PI/2,-Math.PI*.55);box(.012,1.06,.012,0xf0f0f0,0,.2,.1,g);}
  else if(cls==='rogue'){box(.08,.55,.03,0xcfd8e8,0,.4,0,g);cone(.055,.14,0xcfd8e8,0,.75,0,g,4);box(.22,.06,.08,color,0,.11,0,g);cyl(.045,.045,.2,0x2a2a3a,0,0,0,g);}
  else if(cls==='bard'){var bd=ball(.3,0xd08a40,0,.18,0,g);bd.scale.set(1,1.15,.45);ball(.09,0x3a2414,0,.2,-.13,g);box(.09,.7,.06,0x6a4226,0,.72,0,g);box(.16,.16,.07,0x6a4226,0,1.1,0,g);}
  else{var p=cyl(.14,.14,.65,0xe8c08a,0,.55,0,g);cyl(.05,.05,.95,0x8a5a34,0,.45,0,g);}
  return g;
}

function hatModel(id,color){
  var g=new THREE.Group();
  if(id==='crown'){cyl(.27,.25,.16,0xf2c53d,0,.08,0,g,8);for(var i=0;i<5;i++){var a=i/5*6.283;cone(.07,.18,0xf2c53d,Math.cos(a)*.22,.24,Math.sin(a)*.22,g,5);}ball(.05,0xd9485f,0,.09,-.27,g,true);}
  else if(id==='duck'){var b=ball(.22,0xffd83d,0,.17,0,g);b.scale.set(1,.8,1.25);ball(.14,0xffd83d,0,.38,-.16,g);var bk=cone(.07,.16,0xff8a2a,0,.36,-.32,g,6);bk.rotation.x=-Math.PI/2;ball(.025,0x222222,-.07,.43,-.26,g);ball(.025,0x222222,.07,.43,-.26,g);}
  else if(id==='cake'){cyl(.3,.3,.2,0xf6c9a0,0,.1,0,g);cyl(.31,.31,.07,0xff8ac0,0,.22,0,g);for(var j=-1;j<2;j++){cyl(.025,.025,.18,0x5ab0e0,j*.12,.34,0,g,6);ball(.04,0xffd83d,j*.12,.46,0,g,true);}}
  else if(id==='leaf'){cyl(.02,.02,.28,0x3fae6a,0,.14,0,g,5);var l=ball(.13,0x6ad06a,-.12,.3,0,g);l.scale.set(1.2,.35,.7);l.rotation.z=-.5;var r=ball(.13,0x6ad06a,.12,.3,0,g);r.scale.set(1.2,.35,.7);r.rotation.z=.5;}
  else if(id==='halo'){var h=ring(.26,.035,0xffe27a,0,.38,0,g,true);h.rotation.x=Math.PI/2-.15;glow(0xffe27a,1,0,.38,0,g,.5);}
  else if(id==='party'){cone(.22,.55,color,0,.26,0,g);ball(.08,0xffffff,0,.56,0,g);ring(.21,.03,0xffd83d,0,.02,0,g).rotation.x=Math.PI/2;}
  else if(id==='teapot'){var t=ball(.34,0x5ab0e0,0,.12,0,g);t.scale.y=.8;ball(.07,0xf2c53d,0,.42,0,g);var s=cyl(.04,.08,.36,0x5ab0e0,.36,.18,0,g);s.rotation.z=-.9;ring(.14,.035,0x5ab0e0,-.35,.14,0,g);}
  return g;
}

/* returns {g, legs, arms, wpn, head}; the hero faces -z */
function heroModel(c){
  var R=byId(RACES,c.race),g=new THREE.Group(),body=grp(0,0,0,g),col=c.color,dark=shade(col,.6),skin=R.skin,legs=[],arms=[];
  [-1,1].forEach(function(s){var l=grp(s*.17,.55,0,body);box(.2,.55,.22,dark,0,-.27,0,l);box(.24,.13,.34,0x4a3222,0,-.52,-.05,l);legs.push(l);});
  var torso=cyl(.3,.4,.7,col,0,.88,0,body,8);
  cyl(.37,.385,.12,0x4a3222,0,.68,0,body,8);box(.14,.1,.04,0xf2c53d,0,.68,-.375,body);
  [-1,1].forEach(function(s){var a=grp(s*.4,1.14,0,body);var u=box(.17,.55,.19,col,s*.03,-.24,0,a);ball(.11,skin,s*.03,-.55,0,a);a.rotation.z=s*.12;arms.push(a);});
  var head=grp(0,1.55,0,body);
  var hd=ball(.34,skin,0,0,0,head);
  [-1,1].forEach(function(s){ball(.05,0x222233,s*.12,.04,-.31,head);ball(.018,0xffffff,s*.11,.062,-.352,head,true);});
  if(R.id!=='frogfolk'&&R.id!=='catfolk')ball(.05,shade(skin,.85),0,-.05,-.34,head);
  var hair=shade(col,.5);
  if(R.id==='human'){var h=ball(.36,0x6a4020,0,.07,.07,head);h.scale.set(1,.95,.95);}
  if(R.id==='elf'){[-1,1].forEach(function(s){var e=cone(.08,.34,skin,s*.42,.05,0,head,5);e.rotation.z=-s*1.25;});var h2=ball(.36,0xf0d070,0,.07,.08,head);box(.5,.55,.16,0xf0d070,0,-.18,.26,head);}
  if(R.id==='dwarf'){var bd=cone(.3,.55,0xb8502a,0,-.38,-.2,head,7);bd.rotation.x=Math.PI+.35;ball(.09,0xb8502a,-.12,-.13,-.3,head);ball(.09,0xb8502a,.12,-.13,-.3,head);var h3=ball(.36,0xb8502a,0,.07,.08,head);}
  if(R.id==='halfling'){for(var i=0;i<9;i++){var a=i/9*6.283;ball(.14,0x8a5a2a,Math.cos(a)*.24,.22,Math.sin(a)*.2+.08,head);}ball(.18,0x8a5a2a,0,.3,.06,head);}
  if(R.id==='catfolk'){[-1,1].forEach(function(s){cone(.14,.26,skin,s*.2,.34,0,head,4);cone(.07,.14,0xff9ab0,s*.2,.32,-.06,head,4);[0,.07].forEach(function(dy){box(.24,.012,.012,0xffffff,s*.26,-.06-dy,-.3,head,true);});});ball(.11,0xfff0dc,0,-.09,-.27,head);ball(.035,0xd9607a,0,-.05,-.37,head);
    var tail=cyl(.05,.08,.8,skin,0,.75,.55,body,6);tail.rotation.x=.9;}
  if(R.id==='frogfolk'){head.children.length=1;hd.scale.set(1.2,.85,1);[-1,1].forEach(function(s){ball(.14,skin,s*.2,.26,-.08,head);ball(.1,0xffffff,s*.2,.29,-.18,head);ball(.05,0x222233,s*.2,.29,-.27,head);});box(.42,.035,.03,0x2a6a3a,0,-.1,-.32,head);ball(.2,0xd8f0a0,0,.78,-.2,body).scale.set(1.1,1.3,.8);}
  if(R.id==='mushling'){var cap=mesh(geo('cap',function(){return new THREE.SphereGeometry(.6,12,8,0,6.283,0,Math.PI/2);}),col,0,.12,0,head);cap.scale.y=.75;[[0,.55,0],[.35,.38,-.3],[-.38,.36,.15],[.2,.38,.4]].forEach(function(p){ball(.09,0xffffff,p[0],p[1],p[2],head).scale.y=.6;});cyl(.58,.58,.04,0xf6ead2,0,.12,0,head,12);}
  if(R.id==='dragonkin'){[-1,1].forEach(function(s){var h4=cone(.09,.35,0xf6e2b0,s*.2,.34,.08,head,6);h4.rotation.set(.5,0,-s*.3);var w=cone(.34,.75,shade(skin,.75),s*.45,1.2,.38,body,3);w.rotation.set(.4,0,-s*1.1);w.scale.z=.15;});
    var sn=ball(.16,skin,0,-.1,-.28,head);sn.scale.set(1.1,.8,1.2);var t2=cone(.16,.9,skin,0,.6,.6,body,6);t2.rotation.x=1.9;}
  if(R.id==='mushling'&&!c.hat){}
  else if(c.hat){var hm=hatModel(c.hat,col);hm.position.y=.27;head.add(hm);}
  else{
    if(c.cls==='knight'){var hel=mesh(geo('helm',function(){return new THREE.SphereGeometry(.38,12,8,0,6.283,0,Math.PI/2.1);}),0xc8d0dc,0,.06,0,head);box(.06,.2,.55,0xc8d0dc,0,.34,0,head);var pl=ball(.13,col,0,.52,.14,head);pl.scale.set(.6,1,1.6);}
    if(c.cls==='wizard'){cyl(.55,.55,.04,dark,0,.24,0,head,14);var wh=cone(.31,.75,dark,0,.62,.03,head);wh.rotation.x=.14;ball(.06,0xffe27a,0,.5,-.24,head,true);}
    if(c.cls==='ranger'){var hood=mesh(geo('hood',function(){return new THREE.SphereGeometry(.4,12,8,0,6.283,0,Math.PI/2.2);}),0x2f7a4a,0,.05,.04,head);cone(.2,.4,0x2f7a4a,0,.12,.36,head,7).rotation.x=2.1;}
    if(c.cls==='rogue'){box(.7,.13,.1,0x2a2a3a,0,.04,-.27,head);[-1,1].forEach(function(s){ball(.04,0xffffff,s*.12,.04,-.33,head,true);});var bn=ball(.36,col,0,.12,.05,head);bn.scale.y=.75;}
    if(c.cls==='bard'){var hb=cyl(.3,.45,.16,col,0,.31,0,head,12);hb.rotation.z=.12;var fe=cone(.09,.6,0xffffff,.3,.6,.05,head,5);fe.rotation.z=-.7;fe.scale.z=.3;}
    if(c.cls==='baker'){cyl(.27,.27,.3,0xffffff,0,.4,0,head,12);[-.16,0,.16].forEach(function(x){ball(.18,0xffffff,x,.6,0,head);});}
  }
  if(c.cls==='knight'){var sh=cyl(.34,.34,.08,col,-.1,-.38,-.18,arms[0],6);sh.rotation.x=Math.PI/2;ball(.09,0xf2c53d,-.1,-.38,-.25,arms[0]);}
  if(c.cls==='baker'){box(.44,.55,.05,0xffffff,0,.78,-.37,body);}
  if(c.cls==='ranger'){var q=cyl(.11,.11,.6,0x8a5a34,.18,1.05,.36,body,7);q.rotation.z=-.5;}
  var wpn=weapon(c.cls,col);wpn.position.set(.05,-.55,-.08);wpn.rotation.x=-.45;arms[1].add(wpn);
  body.scale.set(R.w,R.h,R.w);
  return {g:g,body:body,legs:legs,arms:arms,wpn:wpn,head:head,eye:1.62*R.h};
}

function eyes(p,y,z,s,gap){[-1,1].forEach(function(k){ball(.11*s,0xffffff,k*gap,y,z,p,true);ball(.055*s,0x141420,k*gap,y,z-.09*s,p,true);});}
function brows(p,y,z,gap){[-1,1].forEach(function(k){var b=box(.22,.055,.05,0x2a1a1a,k*gap,y,z,p);b.rotation.z=k*.35;});}

/* monsters also face -z */
function mobModel(type){
  var d=MOBS[type],c=d.col,g=new THREE.Group(),b=grp(0,0,0,g),parts={g:g,b:b,wings:[],h:1.6};
  if(type==='jelly'||type==='king'){
    var j=mesh(geo('jel',function(){return new THREE.SphereGeometry(.75,14,10);}),c,0,.6,0,b);j.material=new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.85});j.scale.y=.82;
    eyes(b,.78,-.66,1.2,.24);box(.3,.05,.05,0x20402a,0,.48,-.73,b);
    if(type==='king'){var cr=hatModel('crown',c);cr.position.y=1.17;cr.scale.set(1.5,1.5,1.5);b.add(cr);}
  }else if(type==='shroom'){
    cyl(.34,.46,.8,0xf2e4c8,0,.45,0,b);var cp=mesh(geo('mcap',function(){return new THREE.SphereGeometry(.8,14,8,0,6.283,0,Math.PI/2);}),c,0,.8,0,b);cp.scale.y=.75;cyl(.78,.78,.05,0xf2e4c8,0,.8,0,b,14);
    [[0,1.4,0],[.45,1.15,-.45],[-.5,1.15,.2],[.3,1.15,.55]].forEach(function(p){ball(.13,0xffffff,p[0],p[1],p[2],b).scale.y=.55;});eyes(b,.55,-.4,1,.16);brows(b,.72,-.46,.17);
  }else if(type==='bat'){
    ball(.42,c,0,1.3,0,b);eyes(b,1.38,-.37,1,.15);[-1,1].forEach(function(s){cone(.11,.28,c,s*.24,1.72,0,b,4);var w=grp(s*.34,1.34,0,b);var m=cone(.3,.85,shade(c,.7),s*.4,0,0,w,3);m.rotation.z=-s*Math.PI/2;m.scale.z=.12;parts.wings.push(w);cone(.035,.13,0xffffff,s*.09,1.13,-.38,b,4).rotation.x=Math.PI;});parts.h=2;
  }else if(type==='goblin'){
    cyl(.24,.34,.6,0x8a6a4a,0,.55,0,b,7);ball(.36,c,0,1.13,0,b);[-1,1].forEach(function(s){var e=cone(.13,.55,c,s*.55,1.22,0,b,4);e.rotation.z=-s*1.45;box(.16,.3,.18,c,s*.15,.15,0,b);box(.12,.45,.14,c,s*.38,.62,0,b);});
    eyes(b,1.2,-.31,1,.13);ball(.09,shade(c,.8),0,1.08,-.38,b);box(.24,.04,.04,0x2a3a1a,0,.96,-.33,b);
    var so=box(.18,.6,.16,0xff6a8a,.5,.55,-.15,b);box(.2,.1,.18,0xffffff,.5,.66,-.15,b);box(.18,.16,.34,0xff6a8a,.5,.24,-.24,b);
  }else if(type==='ghost'){
    var gm=new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:.72,emissive:0x334466});
    var h=mesh(geo('gh',function(){return new THREE.SphereGeometry(.55,14,10);}),c,0,1.25,0,b);h.material=gm;
    var s1=mesh(geo('ghs',function(){return new THREE.CylinderGeometry(.55,.68,.8,14,1,true);}),c,0,.85,0,b);s1.material=gm;
    for(var i=0;i<7;i++){var a=i/7*6.283;var t=cone(.17,.34,c,Math.cos(a)*.52,.3,Math.sin(a)*.52,b,6);t.rotation.x=Math.PI;t.material=gm;}
    [-1,1].forEach(function(s){ball(.09,0x202040,s*.18,1.32,-.5,b,true);ball(.08,0xff9ab8,s*.34,1.14,-.45,b,true).scale.set(1,.6,.3);});ball(.07,0x202040,0,1.1,-.53,b,true);parts.h=2;
  }else if(type==='teapot'){
    var t2=ball(.6,c,0,.75,0,b);t2.scale.y=.85;cyl(.3,.3,.1,0xffffff,0,1.27,0,b);ball(.12,0xf2c53d,0,1.42,0,b);var sp=cyl(.08,.15,.75,c,0,.92,-.7,b);sp.rotation.x=-.9;ring(.27,.07,c,0,.8,.65,b).rotation.y=Math.PI/2;
    eyes(b,.9,-.55,1,.3);brows(b,1.08,-.56,.3);[-1,1].forEach(function(s){ball(.15,0x3a6a8a,s*.28,.16,0,b);});parts.h=1.8;
  }else if(type==='mimic'){
    box(1.2,.55,.85,c,0,.35,0,b);var lid=grp(0,.62,.42,b);var lm=cyl(.43,.43,1.2,c,0,0,-.42,lid,10);lm.rotation.z=Math.PI/2;lid.rotation.x=.55;parts.lid=lid;
    for(var k=-2;k<3;k++){cone(.08,.2,0xffffff,k*.22,.7,-.42,b,4);cone(.08,.2,0xffffff,k*.22,-.14,-.82,lid,4).rotation.x=Math.PI;}
    [-.45,.45].forEach(function(x){box(.1,.58,.88,0xf2c53d,x,.35,0,b);});var tn=box(.3,.1,.5,0xff6a8a,0,.58,-.5,b);eyes(lid,.45,-.6,1.2,.25);
  }else if(type==='goose'){
    var bd=ball(.72,c,0,.95,.15,b);bd.scale.set(.9,.85,1.25);var nk=cyl(.17,.24,1.1,c,0,1.65,-.55,b);nk.rotation.x=-.25;ball(.3,c,0,2.25,-.72,b);
    var bk=cone(.15,.5,0xff8a2a,0,2.18,-1.18,b,6);bk.rotation.x=-Math.PI/2;eyes(b,2.34,-.96,.9,.14);brows(b,2.5,-.98,.14);
    [-1,1].forEach(function(s){var w=grp(s*.6,1.1,.1,b);var m=ball(.5,0xe0e4ec,s*.12,0,.1,w);m.scale.set(.25,.7,1.2);parts.wings.push(w);cyl(.06,.06,.55,0xff8a2a,s*.25,.28,0,b,6);box(.3,.07,.4,0xff8a2a,s*.25,.04,-.1,b);});
    var cr2=hatModel('party',0xd9485f);cr2.position.set(0,2.48,-.68);b.add(cr2);cone(.3,.6,c,0,1.2,1.15,b,6).rotation.x=1.2;parts.h=3.3;
  }else if(type==='dragon'){
    var bb=ball(.75,c,0,.95,.1,b);bb.scale.set(1,1.1,1);ball(.55,0xf6d28a,0,.85,-.32,b).scale.set(.9,1.1,.8);ball(.48,c,0,2,-.25,b);ball(.27,c,0,1.88,-.68,b).scale.set(1.2,.8,1.2);
    eyes(b,2.18,-.65,1.1,.2);[-1,1].forEach(function(s){cone(.11,.4,0xf6e2b0,s*.25,2.5,-.15,b,6);var w=grp(s*.6,1.4,.35,b);var m=cone(.55,1.2,shade(c,.7),s*.6,.1,0,w,3);m.rotation.z=-s*1.35;m.scale.z=.12;parts.wings.push(w);box(.35,.3,.55,c,s*.42,.16,-.15,b);ball(.04,0x301008,s*.12,1.94,-.99,b,true);});
    var tl=cone(.3,1.4,c,0,.55,1.2,b,7);tl.rotation.x=1.85;cyl(.33,.33,.35,0xffffff,0,2.6,-.2,b);ball(.36,0xffffff,0,2.85,-.2,b).scale.y=.7;parts.h=3.5;
  }
  if(d.boss)g.scale.set(1.25,1.25,1.25);
  return parts;
}

function chestModel(){
  var g=new THREE.Group();
  box(1.2,.55,.85,0x9a5a28,0,.3,0,g);var lid=grp(0,.57,.42,g);var l=cyl(.43,.43,1.2,0xb06a30,0,0,-.42,lid,10);l.rotation.z=Math.PI/2;
  [-.45,.45].forEach(function(x){box(.11,.58,.88,0xf2c53d,x,.3,0,g);});box(.22,.24,.1,0xf2c53d,0,.48,-.43,g);
  g.userData.lid=lid;return g;
}
function snailModel(){
  var g=new THREE.Group();var f=ball(.45,0xc8e08a,0,.3,0,g);f.scale.set(.85,.6,1.8);
  var sh=ball(.68,0xd07ac0,0,.95,.25,g);sh.scale.x=.7;[-1,1].forEach(function(s){[.45,.24].forEach(function(r){var t=ring(r,.06,0xf6c0e8,s*.48,.95,.25,g);t.rotation.y=Math.PI/2;});});
  ball(.32,0xc8e08a,0,.8,-.65,g);[-1,1].forEach(function(s){var st=cyl(.035,.035,.45,0xc8e08a,s*.15,1.18,-.7,g,6);st.rotation.z=-s*.3;ball(.11,0xffffff,s*.22,1.4,-.7,g,true);ball(.05,0x202020,s*.22,1.4,-.8,g,true);});
  var hat=hatModel('party',0x4a6ee0);hat.position.set(0,1.55,.25);g.add(hat);
  return g;
}
