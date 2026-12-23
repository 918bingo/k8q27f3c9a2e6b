import * as T from 'three';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import parts from './parts.js';
import {makePlaque} from '../plaque.js';

const cache=new Map();
export const models=Object.keys(parts);
export const slot={x:-17,z:17};
import {tower,deckHeight} from '../grounds.js';
export {tower};
export const completed=new URLSearchParams(location.search).get('pavilion')==='open';
export function makePart(id){
 if(!cache.has(id)){
  const [palette,data]=parts[id];
  const bytes=gunzipSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length),n=view.getUint32(0,true);
  const colors=palette.map(c=>new T.Color('#'+c));
  let p=[],rgb=[],uv=[];
  for(let i=4+n*6;i<bytes.length;i+=7){
   const col=colors[bytes[i+6]];
   for(let j=0;j<3;j++){
    const k=4+view.getUint16(i+j*2,true)*6;
    let x=view.getInt16(k,true)/1000,y=view.getInt16(k+2,true)/1000,z=view.getInt16(k+4,true)/1000;
    p.push(x,y,z);rgb.push(col.r,col.g,col.b);uv.push((x+z*.67)*.42,(y+z*.17)*.9);
   }
  }
  const g=new T.BufferGeometry();
  for(const [key,arr,d] of [['position',p,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,d));
  g.computeVertexNormals();cache.set(id,g);
 }
 const o=new T.Mesh(cache.get(id),new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide,map:grain()}));
 o.name=id;o.castShadow=o.receiveShadow=true;return o
}
let texture;
function grain(){
 if(texture)return texture;
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#f9f7f4';g.fillRect(0,0,256,256);
 let n=7;const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<420;i++){let y=rand()*256;g.strokeStyle='rgba(82,43,17,'+rand()*.13+')';g.lineWidth=.2+rand()*.8;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(90,y+rand()*5,157,y-rand()*5,256,y);g.stroke()}
 texture=new T.CanvasTexture(c);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture;
}
export function assemble(scene,navigation){
 const put=(id,x,y,z,a=0)=>{const part=makePart(id);part.position.set(x,y,z);part.rotation.y=a;scene.add(part);return part};
 put('entrance',0,.72,11.55);put('terrace',0,0,-1.4);put('tiled-roof',0,.72,-1.6);
 for(let s of [-1,1])put('gallery',10.23*s,.72,-1.67,s*Math.PI/2);
 const sign=new T.Group();scene.add(sign);sign.position.y=.72;
 makePlaque({scene:sign,box:(x,y,z,w,h,d,color)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}));o.position.set(x,y,z);sign.add(o);return o
 }});
 put('stupa',tower.x,0,tower.z);navigation.rect(tower.x,tower.z,3,3);
 const shed=put(completed?'tea-house':'worksite',slot.x,0,slot.z);
 navigation.rect(slot.x,slot.z,7,5.76);
 if(!completed){
  const c=document.createElement('canvas');c.width=768;c.height=288;const g=c.getContext('2d');
  const label=()=>{const en=document.documentElement.lang==='en';
   g.fillStyle='#f2dfb9';g.fillRect(0,0,768,288);g.fillStyle=g.strokeStyle='#433326';g.lineWidth=5;g.strokeRect(9,9,750,270);
   g.textAlign='center';g.font=en?'700 64px Georgia,serif':'800 88px system-ui,sans-serif';g.fillText(en?'Under construction':'營　建　中',384,142);g.font='600 42px system-ui,sans-serif';g.fillText(en?'Bamboo Tea Pavilion':'竹 影 茶 亭',384,220);tex.needsUpdate=true};
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;label();window.addEventListener('court-language-change',label);
  const board=new T.Mesh(new T.PlaneGeometry(2.14,.81),new T.MeshStandardMaterial({map:tex}));board.position.set(0,1.27,2.988);shed.add(board)
 }
}
export function floorLevel(x,z){
 if(z>14)return deckHeight(x,z);
 if(Math.abs(x)>10.76)return 0;
 if(z<=12.15)return .72;
 if(Math.abs(x)>3.08)return 0;
 return .72*Math.max(0,Math.min(1,(13.96-z)/1.72))
}
