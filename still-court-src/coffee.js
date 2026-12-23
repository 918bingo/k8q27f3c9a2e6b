import * as T from 'three';
import {language} from './i18n.js';
const tr=(zh,en)=>language()==='en'?en:zh;
function read(key){try{return Number(localStorage.getItem('court-'+key))||0}catch{return 0}}
function save(key,value){try{localStorage.setItem('court-'+key,value);return true}catch{return false}}
export function coffee({scene,torso,mesh,avatar,navigate,flyTo,notify,rituals}){
 const group=parent=>{const o=new T.Group();parent.add(o);return o};
 const cup=group(torso),cream=0xfff9e9;
 const cylinder=(p,a,b,h,y,c)=>mesh(new T.CylinderGeometry(a,b,h,24),c,0,y,0,p);
 cylinder(cup,.091,.063,.19,0,cream);cylinder(cup,.081,.076,.045,-.025,0xa6743f);
 const liquid=cylinder(cup,.088,.087,.006,.097,0xb8701e);
 const drip=group(scene);drip.position.set(12.76,1.37,42.05);
 cylinder(drip,.07,.05,.16,0,cream);cylinder(drip,.008,.008,.09,.125,0x472718);
 const cat=group(scene);cat.position.set(11.46,.105,42.95);
 cat.rotation.y=-Math.PI/2;
 const oval=(p,x,y,z,a,b,c,col)=>{const o=mesh(new T.SphereGeometry(1,16,12),col,x,y,z,p);o.scale.set(a,b,c);return o};
 const fur=0xc16d34;
 oval(cat,0,.235,0,.14,.14,.255,0x346590);oval(cat,0,.33,.22,.154,.142,.15,fur);
 oval(cat,0,.286,.341,.088,.059,.046,cream);
 oval(cat,0,.306,.383,.022,.015,.012,0x632c1b);
 for(let s of [-1,1]){
  for(let z of [-.14,.15])oval(cat,s*.085,.12,z,.04,.125,.045,cream);
  oval(cat,s*.062,.355,.349,.019,.023,.018,0x251710);
  mesh(new T.ConeGeometry(.067,.14,5),fur,.089*s,.463,.216,cat)
 }
 const tail=mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.24,-.19],[.11,.3,-.33],[.15,.49,-.36],[.09,.53,-.33]].map(a=>new T.Vector3(...a))),16,.027,8),fur,0,0,0,cat);
 const heartShape=new T.Shape();heartShape.moveTo(0,0);heartShape.bezierCurveTo(-.16,.12,-.05,.16,0,.1);heartShape.bezierCurveTo(.05,.16,.16,.12,0,0);
 const heart=mesh(new T.ShapeGeometry(heartShape),0xff6388,0,.65,0,cat,{side:T.DoubleSide});
 const steam=[0,1,2].map(()=>oval(cup,0,.1,0,.016,.025,.016,cream));
 steam[0].material=steam[1].material=steam[2].material=new T.MeshBasicMaterial({color:cream,transparent:true,opacity:.35,depthWrite:false});
 const button=document.createElement('button');button.className='glass';button.id='coffee-action';
 const context=document.querySelector('.context-actions');context.prepend(button);
 const dialog=document.querySelector('#utility');
 const style=document.createElement('style');style.textContent=`
 #utility:has(.brew-menu){width:min(430px,94vw);background:#241c17c9;backdrop-filter:blur(20px);color:#fff7e8;border-radius:24px;margin:auto auto min(18vh,115px);max-height:75dvh}
 .brew-options{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
 .brew-menu button{color:inherit;border:1px solid #9ecbd485;background:#85b4d12b;border-radius:17px;padding:11px 4px;font-size:14px}
 .brew-menu button[aria-pressed=true]{background:#3785a18c;border-color:#afeeff}
 .brew-options small{display:block;font-size:11px;line-height:1.4;margin-top:6px}
 .brew-menu p{font-size:13px}.brew-menu #brew{width:100%;background:linear-gradient(110deg,#266897,#308da4);border-radius:32px}
 .brew-menu button:disabled{opacity:.55}.brew-menu svg{display:block;width:23px;height:23px;margin:0 auto 8px}
 .context-actions:has(#coffee-action:not([hidden])){max-width:96vw;white-space:nowrap}
 .context-actions[data-bench]:has(#coffee-action:not([hidden])):not([hidden]){display:flex;flex-wrap:wrap;justify-content:center;width:max-content}
 .context-actions[data-bench]:has(#coffee-action:not([hidden])) button{min-width:88px;padding:8px 12px}
 #coffee-action{min-height:44px;font-size:14px;white-space:nowrap}
 #coffee-action:disabled{opacity:1;background:linear-gradient(to right,#327faa var(--done),#28343ccc var(--done))}
 .bow-panel .row{flex-wrap:wrap}
 `;document.head.append(style);
 let bows=read('bows'),mode='self',state='idle',since=0,sips=0;
 const gift=location.hash.match(/^#coffee-([a-z0-9-]{5,50})$/i)?.[1];
 function serve(){state='full';sips=3;notify(tr('茶好了，慢慢享用','Your tea is ready'))}
 function menu(){
  if(state!=='idle'||dialog.open)return;
  const choices=[[tr('無所求','Give'),tr('留給下一位訪客','For a visitor')],[tr('自己享用','Enjoy'),tr('禮拜 25 次','25 bows')],[tr('送達','Gift'),tr('分享給珍愛的人','Share a link')]];
  const claim=gift&&!read(gift)?gift:read('pending')?'pending':null;
  const icon=i=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6"><path d="'+(i===2?'M2 5h20v14H2z M2 5l10 8L22 5':'M3 8h14v7q0 5-7 5t-7-5z M17 9h2a3 3 0 010 6h-2 M6 2v3m4-3v3m4-3v3')+'"/></svg>';
  rituals.show(tr('沖茶','Brew tea'),'<div class="brew-menu"><div class="brew-options">'+choices.map(([a,b],i)=>'<button>'+icon(i)+'<b>'+a+'</b><small>'+b+'</small></button>').join('')+'</div><p></p><button id="brew"></button>'+(claim?'<button id="claim">'+tr('領取贈飲','Claim a gift')+'</button>':'')+'</div>');
  const wrap=dialog.querySelector('.brew-menu'),options=wrap.querySelectorAll('.brew-options button'),brew=wrap.querySelector('#brew');
  function select(i){
   mode=['leave','self','gift'][i];options.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   wrap.querySelector('p').textContent=[tr('留在此瀏覽器，供下一位訪客領取。','For the next visitor on this browser.'),tr('已完成禮拜 ','Completed bows ')+Math.min(25,bows)+' / 25',tr('沖好後可複製贈飲連結，需對方有權進入此庭。','Copy a gift link for someone with access.')][i];
   brew.textContent=i===1&&bows<25?tr('前往禮拜','Start bows'):tr('沖茶','Brew tea');
   brew.disabled=i===0&&!!read('pending')
  }
  options.forEach((b,i)=>b.onclick=()=>select(i));select(1);
  if(claim)wrap.querySelector('#claim').onclick=()=>{if(!save(claim,claim==='pending'?0:1))return;dialog.close();serve()};
  brew.onclick=()=>{
   dialog.close();
   if(mode==='self'&&bows<25){rituals.startBow(25-bows);return}
   navigate(11.74,42.05,false,'brew')
  }
 }
 function finish(){
  state='idle';
  if(mode==='self'){serve();return}
  if(mode==='leave'){notify(save('pending',1)?tr('已為下一位訪客留下一杯','Cup left for next visitor'):tr('無法儲存','Storage unavailable'));return}
  const url=new URL(location.href);url.searchParams.set('view','cafe');url.hash='coffee-'+Date.now().toString(36);
  rituals.show(tr('贈飲連結','Gift link'),'<input readonly style="width:100%"><button class="glass" id="copy-gift">'+tr('複製連結','Copy link')+'</button>');
  const input=dialog.querySelector('input');input.value=url.href;
  dialog.querySelector('#copy-gift').onclick=async()=>{input.select();try{await navigator.clipboard.writeText(url.href);dialog.close();notify(tr('已複製','Copied'))}catch{notify(tr('請手動複製','Copy the selected link'))}}
 }
 function recycle(){if(state==='empty')navigate(10.58,45.79,false,'recycle')}
 button.onclick=()=>{
  if(state==='idle')menu();
  else if(state==='full'){state='sip';since=performance.now();button.disabled=true;button.textContent=tr('正在喝…','Sipping…')}
  else recycle()
 };
 function arrive(kind){
  if(kind==='recycle'){state='idle';notify(tr('空杯已回收','Cup recycled'));return}
  state='brewing';since=performance.now();avatar.rotation.y=Math.PI/2;
  flyTo([9.05,2.19,44.2],[12.5,1.19,42.24])
 }
 function update(t,bench){
  const elapsed=(performance.now()-since)/1000;
  const near=Math.hypot(avatar.position.x-12,avatar.position.z-43.6)<4.45&&avatar.position.x<12.53;
  if(state==='brewing'&&elapsed>=3){
   avatar.rotation.y=-.88;flyTo([8.5,2,42.9],[11.9,1,42.2]);finish()
  }
  if(state==='sip'&&elapsed>=1.65)state=--sips?'full':'empty';
  const sip=state==='sip'?Math.sin(Math.PI*elapsed/1.65)**2:0;
  drip.visible=state==='brewing';cup.visible=['full','sip','empty'].includes(state);
  liquid.visible=sips>0;cup.position.set(0,.875+.405*sip,.405-.016*sip);cup.rotation.x=-.59*sip;
  steam.forEach((o,i)=>{o.visible=!!sips;o.position.set(.035*Math.sin(t*3+i),.12+(t*.22+i*.074)%.22,0)});
  heart.visible=near;heart.position.y=.6+(t*.24)%.28;tail.rotation.y=Math.sin(t*3)*.35;
  button.hidden=bench==='moving'||(state==='idle'&&(!near||bench==='seated'));
  button.disabled=state==='sip'||drip.visible;
  if(button.disabled)button.style.setProperty('--done',Math.min(100,elapsed*100/(drip.visible?3:1.65))+'%');
  const text={idle:tr('沖茶','Brew tea'),brewing:tr('正在沖茶','Brewing')+' · '+Math.ceil(3-elapsed)+'s',full:tr('喝一口','Sip')+' · '+sips,sip:tr('正在喝…','Sipping…'),empty:tr('空杯 · 丟進垃圾桶','Recycle cup')}[state];
  if(button.textContent!==text)button.textContent=text;
  if(!button.hidden&&document.querySelector('#ritual-layer').hidden)context.hidden=false;
  return cup.visible?cup.position:null
 }
 return {update,arrive,menu,recycle,locked:()=>state==='brewing',bow:()=>save('bows',++bows)}
}
