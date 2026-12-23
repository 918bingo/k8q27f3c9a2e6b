import {bounds,blockedBank} from './grounds.js';
// Ground navigation with a clearance radius around solid scenery.
export function createNavigation(){
 const obstacles=[],radius=.32,step=.4,minX=-bounds.x,minZ=bounds.minZ;
 // Test only obstacles overlapping the current 3m square on each path sample.
 const grid=new Map(),keyOf=(i,j)=>i*256+j;
 function register(o){
  obstacles.push(o);
  const w=(o.r??o.w)+radius,d=(o.r??o.d)+radius;
  for(let i=Math.floor((o.x-w)/3);i<=Math.floor((o.x+w)/3);i++)
   for(let j=Math.floor((o.z-d)/3);j<=Math.floor((o.z+d)/3);j++){
    const k=keyOf(i,j);if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(o)
   }
 }
 function circle(x,z,r){register({x,z,r})}
 function rect(x,z,w,d){register({x,z,w:w/2,d:d/2})}
 function inside(o,x,z){
  if(o.r!==undefined)return Math.hypot(x-o.x,z-o.z)<o.r+radius;
  let dx=Math.max(0,Math.abs(x-o.x)-o.w),dz=Math.max(0,Math.abs(z-o.z)-o.d);
  return dx*dx+dz*dz<radius*radius
 }
 function floor(x,z){
  if(z<minZ||z>bounds.maxZ||Math.abs(x)>bounds.x)return false;
  const side=Math.abs(x);
  if(z<12&&side>9.2&&side<11.15)return false;
  if(z>=12&&z<13.8&&side>2.78&&side<3.39)return false;
  if(blockedBank(x,z))return false;
  return true
 }
 // Hall columns, front lattice walls, altar steps and incense table.
 for(let s of [-1,1]){
  rect(s*6.55,11.5,6.3,.4);
  for(let z=-14;z<=11.6;z+=3.6)circle(s*9.7,z,.46);
  circle(s*3.15,11.55,.43);circle(s*10,11.55,.43)
 }
 rect(3,-7.98,1.79,.98);rect(0,-8.05,3.25,1.12);rect(0,-9.05,9,.75);
 for(let x of [-6,-3,0,3,6])for(let z of [-5.7,-2.6,.5,3.6,6.7]){
  rect(x,z,1.18,1.18);obstacles[obstacles.length-1].seat=true
 }
 function findPath(start,end,sit=false){
  let ignored=new Set();
  for(let o of obstacles){
   if(inside(o,start.x,start.z)||(sit&&o.seat&&Math.abs(o.x-end.x)<.1&&Math.abs(o.z-end.z)<.1))ignored.add(o)
  }
  const free=(x,z)=>floor(x,z)&&!grid.get(keyOf(Math.floor(x/3),Math.floor(z/3)))?.some(o=>!ignored.has(o)&&inside(o,x,z));
  function line(a,b){
   let n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12);
   for(let i=1;i<=n;i++){let u=i/n;if(!free(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u))return false}return true
  }
  if(!free(end.x,end.z))return null;
  if(line(start,end))return [end];
  const key=(i,j)=>i+','+j,world=(i,j)=>({x:minX+i*step,z:minZ+j*step});
  function nearest(p){
   let ix=Math.round((p.x-minX)/step),iz=Math.round((p.z-minZ)/step),best=null,dist=Infinity;
   for(let i=ix-3;i<=ix+3;i++)for(let j=iz-3;j<=iz+3;j++){
    let q=world(i,j),d=Math.hypot(q.x-p.x,q.z-p.z);
    if(d<dist&&free(q.x,q.z)&&line(p,q)){best={i,j};dist=d}
   }return best
  }
  let a=nearest(start),b=nearest(end);if(!a||!b)return null;
  let heap=[];
  function push(n){let i=heap.length;heap.push(n);while(i>0){let p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p}heap[i]=n}
  function pop(){let top=heap[0],last=heap.pop();if(heap.length){let i=0;while(true){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c}heap[i]=last}return top}
  const heuristic=(i,j)=>Math.hypot(i-b.i,j-b.j);
  let costs=new Map(),parents=new Map(),nodes=new Map(),closed=new Set(),ak=key(a.i,a.j);
  costs.set(ak,0);nodes.set(ak,a);push({...a,f:heuristic(a.i,a.j)});
  let found=null;
  while(heap.length){
   let n=pop(),k=key(n.i,n.j);if(closed.has(k))continue;closed.add(k);
   if(n.i===b.i&&n.j===b.j){found=k;break}
   let p=world(n.i,n.j);
   for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
    if(!di&&!dj)continue;
    let i=n.i+di,j=n.j+dj,nk=key(i,j);if(closed.has(nk))continue;
    let q=world(i,j);if(!free(q.x,q.z)||!line(p,q))continue;
    let g=costs.get(k)+Math.hypot(di,dj);
    if(g>=(costs.get(nk)??Infinity))continue;
    costs.set(nk,g);parents.set(nk,k);nodes.set(nk,{i,j});push({i,j,f:g+heuristic(i,j)})
   }
  }
  if(!found)return null;
  let raw=[end];for(let k=found;k;k=parents.get(k)){let n=nodes.get(k);raw.push(world(n.i,n.j))}
  raw.push(start);raw.reverse();
  let result=[],at=0;
  while(at<raw.length-1){let next=raw.length-1;while(next>at+1&&!line(raw[at],raw[next]))next--;result.push(raw[next]);at=next}
  return result
 }
 return {circle,rect,findPath}
}
