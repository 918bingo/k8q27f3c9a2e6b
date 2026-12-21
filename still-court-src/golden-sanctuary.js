import * as T from 'three';
export function buildGoldenSanctuary({scene,mesh,box,canvasTexture,metal}){
 const old=0x805017, bronze=0xa96c21, gold=0xd6a044, bright=0xf1c971, shade=0x684118;
 const gild={metalness:.48,roughness:.32}, recess={metalness:.36,roughness:.46};
 const orb=new T.SphereGeometry(1,16,12);
 const V=(a)=>new T.Vector3(...a);
 function egg(x,y,z,a,b,c,col=gold,opt=gild){
  let o=mesh(orb,col,x,y,z,scene,opt);o.scale.set(a,b,c);return o
 }
 function tube(points,r,col=gold,opt=gild){
  let path=new T.CatmullRomCurve3(points.map(V));
  return mesh(new T.TubeGeometry(path,Math.max(12,points.length*3),r,7,false),col,0,0,0,scene,opt)
 }
 // Variable section carving, used for limbs and curled ornament.
 function taper(points,radii,col=gold,opt=gild){
  let path=new T.CatmullRomCurve3(points.map(V)),n=Math.max(18,points.length*5),frames=path.computeFrenetFrames(n,false),pos=[],idx=[];
  for(let i=0;i<=n;i++){
   let t=i/n,p=path.getPointAt(t),q=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(q)),r=T.MathUtils.lerp(radii[j],radii[j+1],q-j);
   for(let k=0;k<8;k++){let a=k/8*Math.PI*2,v=p.clone().addScaledVector(frames.normals[i],r*Math.cos(a)).addScaledVector(frames.binormals[i],r*Math.sin(a));pos.push(...v.toArray());
    if(i<n){let u=i*8+k,w=i*8+(k+1)%8;idx.push(u,w,u+8,w,w+8,u+8)}
   }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,col,0,0,0,scene,opt)
 }
 // Ridged, curved leaf relief. The local long axis runs from start to end in the XY plane.
 function leaf(x,y,z,dx,dy,width,depth,col=gold){
  let pos=[],idx=[],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
  for(let i=0;i<=10;i++)for(let j=0;j<=4;j++){
   let t=i/10,u=j/2-1,w=Math.pow(Math.sin(Math.PI*t),.75)*width,bend=Math.sin(Math.PI*t)*width*.22;
   pos.push(x+dx*t+nx*(u*w+bend),y+dy*t+ny*(u*w+bend),z+depth*Math.sin(Math.PI*t)*(1-u*u));
   if(i<10&&j<4){let k=i*5+j;idx.push(k,k+5,k+1,k+1,k+5,k+6)}
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return mesh(g,col,0,0,0,scene,{...gild,side:T.DoubleSide})
 }
 // Pale stone vault and individually framed lotus niches.
 const wallTex=canvasTexture(2048,1024,(g,w,h)=>{
  let bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#e8dabe');bg.addColorStop(.55,'#cdbb9a');bg.addColorStop(1,'#af9874');g.fillStyle=bg;g.fillRect(0,0,w,h);
  for(let row=-1;row<8;row++)for(let col=-1;col<18;col++){
   let x=col*128+(row%2?64:0),y=row*180;
   g.save();g.translate(x,y);
   g.beginPath();g.moveTo(0,-180);g.lineTo(64,0);g.lineTo(0,180);g.lineTo(-64,0);g.closePath();
   g.fillStyle=(col+row)%2?'#d2c1a1':'#d8c8ac';g.fill();g.strokeStyle='#897759';g.lineWidth=3;g.stroke();
   g.beginPath();g.moveTo(0,-128);g.bezierCurveTo(17,-89,48,-42,47,14);g.bezierCurveTo(45,65,24,101,0,113);g.bezierCurveTo(-24,101,-45,65,-47,14);g.bezierCurveTo(-48,-42,-17,-89,0,-128);g.closePath();
   let r=g.createRadialGradient(0,-5,8,0,0,119);r.addColorStop(0,'#fff0cb');r.addColorStop(.78,'#efdfc3');r.addColorStop(1,'#baa6af');g.fillStyle=r;g.fill();g.lineWidth=5;g.strokeStyle='#f2e0e3';g.stroke();
   g.restore()
  }
 });
 let wall=new T.Mesh(new T.PlaneGeometry(20.8,5.9,32,12),new T.MeshStandardMaterial({map:wallTex,roughness:.8,emissiveMap:wallTex,emissive:0x50402c,emissiveIntensity:.24}));
 let wp=wall.geometry.attributes.position;
 for(let i=0;i<wp.count;i++){let x=wp.getX(i),y=wp.getY(i);wp.setZ(i,.32*(1-Math.pow(x/10.4,2))*(.6+.4*y/2.95))}
 wall.geometry.computeVertexNormals();wall.position.set(0,3.3,-14.79);scene.add(wall);
 // Instanced small seated figures and their raised lotus plinths.
 const parts=[],frames=[];
 // Raised porcelain rims around the lotus niches.
 let rimShape=new T.Shape();
 rimShape.moveTo(0,.70);rimShape.bezierCurveTo(.18,.47,.43,.22,.43,-.12);
 rimShape.bezierCurveTo(.43,-.46,.21,-.64,0,-.69);
 rimShape.bezierCurveTo(-.21,-.64,-.43,-.46,-.43,-.12);
 rimShape.bezierCurveTo(-.43,.22,-.18,.47,0,.70);
 let hole=new T.Path();hole.moveTo(0,.59);
 hole.bezierCurveTo(-.16,.37,-.36,.16,-.36,-.12);
 hole.bezierCurveTo(-.36,-.40,-.17,-.56,0,-.61);
 hole.bezierCurveTo(.17,-.56,.36,-.40,.36,-.12);
 hole.bezierCurveTo(.36,.16,.16,.37,0,.59);rimShape.holes.push(hole);
 let rimGeo=new T.ExtrudeGeometry(rimShape,{depth:.035,bevelEnabled:true,bevelThickness:.018,bevelSize:.016,bevelSegments:2,curveSegments:10});
 function instance(x,y,z,a,b,c){let m=new T.Matrix4();m.compose(V([x,y,z]),new T.Quaternion(),V([a,b,c]));parts.push(m)}
 for(let row=0;row<7;row++)for(let col=0;col<17;col++){
  let x=((col*128+(row%2?64:0))/2048-.5)*20.8,y=6.25-row*180/1024*5.9;
  if(x< -10||x>10||y<.7||y>6.1)continue;
  let z=-14.74+.32*(1-(x/10.4)**2)*(.6+.4*(y-3.3)/2.95);
  if(y>1.35&&y<5.52&&Math.abs(x)<9.8){
   let m=new T.Matrix4().makeTranslation(x,y,z+.012);frames.push(m)
  }
  instance(x,y-.12,z,.17,.045,.055);instance(x,y-.06,z,.135,.052,.065);
  instance(x,y+.01,z,.073,.092,.054);instance(x,y+.105,z,.052,.061,.05);
  instance(x,y+.157,z,.025,.027,.028)
 }
 let niches=new T.InstancedMesh(orb,new T.MeshStandardMaterial({color:bright,...gild}),parts.length);
 parts.forEach((m,i)=>niches.setMatrixAt(i,m));scene.add(niches);
 let rims=new T.InstancedMesh(rimGeo,new T.MeshStandardMaterial({color:0xf1e1d5,roughness:.55,emissive:0x40332e,emissiveIntensity:.25}),frames.length);
 frames.forEach((m,i)=>rims.setMatrixAt(i,m));scene.add(rims);
 const Z=-12.25;
 // The carved backplate follows the broad, cloud-shaped silhouette of the reference.
 let shape=new T.Shape();shape.moveTo(-3.95,1.40);
 shape.bezierCurveTo(-4.18,2.25,-4.15,3.47,-3.6,4.30);
 shape.bezierCurveTo(-3.10,5.04,-2.20,5.15,-1.58,5.35);
 shape.bezierCurveTo(-1.03,5.45,-.70,5.83,0,5.95);
 shape.bezierCurveTo(.70,5.83,1.03,5.45,1.58,5.35);
 shape.bezierCurveTo(2.20,5.15,3.10,5.04,3.6,4.30);
 shape.bezierCurveTo(4.15,3.47,4.18,2.25,3.95,1.40);shape.closePath();
 let back=mesh(new T.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.06,bevelThickness:.045,curveSegments:24}),old,0,0,Z-.68,scene,recess);
 // Layered gilded cloud curls and carved leaves form a dense relief behind the hands.
 for(let side of [-1,1]){
  for(let row=0;row<5;row++)for(let col=0;col<7;col++){
   let x=side*(.28+col*.53+(row%2)*.13),y=1.78+row*.74;
   if(y>5.5-Math.pow(Math.abs(x)/4,2)*1.15)continue;
   let zz=Z-.40+((row+col)%3)*.016,points=[];
   for(let k=0;k<=22;k++){let a=k/22*Math.PI*2.25,r=.24*(1-k/28);points.push([x+side*Math.cos(a)*r,y+Math.sin(a)*r,zz+.03])}
   taper(points,[.037,.033,.020,.006],(row+col)%2?gold:bright);
   leaf(x-side*.15,y-.18,zz,side*.31,.35,.082,.085,gold);
   leaf(x+side*.09,y-.10,zz,side*.19,.23,.06,.07,bright)
  }
  let rim=[[side*3.95,1.45,Z-.30],[side*4.02,2.68,Z-.30],[side*3.60,4.16,Z-.30],[side*2.72,4.94,Z-.30],[side*1.42,5.32,Z-.30],[0,5.92,Z-.30]];
  tube(rim,.115,gold);tube(rim.map(([x,y,z])=>[x,y+.065,z+.065]),.035,bright);
  for(let k=0;k<18;k++){
   let a=k/17*Math.PI*.49,x=side*(.18+3.65*Math.sin(a)),y=1.53+4.28*Math.cos(a);
   leaf(x,y,Z-.25,side*.20,.23,.075,.085,bright)
  }
 }
 // Overlapping cloud lobes break up the outline of the carved aureole.
 for(let side of [-1,1]){
  for(let i=0;i<9;i++){
   let u=i/8,x=side*(1.05+2.78*Math.sin(u*Math.PI*.49)),y=5.53-3.72*u,z=Z-.29;
   let lobe=egg(x,y,z,.24,.19,.12,bronze);lobe.rotation.z=side*(.5-u);
   let pts=[];
   for(let k=0;k<=18;k++){
    let a=k/18*Math.PI*2.1,r=.19*(1-k/23);
    pts.push([x+side*Math.cos(a)*r,y+Math.sin(a)*r,z+.13]);
   }
   taper(pts,[.035,.027,.013],bright);
   leaf(x-side*.12,y-.12,z+.10,side*.24,.29,.07,.065,bright)
  }
  // Small lotus flowers and pendant beads in the spaces between the cloud scrolls.
  for(let i=0;i<5;i++){
   let x=side*(1.00+i*.58),y=5.19-i*.21,z=Z-.23;
   for(let j=-2;j<=2;j++){
    let a=j*.39;
    leaf(x,y-.13,z,Math.sin(a)*.27,Math.cos(a)*.32,.051,.06,j%2?gold:bright)
   }
   egg(x,y-.13,z+.04,.065,.055,.048,bright)
  }
 }
 // Sculpted lotus pedestal with overlapping ranks and beaded mouldings.
 function ovalDisk(y,rx,rz,h,col){
  let o=mesh(new T.CylinderGeometry(1,1,h,64),col,0,y,Z,scene,gild);o.scale.set(rx,1,rz);return o
 }
 ovalDisk(.73,4.30,1.34,.22,old);ovalDisk(.86,4.38,1.38,.09,bright);
 ovalDisk(1.00,4.20,1.28,.20,bronze);ovalDisk(1.15,4.12,1.23,.09,gold);
 ovalDisk(1.29,3.93,1.12,.20,old);ovalDisk(1.40,3.98,1.16,.08,bright);
 for(let i=0;i<72;i++){
  let a=i/72*Math.PI*2,x=4.18*Math.sin(a),z=Z+1.27*Math.cos(a);
  let p=egg(x,1.08,z,.14,.22,.10,i%2?gold:bright);p.rotation.order='YXZ';p.rotation.y=a;p.rotation.x=-.4;
  if(i%2===0)egg(x,.88,z,.055,.055,.055,bright)
 }
 function face(x,y,z,k){
  // Subtle cheek and jaw profile, eyelids, nose and lips.
  egg(x,y,z,.255*k,.33*k,.235*k,bright);
  for(let s of [-1,1]){
   egg(x+s*.15*k,y-.055*k,z+.17*k,.09*k,.095*k,.062*k,gold);
   egg(x+s*.258*k,y-.015*k,z,.063*k,.157*k,.058*k,gold);
   tube([[x+s*.05*k,y+.025*k,z+.224*k],[x+s*.115*k,y+.006*k,z+.218*k],[x+s*.177*k,y+.033*k,z+.185*k]],.012*k,old);
   tube([[x+s*.047*k,y+.112*k,z+.218*k],[x+s*.112*k,y+.144*k,z+.211*k],[x+s*.18*k,y+.114*k,z+.177*k]],.017*k,gold);
   let e=mesh(new T.TorusGeometry(.065*k,.013*k,6,16),bright,x+s*.266*k,y-.16*k,z+.025*k,scene,gild);
   egg(x+s*.266*k,y-.245*k,z+.025*k,.034*k,.069*k,.031*k,bright)
  }
  egg(x,y-.015*k,z+.229*k,.047*k,.092*k,.069*k,gold);
  tube([[x-.07*k,y-.142*k,z+.205*k],[x,y-.156*k,z+.224*k],[x+.07*k,y-.142*k,z+.205*k]],.012*k,old);
  egg(x,y+.195*k,z+.183*k,.025*k,.033*k,.023*k,bright);
  egg(x,y+.28*k,z-.01*k,.26*k,.13*k,.22*k,bronze);
  for(let i=0;i<9;i++){
   let a=(i-4)/4*Math.PI*.43,xx=x+Math.sin(a)*.24*k,zz=z+Math.cos(a)*.20*k;
   let c=egg(xx,y+(.35+.10*Math.cos(a))*k,zz,.043*k,.115*k,.045*k,bright);c.rotation.z=-a*.25;
  }
  egg(x,y+.46*k,z+.12*k,.055*k,.073*k,.037*k,bright)
 }
 // Drapery is a continuous, folded surface with an asymmetric flowing hem.
 function robe(x,base,z,k=1){
  let profile=[[0,.45],[.12,.47],[.42,.39],[.78,.31],[1.08,.27],[1.37,.33],[1.60,.39],[1.73,.24],[1.82,.13]];
  let path=new T.SplineCurve(profile.map(([y,r])=>new T.Vector2(y,r))),pos=[],idx=[];
  for(let j=0;j<=42;j++){
   let q=path.getPoint(j/42),h=q.x,r=q.y;
   for(let i=0;i<=64;i++){
    let a=i/64*Math.PI*2,fold=(.018+.019*(1-h/1.82))*Math.sin(12*a+h*2.5)+.012*Math.sin(21*a-h*3);
    let rr=r+fold,yy=h+.035*Math.cos(5*a)*(1-h/1.82);
    pos.push(x+Math.sin(a)*rr*k,base+yy*k,z+Math.cos(a)*rr*.70*k);
    if(j<42&&i<64){let n=j*65+i;idx.push(n,n+1,n+65,n+1,n+66,n+65)}
   }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,gold,0,0,0,scene,{...gild,side:T.DoubleSide});
  for(let i=0;i<7;i++){
   let u=i/6;
   taper([[x+(-.29+u*.12)*k,base+1.72*k,z+.12*k],[x+(-.21+u*.34)*k,base+1.37*k,z+.24*k],[x+(-.12+u*.42)*k,base+.94*k,z+.21*k],[x+(.08+u*.32)*k,base+.32*k,z+.23*k]],[.016*k,.025*k,.019*k,.007*k],i%2?bright:bronze)
  }
 }
 function figure(x,base,z,k,main=false){
  egg(x,base+.04*k,z,.46*k,.09*k,.32*k,bright);
  for(let s of [-1,1])egg(x+s*.14*k,base+.12*k,z+.13*k,.11*k,.085*k,.21*k,gold);
  robe(x,base+.17*k,z,k);
  egg(x,base+1.99*k,z,.12*k,.18*k,.12*k,gold);
  face(x,base+2.24*k,z+.015*k,.90*k);
  for(let s of [-1,1]){
   taper([[x+s*.28*k,base+1.76*k,z],[x+s*.42*k,base+1.51*k,z+.07*k],[x+s*.33*k,base+1.45*k,z+.25*k],[x+s*.10*k,base+1.68*k,z+.39*k]],[.15*k,.14*k,.115*k,.074*k],gold);
   let hand=egg(x+s*.063*k,base+1.74*k,z+.41*k,.055*k,.155*k,.065*k,bright);hand.rotation.z=s*.12;
   for(let f=0;f<3;f++)tube([[x+s*(.035+f*.025)*k,base+1.73*k,z+.46*k],[x+s*(.035+f*.025)*k,base+(1.84-f*.016)*k,z+.45*k]],.009*k,gold)
  }
 }
 // Individual arms bend outward from the shoulder and end in carved open palms.
 for(let side of [-1,1]){
  for(let i=0;i<13;i++){
   let u=i/12,angle=-1.02+u*2.18;
   let ex=side*(.52+2.65*Math.cos(angle*.73)),ey=3.24+2.07*Math.sin(angle*.85),zz=Z-.20+u*.035;
   let bx=side*.27,by=3.39+u*.15;
   taper([[bx,by,zz],[side*(.70+Math.abs(ex)*.19),by+.12,zz+.04],[ex*.80,ey-.14,zz+.07],[ex,ey,zz+.09]],[.115,.095,.07,.052],i%3?gold:bright);
   let hand=egg(ex,ey+.055,zz+.10,.088,.137,.048,bright);hand.rotation.z=-side*(.35+u*.85);
   for(let f=0;f<4;f++){
    let fx=ex+side*(f-1.5)*.032,fy=ey+.12;
    taper([[fx,fy,zz+.12],[fx+side*.018,fy+.067,zz+.13],[fx+side*.025,fy+.105-Math.abs(f-1.5)*.012,zz+.12]],[.022,.019,.009],bright)
   }
   taper([[ex-side*.064,ey+.02,zz+.12],[ex-side*.102,ey+.07,zz+.13],[ex-side*.115,ey+.105,zz+.12]],[.025,.021,.012],gold)
  }
 }
 figure(0,1.43,Z+.24,1.27,true);
 for(let s of [-1,1]){
  figure(s*1.48,1.43,Z+.27,.72);
  figure(s*2.54,1.43,Z+.16,.54)
 }
 // Canopy: stacked scalloped crowns and suspended bead strands.
 for(let i=0;i<3;i++){
  let o=mesh(new T.CylinderGeometry(1.15-i*.25,1.36-i*.25,.15,32),i%2?gold:bright,0,5.50+i*.14,Z+.10,scene,gild);o.scale.z=.47
 }
 for(let i=0;i<30;i++){
  let a=i/30*Math.PI*2,x=1.22*Math.sin(a),z=Z+.10+.56*Math.cos(a),len=.16+(i%3)*.055;
  tube([[x,5.46,z],[x,5.46-len,z]],.018,gold);egg(x,5.43-len,z,.042,.068,.042,bright)
 }
}
