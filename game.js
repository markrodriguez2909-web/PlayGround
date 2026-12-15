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

// Vehicles
const vehicles=[];
function makeCar(x,z,color=0x4aa5a2){
  const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.2,.8,6),new THREE.MeshStandardMaterial({color,metalness:.25,roughness:.45}));body.position.y=.9;body.castShadow=true;g.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.7,.9,3),mats.dark);cabin.position.set(0,1.65,-.3);cabin.castShadow=true;g.add(cabin);
  for(const sx of [-1.7,1.7])for(const sz of [-1.8,1.8]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.38,12),mats.dark);w.rotation.z=Math.PI/2;w.position.set(sx,.65,sz);w.castShadow=true;g.add(w)}
  g.position.set(x,0,z);scene.add(g);const v={group:g,speed:0,occupied:false};vehicles.push(v);return v;
}
const car=makeCar(12,5,0x376fa0);
makeCar(-13,-9,0x8d4d72); makeCar(26,-20,0xb19a62);

const keys={};
let started=false, inVehicle=null, respect=0, chaos=1, health=100, wanted=0, bossDefeated=false;
let cameraYaw=0,cameraPitch=.28, diveTime=0, shootCooldown=0, time=0;
const clock=new THREE.Clock();

const $=id=>document.getElementById(id);
function setText(id,v){$(id).textContent=v}
function updateHUD(){
  setText('health-value',Math.max(0,Math.ceil(health))); $('health-fill').style.width=Math.max(0,health)+'%';
  setText('respect-value',String(respect).padStart(2,'0')); $('respect-fill').style.width=respect+'%';
  setText('combo-value',chaos+'×');
  $('stars').textContent=Array.from({length:5},(_,i)=>i<wanted?'★':'☆').join(' ');
}

// Controls
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')toggleVehicle();if(e.code==='Space')dive();});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('mousemove',e=>{if(e.buttons&2){cameraYaw-=e.movementX*.003;cameraPitch=Math.max(.08,Math.min(.65,cameraPitch-e.movementY*.002))}});
window.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(e.button===0)shoot()});

function shoot(){
  if(!started||shootCooldown>0)return; shootCooldown=.18;
  let target=null,best=Infinity;
  enemies.forEach(e=>{if(!e.alive)return;const d=e.group.position.distanceTo(inVehicle?.group.position||player.position);if(d<best&&d<35){best=d;target=e}});
  if(target){
    target.hit=1;target.hp--; if(target.hp<=0){target.alive=false;target.group.visible=false;respect=Math.min(100,respect+(target.boss?20:12));chaos=Math.min(5,chaos+.35);wanted=Math.min(5,wanted+1);if(target.boss)bossDefeated=true;}
  }else{wanted=Math.min(5,wanted+1)}
  updateHUD();
}

function dive(){if(!started||diveTime>0)return;diveTime=.55}
function toggleVehicle(){
  if(inVehicle){player.visible=true;player.position.copy(inVehicle.group.position).add(new THREE.Vector3(3,0,0));inVehicle.occupied=false;inVehicle=null;$('drive-controls').classList.add('hidden');$('foot-actions').classList.remove('hidden');return}
  let nearest=null,nd=6;
  for(const v of vehicles){const d=v.group.position.distanceTo(player.position);if(d<nd){nearest=v;nd=d}}
  if(nearest){inVehicle=nearest;nearest.occupied=true;player.visible=false;$('drive-controls').classList.remove('hidden');$('foot-actions').classList.add('hidden')}
}

// Mobile joystick and actions
let stickX=0,stickY=0,stickPointer=null;
const stickZone=$('stick-zone'),knob=$('stick-knob');
stickZone.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickZone.setPointerCapture(e.pointerId);updateStick(e)});
stickZone.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)updateStick(e)});
stickZone.addEventListener('pointerup',()=>{stickPointer=null;stickX=stickY=0;knob.style.transform='translate(-50%,-50%)'});
function updateStick(e){const r=stickZone.getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const len=Math.hypot(dx,dy),scale=Math.min(1,38/Math.max(38,len));stickX=dx*scale/38;stickY=dy*scale/38;knob.style.transform=`translate(calc(-50% + ${dx*scale}px), calc(-50% + ${dy*scale}px))`}
$('dive-btn').addEventListener('pointerdown',dive);$('shoot-btn').addEventListener('pointerdown',e=>{e.prevent();shoot()});$('enter-btn').addEventListener('pointerdown',toggleVehicle);
$('drive-shoot').addEventListener('pointerdown',shoot);$('steer-left').addEventListener('pointerdown',()=>keys.KeyA=true);$('steer-left').addEventListener('pointerup',()=>keys.KeyA=false);$('steer-right').addEventListener('pointerdown',()=>keys.KeyD=true);$('steer-right').addEventListener('pointerup',()=>keys.KeyD=false);$('gas-btn').addEventListener('pointerdown',()=>keys.KeyW=true);$('gas-btn').addEventListener('pointerup',()=>keys.KeyW=false);$('brake-btn').addEventListener('pointerdown',()=>keys.KeyS=true);$('brake-btn').addEventListener('pointerup',()=>keys.KeyS=false);

// Start and sound
let audio=null;
function startAudio(){if(audio)return;const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;audio=new Ctx();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sawtooth';osc.frequency.value=55;gain.gain.value=.018;osc.connect(gain).connect(audio.destination);osc.start();}
$('start-btn').addEventListener('click',()=>{started=true;$('start-screen').classList.add('hidden');startAudio()});
$('sound-toggle').addEventListener('click',()=>{if(audio?.state==='running'){audio.suspend();$('sound-toggle').innerHTML='♫ <span>SOUND OFF'}else{startAudio();audio?.resume();$('sound-toggle').innerHTML='♫ <span>SOUND ON'}});
$('play-again').addEventListener('click',()=>location.reload());

function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033);time+=dt;shootCooldown=Math.max(0,shootCooldown-dt);
  if(started){
    let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+stickX;
    let mz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+stickY;
    const moving=new THREE.Vector2(mx,mz); if(moving.length()>1)moving.normalize();
    if(inVehicle){
      if(keys.KeyW||keys.ArrowUp||stickY<-.15)inVehicle.speed+=12*dt;if(keys.KeyS||keys.ArrowDown||stickY>.15)inVehicle.speed-=16*dt;
      inVehicle.speed*=Math.pow(.96,dt*60);inVehicle.speed=Math.max(-8,Math.min(22,inVehicle.speed));
      if(Math.abs(inVehicle.speed)>.1){inVehicle.group.rotation.y+=(keys.KeyD?1:0-(keys.KeyA?1:0))*dt*1.5*(inVehicle.speed>=0?1:-1)}
      inVehicle.group.position.x=Math.max(-31,Math.min(31,inVehicle.group.position.x-Math.sin(inVehicle.group.rotation.y)*inVehicle.speed*dt));
      inVehicle.group.position.z=Math.max(-55,Math.min(55,inVehicle.group.position.z-Math.cos(inVehicle.group.rotation.y)*inVehicle.speed*dt));
      if(inVehicle.group.position.x<-31||inVehicle.group.position.x>31)inVehicle.speed*=.8;
    }else{
      const sin=Math.sin(cameraYaw),cos=Math.cos(cameraYaw);
      const dx=mx*cos+mz*sin,dz=mz*cos-mx*sin;
      player.position.x+=dx*6*dt;player.position.z+=dz*6*dt;
      player.position.x=Math.max(-31,Math.min(31,player.position.x));player.position.z=Math.max(-55,Math.min(55,player.position.z));
      if(moving.length()>.05){player.rotation.y=Math.atan2(dx,dz);}
      if(diveTime>0){diveTime-=dt;player.position.y=Math.sin((.55-diveTime)/.55*Math.PI)*2}
      else player.position.y*=.8;
    }
    enemies.forEach((e,i)=>{if(!e.alive)return;const origin=inVehicle?.group.position||player.position;const d=e.group.position.distanceTo(origin);if(d<16){const dir=new THREE.Vector3().subVectors(origin,e.group.position).setY(0).normalize();e.group.position.addScaledVector(dir,dt*(e.boss?1.25:.9));e.group.lookAt(origin.x,0,origin.z);if(d<2.2){health-=dt*(e.boss?9:5);updateHUD();}}e.hit=Math.max(0,e.hit-dt);e.group.scale.setScalar(e.hit>0?1.08:1)});
  }
  const focus=inVehicle?.group.position||player.position;
  const dist=inVehicle?13:11;
  cameraYaw+=0.0005;
  const cx=focus.x-Math.sin(cameraYaw)*dist,cz=focus.z-Math.cos(cameraYaw)*dist;
  camera.position.lerp(new THREE.Vector3(cx,5+cameraPitch*8,cz),.06);camera.lookAt(focus.x,1.7,focus.z);
  renderer.render(scene,camera);
  if(respect>=100&&!$('capture-banner').classList.contains('show')){$('capture-banner').classList.add('show');$('objective-text').textContent='The block is yours';$('mission-text').textContent='BLOCK SECURED'}
  if(health<=0){health=100;player.position.set(0,0,8);wanted=0;updateHUD()}
}
updateHUD();animate();

window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
