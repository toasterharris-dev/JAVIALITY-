// Javimory server: links the players of a lobby, and hosts the game if there is a public/ folder. Run: npm install && npm start
//
// Everyone in a lobby (a "room") has one object that the others see. Messages from a player:
//   {j:room} join   {x:room} leave   {r:room,d:{s,lob,pub}} replace parts of my object   {r:room,f:pose} show this to the others once, now
// Messages to a player:
//   {id,v:2}  hello   {r,p:[[id,object],...]} everyone in the room, after somebody came or went   {r,u:[[id,object],...]} only who changed   {r,f:[id,pose]}
// Nothing waits for a timer: a change goes out within a few milliseconds. The lists of open lobbies ("...-hall") may wait a little.
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),{WebSocketServer}=require('ws');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'},FILES={},DIR=process.env.WEB||path.join(__dirname,'public');
if(fs.existsSync(DIR))for(const f of fs.readdirSync(DIR,{recursive:true})){const p=path.join(DIR,f),t=TYPES[path.extname(f)];if(t&&fs.statSync(p).isFile()){const b=fs.readFileSync(p);FILES['/'+f.split(path.sep).join('/')]={t,b,z:/^(image|audio)/.test(t)?null:zlib.gzipSync(b)}}}
FILES['/']=FILES['/index.html']||{t:'text/plain; charset=utf-8',b:Buffer.from('Javimory server is running.\n')};
const MAXALL=300,MAXROOM=8,NAME=/^[a-z0-9-]{1,20}$/,HALL=/-hall$/;
const srv=http.createServer((q,r)=>{const f=FILES[q.url.split('?')[0]];if(!f)return r.writeHead(404).end('Not found');const z=f.z&&/gzip/.test(q.headers['accept-encoding']||''),h={'content-type':f.t,'cache-control':'no-cache'};if(z)h['content-encoding']='gzip';r.writeHead(200,h).end(z?f.z:f.b)});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:32768,perMessageDeflate:false});
// a room: name, who: socket -> its object, changed: whose object is new, all: tell everything, t: a sending is planned
const rooms=new Map;let n=1;
const put=(s,t)=>{if(s.readyState===1&&s.bufferedAmount<262144)s.send(t)};
function flush(R){R.t=null;if(R.all){R.all=false;R.changed.clear();const t=JSON.stringify({r:R.name,p:[...R.who].map(([s,d])=>[s.id,d])});for(const s of R.who.keys())put(s,t);return}
  // nobody needs to hear about themselves
  const L=[...R.changed].filter(s=>R.who.has(s)).map(s=>[s,JSON.stringify([s.id,R.who.get(s)])]);R.changed.clear();if(!L.length)return;
  for(const s of R.who.keys()){const m=L.filter(x=>x[0]!==s);if(m.length)put(s,'{"r":'+JSON.stringify(R.name)+',"u":['+m.map(x=>x[1]).join()+']}')}}
const plan=R=>{if(!R.t)R.t=setTimeout(flush,HALL.test(R.name)?200:3,R)};
const leave=(s,k)=>{const R=rooms.get(k);if(R&&R.who.delete(s)){if(!R.who.size){clearTimeout(R.t);rooms.delete(k)}else{R.all=true;plan(R)}}s.rooms.delete(k)};
wss.on('connection',s=>{if(wss.clients.size>MAXALL)return s.close(1013);s.id='p'+(n++)+Math.random().toString(36).slice(2,6);s.rooms=new Set;s.ok=true;s.q=200;s.qt=Date.now();if(s._socket)s._socket.setNoDelay(true);s.send(JSON.stringify({id:s.id,v:2}));
  s.on('pong',()=>{s.ok=true});
  s.on('message',b=>{const t=Date.now();s.q=Math.min(200,s.q+(t-s.qt)*.15);s.qt=t;if(s.q<1)return;s.q--;let m;try{m=JSON.parse(b)}catch{return}if(!m||typeof m!=='object')return;
    if(typeof m.j==='string'){if(!NAME.test(m.j)||s.rooms.size>=4||s.rooms.has(m.j))return;let R=rooms.get(m.j);if(!R)rooms.set(m.j,R={name:m.j,who:new Map,changed:new Set,all:false,t:null});if(!HALL.test(m.j)&&R.who.size>=MAXROOM)return;R.who.set(s,{});s.rooms.add(m.j);R.all=true;plan(R)}
    else if(typeof m.x==='string')leave(s,m.x);
    else if(typeof m.r==='string'&&s.rooms.has(m.r)){const R=rooms.get(m.r);if(!R)return;
      if(m.f&&typeof m.f==='object'){const t1=JSON.stringify({r:m.r,f:[s.id,m.f]});if(t1.length<2500)for(const o of R.who.keys())if(o!==s&&o.bufferedAmount<16384)put(o,t1)}
      else if(m.d&&typeof m.d==='object'){const o=R.who.get(s);for(const k of['s','lob','pub'])if(Object.hasOwn(m.d,k))o[k]=m.d[k];R.changed.add(s);plan(R)}}});
  s.on('error',()=>{});s.on('close',()=>{for(const k of[...s.rooms])leave(s,k)})});
// who does not answer for 40 seconds is gone
setInterval(()=>{for(const s of wss.clients){if(!s.ok){s.terminate();continue}s.ok=false;try{s.ping()}catch{}}},20000).unref();
srv.listen(process.env.PORT||8080,'0.0.0.0',()=>console.log('Javimory on port',srv.address().port));
