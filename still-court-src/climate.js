import * as T from 'three';
import {t} from './i18n.js';
const lerp=T.MathUtils.lerp, smooth=T.MathUtils.smoothstep;
const presets={
 clear:[0,0,0,0],cloud:[.65,.1,0,0],mist:[.45,.95,0,0],rain:[1,.38,1,0],snow:[.75,.51,0,1]
};
const seq=['clear','cloud','clear','mist','clear','rain','cloud','clear','clear','cloud','mist','clear','cloud','rain','clear','clear'];
export function cycle(date,clock='auto',weather='auto'){
 const h=clock==='auto'?date.getHours()+date.getMinutes()/60+date.getSeconds()/3600:Number(clock);
 const sun=Math.cos((h-12)*Math.PI/12);
 const day=smooth(sun,-.17,.32),gold=Math.exp(-((sun-.072)**2)/.040);
 const slot=date.getTime()/5400000;
 const pick=n=>{const k=Math.floor(n);return date.getMonth()===11||date.getMonth()<2?k%11===0?'snow':seq[k%seq.length]:seq[k%seq.length]};
 const a=weather==='auto'?pick(slot):weather,b=weather==='auto'?pick(slot+1):weather;
 const mix=smooth(slot%1,.76,1);
 return {h,sun,day,gold,sky:presets[a].map((v,i)=>lerp(v,presets[b][i],mix))}
}
export function climate({scene,renderer,hemi,sun,fill,sky,avatar,mobile}){
 const qs=new URLSearchParams(location.search);
 const hours={auto:'當地時間',6:'黎明',12:'白天',18:'黃昏',23:'夜晚'};
 const kinds={auto:'自動變換',clear:'晴天',cloud:'多雲',mist:'薄霧',rain:'細雨',snow:'飄雪'};
 let clock=Object.hasOwn(hours,qs.get('hour'))?qs.get('hour'):'auto';
 let weather=Object.hasOwn(kinds,qs.get('weather'))?qs.get('weather'):'auto';
 const g=sky.getContext('2d'),mix=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
 const ridges=scene.children.filter(o=>o.name==='mountain').map(o=>[o.material,o.material.color.clone()]);
 const shop=scene.getObjectByName('tea-lights');
 const pool=new T.PointLight(0xffbb68,0,15,1.65);pool.position.set(0,4.5,10);scene.add(pool);
 const light=new T.PointLight(0xffd687,0,13,1.65);light.position.set(0,4.6,1);scene.add(light);
 const n=mobile?375:860,positions=new Float32Array(n*6),seeds=Array.from({length:n},()=>[Math.random()*32-16,Math.random()*13,Math.random()*32-16]);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));
 const shower=new T.LineSegments(geo,new T.LineBasicMaterial({transparent:true,depthWrite:false,color:0xc4e3f5}));shower.frustumCulled=false;scene.add(shower);
 const flakes=new T.Points(geo,new T.PointsMaterial({size:.07,transparent:true,depthWrite:false,color:0xffffff}));flakes.frustumCulled=false;scene.add(flakes);
 let last=-100,lastShadow=-100;
 function update(time){
  const {day,gold,sky:[cloud,fog,rain,snow],h,sun:elev}=cycle(new Date(),clock,weather);
  if(time-last>2||time<last){
   last=time;
   const peak=mix(0x09152f,0x438dca,day).lerp(new T.Color(h<12?0x99809a:0x79678e),gold*.85);
   peak.lerp(mix(0x253143,0x8097ab,day),cloud);
   const low=mix(0x344d76,0xceedf7,day).lerp(new T.Color(0xffb277),gold).lerp(mix(0x455577,0xc7d5d8,day),cloud);
   const grad=g.createLinearGradient(0,0,0,510);grad.addColorStop(0,peak.getStyle());grad.addColorStop(.62,low.getStyle());grad.addColorStop(1,low.getStyle());g.fillStyle=grad;g.fillRect(0,0,1024,512);
   let seed=408;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   g.fillStyle='#fff7dc';
   for(let j=0;j<260;j++){g.globalAlpha=(1-day)*(1-cloud)*(.3+r()*.65);g.beginPath();g.arc(r()*1024,r()*266,.3+r()*.98,0,7);g.fill()}
   g.globalAlpha=(1-cloud)*.88;
   const x=120+784*((h+6)%12)/12,y=210-150*Math.abs(elev);
   g.fillStyle=day>.49?'#fff3c9':'#fffbe4';g.shadowBlur=38;g.shadowColor='#ffedb5';g.beginPath();const radius=day>.49?15:11;g.ellipse(x,y,radius*2*innerHeight/innerWidth,radius,0,0,7);g.fill();g.shadowBlur=0;
   for(let j=0;j<40;j++){
    const x=(r()*1600+time*(.9+r()))%1600-300,y=r()*245;
    g.globalAlpha=(.04+cloud*.16)*(.38+day*.62);g.save();g.translate(x,y);g.scale(140+r()*200,15+r()*49);
    const v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,'white');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(-1,-1,2,2);g.restore()
   }
   g.globalAlpha=1;scene.background.needsUpdate=true;
   scene.fog.color.copy(low);scene.fog.density=.009+fog*.029+rain*.005;
   for(const [mat,c] of ridges)mat.color.copy(c).multiplyScalar(.12+.82*day).lerp(low,.13+cloud*.2);
   hemi.color.copy(mix(0x809fe1,0xdaf1ff,day)).lerp(new T.Color(0xffcfaf),gold*.4);
   hemi.groundColor.copy(mix(0x54578c,0xf2d9b3,day));hemi.intensity=1.07+day*.83;
   sun.color.copy(mix(0xb6cbff,0xfff0dc,day)).lerp(new T.Color(0xff9752),gold);
   sun.intensity=(.32+1.72*day)*(1-cloud*.78);fill.intensity=.29+day*.58;
   shop?.userData.setDusk(1-day);
   pool.intensity=(1-day)*42;light.intensity=(1-day)*34;
   if(time-lastShadow>60||time<lastShadow){
    sun.position.set(-9+15*Math.sin((h-12)*Math.PI/12),7+Math.abs(elev)*18,10);
    renderer.shadowMap.needsUpdate=true;lastShadow=time
   }
  }
  const a=avatar.position,inside=Math.abs(a.x)<11&&a.z<12;
  shower.visible=!inside&&rain>.001;flakes.visible=!inside&&snow>.001;
  if(!shower.visible&&!flakes.visible)return;
  shower.material.opacity=.46*rain;flakes.material.opacity=.75*snow;
  for(let j=0;j<n;j++){
   const b=seeds[j],i=j*6;
   let x=a.x+b[0]+(snow?Math.sin(j+time)*.54:0),z=a.z+b[2],y=13-(b[1]+time*(snow?1.1:9))%13;
   if(Math.abs(x)<11.8&&z<13.6||Math.abs(x-8)<2.85&&Math.abs(z-19.5)<2.6)y=-5;
   positions[i]=x;positions[i+1]=y;positions[i+2]=z;positions[i+3]=x+.044;positions[i+4]=y-.35;positions[i+5]=z;
  }
  geo.attributes.position.needsUpdate=true
 }
 const row=(label,id,items,choice)=>`<label>${t(label)}<select id="${id}">${['auto',...Object.keys(items).filter(k=>k!=='auto')].map(k=>`<option value="${k}" ${k===choice?'selected':''}>${t(items[k])}</option>`).join('')}</select></label>`;
 return {update,settings:()=>row('時辰','sky-time',hours,clock)+row('天氣','sky-weather',kinds,weather),bind(){
  document.querySelector('#sky-time').onchange=e=>{clock=e.target.value;last=lastShadow=-100};
  document.querySelector('#sky-weather').onchange=e=>{weather=e.target.value;last=-100};
 }}
}
