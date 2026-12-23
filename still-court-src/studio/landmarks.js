import {buildCafe} from '../cafe.js';
import * as T from 'three';

import {gate,bridge,pond as lotus} from '../grounds.js';
export const locations={cafe:[13,43.6],gate:[gate.x,gate.z],bridge:[bridge.x,bridge.z],pond:[lotus.x,lotus.z],bell:[8,19.5]};
export function landmark(id,navigation={circle(){},rect(){}}){
 const scene=new T.Group(),[ox,oz]=locations[id],materials=new Map();
 const red=0x983f27,wood=0x84452a,gold=0xc99a4c;
 let seed=1209384556;
 function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function mesh(g,c,x,y,z,parent=scene,opts={}){
  let key=c+JSON.stringify(opts);
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,roughness:.88,...opts}));
  const o=new T.Mesh(g,materials.get(key));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
 }
 function tile(x,y,z,a,b,c,col){return mesh(new T.BoxGeometry(a,b,c),col,x,y,z)}
 function rod(a,b,r1,r2,col,parent=scene){
  const from=new T.Vector3(...a),v=new T.Vector3(...b).sub(from);
  let o=mesh(new T.CylinderGeometry(r2,r1,v.length(),8),col,...from.addScaledVector(v,.5).toArray(),parent);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
 }
 function blob(x,y,z,a,b,c,col,detail=0){
  let o=mesh(new T.IcosahedronGeometry(1,detail),col,x,y,z,scene,{flatShading:true});
  o.scale.set(a,b,c);return o
 }
 function roof(x,y,z,width,depth){
  let slope=mesh(new T.CylinderGeometry(1,1,1,4),0x3e4243,x,y,z,scene,{roughness:.8});
  // A wide, shallow hipped roof with raised eaves and tiled ridges.
  slope.geometry.dispose();
  let pos=[],idx=[];
  for(let level=0;level<3;level++){
   let w=[width/2,width*.44,width*.32][level],d=[depth/2,depth*.36,depth*.035][level],yy=[0,.15,1.1][level];
   for(let [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]])pos.push(x+sx*w,y+yy+(level===0?.13:0),z+sz*d)
  }
  for(let l=0;l<2;l++)for(let j=0;j<4;j++){let a=l*4+j,b=l*4+(j+1)%4;idx.push(a,b,a+4,b,b+4,a+4)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  slope.geometry=g;slope.position.set(0,0,0);slope.material.side=T.DoubleSide;
  tile(x,y+1.12,z,width*.67,.16,.2,0x3a3631);
  for(let s of [-1,1]){
   tile(x,y+.03,z+s*depth*.49,width,.13,.14,0x3a3631);
   for(let j=0;j<=Math.floor(width/.32);j++){
    let xx=x-width*.48+j*(width*.96/Math.floor(width/.32));
    rod([xx,y+.12,z+s*depth*.49],[x+(xx-x)*.66,y+1.1,z+s*depth*.035],.032,.025,0x555454)
   }
  }
 }
 if(id==='cafe'){
  buildCafe({scene,mesh,rod,navigation,box:(x,y,z,w,h,d,col,parent)=>mesh(new T.BoxGeometry(w,h,d),col,x,y,z,parent)})
 }
 if(id==='gate'){
 // Gate at the far end of the approach.
 for(let x of [-4.7,4.7]){
  navigation.circle(x,oz,.55);
  tile(x,.12,oz,1,.24,1,0x615847);
  mesh(new T.CylinderGeometry(.24,.29,4.4,14),red,x,2.3,oz);
  tile(x,4.2,oz,.8,.25,.8,gold)
 }
 tile(0,3.9,oz,10.5,.38,.46,red);tile(0,4.4,oz,11,.27,.53,wood);
 roof(0,4.5,oz,12.4,3.5);
 }
 if(id==='bridge'){
  const deck=x=>.07+.55*Math.cos(x*Math.PI/6);
  for(let j=0;j<25;j++){
   const x=(j-12)*.24,h=deck(x);
   tile(ox+x,h,oz,.231,.14,3.7,wood);
   if(j%4===0)for(const side of [-1,1]){
    const z=oz+side*1.8;
    tile(ox+x,h+.36,z,.125,1.06,.125,red);
    tile(ox+x,h+.9,z,.16,.06,.16,0xb89a63);
    if(j<24)for(const y of [.43,.79])rod([ox+x,h+y,z],[ox+x+.96,deck(x+.96)+y,z],.053,.053,red)
   }
  }
 }
 if(id==='pond'){
 // Lotus pond with pads, blossoms and shoreline stones.
 navigation.rect(ox,oz,8.2,6.5);
 let pond=mesh(new T.CircleGeometry(1,48),0x175f56,ox,.035,oz,scene,{roughness:.28,metalness:.2});
 pond.rotation.x=-Math.PI/2;pond.scale.set(4.1,3.25,1);
 for(let j=0;j<36;j++){
  let a=j*Math.PI*2/36;
  blob(ox+Math.cos(a)*4.1,.07,oz+Math.sin(a)*3.25,.45,.23,.4,0x797668,1)
 }
 for(let j=0;j<18;j++){
  let a=rnd()*6.28,r=Math.sqrt(rnd()),x=ox+Math.cos(a)*3.4*r,z=oz+Math.sin(a)*2.6*r;
  let pad=mesh(new T.CylinderGeometry(.27,.27,.035,16),j%2?0x66a262:0x90b956,x,.075,z);
  if(j%4===0)for(let k=0;k<7;k++){
   let q=k*6.28/7,petal=blob(x+Math.cos(q)*.11,.19,z+Math.sin(q)*.11,.075,.18,.075,0xf1a2aa,1);
   petal.rotation.z=-Math.cos(q)*.4
  }
 }
 }
 if(id==='bell'){
 // Bell pavilion beside the approach.
 let bx=8,bz=19.5;
 navigation.rect(bx,bz,5,4.8);
 tile(bx,.13,bz,5,.26,4.8,0x696456);
 for(let x of [bx-2,bx+2])for(let z of [bz-1.9,bz+1.9]){
  tile(x,.34,z,.52,.2,.52,0x645b4a);
  mesh(new T.CylinderGeometry(.15,.2,3.6,12),wood,x,2.2,z)
 }
 tile(bx,3.9,bz,4.8,.27,4.4,wood);roof(bx,4.05,bz,5.7,5.2);
 rod([bx,3.9,bz],[bx,3.35,bz],.09,.09,gold);
 let bellPts=[[.08,1.25],[.32,1.21],[.47,1.06],[.51,.72],[.58,.3],[.72,.05],[.72,0],[.61,.02]].map(([x,y])=>new T.Vector2(x,y));
 mesh(new T.LatheGeometry(bellPts,32),0x527b66,bx,2.15,bz,scene,{metalness:.65,roughness:.35,side:T.DoubleSide});
 for(let y of [2.24,2.4,3.13]){
  let ring=mesh(new T.TorusGeometry(y<2.3?.7:y<2.5?.61:.48,.027,8,32),gold,bx,y,bz);
  ring.rotation.x=Math.PI/2
 }
 for(let j=0;j<20;j++){
  let a=j*6.28/20;blob(bx+Math.sin(a)*.5,2.89,bz+Math.cos(a)*.5,.045,.06,.045,gold,1)
 }
 }
 scene.name=id;
 for(const item of scene.children){item.position.x-=ox;item.position.z-=oz}
 return scene
}
export function placeLandmarks(scene,navigation){
 for(const [id,[x,z]] of Object.entries(locations)){
  const part=landmark(id,navigation);part.position.set(x,0,z);scene.add(part)
 }
}
