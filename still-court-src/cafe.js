import * as T from 'three';
export function label(parent,text,x,y,z,w,h,bg='#32201a',ink='#ffe5af'){
 if(typeof Image==='undefined')return;
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);
 const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
 g.strokeStyle=g.fillStyle=ink;g.lineWidth=3;g.strokeRect(8,8,1008,c.height-16);
 g.font='600 '+Math.floor(c.height*.58)+'px Songti TC, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,c.height*.53,950);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);parent.add(m);return m
}
import signs from './tea-sign.js';
// Local +Z faces the stone walk. Local +X runs south toward the gate.
export function buildCafe({scene,mesh,box,rod,navigation}){
 const root=new T.Group();root.position.set(13,0,43.6);root.rotation.y=-Math.PI/2;scene.add(root);
 const oak=0xbb7c4b,edge=0x724125,cream=0xf5e7ca,iron=0x202c27,green=0x29664a,brass=0xc69751;
 const block=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,root);
 const tube=(x,y,z,a,b,h,c)=>mesh(new T.CylinderGeometry(a,b,h,24),c,x,y,z,root);
 const stick=(a,b,r,c)=>rod(a,b,r,r,c,root);
 const oval=(x,y,z,a,b,c,col)=>{const o=mesh(new T.SphereGeometry(1,14,10),col,x,y,z,root);o.scale.set(a,b,c);return o};
 navigation.rect(13.93,43.6,2.91,6.7);
 navigation.circle(11,46.5,.31);
 navigation.rect(11.85,45.07,.97,2.25);
 navigation.circle(11.95,40.67,.32);
 block(0,.012,.02,6.94,.15,4.92,0xdcc5a0);
 block(0,.012,2.59,6.94,.08,.26,0xac9777);
 block(0,1.62,-2.31,6.7,3.2,.16,cream);
 block(0,3.18,-.36,6.9,.25,4.22,cream);
 block(0,3.61,-.78,7.15,.69,3.4,0x315443);
 block(0,3.98,-.81,7.24,.09,3.39,iron);
 for(const s of [-1,1]){
  const x=s*3.29;
  block(x,.52,-.91,.18,.96,2.98,cream);
  block(x,2.73,-.91,.18,.92,2.98,cream);
  for(const z of [-2.21,.36])block(x,1.6,z,.2,3.15,.39,cream);
  for(const z of [-1.995,.13])block(s*3.39,1.63,z,.07,1.36,.07,iron);
  for(const y of [.98,2.28])block(s*3.39,y,-.94,.08,.075,2.23,iron);
  block(x,2.68,-.88,.85,.12,3.47,0xdacbb3).rotation.z=-s*.23;
  block(s*3.7,2.52,-.88,.085,.39,3.47,0xc6b496);
  block(s*3.13,1.59,.48,.33,3.03,.34,cream);
 }
 // Tea-field lightbox on the corner facing the entrance.
 block(3.423,1.382,.354,.092,1.94,.666,iron);
 // Green glazed tile canopy, rounded tile ends and under-eave lights
 for(let i=-29;i<=29;i++){
  const x=i*.122,c=[0x33815d,0x3b9265,green][(i+30)%3];
  stick([x,4.01,.89],[x,3.23,1.93],.075,c);
  for(let j=1;j<=4;j++)stick([x,4.01-.195*j,.89+.26*j],[x,3.99-.195*j,.92+.26*j],.083,c)
 }
 block(0,3.17,1.2,7.2,.12,1.54,cream);
 block(0,2.775,1.67,6.46,.56,.14,iron);
 for(let x of [-2.88,2.88])stick([x,3.15,1.67],[x,3.33,1.67],.03,iron);
 // Recessed shelves, front transom and tea tins
 for(let i=0;i<3;i++){
  const y=.99+i*.61;
  block(0,y,-1.96,6.22,.065,.6,oak);
  for(let j=-7;j<=7;j++){
   const x=j*.39;
   tube(x,y+.19,-1.88,.129,.129,.31,[0x707f69,0xcd9a58,0x893f2a][(j+9+i)%3]);
   tube(x,y+.36,-1.88,.135,.135,.042,brass);
   block(x,y+.2,-1.748,.1,.17,.012,cream)
  }
 }
 for(let x of [-2.95,-.19,2.95])block(x,1.6,.49,.14,3,.17,oak);
 block(0,2.18,.47,6,.1,.39,oak);
 for(let i=0;i<8;i++){
  const x=.12+i*.366;
  tube(x,2.41,.49,.135,.135,.33,0x96a49a);tube(x,2.59,.49,.11,.11,.06,iron);
  oval(x,2.41,.62,.061,.108,.012,0xf6d091)
 }
 for(let x of [.16,.49,2.41,2.74]){
  block(x,1.1,.54,.07,2.03,.09,oak);
  block(x+.11,.43,.54,.22,.7,.074,oak)
 }
 block(1.4,.4,.49,3,.62,.13,oak);block(1.4,.78,.49,3,.09,.2,edge);
 label(root,'手冲 / 中国功夫茶',-1.55,2.38,.71,2.35,.376,'#204734');
 // Tea counter, tray, clay pot, spout and porcelain
 block(-1.53,.615,.02,2.76,1.05,.86,edge);
 for(let i=0;i<24;i++)block(-2.84+i*.114,.62,.46,.104,1,.053,i%3?oak:0xab6d3b);
 block(-1.53,1.15,0,2.86,.13,1.07,0xe5cba4);
 block(-1.46,1.245,.08,1.93,.057,.72,edge);
 block(-1.55,1.58,-.17,.5,.61,.32,iron);
 tube(-1.55,1.94,-.13,.284,.246,.39,0x54654e);
 tube(-1.55,2.15,-.13,.292,.295,.043,brass);
 stick([-1.55,1.68,-.08],[-1.55,1.68,.24],.039,brass);
 tube(-1.55,1.61,.24,.04,.04,.15,brass);
 label(root,'茶',-1.55,1.95,.164,.212,.21,'#425841');
 oval(-.86,1.409,.14,.195,.142,.153,0x803c23);
 tube(-.86,1.536,.14,.1,.122,.043,0x953f20);
 stick([-.96,1.38,.14],[-1.16,1.51,.14],.043,0x85381c);
 for(let i=0;i<3;i++)tube(-2.34+i*.202,1.334,.25,.084,.046,.114,cream);
 for(let x of [.69,2.13]){
  block(x,.53,1.14,.62,.086,.57,0x748044);
  block(x,.877,.86,.63,.5,.07,0x849051).rotation.x=-.16;
  for(let s of [-1,1]){
   stick([x+s*.304,.09,1.42],[x+s*.304,1.16,.79],.027,edge);
   stick([x+s*.304,.09,.84],[x+s*.304,.71,1.41],.026,edge);
   block(x+s*.304,.71,1.13,.072,.05,.56,oak)
  }
 }
 tube(1.41,.69,1.3,.342,.342,.062,edge);tube(1.41,.39,1.3,.03,.055,.59,iron);
 tube(1.41,.128,1.3,.224,.24,.062,iron);tube(1.41,.79,1.3,.062,.043,.132,cream);
 tube(-2.93,.336,1.05,.26,.174,.49,0xad8356);
 for(let i=0;i<17;i++){
  const a=i*2.4;
  const leaf=oval(-2.93+.18*Math.cos(a),.81+.064*(i%5),1.05+.19*Math.sin(a),.085,.36,.06,i%2?green:0x779355);
  leaf.rotation.z=-.84*Math.cos(a);leaf.rotation.x=.84*Math.sin(a)
 }
 tube(2.9,.58,2,.304,.225,.96,cream);tube(2.9,1.08,2,.326,.32,.09,iron);tube(2.9,1.13,2,.132,.132,.02,0x100e0c);
 if(typeof Image==='undefined')return;
 const lamps=[],loader=new T.TextureLoader();
 function fascia(x,y,z,w,h,angle,index){
  const textures=signs.slice(index,index+2).map(src=>{
   const tex=loader.load(src,()=>window.dispatchEvent(new Event('tea-ready')));
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
  });
  const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:textures[0],toneMapped:false}));
  board.position.set(x,y,z);board.rotation.y=angle;root.add(board);
  lamps.push(n=>board.material.map=textures[Number(n>.42)])
 }
 fascia(0,2.775,1.747,6.4,.54,0,0);
 for(let s of [-1,1])fascia(s*3.748,2.52,-.35,1.55,.352,s*Math.PI/2,2);
 const print=document.createElement('canvas');print.width=256;print.height=768;
 const art=print.getContext('2d');art.fillStyle='#faf4d9';art.fillRect(0,0,256,768);
 art.fillStyle='#c48344';art.beginPath();art.arc(155,229,51,0,2*Math.PI);art.fill();
 art.fillStyle='#18432f';art.textAlign='center';art.font='bold 38px serif';art.fillText('茶 元 气',128,82);
 art.font='bold 19px sans-serif';art.fillText('CHA YUAN QI',128,127);
 for(let j=0;j<18;j++){
  art.fillStyle=['#b2c8af','#719c83','#416b55'][j]|| (j%2?'#3b6e39':'#91b548');
  art.beginPath();art.moveTo(0,768);
  for(let i=0;i<=256;i+=2)art.lineTo(i,290+j*30+Math.sin(i*.018+j*(j<4?2:.23))*(j<4?64:35));
  art.lineTo(256,768);art.fill()
 }
 const paper=new T.CanvasTexture(print);paper.colorSpace=T.SRGBColorSpace;
 const field=new T.Mesh(new T.PlaneGeometry(.608,1.873),new T.MeshBasicMaterial({map:paper}));field.position.set(3.475,1.382,.354);field.rotation.y=Math.PI/2;root.add(field);
 const strip=new T.MeshBasicMaterial({color:0xffefc6});
 block(0,3.197,2.018,7.14,.027,.024,cream).material=strip;
 for(let i=-4;i<=4;i++)tube(i*.758,3.096,1.09,.095,.095,.036,cream).material=strip;
 const lamp=new T.PointLight(0xffc27c,0,5.6,1.7);lamp.position.set(0,2.67,1.21);root.add(lamp);
 const wash=new T.PointLight(0xffd474,0,5.7,1.65);wash.position.set(0,4.29,2.82);root.add(wash);
 const glow=document.createElement('canvas');glow.width=64;glow.height=128;const g=glow.getContext('2d');
 const grad=g.createLinearGradient(0,0,0,128);['#ffe59500','#ffca5528','#fffbbcbd','#ffca5528','#ffe59500'].forEach((v,i)=>grad.addColorStop(i/4,v));g.fillStyle=grad;g.fillRect(0,0,64,128);
 const halo=new T.Mesh(new T.PlaneGeometry(7.16,.356),new T.MeshBasicMaterial({map:new T.CanvasTexture(glow),transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending}));halo.position.set(0,3.197,2.036);root.add(halo);
 root.name='tea-lights';root.userData.setDusk=n=>{lamps.forEach(fn=>fn(n));lamp.intensity=n*10;wash.intensity=n*5;halo.material.opacity=n*.72;strip.color.setScalar(.7+2*n)};
 const c=document.createElement('canvas');c.width=c.height=256;const glyph=c.getContext('2d');
 glyph.fillStyle='#226741';glyph.font='212px Arial, sans-serif';glyph.textAlign='center';glyph.textBaseline='middle';glyph.fillText('♻︎',128,136);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const badge=new T.Mesh(new T.CylinderGeometry(.286,.257,.35,36,1,true,-.675,1.35),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 badge.position.set(2.9,.61,2);root.add(badge)
}
