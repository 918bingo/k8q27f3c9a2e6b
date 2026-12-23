// Coordinates shared by geometry, pathfinding, height sampling and the atlas.
export const tower={x:0,z:29};
export const gate={x:0,z:45};
export const pond={x:11,z:33};
export const bridge={x:21,z:24};
export const bounds={x:30,minZ:-8.5,maxZ:52};
export const streamX=z=>{
 const d=z-bridge.z;
 return bridge.x+2.1*Math.sin(d*.143)*(1-Math.exp(-d*d/55))+.035*d
};
export const waterWidth=z=>1.54+.14*Math.cos(.29*z);
export function onBridge(x,z){return Math.abs(x-bridge.x)<3&&Math.abs(z-bridge.z)<=1.43}
export function blockedBank(x,z){
 if(Math.abs(x-bridge.x)<2.94&&Math.abs(z-bridge.z)<2.14)return !onBridge(x,z);
 return Math.abs(x-streamX(z))<waterWidth(z)+.56
}
export function deckHeight(x,z){
 return onBridge(x,z)?.07+.55*Math.cos((x-bridge.x)*Math.PI/6):0
}
export const inPond=(x,z)=>((x-pond.x)/4.1)**2+((z-pond.z)/3.25)**2<=1;
