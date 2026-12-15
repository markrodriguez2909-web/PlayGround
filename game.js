import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb75f73);
scene.fog = new THREE.FogExp2(0x5b3f58, 0.012);

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 260);
camera.position.set(0, 9, 16);

scene.add(new THREE.HemisphereLight(0xffbd9c, 0x30223d, 2.2));
const sun = new THREE.DirectionalLight(0xffddaa, 4);
sun.position.set(-25, 35, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = sun.shadow.camera.bottom = -45;
sun.shadow.camera.right = sun.shadow.camera.top = 45;
scene.add(sun);

const mats = {
  asphalt: new THREE.MeshStandardMaterial({ color: 0x24212a, roughness: 0.92 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: 0x77706f, roughness: 0.88 }),
  building: new THREE.MeshStandardMaterial({ color: 0x4b3d48, roughness: 0.78 }),
  building2: new THREE.MeshStandardMaterial({ color: 0x66515a, roughness: 0.78 }),
  purple: new THREE.MeshStandardMaterial({ color: 0x8d58ea, roughness: 0.55 }),
  red: new THREE.MeshStandardMaterial({ color: 0xd43d58, roughness: 0.58 }),
  skin: new THREE.MeshStandardMaterial({ color: 0x8c5d45, roughness: 0.7 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x17151d, roughness: 0.7 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xb4b0b6, metalness: 0.7, roughness: 0.22 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xffca55, emissive: 0x5b3400, emissiveIntensity: 0.6 }),
};

function box(w, h, d, mat, x=0, y=h/2, z=0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
}
function cylinder(r, h, mat, x=0, y=h/2, z=0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),mat);
  m.position.set(x,y,z); m.castShadow = m.receiveShadow=true; scene.add(m); return m;
}

// Ground and road grid
box(120, 0.12, 120, mats.asphalt, 0, -0.06, 0);
box(7, 0.16, 120, mats.sidewalk, -36, 0.08, 0);
box(7, 0.16, 120, mats.sidewalk, 36, 0.08, 0);
for (let z=-54; z<=54; z+=12) {
  box(0.16,0.02,5,new THREE.MeshBasicMaterial({color:0xd0b26a}),0,0.02,z);
}

// Buildings with windows and neon signage
for (const side of [-1,1]) {
  for (let z=-48; z<=48; z+=24) {
    const x=side*(49+Math.random()*6);
    box(16,18+Math.random()*12,18, side<0?mats.building:mats.building2, x, (18+Math.random()*6)/2, z);
    for(let wy=5;wy<24;wy+=5) for(let wx=-5;wx<=5;wx+=5) {
      const winMat = new THREE.MeshStandardMaterial({color:0xffa75d,emissive:0xff6c33,emissiveIntensity:wy%10===0?.9:.35});
      box(2.2,1.5,.08,winMat,x-side*8.05,wy,z+wx);
    }
  }
}

// Storefronts and street props
for (let z=-32; z<=32; z+=16) {
  const side=z%32===0?-1:1;
  const aw = new THREE.Mesh(new THREE.BoxGeometry(10,.35,2), new THREE.MeshStandardMaterial({color:side<0?0x6d35cc:0xff4477,emissive:side<0?0x351077:0x770022,emissiveIntensity:.8}));
  aw.position.set(-side*40.5,5,z); aw.castShadow=true; scene.add(aw);
}
for(let z=-45;z<45;z+=10) {
  cylinder(.18,6,mats.dark,-43,3,z); cylinder(.18,6,mats.dark,43,3,z);
  const lamp=new THREE.PointLight(0xff9c63,1.8,14); lamp.position.set(-43,5.7,z); scene.add(lamp);
  const lamp2=lamp.clone(); lamp2.position.x=43; scene.add(lamp2);
}

function makePerson(color, boss=false) {
  const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(boss?0.72:.55, boss?1.8:1.35,5,8),color); body.position.y=boss?2.1:1.8; body.castShadow=true; g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(boss?.55:.48,10,8),mats.skin); head.position.y=boss?3.65:3.25; head.castShadow=true; g.add(head);
  const legGeo=new THREE.CapsuleGeometry(.15,.8,3,6);
  const l=new THREE.Mesh(legGeo,mats.dark);l.position.set(-.25,.55,0);g.add(l);
  const r=l.clone();r.position.x=.25;g.add(r);
  return g;
}

const player=new THREE.Group();
const playerBody=new THREE.Mesh(new THREE.CapsuleGeometry(.62,1.45,5,8),mats.purple);playerBody.position.y=1.8;playerBody.castShadow=true;player.add(playerBody);
const playerHead=new THREE.Mesh(new THREE.SphereGeometry(.48,12,8),mats.skin);playerHead.position.y=3.25;playerHead.castShadow=true;player.add(playerHead);
scene.add(player); player.position.set(0,0,8);

const enemies=[];
function spawnEnemy(x,z,boss=false){
  const e=makePerson(boss?new THREE.MeshStandardMaterial({color:0xff244f,emissive:0x33000a,emissiveIntensity:.25}):mats.red,boss);
  e.position.set(x,0,z); scene.add(e); const obj={group:e,hp:boss?8:3,boss,alive:true,hit:0}; enemies.push(obj); return obj;
}
spawnEnemy(-7,-18); spawnEnemy(8,-24); spawnEnemy(-13,-34,true); spawnEnemy(16,-42); spawnEnemy(-21,-48);

const homies=[];
function spawnHomie(x,z,color){
  const outfit=new THREE.MeshStandardMaterial({color,roughness:.6});
  const group=makePerson(outfit);group.position.set(x,0,z);scene.add(group);
  homies.push({group,offset:new THREE.Vector3(x,0,4)});
}
spawnHomie(-3,12,0x55c6e8);spawnHomie(3,12,0x65d3b2);

// Vehicles
const vehicles=[];
function makeCar(x,z,color=0x4aa5a2){
  const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.2,.8,6),new THREE.MeshStandardMaterial({color,metalness:.25,roughness:.45}));body.position.y=.9;body.castShadow=true;g.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.7,.9,3),mats.dark);cabin.position.set(0,1.65,-.3);cabin.castShadow=true;g.add(cabin);
  for(const sx of [-1.7,1.7])for(const sz of [-1.8,1.8]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.38,12),mats.dark);w.rotation.z=Math.PI/2;w.position.set(sx,.65,sz);w.castShadow=true;g.add(w)}
  g.position.set(x,0,z);scene.add(g);const v={group:g,speed:0,occupied:false};vehicles.push(v);return v;
}
const car=makeCar(6,6,0x376fa0);
makeCar(-13,-9,0x8d4d72); makeCar(26,-20,0xb19a62);

const keys={};
let started=false, paused=false, gameEnded=false, inVehicle=null, respect=0, chaos=1, health=100, armor=50, cash=250, wanted=0, bossDefeated=false;
let cameraYaw=0,cameraPitch=.28, diveTime=0, shootCooldown=0, time=0, shake=0, hitStop=0, tireScreechCooldown=0;
let outfitIndex=0, weaponIndex=0;
const outfitColors=[0x8d58ea,0x38aee9,0xf0c452], outfitNames=['PURPLE','CYAN','GOLD'];
const weaponNames=['SMG','SAWED-OFF'];
const clock=new THREE.Clock();

const $=id=>document.getElementById(id);
function setText(id,v){$(id).textContent=v}
function updateHUD(){
  setText('health-value',Math.max(0,Math.ceil(health))); $('health-fill').style.width=Math.max(0,health)+'%';
  setText('armor-value',Math.max(0,Math.ceil(armor))); $('armor-fill').style.width=Math.max(0,armor)+'%';
  setText('cash-value','$'+String(cash).padStart(6,'0'));
  setText('respect-value',String(respect).padStart(2,'0')); $('respect-fill').style.width=respect+'%';
  setText('combo-value',chaos+'×');
  $('combo').classList.toggle('active',chaos>1);
  $('stars').textContent=Array.from({length:5},(_,i)=>i<wanted?'★':'☆').join(' ');
}

// Controls
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')toggleVehicle();if(e.code==='Space')dive();});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('mousemove',e=>{if(e.buttons&2){cameraYaw-=e.movementX*.003;cameraPitch=Math.max(.08,Math.min(.65,cameraPitch-e.movementY*.002))}});
window.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(e.button===0)shoot()});

const floating=[];
function floatingNumber(pos,text,color='#ffd166',prefix=''){
  const el=document.createElement('div');el.className='damage-number';el.style.color=color;el.textContent=prefix+text;$('game-shell').appendChild(el);
  floating.push({el,pos:pos.clone(),life:1});
}
const particlePools=[];
function burst(pos,big=false){
  burstSound(big);
  shake=big?.32:.12; if(big)hitStop=.07;
  for(let i=0;i<(big?38:14);i++){
    const p=new THREE.Mesh(
      new THREE.SphereGeometry(big?Math.random()*.16+.05:.07,5,4),
      new THREE.MeshBasicMaterial({color:i%3?0xff5a1f:0xffd166,transparent:true,opacity:.95})
    );
    p.position.copy(pos);p.position.y+=1;
    p.userData={v:new THREE.Vector3((Math.random()-.5)*(big?10:5),Math.random()*6+(big?3:1),(Math.random()-.5)*(big?10:5)),life:big?1:.55};
    scene.add(p);particlePools.push(p);
  }
}

function shoot(){
  if(!started||paused||shootCooldown>0)return; shootCooldown=weaponIndex===0?.16:.38;
  gunSound();
  let target=null,best=Infinity;
  enemies.forEach(e=>{if(!e.alive)return;const d=e.group.position.distanceTo(inVehicle?.group.position||player.position);if(d<best&&d<35){best=d;target=e}});
  if(target){
    const damage=weaponIndex===0?1:2;target.hit=1;target.hp-=damage;
    floatingNumber(target.group.position,String(damage*25),'#ffdf77','-');burst(target.group.position,false);
    if(target.hp<=0){target.alive=false;target.group.visible=false;const reward=target.boss?500:100;respect=Math.min(100,respect+(target.boss?20:12));cash+=reward;chaos=Math.min(5,chaos+.35);wanted=Math.min(5,wanted+1);floatingNumber(target.group.position,'+$'+reward,'#65f58b','');burst(target.group.position,target.boss);if(target.boss)bossDefeated=true;}
  }else{wanted=Math.min(5,wanted+1)}
  updateHUD();
}

function dive(){if(!started||diveTime>0)return;diveTime=.55}
function toggleVehicle(){
  if(inVehicle){player.visible=true;player.position.copy(inVehicle.group.position).add(new THREE.Vector3(3,0,0));inVehicle.occupied=false;inVehicle=null;$('drive-controls').classList.add('hidden');$('foot-actions').classList.remove('hidden');return}
  let nearest=null,nd=7.5;
  for(const v of vehicles){const d=v.group.position.distanceTo(player.position);if(d<nd){nearest=v;nd=d}}
  if(nearest){inVehicle=nearest;nearest.occupied=true;player.visible=false;$('drive-controls').classList.remove('hidden');$('foot-actions').classList.add('hidden')}
}

// Mobile joystick and actions
let stickX=0,stickY=0,stickPointer=null;
const stickZone=$('stick-zone'),knob=$('stick-knob');
stickZone.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickZone.setPointerCapture(e.pointerId);updateStick(e)});
stickZone.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)updateStick(e)});
function releaseStick(){stickPointer=null;stickX=stickY=0;knob.style.transform='translate(-50%,-50%)'}
stickZone.addEventListener('pointerup',releaseStick);
stickZone.addEventListener('pointercancel',releaseStick);
stickZone.addEventListener('lostpointercapture',releaseStick);
function updateStick(e){const r=stickZone.getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const len=Math.hypot(dx,dy),scale=Math.min(1,38/Math.max(38,len));stickX=dx*scale/38;stickY=dy*scale/38;knob.style.transform=`translate(calc(-50% + ${dx*scale}px), calc(-50% + ${dy*scale}px))`}
$('dive-btn').addEventListener('pointerdown',dive);$('shoot-btn').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});$('enter-btn').addEventListener('pointerdown',toggleVehicle);
$('drive-exit').addEventListener('pointerdown',e=>{e.preventDefault();toggleVehicle()});
$('drive-shoot').addEventListener('pointerdown',shoot);$('steer-left').addEventListener('pointerdown',()=>keys.KeyA=true);$('steer-left').addEventListener('pointerup',()=>keys.KeyA=false);$('steer-left').addEventListener('pointercancel',()=>keys.KeyA=false);$('steer-right').addEventListener('pointerdown',()=>keys.KeyD=true);$('steer-right').addEventListener('pointerup',()=>keys.KeyD=false);$('steer-right').addEventListener('pointercancel',()=>keys.KeyD=false);$('gas-btn').addEventListener('pointerdown',()=>keys.KeyW=true);$('gas-btn').addEventListener('pointerup',()=>keys.KeyW=false);$('gas-btn').addEventListener('pointercancel',()=>keys.KeyW=false);$('brake-btn').addEventListener('pointerdown',()=>keys.KeyS=true);$('brake-btn').addEventListener('pointerup',()=>keys.KeyS=false);$('brake-btn').addEventListener('pointercancel',()=>keys.KeyS=false);

// Start, procedural soundtrack, SFX, loadout, pause
let audio=null, master=null, musicTimer=null;
function startAudio(){
  if(audio)return;
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  audio=new Ctx();master=audio.createGain();master.gain.value=.12;master.connect(audio.destination);
  const siren=audio.createOscillator(),sirenGain=audio.createGain();
  siren.type='sine';siren.frequency.value=620;sirenGain.gain.value=0;siren.connect(sirenGain).connect(master);siren.start();
  let step=0,sirenHigh=false;
  musicTimer=setInterval(()=>{
    if(audio.state!=='running')return;
    sirenHigh=!sirenHigh;siren.frequency.setTargetAtTime(sirenHigh?880:620,audio.currentTime,.04);
    sirenGain.gain.setTargetAtTime(started&&!paused&&wanted>0?.035:0,audio.currentTime,.08);
    if(!started||paused)return;
    const notes=[55,65.41,73.42,98,65.41,73.42,110,98];
    const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=notes[step++%notes.length];
    g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);
    o.connect(g).connect(master);o.start();o.stop(audio.currentTime+.2);
  },210);
}
function gunSound(){if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.setValueAtTime(weaponIndex?'92':'150',audio.currentTime);o.frequency.exponentialRampToValueAtTime(45,audio.currentTime+.07);g.gain.setValueAtTime(.28,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.08);o.connect(g).connect(master);o.start();o.stop(audio.currentTime+.09)}
function burstSound(big=false){if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';o.frequency.setValueAtTime(big?58:120,audio.currentTime);o.frequency.exponentialRampToValueAtTime(22,audio.currentTime+(big?.55:.18));g.gain.setValueAtTime(big?.5:.16,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+(big?.55:.18));o.connect(g).connect(master);o.start();o.stop(audio.currentTime+(big?.56:.19))}
function tireScreech(){
  if(!audio||audio.state!=='running'||tireScreechCooldown>0)return;
  tireScreechCooldown=.75;
  const length=Math.floor(audio.sampleRate*.32),buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  source.buffer=buffer;filter.type='bandpass';filter.frequency.value=1650;filter.Q.value=1.2;
  gain.gain.setValueAtTime(.0001,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.12,audio.currentTime+.035);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.31);
  source.connect(filter).connect(gain).connect(master);source.start();source.stop(audio.currentTime+.33);
}
$('start-btn').addEventListener('click',()=>{started=true;$('start-screen').classList.add('hidden');startAudio();if(audio?.state==='suspended')audio.resume()});
$('sound-toggle').addEventListener('click',()=>{if(audio?.state==='running'){audio.suspend();$('sound-toggle').innerHTML='♫ <span>SOUND OFF'}else{startAudio();audio?.resume();$('sound-toggle').innerHTML='♫ <span>SOUND ON'}});
$('outfit-toggle').addEventListener('click',()=>{outfitIndex=(outfitIndex+1)%outfitColors.length;$('outfit-label').textContent=outfitNames[outfitIndex];mats.purple.color.setHex(outfitColors[outfitIndex])});
$('weapon-toggle').addEventListener('click',()=>{weaponIndex=(weaponIndex+1)%2;$('weapon-label').textContent=weaponNames[weaponIndex];document.querySelector('.weapon-chip b').textContent=weaponIndex?'SAWED-OFF':'STREET SWEEPER'});
function setPaused(v){if(gameEnded)return;paused=Boolean(v)&&started;$('pause-screen').classList.toggle('show',paused)}
function endGame(won){
  if(gameEnded)return;
  gameEnded=true;paused=false;$('pause-screen').classList.remove('show');
  $('summary-kicker').textContent=won?'BLOCK LIBERATED':'GAME OVER';
  $('summary-title').textContent=won?'THE BLOCK IS OURS.':'THE BLOCK HOLDS.';
  $('summary-copy').textContent=won?'THE STREETLIGHTS KNOW WHO RUNS THIS TOWN.':'Regroup, reload, and take another shot.';
  $('play-again').textContent='INSTANT REPLAY ↻';
  $('capture-banner').classList.add('show');
  $('objective-text').textContent=won?'Block liberated':'You were taken out';
  $('mission-text').textContent=won?'BLOCK SECURED':'RUN OVER';
}
$('pause-btn').addEventListener('click',()=>setPaused(!paused));$('resume-btn').addEventListener('click',()=>setPaused(false));$('pause-replay').addEventListener('click',()=>location.reload());
window.addEventListener('keydown',e=>{if(e.code==='Escape')setPaused(!paused)});
$('play-again').addEventListener('click',()=>location.reload());

function updateMinimap(){
  const c=$('minimap'),ctx=c?.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,132,132);ctx.fillStyle='#11151b';ctx.fillRect(0,0,132,132);ctx.strokeStyle='rgba(182,225,210,.38)';ctx.lineWidth=2;ctx.strokeRect(21,21,90,90);
  ctx.strokeStyle='rgba(102,245,147,.45)';ctx.setLineDash([5,5]);ctx.strokeRect(12,12,108,108);ctx.setLineDash([]);
  const focus=inVehicle?.group.position||player.position,px=x=>66+(x-focus.x)*1.05,pz=z=>66+(z-focus.z)*1.05;
  vehicles.forEach(v=>{ctx.fillStyle='#62c7ff';ctx.fillRect(px(v.group.position.x)-3,pz(v.group.position.z)-3,6,6)});
  enemies.forEach(e=>{if(e.alive){ctx.fillStyle='#ff4164';ctx.beginPath();ctx.arc(px(e.group.position.x),pz(e.group.position.z),3,0,Math.PI*2);ctx.fill()}});
  homies.forEach(h=>{ctx.fillStyle='#7ff0a5';ctx.beginPath();ctx.arc(px(h.group.position.x),pz(h.group.position.z),2.5,0,Math.PI*2);ctx.fill()});
  ctx.fillStyle='#a679ff';ctx.beginPath();ctx.arc(66,66,4,0,Math.PI*2);ctx.fill();
}

function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033);time+=dt;shootCooldown=Math.max(0,shootCooldown-dt);tireScreechCooldown=Math.max(0,tireScreechCooldown-dt);updateMinimap();
  if(hitStop>0){hitStop-=dt;return}
  if(started&&!paused&&!gameEnded){
    let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stickX;
    let mz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+stickY;
    const moving=new THREE.Vector2(mx,mz); if(moving.length()>1)moving.normalize();
    if(inVehicle){
      if(keys.KeyW||keys.ArrowUp||stickY<-.15)inVehicle.speed+=12*dt;if(keys.KeyS||keys.ArrowDown||stickY>.15)inVehicle.speed-=16*dt;
      inVehicle.speed*=Math.pow(.96,dt*60);inVehicle.speed=Math.max(-8,Math.min(22,inVehicle.speed));
      const steering=((keys.KeyD?1:0)-(keys.KeyA?1:0)+stickX);
      if(Math.abs(inVehicle.speed)>.1){inVehicle.group.rotation.y+=steering*dt*1.5*(inVehicle.speed>=0?1:-1)}
      inVehicle.group.position.x=Math.max(-31,Math.min(31,inVehicle.group.position.x-Math.sin(inVehicle.group.rotation.y)*inVehicle.speed*dt));
      inVehicle.group.position.z=Math.max(-55,Math.min(55,inVehicle.group.position.z-Math.cos(inVehicle.group.rotation.y)*inVehicle.speed*dt));
      if(inVehicle.group.position.x<-31||inVehicle.group.position.x>31)inVehicle.speed*=.8;
      if(Math.abs(inVehicle.speed)>4&&Math.abs(steering)>.25)tireScreech();
      player.position.copy(inVehicle.group.position);
    }else{
      const sin=Math.sin(cameraYaw),cos=Math.cos(cameraYaw);
      const dx=mx*cos+mz*sin,dz=mz*cos-mx*sin;
      player.position.x+=dx*6*dt;player.position.z+=dz*6*dt;
      player.position.x=Math.max(-31,Math.min(31,player.position.x));player.position.z=Math.max(-55,Math.min(55,player.position.z));
      if(moving.length()>.05){player.rotation.y=Math.atan2(dx,dz);}
      if(diveTime>0){diveTime-=dt;player.position.y=Math.sin((.55-diveTime)/.55*Math.PI)*2}
      else player.position.y*=.8;
    }
    const leader=inVehicle?.group||player;
    homies.forEach(h=>{
      const target=h.offset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),leader.rotation.y).add(leader.position);
      h.group.position.lerp(target,Math.min(1,dt*4));h.group.lookAt(leader.position.x,0,leader.position.z);
    });
    const nearbyCar=vehicles.some(v=>v!==inVehicle&&v.group.position.distanceTo(player.position)<7.5);
    $('enter-btn').classList.toggle('hidden',Boolean(inVehicle)||!nearbyCar);
    $('drive-controls').classList.toggle('hidden',!inVehicle);
    $('foot-actions').classList.toggle('hidden',Boolean(inVehicle));
    $('enter-btn').style.pointerEvents=nearbyCar?'auto':'none';
    enemies.forEach((e,i)=>{if(!e.alive)return;const origin=inVehicle?.group.position||player.position;const d=e.group.position.distanceTo(origin);if(d<16){const dir=new THREE.Vector3().subVectors(origin,e.group.position).setY(0).normalize();e.group.position.addScaledVector(dir,dt*(e.boss?1.25:.9));e.group.lookAt(origin.x,0,origin.z);if(d<2.2){let damage=dt*(e.boss?9:5);const absorbed=Math.min(armor,damage);armor-=absorbed;health-=damage-absorbed;updateHUD();}}e.hit=Math.max(0,e.hit-dt);e.group.scale.setScalar(e.hit>0?1.08:1)});
  }
  const focus=inVehicle?.group.position||player.position;
  const dist=inVehicle?13:11;
  if(started&&!paused&&!gameEnded)cameraYaw+=0.0005;
  const cx=focus.x-Math.sin(cameraYaw)*dist,cz=focus.z-Math.cos(cameraYaw)*dist;
  camera.position.lerp(new THREE.Vector3(cx,5+cameraPitch*8,cz),paused?.0:.06);
  if(!paused&&shake>0){camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;shake=Math.max(0,shake-.025)}
  camera.lookAt(focus.x,1.7,focus.z);
  if(!paused){
    for(let i=particlePools.length-1;i>=0;i--){
      const p=particlePools[i];p.userData.life-=dt;p.position.addScaledVector(p.userData.v,dt);p.userData.v.y-=12*dt;p.material.opacity=Math.max(0,p.userData.life);p.scale.multiplyScalar(1-dt*.3);
      if(p.userData.life<=0){scene.remove(p);p.geometry.dispose();p.material.dispose();particlePools.splice(i,1)}
    }
    for(let i=floating.length-1;i>=0;i--){
      const item=floating[i];item.life-=dt;const projected=item.pos.clone().add(new THREE.Vector3(0,1.2+(1-item.life)*1.3,0)).project(camera);
      item.el.style.left=`${(projected.x*.5+.5)*innerWidth}px`;item.el.style.top=`${(-projected.y*.5+.5)*innerHeight}px`;item.el.style.opacity=String(Math.max(0,item.life));item.el.style.transform=`translate(-50%,${(1-item.life)*-18}px) scale(${.8+item.life*.35})`;
      if(item.life<=0){item.el.remove();floating.splice(i,1)}
    }
  }
  renderer.render(scene,camera);
  if(started&&!gameEnded){
    if(health<=0)endGame(false);
    else if(enemies.every(e=>!e.alive))endGame(true);
  }
}
updateHUD();animate();

window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
