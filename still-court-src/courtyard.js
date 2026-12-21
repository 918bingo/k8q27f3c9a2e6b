import * as T from 'three';
import {language} from './i18n.js';
export function buildCourtyard({scene,mesh,box,rod,navigation}){
 let seed=806;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 let earth=0x8b8051,stone=0x686e63,red=0x983f27,wood=0x61351f,gold=0xc99a4c;
 function blob(x,y,z,a,b,c,col,detail=0){
  let o=mesh(new T.IcosahedronGeometry(1,detail),col,x,y,z,scene,{flatShading:true});
  o.scale.set(a,b,c);return o
 }
 function tile(x,y,z,a,b,c,col){let o=box(x,y,z,a,b,c,col);return o}
 tile(0,-.26,31,60,.4,40,earth);
 // Painted soil and fine leaf litter break up the courtyard surface.
 let groundCanvas=document.createElement('canvas');groundCanvas.width=groundCanvas.height=512;
 let gc=groundCanvas.getContext('2d');gc.fillStyle='#9d8157';gc.fillRect(0,0,512,512);
 for(let i=0;i<22000;i++){
  gc.fillStyle=['#826b47','#b69863','#94764b','#aa8b59'][Math.floor(rnd()*4)];
  gc.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*2)
 }
 let soilTex=new T.CanvasTexture(groundCanvas);soilTex.colorSpace=T.SRGBColorSpace;soilTex.wrapS=soilTex.wrapT=T.RepeatWrapping;soilTex.repeat.set(10,7);
 let soil=new T.Mesh(new T.PlaneGeometry(60,40),new T.MeshStandardMaterial({map:soilTex,roughness:1}));
 soil.rotation.x=-Math.PI/2;soil.position.set(0,-.045,31);soil.receiveShadow=true;scene.add(soil);
 let leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=256;
 let lc=leafCanvas.getContext('2d');lc.fillStyle='#777461';lc.fillRect(0,0,256,256);
 // Layered leaf shapes and veins give the crowns a finer canopy texture.
 for(let i=0;i<4200;i++){
  let x=rnd()*256,y=rnd()*256,a=rnd()*6.28,v=135+Math.floor(rnd()*115);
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
  let o=new T.Mesh(new T.IcosahedronGeometry(1,3),leafMats.get(col));
  o.position.set(x,y,z);o.scale.set(a*.77,b*.76,c*.77);scene.add(o);
  for(let j=0;j<2;j++){
   let spray=new T.Mesh(sprayGeometry,sprayMats.get(col));
   spray.position.set(x,y+(j?.12:-.06)*b,z);spray.scale.set(a*1.22,b*1.12,c*1.22);
   spray.rotation.order='YXZ';spray.rotation.y=j*Math.PI/2+rnd()*.4;spray.rotation.x=j?.45:-.3;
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
 // Broad approach and individually laid flagstones.
 for(let row=0;row<23;row++){
  let z=12.4+row*1.55;
  if(z>24&&z<30)continue;
  for(let col=0;col<3;col++){
   let x=(col-1)*1.55+(row%2?.12:-.12)+Math.sin((z-12)*.12)*.55;
   let o=tile(x,-.005,z,1.51,.13,1.5,[0x656a60,0x707468,0x77776a,0x62665d][Math.floor(rnd()*4)]);
   o.material.map=stoneTex;o.material.needsUpdate=true;o.rotation.y=(rnd()-.5)*.015
  }
 }
 function roof(x,y,z,width,depth){
  let slope=mesh(new T.CylinderGeometry(1,1,1,4),0x315848,x,y,z,scene,{roughness:.8});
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
  tile(x,y+1.12,z,width*.67,.16,.2,0x294b3b);
  for(let s of [-1,1]){
   tile(x,y+.03,z+s*depth*.49,width,.13,.14,0x294b3b);
   for(let j=0;j<=Math.floor(width/.32);j++){
    let xx=x-width*.48+j*(width*.96/Math.floor(width/.32));
    rod([xx,y+.12,z+s*depth*.49],[x+(xx-x)*.66,y+1.1,z+s*depth*.035],.032,.025,0x456750)
   }
  }
 }
 // Gate at the far end of the approach.
 for(let x of [-4.7,4.7]){
  navigation.circle(x,32,.55);
  tile(x,.12,32,1,.24,1,0x615847);
  mesh(new T.CylinderGeometry(.24,.29,4.4,14),red,x,2.3,32);
  tile(x,4.2,32,.8,.25,.8,gold)
 }
 tile(0,3.9,32,10.5,.38,.46,red);tile(0,4.4,32,11,.27,.53,wood);
 roof(0,4.5,32,12.4,3.5);
 function lantern(x,z){
  navigation.circle(x,z,.43);
  tile(x,.09,z,.76,.18,.76,stone);
  mesh(new T.CylinderGeometry(.17,.23,.72,8),stone,x,.52,z);
  tile(x,.88,z,.72,.13,.72,stone);
  tile(x,1.14,z,.43,.42,.43,0xd1a357);
  for(let dx of [-.23,.23])for(let dz of [-.23,.23])tile(x+dx,1.14,z+dz,.065,.48,.065,stone);
  mesh(new T.CylinderGeometry(.16,.57,.27,4),stone,x,1.47,z).rotation.y=Math.PI/4;
  blob(x,1.66,z,.13,.16,.13,stone,1)
 }
 for(let z of [15,20,25,29])for(let s of [-1,1])lantern(s*3.6,z);
 // Warm hanging lanterns beneath the gate.
 for(let x of [-3.1,-1.55,0,1.55,3.1]){
  rod([x,4.3,32],[x,3.78,32],.025,.025,wood);
  let lantern=mesh(new T.SphereGeometry(1,14,10),0xbd5429,x,3.53,32,scene,{emissive:0x5c1c08,emissiveIntensity:.35});
  lantern.scale.set(.23,.3,.23);
  mesh(new T.CylinderGeometry(.12,.12,.07,10),gold,x,3.79,32);
  rod([x,3.28,32],[x,3.08,32],.035,.025,gold)
 }
 // Temple front, open central doorway and decorated wooden lattice.
 for(let x of [-10,-3.15,3.15,10]){
  navigation.circle(x,11.55,.48);
  tile(x,.14,11.55,.85,.28,.85,0x625747);
  mesh(new T.CylinderGeometry(.28,.34,5.8,16),red,x,3.08,11.55);
  tile(x,5.8,11.55,.8,.26,.8,gold);
  tile(x,6.03,11.55,1,.22,.85,0x357255)
 }
 tile(0,5.45,11.55,20.8,.46,.53,red);
 tile(0,5.84,11.55,21.2,.2,.62,0x357255);
 tile(0,6.1,11.55,21.8,.23,.72,gold);
 for(let x=-9.6;x<10;x+=.48){
  tile(x,5.72,11.87,.22,.21,.22,0x397354);
  tile(x,5.55,11.94,.12,.09,.13,gold)
 }
 for(let side of [-1,1]){
  let cx=side*6.55;
  tile(cx,.45,11.5,6.3,.9,.32,red);
  tile(cx,4.93,11.5,6.3,.28,.32,red);
  for(let x=cx-3;x<=cx+3;x+=.38)tile(x,2.96,11.5,.055,3.9,.12,wood);
  for(let y=1.15;y<4.9;y+=.39)tile(cx,y,11.56,6.15,.055,.12,wood);
  tile(cx,.91,11.58,6.2,.12,.25,gold)
 }
 roof(0,6.15,10.8,23.2,5.2);
 tile(0,5.42,11.94,2.6,.65,.15,wood);
 // Sign lettering is baked into a canvas texture.
 let signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;
 let sg=signCanvas.getContext('2d');sg.fillStyle='#3c281b';sg.fillRect(0,0,512,128);
 sg.strokeStyle='#bc9254';sg.lineWidth=5;sg.strokeRect(6,6,500,116);
 function drawSign(){
  sg.fillStyle='#3c281b';sg.fillRect(0,0,512,128);sg.strokeStyle='#bc9254';sg.lineWidth=5;sg.strokeRect(6,6,500,116);
  sg.font=language()==='en'?'bold 54px serif':'bold 72px serif';sg.textAlign='center';sg.textBaseline='middle';
  sg.fillStyle='#e4c17e';sg.fillText(language()==='en'?'Still Hall':'清心堂',256,67)
 }
 drawSign();
 let signTex=new T.CanvasTexture(signCanvas);signTex.colorSpace=T.SRGBColorSpace;
 window.addEventListener('court-language-change',()=>{drawSign();signTex.needsUpdate=true});
 let sign=new T.Mesh(new T.PlaneGeometry(2.45,.59),new T.MeshStandardMaterial({map:signTex,roughness:.8}));
 sign.position.set(0,5.42,12.03);scene.add(sign);
 // River crosses the courtyard. The central arched timber bridge joins the path.
 let water=mesh(new T.PlaneGeometry(60,3.7),0x327e82,0,.035,27,scene,{roughness:.22,metalness:.23});
 water.rotation.x=-Math.PI/2;
 for(let x=-29;x<=29;x+=.9){
  for(let z of [25.1,28.9])blob(x,.06,z,.48,.17,.28,0x777466,0);
 }
 for(let j=0;j<=22;j++){
  let z=24.1+j*.26,y=.14+Math.sin(j/22*Math.PI)*.55;
  tile(0,y,z,3.7,.14,.25,wood);
  if(j%3===0)for(let x of [-1.8,1.8]){
   tile(x,y+.42,z,.11,.9,.11,red);
   if(j<22){let y2=.14+Math.sin((j+3)/22*Math.PI)*.55;rod([x,y+.82,z],[x,y2+.82,z+.78],.065,.065,red)}
  }
 }
 // Lotus pond with pads, blossoms and shoreline stones.
 navigation.rect(-8,19,8.2,6.5);
 let pond=mesh(new T.CircleGeometry(1,48),0x387e7b,-8,.035,19,scene,{roughness:.28,metalness:.2});
 pond.rotation.x=-Math.PI/2;pond.scale.set(4.1,3.25,1);
 for(let j=0;j<36;j++){
  let a=j*Math.PI*2/36;
  blob(-8+Math.cos(a)*4.1,.07,19+Math.sin(a)*3.25,.45,.23,.4,0x797668,1)
 }
 for(let j=0;j<18;j++){
  let a=rnd()*6.28,r=Math.sqrt(rnd()),x=-8+Math.cos(a)*3.4*r,z=19+Math.sin(a)*2.6*r;
  let pad=mesh(new T.CylinderGeometry(.27,.27,.035,16),j%2?0x4e8757:0x688e57,x,.075,z);
  if(j%4===0)for(let k=0;k<7;k++){
   let q=k*6.28/7,petal=blob(x+Math.cos(q)*.11,.19,z+Math.sin(q)*.11,.075,.18,.075,0xf1a2aa,1);
   petal.rotation.z=-Math.cos(q)*.4
  }
 }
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
 // Benches along the path and bridge.
 for(let [x,z] of [[4.8,16],[-4.5,23],[12,23]]){
  navigation.rect(x,z,1.9,.65);
  for(let dx of [-.65,.65])tile(x+dx,.28,z,.15,.56,.5,wood);
  for(let dz of [-.2,0,.2])tile(x,.58,z+dz,1.8,.12,.16,wood);
  tile(x,.9,z-.25,1.8,.16,.1,wood)
 }
 // Luminous lotus lanterns with two tiers of pointed petals.
 let petalGeo=new T.SphereGeometry(1,12,10),pp=petalGeo.getAttribute('position');
 for(let i=0;i<pp.count;i++){
  let y=pp.getY(i),taper=1-.58*Math.max(0,y);
  pp.setXYZ(i,pp.getX(i)*taper,y,pp.getZ(i)*taper)
 }
 petalGeo.computeVertexNormals();
 for(let z of [15.8,23,30]){
  for(let x of [-5,5]){navigation.circle(x,z,.12);rod([x,0,z],[x,4.1,z],.09,.07,wood)}
  rod([-5,4.1,z],[0,3.8,z],.018,.018,wood);rod([0,3.8,z],[5,4.1,z],.018,.018,wood);
  for(let j=-4;j<=4;j++){
   let x=j*1.05,y=3.8+Math.abs(x)*.06,col=[0xffb965,0xf99591,0xf5cc82,0xc5d695][(j+4)%4];
   rod([x,y,z],[x,y-.19,z],.012,.012,wood);
   for(let layer=0;layer<2;layer++)for(let k=0;k<6;k++){
    let a=k*Math.PI/3+layer*Math.PI/6,r=layer?.055:.115;
    let pet=mesh(petalGeo,col,x+Math.sin(a)*r,y-(layer?.31:.39),z+Math.cos(a)*r,scene,{emissive:col,emissiveIntensity:layer?.24:.15,roughness:.65});
    pet.scale.set(layer?.065:.085,layer?.15:.17,layer?.055:.065);
    pet.rotation.order='YXZ';pet.rotation.y=a;pet.rotation.x=layer?.15:.56
   }
   mesh(new T.CylinderGeometry(.075,.065,.07,10),gold,x,y-.54,z)
  }
 }
 // Branches and clustered autumn crowns.
 const leaves=[0x9f3922,0xb95024,0xc38a2d,0x8c4926,0xa48a36];
 for(let s of [-1,1])for(let row=0;row<2;row++)for(let z=13;z<49;z+=4.7){
  let x=s*(5.2+row*8+rnd()*1.6),zz=z+rnd()*1.5,h=3.5+rnd()*2.4;
  if((x<0&&x>-13&&zz>14&&zz<24)||(x>0&&x<13&&zz>15&&zz<24)||(zz>24&&zz<30))continue;
  navigation.circle(x,zz,.27);
  rod([x,0,zz],[x+s*.18,h,zz],.23,.1,wood);
  for(let j=0;j<4;j++){
   let a=j*Math.PI/2+rnd()*.5,xx=x+Math.cos(a)*1.1,zzz=zz+Math.sin(a)*1.1,yy=h+rnd()*.8;
   rod([x,h*.58,zz],[xx,yy,zzz],.09,.035,wood);
   let leaf=leaves[Math.floor(rnd()*leaves.length)];
   canopy(xx,yy,zzz,1.35,.95,1.35,leaf);
   for(let k=0;k<5;k++){let q=k*6.28/5;canopy(xx+Math.cos(q)*.95,yy+(rnd()-.5)*.6,zzz+Math.sin(q)*.95,.65,.56,.65,leaf)}
  }
  blob(x,.015,zz,1.5,.045,1.5,0x777046,1)
 }
 // Trees framing the entrance and the pavilion.
 for(let [x,z,col] of [[-5,14,0xb85925],[5,14,0xb94a23],[-13,18,0xa53923],[13,18,0xc48629],[-5,23.7,0xc38a2d],[5,23.7,0xa73e23]]){
  let h=4.7+rnd();
  navigation.circle(x,z,.28);
  rod([x,0,z],[x+.16,h,z],.24,.1,wood);
  for(let j=0;j<7;j++){
   let a=j*6.28/7,xx=x+Math.cos(a)*1.05,zz=z+Math.sin(a)*1.05,yy=h+(rnd()-.5)*1.2;
   rod([x,h*.65,z],[xx,yy,zz],.09,.035,wood);
   canopy(xx,yy,zz,1.12,.85,1.12,col)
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
  if(z>24&&z<30&&Math.abs(x)<2.1)continue;
  let col=[0xa85b28,0xc48b36,0x9a4825,0xb49749][Math.floor(rnd()*4)];
  let leaf=mesh(fallen,col,x,.015+rnd()*.012,z,scene,{side:T.DoubleSide});
  leaf.rotation.y=rnd()*Math.PI*2;let size=.55+rnd()*.65;leaf.scale.setScalar(size)
 }
 for(let i=0;i<130;i++){
  let x=(rnd()>.5?1:-1)*(4.5+rnd()*20),z=12+rnd()*36;
  if(rnd()>.55){
   let a=.18+rnd()*.3,b=.13+rnd()*.2,c=.18+rnd()*.3;
   blob(x,.08,z,a,b,c,0x747354,0);navigation.circle(x,z,Math.max(a,c)*.8)
  }
  else{
   let g=mesh(new T.ConeGeometry(.055,.25+rnd()*.22,3),0x64703b,x,.15,z,scene,{flatShading:true});
   g.rotation.z=(rnd()-.5)*.5
  }
 }
 for(let i=0;i<20;i++){
  let a=i*Math.PI*2/20,x=Math.cos(a)*75,z=15+Math.sin(a)*90;
  let hillGeo=new T.SphereGeometry(1,32,18),hp=hillGeo.getAttribute('position');
  for(let j=0;j<hp.count;j++){
   let xx=hp.getX(j),yy=hp.getY(j),zz=hp.getZ(j);
   let ripple=1+.08*Math.sin(xx*12+zz*7+i)*Math.cos(zz*9-yy*6);
   hp.setXYZ(j,xx*ripple,yy*ripple,zz*ripple)
  }
  hillGeo.computeVertexNormals();
  let hill=mesh(hillGeo,[0x667c6d,0x708574,0x596f66][i%3],x,0,z,scene,{roughness:1});
  hill.scale.set(12+rnd()*8,5+rnd()*7,12+rnd()*8)
 }
}
