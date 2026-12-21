// An illustrated overhead plan. Coordinates follow the scene's x/z axes.
export function courtMap(position,labels){
 const X=x=>160+x*5.5,Y=z=>48+(z+14)*5.5;
 let seed=81;const random=()=>((seed=seed*1664525+1013904223>>>0)/4294967296);
 const rect=(x,z,w,d,fill,extra='')=>`<rect x="${X(x-w/2)}" y="${Y(z-d/2)}" width="${w*5.5}" height="${d*5.5}" fill="${fill}" ${extra}/>`;
 let art=`<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
 <pattern id="map-soil" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#8b8053"/><circle cx="2" cy="4" r=".7" fill="#a39967"/><circle cx="7" cy="8" r=".6" fill="#6e7049"/></pattern>
 <pattern id="map-roof" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#335548"/><path d="M1 0V5" stroke="#65816a" stroke-width="1"/></pattern>
 </defs><rect width="320" height="400" fill="url(#map-soil)"/>
 <path d="M160 30 V380" stroke="#b0a58b" stroke-width="22" fill="none"/>
 <path d="M0 ${Y(27)} H320" stroke="#447e82" stroke-width="23"/>
 <path d="M0 ${Y(27)-8} H320 M0 ${Y(27)+8} H320" stroke="#79a09a" stroke-width="1"/>
 ${rect(0,27,4,6,'#794a31')}`;
 for(let z=24.2;z<30;z+=.5)art+=rect(0,z,3.7,.38,'#a07148');
 for(let s of [-1,1])art+=rect(s*1.8,27,.18,6,'#9e5938');
 art+=`<ellipse cx="${X(-8)}" cy="${Y(19)}" rx="24" ry="19" fill="#477d78" stroke="#77725e" stroke-width="3"/>`;
 for(let i=0;i<13;i++){let a=random()*6.28,r=Math.sqrt(random());art+=`<ellipse cx="${X(-8)+19*r*Math.cos(a)}" cy="${Y(19)+14*r*Math.sin(a)}" rx="2.8" ry="1.7" fill="#83a46a"/>`;if(i%4===0)art+=`<circle cx="${X(-8)+19*r*Math.cos(a)}" cy="${Y(19)+14*r*Math.sin(a)}" r="1.8" fill="#edb0a8"/>`}
 for(let s of [-1,1])for(let z=14;z<48;z+=3.1)for(let row=0;row<2;row++){
  let x=s*(6+row*9+random()*1.8),zz=z+random();
  if((s<0&&x>-14&&zz<24)||(s>0&&x<13&&zz<24)||(zz>23&&zz<31))continue;
  let cx=X(x),cy=Y(zz),color=['#9d4629','#bc692d','#c48d36','#8d552c'][Math.floor(random()*4)];
  art+=`<circle cx="${cx+1.5}" cy="${cy+2}" r="7.3" fill="#544a30" opacity=".45"/>`;
  for(let j=0;j<5;j++){let a=j*1.256;art+=`<circle cx="${cx+4*Math.cos(a)}" cy="${cy+4*Math.sin(a)}" r="4.3" fill="${color}"/>`}
 }
 art+=rect(0,-10,21,6,'#855338')+rect(0,-10,20,5.2,'url(#map-roof)')+rect(0,-10,14,.42,'#263f36');
 art+=rect(0,-5,15,2,'#a68b5c');
 for(let x of [-6,-3,0,3,6])for(let z of [-5.7,-2.6,.5,3.6,6.7])art+=rect(x,z,1.05,.8,'#4c4030');
 art+=rect(8,19.5,5,4.8,'#8d7955')+rect(8,19.5,4.6,4.2,'url(#map-roof)');
 art+=rect(0,32,11,2.8,'url(#map-roof)');
 const destinations=[['hall',0,-6.7],['bell',5.35,19.5],['pond',-3.4,19],['gate',0,35]];
 let targets=destinations.map(([id,x,z])=>`<button type="button" class="map-pin" data-destination="${id}" style="left:${X(x)/320*100}%;top:${Y(z)/400*100}%" aria-label="${labels[id]}"><span>${labels[id]}</span></button>`).join('');
 let seats='';for(let x of [-6,-3,0,3,6])for(let z of [-5.7,-2.6,.5,3.6,6.7]){
  seats+=`<button type="button" class="map-seat" style="left:${X(x)/320*100}%;top:${Y(z)/400*100}%" data-place="${x},${z}" data-sit="true" aria-label="${labels.seat}"></button>`
 }
 return `<div class="illustrated-map">${art}</svg>${targets}${seats}<i class="map-you" style="left:${Math.max(2,Math.min(98,X(position.x)/320*100))}%;top:${Math.max(2,Math.min(98,Y(position.z)/400*100))}%"></i></div>`
}
