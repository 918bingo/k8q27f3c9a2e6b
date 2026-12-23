import {tower,pond,bridge,streamX,waterWidth,blockedBank} from './grounds.js';
import {placeLandmarks} from './studio/landmarks.js';
import {benches} from './benches.js';
import * as T from 'three';

export function buildCourtyard({scene,mesh,box,rod,navigation}){
 let seed=806;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 let earth=0x8b8051,wood=0x84452a;
 function blob(x,y,z,a,b,c,col,detail=0){
  let o=mesh(new T.IcosahedronGeometry(1,detail),col,x,y,z,scene,{flatShading:true});
  o.scale.set(a,b,c);return o
 }
 function tile(x,y,z,a,b,c,col){let o=box(x,y,z,a,b,c,col);return o}
 tile(0,-.26,15,168,.4,168,earth);
 // Extend the ground beyond the garden so the sky never shows below the hills.
 const meadow=mesh(new T.CircleGeometry(111,64),0x92b77a,0,-.36,15);
 meadow.rotation.x=-Math.PI/2;
 // Painted soil and fine leaf litter break up the courtyard surface.
 let groundCanvas=document.createElement('canvas');groundCanvas.width=groundCanvas.height=2048;
 let gc=groundCanvas.getContext('2d');gc.fillStyle='#94785d';gc.fillRect(0,0,2048,2048);gc.save();gc.translate(1024,1024);gc.scale(2048/168,2048/168);gc.translate(0,-15);gc.lineCap='round';gc.lineJoin='round';
 // Leave the centre line uninterrupted. Narrow walks form a loop on either side.
 const walks=['M0 19 L-11 19 Q-14 19 -14 22 L-14 26','M-14 23 Q-22 22 -23 32 T-12 43 Q-5 42 0 39','M0 24 L27 24','M1 41 Q17 45 17 33 Q17 24 14 17 C8 6 22 -5 7 -20','M-13 19 C-11 11 -27 -7 0 -21','M-10 42 L-10 26 L0 26','M27 65 C18 48 30 43 27 24 S31 7 26 -16'];
 for(const path of walks)for(let n=0;n<8;n++){
  gc.lineWidth=3.25-n*.255;gc.strokeStyle='rgba(247,191,132,.13)';gc.stroke(new Path2D(path))
 }
 gc.restore();
 for(let i=0;i<250000;i++){
  gc.fillStyle=['#a49962','#d0c490','#a5ae71','#c3b783'][Math.floor(rnd()*4)];
  gc.globalAlpha=.22;gc.fillRect(rnd()*2048,rnd()*2048,.5+rnd()*3,.5+rnd()*2)
 }
 let soilTex=new T.CanvasTexture(groundCanvas);soilTex.colorSpace=T.SRGBColorSpace;soilTex.wrapS=soilTex.wrapT=T.RepeatWrapping;soilTex.repeat.set(1,1);
 let soil=new T.Mesh(new T.PlaneGeometry(168,168),new T.MeshStandardMaterial({map:soilTex,roughness:1}));
 soil.rotation.x=-Math.PI/2;soil.position.set(0,-.045,15);soil.receiveShadow=true;scene.add(soil);
 let leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=256;
 let lc=leafCanvas.getContext('2d');lc.fillStyle='#a7aa92';lc.fillRect(0,0,256,256);
 // Layered leaf shapes and veins give the crowns a finer canopy texture.
 for(let i=0;i<4200;i++){
  let x=rnd()*256,y=rnd()*256,a=rnd()*6.28,v=162+Math.floor(rnd()*90);
  lc.save();lc.translate(x,y);lc.rotate(a);lc.fillStyle='rgb('+v+','+v+','+Math.floor(v*.89)+')';
  lc.beginPath();lc.moveTo(0,-3.8);lc.quadraticCurveTo(3.1,-.5,0,3.6);lc.quadraticCurveTo(-2.5,0,0,-3.8);lc.fill();
  if(i%4===0){lc.strokeStyle='rgba(55,50,33,.3)';lc.lineWidth=.5;lc.beginPath();lc.moveTo(0,-2.7);lc.lineTo(0,2.8);lc.stroke()}lc.restore()
 }
 let leafTex=new T.CanvasTexture(leafCanvas);leafTex.colorSpace=T.SRGBColorSpace;
 // Cutout maple sprays soften the outline of each crown.
 let sprayCanvas=document.createElement('canvas');sprayCanvas.width=sprayCanvas.height=256;
 let sc=sprayCanvas.getContext('2d');
 function maple(x,y,size,angle,shade){
  sc.save();sc.translate(x,y);sc.rotate(angle);sc.scale(size,size);
  sc.fillStyle='rgb('+shade+','+shade+','+Math.floor(shade*.92)+')';
  sc.beginPath();
  const outline=[[0,-1],[.18,-.48],[.55,-.76],[.48,-.24],[.95,-.35],[.63,.08],[.91,.25],[.34,.42],[.12,.68],[0,.85],[-.12,.68],[-.34,.42],[-.91,.25],[-.63,.08],[-.95,-.35],[-.48,-.24],[-.55,-.76],[-.18,-.48]];
  outline.forEach(([a,b],i)=>i?sc.lineTo(a,b):sc.moveTo(a,b));sc.closePath();sc.fill();
  sc.strokeStyle='rgba(75,65,38,.32)';sc.lineWidth=.055;sc.beginPath();sc.moveTo(0,.75);sc.lineTo(0,-.74);sc.stroke();sc.restore()
 }
 for(let i=0;i<580;i++){
  let a=rnd()*Math.PI*2,r=Math.sqrt(rnd()),x=128+Math.cos(a)*r*112,y=128+Math.sin(a)*r*93;
  maple(x,y,5+rnd()*6,rnd()*6.28,170+Math.floor(rnd()*85))
 }
 let sprayTex=new T.CanvasTexture(sprayCanvas);sprayTex.colorSpace=T.SRGBColorSpace;
 let leafMats=new Map(),sprayMats=new Map();
 const sprayGeometry=new T.PlaneGeometry(2,2,2,2);
 function canopy(x,y,z,a,b,c,col){
  if(!leafMats.has(col)){
   leafMats.set(col,new T.MeshStandardMaterial({color:col,map:leafTex,roughness:1}));
   sprayMats.set(col,new T.MeshStandardMaterial({color:col,map:sprayTex,roughness:1,alphaTest:.42,side:T.DoubleSide}))
  }
  let o=new T.Mesh(new T.IcosahedronGeometry(1,1),leafMats.get(col));
  o.position.set(x,y,z);o.scale.set(a*.81,b*.83,c*.81);scene.add(o);
  for(let j=0;j<3;j++){
   let spray=new T.Mesh(sprayGeometry,sprayMats.get(col));
   spray.position.set(x,y+(j?.12:-.06)*b,z);spray.scale.set(a*1.22,b*1.12,c*1.22);
   spray.rotation.order='YXZ';spray.rotation.y=j*Math.PI/2+rnd()*.4;spray.rotation.x=j===2?1.5:j?.45:-.3;
   scene.add(spray)
  }
  return o
 }
 // Fine mineral grain on the stone paving.
 let stoneCanvas=document.createElement('canvas');stoneCanvas.width=stoneCanvas.height=256;
 let st=stoneCanvas.getContext('2d');st.fillStyle='#e0dfd5';st.fillRect(0,0,256,256);
 for(let i=0;i<14000;i++){
  let v=145+Math.floor(rnd()*100);st.fillStyle='rgba('+v+','+v+','+v+',.38)';
  st.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1+rnd()*2)
 }
 for(let i=0;i<14;i++){
  let x=rnd()*256,y=rnd()*256;st.strokeStyle='rgba(100,103,92,.15)';st.lineWidth=.7;
  st.beginPath();st.moveTo(x,y);st.bezierCurveTo(x+12,y-8,x+20,y+10,x+38,y+4);st.stroke()
 }
 let stoneTex=new T.CanvasTexture(stoneCanvas);stoneTex.colorSpace=T.SRGBColorSpace;stoneTex.anisotropy=4;
 // Straight centre path with flush borders and a round stone apron.
 const stone=(x,z,w,d,color,y=-.01)=>{
  const slab=tile(x,y,z,w,.106,d,color);
  slab.material.map=stoneTex;return slab
 };
 const paving=[0x858178,0x928e84,0x8b8980,0x969287];
 for(let row=0;row<32;row++){
  const z=13.75+(row+.5)*1.19;
  for(let j=-1;j<=1;j++)stone(j*1.34,z,1.318,1.168,paving[Math.floor(rnd()*4)]);
  for(const s of [-1,1])stone(s*2.13,z,.22,1.18,0x726e65)
 }
 // Tapered paving voussoirs around the tower and pond, with fine radial joints.
 function courtRing(x,z,r,w,n,y,col){
  const step=Math.PI*2/n;
  for(let i=0;i<n;i++){
   const slab=mesh(new T.RingGeometry(r,r+w,3,1,i*step+.002,step-.004),col[i%col.length],x,y,z);
   slab.rotation.x=-Math.PI/2;slab.material.map=stoneTex;
  }
 }
 courtRing(tower.x,tower.z,.95,2.12,24,.054,[0xa59881,0xa79c86]);
 courtRing(tower.x,tower.z,3.1,1.54,42,.058,[0xb5aa99,0xb1a593,0xafa393]);
 courtRing(tower.x,tower.z,4.65,.26,48,.058,[0x7d7368]);
 courtRing(pond.x,pond.z,4.5,1.28,45,.046,[0x94836f,0xa3907b,0x978471]);
 // Quiet west courtyard, two shade trees in open square wells.
 for(let ix=0;ix<12;ix++)for(let iz=0;iz<10;iz++){
  if((ix===2||ix===3||ix===8||ix===9)&&(iz===4||iz===5))continue;
  stone(-12+(ix-5.5)*1.13,32+(iz-4.5)*1.13,1.114,1.114,iz===0||iz===9||ix===0||ix===11?0xa19781:0xd3c4ab)
 }
 placeLandmarks(scene,navigation);
 // One narrow stream runs along the east boundary. Its banks share the navigation curve.
 const bank=[],faces=[];
 for(let j=0;j<=332;j++){
  const z=-68+j*.5,x=streamX(z),r=waterWidth(z);
  bank.push(x-r,.015,z,x+r,.015,z);
  if(j){const i=j*2;faces.push(i-2,i,i-1,i,i+1,i-1)}
  if(Math.abs(z-bridge.z)<2.15)continue;
  for(const sign of [-1,1]){
   if(rnd()<.23)continue;
   const radius=.14+rnd()*.18;
   blob(x+sign*(r+rnd()*.16),.008,z,radius,.08+rnd()*.1,radius*1.32,j%3?0x797567:0x998971)
  }
  if(j%2===0)blob(x+(rnd()-.5)*2,.021,z,.08+rnd()*.23,.006,.035,0x679689)
 }
 const creek=new T.BufferGeometry();
 creek.setAttribute('position',new T.Float32BufferAttribute(bank,3));creek.setIndex(faces);creek.computeVertexNormals();
 mesh(creek,0x155957,0,0,0,scene,{roughness:.35});
 // A soft contact shadow keeps the benches grounded beyond the sun shadow map.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=64;
 const shade=shadowCanvas.getContext('2d');shade.scale(2,1);
 const fade=shade.createRadialGradient(32,32,0,32,32,32);
 fade.addColorStop(0,'rgba(40,39,20,.45)');fade.addColorStop(.58,'rgba(43,41,22,.28)');fade.addColorStop(1,'rgba(45,43,26,0)');
 shade.fillStyle=fade;shade.fillRect(0,0,64,64);
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
 // Benches along the path and bridge.
 for(const {x,z} of benches){
  navigation.rect(x,z,1.9,.65);
  const shadePlane=new T.Mesh(new T.PlaneGeometry(2.8,1.35),shadowMat);
  shadePlane.rotation.x=-Math.PI/2;shadePlane.position.set(x+.08,-.035,z);scene.add(shadePlane);
  for(let dx of [-.65,.65])tile(x+dx,.25,z,.15,.62,.5,wood);
  for(let dz of [-.2,0,.2])tile(x,.58,z+dz,1.8,.12,.16,wood);
  for(let dx of [-.69,.69])tile(x+dx,.79,z-.25,.09,.50,.09,wood);
  tile(x,.94,z-.25,1.8,.19,.10,wood);
  tile(x,1.038,z-.25,1.83,.025,.12,0xab663e)
 }
 // Separated maple crowns leave the paths, river and architecture legible.
 const leaves=[0xe33f22,0xc93525,0xec7026,0xfab53b,0x96a44c,0xc24023,0xb3281e,0x798b4e];
 const planted=[];
 function tree(x,z,size,col){
  const h=size*(3.8+rnd()*.88);
  planted.push([x,z]);
  if(Math.abs(x)<31&&z<53&&z> -10)navigation.circle(x,z,.24*size);
  const drift=(rnd()-.5)*.45;
  rod([x,-.09,z],[x+drift,h,z],.17*size,.071*size,0x60331e);
  const count=size>.92?6:4;
  for(let i=0;i<count;i++){
   const a=2*Math.PI*i/count+.32*rnd(),r=(.55+.7*rnd())*size;
   const xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r,y=h+(.3+rnd()*1.15)*size;
   rod([x+drift*.52,h*.51,z],[xx,y,zz],.082*size,.025*size,0x60331e);
   canopy(xx,y,zz,1.38*size,1.12*size,1.28*size,col);
  }
  canopy(x+drift,h+size*1.52,z,1.67*size,1.27*size,1.59*size,col)
 }
 for(const [x,z,k,c] of [
  [-15.39,32,1,0xc63219],[-8.61,32,.84,0xdc7a23],
  [-11.95,13.35,1.12,0xb7301a],[12.75,12.9,.95,0xbc321f],
  [-21.7,18,.9,0xdb702d],[-7,21,.7,0xe6a634],[15.6,18.9,.83,0xd53d22],
  [-19.7,26,.96,0xc43924],[4.95,23,.55,0xe59425],[5.45,36,.6,0xb0301a],
  [15.9,38.8,.8,0xd69220],[-7.7,42.4,.94,0xd15e25],[6.2,41,.86,0xbc3320],
  [-16,44.6,1.05,0x87944e],[17.6,50.6,.98,0xd57424],[-25,36,1,0x7d9149],
  [-11,23,.54,0xdb4b23],[-5.2,25,.48,0x7d8c40],[-5.4,16.3,.77,0xb73323],
  [-18,2,.84,0xc42d17],[-16,-6,1.06,0xf39a24],[14.7,-3,.91,0xb92e21],[14,-10,.77,0xea6230],
  [-20.5,-11,1,0xe25a1a],[13.6,27,.69,0xe2481e],[16.5,30.1,.53,0x798d44],
  [6.6,29,.42,0xe08832],[-6.3,38.7,.5,0xe5ab28],[18.1,42.2,.74,0xe28819],
  [-21.3,41,.67,0xcd471a],[-23.8,29.4,.81,0xd48234],[-10,48.8,1.04,0x748839],
  [-5.8,51.2,.83,0xd85229],[6.1,51,.83,0xe7961e],[26.5,33,.79,0xe3371b]
 ])tree(x,z,k,c);
 // A deliberately porous woodland edge. Keep the riverbank and bridge landings clear.
 for(let i=0;i<1400&&planted.length<226;i++){
  const x=rnd()*87-43.5,z=rnd()*113-42;
  if(Math.abs(x-streamX(z))<3.4||Math.abs(z-24)<3.8&&x>15&&x<31)continue;
  if(Math.abs(x)<24&&z> -18&&z<53)continue;
  if(Math.abs(x)<5.5&&z>45&&z<58)continue;
  if(x>23&&x<29&&z>0&&z<46)continue;
  if(planted.some(([a,b])=>Math.hypot(a-x,b-z)<4.34))continue;
  tree(x,z,.71+.59*rnd(),leaves[Math.floor(rnd()*leaves.length)])
 }
 // Extend the background forest upstream, beyond the visible horizon of the atlas.
 for(let j=0;j<7;j++)for(let k=0;k<18;k++){
  const x=(k-8.5)*6+(rnd()-.5)*3.5,z=-43-j*4.7-rnd()*2.1;
  if(Math.abs(x-streamX(z))<3.1||planted.some(([a,b])=>Math.hypot(x-a,z-b)<3.5))continue;
  const h=3+rnd()*3.1;
  rod([x,0,z],[x,h,z],.19,.09,wood);
  const col=leaves[Math.floor(rnd()*leaves.length)];
  for(let i=0;i<3;i++)canopy(x+1.3*Math.sin(i*2),h+rnd(),z+1.3*Math.cos(i*2),2.46,2.04,2.46,col)
 }
 for(let i=0;i<41;i++){
  let x=-24+rnd()*5,z=6.8+rnd()*5.4,h=2.9+rnd()*3.75;
  rod([x,0,z],[x,h,z],.064,.033,0x637537);navigation.circle(x,z,.09);
  for(let j=0;j<5;j++){
   const a=j*2+i;
   let sprig=blob(x+.33*Math.cos(a),h-j*.42,z+.33*Math.sin(a),.52,.085,.13,0x608038);
   sprig.rotation.y=-a;sprig.rotation.z=.6
  }
 }
 // Group small garden rocks and planting in two beds along the west paving.
 for(const [x,z] of [[-15.39,32],[-8.61,32]]){
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10;
   blob(x+.89*Math.cos(a),.075,z+.89*Math.sin(a),.18,.16,.18,0x756d53)
  }
  for(let i=0;i<11;i++){
   const a=i*2.4;
   blob(x+.57*Math.cos(a),.13,z+.57*Math.sin(a),.26,.19,.27,i%2?0x75803d:0x909841,1)
  }
 }
 // Fallen maple leaves collect along the path and under the trees.
 let fallen=new T.BufferGeometry();
 fallen.setAttribute('position',new T.Float32BufferAttribute([
  0,0,0, -.10,0,.02, -.06,.01,.08, 0,.015,.17, .07,.01,.08, .10,0,.02
 ],3));
 fallen.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);fallen.computeVertexNormals();
 for(let i=0;i<620;i++){
  let z=12+rnd()*35,x=(rnd()>.5?1:-1)*(2.25+Math.pow(rnd(),1.7)*18);
  if(blockedBank(x,z)||Math.hypot(x-pond.x,z-pond.z)<4.2)continue;
  let col=[0xa85b28,0xc48b36,0x9a4825,0xb49749][Math.floor(rnd()*4)];
  let leaf=mesh(fallen,col,x,.015+rnd()*.012,z,scene,{side:T.DoubleSide});
  leaf.rotation.y=rnd()*Math.PI*2;let size=.55+rnd()*.65;leaf.scale.setScalar(size)
 }
 // Fine grass and small stones at the foot of the trees, away from the paving.
 for(const [x,z] of planted){
  if(z< -28||z>57||Math.abs(x)>39)continue;
  if(x>-19&&x< -5&&z>26&&z<38)continue;
  for(let j=0;j<9;j++){
   const a=rnd()*6.28,r=.25+rnd()*1.2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
   if(j===0)blob(px,.012,pz,.21,.12,.18,0x766e58);
   else mesh(new T.ConeGeometry(.055,.21+rnd()*.23,3),0x78804b,px,.078,pz).rotation.z=rnd()-.5
  }
 }
 // Three continuous ridgelines in cool daylight, further peaks softened by scene fog.
 for(let layer=0;layer<3;layer++){
  const vertices=[],indices=[],steps=240;
  for(let i=0;i<=steps;i++){
   const a=i/steps*2*Math.PI,phase=a+layer*1.7;
   const radius=56+layer*18+3*Math.sin(7*phase);
   const height=5+layer*3+2.2*Math.sin(5*phase)+1.5*Math.cos(9*phase)+.43*Math.cos(22*phase)+.16*Math.sin(49*phase);
   for(const [inset,y] of [[-10,-2],[-6,height*.45],[0,height]]){
    vertices.push(Math.cos(a)*(radius+inset),y,15+Math.sin(a)*(radius+inset))
   }
   if(i<steps)for(let row=0;row<2;row++){
    const n=i*3+row;indices.push(n,n+3,n+1,n+1,n+3,n+4)
   }
  }
  const ridge=new T.BufferGeometry();ridge.setAttribute('position',new T.Float32BufferAttribute(vertices,3));ridge.setIndex(indices);ridge.computeVertexNormals();
  const silhouette=new T.Mesh(ridge,new T.MeshBasicMaterial({color:[0x66987f,0x6599a2,0x8bbacb][layer],side:T.DoubleSide,toneMapped:false}));silhouette.name='mountain';scene.add(silhouette)
 }
}
