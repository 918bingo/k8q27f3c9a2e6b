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
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.15:1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;world.appendChild(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(0xc7d6c6);scene.fog=new T.FogExp2(0xc7d6c6,.018);
const camera=new T.PerspectiveCamera(43,1,.1,180);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.2;controls.minDistance=5;controls.maxDistance=48;controls.enablePan=true;controls.screenSpacePanning=false;
function reset(){camera.position.set(3,4.8,15);controls.target.set(0,2.5,-5);controls.update()}
reset();
scene.add(new T.HemisphereLight(0xffecd1,0x6f897a,2.0));
const sun=new T.DirectionalLight(0xffe2ac,3.0);sun.position.set(-12,22,8);sun.castShadow=true;sun.shadow.mapSize.set(mobile?512:1024,mobile?512:1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:65});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;scene.add(sun);
let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const mats=new Map();function mat(c,opts={}){let k=c+JSON.stringify(opts);if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.88,...opts}));return mats.get(k)}
function mesh(g,c,x,y,z,parent=scene,opts={}){let o=new T.Mesh(g,mat(c,opts));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(x,y,z,a,b,c,col,p=scene){return mesh(new T.BoxGeometry(a,b,c),col,x,y,z,p)}
function ball(x,y,z,a,b,c,col,p=scene,detail=1){let o=mesh(new T.IcosahedronGeometry(1,detail),col,x,y,z,p,{flatShading:true});o.scale.set(a,b,c);return o}
function rod(a,b,r1,r2,col,p=scene){let v=new T.Vector3(...b).sub(new T.Vector3(...a));let o=mesh(new T.CylinderGeometry(r2,r1,v.length(),8),col,...new T.Vector3(...a).addScaledVector(v,.5).toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
const wood=0x86462d, red=0xa74e2f, trim=0xc49451, tile=0x354e49, stone=0x888979;
box(0,-.24,0,100,.4,100,0x7d8961);
for(let i=0;i<20;i++){let a=i/20*Math.PI*2,r=48+rand()*18;let m=ball(Math.cos(a)*r,0,Math.sin(a)*r,12+rand()*12,7+rand()*16,12+rand()*10,0x627e70,scene,1);m.rotation.y=rand()*6}
box(0,.12,-9,16,.28,10,0x777564);box(0,.35,-9,15,.22,9.5,stone);
box(0,.54,-9,14.3,.2,8.8,0xa09a83);
for(let i=0;i<3;i++)box(0,.1+i*.14,-3.5-i*.43,6-i*.2,.2,1,stone);
box(0,2.65,-12.9,12,4.1,.3,wood);
for(let side of [-1,1]){box(side*5.85,2.65,-9.7,.3,4.1,6.6,wood);box(side*3.85,2.7,-6.32,4.1,3.9,.2,red)}
box(0,4.48,-6.32,3.6,.55,.2,red);
// Warm interior and a seated figure
box(0,1,-10.4,3.2,.7,1.7,0x72432c);
mesh(new T.CylinderGeometry(1.05,1.2,.24,20),trim,0,1.43,-10.4);
let halo=mesh(new T.TorusGeometry(.74,.065,8,40),trim,0,2.9,-10.75);
ball(0,2.1,-10.3,.75,.28,.49,trim);
ball(0,2.57,-10.4,.4,.63,.34,trim);
ball(0,3.22,-10.38,.27,.32,.26,trim);
ball(0,3.5,-10.38,.13,.15,.13,trim);
for(let side of [-1,1])rod([side*.34,2.75,-10.4],[side*.4,2.24,-10.05],.12,.09,trim);

for(let x of [-5.8,-3.3,3.3,5.8]){
 rod([x,.65,-5.8],[x,4.8,-5.8],.2,.17,red);
 mesh(new T.CylinderGeometry(.28,.31,.3,12),stone,x,.75,-5.8)
}
for(let x of [-4.6,-2.35,2.35,4.6]){
 box(x,2.8,-6.13,1.5,2.5,.12,0x4b3426);
 for(let j=-3;j<=3;j++)box(x+j*.2,2.8,-6.02,.035,2.4,.06,trim);
 for(let j=-4;j<=4;j++)box(x,2.8+j*.26,-5.99,1.45,.035,.07,wood)
}
box(0,4.7,-5.8,13,.27,.44,wood);
box(0,4.57,-5.48,2,.48,.12,0x563820);
let label=document.createElement('canvas');label.width=512;label.height=128;
let ctx=label.getContext('2d');
function paintSign(){ctx.fillStyle='#563820';ctx.fillRect(0,0,512,128);ctx.fillStyle='#edca83';ctx.font=language()==='en'?'62px serif':'76px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(language()==='en'?'Still Hall':'清 心 堂',256,66)}
paintSign();
let labelTex=new T.CanvasTexture(label);labelTex.colorSpace=T.SRGBColorSpace;
window.addEventListener('court-language-change',()=>{paintSign();labelTex.needsUpdate=true});
let sign=new T.Mesh(new T.PlaneGeometry(1.9,.45),new T.MeshBasicMaterial({map:labelTex}));sign.position.set(0,4.57,-5.409);scene.add(sign);
for(let x of [-2.45,2.45]){
 rod([x,4.7,-5.4],[x,4.13,-5.4],.025,.025,wood);
 ball(x,3.88,-5.4,.26,.32,.26,0xd69a4d);
 mesh(new T.CylinderGeometry(.16,.16,.08,12),trim,x,4.15,-5.4);
 mesh(new T.CylinderGeometry(.15,.15,.08,12),trim,x,3.61,-5.4);
 rod([x,3.58,-5.4],[x,3.36,-5.4],.035,.025,red)
}

// Curved hipped tile roof with individual raised tile seams
function roof(cx,cy,cz,w,d,h){
 const n=40,m=12,verts=[],idx=[];
 function point(u,v,side){let half=w/2*(.56+.44*v),x=u*half,z=side*d/2*v,y=cy+h*Math.pow(1-v,1.6)+.46*Math.pow(Math.abs(u),8)*Math.pow(v,3);return [cx+x,y,cz+z]}
 for(let side of [-1,1]){
  let start=verts.length/3;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)verts.push(...point(i/n*2-1,j/m,side));
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){let k=start+j*(n+1)+i;idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,tile,0,0,0,scene,{side:T.DoubleSide});
 for(let side of [-1,1]){
  for(let i=0;i<=44;i++){let u=i/22-1,pts=[];for(let j=0;j<=10;j++){let p=point(u,j/10,side);p[1]+=.055;pts.push(new T.Vector3(...p))}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.043,5,false),0x52665c,0,0,0)}
  let pts=[];for(let i=0;i<=24;i++)pts.push(new T.Vector3(...point(i/12-1,1,side)));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.13,6,false),tile,0,0,0)
 }
 rod([cx-w*.29,cy+h+.1,cz],[cx+w*.29,cy+h+.1,cz],.16,.16,tile);
 for(let s of [-1,1]){rod([cx+s*w*.28,cy+h+.1,cz],[cx+s*w*.32,cy+h+.48,cz],.13,.07,tile)}
}
roof(0,4.85,-9,16,11,2.8);
// Distant courtyard walls
for(let s of [-1,1]){box(s*15,1,-4,1,2,27,0xa79b80);box(s*15,2.04,-4,1.35,.22,27,tile)}
// Stone path
for(let row=0;row<24;row++){
 let z=-3+row*.85;
 for(let col=0;col<4;col++){let x=(col-1.5)*.91+(row%2?.14:-.14);let o=box(x,.015,z,.87,.055,.80,[0x969381,0xa09a87,0x8f907c][Math.floor(rand()*3)]);o.rotation.y=(rand()-.5)*.025}
}
function lantern(x,z){
 box(x,.14,z,.9,.28,.9,stone);box(x,.58,z,.36,.75,.36,stone);
 box(x,.98,z,.74,.18,.74,stone);box(x,1.25,z,.48,.42,.48,0xe3b96c);
 for(let dx of [-.29,.29])for(let dz of [-.29,.29])box(x+dx,1.27,z+dz,.09,.5,.09,stone);
 let cap=mesh(new T.ConeGeometry(.75,.42,4),stone,x,1.65,z);cap.rotation.y=Math.PI/4;
 ball(x,1.92,z,.13,.17,.13,stone)
}
for(let z of [-1,5,11])for(let s of [-1,1])lantern(s*3.1,z);
// Trees with branching trunks and clustered foliage
function tree(x,z,scale){
 let p=new T.Group();scene.add(p);p.position.set(x,0,z);p.scale.setScalar(scale);
 rod([0,0,0],[.25,3.7,0],.4,.19,0x5b4934,p);
 for(let j=0;j<5;j++){
  let a=j*1.256+rand()*.3,xx=Math.cos(a)*(1.3+rand()),zz=Math.sin(a)*(1.3+rand()),yy=3.4+rand()*2;
  rod([.18,2.2,0],[xx,yy,zz],.16,.055,0x5b4934,p);
  for(let k=0;k<5;k++){let o=ball(xx+(rand()-.5)*1.5,yy+rand()*.6,zz+(rand()-.5)*1.5,1.1+rand()*.7,.55+rand()*.45,1.1+rand()*.6,[0x476d45,0x58794b,0x6f8951,0x3e6244][Math.floor(rand()*4)],p,1);o.rotation.y=rand()*6}
 }
}
for(let s of [-1,1])for(let z of [-14,-6,2,10,18])tree(s*(10+rand()*3),z+rand()*2,.78+rand()*.42);
// Meadow stones and grasses, instanced for mobile
for(let i=0;i<40;i++){let x=(rand()>.5?1:-1)*(4+rand()*10),z=-14+rand()*34;ball(x,.06,z,.2+rand()*.55,.15+rand()*.3,.2+rand()*.45,0x80816d)}
let grass=new T.InstancedMesh(new T.ConeGeometry(.035,.25,3),mat(0x637c43),1400),dummy=new T.Object3D();
for(let i=0;i<1400;i++){dummy.position.set((rand()>.5?1:-1)*(2.3+rand()*12),.05,-14+rand()*35);dummy.rotation.z=(rand()-.5)*.7;dummy.scale.setScalar(.5+rand()*1.2);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}scene.add(grass);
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
// Avatar, separate torso and limbs for bowing
const avatar=new T.Group();scene.add(avatar);avatar.position.set(0,.06,3.5);avatar.rotation.y=Math.PI;
const torso=new T.Group();avatar.add(torso);
mesh(new T.CylinderGeometry(.22,.42,.88,12),0x9e6337,0,.77,0,torso);
mesh(new T.CylinderGeometry(.26,.27,.09,12),trim,0,.65,0,torso);
ball(0,1.39,0,.24,.27,.24,0xd7a578,torso,2);
const arms=[];
for(let s of [-1,1]){
 let pivot=new T.Group();torso.add(pivot);pivot.position.set(s*.2,1.1,0);pivot.userData.side=s;arms.push(pivot);
 rod([0,0,0],[s*.12,-.26,.18],.11,.09,0xa76c3a,pivot);
 rod([s*.12,-.26,.18],[-s*.14,-.12,.32],.09,.065,0xa76c3a,pivot);
 ball(-s*.145,-.11,.33,.065,.09,.06,0xd7a578,pivot);
 box(s*.15,.2,0,.19,.36,.22,0x594532,avatar)
}
let ring=new T.Group();torso.add(ring);
for(let i=0;i<18;i++){let a=i/18*Math.PI*2;ball(Math.cos(a)*.28,1.02+Math.sin(a)*.19,.22,.035,.035,.035,trim,ring)}ring.visible=false;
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
 mapMove:(x,z)=>{goal=null;avatar.position.set(x,.06,z);avatar.rotation.y=Math.PI;camera.position.set(x+3,4.8,z+11.5);controls.target.set(x,2.5,z-8.5);controls.update()},
 reset
});
const ray=new T.Raycaster(), ground=new T.Plane(new T.Vector3(0,1,0),0),ptr=new T.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.isPrimary)down={x:e.clientX,y:e.clientY,time:performance.now()}});
renderer.domElement.addEventListener('pointerup',e=>{if(!e.isPrimary||!down)return;let d=down;down=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||performance.now()-d.time>500)return;
ptr.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ptr,camera);let p=new T.Vector3();if(ray.ray.intersectPlane(ground,p)&&Math.abs(p.x)<13&&p.z>-3&&p.z<20){goal=p;goal.y=.06;notify(t('缓步前行'))}});
function resize(){let w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
addEventListener('resize',resize);resize();
let lastFrame=0,lastShadow=0;
function frame(stamp=0){requestAnimationFrame(frame);
if(mobile&&stamp-lastFrame<32)return;
lastFrame=stamp;let dt=Math.min(.08,clock.getDelta()),t=clock.elapsedTime;
if((goal||t-bowStart<1.6||arms.some(a=>Math.abs(a.rotation.z-(rituals.claspActive()?0:a.userData.side*.85))>.02))&&t-lastShadow>(mobile?.15:.05)){renderer.shadowMap.needsUpdate=true;lastShadow=t}
if(goal){let v=goal.clone().sub(avatar.position);if(v.length()<.12)goal=null;else{v.normalize();avatar.position.addScaledVector(v,Math.min(dt*2.4,goal.distanceTo(avatar.position)));avatar.rotation.y=Math.atan2(v.x,v.z)}}
for(let arm of arms){let target=rituals.claspActive()?0:arm.userData.side*.85;arm.rotation.z+=(target-arm.rotation.z)*Math.min(1,dt*7)}
let b=t-bowStart;torso.rotation.x=b<1.5?Math.sin(Math.PI*b/1.5)*.95:0;
for(let i=0;i<smoke.length;i++){let q=(t*.17+i/smoke.length)%1,o=smoke[i];o.position.set(Math.sin(q*8+t)*q*.25,.98+q*1.8,Math.cos(q*7+t)*q*.17);o.scale.setScalar(.035+q*.17);o.material.opacity=rituals.incenseActive()?Math.sin(q*Math.PI)*.19:0}
controls.autoRotate=rituals.woodActive()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;controls.autoRotateSpeed=.35;controls.update(dt);renderer.render(scene,camera)}
frame();load.hidden=true;
