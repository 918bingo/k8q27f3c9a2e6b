(function(){
"use strict";
/* ---------- catalog ----------
 cat: main | accessory | pendant
 shape: round | disc | barrel | guru | lotus
 mm: fixed length along the strand (null = main bead diameter)
 finish: glass | clear | milky | opaque | gloss | metal
*/
const BEADS = [
  // main beads
  {id:"g-metal",cat:"main",shape:"round",mm:null,finish:"glass",zh:"金·琉璃",en:"Metal Glass",o:["人造","Man-made"],color:"#E6E1D3",stock:60,bz:"白銀色琉璃，對應五行的金，傳統聯想是收斂與秋。",be:"Silver-white glass for Metal, traditionally linked with gathering in and autumn."},
  {id:"g-wood",cat:"main",shape:"round",mm:null,finish:"glass",zh:"木·琉璃",en:"Wood Glass",o:["人造","Man-made"],color:"#3F8A57",stock:60,bz:"青綠琉璃，對應木，聯想是生長與春天。",be:"Green glass for Wood, linked with growth and spring."},
  {id:"g-water",cat:"main",shape:"round",mm:null,finish:"glass",zh:"水·琉璃",en:"Water Glass",o:["人造","Man-made"],color:"#22406E",stock:60,bz:"深藍琉璃，對應水，聯想是沉靜與冬。",be:"Deep blue glass for Water, linked with stillness and winter."},
  {id:"g-fire",cat:"main",shape:"round",mm:null,finish:"glass",zh:"火·琉璃",en:"Fire Glass",o:["人造","Man-made"],color:"#C2352A",stock:60,bz:"朱紅琉璃，對應火，聯想是溫度與夏。",be:"Vermilion glass for Fire, linked with warmth and summer."},
  {id:"g-earth",cat:"main",shape:"round",mm:null,finish:"glass",zh:"土·琉璃",en:"Earth Glass",o:["人造","Man-made"],color:"#C6993F",stock:60,bz:"黃土色琉璃，對應土，聯想是承載與季節之交。",be:"Ochre glass for Earth, linked with holding steady and the turn of seasons."},
  {id:"q-clear",cat:"main",shape:"round",mm:null,finish:"clear",zh:"白水晶",en:"Clear Quartz",o:["天然","Natural"],color:"#E9EEF2",stock:40,bz:"透明的石英，最素的一顆，常用來讓整串留白。",be:"Clear quartz, the plainest stone, often used to give a strand some breathing room."},
  {id:"q-rose",cat:"main",shape:"round",mm:null,finish:"milky",zh:"粉晶",en:"Rose Quartz",o:["天然","Natural"],color:"#F0BCC6",stock:30,bz:"淡粉色石英，顏色溫柔，常被選來送給在意的人。",be:"Pale pink quartz with a gentle colour, often chosen as a gift for someone dear."},
  {id:"q-amethyst",cat:"main",shape:"round",mm:null,finish:"clear",zh:"紫水晶",en:"Amethyst",o:["天然","Natural"],color:"#8259A8",stock:24,bz:"紫色石英，天然色深淺不一，每顆略有不同。",be:"Purple quartz. Natural colour varies, so each bead is a little different."},
  {id:"q-citrine",cat:"main",shape:"round",mm:null,finish:"clear",zh:"黃水晶",en:"Citrine",o:["優化","Treated"],color:"#E3AE3B",stock:16,bz:"黃色石英。市面多為加熱處理，我們如實標為優化。",be:"Yellow quartz. Most on the market is heat-treated, and we label it as treated."},
  {id:"obsidian",cat:"main",shape:"round",mm:null,finish:"gloss",zh:"黑曜石",en:"Obsidian",o:["天然","Natural"],color:"#1B1B20",stock:30,bz:"天然形成的火山玻璃，黑而有光，讓一串的顏色更穩。",be:"Volcanic glass formed in nature, deep black with a sheen that steadies a strand's colours."},
  {id:"lapis",cat:"main",shape:"round",mm:null,finish:"opaque",fleck:"#D9B45A",zh:"青金石",en:"Lapis Lazuli",o:["依批次標注","Per batch"],color:"#23428A",stock:12,bz:"深藍帶金點的礦石。部分會經染色，我們逐批標注。",be:"Deep blue stone with golden flecks. Some is dyed, so we label every batch."},
  {id:"moonstone",cat:"main",shape:"round",mm:null,finish:"milky",sheen:"#BFD3F2",zh:"月光石",en:"Moonstone",o:["天然","Natural"],color:"#DCDFE6",stock:8,bz:"長石的一種，轉動時有一層柔光。",be:"A feldspar with a soft glow that moves as it turns."},
  {id:"tigers-eye",cat:"main",shape:"round",mm:null,finish:"gloss",fleck:"#E8C36A",zh:"虎眼石",en:"Tiger’s eye",o:["天然","Natural"],color:"#8A5A22",stock:80,bz:"帶有一層定向絲光的石英，轉動時可見光帶移動。",be:"A quartz with a directed silk sheen. A band of light moves as it turns."},
  {id:"aventurine",cat:"main",shape:"round",mm:null,finish:"opaque",fleck:"#C6E6A8",zh:"東陵玉",en:"Aventurine",o:["天然","Natural"],color:"#3F7A4A",stock:80,bz:"綠中帶細閃的石英，色澤沉靜，常被選作一串的主色。",be:"A quiet green quartz with a fine glitter, often chosen as the main colour of a strand."},
  {id:"agate-red",cat:"main",shape:"round",mm:null,finish:"opaque",zh:"紅瑪瑙",en:"Red agate",o:["天然","Natural"],color:"#8B2C24",stock:80,bz:"色澤沉穩的紅色玉髓，可作主珠，也可只放幾顆作為節奏。",be:"A steady red chalcedony, used as a main bead or as a few accents in the rhythm of a strand."},

  // accessories
  {id:"sp-silver",cat:"accessory",shape:"round",mm:4,finish:"metal",zh:"銀色小隔珠",en:"Silver Spacer",o:["材質待定","Material TBD"],color:"#C9CCD1",stock:80,bz:"4mm 小圓隔珠，讓主珠之間有一點呼吸。",be:"A 4 mm round spacer that gives the main beads a little room."},
  {id:"sp-gold",cat:"accessory",shape:"round",mm:4,finish:"metal",zh:"金色小隔珠",en:"Gold Spacer",o:["材質待定","Material TBD"],color:"#D8B160",stock:80,bz:"4mm 金色小圓隔珠，適合暖色的一串。",be:"A 4 mm gold-tone spacer that suits warmer strands."},
  {id:"disc-gold",cat:"accessory",shape:"disc",mm:2,finish:"metal",zh:"金色隔片",en:"Gold Disc Spacer",o:["材質待定","Material TBD"],color:"#D4AC57",stock:60,bz:"2mm 薄隔片，夾在兩顆主珠之間，線條更俐落。",be:"A 2 mm flat disc between two beads for a crisper line."},
  {id:"disc-silver",cat:"accessory",shape:"disc",mm:2,finish:"metal",zh:"銀色隔片",en:"Silver Disc Spacer",o:["材質待定","Material TBD"],color:"#C4C8CE",stock:60,bz:"2mm 銀色薄隔片。",be:"A 2 mm silver-tone flat disc."},
  {id:"barrel-gold",cat:"accessory",shape:"barrel",mm:6,finish:"metal",zh:"雕花桶珠",en:"Engraved Barrel Bead",o:["材質待定","Material TBD"],color:"#CFA552",stock:20,bz:"6mm 雕花桶珠，放在一串的正面當視覺重心。",be:"A 6 mm engraved barrel bead, a focal point for the front of the strand."},
  {id:"lotus",cat:"accessory",shape:"lotus",mm:3,finish:"metal",zh:"蓮花珠托",en:"Lotus Bead Cap",o:["材質待定","Material TBD"],color:"#D2AE62",stock:20,bz:"3mm 蓮花形珠托，常成對夾住一顆主珠。",be:"A 3 mm lotus-shaped cap, often used in pairs around a feature bead."},
  {id:"guru",cat:"accessory",shape:"guru",mm:12,finish:"opaque",zh:"三通頭珠",en:"Guru Bead",o:["材質待定","Material TBD"],color:"#6B4A33",max:1,stock:20,bz:"12mm 三通頭珠，一串的起點與收尾，一串只用一顆。",be:"A 12 mm three-hole guru bead that marks the start and close of a strand. One per strand."},
  // pendants (one per strand)
  {id:"p-disc",cat:"pendant",shape:"pdisc",mm:6,finish:"metal",zh:"素牌吊墜",en:"Plain Disc Charm",o:["材質待定","Material TBD"],color:"#D1C9B5",stock:20,engravable:true,bz:"一枚素面小圓牌，可刻幾個字。",be:"A small plain disc that can carry a few engraved letters."},
  {id:"p-tassel",cat:"pendant",shape:"tassel",mm:6,finish:"opaque",zh:"絲穗流蘇",en:"Silk Tassel",o:["材質待定","Material TBD"],color:"#8E2F2A",stock:20,bz:"短絲穗流蘇，掛在三通頭珠下最好看。",be:"A short silk tassel. It sits best below a guru bead."},
  {id:"p-gourd",cat:"pendant",shape:"gourd",mm:6,finish:"metal",zh:"小葫蘆吊墜",en:"Tiny Gourd Charm",o:["材質待定","Material TBD"],color:"#D3AC5A",stock:20,bz:"小葫蘆造型吊墜，傳統裡是常見的吉祥紋樣。",be:"A tiny gourd charm, a common motif in traditional design."},
  {id:"p-leaf",cat:"pendant",shape:"leaf",mm:6,finish:"metal",zh:"銀葉吊墜",en:"Silver Leaf Charm",o:["材質待定","Material TBD"],color:"#C7CBD0",stock:20,bz:"一片小小的銀葉，清爽不搶主珠。",be:"A small silver leaf that stays quiet beside the main beads."},
];
const BY = Object.fromEntries(BEADS.map(b=>[b.id,b]));
const SIZES = {S:14,M:15.5,L:17};
const EASE = 1.5;
const CYCLE = ["g-wood","g-fire","g-earth","g-metal","g-water"];

const cfg = window.dttShop || {};
let lang = cfg.lang === "en" ? "en" : "zh";
let start="blank", sizeKey="M", customWrist=16, mainD=8, knot="elastic";
let loops=1, rotation=0, selected=-1, lastAdded=-1, searchQ="";
let items=[], pendant=null, history=[], tab="main";
let hint=null, note="", gift=false, engrave=false, engraveText="";

const t=(zh,en)=>lang==="zh"?zh:en;
const mmOf=(id,d)=>BY[id].mm==null?d:BY[id].mm;
const usedOf=(arr,d,p)=>arr.reduce((a,id)=>a+mmOf(id,d),0)+(p?BY[p].mm:0);
const wristVal=()=>{if(sizeKey!=="custom") return SIZES[sizeKey]; const n=Number(customWrist); return (n>=10&&n<=60)?n:16;};
const capVal=()=>Math.round((wristVal()+EASE)*10);

/* ---------- colour helpers ---------- */
function hex2rgb(h){h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16));}
function rgb2hex(r){return '#'+r.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');}
function mix(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(A.map((v,i)=>v+(B[i]-v)*t));}
const L=(c,t)=>mix(c,'#ffffff',t), D=(c,t)=>mix(c,'#000000',t);

/* ---------- shared SVG defs: one gradient set per bead ---------- */
function buildDefs(){
  let s=`
  <filter id="drop" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="1.6"/>
    <feOffset dx="1.2" dy="2.2" result="o"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.55"/></feComponentTransfer>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <radialGradient id="spec" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#fff" stop-opacity=".95"/>
    <stop offset=".6" stop-color="#fff" stop-opacity=".25"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="caustic" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="cord" x1="0" x2="1"><stop offset="0" stop-color="#8a7344"/><stop offset="1" stop-color="#c6a15b"/></linearGradient>`;
  BEADS.forEach(b=>{
    const c=b.color;
    let stops;
    switch(b.finish){
      case "glass": stops=[[0,L(c,.55)],[.35,L(c,.12)],[.75,c],[1,D(c,.45)]]; break;
      case "clear": stops=[[0,L(c,.75)],[.4,L(c,.3)],[.8,c],[1,D(c,.35)]]; break;
      case "milky": stops=[[0,L(c,.6)],[.5,L(c,.15)],[.85,c],[1,D(c,.25)]]; break;
      case "gloss": stops=[[0,L(c,.35)],[.3,mix(c,'#3a3a44',.4)],[.75,c],[1,'#050507']]; break;
      case "metal": stops=[[0,L(c,.7)],[.3,L(c,.25)],[.6,D(c,.15)],[.85,L(c,.1)],[1,D(c,.5)]]; break;
      default: stops=[[0,L(c,.3)],[.55,c],[1,D(c,.45)]];
    }
    s+=`<radialGradient id="gr-${b.id}" cx="36%" cy="32%" r="72%" fx="32%" fy="28%">`+stops.map(([o,col])=>`<stop offset="${o}" stop-color="${col}"/>`).join('')+`</radialGradient>`;
    // rim/edge darkening for depth
    s+=`<radialGradient id="rim-${b.id}" cx="50%" cy="50%" r="50%"><stop offset=".72" stop-color="${D(c,.6)}" stop-opacity="0"/><stop offset="1" stop-color="${D(c,.6)}" stop-opacity="${b.finish==='clear'?.35:.5}"/></radialGradient>`;
    // metal linear sheen for discs/barrels
    s+=`<linearGradient id="lin-${b.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${D(c,.35)}"/><stop offset=".3" stop-color="${L(c,.6)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${D(c,.45)}"/></linearGradient>`;
  });
  document.getElementById('defs').innerHTML=s;
}

/* deterministic pseudo-random for flecks / inclusions */
function rng(seed){let x=seed*9301+49297;return()=>{x=(x*9301+49297)%233280;return x/233280;};}

/* draw one bead centred at 0,0, radius r, rotation handled by caller */
function beadShape(b,r,seed){
  const g=`url(#gr-${b.id})`, rim=`url(#rim-${b.id})`, lin=`url(#lin-${b.id})`;
  let s="";
  if(b.shape==="round"||b.shape==="guru"){
    s+=`<circle r="${r}" fill="${g}"/>`;
    if(b.fleck){const R=rng(seed);for(let i=0;i<7;i++){const a=R()*6.28,d=R()*r*.8;s+=`<circle cx="${(Math.cos(a)*d).toFixed(2)}" cy="${(Math.sin(a)*d).toFixed(2)}" r="${(r*(.04+R()*.05)).toFixed(2)}" fill="${b.fleck}" opacity=".85"/>`;}}
    if(b.finish==="clear"){const R=rng(seed+3);for(let i=0;i<3;i++){const a=R()*6.28,d=R()*r*.6;s+=`<ellipse cx="${(Math.cos(a)*d).toFixed(2)}" cy="${(Math.sin(a)*d).toFixed(2)}" rx="${(r*.18).toFixed(2)}" ry="${(r*.05).toFixed(2)}" transform="rotate(${Math.round(R()*180)} ${(Math.cos(a)*d).toFixed(2)} ${(Math.sin(a)*d).toFixed(2)})" fill="#fff" opacity=".35"/>`;}
      s+=`<ellipse cx="${r*.18}" cy="${r*.45}" rx="${r*.45}" ry="${r*.22}" fill="url(#caustic)"/>`;}
    if(b.finish==="glass"){s+=`<ellipse cx="${r*.15}" cy="${r*.48}" rx="${r*.5}" ry="${r*.22}" fill="url(#caustic)" opacity=".8"/>`;
      // a little inner swirl typical of handmade glass
      s+=`<path d="M ${-r*.5} ${r*.1} Q 0 ${-r*.35} ${r*.55} ${r*.05}" stroke="${L(b.color,.5)}" stroke-width="${r*.08}" fill="none" opacity=".35"/>`;}
    if(b.sheen){s+=`<ellipse cx="${-r*.1}" cy="${-r*.05}" rx="${r*.7}" ry="${r*.45}" fill="${b.sheen}" opacity=".45"/>`;}
    s+=`<circle r="${r}" fill="${rim}"/>`;
    if(b.shape==="guru"){s+=`<circle r="${r*.22}" cx="0" cy="${-r*.05}" fill="${D(b.color,.6)}" opacity=".7"/>`;}
    // specular highlight + secondary
    s+=`<ellipse cx="${-r*.34}" cy="${-r*.38}" rx="${r*.3}" ry="${r*.2}" transform="rotate(-35 ${-r*.34} ${-r*.38})" fill="url(#spec)"/>`;
    s+=`<circle cx="${r*.38}" cy="${r*.42}" r="${r*.07}" fill="#fff" opacity="${b.finish==='gloss'?.5:.3}"/>`;
  } else if(b.shape==="disc"){
    // thin disc seen edge-on along the strand (strand runs left-right in local coords)
    s+=`<rect x="${-r*.5}" y="${-r*2.3}" width="${r}" height="${r*4.6}" rx="${r*.5}" fill="${lin}" transform="rotate(90) rotate(-90)"/>`;
  } else if(b.shape==="barrel"){
    s+=`<rect x="${-r}" y="${-r*1.05}" width="${r*2}" height="${r*2.1}" rx="${r*.55}" fill="${lin}"/>`;
    for(let i=-1;i<=1;i++) s+=`<line x1="${i*r*.55}" y1="${-r*.95}" x2="${i*r*.55}" y2="${r*.95}" stroke="${D(b.color,.4)}" stroke-width="${r*.12}" opacity=".7"/>`;
    s+=`<rect x="${-r*.8}" y="${-r*.85}" width="${r*1.6}" height="${r*.35}" rx="${r*.17}" fill="#fff" opacity=".35"/>`;
  } else if(b.shape==="lotus"){
    for(let i=-2;i<=2;i++) s+=`<ellipse cx="${0}" cy="${i*r*.55}" rx="${r*.9}" ry="${r*.5}" fill="${lin}" stroke="${D(b.color,.35)}" stroke-width=".4"/>`;
  }
  return s;
}

/* pendant drawn hanging from (0,0) downward */
function pendantShape(b,len,text){
  const g=`url(#gr-${b.id})`, lin=`url(#lin-${b.id})`, c=b.color;
  let s=`<line x1="0" y1="0" x2="0" y2="${len}" stroke="${D(c,.3)}" stroke-width="1.6"/><circle cy="2" r="3" fill="none" stroke="${D(c,.2)}" stroke-width="1.4"/>`;
  if(b.shape==="pdisc"){
    s+=`<circle cy="${len+14}" r="15" fill="${g}" stroke="${D(c,.35)}" stroke-width=".8"/><circle cy="${len+14}" r="15" fill="url(#rim-${b.id})"/>`;
    s+=`<ellipse cx="-6" cy="${len+6}" rx="5" ry="3" fill="url(#spec)"/>`;
    if(text) s+=`<text y="${len+18}" text-anchor="middle" font-size="11" font-family="Noto Serif CJK TC,serif" fill="${D(c,.65)}">${esc(text.slice(0,3))}</text>`;
  } else if(b.shape==="tassel"){
    s+=`<circle cy="${len+3}" r="5" fill="${L(c,.1)}"/><rect x="-6" y="${len+6}" width="12" height="5" rx="2" fill="#C9A24E"/>`;
    for(let i=-6;i<=6;i++) s+=`<path d="M ${i*.7} ${len+11} Q ${i*1.3} ${len+28} ${i*1.6} ${len+46}" stroke="${i%2?c:L(c,.18)}" stroke-width="1.3" fill="none"/>`;
  } else if(b.shape==="gourd"){
    s+=`<circle cy="${len+8}" r="7" fill="${g}"/><circle cy="${len+22}" r="11" fill="${g}"/><circle cy="${len+22}" r="11" fill="url(#rim-${b.id})"/>`;
    s+=`<rect x="-4" y="${len+13.5}" width="8" height="2.5" rx="1" fill="${D(c,.3)}"/><ellipse cx="-4" cy="${len+17}" rx="3.5" ry="2.2" fill="url(#spec)"/>`;
  } else if(b.shape==="leaf"){
    s+=`<path d="M0 ${len} C 12 ${len+10}, 11 ${len+28}, 0 ${len+38} C -11 ${len+28}, -12 ${len+10}, 0 ${len} Z" fill="${lin}" stroke="${D(c,.35)}" stroke-width=".6"/><line x1="0" y1="${len+3}" x2="0" y2="${len+35}" stroke="${D(c,.3)}" stroke-width=".8"/>`;
  }
  return s;
}
function esc(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));}

/* ---------- state ops ---------- */
function commit(nextItems,nextPendant,msg){history.push({items:[...items],pendant});const grew=nextItems.length>items.length;items=nextItems;pendant=nextPendant;hint=msg;if(grew) lastAdded=items.length-1; else lastAdded=-1;selected=-1;render();}
function fitTo(arr,cap,d,p){const o=[...arr];while(o.length&&usedOf(o,d,p)>cap)o.pop();return o;}
function fillPattern(pat,cap,d,p){const o=[],c={};let i=0,m=0;while(i<300&&m<pat.length){const id=pat[i%pat.length];i++;const n=c[id]||0;if(n>=BY[id].stock){m++;continue;}if(usedOf(o,d,p)+mmOf(id,d)>cap)break;o.push(id);c[id]=n+1;m=0;}return o;}

function addBead(id){
  const b=BY[id], cap=capVal(), used=usedOf(items,mainD,pendant);
  const counts={}; items.forEach(x=>counts[x]=(counts[x]||0)+1);
  if(b.cat==="pendant"){
    if(pendant===id){hint={zh:"已經掛著這個吊墜了。要換就點另一款，要拿掉就在預覽圖上把它劃掉。",en:"That charm is already on. Pick another to swap, or swipe it off the preview."};render();return;}
    const swapUsed=used-(pendant?BY[pendant].mm:0)+b.mm;
    if(swapUsed>cap){hint={zh:"這一串已經滿了。在預覽圖上劃掉一顆珠子，就能掛上吊墜。",en:"This strand is full. Swipe a bead off the preview to make room for the charm."};render();return;}
    commit(items,id,{zh:(pendant?"已換成"+b.zh+"。":"")+b.bz,en:(pendant?"Swapped to "+b.en+". ":"")+b.be});return;
  }
  const n=counts[id]||0;
  if(b.max&&n>=b.max){hint={zh:b.zh+"一串只用 "+b.max+" 顆。",en:"Only "+b.max+" "+b.en+" per strand."};render();return;}
  if(n>=b.stock){hint={zh:b.zh+"這一串已放到上限。",en:"This strand already has as many "+b.en+" as it can hold."};render();return;}
  if(used+mmOf(id,mainD)>cap && loops===1){hint={zh:"這一圈已超過腕圍估算。仍會放上，可改為雙圈，或取下一顆。",en:"This loop is already longer than the wrist estimate. The bead will still be added. You may switch to a double loop, or take one off."};}
  let next=[...items];
  if(b.shape==="guru") next=[id,...next]; else next.push(id);
  commit(next,pendant,{zh:"＋1 "+b.zh+"（共 "+(n+1)+" 顆）。"+b.bz,en:"+1 "+b.en+" ("+(n+1)+" total). "+b.be});
}
function removeAt(i){const b=BY[items[i]];commit(items.filter((_,j)=>j!==i),pendant,{zh:"已劃掉一顆"+b.zh+"。",en:"Swiped off one "+b.en+"."});}
function removePendant(){const b=BY[pendant];commit(items,null,{zh:"已劃掉"+b.zh+"。",en:"Swiped off the "+b.en+"."});}
function undo(){if(!history.length)return;const l=history.pop();items=l.items;pendant=l.pendant;hint={zh:"已撤銷上一步。",en:"Undid the last step."};render();}
function clearAll(){commit([],null,{zh:"已清空，可以重新開始。",en:"Cleared. Start again whenever you like."});}
function randomFive(){const s=Math.floor(Math.random()*5);const p=CYCLE.slice(s).concat(CYCLE.slice(0,s));commit(fillPattern(p,capVal(),mainD,pendant),pendant,{zh:"已按五行相生的順序（木、火、土、金、水）隨機起頭排好一串，可以再換。",en:"A strand in the Five-Phase generating order from a random start. Change anything you like."});}
const SAVE_KEY="dtt-strand-v1";
function saveStrand(){
  try{
    localStorage.setItem(SAVE_KEY, JSON.stringify({items,pendant,start,sizeKey,customWrist,mainD,knot,note,gift,engrave,engraveText,loops,rotation,t:Date.now()}));
  }catch(e){}
  hint={zh:"這一串已保存在這部裝置上。價目待公布，本次預覽沒有結帳。",en:"This strand has been saved on this device. The price is to be announced, and there is no checkout in this preview."};
  render();
}
function loadStrand(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(!raw) return false;
    const s=JSON.parse(raw);
    if(!s||!Array.isArray(s.items)) return false;
    items=s.items.filter(id=>BY[id]);
    pendant=s.pendant&&BY[s.pendant]?s.pendant:null;
    start=s.start||"blank";
    sizeKey=s.sizeKey||"M";
    customWrist=s.customWrist||16;
    if(customWrist<10) customWrist=10;
    if(customWrist>60) customWrist=60;
    mainD=s.mainD||8;
    loops=s.loops===2?2:1;
    rotation=typeof s.rotation==="number"?s.rotation:0;
    knot=s.knot||"elastic";
    note=s.note||"";
    gift=!!s.gift;
    engrave=!!s.engrave;
    engraveText=s.engraveText||"";
    return true;
  }catch(e){return false;}
}
function applyStart(v){
  start=v; const cap=capVal();
  if(v==="blank") commit([],null,{zh:"從空白開始。點右側的珠子放進圓環，點幾次就加幾顆。",en:"Starting blank. Each tap on a bead adds one more to the ring."});
  else if(v==="five") commit(fillPattern(CYCLE,cap,mainD,null),null,{zh:"五行主題：五色琉璃依相生順序排列。",en:"Five-Phase theme: five glass colours in the generating order."});
  else if(v==="dawn") commit(fillPattern(["q-clear","disc-silver","moonstone","disc-silver"],cap,mainD,"p-leaf"),"p-leaf",{zh:"現成款「晨白」：白水晶、月光石、銀隔片，掛一片銀葉。",en:"Ready-made Dawn: clear quartz, moonstone, silver discs and a silver leaf."});
  else { const base=fillPattern(["lapis","sp-gold","obsidian","sp-gold"],cap-12-6,mainD,null); commit(["guru",...base],"p-tassel",{zh:"現成款「深夜」：三通頭珠起頭，青金石、黑曜石與金隔珠，掛一束絲穗流蘇。",en:"Ready-made Midnight: a guru bead, lapis, obsidian, gold spacers and a silk tassel."}); }
}
function onSize(){
  sizeKey=document.getElementById("sizeKey").value;
  customWrist=parseFloat(document.getElementById("customWrist").value)||16;
  document.getElementById("customWrap").hidden=sizeKey!=="custom";
  refit();
}
function onDia(){mainD=parseInt(document.getElementById("mainD").value,10);refit();}
function refit(){hint={zh:"腕圍或珠徑已改，圓環與內圍估算會一併更新。珠子仍留在這一串上，可自行取下。",en:"The wrist or bead size has changed, so the ring and the inner-circumference estimate have been updated. Beads already placed stay until you remove them."};render();}
function setLang(v){lang=v;document.getElementById("btn-zh").classList.toggle("on",v==="zh");document.getElementById("btn-en").classList.toggle("on",v==="en");render();}
function setTab(v){tab=v;render();}

/* ---------- ring ---------- */
function drawRing(){
  const cap=capVal(), d=mainD, used=usedOf(items,d,pendant);
  const cx=200, cy=200;
  const avg=items.length?items.reduce((s,id)=>s+mmOf(id,d),0)/items.length:d;
  const total=used||avg;
  const circ=Math.max(total, wristVal()*10 + Math.PI*avg);
  const loopN=loops===2?2:1;
  let cursor=0;
  const placed=items.map((id,index)=>{
    const mm=mmOf(id,d);
    const f=(total-cursor-mm/2)/circ;
    cursor+=mm;
    const ring=Math.min(loopN-1, Math.max(0, Math.floor(f*loopN+1e-9)));
    const R=loopN===1?150:150-ring*22;
    const ang=Math.PI/2 - f*loopN*Math.PI*2 + rotation;
    const pxPerMm=(2*Math.PI*R*loopN)/circ;
    return {id,index,mm,th:ang,x:cx+R*Math.cos(ang),y:cy+R*Math.sin(ang),r:Math.max(5,(mm/2)*pxPerMm*0.92),R};
  });
  const baseR=loopN===1?150:150;
  let svg=`<svg viewBox="0 0 400 400" role="img" aria-label="${t('手串預覽','Bracelet preview')}">`;
  svg+=`<ellipse cx="${cx+4}" cy="${cy+8}" rx="${baseR+8}" ry="${baseR+6}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="8" filter="url(#drop)"/>`;
  for(let i=0;i<loopN;i++){
    const rr=loopN===1?baseR:baseR-i*22;
    svg+=`<circle class="stage-guide" cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="url(#cord)" stroke-width="1.2" ${items.length?'':'stroke-dasharray="4 6"' }/>`;
  }
  if(knot==="sliding") svg+=`<rect x="${cx-6}" y="${cy-baseR-10}" width="12" height="20" rx="4" fill="#8a7344"/>`;
  else svg+=`<circle cx="${cx}" cy="${cy-baseR}" r="3" fill="#c6a15b"/>`;
  if(pendant){
    const b=BY[pendant];
    const px=cx, py=cy+baseR;
    svg+=`<g class="bead-g pend${selected===-2?' is-selected':''}" data-kind="pendant" transform="translate(${px} ${py})" filter="url(#drop)" style="cursor:pointer">${pendantShape(b,16,engrave&&b.engravable?engraveText:"")}<rect x="-20" y="-6" width="40" height="70" fill="transparent"/></g>`;
  }
  placed.forEach(p=>{
    const b=BY[p.id], rot=p.th*180/Math.PI+90;
    const cls=["bead-g"];
    if(p.index===selected) cls.push("is-selected");
    if(p.index===lastAdded) cls.push("is-arriving");
    svg+=`<g class="${cls.join(" ")}" data-kind="bead" data-index="${p.index}" transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})" filter="url(#drop)" style="cursor:pointer"><g transform="rotate(${rot.toFixed(1)})">${beadShape(b,p.r,p.index*7+3)}</g><circle r="${Math.max(p.r,9)}" fill="transparent"/></g>`;
  });
  const n=items.length;
  svg+=`<text x="${cx}" y="${cy-8}" text-anchor="middle" font-size="22" fill="#efe6d2" font-family="Noto Serif CJK TC,serif">${t(n+' 顆',n+(n===1?' piece':' pieces'))}</text>`;
  svg+=`<text x="${cx}" y="${cy+16}" text-anchor="middle" font-size="12" fill="#9a8f7a">${t('點圓環上的珠子可選取','Click a bead on the ring to select it')}</text>`;
  svg+=`</svg>`;
  const selBar = (selected>=0 && items[selected]) ? `<div class="floating-edit"><span>${t(BY[items[selected]].zh,BY[items[selected]].en)}</span><button type="button" data-edit="remove">${t("取下","Remove")}</button><button type="button" data-edit="deselect">✕</button></div>`
    : (selected===-2 && pendant) ? `<div class="floating-edit"><span>${t(BY[pendant].zh,BY[pendant].en)}</span><button type="button" data-edit="remove-pend">${t("取下","Remove")}</button><button type="button" data-edit="deselect">✕</button></div>`
    : "";
  return svg+selBar+`<div class="swipe-tip">${t('點選一顆再取下；也可把它拖出圓環','Select a bead to remove it, or drag it off the ring')}</div>`;
}

/* swipe / drag-to-remove on the preview */
function attachSwipe(){
  const host=document.getElementById("preview"), svg=host.querySelector("svg");
  if(!svg) return;
  let drag=null;
  const toSvg=(e)=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse());};
  svg.addEventListener("pointerdown",e=>{
    const g=e.target.closest(".bead-g"); if(!g) return;
    const m=g.getAttribute("transform").match(/translate\(([-\d.]+) ([-\d.]+)\)/);
    drag={g,ox:+m[1],oy:+m[2],start:toSvg(e),kind:g.dataset.kind,index:+g.dataset.index};
    g.classList.add("dragging"); svg.setPointerCapture(e.pointerId); e.preventDefault();
  });
  svg.addEventListener("pointermove",e=>{
    if(!drag) return; const p=toSvg(e), dx=p.x-drag.start.x, dy=p.y-drag.start.y;
    drag.dx=dx; drag.dy=dy;
    drag.g.setAttribute("transform",`translate(${drag.ox+dx} ${drag.oy+dy})`);
    drag.g.style.opacity=Math.max(.25,1-Math.hypot(dx,dy)/90);
  });
  const end=()=>{
    if(!drag) return; const dist=Math.hypot(drag.dx||0,drag.dy||0); const dd=drag; drag=null;
    if(dist>28){ dd.g.classList.add("gone"); setTimeout(()=>{ dd.kind==="pendant"?removePendant():removeAt(dd.index); },160); }
    else {
      dd.g.setAttribute("transform",`translate(${dd.ox} ${dd.oy})`); dd.g.style.opacity=1; dd.g.classList.remove("dragging");
      selected = dd.kind==="pendant" ? -2 : dd.index;
      lastAdded=-1;
      render();
    }
  };
  svg.addEventListener("pointerup",end); svg.addEventListener("pointercancel",end);
}

/* ---------- library swatch ---------- */
function swatch(b){
  if(b.cat==="pendant") return `<svg viewBox="-22 -4 44 66" width="30" height="44" style="flex:0 0 auto">${pendantShape(b,8,"")}</svg>`;
  const r = b.shape==="disc"?6:b.shape==="lotus"?8:b.shape==="barrel"?9:b.mm&&b.mm<6?7:12;
  return `<svg viewBox="-16 -16 32 32" width="36" height="36" style="flex:0 0 auto" filter="url(#drop)">${beadShape(b,r,b.id.length*11)}</svg>`;
}

/* ---------- render ---------- */
function render(){
  const cap=capVal(), d=mainD, used=usedOf(items,d,pendant), rem=cap-used;
  const counts={}; items.forEach(id=>counts[id]=(counts[id]||0)+1);
  const ready=items.length>0&&rem<Math.min(d,4)+0.001 || (items.length>0 && rem< d && rem<4);
  const readyFlag=items.length>0&&rem<4;
  const shortMain=Math.floor(rem/d);
  const set=(id,txt)=>{const el=document.getElementById(id); if(el) el.textContent=txt;};
  set("lede",t("點珠子放進這一圈，點幾次就加幾顆；不要的，在預覽圖上劃掉。","Tap a bead to add it. Tap again to add another. Swipe one off the preview to remove it."));
  set("l-start",t("起點","Start from")); set("l-wrist",t("腕圍","Wrist size")); set("l-dia",t("主珠直徑","Main bead size")); set("l-knot",t("收尾","Closure"));
  set("l-guide",t("手圍估算","Size guide"));
  if(document.getElementById("guide").classList.contains("on")) renderGuide();
  set("l-custom",t("腕圍（公分，10 至 60）","Wrist (cm, 10 to 60)"));
  set("l-note",t("意圖卡（可選，40 字以內）","Intention card (optional, up to 40 characters)"));
  set("l-gift",t("加禮盒","Add a gift box")); set("l-engrave",t("吊墜刻字","Engrave the charm")); set("l-engrave-text",t("刻字內容（6 個字元以內）","Engraving (up to 6 characters)"));
  set("btn-undo",t("撤銷","Undo")); set("btn-clear",t("清空","Clear")); set("btn-random",t("隨機五行","Random Five-Phase")); set("btn-save",t("保存在這部裝置上","Save on this device")); set("btn-cart",t("先記入意向清單","Add to the intention list"));
  document.getElementById("note").placeholder=t("慢一點也可以。","Slow is still moving.");
  set("foot",t("珠子為繪製圖樣，不是實拍，也不是立體掃描。實拍尚未提供。可把這一串保存在這部裝置上，或先記入意向清單。價目待公布，本次預覽沒有結帳。","The beads are drawn illustrations, not photographs or three-dimensional scans. Real photographs have not been provided yet. You may save a strand on this device, or add a note to the intention list. Prices are to be announced, and there is no checkout in this preview."));

  const opt=(sel,arr,val)=>{const el=document.getElementById(sel);el.innerHTML=arr.map(([v,l])=>`<option value="${v}"${v===val?" selected":""}>${l}</option>`).join("");};
  opt("start",[["blank",t("空白","Blank")],["five",t("五行主題","Five-Phase theme")],["dawn",t("現成款改·晨白","Edit a ready-made: Dawn")],["midnight",t("現成款改·深夜","Edit a ready-made: Midnight")]],start);
  opt("sizeKey",[["S",t("S · 14 公分","S · 14 cm")],["M",t("M · 15.5 公分","M · 15.5 cm")],["L",t("L · 17 公分","L · 17 cm")],["custom",t("自己填","Enter my own")]],sizeKey);
  knot=document.getElementById("knot").value||knot;
  opt("knot",[["elastic",t("彈力線·隱藏結","Elastic, hidden knot")],["sliding",t("平結抽繩（可調）","Sliding knot (adjustable)")]],knot);

  document.getElementById("preview").innerHTML=drawRing(); attachSwipe();
  const loopSeg=document.getElementById("loop-seg");
  if(loopSeg){
    loopSeg.querySelectorAll("[data-loops]").forEach(function(b){
      const on=Number(b.getAttribute("data-loops"))===loops;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on?"true":"false");
    });
  }
  const search=document.getElementById("bead-search");
  if(search && document.activeElement!==search) search.value=searchQ;
  lastAdded=-1;


  const tabs=[["main",t("主珠","Beads")],["accessory",t("隔珠與配件","Spacers & parts")],["pendant",t("吊墜","Charms")]];
  document.getElementById("tabs").innerHTML=tabs.map(([v,l])=>{const c=BEADS.filter(b=>b.cat===v).reduce((a,b)=>a+(b.cat==="pendant"?(pendant===b.id?1:0):(counts[b.id]||0)),0);return `<button type="button" class="${tab===v?'on':''}" data-tab="${v}" aria-pressed="${tab===v?'true':'false'}">${l}${c?' · '+c:''}</button>`;}).join("");
  const q=(searchQ||"").trim().toLowerCase();
  document.getElementById("library").innerHTML=BEADS.filter(b=>b.cat===tab).filter(b=>{
    if(!q) return true;
    return (b.zh+" "+b.en+" "+b.o[0]+" "+b.o[1]).toLowerCase().indexOf(q)!==-1;
  }).map(b=>{
    const n=b.cat==="pendant"?(pendant===b.id?1:0):(counts[b.id]||0);
    const mm=b.mm==null?d:b.mm;
    return `<button type="button" class="bead-btn" data-bead="${b.id}">${swatch(b)}<span><span class="name">${t(b.zh,b.en)}</span><span class="meta">${t(b.o[0],b.o[1])} · ${mm}mm${b.cat==="pendant"?t(" · 一串一個"," · one per strand"):b.max?t(" · 限 "+b.max+" 顆"," · max "+b.max):""}</span></span>${n?`<span class="count">${n}</span>`:""}</button>`;
  }).join("");

  document.getElementById("btn-undo").disabled=!history.length;
  document.getElementById("btn-clear").disabled=!items.length&&!pendant;
  document.getElementById("btn-cart").disabled=!items.length&&!pendant;
  const h=hint||{zh:"先量腕圍：用軟尺貼著手腕骨上方繞一圈，不要拉緊。我們會自動加 1.5 公分鬆量。",en:"Measure first: wrap a soft tape just above the wrist bone, snug but not tight. We add 1.5 cm of ease for you."};
  set("hint",t("提示：","Note: ")+(lang==="zh"?h.zh:h.en));
  const line=Object.keys(counts).map(id=>t(BY[id].zh,BY[id].en)+" ×"+counts[id]).concat(pendant?[t(BY[pendant].zh,BY[pendant].en)+" ×1"]:[]).join(t("、",", "));
  const status=!items.length?`<span class="pill neutral">${t("尚未放珠","No beads yet")}</span>`:readyFlag?`<span class="pill ok">${t("可以收尾","Ready to close")}</span>`:`<span class="pill warn">${t("還差 "+rem+" mm（約 "+Math.max(1,shortMain)+" 顆 "+d+"mm）",rem+" mm to go (about "+Math.max(1,shortMain)+" × "+d+" mm)")}</span>`;
  const strandMm=used;
  const avg=items.length?items.reduce((s,id)=>s+mmOf(id,d),0)/items.length:d;
  const innerCm=items.length?Math.max(0,strandMm/10-Math.PI*(avg/10)):0;
  const fit= !items.length?t("尚未放珠","No beads yet")
    : innerCm+0.15<wristVal()?t("估算內圍偏小","Estimated inner circumference a little small")
    : innerCm>wristVal()+2?t("估算內圍偏大","Estimated inner circumference a little large")
    : t("估算尺寸接近腕圍","Estimated size close to the wrist");
  document.getElementById("facts").innerHTML=`
    <div><dt>${t("珠數","Bead count")}</dt><dd>${items.length+(pendant?t(" + 吊墜"," + charm"):"")}</dd></div>
    <div><dt>${t("串長","Strand length")}</dt><dd>${strandMm.toFixed(1)} mm（${(strandMm/10).toFixed(1)} cm）</dd></div>
    <div><dt>${t("估算內圍","Estimated inner circumference")}</dt><dd>${items.length?innerCm.toFixed(1)+" cm":"—"}</dd></div>
    <div><dt>${t("腕圍","Wrist")}</dt><dd>${wristVal()} cm</dd></div>
    <div style="grid-column:span 2"><dt>${t("已放","Placed")}</dt><dd>${line||t("尚無","None")}</dd></div>
    <div><dt>${t("狀態 · 價格","Status · Price")}</dt><dd><span class="pill ${items.length?'ok':'neutral'}">${fit}</span> ${t("價目待公布","Price to be announced")}</dd></div>`;
  const canEng=pendant&&BY[pendant].engravable;
  const eg=document.getElementById("engrave"); eg.disabled=!canEng; if(!canEng){eg.checked=false;engrave=false;}
  document.getElementById("engraveWrap").hidden=!(engrave&&canEng);
}


/* ---------- wrist size guide (estimate by body weight) ---------- */
const GUIDE={
  f:[[null,45,14,14],[45,50,15,15],[50,55,15,16],[55,null,16,17]],
  m:[[null,60,16,16],[60,65,17,17],[65,70,17,18],[70,null,18,19]],
};
const kg2lb=k=>Math.round(k*2.2046), cm2in=c=>(c/2.54).toFixed(1);
function wLabel(a,b){
  if(lang==="zh") return a==null?b+"kg 以下":b==null?a+"kg 以上":a+"–"+b+"kg";
  const sm=x=>'<small style="display:block;font-size:11.5px;color:#9a8f7a">'+x+' lb</small>';
  return a==null?"Under "+b+" kg"+sm("under "+kg2lb(b)):b==null?"Over "+a+" kg"+sm("over "+kg2lb(a)):a+"–"+b+" kg"+sm(kg2lb(a)+"–"+kg2lb(b));
}
function cLabel(lo,hi){
  const cm=lo===hi?lo+" cm":lo+"–"+hi+" cm";
  if(lang==="zh") return cm;
  return cm+'<small style="display:block;font-weight:400;font-size:11.5px;opacity:.8;text-align:right">'+(lo===hi?cm2in(lo):cm2in(lo)+"–"+cm2in(hi))+' in</small>';
}
function guideCol(key,color,title){
  return `<div class="gcol"><h3><span class="dot" style="background:${color}"></span>${title}</h3>
  <div class="cap"><span>${t("體重","Body weight")}</span><span>${t("建議手圍","Suggested wrist")}</span></div>`+
  GUIDE[key].map(([a,b,lo,hi])=>`<button type="button" class="grow" data-cm="${(lo+hi)/2}"><span>${wLabel(a,b)}</span><b>${cLabel(lo,hi)}</b></button>`).join("")+`</div>`;
}
function renderGuide(){
  document.getElementById("guideBox").innerHTML=`
   <h2>${t("手圍估算","Wrist Size Guide")}</h2>
   <p class="sub">${t("手邊沒有軟尺？先依體重抓個大概，點一行就幫你填好腕圍。","No tape measure? Start with an estimate from body weight. Tap a row to fill in your wrist size.")}</p>
   <div class="gcols">${guideCol("f","#C2456A",t("女生參考","Women"))}${guideCol("m","#3A86C8",t("男生參考","Men"))}</div>
   <p class="gnote">${t("以上僅為估算參考，每個人骨架不同。最準的方法：用軟尺或紙條貼著手腕骨上方繞一圈，不要拉緊，量到的長度就是腕圍；我們會自動加 1.5 公分鬆量。","These are estimates only, since every build is different. For the best fit, wrap a soft tape or a strip of paper just above the wrist bone, snug but not tight. That length is your wrist size, and we add 1.5 cm (about 0.6 in) of ease for you.")}</p>
   <button type="button" class="gdone" id="gdone">${t("完成","Done")}</button>
   <label class="gskip"><input type="checkbox" id="gskip" ${localStorage.getItem("os-guide-skip")?"checked":""} onchange="this.checked?localStorage.setItem('os-guide-skip','1'):localStorage.removeItem('os-guide-skip')"/> ${t("不再顯示","Don't show again")}</label>`;
}
function openGuide(){renderGuide();document.getElementById("guide").classList.add("on");}
function closeGuide(){document.getElementById("guide").classList.remove("on");}
function pickGuide(cm){
  document.getElementById("sizeKey").value="custom"; sizeKey="custom";
  document.getElementById("customWrist").value=cm; customWrist=cm;
  closeGuide(); onSize();
  hint={zh:"已依估算填入腕圍 "+cm+" 公分，量過之後可以再改。",en:"Wrist set to "+cm+" cm ("+cm2in(cm)+" in) from the estimate. Change it once you've measured."};
  render();
}

function bind(){
  const app=document.getElementById("strand-app");
  if(!app) return;
  document.getElementById("start").addEventListener("change",function(){ applyStart(this.value); });
  document.getElementById("sizeKey").addEventListener("change", onSize);
  document.getElementById("customWrist").addEventListener("input", onSize);
  document.getElementById("mainD").addEventListener("change", onDia);
  document.getElementById("knot").addEventListener("change", function(){ knot=this.value; render(); });
  document.getElementById("l-guide").addEventListener("click", function(e){ e.preventDefault(); openGuide(); });
  document.getElementById("btn-undo").addEventListener("click", undo);
  document.getElementById("btn-clear").addEventListener("click", clearAll);
  document.getElementById("btn-random").addEventListener("click", randomFive);
  document.getElementById("btn-save").addEventListener("click", saveStrand);
  document.getElementById("note").addEventListener("input", function(){ note=this.value.slice(0,40); });
  document.getElementById("gift").addEventListener("change", function(){ gift=this.checked; });
  document.getElementById("engrave").addEventListener("change", function(){ engrave=this.checked; render(); });
  document.getElementById("engraveText").addEventListener("input", function(){ engraveText=this.value.slice(0,6); render(); });
  document.getElementById("tabs").addEventListener("click", function(e){
    const b=e.target.closest("[data-tab]"); if(!b) return; setTab(b.getAttribute("data-tab"));
  });
  document.getElementById("library").addEventListener("click", function(e){
    const b=e.target.closest("[data-bead]"); if(!b) return; addBead(b.getAttribute("data-bead"));
  });
  const guide=document.getElementById("guide");
  guide.addEventListener("click", function(e){ if(e.target===guide) closeGuide(); });
  document.getElementById("btn-cart").addEventListener("click", noteStrand);
  const loopSeg=document.getElementById("loop-seg");
  if(loopSeg) loopSeg.addEventListener("click", function(e){
    const b=e.target.closest("[data-loops]"); if(!b) return;
    loops=Number(b.getAttribute("data-loops"))===2?2:1;
    render();
  });
  const rot=document.getElementById("btn-rotate");
  if(rot) rot.addEventListener("click", function(){ rotation += Math.PI/10; render(); });
  const search=document.getElementById("bead-search");
  if(search) search.addEventListener("input", function(){ searchQ=this.value||""; render(); });
  const preview=document.getElementById("preview");
  preview.addEventListener("click", function(e){
    const btn=e.target.closest("[data-edit]"); if(!btn) return;
    const act=btn.getAttribute("data-edit");
    if(act==="remove" && selected>=0) removeAt(selected);
    else if(act==="remove-pend") removePendant();
    else if(act==="deselect"){ selected=-1; render(); }
  });
}

function noteStrand(){
  saveStrand();
  const api=window.dttShopList;
  if(!api||!api.add) return;
  const names=items.map(id=>t(BY[id].zh,BY[id].en)).concat(pendant?[t(BY[pendant].zh,BY[pendant].en)]:[]);
  api.add({
    kind:"custom",
    id:"custom-"+Date.now(),
    slug:"custom",
    cat:"bracelets",
    name:t("自選的一串","A custom strand"),
    note:(note?note+" · ":"")+names.slice(0,6).join(t("、",", "))
  });
  hint={zh:"這一串已先記入這部裝置上的意向清單。價目待公布，沒有結帳。",en:"This strand has been noted on the intention list on this device. The price is to be announced, and there is no checkout."};
  render();
}

const _openGuide = openGuide;
openGuide=function(){
  const g=document.getElementById("guide");
  g.removeAttribute("hidden");
  _openGuide();
  const box=document.getElementById("guideBox");
  box.querySelectorAll("[data-cm]").forEach(function(btn){
    btn.addEventListener("click", function(){ pickGuide(parseFloat(btn.getAttribute("data-cm"))); });
  });
  const done=document.getElementById("gdone");
  if(done) done.addEventListener("click", closeGuide);
};
const _closeGuide = closeGuide;
closeGuide=function(){
  _closeGuide();
  document.getElementById("guide").setAttribute("hidden","");
};

function boot(){
  if(!document.getElementById("strand-app")) return;
  buildDefs();
  bind();
  const restored=loadStrand();
  if(restored){
    document.getElementById("mainD").value=String(mainD);
    document.getElementById("note").value=note;
    document.getElementById("gift").checked=gift;
    document.getElementById("engrave").checked=engrave;
    document.getElementById("engraveText").value=engraveText;
    document.getElementById("customWrist").value=customWrist;
    hint={zh:"已讀取這部裝置上保存的一串，可以繼續改。",en:"A strand saved on this device has been restored. You may keep changing it."};
    history=[];
  }
  render();
  try{
    const q=new URLSearchParams(location.search);
    if(q.get("guide")==="1") openGuide();
  }catch(e){}
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", boot);
else boot();

})();
