import * as T from 'three';
import mural from './mural.js';
import icons from './icons.js';
import {label} from './cafe.js';
export function shrine({scene,box,mesh,sphere,rod}){
 const loader=new T.TextureLoader();
 const wall=loader.load(mural);wall.colorSpace=T.SRGBColorSpace;
 const painting=new T.Mesh(new T.PlaneGeometry(20.1,5.8),new T.MeshBasicMaterial({map:wall,color:0xa18c76}));
 painting.position.set(0,2.91,-14.72);scene.add(painting);
 const group=new T.Group();scene.add(group);
 const atlas=loader.load(icons,()=>{
  // Fit each horizontal section to the silhouette, then model a rounded relief
  // with deeper knees, chest and head. Keep the painted details in frontal UVs.
  const c=document.createElement('canvas'),im=atlas.image;
  c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
  const pixels=ctx.getImageData(0,0,c.width,c.height).data;
  for(const [a,b,x,h] of [[0,333,-3.56,3.33],[333,1200,0,4.01],[1200,1536,3.56,3.33]]){
   const geo=new T.PlaneGeometry(h*(b-a)/1024,h,84,160);
   const {position,uv}=geo.attributes;
   for(let row=0;row<=160;row++){
    const y=Math.min(1023,Math.round(1024*row/160)),opaque=i=>pixels[(y*1536+i)*4+3]>100;
    let l=a,r=b-1;while(l<r&&!opaque(l))l++;while(r>l&&!opaque(r))r--;
    for(let j=0;j<=84;j++){
     const k=row*85+j,u=a+(b-a)*j/84,q=(2*u-l-r)/Math.max(1,r-l);
     uv.setX(k,u/1536);
     position.setZ(k,Math.sqrt(Math.max(0,1-q*q))*(r-l)*h/2048*(x?.75:.61));
    }
   }
   geo.computeVertexNormals();
   const statue=new T.Mesh(geo,new T.MeshBasicMaterial({map:atlas,alphaTest:.47,side:T.DoubleSide}));
   statue.position.set(x,.64+h/2,-11.58);group.add(statue)
  }
 });atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 for(const s of [-1,1]){
  const panel=box(s*6.55,2.25,11.24,6.24,4.46,.035,0xffffff);
  panel.material=new T.MeshBasicMaterial({color:0xd7c6a6});
  for(let j=0;j<5;j++)box(s*6.55+(j-2)*1.54,2.25,11.2,.049,4.48,.06,0x583122);
  for(let y of [.13,1.04,4.44])box(s*6.55,y,11.18,6.22,.085,.08,0x5b3421);
  sphere(s*4.61,.74,-10.18,.17,.19,.17,0x89ae9e);
  for(let j=-1;j<=1;j++){
   const end=[s*4.61+j*.113,1.28-.1*j*j,-10.18];
   rod([s*4.61,.84,-10.18],end,.009,.007,0x607653);sphere(...end,.062,.091,.062,0xfff3dc)
  }
 }
 for(let x of [-3.56,0,3.56]){
  const r=x?.65:1.69;
  const base=mesh(new T.CylinderGeometry(r,r*1.06,.16,48),0x6d421f,x,.64,-11.54);base.scale.z=.72;
 }
 box(3,.47,-7.98,1.68,.89,.89,0x45271e);
 for(let y of [.12,.91])box(3,y,-7.98,1.79,.099,.98,0x301c15);
 box(3,.965,-7.98,.59,.012,.093,0x120d09);
 label(scene,'功 德 箱',3,.56,-7.524,.68,.25);
}
