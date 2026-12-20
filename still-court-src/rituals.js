import {t,language,setLanguage,applyLanguage} from './i18n.js';
export function initRituals(api){
 applyLanguage();
 const $=s=>document.querySelector(s), layer=$('#ritual-layer'),art=$('#ritual-art'),count=$('#ritual-count'),auto=$('#ritual-auto'),world=$('#world'),dialog=$('#utility');
 let mode='',ticks=0,playing=false,interval=null,angle=0,drag=null,moved=0,chanting=false,utter=null,chantId=0,clasp=false;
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
   items.push({depth,svg:`<g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pearl)" stroke="#895127" stroke-width=".6"/><path d="M${x-r*.6} ${y-r*.45} Q${x-r*.2} ${y} ${x-r*.4} ${y+r*.7}" fill="none" stroke="#9a552b" opacity=".3" stroke-width="1.2"/></g>`});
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
 function close(){stopAuto();mode='';ticks=0;angle=0;layer.hidden=true;world.classList.remove('blurred');art.innerHTML='';document.querySelectorAll('.action[aria-pressed]').forEach(b=>{if(b.id!=='clasp')b.setAttribute('aria-pressed','false')})}
 function open(m){if(mode===m){close();return}close();mode=m;layer.hidden=false;world.classList.add('blurred');$('#'+m).setAttribute('aria-pressed','true');art.innerHTML=m==='woodfish'?wood():beadArt();auto.hidden=m==='beads';if(m==='beads')drawBeads();updateCount()}
 $('#woodfish').onclick=()=>open('woodfish');$('#beads').onclick=()=>open('beads');$('#ritual-close').onclick=close;
 auto.onclick=()=>{if(playing){stopAuto();return}playing=true;auto.textContent=t('暂停');auto.setAttribute('aria-pressed','true');strike();interval=setInterval(()=>strike(),850)};
 art.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};moved=0;art.setPointerCapture(e.pointerId)});
 art.addEventListener('pointermove',e=>{if(!drag)return;let dy=e.clientY-drag.y,dx=e.clientX-drag.x;drag={x:e.clientX,y:e.clientY};moved+=Math.abs(dx)+Math.abs(dy);if(mode==='beads'&&Math.abs(dy)+Math.abs(dx)>0){angle+=(dy+dx)*.018;drawBeads();let n=Math.max(0,Math.floor(moved/22)-ticksDrag);if(n){ticks+=n;ticksDrag+=n;updateCount();api.tone(520,.12)}}});
 let ticksDrag=0;
 art.addEventListener('pointerup',()=>{if(drag&&moved<9)strike();drag=null;ticksDrag=0});
 art.addEventListener('pointercancel',()=>{drag=null;ticksDrag=0});
 art.addEventListener('wheel',e=>{if(mode!=='beads')return;e.preventDefault();strike(Math.max(1,Math.min(5,Math.round(Math.abs(e.deltaY)/35))))},{passive:false});
 art.tabIndex=0;art.setAttribute('role','button');art.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();strike()}});
 $('#bow').onclick=()=>{close();api.bow();api.notify(t('礼拜 · 缓缓行礼'))};
 $('#clasp').onclick=function(){close();clasp=!clasp;this.setAttribute('aria-pressed',clasp);api.clasp(clasp);api.notify(t(clasp?'合掌静心':'合掌已收起'))};
 function endChant(){chanting=false;chantId++;if('speechSynthesis'in window)speechSynthesis.cancel();$('#chant').textContent=t('开始诵读');$('#chant').setAttribute('aria-pressed','false')}
 function speak(id){if(!chanting||id!==chantId)return;utter=new SpeechSynthesisUtterance(language()==='en'?'Homage to Shakyamuni Buddha.':'南無本師釋迦牟尼佛。');utter.lang=language()==='en'?'en-US':'zh-TW';utter.rate=.75;utter.volume=volume;utter.onend=()=>{if(chanting&&id===chantId)setTimeout(()=>speak(id),500)};utter.onerror=()=>{if(chanting&&id===chantId){endChant();api.notify(t('浏览器无法播放语音诵读'))}};speechSynthesis.speak(utter)}
 let volume=.7;
 $('#chant').onclick=()=>{if(chanting){endChant();return}if(!('speechSynthesis'in window)){api.notify(t('此浏览器不支持语音诵读'));return}chanting=true;$('#chant').textContent=t('停止诵读');$('#chant').setAttribute('aria-pressed','true');speak(++chantId)};
 function show(title,html){
  $('#dialog-title').textContent=t(title);let content=$('#dialog-content');content.innerHTML=html;
  let walker=document.createTreeWalker(content,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(let n of nodes){let key=n.textContent.trim();if(key&&t(key)!==key)n.textContent=n.textContent.replace(key,t(key))}
  dialog.showModal()
 }
 $('#dialog-close').onclick=()=>dialog.close();
 $('#map-open').onclick=()=>{show('山庭地图',`<p>选择地点前往</p><button class="glass map-choice" data-place="0,3.5">石径 · 起点</button><button class="glass map-choice" data-place="0,-2">清心堂 · 阶前</button><button class="glass map-choice" data-place="-7,2">西侧松庭</button><button class="glass map-choice" data-place="7,2">东侧松庭</button>`);$('#dialog-content').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{let [x,z]=b.dataset.place.split(',').map(Number);api.mapMove(x,z);dialog.close();close()})};
 $('#room-open').onclick=()=>show('房间','<p>当前房间 · 清心庭 1</p><p>此预览为单人模式，暂未连接多人服务。</p><button class="glass" id="return-start">返回起点</button>');
 dialog.addEventListener('click',e=>{if(e.target.id==='return-start'){api.mapMove(0,3.5);dialog.close();close()}});
 $('#settings-open').onclick=()=>{show('声音与场景',`<label>音量 <input id="volume" type="range" min="0" max="100" value="${Math.round(volume*100)}"></label><button class="glass map-choice" id="view-reset">复位镜头</button><button class="glass map-choice" id="toggle-incense">焚香开关</button><button class="glass map-choice" id="ring-bell">鸣钟</button>`);$('#volume').oninput=e=>{volume=+e.target.value/100;api.setVolume(volume)};$('#view-reset').onclick=()=>{api.reset();dialog.close()};$('#toggle-incense').onclick=()=>{toggleIncense();dialog.close()};$('#ring-bell').onclick=()=>{audible(196,3);dialog.close();api.notify(t('钟声回荡'))}};
 function toggleIncense(){
  incenseOn=!incenseOn;$('#incense').setAttribute('aria-pressed',incenseOn);
  $('#incense span').textContent=t(incenseOn?'收香':'焚香');
  api.notify(t(incenseOn?'香烟渐起':'香已收起'));if(incenseOn)audible(392,.6)
 }
 $('#incense').onclick=toggleIncense;
 $('#language-open').onclick=()=>{show('语言','<button class="glass map-choice" data-lang="zh-Hant">繁體中文</button><button class="glass map-choice" data-lang="en">English</button>');
  $('#dialog-content').querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
   close();endChant();setLanguage(b.dataset.lang);
   $('#sound').textContent=t($('#sound').getAttribute('aria-pressed')==='true'?'声音开':'声音关');
   $('#incense span').textContent=t(incenseOn?'收香':'焚香');dialog.close()
  })
 };
 // Shared with the scene animation.
 return {incenseActive:()=>incenseOn,claspActive:()=>clasp,woodActive:()=>mode==='woodfish'};
}
let incenseOn=false;
