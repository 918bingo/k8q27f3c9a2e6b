import {t,language,setLanguage,applyLanguage} from './i18n.js';
import {courtMap} from './court-map.js';
export function initRituals(api){
 applyLanguage();
 const scriptURL=document.currentScript?.src||location.href;
 const $=s=>document.querySelector(s), layer=$('#ritual-layer'),art=$('#ritual-art'),count=$('#ritual-count'),auto=$('#ritual-auto'),world=$('#world'),dialog=$('#utility');
 // Shared translucent surfaces, including native dialogs on mobile Safari.
 const style=document.createElement('style');style.textContent=`
 .glass,.actions,dialog,.bow-panel{background:linear-gradient(145deg,rgba(69,86,75,.73),rgba(29,45,38,.66));border:1px solid rgba(240,222,184,.38);-webkit-backdrop-filter:blur(18px) saturate(130%);backdrop-filter:blur(18px) saturate(130%);box-shadow:inset 0 1px 0 #ffffff25,0 5px 22px #101c1824}
 dialog::backdrop{background:#14231b66;-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
 .glass{background:linear-gradient(145deg,rgba(69,86,75,.48),rgba(29,45,38,.43))}
 .tools{background:rgba(30,46,38,.35);border:1px solid #e8d5aa55;border-radius:32px;padding:3px;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
 .tools .glass{background:transparent;border-color:transparent;box-shadow:none}
 .bow-panel{position:fixed;top:105px;right:max(16px,env(safe-area-inset-right));z-index:2;border-radius:18px;padding:12px 15px;width:min(270px,85vw);font-size:13px}
 #court-tags{position:fixed;inset:0;pointer-events:none;overflow:hidden}
 .court-name{position:absolute;transform:translate(-50%,-100%);padding:3px 9px;border-radius:20px;background:#f1e4c9e8;color:#493a29;font-size:11px;white-space:nowrap}
 .context-actions{position:fixed;bottom:105px;left:50%;transform:translateX(-50%);display:flex;gap:7px;z-index:2}
 .context-actions[hidden],.context-actions button[hidden]{display:none}
 .context-actions[data-bench]{bottom:calc(115px + env(safe-area-inset-bottom));border-radius:40px;padding:4px;white-space:nowrap;gap:6px;background:rgba(24,53,49,.68);border:1px solid #fff6d566;box-shadow:0 5px 18px #16221e25;-webkit-backdrop-filter:blur(15px);backdrop-filter:blur(15px)}
 .context-actions[data-bench] button{
  min-width:116px;min-height:44px;padding:10px 16px;font-size:14px;
  border:1px solid #fff6d533;border-radius:999px;background:#102e29a6;
  box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none
 }
 .context-actions[data-bench]:not([hidden]){display:grid;grid-auto-flow:column;grid-auto-columns:1fr}
 .context-actions[data-bench] button:active{background:#ffffff30}
 .bench-photo{display:block;width:100%;max-height:52dvh;object-fit:contain;border-radius:12px;-webkit-touch-callout:default;user-select:auto;-webkit-user-select:auto}
 .photo-download{display:inline-block;text-decoration:none;color:inherit}
 .bench-routes{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
 .bench-routes button{min-height:44px;padding:6px 4px;font-size:13px}
 @media(max-width:680px){body:has(.context-actions[data-bench]:not([hidden])) .court-guide{visibility:hidden}}
 @media(max-height:500px){.context-actions[data-bench]{left:auto;right:12px;transform:none;bottom:100px}}
 .court-map{position:relative;width:100%;height:190px;background:repeating-linear-gradient(0deg,#684c32 0 9px,#5a402b 10px 11px);border:1px solid #dec69888;border-radius:10px;margin:8px 0;overflow:hidden}
 .map-altar{position:absolute;top:2%;left:27%;width:46%;height:12%;text-align:center;background:#b39150;color:#302216;font-size:11px;border-radius:3px}
 .map-seat{position:absolute;width:19px;height:15px;border:1px solid #cba975;border-radius:4px;background:#39332a;transform:translate(-50%,-50%);padding:0}
 .map-you{position:absolute;width:9px;height:9px;border-radius:50%;background:#ffe4a5;box-shadow:0 0 6px #fff;transform:translate(-50%,-50%);pointer-events:none}
 .illustrated-map{position:relative;width:min(100%,340px);margin:8px auto;line-height:0;overflow:hidden;border:1px solid #dec69877;border-radius:12px}
 .illustrated-map svg{width:100%;display:block}.illustrated-map .map-seat{width:10px;height:8px;min-height:0;border:1px solid #d1b77c;padding:0}
 .map-pin{position:absolute;transform:translate(-50%,-50%);width:15px;height:15px;min-height:0;padding:0;border-radius:50%;background:#e8bc68;border:1px solid #553d25;z-index:1}.map-pin[data-destination="pond"] span{left:auto;right:15px;top:1px;transform:none}.map-pin[data-destination="bell"] span{left:15px;top:1px;transform:none}.map-pin[data-destination="hall"] span{top:auto;bottom:15px}.map-pin span{position:absolute;top:14px;left:50%;transform:translateX(-50%);font-size:9px;line-height:1.2;white-space:nowrap;color:#fff2d6;text-shadow:0 1px 3px #26180f;background:#27392cc9;border-radius:4px;padding:2px 3px}.map-you{z-index:2;pointer-events:none}
 .glass,.actions,dialog,.bow-panel{background-image:linear-gradient(145deg,rgba(255,255,255,.09),transparent 38%),linear-gradient(145deg,rgba(69,86,75,.73),rgba(29,45,38,.66))}
 .glass{transition:background-color .18s,border-color .18s,box-shadow .18s}.glass:hover{border-color:#f3d79a99}.glass:active{box-shadow:inset 0 1px 5px #17251a66}
 @media(prefers-reduced-motion:reduce){.glass{transition:none}}
 .audio-settings section{padding:5px 10px;border:1px solid #dec69855;border-radius:12px;margin:8px 0}.audio-settings label{margin:8px 0!important}.audio-settings input[type=range]{width:45%}.court-guide{position:fixed;left:16px;bottom:92px;font-size:12px;z-index:2}.court-guide.first-visit{box-shadow:0 0 0 3px #e5c68b77}
 #room-url{min-width:0;width:55%;color:inherit;background:#263b30;border:1px solid #dec69877;padding:6px;border-radius:6px}
 #dialog-content select{color:inherit;background:#263b30}
 .bow-panel[hidden]{display:none}.bow-panel .row{display:flex;gap:7px;align-items:center;justify-content:space-between;margin-top:8px}
 .bow-panel progress{width:100%;height:6px;accent-color:#e5bf79}.bow-panel button{padding:6px 12px}
 @media(max-width:650px){.bow-panel{top:105px}}
 `;document.head.appendChild(style);
 const panel=document.createElement('section');panel.className='bow-panel';panel.hidden=true;
 panel.innerHTML='<div class="bow-status" aria-live="polite"></div><progress max="1" value="0"></progress><div class="row"><button class="glass" data-repeat="3"></button><button class="glass" data-repeat="9"></button><button class="glass bow-stop"></button></div>';
 document.body.appendChild(panel);
 const standButton=document.createElement('button');standButton.className='glass seat-stand';standButton.id='seat-stand';standButton.hidden=true;
 
 standButton.textContent=t('起身');standButton.onclick=()=>{stopBow();api.stand();standButton.hidden=true};
 
 const context=document.createElement('div');context.className='context-actions';context.hidden=true;
 context.innerHTML='<button class="glass" id="offer-near"></button><button class="glass" id="support-near"></button><button class="glass" id="bell-near"></button>';
 context.appendChild(standButton);document.body.appendChild(context);
 function benchButton(id,action){
  const button=document.createElement('button');
  button.className='glass';button.id=id;button.onclick=action;context.appendChild(button);return button
 }
 const restButton=benchButton('bench-rest',api.sitOnBench);
 const photoButton=benchButton('bench-photo',savePhoto);
 const riseButton=benchButton('bench-rise',api.getUp);
 function savePhoto(){
  try{
   const url=api.photo();
   const link=document.createElement('a');
   link.href=url;link.download='Still-Court-'+Date.now()+'.png';
   if(matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0){
    show('保存照片','<img class="bench-photo"><p>長按照片可儲存到相簿</p>');
    const image=$('.bench-photo');image.src=url;image.alt=t('保存照片');
    link.className='glass photo-download';link.textContent=t('下載照片');
    $('#dialog-content').appendChild(link);
   }else{
    document.body.appendChild(link);link.click();link.remove();
   }
  }catch{api.notify('拍照失敗，請重試')}
 }
 let nearAltar=false,nearBell=false,seated=false,benchMode='';
 function renderContext(){
  let active=layer.hidden;
  context.hidden=!active||benchMode==='moving'||(!seated&&!nearAltar&&!nearBell&&!benchMode);
  context.toggleAttribute('data-bench',!!benchMode);
  restButton.hidden=benchMode!=='near';
  photoButton.hidden=riseButton.hidden=benchMode!=='seated';
  context.querySelector('#offer-near').hidden=!!benchMode||seated||!nearAltar;
  context.querySelector('#support-near').hidden=!!benchMode||seated||!nearAltar;
  context.querySelector('#bell-near').hidden=!!benchMode||seated||!nearBell;
  standButton.hidden=!seated;
 }

 let nicknameValue='清心客';try{nicknameValue=localStorage.getItem('court-nickname')||nicknameValue}catch{}
 function support(){
  show('支持清心庭','<p>感謝您支持清心庭的維護與創作。</p><p>目前預覽尚未設定收款方式。</p>');
 }
 context.querySelector('#offer-near').onclick=()=>api.offer();
 function ringBell(){
  if($('#sound').getAttribute('aria-pressed')!=='true')$('#sound').click();
  api.bell()
 }
 context.querySelector('#bell-near').onclick=ringBell;
 context.querySelector('#support-near').onclick=support;
 let previousContext="";
 function setContext(altar,bell,bench){
  let key=altar+':'+bell+':'+bench+':'+language();if(key===previousContext)return;previousContext=key;
  nearAltar=altar;nearBell=bell;benchMode=bench;
  restButton.textContent=t('坐下休息');
  photoButton.textContent=t('保存照片');
  riseButton.textContent=t('站起');
  context.querySelector('#offer-near').textContent=t('供香');
  context.querySelector('#support-near').textContent=t('功德箱');
  context.querySelector('#bell-near').textContent=t('敲響梵鐘');
  renderContext()
 }

 let bowTotal=0,bowDone=0,bowRunning=false;
 const bowStatus=panel.querySelector('.bow-status'),progress=panel.querySelector('progress');
 function bowLabels(){
  panel.querySelectorAll('[data-repeat]').forEach(b=>b.textContent=t('连续')+' '+b.dataset.repeat);
  panel.querySelector('.bow-stop').textContent=t('停止');
 }
 function startBow(n){
  if(!api.bow()){stopBow();return}
  bowTotal=n;bowDone=0;bowRunning=true;panel.hidden=false;bowLabels();progress.value=0;
  bowStatus.textContent=t('前往坐垫')
 }
 function stopBow(){bowRunning=false;api.stopBow();panel.hidden=true}
 panel.querySelectorAll('[data-repeat]').forEach(b=>b.onclick=()=>startBow(+b.dataset.repeat));
 panel.querySelector('.bow-stop').onclick=stopBow;
 function updateBow(elapsed){
  if(!bowRunning)return;
  if(elapsed<0){progress.value=0;return}
  progress.value=Math.min(1,Math.max(0,elapsed/3));
  bowStatus.textContent=t('礼拜')+' '+(bowDone+1)+' / '+bowTotal;
  if(elapsed<3.05)return;
  bowDone++;
  if(bowDone>=bowTotal){bowRunning=false;progress.value=1;bowStatus.textContent=t('礼拜完成')+' · '+bowTotal;setTimeout(()=>{if(!bowRunning)panel.hidden=true},1800);return}
  api.bow();bowStatus.textContent=t('礼拜')+' '+(bowDone+1)+' / '+bowTotal;
 }
 let levels={ambient:.35,chant:.65,effects:.7};
 try{let saved=JSON.parse(localStorage.getItem('court-audio-levels')||'null');if(saved)for(let key of Object.keys(levels))if(Number.isFinite(saved[key]))levels[key]=Math.max(0,Math.min(1,saved[key]))}catch{}
 function applyLevels(){
  api.setAudioLevels(levels);chantAudio.volume=levels.chant;
  try{localStorage.setItem('court-audio-levels',JSON.stringify(levels))}catch{}
 }
 let mode='',ticks=0,playing=false,interval=null,angle=0,drag=null,moved=0,chanting=false,clasp=false;
 const chantAudio=new Audio();chantAudio.loop=true;chantAudio.preload='none';applyLevels();
 let incenseUntil=0;
 try{incenseUntil=Number(localStorage.getItem('court-incense-until'))||0}catch{}
 let incenseOn=incenseUntil>Date.now();
 function syncIncense(){
  $('#incense').removeAttribute('aria-pressed');
  $('#incense span').textContent=t('供香')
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
 function close(){stopAuto();stopSpin();beadRemainder=0;mode='';ticks=0;angle=0;layer.hidden=true;renderContext();world.classList.remove('blurred');art.innerHTML='';document.querySelectorAll('#woodfish,#beads').forEach(b=>b.setAttribute('aria-pressed','false'))}
 function open(m){stopBow();if(mode===m){close();return}close();mode=m;layer.hidden=false;renderContext();world.classList.add('blurred');$('#'+m).setAttribute('aria-pressed','true');art.innerHTML=m==='woodfish'?wood():beadArt();auto.hidden=m==='beads';if(m==='beads')drawBeads();updateCount()}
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
 $('#bow').onclick=()=>{close();clasp=false;$('#clasp').setAttribute('aria-pressed','false');api.clasp(false);startBow(1)};
 $('#clasp').onclick=function(){close();stopBow();clasp=!clasp;this.setAttribute('aria-pressed',clasp);api.clasp(clasp);api.notify(t(clasp?'合掌静心':'合掌已收起'))};
 function endChant(){
  chanting=false;chantAudio.pause();chantAudio.currentTime=0;
  $('#chant').textContent=t('开始诵读');$('#chant').setAttribute('aria-pressed','false')
 }
 chantAudio.onerror=()=>{if(chanting){endChant();api.notify(t('浏览器无法播放语音诵读'))}};
 $('#chant').onclick=async()=>{
  if(chanting){endChant();return}
  if($('#sound').getAttribute('aria-pressed')!=='true')$('#sound').click();
  let track=language()==='en'?'en':'zh';
  chantAudio.src=typeof __COURT_AUDIO__!=='undefined'?__COURT_AUDIO__[track]:new URL('audio/chant-'+track+'.m4a',scriptURL).href;
  chantAudio.volume=levels.chant;chanting=true;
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
  const names={pond:'蓮池長凳',hall:'殿前長凳',bell:'鐘亭長凳'};
  return courtMap(api.getPosition(),{hall:t('清心堂 · 佛壇前'),bell:t('鐘亭 · 敲鐘'),pond:t('蓮花池 · 池邊'),gate:t('山门 · 门外'),seat:t('坐垫')})+
   `<p class="map-legend">● ${t('目前位置')} · ${t('选择地点前往')}</p>
   <div class="bench-routes">${api.benches.map(b=>`<button class="glass" data-walk-to="${b.id}">${t(names[b.id])}</button>`).join('')}</div>
   <button class="glass map-choice" id="view-temple">${t('寺廟正面')}</button>`
 }
 $('#map-open').onclick=()=>{
  stopBow();show('山庭地图',mapMarkup());
  for(const b of api.benches){
   $(`[data-walk-to="${b.id}"]`).onclick=()=>{dialog.close();close();api.walkToBench(b)};
  }
  $('#view-temple').onclick=()=>{dialog.close();close();api.viewTemple()};
  $('#dialog-content').querySelectorAll('[data-destination]').forEach(b=>b.onclick=()=>{
   let id=b.dataset.destination;dialog.close();close();
   if(id==='bell'){ringBell();return}
   let [x,z]={hall:[0,-6.7],pond:[-3.4,19],gate:[0,35]}[id];api.mapMove(x,z)
  });
  $('#dialog-content').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
   let [x,z]=b.dataset.place.split(',').map(Number);api.mapMove(x,z,b.dataset.sit==='true');dialog.close();close()
  })
 };
 const yardButton=document.createElement('button');yardButton.className='glass';yardButton.id='yard-open';
 yardButton.textContent=t('庭院');$('#map-open').parentElement.appendChild(yardButton);
 window.addEventListener('court-language-change',()=>{yardButton.textContent=t(inYard?'殿堂':'庭院');guide.textContent=t('操作指南')});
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
 function refreshVisitors(){
  let el=$('#visitor-count');if(el)el.textContent=api.rooms.status()==='online'?String(api.playerCount()):'1';
  let list=$('#visitor-list');if(list){list.replaceChildren();for(let name of api.rooms.status()==='online'?api.playerNames():[nicknameValue==='清心客'?t('清心客'):nicknameValue]){let li=document.createElement('li');li.textContent=name;list.appendChild(li)}}
 }
 window.addEventListener('court-players-change',refreshVisitors);
 $('#room-open').onclick=()=>{
  show('房間 1',`<p>${t('單房間模式')}</p>
   <label>${t('人物昵称')} <input id="nickname" maxlength="12"></label>
   <p>${t('目前人數')} · <b id="visitor-count">1</b></p><ul id="visitor-list" aria-label="${t('訪客')}"></ul>
   <p id="room-status" role="status"></p>
   ${api.rooms.endpoint()?'<button class="glass map-choice" id="room-connect">'+t('连接房间')+'</button><button class="glass map-choice" id="room-disconnect">'+t('断开连接')+'</button>':''}
   <button class="glass map-choice" id="return-start">${t('返回起点')}</button>`);
  $('#nickname').value=nicknameValue==='清心客'?t('清心客'):nicknameValue;$('#nickname').onchange=e=>{
   nicknameValue=e.target.value.trim().slice(0,12)||'清心客';if(nicknameValue===t('清心客'))nicknameValue='清心客';e.target.value=nicknameValue==='清心客'?t('清心客'):nicknameValue;
   try{localStorage.setItem('court-nickname',nicknameValue)}catch{}
  };
  $('#room-status').textContent=api.rooms.endpoint()?t(roomMessages[api.rooms.status()]||'尚未连接'):t('本機預覽');
  refreshVisitors();
  if($('#room-connect'))$('#room-connect').onclick=()=>api.connectRoom(api.rooms.endpoint(),'1');
  if($('#room-disconnect'))$('#room-disconnect').onclick=()=>api.rooms.disconnect();
 };
 dialog.addEventListener('click',e=>{if(e.target.id==='return-start'){api.mapMove(0,3.5);dialog.close();close()}});
 $('#settings-open').onclick=()=>{
  let channels=[['ambient','環境音'],['chant','誦讀'],['effects','效果音']];
  show('声音与场景',`<div class="audio-settings">${channels.map(([key,label])=>`
   <section><label>${t(label)} <input type="checkbox" data-channel="${key}" ${levels[key]>0?'checked':''}></label>
   <label>${t('音量')} <input type="range" min="0" max="100" data-level="${key}" value="${Math.round(levels[key]*100)}"><output data-value="${key}">${Math.round(levels[key]*100)}%</output></label></section>`).join('')}</div>
   <label>${t('画面质量')} <select id="quality"><option value="auto">${t('自动')}</option><option value="low">${t('省电')}</option><option value="high">${t('高清')}</option></select></label>
   <button class="glass map-choice" id="view-reset">${t('复位镜头')}</button><button class="glass map-choice" data-camera="follow">${t('跟随人物')}</button><button class="glass map-choice" data-camera="close">${t('人物近景')}</button>
   <button class="glass map-choice" id="help-open">${t('操作指南')}</button>`);
  let previous={...levels};
  for(let [key] of channels){
   let check=$('[data-channel="'+key+'"]'),slider=$('[data-level="'+key+'"]'),out=$('[data-value="'+key+'"]');
   function update(v){levels[key]=v;slider.value=Math.round(v*100);out.textContent=Math.round(v*100)+'%';check.checked=v>0;applyLevels()}
   check.onchange=()=>{if(!check.checked){previous[key]=levels[key];update(0)}else update(previous[key]||.5)};
   slider.oninput=()=>{if(+slider.value>0)previous[key]=+slider.value/100;update(+slider.value/100)};
  }
  $('#dialog-content').querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{api.cameraMode(b.dataset.camera);dialog.close()});
  $('#quality').value=api.quality();$('#quality').onchange=e=>api.setQuality(e.target.value);
  $('#view-reset').onclick=()=>{api.reset();dialog.close()};
  $('#help-open').onclick=()=>{dialog.close();help()};
 };
 function help(){
  show('操作指南',`<p>${t('點擊地面移動')}</p><p>${t('拖動畫面環視')}</p><p>${t('滾輪或雙指縮放')}</p><p>${t('點擊坐墊前往跪坐')}</p><p>${t('走近長凳可坐下休息並保存照片')}</p><p>${t('靠近佛壇可供香，靠近鐘亭可敲鐘')}</p>`);
 }
 let seenHelp=false;try{seenHelp=localStorage.getItem('court-help-seen')==='1'}catch{}
 const guide=document.createElement('button');guide.className='glass court-guide';guide.dataset.i18n='操作指南';guide.textContent=t('操作指南');guide.onclick=help;document.body.appendChild(guide);
 if(!seenHelp){guide.classList.add('first-visit');setTimeout(()=>guide.classList.remove('first-visit'),12000);try{localStorage.setItem('court-help-seen','1')}catch{}}

 function toggleIncense(){
  incenseOn=!incenseOn;incenseUntil=incenseOn?Date.now()+20*60*1000:0;
  try{localStorage.setItem('court-incense-until',String(incenseUntil))}catch{}
  syncIncense();api.notify(t(incenseOn?'香烟渐起':'香已收起'));if(incenseOn)audible(392,.6)
 }
 setInterval(()=>{if(incenseOn&&Date.now()>incenseUntil){incenseOn=false;syncIncense()}},15000);
 function lightIncense(){
  if(!incenseOn)toggleIncense();
  else {incenseUntil=Date.now()+20*60*1000;try{localStorage.setItem('court-incense-until',String(incenseUntil))}catch{}}
 }
 $('#incense').onclick=()=>api.offer();
 $('#language-open').onclick=()=>{show('语言','<button class="glass map-choice" data-lang="zh-Hant">繁體中文</button><button class="glass map-choice" data-lang="en">English</button>');
  $('#dialog-content').querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
   close();endChant();setLanguage(b.dataset.lang);
   $('#sound').textContent=t($('#sound').getAttribute('aria-pressed')==='true'?'声音开':'声音关');
   syncIncense();yardButton.textContent=t(inYard?'殿堂':'庭院');dialog.close()
  })
 };
 // Shared with the scene animation.
 return {lightIncense,context:setContext,nickname:()=>nicknameValue==='清心客'?t('清心客'):nicknameValue,yard:updateYard,seated:on=>{if(seated!==on){seated=on;standButton.textContent=t('起身');renderContext()}},update:updateBow,incenseActive:()=>incenseOn,claspActive:()=>clasp,woodActive:()=>mode==='woodfish'};
}
let incenseOn=false;
