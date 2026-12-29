'use strict';
// Javi's Island: serves the game and carries messages between players. No packages needed.
// Start: node server.js   Then open http://localhost:8080 (headsets need https, which hosts like Render give you).
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||8080,MAX=21,TICK=80,TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png'},OPEN=/^\/(index\.html|manifest\.json|icon\.png|(core|map|engine|body|physics|vitals|halves|gore|spill|sound|gear|heal|net|hud|game|hands)\.js)$/;
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';if(!OPEN.test(u)){r.writeHead(404);return r.end('Not found')}fs.readFile(path.join(__dirname,u),(e,d)=>{if(e){r.writeHead(404);return r.end('Not found')}r.writeHead(200,{'Content-Type':TYPES[path.extname(u)],'Cache-Control':'no-cache'});r.end(d)})});
// rooms: name -> Map(id -> {c, d, new}). A player is in the hall and in at most one lobby
const rooms=new Map;let nextId=1;
const room=n=>{let m=rooms.get(n);if(!m)rooms.set(n,m={P:new Map,gone:[],fresh:new Set});return m};
function frame(s){const b=Buffer.from(s),n=b.length;let h;if(n<126)h=Buffer.from([0x81,n]);else if(n<65536){h=Buffer.alloc(4);h[0]=0x81;h[1]=126;h.writeUInt16BE(n,2)}else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}return Buffer.concat([h,b])}
function leave(c,n){const m=rooms.get(n);if(m&&m.P.delete(c.id)){m.gone.push(c.id);m.fresh.delete(c.id);if(!m.P.size&&n!=='hall')rooms.delete(n)}c.in.delete(n)}
function message(c,t){let m;try{m=JSON.parse(t)}catch(e){return}if(!m||typeof m!=='object')return;
  if(typeof m.j==='string'&&/^(hall|ji-[a-z0-9]{2,12})$/.test(m.j)){const q=room(m.j);if(m.j!=='hall'&&!q.P.has(c.id)&&q.P.size>=MAX)return c.sock.write(frame('{"full":1}'));for(const n of[...c.in])if(n!=='hall'&&m.j!=='hall')leave(c,n);q.P.set(c.id,{c,d:{},ch:true});q.fresh.add(c.id);c.in.add(m.j)}
  else if(typeof m.x==='string')leave(c,m.x);
  else if(typeof m.r==='string'&&m.d&&typeof m.d==='object'&&c.in.has(m.r)){const e=rooms.get(m.r).P.get(c.id);if(!e)return;for(const k of['s','lob','pub'])if(k in m.d){if(m.d[k]===null)delete e.d[k];else e.d[k]=m.d[k]}e.ch=true}}
srv.on('upgrade',(q,sock)=>{const key=q.headers['sec-websocket-key'];if(!key||q.url.split('?')[0]!=='/ws')return sock.destroy();sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');sock.setNoDelay(true);
  const c={id:'p'+(nextId++).toString(36)+crypto.randomBytes(3).toString('hex'),in:new Set,sock,n:0,t:Date.now(),alive:Date.now()};let buf=Buffer.alloc(0),part=[];const bye=()=>{for(const n of[...c.in])leave(c,n);all.delete(c);sock.destroy()};all.add(c);c.bye=bye;sock.write(frame(JSON.stringify({id:c.id})));
  sock.on('data',d=>{c.alive=Date.now();buf=buf.length?Buffer.concat([buf,d]):d;for(;;){if(buf.length<2)return;const op=buf[0]&15,fin=buf[0]&128;let n=buf[1]&127,o=2;if(!(buf[1]&128))return bye();if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}else if(n===127)return bye();if(n>32768)return bye();if(buf.length<o+4+n)return;const k=buf.subarray(o,o+4),p=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)p[i]^=k[i&3];buf=buf.subarray(o+4+n);
      if(op===8)return bye();if(op===9){const f=frame('');f[0]=0x8A;sock.write(f);continue}if(op===10)continue;part.push(p);if(part.length>8)return bye();if(!fin)continue;const t=Buffer.concat(part).toString();part=[];
      // at most 40 messages a second from one player
      const now=Date.now();if(now-c.t>1000){c.t=now;c.n=0}if(++c.n>40)continue;message(c,t)}});sock.on('end',bye);sock.on('close',bye);sock.on('error',bye)});
const all=new Set;
// 12 times a second everybody hears what changed in their rooms; the hall is slower
let tick=0;setInterval(()=>{tick++;for(const[n,m]of rooms){if(n==='hall'&&tick%8)continue;const u=[];for(const[id,e]of m.P)if(e.ch){u.push([id,e.d]);e.ch=false}if(!u.length&&!m.gone.length)continue;const s=frame(JSON.stringify({r:n,u,x:m.gone}));let full=null;for(const[id,e]of m.P){if(m.fresh.has(id)){full=full||frame(JSON.stringify({r:n,all:1,u:[...m.P].map(([i,q])=>[i,q.d])}));e.c.sock.write(full)}else if(e.c.sock.writableLength<400000)e.c.sock.write(s)}m.fresh.clear();m.gone=[]}
  if(tick%30===0)for(const c of all)if(Date.now()-c.alive>(c.in.size>1?12000:60000))c.bye()},TICK);
srv.listen(PORT,()=>console.log('Javi\'s Island on port '+PORT));
