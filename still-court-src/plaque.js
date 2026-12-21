import * as T from 'three';
import {inscription} from './plaque-glyphs.js';

const width=1680, height=640;
const ink=Object.values(inscription).map(d=>new Path2D(d));
const cloud=new Path2D('M-74 18 Q-59 12 -55 6 C-81 -11 -48 -37 -30 -28 C-22 -53 18 -49 20 -29 C48 -41 63 -16 46 -6 C71 -9 72 14 54 18 L113 20 Q106 25 47 25 Q29 37 16 31 C-7 51 -34 31 -33 23 L-91 22 Z');
const curls=new Path2D('M-53 6 C-21 17 -12 -18 -33 -15 C-48 -9 -28 1 -30 -8 M-22 -27 C-1 -51 25 -18 2 -17 C-9 -17 -3 -30 3 -24 M-26 21 C-6 32 -1 10 19 9 C44 8 39 -16 26 -10 C18 -5 28 1 30 -5 M1 25 Q16 16 29 24 Q45 32 51 19');
const vine=new Path2D('M-2 21 Q35 63 65 30 T122 21 T173 31 Q193 50 214 21 M31 44 C-2 47 -6 5 25 10 C55 13 30 40 22 25 Q19 18 30 21 M108 14 C147 -6 167 49 137 48 C105 48 129 17 138 29 Q142 36 133 36');
const leaf=new Path2D('M0 0 Q0 -22 30 -14 Q21 -10 17 -4 Q11 4 0 0 Z');

function gildedBorder(g,length){
 g.save();
 g.beginPath();g.rect(0,0,length,69);g.clip();
 const n=Math.round(length/205);
 g.scale(length/(n*205),1);
 // Shaded relief across all four rails.
 for(let i=0;i<n;i++){
  g.save();g.translate(i*205,3);
  for(const [shift,color,line] of [[5,'#673716',12],[2,'#ca7628',10],[0,'#ffe38b',4],[-2,'#ffedbd',1]]){
   g.save();g.translate(0,shift);g.lineWidth=line;g.strokeStyle=color;g.stroke(vine);g.restore();
  }
  for(let j=0;j<12;j++){
   g.save();g.translate(6+j*17,29+Math.sin(j*1.37)*9);
   g.rotate(j*.63);g.scale(.73,.72);
   for(let a=0;a<3;a++){
    g.rotate(2.094);g.fillStyle='#8e4617';g.fill(leaf);
    g.save();g.translate(1,-3);g.fillStyle='#be7023';g.fill(leaf);
    g.strokeStyle='#ffdd7b';g.lineWidth=1.9;g.stroke(leaf);g.restore();
   }
   g.restore();
  }
  g.restore();
 }
 g.restore();
}

function paintPlaque(g,english){
 const frame=g.createLinearGradient(0,0,0,height);
 ['#ffe599','#b47529','#7e4317','#ad6222','#f7bb5b'].forEach((c,i)=>frame.addColorStop(i/4,c));
 g.fillStyle=frame;g.fillRect(0,0,width,height);
 for(const [x,y,a,length] of [[0,0,0,width],[width,0,1,height],[width,height,2,width],[0,height,3,height]]){
  g.save();g.translate(x,y);g.rotate(a*Math.PI/2);gildedBorder(g,length);g.restore();
 }
 for(const [inset,color] of [[0,'#814817'],[5,'#ffda78'],[11,'#91571a'],[64,'#865120'],[68,'#ffe89e'],[73,'#a36229'],[79,'#ffd071'],[84,'#8b4d1c']]){
  g.strokeStyle=color;g.lineWidth=5;g.strokeRect(inset,inset,width-2*inset,height-2*inset);
 }
 const base=g.createLinearGradient(0,84,0,height-84);
 base.addColorStop(0,'#c58a40');base.addColorStop(.45,'#f4bd68');base.addColorStop(1,'#dda254');
 g.save();g.beginPath();g.rect(86,86,width-172,height-172);g.clip();g.fillStyle=base;g.fillRect(0,0,width,height);
 for(let row=0;row<7;row++)for(let i=0;i<10;i++){
  g.save();g.translate(i*204+(row%2)*102,95+row*79);g.rotate(-.26);
  g.fillStyle='rgba(119,64,27,.48)';g.fill(cloud);
  g.strokeStyle='#f8c479';g.lineWidth=1.5;g.stroke(curls);g.stroke(cloud);g.restore();
 }
 g.restore();
 if(english){
  g.save();g.textAlign='center';g.textBaseline='middle';g.font='italic bold 146px Georgia,serif';
  g.shadowColor='#643312';g.shadowBlur=6;g.shadowOffsetY=9;g.fillStyle='#1b1210';
  g.fillText('All Prayers Answered',width/2,height/2,1410);g.restore();
  return;
 }
 g.save();
 // Unskew the reference. The first character 有 is at the right.
 g.transform(2.42,-.067,.67,2.33,-578,-1213);
 for(const path of ink){
  g.save();g.shadowColor='#592402';g.shadowBlur=6;g.shadowOffsetY=7;
  g.fillStyle='#492816';g.fill(path,'evenodd');g.restore();
  g.save();g.translate(0,-2);g.strokeStyle='#a67448';g.lineWidth=1.4;g.stroke(path);
  g.fillStyle='#120e14';g.fill(path,'evenodd');g.restore();
 }
 // Small brush inscription and vermilion seal at the left edge.
 g.fillStyle='#321e13';g.fill(new Path2D('M146 622 Q157 620 155 626 L151 628 Z M143 629 L148 632 Q158 622 169 624 Q171 634 158 640 L165 628 L159 630 L147 666 L150 643 L142 644 Z M132 678 L136 680 L129 700 L127 697 Z M136 674 L153 670 L144 685 Q159 678 150 691 L150 702 L144 696 L148 687 L134 706 L142 679 L134 685 Z'));
 g.transform(1,0,-.24,1,133,714);g.fillStyle='#a12314';g.fillRect(-8,0,16,16);
 g.strokeStyle='#f3904a';g.lineWidth=.8;g.strokeRect(-6,2,12,12);g.stroke(new Path2D('M-4 4 H1 V8 H-4 V12 M4 3 V12 H-1 V10 H2'));
 g.restore();
}

export function makePlaque({scene,box,language}){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const g=canvas.getContext('2d');
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.minFilter=T.LinearMipmapNearestFilter;
 const panel=new T.Mesh(new T.PlaneGeometry(3.58,1.31),new T.MeshBasicMaterial({map:texture,toneMapped:false}));
 // A slight downward rake faces visitors standing below the beam.
 const tilt=.13;
 for(const [z,w,h,d,color] of [[11.97,3.72,1.44,.18,0x75431b],[12.08,3.66,1.38,.07,0xf8c161]]){
  box(0,5.43,z,w,h,d,color).rotation.x=tilt;
 }
 panel.rotation.x=tilt;panel.position.set(0,5.43,12.125);scene.add(panel);
 function repaint(){
  const en=language()==='en';
  paintPlaque(g,en);texture.needsUpdate=true;
  document.querySelector('#world').setAttribute('aria-description',en?'Plaque: All Prayers Answered':'殿門牌匾「有求必應」');
 }
 repaint();window.addEventListener('court-language-change',repaint);
}
