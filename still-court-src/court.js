import {buildHall} from './hall.js';
import {buildCourtyard} from './courtyard.js';
import {t,language} from './i18n.js';
import {initRituals} from './rituals.js';
import {createRooms} from './rooms.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const mobile=new URLSearchParams(location.search).get('mobile')==='1'||matchMedia('(pointer: coarse)').matches||innerWidth<=800;
document.documentElement.classList.toggle('mobile-preview',mobile);
const world=document.querySelector('#world'), load=document.querySelector('#load');
let renderer;
try{renderer=new T.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:mobile?'default':'high-performance'})}catch(e){document.querySelector('#load-note').textContent=t('此浏览器未启用 WebGL，请使用新版 Chrome 或 Safari。');throw e}
let quality='auto';try{quality=localStorage.getItem('court-quality')||'auto'}catch{}
let adaptiveScale=1;
function applyQuality(){
 let cap=quality==='low'?.85:quality==='high'?1.7:(mobile?1.15:1.7);
 renderer.setPixelRatio(Math.min(devicePixelRatio,cap)*adaptiveScale);
}
applyQuality();renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;world.appendChild(renderer.domElement);
const scene=new T.Scene();let sky=document.createElement('canvas');sky.width=4;sky.height=256;
let skyCtx=sky.getContext('2d'),skyGrad=skyCtx.createLinearGradient(0,0,0,256);
skyGrad.addColorStop(0,'#679bb5');skyGrad.addColorStop(.57,'#a9bdb1');skyGrad.addColorStop(1,'#d0c6a0');skyCtx.fillStyle=skyGrad;skyCtx.fillRect(0,0,4,256);
scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;scene.fog=new T.FogExp2(0xa9bdb1,.012);
const camera=new T.PerspectiveCamera(43,1,.1,180);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.2;controls.minDistance=2.3;controls.maxDistance=14;controls.enablePan=true;controls.screenSpacePanning=false;
let cameraFlight=null,following=false,closeView=false;
function flyTo(pos,target){cameraFlight={pos:new T.Vector3(...pos),target:new T.Vector3(...target)}}
function reset(){following=false;closeView=false;flyTo([.35,2.65,7.8],[0,1.65,-4.8])}
controls.addEventListener('start',()=>{cameraFlight=null;following=false;closeView=false});
function cameraMode(mode){
 following=mode==='follow';closeView=mode==='close';
 if(closeView){let p=avatar.position;flyTo([p.x+.35,1.65,p.z+2.6],[p.x,1.32,p.z])}
 else if(following){let p=avatar.position;flyTo([p.x+2,2.5,p.z+5],[p.x,1.2,p.z-1])}
 else reset()
}
camera.position.set(.35,2.65,7.8);controls.target.set(0,1.65,-4.8);controls.update();
scene.add(new T.HemisphereLight(0xffdfb2,0x745749,1.6));
const sun=new T.DirectionalLight(0xffdb9f,1.65);sun.position.set(-12,22,8);sun.castShadow=true;sun.shadow.mapSize.set(mobile?512:1024,mobile?512:1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:65});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;scene.add(sun);
let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const mats=new Map();function mat(c,opts={}){let k=c+JSON.stringify(opts);if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.88,...opts}));return mats.get(k)}
function mesh(g,c,x,y,z,parent=scene,opts={}){let o=new T.Mesh(g,mat(c,opts));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(x,y,z,a,b,c,col,p=scene){return mesh(new T.BoxGeometry(a,b,c),col,x,y,z,p)}
function ball(x,y,z,a,b,c,col,p=scene,detail=1){let o=mesh(new T.IcosahedronGeometry(1,detail),col,x,y,z,p,{flatShading:true});o.scale.set(a,b,c);return o}
function rod(a,b,r1,r2,col,p=scene){let v=new T.Vector3(...b).sub(new T.Vector3(...a));let o=mesh(new T.CylinderGeometry(r2,r1,v.length(),8),col,...new T.Vector3(...a).addScaledVector(v,.5).toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
const wood=0x86462d,trim=0xc49451;
buildHall({scene,mesh,box,rod,mat});
buildCourtyard({scene,mesh,box,rod});
const fill=new T.DirectionalLight(0xffe6bd,1.05);fill.position.set(0,3,9);scene.add(fill);
for(let x of [-5,0,5]){
 let light=new T.PointLight(0xffc578,16,10,2);light.position.set(x,3.8,-10);scene.add(light);
}
// Combine static meshes by material to reduce draw calls on phones.
scene.updateMatrixWorld(true);
const batches=new Map(), originals=[];
scene.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||!o.material.isMeshStandardMaterial)return;
 let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
 g.applyMatrix4(o.matrixWorld);
 for(let key of Object.keys(g.attributes))if(!['position','normal','uv'].includes(key))g.deleteAttribute(key);
 if(!g.getAttribute('uv'))g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count*2),2));
 if(!batches.has(o.material))batches.set(o.material,[]);
 batches.get(o.material).push(g);originals.push(o);
});
for(let o of originals)o.removeFromParent();
for(let [material,geometries] of batches){
 let combined=mergeGeometries(geometries);
 if(combined){let o=new T.Mesh(combined,material);o.castShadow=true;o.receiveShadow=true;scene.add(o)}
}
// Rounded, stylised novice. Facial features are sculpted meshes.
const avatar=new T.Group();scene.add(avatar);avatar.position.set(0,.04,1.4);avatar.rotation.y=0;
const torsoPivot=new T.Group();torsoPivot.name="torsoPivot";avatar.add(torsoPivot);torsoPivot.position.y=.62;
const torso=new T.Group();torsoPivot.add(torso);torso.position.y=-.62;
function smooth(x,y,z,a,b,c,col,p=torso){
 let o=mesh(new T.SphereGeometry(1,24,16),col,x,y,z,p);o.scale.set(a,b,c);return o
}
function stroke(pts,r,col,p=torso){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),16,r,6,false),col,0,0,0,p)}
const skin=0xd29564,blush=0xbb7957,eye=0x563222,cloth=0x9caeaa,sash=0xd4a63e;
let robePts=[[.34,.38],[.37,.47],[.31,.73],[.27,.99],[.22,1.13],[.13,1.17]].map(([x,y])=>new T.Vector2(x,y));
let robe=mesh(new T.LatheGeometry(robePts,24),cloth,0,0,0,torso);robe.scale.z=.76;
smooth(0,1.11,0,.19,.12,.16,cloth);smooth(0,1.23,0,.105,.15,.1,skin);
const head=new T.Group();torso.add(head);head.position.y=1.24;
const face=new T.Group();head.add(face);face.position.y=-1.24;
smooth(0,1.49,.015,.27,.29,.25,skin,face);
const eyes=[];
for(let s of [-1,1]){
 smooth(s*.267,1.47,.005,.064,.094,.055,skin,face);
 smooth(s*.18,1.43,.198,.065,.034,.035,blush,face);
 let lid=new T.Group();face.add(lid);lid.position.set(s*.115,1.50,.249);eyes.push(lid);
 smooth(0,0,0,.039,.025,.015,eye,lid);
 smooth(-.008,.008,.012,.008,.008,.005,0xffe5c3,lid);
 stroke([[s*.075,1.495,.255],[s*.115,1.486,.255],[s*.155,1.498,.24]],.006,eye,face);
 stroke([[s*.065,1.57,.247],[s*.12,1.59,.237],[s*.17,1.57,.216]],.009,eye,face);
}
smooth(0,1.45,.264,.032,.04,.033,skin,face);
const smile=new T.Group();face.add(smile);smile.position.set(0,1.383,.25);
stroke([[-.073,.01,-.007],[0,-.01,.003],[.073,.01,-.007]],.009,eye,smile);
function sashPanel(back){
 let pos=[],idx=[];
 for(let j=0;j<=14;j++){
  let u=j/14,y=1.12-u*.7,cx=.18-u*.42;
  for(let edge of [-1,1]){
   let x=cx+edge*.085,rad=.26+(1.12-y)*.14;
   let z=Math.sqrt(Math.max(.015,1-(x/rad)**2))*rad*.77;
   pos.push(x,y,(back?-1:1)*(z+.015))
  }
  if(j<14){let k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,sash,0,0,0,torso,{side:T.DoubleSide})
}
sashPanel(false);sashPanel(true);
const legs=[],arms=[];
for(let s of [-1,1]){
 let hip=new T.Group();hip.name="hip";avatar.add(hip);hip.position.set(s*.145,.55,0);
 smooth(0,-.18,0,.12,.24,.13,cloth,hip);
 let knee=new T.Group();knee.name="knee";hip.add(knee);knee.position.y=-.29;
 smooth(0,-.13,0,.105,.19,.11,cloth,knee);
 smooth(0,-.17,.06,.125,.1,.2,0xc3b69b,knee);
 legs.push({hip,knee,s});
 let upper=new T.Group();torso.add(upper);upper.position.set(s*.215,1.06,0);
 smooth(0,-.14,0,.105,.21,.115,cloth,upper);
 let fore=new T.Group();upper.add(fore);fore.position.y=-.27;
 smooth(0,-.12,0,.088,.17,.095,cloth,fore);
 smooth(0,-.265,0,.063,.093,.06,skin,fore);
 arms.push({upper,fore,s});
}
// Two-bone inverse kinematics keeps the palms together in front of the chest.
const downAxis=new T.Vector3(0,-1,0);
function armPose(arm,hand){
 let {upper,fore,s}=arm,origin=upper.position.clone(),dir=hand.clone().sub(origin);
 let d=Math.min(.534,Math.max(.03,dir.length()));dir.normalize();
 let pole=new T.Vector3(s*.7,-.2,-.5);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 let l1=.27,l2=.265,along=(l1*l1-l2*l2+d*d)/(2*d);
 let elbow=origin.clone().addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
 let upperDir=elbow.clone().sub(origin).normalize(),lowerDir=origin.clone().addScaledVector(dir,d).sub(elbow).normalize();
 upper.quaternion.setFromUnitVectors(downAxis,upperDir);
 fore.quaternion.copy(upper.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(downAxis,lowerDir));
}
// Incense brazier
const incense=new T.Group();scene.add(incense);incense.position.set(0,.65,-4.95);
mesh(new T.CylinderGeometry(.53,.6,.12,20),0x715332,0,.06,0,incense);
mesh(new T.CylinderGeometry(.32,.36,.12,20),trim,0,.16,0,incense);
mesh(new T.CylinderGeometry(.48,.29,.32,24),0x987044,0,.36,0,incense);
mesh(new T.TorusGeometry(.46,.045,8,24),trim,0,.52,0,incense).rotation.x=Math.PI/2;
for(let x of [-.1,0,.1])rod([x,.5,0],[x,.95+(.1-Math.abs(x))*.8,0],.013,.01,wood,incense);
const emberMat=new T.MeshBasicMaterial({color:0xff873c});
const embers=[];
for(let x of [-.1,0,.1]){
 let tip=new T.Mesh(new T.SphereGeometry(.023,10,8),emberMat);
 tip.position.set(x,.95+(.1-Math.abs(x))*.8,0);incense.add(tip);embers.push(tip)
}
let puffCanvas=document.createElement('canvas');puffCanvas.width=puffCanvas.height=64;
let puffCtx=puffCanvas.getContext('2d'),gradient=puffCtx.createRadialGradient(32,32,1,32,32,30);
gradient.addColorStop(0,'rgba(255,255,255,.85)');gradient.addColorStop(.45,'rgba(255,255,255,.32)');gradient.addColorStop(1,'rgba(255,255,255,0)');
puffCtx.fillStyle=gradient;puffCtx.fillRect(0,0,64,64);
let puffMap=new T.CanvasTexture(puffCanvas),smoke=[];
for(let i=0;i<(mobile?20:36);i++){
 let o=new T.Sprite(new T.SpriteMaterial({map:puffMap,color:0xe8e0d6,transparent:true,opacity:0,depthWrite:false}));
 incense.add(o);smoke.push(o)
}
let bowStart=-100,goal=null,seatTarget=null,seatAmount=0,bowAmount=0,walkPhase=0,clock=new T.Clock();
const clamp=x=>Math.max(0,Math.min(1,x)),smoothstep=x=>{x=clamp(x);return x*x*(3-2*x)};
let blinkAt=2.8,blinkStart=-10;
function translateNotice(key){return t(key)}
let noticeTimer;function notify(t){let n=document.querySelector('#notice');n.textContent=translateNotice(t);n.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),2200)}
let audio=null,soundOn=false,noise=null,ambientGain=null,volume=1;
function tone(f,d){
 if(!soundOn||!audio||volume<=0)return;
 let now=audio.currentTime;
 let partials=f===230?[[1,.17,.17],[1.48,.08,.11],[2.34,.045,.07],[3.1,.025,.04]]:
  f===196?[[1,.17,3.2],[2.01,.08,2.1],[2.98,.04,1.4],[4.17,.02,.8]]:
  [[1,.12,d],[1.99,.035,d*.65],[3.02,.018,d*.4]];
 for(let [ratio,level,duration] of partials){
  let o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f*ratio;
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,level*volume),now+.008);
  g.gain.exponentialRampToValueAtTime(.0001,now+Math.max(.03,duration));o.connect(g).connect(audio.destination);
  o.start(now);o.stop(now+Math.max(.03,duration)+.02);o.onended=()=>{o.disconnect();g.disconnect()};
 }
}
document.querySelector('#sound').onclick=async function(){
 try{
  audio??=new AudioContext();await audio.resume();soundOn=!soundOn;
  if(soundOn){
   let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0),last=0;
   for(let i=0;i<a.length;i++){last=(last+.025*(Math.random()*2-1))/1.025;a[i]=last*2}
   noise=audio.createBufferSource();noise.buffer=b;noise.loop=true;let f=audio.createBiquadFilter();ambientGain=audio.createGain();
   f.type='lowpass';f.frequency.value=650;ambientGain.gain.value=.1*volume;noise.connect(f).connect(ambientGain).connect(audio.destination);noise.start()
  }else{noise?.stop();noise?.disconnect();ambientGain?.disconnect();window.dispatchEvent(new Event('court-sound-off'))}
  this.textContent=t(soundOn?'声音开':'声音关');this.setAttribute('aria-pressed',soundOn)
 }catch{notify(t('声音暂不可用'))}
};
const peers=new Map();
function receivePlayers(m){
 function add(p){
  if(peers.has(p.id)){peers.get(p.id).state=p;return}
  let model=avatar.clone(true);model.position.set(p.x,.06,p.z);model.rotation.y=p.rotation;
  scene.add(model);peers.set(p.id,{model,state:p});
 }
 if(m.type==='clear'){for(let p of peers.values())scene.remove(p.model);peers.clear()}
 if(m.type==='welcome')m.players.forEach(add);
 if(m.type==='join'||m.type==='state')add(m.player);
 if(m.type==='leave'){let p=peers.get(m.id);if(p)scene.remove(p.model);peers.delete(m.id)}
}
const rooms=createRooms(receivePlayers,s=>window.dispatchEvent(new CustomEvent('court-room-status',{detail:s})));
function connectRoom(url,number){rooms.connect(url,number,()=>({x:avatar.position.x,z:avatar.position.z,rotation:avatar.rotation.y,pose:bowStart>0&&clock.elapsedTime-bowStart<3?'bow':seatTarget&&!goal?'sit':goal?'walk':rituals.claspActive()?'clasp':'stand'}))}
const rituals=initRituals({
 notify, tone:(f,d)=>tone(f,d), bow:()=>{seatTarget=null;bowStart=clock.elapsedTime;tone(330,1)}, 
 stopBow:()=>{bowStart=-100}, bowTime:()=>clock.elapsedTime-bowStart,
 sit:()=>{seatTarget={x:avatar.position.x,z:avatar.position.z};goal=null},
 stand:()=>{seatTarget=null},
 clasp:on=>{avatar.userData.clasp=on},
 quality:()=>quality,setQuality:q=>{quality=['auto','low','high'].includes(q)?q:'auto';adaptiveScale=1;try{localStorage.setItem('court-quality',quality)}catch{}applyQuality()},
 setVolume:v=>{volume=v;if(ambientGain&&audio)ambientGain.gain.setTargetAtTime(.1*v,audio.currentTime,.05)},
 mapMove:(x,z,sit=false)=>{goal=null;seatTarget=sit?{x,z}:null;avatar.position.set(x,.06,z);avatar.rotation.y=0;following=false;closeView=false;
 if(z>12)flyTo([x+1.7,3.1,z-9],[x,2.1,z+4.5]);
 else flyTo([x+.35,2.65,z+6.4],[x,1.65,z-3.8])},
 reset,cameraMode,rooms,connectRoom,
 getPosition:()=>({x:avatar.position.x,z:avatar.position.z})
});
const ray=new T.Raycaster(), ground=new T.Plane(new T.Vector3(0,1,0),0),ptr=new T.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.isPrimary)down={x:e.clientX,y:e.clientY,time:performance.now()}});
renderer.domElement.addEventListener('pointerup',e=>{if(!e.isPrimary||!down)return;let d=down;down=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||performance.now()-d.time>500)return;
ptr.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ptr,camera);let p=new T.Vector3();if(ray.ray.intersectPlane(ground,p)&&Math.abs(p.x)<(p.z>12?23:8)&&p.z>-8&&p.z<47){let sx=Math.round((p.x+6)/3)*3-6,sz=Math.round((p.z+5.7)/3.1)*3.1-5.7;
let isSeat=p.z<10&&Math.abs(sx)<=6&&sz>=-5.71&&sz<=6.71&&Math.hypot(p.x-sx,p.z-sz)<.7;
seatTarget=isSeat?{x:sx,z:sz}:null;goal=isSeat?new T.Vector3(sx,.06,sz):p;goal.y=.06;notify(t(isSeat?'前往坐垫':'缓步前行'))}});
function resize(){let w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);resize();
renderer.domElement.addEventListener('webglcontextlost',e=>{
 e.preventDefault();load.hidden=false;document.querySelector('#load-note').textContent=t('图形已暂停，请重新载入');
 let b=document.createElement('button');b.className='glass';b.textContent=t('重新载入');b.onclick=()=>location.reload();load.querySelector('div').appendChild(b)
});
let sampleTime=0,sampleFrames=0;
let lastFrame=0,lastShadow=0;
function frame(stamp=0){requestAnimationFrame(frame);
if(document.hidden)return;
if(mobile&&stamp-lastFrame<32)return;
if(!sampleTime)sampleTime=stamp;
sampleFrames++;
if(stamp-sampleTime>4000){
 let fps=sampleFrames*1000/(stamp-sampleTime);
 if(quality==='auto'&&fps<(mobile?23:38)&&adaptiveScale>.71){adaptiveScale=Math.max(.7,adaptiveScale-.15);applyQuality()}
 sampleTime=stamp;sampleFrames=0
}
lastFrame=stamp;let dt=Math.min(.08,clock.getDelta()),t=clock.elapsedTime;
if((goal||t-bowStart<3.1||Math.abs(seatAmount-(seatTarget&&!goal?1:0))>.001)&&t-lastShadow>(mobile?.15:.05)){renderer.shadowMap.needsUpdate=true;lastShadow=t}
if(goal){let v=goal.clone().sub(avatar.position);if(v.length()<.12)goal=null;else{v.normalize();avatar.position.addScaledVector(v,Math.min(dt*2.4,goal.distanceTo(avatar.position)));avatar.rotation.y=Math.atan2(v.x,v.z);walkPhase+=dt*9}}
seatAmount+=((seatTarget&&!goal?1:0)-seatAmount)*Math.min(1,dt*5);
let b=t-bowStart;
let bowPose=b>=0&&b<3? (b<.9?smoothstep(b/.9):b<1.7?1:1-smoothstep((b-1.7)/1.3)):0;
bowAmount+=(bowPose-bowAmount)*Math.min(1,dt*15);
torsoPivot.position.y=.62-seatAmount*.34-bowAmount*.14;
torsoPivot.rotation.x=bowAmount*.98+seatAmount*.07;
head.rotation.x=bowAmount*.18;
head.rotation.y=goal?0:Math.sin(t*.42)*.045;
if(t>blinkAt){blinkStart=t;blinkAt=t+2.6+rand()*3}
let blink=Math.max(.035,Math.min(1,Math.abs(t-blinkStart)/.12));
for(let eye of eyes)eye.scale.y=blink*(1-bowAmount*.28);
smile.scale.y=1+bowAmount*.65;smile.scale.x=1+bowAmount*.08;
for(let {hip,knee,s} of legs){
 hip.position.y=.55-seatAmount*.34-bowAmount*.14;
 hip.rotation.x=-seatAmount*.95-bowAmount*.55+(goal?Math.sin(walkPhase+s*Math.PI/2)*.36:0);
 knee.rotation.x=seatAmount*2.35+bowAmount*1.05+(goal?Math.max(0,Math.sin(walkPhase+s*Math.PI/2))*.22:0);
}
let claspAmount=rituals.claspActive()||bowAmount>.02;
for(let arm of arms){
 let s=arm.s,hold=claspAmount?1:0;
 let rest=new T.Vector3(s*.29,.58,.18),prayer=new T.Vector3(s*.032,1.02,.39);
 arm.hand??=rest.clone();
 arm.hand.lerp(hold?prayer:rest,Math.min(1,dt*7));
 armPose(arm,arm.hand);
}
for(let p of peers.values()){
 let k=1-Math.exp(-dt*10),s=p.state;
 p.model.position.x+=(s.x-p.model.position.x)*k;p.model.position.z+=(s.z-p.model.position.z)*k;
 let diff=Math.atan2(Math.sin(s.rotation-p.model.rotation.y),Math.cos(s.rotation-p.model.rotation.y));
 p.model.rotation.y+=diff*k;
 let pivot=p.model.getObjectByName('torsoPivot');
 if(pivot){pivot.rotation.x+=((s.pose==='bow'?.98:s.pose==='sit'?.07:0)-pivot.rotation.x)*k;pivot.position.y+=(.62-(s.pose==='sit'?.34:s.pose==='bow'?.14:0)-pivot.position.y)*k}
}
rituals.update(b);rituals.seated(!!seatTarget&&!goal);rituals.yard(avatar.position.z);
let outdoor=avatar.position.z>12;
let fov=outdoor?53:43;
if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
let burning=rituals.incenseActive();
for(let tip of embers)tip.visible=burning;
for(let i=0;i<smoke.length;i++){
 let o=smoke[i];o.visible=burning;if(!burning)continue;
 let q=(t*.13+i/smoke.length)%1;
 o.position.set(Math.sin(q*9-t*.7)*q*.32,.99+q*2.1,Math.cos(q*7+t*.5)*q*.13);
 let size=.055+q*.34;o.scale.set(size*(.7+q*.5),size*1.5,1);
 o.material.opacity=Math.sin(q*Math.PI)*.3;o.material.rotation=Math.sin(t*.4+i)*.35
}
if(cameraFlight){
 let k=1-Math.exp(-dt*5);
 camera.position.lerp(cameraFlight.pos,k);controls.target.lerp(cameraFlight.target,k);
 if(camera.position.distanceTo(cameraFlight.pos)<.015&&controls.target.distanceTo(cameraFlight.target)<.015){camera.position.copy(cameraFlight.pos);controls.target.copy(cameraFlight.target);cameraFlight=null}
 }else if(following&&goal){
 let desired=avatar.position.clone().add(new T.Vector3(0,1.2,-1));
 let delta=desired.sub(controls.target).multiplyScalar(Math.min(1,dt*3));
 controls.target.add(delta);camera.position.add(delta);
 }else if(closeView){
 let desired=avatar.position.clone().add(new T.Vector3(0,1.32,0));controls.target.lerp(desired,Math.min(1,dt*3));
 }
 controls.autoRotate=rituals.woodActive()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;controls.autoRotateSpeed=.35;controls.update(dt);camera.position.x=T.MathUtils.clamp(camera.position.x,camera.position.z>12?-27:-9.2,camera.position.z>12?27:9.2);camera.position.y=T.MathUtils.clamp(camera.position.y,.65,camera.position.z>12?9:5.75);camera.position.z=T.MathUtils.clamp(camera.position.z,-14,48);renderer.render(scene,camera)}
frame();load.hidden=true;
