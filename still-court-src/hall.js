import * as T from 'three';
import {shrine} from './shrine.js';
export function buildHall({scene,mesh,box,rod,mat}) {
 let seed=1729;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const timber=0x60301d, dark=0x352016, red=0x913d25, lacquer=0xb14e2e, gold=0xc89339, pale=0xe5b859, green=0x235c45;
 function sphere(x,y,z,a,b,c,col,p=scene,opts={}){
  let o=mesh(new T.SphereGeometry(1,20,14),col,x,y,z,p,opts);o.scale.set(a,b,c);return o
 }
 function curve(points,r,col,p=scene,opts={}){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),Math.max(10,points.length*3),r,6,false),col,0,0,0,p,opts)}
 function canvasTexture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 let woodTex=canvasTexture(512,1024,(g,w,h)=>{
  g.fillStyle='#78452c';g.fillRect(0,0,w,h);
  for(let plank=0;plank<8;plank++){
   let x=plank*64;g.fillStyle=['#77432b','#814b30','#704027','#79452b'][plank%4];g.fillRect(x,0,63,h);
   for(let i=0;i<160;i++){let xx=x+rnd()*64;g.strokeStyle=rnd()>.5?'rgba(42,20,12,.15)':'rgba(222,153,92,.12)';g.lineWidth=.4+rnd()*1.5;g.beginPath();g.moveTo(xx,0);g.bezierCurveTo(xx+8*rnd()-4,h*.33,xx+10*rnd()-5,h*.7,xx,h);g.stroke()}
   g.fillStyle='#412619';g.fillRect(x,0,1.5,h);
   for(let y=(plank%3)*h/3;y<h;y+=h/2){g.fillRect(x,y,64,2)}
  }
 });
 woodTex.wrapS=woodTex.wrapT=T.RepeatWrapping;woodTex.repeat.set(5,4);
 let floor=new T.Mesh(new T.PlaneGeometry(20.96,26.9),new T.MeshStandardMaterial({map:woodTex,roughness:.7,color:0x947f73}));
 floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-1.4);floor.receiveShadow=true;scene.add(floor);
 
 // Rear sanctuary and the warm, painted devotional wall.
 box(0,3.25,-15,22,6.5,.35,dark);
 box(0,.22,-12.1,12,.44,5,timber);box(0,.49,-12.1,12.3,.14,5.1,red);
 box(0,.58,-9.6,12.4,.08,.15,gold);
 box(0,.18,-9.0,9,.34,.65,timber);
 // Roof structure and open colonnades.
 box(0,6.14,-1.5,21.7,.16,26.9,dark);
 for(let x=-10.5;x<=10.5;x+=.7)box(x,6.03,-1.5,.13,.19,27,timber);
 for(let z=-14;z<=11;z+=3.6){
  box(0,5.98,z,21.6,.38,.38,red);
  for(let s of [-1,1]){
   let x=s*9.7;
   mesh(new T.CylinderGeometry(.28,.34,5.7,16),red,x,2.9,z);
   mesh(new T.CylinderGeometry(.46,.5,.32,16),0x655444,x,.17,z);
   box(x,5.68,z,.85,.4,.85,green);
   box(s*10.15,5.48,z,1.1,.2,.65,gold);
   // Layered bracket ends under the crossbeams.
   for(let j=0;j<3;j++){
    box(x,5.30-j*.17,z,.72-j*.12,.14,.72-j*.12,j%2?gold:green);
   }
  }
 }
 // Cushions remain static scenery in this phase.
 for(let x of [-6,-3,0,3,6])for(let z of [-5.7,-2.6,.5,3.6,6.7]){
  let base=box(x,.075,z,1.18,.14,1.18,0x302821);
  let top=box(x,.15,z,1.09,.09,1.09,0x40362b);
  box(x,.19,z-.53,1.04,.025,.026,0x765338)
 }
 const metal={metalness:.62,roughness:.29},shadowGold={metalness:.48,roughness:.38};
 shrine({scene,box,mesh,sphere,rod});
 // Warm pools of light are baked into material colours; no extra per-frame lights.
 for(let x of [-5.2,5.2]){
  mesh(new T.CylinderGeometry(.08,.13,.7,12),gold,x,1.0,-10.4,scene,metal);
  sphere(x,1.4,-10.4,.06,.18,.06,0xffc573)
 }
}
