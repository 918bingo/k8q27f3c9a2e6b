export function createRooms(onPlayers,onStatus){
 let socket=null,interval=null,endpoint=window.COURT_ROOM_URL||'',room='1',status='offline';
 function report(s){status=s;onStatus(s)}
 function disconnect(){
  clearInterval(interval);interval=null;
  if(socket){let old=socket;socket=null;old.onclose=null;old.close()}
  onPlayers({type:'clear'});report('offline')
 }
 function connect(url,number,getState){
  disconnect();let target;
  try{target=new URL(url);if(!['ws:','wss:'].includes(target.protocol))throw Error();target.searchParams.set('room',number)}catch{report('invalid');return}
  endpoint=url;room=number;report('connecting');
  let ws;try{ws=new WebSocket(target)}catch{report('failed');return}socket=ws;
  ws.onmessage=e=>{
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(m.type==='full'){report('full');return}
   if(m.type==='welcome'){
    report('online');onPlayers(m);
    interval=setInterval(()=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'state',...getState()}))},120)
   }else onPlayers(m)
  };
  ws.onclose=()=>{if(socket!==ws)return;socket=null;clearInterval(interval);onPlayers({type:'clear'});if(status!=='full')report('failed')};
  ws.onerror=()=>{};
 }
 return {connect,disconnect,status:()=>status,endpoint:()=>endpoint,room:()=>room};
}
