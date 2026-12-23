import {project,unproject} from './atlas-camera.js';
import yard from './studio/yard.js';
import future from './studio/open.js';
import {completed,slot,floorLevel} from './studio/assembly.js';
import {pond,tower,bridge,gate,bounds,inPond} from './grounds.js';
import {t} from './i18n.js';

const css=`
#utility.atlas{width:min(94vw,calc(100dvh - 100px),760px);max-height:96dvh;min-width:min(90vw,238px);padding:0;overflow:auto;border:1px solid #ffefd85e;border-radius:24px;background:#1d292796;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 12px 46px #140f0b47;color:#fffaf2}
#utility.atlas::backdrop{background:#19151035;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.atlas .dialog-head{height:58px;margin:0;padding:0 12px 0 20px;font-size:18px;letter-spacing:.06em;text-shadow:0 2px 5px #19170c}
.atlas #dialog-close{font-size:0;background:transparent;box-shadow:none;padding:0;border-radius:50%;width:40px;height:40px;line-height:1}
.atlas #dialog-close::before{content:'×';font-size:26px;font-weight:300}
.atlas-view{position:relative;aspect-ratio:1;overflow:hidden;cursor:crosshair;isolation:isolate}
.atlas-view img{display:block;width:100%;pointer-events:none}
.atlas-view:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 44px #3b220e5e;pointer-events:none}
.atlas-view i{position:absolute;width:11px;height:11px;transform:translate(-50%,-50%);border-radius:50%;background:#7ce5ff;border:1.5px solid #07364d;box-shadow:0 0 0 5px #9be9ff3b,0 1px 4px #0007;pointer-events:none;z-index:4}
#dialog-content .atlas-pin{position:absolute;transform:translate(-50%,-50%);width:8%;min-width:28px;aspect-ratio:1;margin:0;border:0;background:none;padding:0;z-index:2}
#atlas-guide{margin:0 10px 0 auto;font-size:14px;padding:8px 13px;border:1px solid #fff4;background:#131b193d;border-radius:24px}
#atlas-guide[aria-expanded=true]{background:#fff2cd2b;color:#ffebba}
.atlas #dialog-close:focus:not(:focus-visible){outline:0}
.atlas .dialog-head strong{font-family:Georgia,'Songti TC',serif}
.atlas-pin:hover:after,.atlas-pin:focus-visible:after{content:attr(aria-label);position:absolute;left:50%;bottom:80%;transform:translateX(-50%);background:#202a22d9;padding:6px 11px;color:white;font-size:12px;border-radius:18px;white-space:nowrap}
.atlas-tabs{position:absolute;bottom:0;left:0;right:0;background:#1d2927df;z-index:6;display:flex;justify-content:space-evenly;align-items:center;padding:3px 5px;gap:4px}
#dialog-content .atlas-tabs button{margin:0;flex:1;padding:8px 3px;background:none;border:none;font-size:13px;border-radius:25px;min-height:38px;color:#fff6e8}
#dialog-content .atlas-tabs [aria-pressed=true]{background:#fff2ce2e;box-shadow:inset 0 0 0 1px #ffebc459;color:#ffedbd}
.atlas-view .route-list{position:absolute;inset:auto 8px 52px;padding:9px;max-height:calc(100% - 58px);overflow:auto;background:#1d2927c9;backdrop-filter:blur(14px);border-radius:18px;z-index:5;display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#dialog-content .route-list button{margin:0;padding:5px;font-size:13px;min-height:42px}
.atlas-view .mats{grid-template-columns:repeat(5,1fr);inset:5% 9% 52px;align-content:safe center}
.atlas-view .mats strong{grid-column:1/-1;text-align:center;font-size:14px;color:#ffe3ac}
#dialog-content .mats button{border:1px solid #b18a54;background:#483427;border-radius:5px;min-height:min(9vw,5dvh);box-shadow:inset 0 0 0 3px #281d1780}
.atlas [hidden]{display:none!important}
`;
const style=document.createElement('style');style.textContent=css;document.head.append(style);
export function openAtlas(dialog,api,show,close){
 const places=[
 ['cafe','茶元气｜茶铺',13,43.6,3,10.46,43.56],
 ['hall','清心堂 · 佛壇前',0,0,9,0,-6.7],['pond','蓮花池 · 池邊',pond.x,pond.z,0,6.25,33],
 ['bell','鐘亭 · 敲鐘',8,19.5,4],['gate','山门 · 门外',gate.x,gate.z,4,0,48],
 ['side','寺廟側面',10.6,4,3,14.6,5],['bridge','東溪木橋',bridge.x,bridge.z,.62,bridge.x,bridge.z],
 ['site',completed?'竹影茶亭':'營建中',slot.x,slot.z,3,slot.x,21.8],
 ['tower','石塔',tower.x,tower.z,3,.6,32.5],['front','寺廟正面',0,14,0]
 ];
 const locate=(x,z,y)=>{const [u,v]=project(x,z,y);return 'left:'+u+'%;top:'+v+'%'};
 const btn=(b,cl)=>`<button class="${cl}" data-destination="${b[0]}" aria-label="${t(b[1])}" style="${cl==='atlas-pin'?locate(b[2],b[3],b[4]):''}">${cl==='atlas-pin'?'':t(b[1])}</button>`;
 const benches=api.benches.map((b,i)=>`<button class="glass" data-walk-to="${b.id}">${t(['蓮池長凳','殿前長凳','鐘亭長凳','茶鋪庭座','茶鋪南座'][i])}</button>`).join('');
 const mats=Array.from({length:25},(_,i)=>`<button data-seat="${i}" aria-label="${t('坐垫')} ${i+1}"></button>`).join('');
 dialog.querySelector('#atlas-guide')?.remove();
 dialog.classList.add('atlas');
 show('漫步清心庭',`<div class="atlas-view"><img alt="${t('山庭地图')}" src="${completed?future:yard}">${places.map(b=>btn(b,'atlas-pin')).join('')}<i></i>
 <div class="route-list" hidden>${places.map(b=>btn(b,'glass')).join('')}</div>
 <div class="route-list" hidden>${benches}</div><div class="route-list mats" hidden><strong>${t('面朝佛壇')}</strong>${mats}</div>
 <div class="atlas-tabs" hidden>${['全景','景點','長凳','坐垫'].map((x,i)=>`<button aria-pressed="${!i}">${t(x)}</button>`).join('')}</div></div>`);
 const view=dialog.querySelector('.atlas-view'),dot=view.querySelector('i');
 const guide=document.createElement('button');
 guide.id='atlas-guide';guide.textContent=t('導覽');guide.setAttribute('aria-expanded','false');
 dialog.querySelector('#dialog-close').before(guide);
 const track=()=>{let p=api.getPosition();dot.style.cssText=locate(p.x,p.z,floorLevel(p.x,p.z))};track();
 const timer=setInterval(track,150);
 dialog.addEventListener('close',()=>{clearInterval(timer);guide.remove();if(!dialog.querySelector('#atlas-guide'))dialog.classList.remove('atlas')},{once:true});
 const tabs=dialog.querySelectorAll('.atlas-tabs button');
 const select=i=>{
  view.querySelector('.atlas-tabs').hidden=!i;
  guide.setAttribute('aria-expanded',String(!!i));
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));view.querySelectorAll('.route-list').forEach((b,j)=>b.hidden=i!==j+1)};
 guide.onclick=()=>select(guide.getAttribute('aria-expanded')==='true'?0:1);
 tabs.forEach((b,i)=>b.onclick=()=>select(i));
 view.onclick=e=>{
  if(e.target.closest('.atlas-tabs'))return;
  const button=e.target.closest('button'),action=button?.dataset;
  if(!button&&view.querySelector('.route-list:not([hidden])')){select(0);return}
  const r=view.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
  const p=unproject(u,v);
  let id=action?.destination;
  if(!button){
   if(Math.abs(p.x)<11.9&&p.z<12.6&&p.z> -24)id='hall';
   else if(Math.abs(p.x-13)<3.8&&p.z>37.8&&p.z<47.2)id='cafe';
   else if(inPond(p.x,p.z))id='pond';
   else if(Math.hypot(p.x-8,p.z-19.5)<3.2)id='bell';
   else if(Math.hypot(p.x-slot.x,p.z-slot.z)<4)id='site';
   else if(Math.hypot(p.x-tower.x,p.z-tower.z)<2.3)id='tower';
   else if(Math.abs(p.x)<5.8&&Math.abs(p.z-gate.z+3.6)<2.3)id='gate';
   else if(Math.abs(p.x)>bounds.x||p.z>bounds.maxZ||p.z<bounds.minZ)return
  }
  guide.remove();clearInterval(timer);dialog.classList.remove('atlas');dialog.close();close();
  if(action?.walkTo)return api.walkToBench(api.benches.find(b=>b.id===action.walkTo));
  if(action?.seat!=null)return api.mapMove((action.seat%5-2)*3,Math.floor(action.seat/5)*3.1-5.7,true);
  if(id==='bell')return api.bell();
  if(id==='front')return api.viewTemple();
  if(id){let b=places.find(x=>x[0]===id);return api.mapMove(b[5],b[6],false,id)}
  api.mapMove(p.x,p.z)
 }
}
