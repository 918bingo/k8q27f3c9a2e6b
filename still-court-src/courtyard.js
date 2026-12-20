import * as T from 'three';
export function buildCourtyard({scene,mesh,box,rod}){
 let seed=806;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 let earth=0x8b8051,stone=0x686e63,red=0x983f27,wood=0x61351f,gold=0xc99a4c;
 function blob(x,y,z,a,b,c,col,detail=0){
  let o=mesh(new T.IcosahedronGeometry(1,detail),col,x,y,z,scene,{flatShading:true});
  o.scale.set(a,b,c);return o
 }
 function tile(x,y,z,a,b,c,col){let o=box(x,y,z,a,b,c,col);return o}
 tile(0,-.26,31,60,.4,40,earth);
 // Broad approach and individually laid flagstones.
 for(let row=0;row<23;row++){
  let z=12.4+row*1.55;
  for(let col=0;col<3;col++){
   let x=(col-1)*1.55+(row%2?.12:-.12);
   let o=tile(x,-.005,z,1.51,.13,1.5,[0x656a60,0x707468,0x77776a,0x62665d][Math.floor(rnd()*4)]);
   o.rotation.y=(rnd()-.5)*.015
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
  tile(x,.12,32,1,.24,1,0x615847);
  mesh(new T.CylinderGeometry(.24,.29,4.4,14),red,x,2.3,32);
  tile(x,4.2,32,.8,.25,.8,gold)
 }
 tile(0,3.9,32,10.5,.38,.46,red);tile(0,4.4,32,11,.27,.53,wood);
 roof(0,4.5,32,12.4,3.5);
 function lantern(x,z){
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
 // Branches and clustered autumn crowns.
 const leaves=[0x9f3922,0xb95024,0xc38a2d,0x8c4926,0xa48a36];
 for(let s of [-1,1])for(let row=0;row<2;row++)for(let z=13;z<49;z+=4.7){
  let x=s*(5.2+row*8+rnd()*1.6),zz=z+rnd()*1.5,h=3.5+rnd()*2.4;
  rod([x,0,zz],[x+s*.18,h,zz],.23,.1,wood);
  for(let j=0;j<4;j++){
   let a=j*Math.PI/2+rnd()*.5,xx=x+Math.cos(a)*1.1,zzz=zz+Math.sin(a)*1.1,yy=h+rnd()*.8;
   rod([x,h*.58,zz],[xx,yy,zzz],.09,.035,wood);
   blob(xx,yy,zzz,1.45,1.05,1.45,leaves[Math.floor(rnd()*leaves.length)],1)
  }
  blob(x,.015,zz,1.5,.045,1.5,0x777046,1)
 }
 for(let i=0;i<130;i++){
  let x=(rnd()>.5?1:-1)*(4.5+rnd()*20),z=12+rnd()*36;
  if(rnd()>.55)blob(x,.08,z,.18+rnd()*.3,.13+rnd()*.2,.18+rnd()*.3,0x747354,0);
  else{
   let g=mesh(new T.ConeGeometry(.055,.25+rnd()*.22,3),0x64703b,x,.15,z,scene,{flatShading:true});
   g.rotation.z=(rnd()-.5)*.5
  }
 }
 for(let i=0;i<20;i++){
  let a=i*Math.PI*2/20,x=Math.cos(a)*75,z=15+Math.sin(a)*90;
  blob(x,0,z,12+rnd()*8,5+rnd()*7,12+rnd()*8,[0x667c6d,0x708574,0x596f66][i%3],1)
 }
}
