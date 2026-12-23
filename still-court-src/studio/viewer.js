import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makePart} from './assembly.js';
import {landmark,locations} from './landmarks.js';
import {language} from '../i18n.js';

const entries=[
 ['entrance','正殿 · 菱格門','Front screen doors','front'],
 ['gallery','側廊 · 方格高窗','Side gallery','side'],
 ['terrace','石臺與踏步','Stone terrace','front'],
 ['tiled-roof','正殿 · 四坡瓦頂','Tiled roof','front'],
 ['worksite','竹影茶亭 · 營建中','Pavilion frame','site'],
 ['tea-house','竹影茶亭 · 落成','Tea pavilion','site'],
 ['stupa','庭前石塔','Stone pagoda','tower'],
 ['gate','山門','Mountain gate','gate'],
 ['bridge','拱橋','Footbridge','bridge'],
 ['bell','鐘亭','Bell tower','bell'],
 ['pond','蓮花池','Lotus pond','pond'],
 ['cafe','茶元气｜茶铺','CHA YUAN QI UP','cafe'],

];
export function showStudio(){
 const en=language()==='en',msg=(a,b)=>en?b:a;
 document.documentElement.lang=language();document.title=msg('清心庭 · 建築圖錄','Still Court · Architecture');
 document.body.innerHTML=`<style>
 body{background:radial-gradient(ellipse at 50% 43%,#fffbed,#eadfc9 74%,#d8c9af);color:#263c35}
 #page{background:radial-gradient(ellipse at 50% 43%,#fffbed,#eadfc9 74%,#d8c9af);position:fixed;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;padding:max(20px,env(safe-area-inset-top)) clamp(16px,4vw,52px) max(18px,env(safe-area-inset-bottom))}
 #page canvas{display:block;touch-action:none;cursor:grab}
 #page nav,#page section{display:flex;justify-content:space-between;align-items:center;gap:8px}
 #page nav{border-bottom:1px solid #58481c38;padding-bottom:14px}
 #page b{font:600 clamp(16px,2.5vw,26px) Georgia,serif;letter-spacing:.05em}
 #page button,#page a,#page select{display:block;color:inherit;font:500 15px system-ui;border-radius:24px;text-decoration:none;padding:11px 17px;border:1px solid #3f4a3940;background:none;cursor:pointer}
 #page a{background:#244d41;color:#fff6de;white-space:nowrap}
 #page select{font-size:16px;min-width:0;max-width:65%;padding:9px 26px 9px 12px;appearance:none;background:linear-gradient(45deg,transparent 50%,#35463c 50%) calc(100% - 15px) 52%/5px 5px no-repeat,linear-gradient(135deg,#35463c 50%,transparent 50%) calc(100% - 10px) 52%/5px 5px no-repeat}
 #page button{height:44px;min-width:44px;padding:0 10px;font-size:14px;white-space:nowrap}
 #page small{display:block;color:#775c39;letter-spacing:.12em;margin-top:5px}
 #page p{color:#705d43;font-size:13px;text-align:center;margin:8px 0 14px}
 #page section{max-width:500px;margin:auto}
 #stage{position:relative}#stage canvas{position:absolute;inset:0}
 </style>
 <main id="page">
 <nav><div><b>${document.title}</b><small></small></div><a id="in-court">${msg('庭中查看','In the garden')}</a></nav>
 <div id="stage"></div>
 <div><p>${msg('拖曳旋轉　·　雙指或滾輪縮放','Drag to rotate · Pinch or scroll to zoom')}</p>
 <section><button aria-label="${msg('上一件','Previous')}">${msg('上件','Prev')}</button>
 <select aria-label="${msg('建築模型','Model')}">${entries.map(e=>'<option value="'+e[0]+'">'+e[en?2:1]+'</option>').join('')}</select>
 <button aria-label="${msg('下一件','Next')}">${msg('下件','Next')}</button></section></div></main>`;
 const stage=document.querySelector('#stage'),menu=document.querySelector('#page select');
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));stage.append(renderer.domElement);
 scene.add(new T.HemisphereLight(0xfff9ef,0xe5cba2,2.06));
 const sun=new T.DirectionalLight(0xffefdb,1.95);sun.position.set(-4,6,4);scene.add(sun);
 const camera=new T.PerspectiveCamera(34,1,.02,250),orbit=new OrbitControls(camera,renderer.domElement);
 orbit.enablePan=false;
 function draw(){renderer.render(scene,camera)}
 window.addEventListener('tea-ready',draw);
 let subject,dim;
 function frame(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
  const shallow=dim.y<dim.z*.58;
  const extent=Math.max((dim.x+dim.z*.32)/camera.aspect,dim.y+dim.z*(shallow?.64:.25));
  const distance=extent*1.77+dim.z*.36;
  camera.position.set(menu.value==="cafe"?-1:.21,shallow?.73:.2,menu.value==="cafe"?.21:1).setLength(distance);
  orbit.minDistance=distance*.14;orbit.maxDistance=distance*2.5;orbit.update();draw()
 }
 function display(index){
  const [id,,,view]=entries[index];
  if(subject){scene.remove(subject);subject.traverse(o=>{if(o.isMesh){if(!o.material.vertexColors)o.geometry.dispose();o.material.dispose()}})}
  subject=Object.hasOwn(locations,id)?landmark(id):makePart(id);
  const box=new T.Box3().setFromObject(subject);
  dim=box.getSize(new T.Vector3());subject.position.sub(box.getCenter(new T.Vector3()));
  scene.add(subject);menu.value=id;
  document.querySelector('#page small').textContent=String(index+1).padStart(2,'0')+' / '+entries.length;
  document.querySelector('#in-court').href='?view='+view+'&hour=12&weather=clear&lang='+language()+(id==='tea-house'?'&pavilion=open':'');
  frame()
 }
 const cur=new URLSearchParams(location.search).get('part');
 menu.onchange=()=>display(menu.selectedIndex);
 document.querySelectorAll('#page button').forEach((b,i)=>b.onclick=()=>display((entries.length+menu.selectedIndex+(i?1:-1))%entries.length));
 display(Math.max(0,entries.findIndex(e=>e[0]===cur)));orbit.addEventListener('change',draw);new ResizeObserver(frame).observe(stage);
}
