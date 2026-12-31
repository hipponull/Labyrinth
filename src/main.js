/* ---------- controls ---------- */
var keys={},mv={id:null,x:0,y:0},lk={id:null,x:0},tw={id:null,x:0,y:0,a:null},input={x:0,y:0},atkHeld=false;
var stick=$('#stick'),knob=stick.querySelector('i');
function releaseInput(){mv.id=lk.id=tw.id=null;tw.a=null;input.x=input.y=0;atkHeld=false;keys={};stick.classList.remove('active');stick.style.left=stick.style.top='';knob.style.transform='';}
canvas.addEventListener('pointerdown',function(e){
  if(paused)return;audio();e.preventDefault();
  /* the walking stick lives low on the left; fingers anywhere else turn the view */
  if(e.pointerType!=='mouse'&&e.clientX<window.innerWidth*.45&&e.clientY>window.innerHeight*.55&&mv.id===null){
    mv.id=e.pointerId;mv.x=e.clientX;mv.y=e.clientY;stick.classList.add('active');stick.style.left=(e.clientX-66)+'px';stick.style.top=(e.clientY-66)+'px';
  }else if(lk.id===null){lk.id=e.pointerId;lk.x=e.clientX;lk.y=e.clientY;}
  else if(tw.id===null){tw.id=e.pointerId;tw.x=e.clientX;tw.y=e.clientY;tw.a=null;}
  try{canvas.setPointerCapture(e.pointerId);}catch(_){}
});
canvas.addEventListener('pointermove',function(e){
  if(e.pointerId===mv.id){var dx=e.clientX-mv.x,dy=e.clientY-mv.y,d=Math.hypot(dx,dy),m=55;if(d>m){dx*=m/d;dy*=m/d;}input.x=dx/m;input.y=dy/m;knob.style.transform='translate('+dx+'px,'+dy+'px)';}
  else if(e.pointerId===lk.id||e.pointerId===tw.id){
    var f=e.pointerId===lk.id?lk:tw;
    if(tw.id===null){P.yaw-=(e.clientX-lk.x)*.0065;lk.x=e.clientX;lk.y=e.clientY;}
    else{ /* two fingers: the field turns with the twist */
      f.x=e.clientX;f.y=e.clientY;var dx2=tw.x-lk.x,dy2=tw.y-lk.y;
      if(Math.hypot(dx2,dy2)>30){var a=Math.atan2(dy2,dx2);if(tw.a!==null)P.yaw+=angDiff(a,tw.a);tw.a=a;}
    }
    P.aimT=0;
  }
});
function up(e){
  if(e.pointerId===mv.id){mv.id=null;input.x=input.y=0;stick.classList.remove('active');stick.style.left=stick.style.top='';knob.style.transform='';}
  if(e.pointerId===tw.id){tw.id=null;tw.a=null;}
  else if(e.pointerId===lk.id){ /* the other finger carries on looking */
    lk.id=tw.id;lk.x=tw.x;lk.y=tw.y;tw.id=null;tw.a=null;}
}
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
$('#atk').addEventListener('pointerdown',function(e){e.preventDefault();if(!paused){audio();atkHeld=true;attack();}});
['pointerup','pointercancel','pointerleave'].forEach(function(n){$('#atk').addEventListener(n,function(){atkHeld=false;});});
$('#spc').addEventListener('pointerdown',function(e){e.preventDefault();if(!paused){audio();special();}});
$('#pot').addEventListener('click',function(){if(!paused){audio();drink();}});
$('#bUse').addEventListener('click',function(){if(!paused&&L.spot){audio();L.spot.fn();}});
$('#bBag').addEventListener('click',function(){if(!paused){audio();panelBag();}});
$('#bMenu').addEventListener('click',function(){if(!paused){audio();save();panelMenu();}});
$('#bMute').addEventListener('click',function(){toggleMusic();});
$('#bView').addEventListener('click',function(){if(!paused)setView(SAVE.opt.view==='first'?'third':'first');});
$('#map').addEventListener('click',tapMap);
$('#bMini').addEventListener('click',toggleAll);
$('#stat').addEventListener('click',function(e){if(!paused&&!e.target.closest('#bBag'))tapStat();});
function setView(v){SAVE.opt.view=v;save();if(v==='first')P.yaw=P.face;else P.face=P.yaw;toast(v==='first'?'Seeing through your eyes':'Watching your hero');}
window.addEventListener('keydown',function(e){
  if(paused){if(e.code==='Escape'&&H&&L&&/menu|shop|book|wardrobe|relic|talk|sell|bag|stash|waystone/.test(panelKind))closePanel();return;}
  keys[e.code]=true;if(/Space|Arrow/.test(e.code))e.preventDefault();if(e.repeat)return;audio();
  if(e.code==='KeyE')special();else if(e.code==='KeyQ')drink();else if(e.code==='KeyH')toggleAll();else if(e.code==='KeyN')toggleMusic();else if(e.code==='KeyV')$('#bView').click();else if(e.code==='KeyM')$('#map').click();else if(e.code==='KeyF')$('#bUse').click();else if(e.code==='KeyI')$('#bBag').click();else if(e.code==='Escape')$('#bMenu').click();
});
window.addEventListener('keyup',function(e){keys[e.code]=false;});
window.addEventListener('blur',releaseInput);
document.addEventListener('touchmove',function(e){if(!e.target.closest('.card'))e.preventDefault();},{passive:false});
['gesturestart','gesturechange','dblclick','contextmenu'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault();});});

/* ---------- update ---------- */
function updatePlayer(dt){
  if(P.fall>0){fallStep(dt);return;}
  var C=byId(CLASSES,H.cls),R=byId(RACES,H.race);
  P.cool-=dt;P.spcd-=dt;P.inv-=dt;P.spin-=dt;P.swing=Math.max(0,P.swing-dt*4.5);P.faceT-=dt;
  if(L.type==='maze'&&(atkHeld||keys.Space))attack();
  if(keys.ArrowLeft)P.yaw+=2.6*dt;if(keys.ArrowRight)P.yaw-=2.6*dt;
  if(P.aimT>0){P.aimT-=dt;P.yaw+=angDiff(P.aim,P.yaw)*Math.min(1,dt*12);}
  var ix=input.x+(keys.KeyD?1:0)-(keys.KeyA?1:0),iy=input.y+((keys.KeyS||keys.ArrowDown)?1:0)-((keys.KeyW||keys.ArrowUp)?1:0),len=Math.hypot(ix,iy);
  if(len>1){ix/=len;iy/=len;len=1;}
  if(len>.08){
    var fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw),sp=C.spd*(R.spd||1);
    var dx=(rx*ix-fx*iy),dz=(rz*ix-fz*iy);if(L.type!=='maze')sp*=1.25;moveBy(P,dx*sp*dt,dz*sp*dt,.55);P.walk+=dt*sp*1.7*len;
    if(!(P.faceT>0))P.face+=angDiff(Math.atan2(-dx,-dz),P.face)*Math.min(1,dt*12);
  }
  if(R.regen)P.hp=Math.min(maxHp(),P.hp+R.regen*dt);
  /* doors and stairs fire once you have stepped clear of them after arriving */
  var on=null;L.triggers.forEach(function(t){if(Math.hypot(t.x-P.x,t.z-P.z)<t.r)on=t;});
  if(!on)L.armed=true;else if(L.armed){L.armed=false;on.go();return;}
  var near=null;L.spots.forEach(function(s){if(Math.hypot(s.x-P.x,s.z-P.z)<s.r)near=s;});
  L.spot=near;var ub=$('#bUse');ub.hidden=!near;if(near&&ub.textContent!==near.label)ub.textContent=near.label;
  if(L.type==='sky'){if(!L.done)updateSky(dt);return;}
  if(L.type!=='maze')return;
  L.chests.forEach(function(c){if(!c.open&&Math.hypot(c.x-P.x,c.z-P.z)<1.9)openChest(c);});
  pickUp();
  if(L.keyObj&&Math.hypot(L.keyObj.x-P.x,L.keyObj.z-P.z)<1.7){world.remove(L.keyObj.g);L.keyObj=null;L.key=true;SFX.chest();burst(P.x,2,P.z,0xffd23f,24,5);toast('You found the key. Now find the portal.');save();}
  var pd=Math.hypot(L.portal.x-P.x,L.portal.z-P.z);
  if(pd<1.6&&L.key)clearFloor();
  else if(pd<2.2&&!L.key&&!L.told){L.told=true;toast('The portal is dark. It needs the key.');}
  else if(pd>5)L.told=false;
}
function pickUp(){
  var full=false;
  for(var i=L.drops.length-1;i>=0;i--){
    var d=L.drops[i],dist=Math.hypot(d.x-P.x,d.z-P.z);
    if(d.held){if(dist>2.4)d.held=false;continue;}
    if(dist>1.4)continue;
    if(H.bag.length>=bagCap()){full=true;continue;}
    H.bag.push(d.i);world.remove(d.g);L.drops.splice(i,1);SFX.coin();floatText(P.x,2.4,P.z,ITEMS[d.i][0],'#ffe8b0');save();
  }
  if(full&&!L.fullTold)toast('Your pack is full. Take loot to town, or drop something.');
  L.fullTold=full;
}
function updateMobs(dt){
  if(L.type!=='maze')return;
  L.fieldT-=dt;if(L.fieldT<=0||!L.field){L.fieldT=.35;L.field=flood(L.g,tileOf(P.x),tileOf(P.z));}
  var fight=false,dmgScale=1;
  ents.slice().forEach(function(e){
    var d=e.d,m=e.md,dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz),vis=dist<15&&sees(e.x,e.z,P.x,P.z);
    e.ph+=dt;e.cool-=dt;e.hit-=dt;
    if(e.stun>0){e.stun-=dt;if(e.stun<=0)e.sleeping=false;}
    else{
      var mimic=e.t==='mimic';
      if(vis&&dist<(mimic?3.6:11)){if(!e.aggro){e.aggro=true;if(mimic)toast('That chest has teeth!');if(d.boss){SFX.roar();toast(d.n+' has the key.');}}}
      if(e.aggro&&dist>26)e.aggro=false;
      var reach=e.r+1.15,shooter=d.shoot&&vis&&dist<12;
      if(e.wind>0){
        e.wind-=dt;
        if(e.wind<=0){
          e.strike=.25;
          e.cool=d.boss?1.3:1.7;
          if(shooter&&dist>reach)mobShoot(e);else if(dist<reach+.45)hurtHero(d.dmg,d.n);
        }
      }else if(e.aggro){
        fight=true;
        if(e.cool<=0&&(dist<reach||(shooter&&dist<10)))e.wind=d.boss?.6:.55;
        else if(dist>(shooter?6:reach-.35)){
          var tx=P.x,tz=P.z;
          if(!vis){ /* walk down the distance field towards the hero */
            var cx=tileOf(e.x),cz=tileOf(e.z),best=L.field[cz][cx];
            [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(s){var v=L.field[cz+s[1]]&&L.field[cz+s[1]][cx+s[0]];if(v<best){best=v;tx=mid(cx+s[0]);tz=mid(cz+s[1]);}});
          }
          var mx=tx-e.x,mz=tz-e.z,md=Math.hypot(mx,mz)||1;moveBy(e,mx/md*d.spd*dt,mz/md*d.spd*dt,.6);
          e.yaw=Math.atan2(-mx,-mz);
        }
        if(dist<reach+2&&vis)e.yaw=Math.atan2(-dx,-dz);
      }else if(!mimic){ /* potter about near home */
        var wx=e.hx+Math.sin(e.ph*.5+e.i)*1.3,wz=e.hz+Math.cos(e.ph*.4+e.i*2)*1.3,ax=wx-e.x,az=wz-e.z,al=Math.hypot(ax,az);
        if(al>.2){moveBy(e,ax/al*.9*dt,az/al*.9*dt,.6);e.yaw=Math.atan2(-ax,-az);}
      }
    }
    e.bar.scale.setScalar(SAVE.opt.view==='first'?clamp(dist/8,.3,1):1);
    /* animation */
    var g=m.g;g.position.set(e.x,0,e.z);g.rotation.y+=angDiff(e.yaw,g.rotation.y)*Math.min(1,dt*9);
    animateMob(e,dt);
    if(e.stun>0&&Math.random()<dt*3)floatText(e.x,m.h,e.z,e.sleeping?'z':'❄',e.sleeping?'#d8c8ff':'#bfe8ff');
  });
  mood.fight=fight;
}
function mobShoot(e){
  var a=Math.atan2(-(P.x-e.x),-(P.z-e.z)),spread=e.d.boss?[-.28,0,.28]:[0];
  spread.forEach(function(s){
    var col=e.t==='dragon'?0xff8a2a:0xb060ff,g=new THREE.Group();ball(.24,col,0,0,0,g,true);glow(col,1.3,0,0,0,g);g.position.set(e.x,1.2,e.z);world.add(g);
    shots.push({g:g,x:e.x,z:e.z,vx:-Math.sin(a+s)*9,vz:-Math.cos(a+s)*9,life:1.6,dmg:e.d.dmg,mine:false,from:e.d.n});
  });
}
function updateShots(dt){
  for(var i=shots.length-1;i>=0;i--){
    var s=shots[i],gone=false;s.life-=dt;
    for(var k=0;k<3&&!gone;k++){
      s.x+=s.vx*dt/3;s.z+=s.vz*dt/3;
      if(isWall(s.x,s.z)){gone=true;break;}
      if(s.mine){for(var j=0;j<ents.length;j++){var e=ents[j];if(Math.hypot(e.x-s.x,e.z-s.z)<e.r+.3){hurtMob(e,s.dmg,.35);gone=true;break;}}}
      else if(Math.hypot(P.x-s.x,P.z-s.z)<.8){hurtHero(s.dmg,s.from);gone=true;}
    }
    if(gone||s.life<=0){world.remove(s.g);shots.splice(i,1);}else s.g.position.set(s.x,s.g.position.y,s.z);
  }
}
function updateFx(dt,t){
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.t-=dt;p.vy-=11*dt;p.m.position.x+=p.vx*dt;p.m.position.y=Math.max(.08,p.m.position.y+p.vy*dt);p.m.position.z+=p.vz*dt;p.m.rotation.x+=dt*7;p.m.rotation.y+=dt*5;p.m.scale.setScalar(Math.min(1,p.t*2));
    if(p.t<=0){world.remove(p.m);parts.splice(i,1);}}
  for(var j=coinsFx.length-1;j>=0;j--){var c=coinsFx[j],m=c.m;c.t+=dt;m.rotation.z+=dt*9;
    if(c.t<.6){c.vy-=14*dt;m.position.x+=c.vx*dt*.5;m.position.z+=c.vz*dt*.5;m.position.y=Math.max(.2,m.position.y+c.vy*dt);}
    else{var k=Math.min(1,dt*10);m.position.x+=(P.x-m.position.x)*k;m.position.y+=(1-m.position.y)*k;m.position.z+=(P.z-m.position.z)*k;
      if(c.t>1.1||Math.hypot(P.x-m.position.x,P.z-m.position.z)<.4){world.remove(m);coinsFx.splice(j,1);}}}
  var po=L.portal;
  if(po){po.r1.rotation.z=t*(L.key?2:.2);po.r2.rotation.z=-t*(L.key?3:.3);
    po.r1.material=mat(L.key?0x7affee:0x8a8a9a,true);po.gl.material.color.setHex(L.key?0x7affee:0x55556a);}
  if(L.shards)L.shards.forEach(function(s,k){s.g.rotation.y=t*2+k;s.g.position.y=1.4+Math.sin(t*2+k)*.25;});
  if(L.gate)L.gate.g.children[0].rotation.z=t,L.gate.g.children[1].rotation.z=-t*1.6;
  if(L.keyObj){L.keyObj.g.rotation.y=t*2;L.keyObj.g.position.y=1.4+Math.sin(t*3)*.2;}
  L.drops.forEach(function(d,k){d.g.position.y=Math.abs(Math.sin(t*2+k))*.18;});
}

/* ---------- camera & hero animation ---------- */
function updateCamera(dt,t){
  var first=SAVE.opt.view==='first',m=P.model,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
  m.g.visible=!first;
  var drop=P.fall>0?-Math.pow(1.1-P.fall,2)*14:0;m.g.position.set(P.x,drop,P.z);m.g.rotation.y=P.spin>0?P.face+(1-P.spin/.55)*12.57:P.face;
  var moving=Math.abs(P.walk-(P.lastWalk||0))>.001;P.lastWalk=P.walk;
  var s=moving?Math.sin(P.walk)*.65:0;m.legs[0].rotation.x=s;m.legs[1].rotation.x=-s;m.arms[0].rotation.x=-s*.7;
  var melee=byId(CLASSES,H.cls).kind==='melee',sw=Math.sin(P.swing*Math.PI);
  m.arms[1].rotation.x=P.swing>0?(melee?.4+P.swing*2.2:1.4):s*.7;
  m.body.position.y=moving?Math.abs(Math.cos(P.walk))*.08:Math.sin(t*2)*.015;
  m.g.traverse(function(o){});
  if(first){
    var bob=moving?Math.sin(P.walk*2)*.05:0;
    camera.position.set(P.x,m.eye+bob+drop,P.z);camera.lookAt(P.x+fx*5,m.eye-.35+drop*1.3,P.z+fz*5);
  }else{
    var indoors=L.type!=='maze'&&L.type!=='town',back=indoors?5:L.type==='town'?6.5:3,hi=indoors?10:L.type==='town'?10:9.4;
    camera.position.set(P.x-fx*back,hi,P.z-fz*back);camera.lookAt(P.x+fx*1.4,.8,P.z+fz*1.4);
  }
  if(L.type==='maze')cutWalls(first?null:{x:fx,z:fz});
  lamp.position.set(P.x,3.2,P.z);
  lamp.intensity=(L.type==='maze'?1.05:L.type==='town'?.5:.6)*(1+Math.sin(t*11)*.04+Math.sin(t*23.7)*.03); /* torch flicker */
  if(vm){
    vm.visible=first&&L.type==='maze';var w=vm.userData.w;
    w.position.set(.42-(melee?sw*.45:0),-.55+(moving?Math.sin(P.walk)*.02:0)+(melee?sw*.1:0),-1.05-(melee?0:sw*.18));
    w.rotation.set(-.35-(melee?sw*1.25:sw*.3),-.2,(melee?sw*.9:0)+.08);
    w.scale.setScalar(.8);
  }
}

/* ---------- HUD ---------- */
var mapC=$('#map'),mapX=mapC.getContext('2d');
function drawMap(){
  var W=L.W,px=tileOf(P.x),pz=tileOf(P.z),rad=3+(byId(RACES,H.race).sight||0);
  for(var y=Math.max(0,pz-rad);y<=Math.min(W-1,pz+rad);y++)for(var x=Math.max(0,px-rad);x<=Math.min(W-1,px+rad);x++)L.seen[y*W+x]=1;
  var s=mapC.width/W;mapX.clearRect(0,0,mapC.width,mapC.height);
  for(y=0;y<W;y++)for(x=0;x<W;x++){if(!L.seen[y*W+x])continue;mapX.fillStyle=L.g[y][x]?(L.type==='sky'?'#141a3a':'#3a2e20'):'#a8966e';mapX.fillRect(x*s,y*s,s+.6,s+.6);}
  function dot(wx,wz,c,r){if(!L.seen[tileOf(wz)*W+tileOf(wx)])return;mapX.fillStyle=c;mapX.beginPath();mapX.arc(wx/T*s,wz/T*s,r*s,0,7);mapX.fill();}
  L.chests.forEach(function(c){if(!c.open)dot(c.x,c.z,'#d88a20',.55);});
  if(L.shards){L.shards.forEach(function(s){dot(s.x,s.z,'#ffd020',.7);});dot(L.gate.x,L.gate.z,'#40c0ff',.9);}
  if(L.stairs)dot(L.stairs.x,L.stairs.z,'#d8a040',.8);if(L.portal)dot(L.portal.x,L.portal.z,L.key?'#10c0b0':'#777',.9);
  L.drops.forEach(function(d){dot(d.x,d.z,'#c060d0',.35);});if(L.type==='town')L.triggers.forEach(function(g){dot(g.x,g.z+.5,'#10a090',.7);});
  if(L.keyObj)dot(L.keyObj.x,L.keyObj.z,'#ffc000',.75);
  ents.forEach(function(e){if(e.t!=='mimic'||e.aggro)dot(e.x,e.z,'#e0405a',e.d.boss?.9:.45);});
  mapX.save();mapX.translate(P.x/T*s,P.z/T*s);mapX.rotate(-(SAVE.opt.view==='first'?P.yaw:P.face));
  mapX.fillStyle='#2a6ae0';mapX.strokeStyle='#fff';mapX.lineWidth=2;mapX.beginPath();mapX.moveTo(0,-s*1.1);mapX.lineTo(s*.75,s*.75);mapX.lineTo(-s*.75,s*.75);mapX.closePath();mapX.stroke();mapX.fill();mapX.restore();
}
function updateHud(){
  if(!H||!L)return;var C=byId(CLASSES,H.cls),mh=maxHp();
  $('#hname').textContent=H.name;$('#hlvl').textContent='Lv '+H.level;
  $('#hpf').style.width=clamp(P.hp/mh*100,0,100)+'%';$('#hpt').textContent=Math.ceil(Math.max(0,P.hp))+' / '+mh;
  $('#xpf').style.width=clamp(H.xp/xpNeed()*100,0,100)+'%';
  var mz=L.type==='maze';
  $('#coins').textContent=H.coins;$('#zone').textContent=L.theme.n;$('#floor').textContent=mz?'Floor '+H.floor:'';
  $('#goal').textContent=L.type==='sky'?(L.shards.length?'⭐ Star shards '+(SHARDS-L.shards.length)+'/'+SHARDS:'☁️ Find the sky gate'):!mz?(L.type==='town'?'Gate to floor '+H.floor+' lies north':''):L.key?'🌀 Find the portal':L.boss?'👑 Defeat '+L.boss.d.n:'🗝️ Find the key';
  $('#bagn').textContent=H.bag.length+'/'+bagCap();
  $('#potn').textContent=H.potions;$('#spcI').textContent=C.spe;$('#atkI').textContent=C.atk;
  $('#spc').style.setProperty('--cd',P.spcd>0?Math.round(P.spcd/P.spcdMax*360)+'deg':'0deg');
}
function updateFloats(dt){
  var v=new THREE.Vector3(),w=window.innerWidth,h=window.innerHeight;
  for(var i=floats.length-1;i>=0;i--){var f=floats[i];f.t-=dt;f.p.y+=dt*1.3;
    if(f.t<=0){f.d.remove();floats.splice(i,1);continue;}
    v.copy(f.p).project(camera);f.d.style.display=v.z<1?'':'none';f.d.style.transform='translate('+((v.x+1)/2*w)+'px,'+((1-v.y)/2*h)+'px) translate(-50%,-50%)';f.d.style.opacity=Math.min(1,f.t*2);}
}

/* ---------- loop ---------- */
var last=performance.now(),Tm=0,hudT=0,saveT=0;
function frame(now){
  requestAnimationFrame(frame);
  var dt=Math.min(.05,(now-last)/1000);last=now;step3d(dt);
}
function step3d(dt){
  Tm+=dt;
  if(preview){preview.a+=dt;preview.m.g.rotation.y=Math.sin(preview.a*.6)*.8;preview.m.arms[0].rotation.x=Math.sin(preview.a*2)*.15;preview.m.body.position.y=Math.sin(preview.a*2.4)*.03;
    renderer.clear();renderer.render(preview.scene,preview.cam);return;}
  if(!L||!H){renderer.clear();return;}
  if(!paused){
    updatePlayer(dt);
    if(!paused&&L&&!L.done){updateMobs(dt);updateShots(dt);}
    saveT+=dt;if(saveT>5){saveT=0;save();}
  }else mood.fight=false;
  if(!L)return;
  updateFx(dt,Tm);updateCamera(dt,Tm);updateFloats(dt);
  hudT-=dt;if(hudT<=0){hudT=.1;updateHud();showMute();if(!document.body.classList.contains('indoors'))drawMap();}
  renderer.clear();renderer.render(scene,camera);
  if(SAVE.opt.view==='first'&&L.type==='maze'){renderer.clearDepth();renderer.render(vmScene,vmCam);}
}
window.addEventListener('pagehide',function(){if(H&&L)save();});
document.addEventListener('visibilitychange',function(){if(document.hidden){releaseInput();if(H&&L)save();}else checkUpdate();});
setInterval(checkUpdate,300000);

resize();showMute();showBoxes();panelTitle();$('#loading').hidden=true;checkUpdate();
if(/^\?v=/.test(location.search)&&history.replaceState)history.replaceState(null,'',location.pathname); /* tidy up after an update */
requestAnimationFrame(frame);
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){return r.update();}).catch(function(){});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
/* for automated tests */
if(/[?&]test\b/.test(location.search))window.__lab={step:step3d,get H(){return H;},get L(){return L;},get P(){return P;},get ents(){return ents;},get SAVE(){return SAVE;},mid:mid,enter:enter,attack:attack,special:special,flood:flood,hurtMob:hurtMob,genMaze:genMaze,info:function(){return renderer.info.render;}};
})();
