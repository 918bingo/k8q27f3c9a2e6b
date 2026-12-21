import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {WebSocketServer,WebSocket} from 'ws';
const root=new URL('./',import.meta.url);
const files=new Map([['/',['index.html','text/html; charset=utf-8']],['/court.bundle.js',['court.bundle.js','text/javascript']],['/audio/chant-zh.m4a',['audio/chant-zh.m4a','audio/mp4']],['/audio/chant-en.m4a',['audio/chant-en.m4a','audio/mp4']]]);
const server=createServer(async(req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname,entry=files.get(path);
 if(!entry){res.writeHead(404).end();return}
 try{
  let data=await readFile(new URL(entry[0],root));
  if(path==='/')data=Buffer.from(data.toString().replace('</head>','<script>window.COURT_ROOM_URL=(location.protocol==="https:"?"wss://":"ws://")+location.host+"/rooms"</script></head>'));
  res.writeHead(200,{'Content-Type':entry[1]}).end(data)
 }catch{res.writeHead(500).end()}
});
const sockets=new WebSocketServer({server,path:'/rooms',maxPayload:1024});
const roomCount=Math.max(1,Math.min(8,Number(process.env.ROOM_COUNT)||1));
const rooms=new Map();let sequence=0;
function send(ws,data){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data))}
function broadcast(room,data,except){for(let p of room.values())if(p.ws!==except)send(p.ws,data)}
sockets.on('connection',(ws,req)=>{
 let roomName=new URL(req.url,'http://localhost').searchParams.get('room')||'1';
 if(!/^[1-8]$/.test(roomName)||Number(roomName)>roomCount){ws.close(1008);return}
 let room=rooms.get(roomName)||new Map();rooms.set(roomName,room);
 if(room.size>=12){send(ws,{type:'full'});ws.close();return}
 let id=String(++sequence),state={id,x:0,z:1.4,rotation:0,pose:'stand',name:'訪客'},player={ws,state,last:0};
 room.set(id,player);send(ws,{type:'welcome',id,players:[...room.values()].filter(p=>p!==player).map(p=>p.state)});
 broadcast(room,{type:'join',player:state},ws);
 ws.on('message',raw=>{
  let now=Date.now();if(now-player.last<65)return;player.last=now;
  try{
   let m=JSON.parse(raw.toString());
   if(m.type!=='state'||!Number.isFinite(m.x)||!Number.isFinite(m.z)||!Number.isFinite(m.rotation))return;
   state={id,name:typeof m.name==='string'?m.name.trim().slice(0,12):'訪客',x:Math.max(m.z>12?-23:-8,Math.min(m.z>12?23:8,m.x)),z:Math.max(-8,Math.min(47,m.z)),rotation:m.rotation,pose:['stand','clasp','bow','sit','walk'].includes(m.pose)?m.pose:'stand'};
   player.state=state;broadcast(room,{type:'state',player:state},ws)
  }catch{}
 });
 ws.on('close',()=>{room.delete(id);broadcast(room,{type:'leave',id});if(!room.size)rooms.delete(roomName)});
 ws.on('error',()=>{});
});
server.listen(Number(process.env.PORT)||8080,process.env.HOST||'127.0.0.1',()=>console.log('Still Court room server listening',server.address()));
