import * as T from 'three';

// All three benches have their back rail on the -Z side. Approach from +Z
// so that walking never disables a bench's collision box.
export const benches = [
 {id:'pond', x:-4.5, z:23},
 {id:'hall', x:4.8, z:16},
 {id:'bell', x:12, z:23}
].map(({id,x,z})=>({
 id,x,z,approach:{x:x-Math.sign(x)*.74,z:z+.82},front:{x,z:z+.82},
 bounds:new T.Box3(new T.Vector3(x-.92,.04,z-.31),new T.Vector3(x+.92,1.06,z+.29))
}));

export function nearestBench({x,z},range=2.4){
 let nearest=null,best=range;
 for(const b of benches){
  const d=Math.hypot(Math.max(0,Math.abs(x-b.x)-.9),Math.max(0,Math.abs(z-b.z)-.28));
  if(d<best){best=d;nearest=b}
 }
 return nearest;
}

export function benchView(bench,aspect){
 const distance=Math.max(3.4,2.55/aspect);
 return [[bench.x,1.55+distance*.08,bench.z+distance],[bench.x,1.03,bench.z]];
}

// Copy only the freshly rendered WebGL frame, before the drawing buffer
// is released. The UI and name tags live in the DOM and stay out of the photo.
export function takePhoto(renderer,scene,camera){
 const original=renderer.getPixelRatio();
 const size=renderer.getSize(new T.Vector2());
 const ratio=Math.min(3,1920/Math.max(size.x,size.y));
 try {
  if(ratio>original)renderer.setPixelRatio(ratio);
  renderer.render(scene,camera);
  const image=renderer.domElement.toDataURL('image/png');
  if(!image.startsWith('data:image/png'))throw new Error('Photo unavailable');
  return image;
 }finally{
  if(renderer.getPixelRatio()!==original)renderer.setPixelRatio(original);
 }
}
