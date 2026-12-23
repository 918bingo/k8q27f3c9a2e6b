import * as T from 'three';
export const atlas=new T.PerspectiveCamera(35,1,1,270);
atlas.position.set(0,83,102);atlas.lookAt(0,0,15);atlas.updateMatrixWorld();
export function project(x,z,y=0){
 const q=new T.Vector3(x,y,z).project(atlas);
 return [(q.x+1)*50,(1-q.y)*50]
}
export function unproject(u,v){
 const ray=new T.Raycaster();ray.setFromCamera({x:u*2-1,y:1-v*2},atlas);
 return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
}
export function bakeAtlas(renderer,scene){
 scene.fog=null;
 for(const o of scene.children)if(o.name==='mountain')o.visible=false;
 // Use one soft, fixed light for both map states. Cover the full courtyard.
 const key=scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
 key.target.position.set(0,0,15);scene.add(key.target);key.position.set(-32,66,42);
 Object.assign(key.shadow.camera,{left:-54,right:54,top:58,bottom:-58,far:155});
 key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);
 key.intensity=1.65;key.shadow.normalBias=.028;
 renderer.toneMappingExposure=.88;renderer.setPixelRatio(1);renderer.setSize(1280,1280);
 renderer.shadowMap.needsUpdate=true;renderer.render(scene,atlas);
 const preview=document.createElement('img');preview.id='bake';preview.src=renderer.domElement.toDataURL('image/webp',.87);
 document.body.replaceChildren(preview)
}
