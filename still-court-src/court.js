import {coffee} from './coffee.js';
import {bounds,inPond,blockedBank} from './grounds.js';
import {climate} from './climate.js';
import {bakeAtlas} from "./atlas-camera.js";
import {assemble,floorLevel,slot,tower,completed} from './studio/assembly.js';
import {benches,nearestBench,benchView,takePhoto} from './benches.js';
import {buildHall} from './hall.js';
import {createNavigation} from './navigation.js';
import {buildCourtyard} from './courtyard.js';
import {t,language} from './i18n.js';
import {initRituals} from './rituals.js';
import {createRooms} from './rooms.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {showStudio} from './studio/viewer.js';
if(new URLSearchParams(location.search).get('view')==='studio')showStudio();
else runCourt();
function runCourt(){
// Production pages sit two levels below the site home.
if(/\/(zh-hant|en)\/sanctum\/(?:index\.html)?$/.test(location.pathname)){
 document.querySelector('#home-link').href=new URL('../../',location.href).href
}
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
applyQuality();renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;world.appendChild(renderer.domElement);
const scene=new T.Scene();let sky=document.createElement('canvas');sky.width=1024;sky.height=512;
scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;scene.fog=new T.FogExp2(0xc1e5f3,.011);
const camera=new T.PerspectiveCamera(43,1,.1,180);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.2;controls.minDistance=2.3;controls.maxDistance=20;controls.enablePan=true;controls.screenSpacePanning=false;
let cameraFlight=null,following=false,closeView=false;
function flyTo(pos,target){cameraFlight={pos:new T.Vector3(...pos),target:new T.Vector3(...target)}}
function reset(){if(resting){flyTo(...benchView(resting.bench,camera.aspect));return}following=false;closeView=false;flyTo([.35,3.37,7.8],[0,2.37,-4.8])}
controls.addEventListener('start',()=>{cameraFlight=null;following=false;closeView=false;autoCamera=false});
function cameraMode(mode){
 following=mode==='follow';closeView=mode==='close';
 if(closeView){let p=avatar.position;flyTo([p.x+.35,1.65,p.z+2.6],[p.x,1.32,p.z])}
 else if(following){let p=avatar.position;flyTo([p.x+2,2.5,p.z+5],[p.x,1.2,p.z-1])}
 else reset()
}
const initialView=new URLSearchParams(location.search).get('view');
const previewBench=benches.find(b=>initialView==='bench-'+b.id);
const portraitView=initialView==='portrait';
const entranceView=portraitView||initialView==='plaque';
const views={
 cafe:[[5.12,2.45,43.6],[13,1.99,43.6],[10.46,43.56]],
 teaside:[[10.8,2.5,52.7],[13.25,1.84,45.8],[12.1,48.8]],
 altar:[[0,2.5,2.6],[0,2.68,-11],[1.4,-6.67]],
 exit:[[0,2.42,-1],[0,2.6,12],[1.5,5]],
 gate:[[0,3.4,56],[0,2.36,44],[0,48]],
 bridge:[[27,3.1,30],[21,1.26,24],[21,24]],
 pond:[[6.8,3.3,40],[11,.8,33],[6.25,33]],
 approach:[[0,9.4,43],[0,1.55,28],[-1.5,33.6]],
 bell:[[4,2.3,26],[8,2.42,19.5],[5.05,19.5]],
 front:[[0,3.15,26.55],[0,2.66,11.5],[-1.65,15.65]],side:[[19.7,2.49,8],[10,2.1,4],[14.6,5]],site:[[-16.5,2.35,28],[-17,1.78,17],[-15.5,22]],tower:[[5.6,3.4,38.8],[0,2.24,29],[.6,32.5]]};
const view=views[initialView];
if(innerWidth/innerHeight<.85){
 views.cafe[0]=[1.05,2.74,42.85];views.cafe[1]=[12,1.99,43.56];views.altar[0]=[0,2.65,11];views.exit[0]=[0,2.65,-7]
}
if(view){camera.position.set(...view[0]);controls.target.set(...view[1])}
else if(previewBench){
 const {x,z}=previewBench;
 camera.position.set(x,2.12,z+5.85);controls.target.set(x,1,z);
}else if(entranceView){
 camera.position.set(0,3.36,22.6);controls.target.set(0,2.67,12);
}else{
 camera.position.set(.35,3.47,9.5);controls.target.set(0,2.37,-4.8);
}
controls.update();
const hemi=new T.HemisphereLight(0xe2f3ff,0xead6ba,2.1);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff0d6,2.05);sun.position.set(-12,22,8);sun.castShadow=true;sun.shadow.mapSize.set(mobile?512:1024,mobile?512:1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:65});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;scene.add(sun);
let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const mats=new Map();function mat(c,opts={}){let k=c+JSON.stringify(opts);if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.88,...opts}));return mats.get(k)}
function mesh(g,c,x,y,z,parent=scene,opts={}){let o=new T.Mesh(g,mat(c,opts));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(x,y,z,a,b,c,col,p=scene){return mesh(new T.BoxGeometry(a,b,c),col,x,y,z,p)}
function ball(x,y,z,a,b,c,col,p=scene,detail=1){let o=mesh(new T.IcosahedronGeometry(1,detail),col,x,y,z,p,{flatShading:true});o.scale.set(a,b,c);return o}
function rod(a,b,r1,r2,col,p=scene){let v=new T.Vector3(...b).sub(new T.Vector3(...a));let o=mesh(new T.CylinderGeometry(r2,r1,v.length(),8),col,...new T.Vector3(...a).addScaledVector(v,.5).toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
const wood=0x86462d,trim=0xc49451;
const navigation=createNavigation();
const hallStart=scene.children.length;
buildHall({scene,mesh,box,rod,mat});
for(const o of scene.children.slice(hallStart))o.position.y+=.72;
assemble(scene,navigation);
buildCourtyard({scene,mesh,box,rod,navigation});
const tableStart=scene.children.length;
// Incense table in front of the altar.
box(0,.72,-8.05,3.25,.16,1.12,0x402419);
box(0,.62,-8.05,3.05,.09,1.0,0x754329);
for(let x of [-1.36,1.36])for(let z of [-8.42,-7.68]){
 box(x,.3,z,.14,.6,.14,0x54301e);
}
for(let x of [-1.35,1.35]){
 mesh(new T.CylinderGeometry(.11,.15,.08,16),trim,x,.84,-8.05);
 mesh(new T.CylinderGeometry(.038,.055,.46,12),0xe0cba1,x,1.1,-8.05)
}
for(const o of scene.children.slice(tableStart))o.position.y+=.72;
const fill=new T.DirectionalLight(0xfff9ee,1.13);fill.position.set(0,3,9);scene.add(fill);
for(let x of [-5,0,5]){
 let light=new T.PointLight(0xffddac,12,10,2);light.position.set(x,3.8,-10);scene.add(light);
}
// Combine static meshes by material to reduce draw calls on phones.
scene.updateMatrixWorld(true);
const batches=new Map(), originals=[];
scene.traverse(o=>{
 if(o.material?.vertexColors||!o.isMesh||o.isInstancedMesh||!o.material.isMeshStandardMaterial)return;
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
batches.clear();originals.length=0;
// The log points radially at the bell. The ropes follow its pendulum arc.
const striker=new T.Group();scene.add(striker);
const log=mesh(new T.CylinderGeometry(.16,.18,1.35,16),0x6d4025,0,0,0,striker);
log.rotation.z=Math.PI/2;
const ropes=[-1,1].map(()=>mesh(new T.CylinderGeometry(.025,.025,1,8),wood,0,0,0,striker));
const ropeUp=new T.Vector3(0,1,0);
function positionStriker(theta){
 let cx=10+Math.sin(theta)*1.15,cy=3.8-Math.cos(theta)*1.15,cz=19.5;
 log.position.set(cx,cy,cz);
 for(let i=0;i<2;i++){
  let dx=(i?1:-1)*.43,top=new T.Vector3(10+dx,3.8,cz),bottom=new T.Vector3(cx+dx,cy+.08,cz);
  let v=top.clone().sub(bottom),len=v.length(),rope=ropes[i];
  rope.position.copy(bottom).addScaledVector(v,.5);
  rope.quaternion.setFromUnitVectors(ropeUp,v.normalize());rope.scale.y=len
 }
}
positionStriker(0);
const tags=document.createElement('div');tags.id='court-tags';document.body.appendChild(tags);
function makeTag(label){
 let el=document.createElement('span');el.className='court-name';el.textContent=label;tags.appendChild(el);return el
}
let ownTag=makeTag('我 · 清心客');
function projectTag(el,obj){
 let p=obj.position.clone().add(new T.Vector3(0,1.94,0)).project(camera);
 el.hidden=p.z>1||p.z< -1||Math.abs(p.x)>1||Math.abs(p.y)>1;
 el.style.left=(p.x*.5+.5)*innerWidth+'px';el.style.top=(-p.y*.5+.5)*innerHeight+'px'
}
// Rounded, stylised novice. Facial features are sculpted meshes.
const avatar=new T.Group();scene.add(avatar);avatar.position.set(0,.04,portraitView?16.35:entranceView?14.8:1.4);avatar.rotation.y=portraitView?0:Math.PI;
if(view){avatar.position.set(view[2][0],.06,view[2][1]);avatar.rotation.y=Math.atan2(view[1][0]-view[2][0],view[1][2]-view[2][1])}
if(previewBench){
 const side=previewBench.x<0?1:-1;
 avatar.position.set(previewBench.approach.x,.06,previewBench.approach.z);
 avatar.rotation.y=-side*2;
}
const torsoPivot=new T.Group();torsoPivot.name="torsoPivot";avatar.add(torsoPivot);torsoPivot.position.y=.62;
const torso=new T.Group();torsoPivot.add(torso);torso.position.y=-.62;
function smooth(x,y,z,a,b,c,col,p=torso){
 let o=mesh(new T.SphereGeometry(1,32,24),col,x,y,z,p);o.scale.set(a,b,c);return o
}
function stroke(pts,r,col,p=torso){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),24,r,8,false),col,0,0,0,p)}
const skin=0xe3ad86,eye=0x302019,cloth=0xd99424,sash=0xf1b947;
let robePts=[[.34,.38],[.37,.47],[.31,.73],[.27,.99],[.22,1.13],[.13,1.17]].map(([x,y])=>new T.Vector2(x,y));
// A fine woven surface for the robe, with a restrained satin sash.
let weaveCanvas=document.createElement('canvas');weaveCanvas.width=weaveCanvas.height=128;
let weave=weaveCanvas.getContext('2d');weave.fillStyle='#f4f2e9';weave.fillRect(0,0,128,128);
for(let i=0;i<128;i+=2){
 weave.fillStyle=i%4?'rgba(119,112,96,.10)':'rgba(255,255,255,.35)';
 weave.fillRect(i,0,1,128);weave.fillRect(0,i,128,1)
}
let weaveTexture=new T.CanvasTexture(weaveCanvas);weaveTexture.colorSpace=T.SRGBColorSpace;
weaveTexture.wrapS=weaveTexture.wrapT=T.RepeatWrapping;weaveTexture.repeat.set(5,5);
mat(cloth).map=weaveTexture;mat(cloth).roughness=.9;mat(cloth).needsUpdate=true;
mat(sash).roughness=.58;
let robeCurve=new T.SplineCurve(robePts);
let robe=mesh(new T.LatheGeometry(robeCurve.getPoints(32),48),cloth,0,0,0,torso);robe.scale.z=.76;
smooth(0,1.11,0,.19,.12,.16,cloth);smooth(0,1.23,0,.105,.15,.1,skin);
const head=new T.Group();torso.add(head);head.position.y=1.24;
const face=new T.Group();head.add(face);face.position.y=-1.24;
// Rounded, painted novice figure, inspired by the reference sculpture.
const headGeo=new T.SphereGeometry(1,48,36),hp=headGeo.getAttribute('position');
for(let i=0;i<hp.count;i++){
 let x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i),jaw=1-.08*Math.max(0,-y-.25);
 hp.setXYZ(i,x*.335*jaw,y*.335,z*.285);
}
headGeo.computeVertexNormals();
let headMesh=new T.Mesh(headGeo,new T.MeshStandardMaterial({color:skin,roughness:.48}));
headMesh.position.set(0,1.50,.015);face.add(headMesh);
// Smooth blue-grey painted scalp, following the curved forehead and ears.
let capPos=[],capIdx=[];
for(let j=0;j<=20;j++)for(let i=0;i<=64;i++){
 let a=i/64*Math.PI*2,front=Math.cos(a),end=1.52-.47*front,
 phi=j/20*end;
 capPos.push(.338*Math.sin(phi)*Math.sin(a),1.50+.338*Math.cos(phi),.015+.288*Math.sin(phi)*Math.cos(a));
 if(j<20&&i<64){let n=j*65+i;capIdx.push(n,n+65,n+1,n+1,n+65,n+66)}
}
let capGeo=new T.BufferGeometry();capGeo.setAttribute('position',new T.Float32BufferAttribute(capPos,3));capGeo.setIndex(capIdx);capGeo.computeVertexNormals();
mesh(capGeo,0x839a9e,0,0,0,face,{roughness:.32,side:T.DoubleSide});
const eyes=[],brows=[],closedLids=[];
for(let s of [-1,1]){
 smooth(s*.329,1.46,.005,.066,.092,.057,skin,face);
 smooth(s*.353,1.46,.034,.027,.049,.026,0xc68b6d,face);
 let lid=new T.Group();face.add(lid);lid.position.set(s*.132,1.51,.278);eyes.push(lid);
 smooth(0,0,0,.045,.039,.022,eye,lid);
 smooth(-.012,.012,.018,.009,.009,.005,0xffead2,lid);
 let closed=new T.Group();face.add(closed);closedLids.push(closed);
 stroke([[s*.087,1.505,.29],[s*.132,1.491,.292],[s*.177,1.507,.265]],.007,eye,closed);
 let brow=new T.Group();face.add(brow);brows.push(brow);
 stroke([[s*.089,1.61,.279],[s*.134,1.624,.269],[s*.176,1.61,.248]],.011,eye,brow);
}
smooth(0,1.455,.301,.026,.028,.027,skin,face);
const smile=new T.Group();face.add(smile);smile.position.set(0,1.378,.276);
stroke([[-.052,.009,-.005],[0,-.009,.004],[.052,.009,-.005]],.009,0x8c4035,smile);
function sashPanel(back){
 let pos=[],idx=[];
 for(let j=0;j<=14;j++){
  let u=j/14,y=1.12-u*.7,cx=.18-u*.42;
  for(let edge of [-1,1]){
   let x=cx+edge*.085,rad=.26+(1.12-y)*.14;
   let z=Math.sqrt(Math.max(.015,1-(x/rad)**2))*rad*.77;
   pos.push(x,y,(back?-1:1)*(z+.027))
  }
  if(j<14){let k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,sash,0,0,0,torso,{side:T.DoubleSide})
}
sashPanel(false);sashPanel(true);
 for(let back of [-1,1])for(let edge of [-1,1]){
  let pts=[];
  for(let j=0;j<=12;j++){
   let u=j/12,y=1.12-u*.7,x=.18-u*.42+edge*.081,rad=.26+(1.12-y)*.14;
   let z=Math.sqrt(Math.max(.015,1-(x/rad)**2))*rad*.77;
   pts.push([x,y,back*(z+.03)])
  }
  stroke(pts,.0045,0xe1ba62,torso)
 }
for(let side of [-1,1]){
 stroke([[side*.11,1.16,.13],[side*.16,1.1,.15],[side*.20,1.04,.15]],.012,0xc1c8b6);
 for(let j=0;j<3;j++){
  let x=side*(.19+j*.032);
  stroke([[x*.9,.48,.22],[x,.62,.21],[x*.86,.78,.19]],.005,0x839893)
 }
}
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
 smooth(-s*.045,-.253,.025,.028,.052,.029,skin,fore);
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
const incense=new T.Group();scene.add(incense);incense.position.set(0,1.52,-8.05);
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
let route=[],autoCamera=false,interaction=null,actionStart=-100,bellStart=-100,bellHit=false;
// Bench sitting is separate from kneeling on an indoor cushion.
let resting=null;
function walkToBench(bench){
 if(navigate(bench.approach.x,bench.approach.z,false,'walkToBench'))interaction.bench=bench;
}
function sitOnBench(){
 const bench=nearestBench(avatar.position);
 if(!bench||resting||(interaction&&interaction.kind!=='walkToBench'))return;
 if(navigate(bench.front.x,bench.front.z,false,'bench')){
  interaction.bench=bench;
  autoCamera=false;
  clearTimeout(noticeTimer);document.querySelector('#notice').classList.remove('show');
 }
}
function startRest(bench){
 resting={bench,amount:0,standing:false,angle:avatar.rotation.y};
 avatar.position.set(bench.x,.06,bench.front.z);
 interaction=null;autoCamera=false;following=false;closeView=false;
 // Orbit round to the front without passing through the sitter.
 cameraFlight=null;
 resting.startOffset=camera.position.clone().sub(controls.target);
 resting.startTarget=controls.target.clone();
}
function getUp(){
 if(resting)resting.standing=true;
}
function updateRest(dt){
 const r=resting;
 if(!r)return 0;
 const {bench}=r;
 r.amount=clamp(r.amount+dt*(r.standing?-1.75:1.15));
 const bend=smoothstep((r.amount-.25)/.75);
 const turn=smoothstep(r.amount/.37);
 avatar.rotation.y=r.standing?0:r.angle*(1-turn);
 avatar.position.x=bench.x;
 avatar.position.z=bench.front.z-.73*bend;
 if(!r.standing&&r.startTarget){
  const [pos,look]=benchView(bench,camera.aspect),k=smoothstep(r.amount);
  const angle=Math.atan2(r.startOffset.x,r.startOffset.z)*(1-k);
  const radius=T.MathUtils.lerp(Math.hypot(r.startOffset.x,r.startOffset.z),pos[2]-look[2],k);
  controls.target.copy(r.startTarget).lerp(new T.Vector3(...look),k);
  camera.position.set(controls.target.x+Math.sin(angle)*radius,controls.target.y+T.MathUtils.lerp(r.startOffset.y,pos[1]-look[1],k),controls.target.z+Math.cos(angle)*radius);
  if(r.amount===1)r.startTarget=null;
 }
 if(r.amount===0&&r.standing){
  resting=null;
  if(!goal)flyTo([bench.x,2.2,bench.z+5.6],[bench.x,1,bench.z+.6]);
 }
 return bend
}
function nearestCushion(){
 let p=avatar.position,candidates=[];
 for(let x of [-6,-3,0,3,6])for(let z of [-5.7,-2.6,.5,3.6,6.7]){
  if([...peers.values()].some(peer=>Math.hypot(peer.model.position.x-x,peer.model.position.z-z)<.9))continue;
  candidates.push({x,z,d:Math.hypot(p.x-x,p.z-z)})
 }
 return candidates.sort((a,b)=>a.d-b.d)[0]||null
}
function prepareBow(){
 if(seatTarget&&!goal){
  avatar.rotation.y=Math.PI;bowStart=clock.elapsedTime;tone(330,1);return true
 }
 if(interaction?.kind==='prayer')return true;
 let seat=nearestCushion();if(!seat){notify('坐墊已滿');return false}
 if(!navigate(seat.x,seat.z,true,'prayer'))return false;bowStart=-100;
 notify('前往坐墊');return true
}
function cancelBow(){
 bowStart=-100;
 if(interaction?.kind==='prayer'){interaction=null;goal=null;route=[];seatTarget=null;autoCamera=false}
}

const heldIncense=new T.Group();torso.add(heldIncense);
mesh(new T.CylinderGeometry(.012,.012,.43,8),wood,0,.22,0,heldIncense);
mesh(new T.SphereGeometry(.019,8,6),0xff7935,0,.44,0,heldIncense);
heldIncense.visible=false;
const marker=new T.Mesh(new T.RingGeometry(.246,.3,64),new T.MeshBasicMaterial({color:0xffedbb,transparent:true,depthWrite:false,side:T.DoubleSide}));
marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
function navigate(x,z,sit=false,kind=null){
 if(cafe.locked())return false;
 if(kind!=='prayer'&&bowStart>=0)rituals.stopBow();
 let points=navigation.findPath(resting?.bench.front??avatar.position,{x,z},sit);
 if(!points?.length){notify(t('無法前往此處'));return false}
 if(resting)getUp();
 seatTarget=sit?{x,z}:null;interaction=kind?{kind,phase:'approach'}:null;
 let path=points.map(p=>new T.Vector3(p.x,.06,p.z));
 marker.position.set(x,floorLevel(x,z)+(sit?.24:.135),z);goal=path.shift();route=path;autoCamera=true;cameraFlight=null;
 following=false;closeView=false;return true
}
function beginInteraction(kind){
 if(kind==='offer'){if(navigate(0,-6.75,false,'offer'))notify(t('前往香案'))}
 if(kind==='bell'){
  let approaches=[[5.05,19.5],[5.05,18.3],[5.05,20.8],[8,16.45],[10.95,19.5]];
  for(let [x,z] of approaches)if(navigate(x,z,false,'bell')){notify(t('前往鐘亭'));return}
 }
 if(kind==='temple'&&navigate(0,16)){interaction={kind:'temple',phase:'approach'}}
}

const clamp=x=>Math.max(0,Math.min(1,x)),smoothstep=x=>{x=clamp(x);return x*x*(3-2*x)};
let blinkAt=2.8,blinkStart=-10;
function translateNotice(key){return t(key)}
let noticeTimer;function notify(t){let n=document.querySelector('#notice');n.textContent=translateNotice(t);n.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),2200)}
let audio=null,soundOn=false,noise=null,ambientGain=null,volume=.7,ambientVolume=.35;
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
const soundButton=document.querySelector('#sound');
soundButton.textContent=t(soundOn?'声音开':'声音关');
soundButton.onclick=async function(){
 try{
  audio??=new AudioContext();await audio.resume();soundOn=!soundOn;
  if(soundOn){
   let b=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=b.getChannelData(0),last=0;
   for(let i=0;i<a.length;i++){last=(last+.025*(Math.random()*2-1))/1.025;a[i]=last*2}
   noise=audio.createBufferSource();noise.buffer=b;noise.loop=true;let f=audio.createBiquadFilter();ambientGain=audio.createGain();
   f.type='lowpass';f.frequency.value=650;ambientGain.gain.value=.2*ambientVolume;noise.connect(f).connect(ambientGain).connect(audio.destination);noise.start()
  }else{noise?.stop();noise?.disconnect();ambientGain?.disconnect();window.dispatchEvent(new Event('court-sound-off'))}
  this.textContent=t(soundOn?'声音开':'声音关');this.setAttribute('aria-pressed',soundOn)
 }catch{notify(t('声音暂不可用'))}
};
const peers=new Map();
function receivePlayers(m){
 function add(p){
  if(peers.has(p.id)){peers.get(p.id).state=p;return}
  let model=avatar.clone(true);model.position.set(p.x,.06,p.z);model.rotation.y=p.rotation;
  scene.add(model);peers.set(p.id,{model,state:p,tag:makeTag(p.name||'訪客')});
 }
 if(m.type==='clear'){for(let p of peers.values()){scene.remove(p.model);p.tag.remove()}peers.clear()}
 if(m.type==='welcome')m.players.forEach(add);
 if(m.type==='join'||m.type==='state')add(m.player);
 if(m.type==='leave'){let p=peers.get(m.id);if(p){scene.remove(p.model);p.tag.remove()}peers.delete(m.id)}
 window.dispatchEvent(new Event('court-players-change'));
}
const rooms=createRooms(receivePlayers,s=>window.dispatchEvent(new CustomEvent('court-room-status',{detail:s})));
function connectRoom(url,number){rooms.connect(url,number,()=>({x:avatar.position.x,z:avatar.position.z,rotation:avatar.rotation.y,name:rituals.nickname(),pose:interaction?.phase==='act'?'bow':bowStart>0&&clock.elapsedTime-bowStart<3?'bow':seatTarget&&!goal?'sit':goal?'walk':rituals.claspActive()?'clasp':'stand'}))}
const weather=climate({scene,renderer,hemi,sun,fill,sky,avatar,mobile});
const rituals=initRituals({weather,bowCompleted:()=>cafe.bow(),
 benches,walkToBench,sitOnBench,getUp,photo:()=>takePhoto(renderer,scene,camera),
 notify, tone:(f,d)=>tone(f,d), bow:prepareBow,
 stopBow:cancelBow, bowTime:()=>bowStart<0?-1:clock.elapsedTime-bowStart,
 sit:()=>{seatTarget={x:avatar.position.x,z:avatar.position.z};goal=null},
 stand:()=>{cancelBow();seatTarget=null},
 clasp:on=>{avatar.userData.clasp=on},
 quality:()=>quality,setQuality:q=>{quality=['auto','low','high'].includes(q)?q:'auto';adaptiveScale=1;try{localStorage.setItem('court-quality',quality)}catch{}applyQuality()},
 setAudioLevels:levels=>{volume=levels.effects;ambientVolume=levels.ambient;if(ambientGain&&audio)ambientGain.gain.setTargetAtTime(.2*ambientVolume,audio.currentTime,.05)},
 playerCount:()=>peers.size+1,playerNames:()=>[rituals.nickname(),...Array.from(peers.values(),p=>p.state.name||'訪客')],
 mapMove:(x,z,sit=false,key)=>navigate(x,z,sit,key&&views[key]?'visit-'+key:null),
 offer:()=>beginInteraction('offer'),bell:()=>beginInteraction('bell'),viewTemple:()=>beginInteraction('temple'),
 lightBell:()=>{bellStart=clock.elapsedTime;bellHit=false},

 reset,cameraMode,rooms,connectRoom,
 getPosition:()=>({x:avatar.position.x,z:avatar.position.z})
});
const cafe=coffee({scene,torso,mesh,avatar,navigate,flyTo,notify,rituals});
const hitBox=(x,y,z,w,h,d)=>new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d));
const meritBox=hitBox(3,1.22,-7.98,1.8,1,1),bin=hitBox(11,.6,46.5,.64,1.2,.64),machine=hitBox(13.06,1.72,42.05,.79,1,.91);
window.addEventListener('court-language-change',()=>{
 ownTag.textContent=(language()==='en'?'You · ':'我 · ')+rituals.nickname()
});
if(rooms.endpoint())queueMicrotask(()=>connectRoom(rooms.endpoint(),'1'));
const ray=new T.Raycaster(), ground=new T.Plane(new T.Vector3(0,1,0),0),ptr=new T.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.isPrimary)down={x:e.clientX,y:e.clientY,time:performance.now()}});
renderer.domElement.addEventListener('pointerup',e=>{if(!e.isPrimary||!down)return;let d=down;down=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8||performance.now()-d.time>500)return;
ptr.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ptr,camera);let p=new T.Vector3();
if(resting||cafe.locked())return;
if(ray.ray.intersectBox(meritBox,p)&&avatar.position.z<11){
 if(Math.hypot(avatar.position.x-3,avatar.position.z+8)<4)rituals.support();else navigate(2,-6.66,false,'merit');
 return
}
if(avatar.position.z>38&&ray.ray.intersectBox(bin,p)){cafe.recycle();return}
if(avatar.position.z>38&&ray.ray.intersectBox(machine,p)){navigate(11.74,42.05,false,'menu');return}
for(const bench of benches){
 if(ray.ray.intersectBox(bench.bounds,p)){
  if(nearestBench(avatar.position)!==bench)walkToBench(bench);
  else sitOnBench();
  return
 }
}
// The floor is raised. Test its finite surface first, otherwise a shallow
// ray can pass through the doorway floor and select the yard behind it.
if(!ray.ray.intersectPlane(ground,p))return;
const hallPoint=ray.ray.intersectPlane(new T.Plane(ground.normal,-.72),new T.Vector3());
if(hallPoint&&Math.abs(hallPoint.x)<=10.76&&hallPoint.z>=-14.8&&hallPoint.z<=12.15){
 p.copy(hallPoint)
}else if(floorLevel(p.x,p.z)>.1){
 ray.ray.intersectPlane(new T.Plane(ground.normal,-floorLevel(p.x,p.z)),p)
}
if(p.z!==undefined&&ray.ray.direction.y<0&&Math.abs(p.x)<bounds.x&&p.z> -6.7&&p.z<bounds.maxZ){let sx=Math.round((p.x+6)/3)*3-6,sz=Math.round((p.z+5.7)/3.1)*3.1-5.7;
// Treat taps in the bench's collision margin as requests to approach it.
const edgeBench=nearestBench(p,.4);
if(edgeBench){walkToBench(edgeBench);return}
if(blockedBank(p.x,p.z)){notify('請點擊橋面');return}
if(inPond(p.x,p.z)){notify('請點擊附近的空地');return}
let isSeat=p.z<10&&Math.abs(sx)<=6&&sz>=-5.71&&sz<=6.71&&Math.hypot(p.x-sx,p.z-sz)<.7;
if(navigate(isSeat?sx:p.x,isSeat?sz:p.z,isSeat))notify(t(isSeat?'前往坐垫':'缓步前行'))}});
function resize(){let w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);if(resting&&!resting.standing)flyTo(...benchView(resting.bench,camera.aspect))}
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
lastFrame=stamp;let dt=Math.min(.35,clock.getDelta()),t=clock.elapsedTime;
if((goal||resting&&(resting.amount<1||resting.standing)||(t-bellStart>=0&&t-bellStart<3)||t-bowStart<3.1||Math.abs(seatAmount-(seatTarget&&!goal?1:0))>.001)&&t-lastShadow>(mobile?.15:.05)){renderer.shadowMap.needsUpdate=true;lastShadow=t}
if(goal&&!resting){
 let v=goal.clone().sub(avatar.position);v.y=0;let distance=v.length();
 if(distance<.13){
  if(route.length)goal=route.shift();
  else{
   goal=null;
   if(['brew','recycle','menu','merit'].includes(interaction?.kind)){
    const kind=interaction.kind;interaction=null;autoCamera=false;
    if(kind==='merit')rituals.support();
    else if(kind==='menu')cafe.menu();
    else cafe.arrive(kind);
   }else if(interaction?.kind==='bench'){
    startRest(interaction.bench);
   }else if(interaction?.kind==='walkToBench'){
    const {x,z}=interaction.bench;
    interaction=null;autoCamera=false;
    avatar.rotation.y=Math.sign(x)*2;
    flyTo([x,2.12,z+5.85],[x,1,z]);
   }else if(interaction?.kind==='prayer'){
    interaction=null;autoCamera=false;avatar.rotation.y=Math.PI;
    bowStart=t;tone(330,1);flyTo([avatar.position.x+.25,2.77,avatar.position.z+4.5],[avatar.position.x*.9,2.07,-8]);
    clearTimeout(noticeTimer);document.querySelector('#notice').classList.remove('show');
   }else if(interaction?.kind.startsWith('visit-')){
    const [pos,look]=views[interaction.kind.slice(6)];
    interaction=null;autoCamera=false;avatar.rotation.y=Math.atan2(look[0]-avatar.position.x,look[2]-avatar.position.z);flyTo(pos,look);
   }else if(interaction?.kind==='temple'){
    interaction=null;autoCamera=false;avatar.rotation.y=Math.PI;
    flyTo(views.front[0],views.front[1]);
   }else if(interaction){interaction.phase='act';actionStart=t;avatar.rotation.y=interaction.kind==='offer'?Math.PI:Math.atan2(8-avatar.position.x,19.5-avatar.position.z);notify(interaction.kind==='offer'?'正在供香':'敲響梵鐘');
    if(interaction.kind==='bell'){
     bellStart=t;bellHit=false;autoCamera=false;
     flyTo([12,2.7,24.8],[8.8,2.7,19.5])
    }
   }else {
    autoCamera=false;
    if(seatTarget)avatar.rotation.y=Math.PI
   }
  }
 }else{v.normalize();avatar.position.addScaledVector(v,Math.min(dt*2.4,distance));avatar.rotation.y=Math.atan2(v.x,v.z);walkPhase+=dt*9}
}
let actionPose=0,offering=interaction?.kind==='offer'&&interaction.phase==='act';
if(interaction?.phase==='act'){
 let elapsed=t-actionStart;
 if(offering){
  actionPose=elapsed<.85?smoothstep(elapsed/.85):elapsed<1.8?1:1-smoothstep((elapsed-1.8)/1.2);
  if(elapsed>1.15&&!interaction.lit){interaction.lit=true;rituals.lightIncense();notify('已供香')}
 }
 if(elapsed>3.1){
  if(offering){interaction=null;navigate(2,-6.5);notify('已供香')}
  else{interaction=null;autoCamera=false}
 }
}
heldIncense.visible=!!offering&&actionPose>.05;
heldIncense.position.set(0,.95,.36+actionPose*.13);heldIncense.rotation.x=-.2;

const benchBend=updateRest(dt);
let az=avatar.position.z;
avatar.position.y=.06+floorLevel(avatar.position.x,az)+.20*benchBend;
seatAmount+=((seatTarget&&!goal?1:0)-seatAmount)*Math.min(1,dt*5);
let b=bowStart<0?-1:t-bowStart;
let bowPose=b>=0&&b<3? (b<.9?smoothstep(b/.9):b<1.7?1:1-smoothstep((b-1.7)/1.3)):0;
bowAmount+=(bowPose-bowAmount)*Math.min(1,dt*15);
torsoPivot.position.y=.62-seatAmount*.34-bowAmount*.14;
torsoPivot.rotation.x=.045*benchBend+bowAmount*1.12+seatAmount*.07+actionPose*.19;
head.rotation.x=bowAmount*.18;
head.rotation.y=goal||seatTarget?0:Math.sin(t*.42)*.07;
head.rotation.z=goal||seatTarget?0:Math.sin(t*.29)*.018;
torso.rotation.y=goal?Math.sin(walkPhase)*.025:Math.sin(t*1.5)*.008;
if(t>blinkAt){blinkStart=t;blinkAt=t+2.6+rand()*3}
let blink=Math.max(.035,Math.min(1,Math.abs(t-blinkStart)/.12));
for(let eye of eyes)eye.scale.y=blink*(1-bowAmount*.28);
 for(let lid of closedLids)lid.visible=blink<.25;
 for(let brow of brows)brow.position.y=-bowAmount*.012;
smile.scale.y=1+bowAmount*.65;smile.scale.x=1+bowAmount*.08;
for(let {hip,knee,s} of legs){
 hip.position.y=.55-seatAmount*.34-bowAmount*.14;
 hip.rotation.x=-1.41*benchBend-seatAmount*.95-bowAmount*.55*(1-seatAmount)+(goal?Math.sin(walkPhase+s*Math.PI/2)*.36:0);
 knee.rotation.x=1.47*benchBend+seatAmount*2.35+bowAmount*1.05*(1-seatAmount)+(goal?Math.max(0,Math.sin(walkPhase+s*Math.PI/2))*.22:0);
}
const benchMode=resting?(resting.amount===1&&!resting.standing?'seated':'moving'):
 interaction?.kind==='bench'?'moving':(!interaction||interaction.kind==='walkToBench')&&nearestBench(avatar.position)?'near':'';
rituals.context(Math.hypot(avatar.position.x,avatar.position.z+8.05)<4||Math.hypot(avatar.position.x-3,avatar.position.z+8)<3,Math.hypot(avatar.position.x-8,avatar.position.z-19.5)<4.5,benchMode);
marker.visible=!!goal;marker.scale.setScalar(1+.055*Math.sin(t*5));
const drink=cafe.update(t,benchMode);
let claspAmount=rituals.claspActive()||bowAmount>.02||!!offering;
for(let arm of arms){
 let s=arm.s,hold=claspAmount?1:0;
 let rest=new T.Vector3(s*.29,.58,.18),prayer=new T.Vector3(s*.032,1.02,.39);
 arm.hand??=rest.clone();
 rest.y+=.11*benchBend;rest.z+=.135*benchBend;rest.x-=s*.10*benchBend;
 let target=drink?new T.Vector3(s*.098,drink.y,drink.z):hold?prayer:rest;
 if(offering&&actionPose>0)target=prayer.clone().lerp(new T.Vector3(s*.045,1.15+actionPose*.14,.48),actionPose);
 arm.hand.lerp(target,Math.min(1,dt*7));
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
rituals.update(bowStart<0?-1:b);rituals.seated(!!seatTarget&&!goal);rituals.yard(avatar.position.z,avatar.position.x);
let hit=t-bellStart;
let swing=hit<0||hit>3?0:hit<.4?-.80*smoothstep(hit/.4):-.80*Math.cos((hit-.4)*12)*Math.exp(-(hit-.4)*3.5);
positionStriker(swing);
if(hit>=.4&&!bellHit&&hit<3){bellHit=true;tone(196,3)}
weather.update(t);
let outdoor=avatar.position.z>12||Math.abs(avatar.position.x)>11;
let fov=outdoor?(camera.aspect<.85?67:53):43; if(camera.aspect<.55&&Math.abs(controls.target.z-43.56)<.1&&Math.abs(controls.target.x-12)<.1)fov=Math.min(87,2*Math.atan(.369/camera.aspect)*180/Math.PI);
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
if(autoCamera&&!cameraFlight&&!resting){
 let forward=new T.Vector3(Math.sin(avatar.rotation.y),0,Math.cos(avatar.rotation.y));
 let desired=avatar.position.clone().addScaledVector(forward,-5.5);desired.y=2.55+floorLevel(avatar.position.x,az);
 let target=avatar.position.clone().addScaledVector(forward,1.5);target.y=1.4+floorLevel(avatar.position.x,az);
 let k=1-Math.exp(-dt*2.5);camera.position.lerp(desired,k);controls.target.lerp(target,k)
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
 controls.autoRotate=false;controls.autoRotateSpeed=.35;controls.update(dt);camera.position.x=T.MathUtils.clamp(camera.position.x,outdoor?-38:-9.2,outdoor?38:9.2);camera.position.y=T.MathUtils.clamp(camera.position.y,.65,outdoor?12:6.5);camera.position.z=T.MathUtils.clamp(camera.position.z,-14,60);renderer.render(scene,camera);
ownTag.textContent=(language()==='en'?'You · ':'我 · ')+rituals.nickname();projectTag(ownTag,avatar);
for(let p of peers.values()){p.tag.textContent=p.state.name||'訪客';projectTag(p.tag,p.model)}
}
if(new URLSearchParams(location.search).has("bake")){avatar.visible=false;bakeAtlas(renderer,scene)}else{frame();load.hidden=true;
 if(initialView==='map')document.querySelector('#map-open').click()
}

}
