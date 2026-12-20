import {buildHall} from './hall.js';
import {t,language} from './i18n.js';
import {initRituals} from './rituals.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const mobile=new URLSearchParams(location.search).get('mobile')==='1'||matchMedia('(pointer: coarse)').matches||innerWidth<=800;
document.documentElement.classList.toggle('mobile-preview',mobile);
const world=document.querySelector('#world'), load=document.querySelector('#load');
let renderer;
try{renderer=new T.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:mobile?'default':'high-performance'})}catch(e){document.querySelector('#load-note').textContent=t('此浏览器未启用 WebGL，请使用新版 Chrome 或 Safari。');throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.15:1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;world.appendChild(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x637982);scene.fog=new T.FogExp2(0x637982,.008);
const camera=new T.PerspectiveCamera(43,1,.1,180);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.2;controls.minDistance=2.3;controls.maxDistance=14;controls.enablePan=true;controls.screenSpacePanning=false;
function reset(){camera.position.set(.35,2.65,7.8);controls.target.set(0,1.65,-4.8);controls.update()}
reset();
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
const fill=new T.DirectionalLight(0xffe6bd,.65);fill.position.set(0,3,9);scene.add(fill);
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
const torso=new T.Group();avatar.add(torso);
function smooth(x,y,z,a,b,c,col,p=torso){
 let o=mesh(new T.SphereGeometry(1,24,16),col,x,y,z,p);o.scale.set(a,b,c);return o
}
function stroke(pts,r,col,p=torso){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),16,r,6,false),col,0,0,0,p)}
const skin=0xd29564, blush=0xbb7957, eye=0x563222, cloth=0x9caeaa, seam=0x788f8d, sash=0xd4a63e;
let robePts=[[.34,.38],[.37,.47],[.31,.73],[.27,.99],[.22,1.13],[.13,1.17]].map(([x,y])=>new T.Vector2(x,y));
let robe=mesh(new T.LatheGeometry(robePts,24),cloth,0,0,0,torso);robe.scale.z=.76;
smooth(0,1.11,0,.19,.12,.16,cloth);
smooth(0,1.23,0,.105,.15,.1,skin);
smooth(0,1.49,.015,.27,.29,.25,skin);
for(let s of [-1,1]){
 smooth(s*.267,1.47,.005,.064,.094,.055,skin);
 smooth(s*.18,1.43,.198,.065,.034,.035,blush);
 stroke([[s*.06,1.5,.253],[s*.115,1.48,.248],[s*.17,1.5,.222]],.012,eye);
 stroke([[s*.065,1.57,.247],[s*.12,1.59,.237],[s*.17,1.57,.216]],.009,eye);
}
smooth(0,1.45,.264,.032,.04,.033,skin);
stroke([[-.073,1.393,.243],[0,1.373,.253],[.073,1.393,.243]],.009,eye);
// A diagonal saffron robe panel, curved to the chest.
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
for(let s of [-1,1]){
 smooth(s*.145,.28,0,.12,.24,.13,cloth,avatar);
 smooth(s*.145,.105,.06,.125,.1,.2,0xc3b69b,avatar)
}
const arms=[];
for(let s of [-1,1]){
 let pivot=new T.Group();torso.add(pivot);pivot.position.set(s*.215,1.06,0);pivot.userData.side=s;arms.push(pivot);
 smooth(s*.025,-.13,.01,.115,.23,.13,cloth,pivot);
 let fore=smooth(s*.005,-.29,.12,.1,.17,.11,cloth,pivot);fore.rotation.x=-.65;
 smooth(-s*.055,-.3,.25,.07,.095,.07,skin,pivot)
}
let ring=new T.Group();torso.add(ring);ring.visible=false;
// Incense brazier
const incense=new T.Group();scene.add(incense);incense.position.set(0,.65,-4.95);
mesh(new T.CylinderGeometry(.53,.6,.12,20),0x715332,0,.06,0,incense);
mesh(new T.CylinderGeometry(.32,.36,.12,20),trim,0,.16,0,incense);
mesh(new T.CylinderGeometry(.48,.29,.32,24),0x987044,0,.36,0,incense);
mesh(new T.TorusGeometry(.46,.045,8,24),trim,0,.52,0,incense).rotation.x=Math.PI/2;
for(let x of [-.1,0,.1])rod([x,.5,0],[x,.95+(.1-Math.abs(x))*.8,0],.013,.01,wood,incense);
let smoke=[];
for(let i=0;i<18;i++){let o=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xf5e8ce,transparent:true,opacity:0,depthWrite:false}));incense.add(o);smoke.push(o)}
let incenseOn=false,beadsOn=false,bowStart=-100,steps=0,goal=null,clock=new T.Clock();
function translateNotice(key){return t(key)}
let noticeTimer;function notify(t){let n=document.querySelector('#notice');n.textContent=translateNotice(t);n.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),2200)}
let audio=null,soundOn=false,noise=null;
function tone(f,d){if(!soundOn)return;let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0011,.12*volume),t+.03);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(audio.destination);o.start();o.stop(t+d)}
document.querySelector('#sound').onclick=async function(){try{audio??=new AudioContext();await audio.resume();soundOn=!soundOn;if(soundOn){let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0),last=0;for(let i=0;i<a.length;i++){last=(last+.025*(Math.random()*2-1))/1.025;a[i]=last*2}noise=audio.createBufferSource();noise.buffer=b;noise.loop=true;let f=audio.createBiquadFilter(),g=audio.createGain();f.type='lowpass';f.frequency.value=650;g.gain.value=.1;noise.connect(f).connect(g).connect(audio.destination);noise.start();tone(440,.7)}else noise?.stop();this.textContent=t(soundOn?'声音开':'声音关');this.setAttribute('aria-pressed',soundOn)}catch{notify(t('声音暂不可用'))}};
let volume=1;
const rituals=initRituals({
 notify, tone:(f,d)=>tone(f,d), bow:()=>{bowStart=clock.elapsedTime;tone(330,1)},
 clasp:on=>{ring.visible=false;torso.rotation.z=0;avatar.userData.clasp=on},
 setVolume:v=>{volume=v},
 mapMove:(x,z)=>{goal=null;avatar.position.set(x,.06,z);avatar.rotation.y=0;camera.position.set(x+.35,2.65,z+6.4);controls.target.set(x,1.65,z-3.8);controls.update()},
 reset
});
const ray=new T.Raycaster(), ground=new T.Plane(new T.Vector3(0,1,0),0),ptr=new T.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.isPrimary)down={x:e.clientX,y:e.clientY,time:performance.now()}});
renderer.domElement.addEventListener('pointerup',e=>{if(!e.isPrimary||!down)return;let d=down;down=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||performance.now()-d.time>500)return;
ptr.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ptr,camera);let p=new T.Vector3();if(ray.ray.intersectPlane(ground,p)&&Math.abs(p.x)<8&&p.z>-8&&p.z<10){goal=p;goal.y=.06;notify(t('缓步前行'))}});
function resize(){let w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
addEventListener('resize',resize);resize();
let lastFrame=0,lastShadow=0;
function frame(stamp=0){requestAnimationFrame(frame);
if(mobile&&stamp-lastFrame<32)return;
lastFrame=stamp;let dt=Math.min(.08,clock.getDelta()),t=clock.elapsedTime;
if((goal||t-bowStart<1.6||arms.some(a=>Math.abs(a.rotation.z-(rituals.claspActive()?0:a.userData.side*.18))>.02))&&t-lastShadow>(mobile?.15:.05)){renderer.shadowMap.needsUpdate=true;lastShadow=t}
if(goal){let v=goal.clone().sub(avatar.position);if(v.length()<.12)goal=null;else{v.normalize();avatar.position.addScaledVector(v,Math.min(dt*2.4,goal.distanceTo(avatar.position)));avatar.rotation.y=Math.atan2(v.x,v.z)}}
for(let arm of arms){let target=rituals.claspActive()?0:arm.userData.side*.18;arm.rotation.z+=(target-arm.rotation.z)*Math.min(1,dt*7)}
let b=t-bowStart;torso.rotation.x=b<1.5?Math.sin(Math.PI*b/1.5)*.95:0;
for(let i=0;i<smoke.length;i++){let q=(t*.17+i/smoke.length)%1,o=smoke[i];o.position.set(Math.sin(q*8+t)*q*.25,.98+q*1.8,Math.cos(q*7+t)*q*.17);o.scale.setScalar(.035+q*.17);o.material.opacity=rituals.incenseActive()?Math.sin(q*Math.PI)*.19:0}
controls.autoRotate=rituals.woodActive()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;controls.autoRotateSpeed=.35;controls.update(dt);camera.position.x=T.MathUtils.clamp(camera.position.x,-9.2,9.2);camera.position.y=T.MathUtils.clamp(camera.position.y,.65,5.75);camera.position.z=T.MathUtils.clamp(camera.position.z,-14,10.8);renderer.render(scene,camera)}
frame();load.hidden=true;
