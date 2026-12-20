import {t,language,setLanguage,applyLanguage} from './i18n.js';
export function initRituals(api){
 applyLanguage();
 const scriptURL=document.currentScript?.src||location.href;
 const $=s=>document.querySelector(s), layer=$('#ritual-layer'),art=$('#ritual-art'),count=$('#ritual-count'),auto=$('#ritual-auto'),world=$('#world'),dialog=$('#utility');
 // Shared translucent surfaces, including native dialogs on mobile Safari.
 const style=document.createElement('style');style.textContent=`
 .glass,.actions,dialog,.bow-panel{background:linear-gradient(145deg,rgba(69,86,75,.73),rgba(29,45,38,.66));border:1px solid rgba(240,222,184,.38);-webkit-backdrop-filter:blur(18px) saturate(130%);backdrop-filter:blur(18px) saturate(130%);box-shadow:inset 0 1px 0 #ffffff25,0 5px 22px #101c1824}
 dialog::backdrop{background:#14231b66;-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
 .bow-panel{position:fixed;top:105px;right:max(16px,env(safe-area-inset-right));z-index:2;border-radius:18px;padding:12px 15px;width:min(270px,85vw);font-size:13px}
 .court-map{position:relative;width:100%;height:190px;background:repeating-linear-gradient(0deg,#684c32 0 9px,#5a402b 10px 11px);border:1px solid #dec69888;border-radius:10px;margin:8px 0;overflow:hidden}
 .map-altar{position:absolute;top:2%;left:27%;width:46%;height:12%;text-align:center;background:#b39150;color:#302216;font-size:11px;border-radius:3px}
 .map-seat{position:absolute;width:19px;height:15px;border:1px solid #cba975;border-radius:4px;background:#39332a;transform:translate(-50%,-50%);padding:0}
 .map-you{position:absolute;width:9px;height:9px;border-radius:50%;background:#ffe4a5;box-shadow:0 0 6px #fff;transform:translate(-50%,-50%);pointer-events:none}
 #room-url{min-width:0;width:55%;color:inherit;background:#263b30;border:1px solid #dec69877;padding:6px;border-radius:6px}
 #dialog-content select{color:inherit;background:#263b30}
 .bow-panel[hidden]{display:none}.bow-panel .row{display:flex;gap:7px;align-items:center;justify-content:space-between;margin-top:8px}
 .bow-panel progress{width:100%;height:6px;accent-color:#e5bf79}.bow-panel button{padding:6px 12px}
 @media(max-width:650px){.bow-panel{top:105px}}
 `;document.head.appendChild(style);
 const panel=document.createElement('section');panel.className='bow-panel';panel.hidden=true;
 panel.innerHTML='<div class="bow-status" aria-live="polite"></div><progress max="1" value="0"></progress><div class="row"><button class="glass" data-repeat="3"></button><button class="glass" data-repeat="9"></button><button class="glass bow-stop"></button></div>';
 document.body.appendChild(panel);
 const standButton=document.createElement('button');standButton.className='glass seat-stand';standButton.hidden=true;
 standButton.style.cssText='position:fixed;bottom:125px;left:50%;transform:translateX(-50%);z-index:2';
 standButton.textContent=t('起身');standButton.onclick=()=>{api.stand();standButton.hidden=true};
 document.body.appendChild(standButton);
 let bowTotal=0,bowDone=0,bowRunning=false;
 const bowStatus=panel.querySelector('.bow-status'),progress=panel.querySelector('progress');
 function bowLabels(){
  panel.querySelectorAll('[data-repeat]').forEach(b=>b.textContent=t('连续')+' '+b.dataset.repeat);
  panel.querySelector('.bow-stop').textContent=t('停止');
 }
 function startBow(n){bowTotal=n;bowDone=0;bowRunning=true;panel.hidden=false;api.bow();bowLabels();progress.value=0;bowStatus.textContent=t('礼拜')+' 1 / '+n}
 function stopBow(){bowRunning=false;api.stopBow();panel.hidden=true}
 panel.querySelectorAll('[data-repeat]').forEach(b=>b.onclick=()=>startBow(+b.dataset.repeat));
 panel.querySelector('.bow-stop').onclick=stopBow;
 function updateBow(elapsed){
  if(!bowRunning)return;
  progress.value=Math.min(1,Math.max(0,elapsed/3));
  if(elapsed<3.05)return;
  bowDone++;
  if(bowDone>=bowTotal){bowRunning=false;progress.value=1;bowStatus.textContent=t('礼拜完成')+' · '+bowTotal;setTimeout(()=>{if(!bowRunning)panel.hidden=true},1800);return}
  api.bow();bowStatus.textContent=t('礼拜')+' '+(bowDone+1)+' / '+bowTotal;
 }
 let volume=.7;
 let mode='',ticks=0,playing=false,interval=null,angle=0,drag=null,moved=0,chanting=false,clasp=false;
 const chantAudio=new Audio();chantAudio.loop=true;chantAudio.preload='none';
 let incenseUntil=0;
 try{incenseUntil=Number(localStorage.getItem('court-incense-until'))||0}catch{}
 let incenseOn=incenseUntil>Date.now();
 function syncIncense(){
  $('#incense').setAttribute('aria-pressed',incenseOn);
  $('#incense span').textContent=t(incenseOn?'收香':'焚香')
 }
 syncIncense();
 let spin=0,spinFrame=0,spinLast=0,beadRemainder=0;
 function stopSpin(){cancelAnimationFrame(spinFrame);spinFrame=0;spin=0}
 function rotateBeads(delta){
  angle+=delta;beadRemainder+=Math.abs(delta);
  let n=Math.floor(beadRemainder/(Math.PI*2/32));
  if(n){beadRemainder-=n*Math.PI*2/32;ticks+=n;updateCount();api.tone(520,.12)}
  drawBeads()
 }
 function coast(stamp){
  if(mode!=='beads'||Math.abs(spin)<.0001){stopSpin();return}
  let dt=Math.min(32,stamp-spinLast);spinLast=stamp;rotateBeads(spin*dt);spin*=Math.exp(-dt/240);
  spinFrame=requestAnimationFrame(coast)
 }
 const wood=()=>`<svg viewBox="0 0 300 280" aria-label="${t('点击敲击木鱼')}">
 <defs>
 <radialGradient id="wood" cx=".3" cy=".23" r=".82"><stop stop-color="#ffd29a"/><stop offset=".28" stop-color="#ce8446"/><stop offset=".65" stop-color="#985022"/><stop offset="1" stop-color="#55270f"/></radialGradient>
 <linearGradient id="stick" x2=".3" y2="1"><stop stop-color="#edb674"/><stop offset=".5" stop-color="#a85e2c"/><stop offset="1" stop-color="#693311"/></linearGradient>
 <clipPath id="woodclip"><path d="M38 150 C31 97 71 61 128 65 C183 68 225 104 222 154 C220 208 172 230 112 221 C68 216 44 192 38 150Z"/></clipPath>
 </defs>
 <g id="fish-body"><path d="M38 150 C31 97 71 61 128 65 C183 68 225 104 222 154 C220 208 172 230 112 221 C68 216 44 192 38 150Z" fill="url(#wood)"/>
 <g clip-path="url(#woodclip)" fill="none" stroke="#713715" opacity=".23">${Array.from({length:42},(_,i)=>`<path d="M15 ${58+i*4.1} Q100 ${42+i*4.1} 245 ${107+i*4.1}" stroke-width="${i%3===0?1.3:.7}"/>`).join('')}</g>
 <path d="M40 151 Q88 179 145 170 Q155 170 157 176 Q155 184 141 183 Q85 185 43 159Z" fill="#44200f"/>
 <path d="M44 161 Q91 190 146 185" fill="none" stroke="#eaa367" stroke-width="3" opacity=".8"/>
 </g><g id="mallet"><rect x="166" y="213" width="111" height="15" rx="7" fill="url(#stick)"/><circle cx="164" cy="220" r="22" fill="url(#wood)"/></g>
 </svg>`;
 function beadArt(){return `<svg viewBox="0 0 220 440" aria-label="${t('滑动或点击转动念珠')}"><defs><radialGradient id="pearl" cx=".3" cy=".25" r=".8"><stop stop-color="#ffe1a9"/><stop offset=".27" stop-color="#e9a965"/><stop offset=".64" stop-color="#bc7137"/><stop offset="1" stop-color="#78421e"/></radialGradient></defs><g id="bead-items"></g></svg>`}
 function drawBeads(){
  const group=$('#bead-items');if(!group)return;
  let items=[];
  for(let i=0;i<32;i++){let a=i*Math.PI*2/32+angle,x=110+48*Math.cos(a),y=220+183*Math.sin(a),depth=(Math.cos(a)+1)/2,r=11+depth*7;
   items.push({depth,svg:`<g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pearl)" stroke="${i===0?'#fff0bd':'#895127'}" stroke-width=".6"/><path d="M${x-r*.6} ${y-r*.45} Q${x-r*.2} ${y} ${x-r*.4} ${y+r*.7}" fill="none" stroke="#9a552b" opacity=".3" stroke-width="1.2"/></g>`});
  }
  group.innerHTML=items.sort((a,b)=>a.depth-b.depth).map(i=>i.svg).join('');
 }
 function audible(f,d){if($('#sound').getAttribute('aria-pressed')!=='true')$('#sound').click();setTimeout(()=>api.tone(f,d),80)}
 function strike(n=1){
  if(mode==='woodfish'){art.classList.remove('strike');void art.offsetWidth;art.classList.add('strike');audible(230,.18)}
  if(mode==='beads'){ticks+=n;angle+=n*Math.PI*2/32;drawBeads();audible(520,.14);updateCount()}
 }
 function updateCount(){let round=Math.max(1,Math.ceil(ticks/108));count.innerHTML=mode==='beads'?`<b>${ticks%108||(ticks?108:0)}</b> / 108 <small>　 ${language()==='en'?'Round '+round:'第 '+round+' 圈'}</small>`:t('轻点木鱼敲击')}
 function stopAuto(){playing=false;clearInterval(interval);interval=null;auto.textContent=t('自动播放');auto.setAttribute('aria-pressed','false')}
 function close(){stopAuto();stopSpin();beadRemainder=0;mode='';ticks=0;angle=0;layer.hidden=true;world.classList.remove('blurred');art.innerHTML='';document.querySelectorAll('#woodfish,#beads').forEach(b=>b.setAttribute('aria-pressed','false'))}
 function open(m){stopBow();if(mode===m){close();return}close();mode=m;layer.hidden=false;world.classList.add('blurred');$('#'+m).setAttribute('aria-pressed','true');art.innerHTML=m==='woodfish'?wood():beadArt();auto.hidden=m==='beads';if(m==='beads')drawBeads();updateCount()}
 $('#woodfish').onclick=()=>open('woodfish');$('#beads').onclick=()=>open('beads');$('#ritual-close').onclick=close;
 auto.onclick=()=>{if(playing){stopAuto();return}playing=true;auto.textContent=t('暂停');auto.setAttribute('aria-pressed','true');strike();interval=setInterval(()=>strike(),850)};
 art.addEventListener('pointerdown',e=>{
  stopSpin();drag={x:e.clientX,y:e.clientY,time:performance.now()};moved=0;art.setPointerCapture(e.pointerId)
 });
 art.addEventListener('pointermove',e=>{
  if(!drag)return;
  let dy=e.clientY-drag.y,dx=e.clientX-drag.x,now=performance.now(),dt=Math.max(8,now-drag.time);
  drag={x:e.clientX,y:e.clientY,time:now};moved+=Math.abs(dx)+Math.abs(dy);
  if(mode==='beads'&&Math.abs(dy)+Math.abs(dx)>0){
   let delta=(dy+dx)*.018;spin=Math.max(-.025,Math.min(.025,delta/dt));rotateBeads(delta)
  }
 });
 art.addEventListener('pointerup',()=>{
  if(drag&&moved<9)strike();
  else if(mode==='beads'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&Math.abs(spin)>.0005){
   spinLast=performance.now();spinFrame=requestAnimationFrame(coast)
  }
  drag=null
 });
 art.addEventListener('pointercancel',()=>{drag=null;stopSpin()});
 art.addEventListener('wheel',e=>{if(mode!=='beads')return;e.preventDefault();stopSpin();rotateBeads(Math.max(-.7,Math.min(.7,e.deltaY*.006)))},{passive:false});
 art.tabIndex=0;art.setAttribute('role','button');art.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();strike()}});
 $('#bow').onclick=()=>{close();clasp=false;$('#clasp').setAttribute('aria-pressed','false');api.clasp(false);api.stand();startBow(1)};
 $('#clasp').onclick=function(){close();stopBow();clasp=!clasp;this.setAttribute('aria-pressed',clasp);api.clasp(clasp);api.notify(t(clasp?'合掌静心':'合掌已收起'))};
 function endChant(){
  chanting=false;chantAudio.pause();chantAudio.currentTime=0;
  $('#chant').textContent=t('开始诵读');$('#chant').setAttribute('aria-pressed','false')
 }
 chantAudio.onerror=()=>{if(chanting){endChant();api.notify(t('浏览器无法播放语音诵读'))}};
 $('#chant').onclick=async()=>{
  if(chanting){endChant();return}
  if($('#sound').getAttribute('aria-pressed')!=='true')$('#sound').click();
  chantAudio.src=new URL('audio/chant-'+(language()==='en'?'en':'zh')+'.m4a',scriptURL).href;
  chantAudio.volume=volume;chanting=true;
  $('#chant').textContent=t('停止诵读');$('#chant').setAttribute('aria-pressed','true');
  try{await chantAudio.play()}catch{endChant();api.notify(t('浏览器无法播放语音诵读'))}
 };
 window.addEventListener('court-sound-off',()=>{if(chanting)endChant()});
 function show(title,html){
  $('#dialog-title').textContent=t(title);let content=$('#dialog-content');content.innerHTML=html;
  let walker=document.createTreeWalker(content,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(let n of nodes){let key=n.textContent.trim();if(key&&t(key)!==key)n.textContent=n.textContent.replace(key,t(key))}
  dialog.showModal()
 }
 $('#dialog-close').onclick=()=>dialog.close();
 function mapMarkup(){
  let seats='';
  for(let x of [-6,-3,0,3,6])for(let z of [-5.7,-2.6,.5,3.6,6.7]){
   let left=50+x/22*100,top=(z+15)/28*100;
   seats+=`<button class="map-seat" style="left:${left}%;top:${top}%" data-place="${x},${z}" data-sit="true" aria-label="${t('坐垫')} ${x}, ${z}"></button>`
  }
  let p=api.getPosition(),left=50+p.x/22*100,top=Math.max(2,Math.min(98,(p.z+15)/28*100));
  return `<p>选择地点前往</p><div class="court-map"><div class="map-altar">${t('佛壇')}</div>${seats}<i class="map-you" style="left:${left}%;top:${top}%"></i></div>
  <button class="glass map-choice" data-place="0,3.5">石径 · 起点</button><button class="glass map-choice" data-place="0,-5.7">清心堂 · 佛壇前</button><button class="glass map-choice" data-place="-6,.5" data-sit="true">西側坐席</button><button class="glass map-choice" data-place="6,.5" data-sit="true">東側坐席</button>
  <button class="glass map-choice" data-place="0,21">庭院 · 寺前</button><button class="glass map-choice" data-place="0,27">秋林 · 石径</button><button class="glass map-choice" data-place="0,35">山门 · 门外</button>`
 }
 $('#map-open').onclick=()=>{
  stopBow();show('山庭地图',mapMarkup());
  $('#dialog-content').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
   let [x,z]=b.dataset.place.split(',').map(Number);api.mapMove(x,z,b.dataset.sit==='true');dialog.close();close()
  })
 };
 const yardButton=document.createElement('button');yardButton.className='glass';yardButton.id='yard-open';
 yardButton.textContent=t('庭院');$('#map-open').parentElement.appendChild(yardButton);
 let inYard=false;
 yardButton.onclick=()=>{stopBow();close();api.mapMove(inYard?0:0,inYard?3.5:21)};
 function updateYard(z){
  let next=z>12;if(next===inYard)return;inYard=next;yardButton.textContent=t(next?'殿堂':'庭院')
 }
 const roomMessages={offline:'尚未连接',connecting:'连接中',online:'已连接',failed:'连接失败',invalid:'请输入有效的房间地址',full:'房间已满'};
 function roomStatus(){
  let el=$('#room-status');if(el)el.textContent=t(roomMessages[api.rooms.status()]||'尚未连接')
 }
 window.addEventListener('court-room-status',roomStatus);
 $('#room-open').onclick=()=>{
  show('房间',`<p>多人房间需要独立运行的房间服务。</p>
   <label>房间编号 <select id="room-number">${Array.from({length:8},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select></label>
   <label>房间服务地址 <input id="room-url" type="url" placeholder="wss://example.com/rooms"></label>
   <p id="room-status" role="status"></p><button class="glass map-choice" id="room-connect">连接房间</button>
   <button class="glass map-choice" id="room-disconnect">断开连接</button><button class="glass map-choice" id="return-start">返回起点</button>`);
  $('#room-number').value=api.rooms.room();$('#room-url').value=api.rooms.endpoint();roomStatus();
  $('#room-connect').onclick=()=>api.connectRoom($('#room-url').value.trim(),$('#room-number').value);
  $('#room-disconnect').onclick=()=>api.rooms.disconnect()
 };
 dialog.addEventListener('click',e=>{if(e.target.id==='return-start'){api.mapMove(0,3.5);dialog.close();close()}});
 $('#settings-open').onclick=()=>{show('声音与场景',`<label>画面质量 <select id="quality"><option value="auto">自动</option><option value="low">省电</option><option value="high">高清</option></select></label><label>音量 <input id="volume" type="range" min="0" max="100" value="${Math.round(volume*100)}"></label><button class="glass map-choice" id="view-reset">复位镜头</button><button class="glass map-choice" data-camera="follow">跟随人物</button><button class="glass map-choice" data-camera="close">人物近景</button><button class="glass map-choice" id="toggle-incense">焚香开关</button><button class="glass map-choice" id="ring-bell">鸣钟</button>`);$('#dialog-content').querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{api.cameraMode(b.dataset.camera);dialog.close()});$('#quality').value=api.quality();$('#quality').onchange=e=>api.setQuality(e.target.value);$('#volume').oninput=e=>{volume=+e.target.value/100;chantAudio.volume=volume;api.setVolume(volume)};$('#view-reset').onclick=()=>{api.reset();dialog.close()};$('#toggle-incense').onclick=()=>{toggleIncense();dialog.close()};$('#ring-bell').onclick=()=>{audible(196,3);dialog.close();api.notify(t('钟声回荡'))}};
 function toggleIncense(){
  incenseOn=!incenseOn;incenseUntil=incenseOn?Date.now()+20*60*1000:0;
  try{localStorage.setItem('court-incense-until',String(incenseUntil))}catch{}
  syncIncense();api.notify(t(incenseOn?'香烟渐起':'香已收起'));if(incenseOn)audible(392,.6)
 }
 setInterval(()=>{if(incenseOn&&Date.now()>incenseUntil){incenseOn=false;syncIncense()}},15000);
 $('#incense').onclick=toggleIncense;
 $('#language-open').onclick=()=>{show('语言','<button class="glass map-choice" data-lang="zh-Hant">繁體中文</button><button class="glass map-choice" data-lang="en">English</button>');
  $('#dialog-content').querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
   close();endChant();setLanguage(b.dataset.lang);
   $('#sound').textContent=t($('#sound').getAttribute('aria-pressed')==='true'?'声音开':'声音关');
   syncIncense();yardButton.textContent=t(inYard?'殿堂':'庭院');dialog.close()
  })
 };
 // Shared with the scene animation.
 return {yard:updateYard,seated:on=>{if(standButton.hidden===on){standButton.hidden=!on;standButton.textContent=t('起身')}},update:updateBow,incenseActive:()=>incenseOn,claspActive:()=>clasp,woodActive:()=>mode==='woodfish'};
}
let incenseOn=false;
