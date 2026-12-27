// Javiality server: hosts the game in public/ and links players. Run: npm install && npm start
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),{WebSocketServer}=require('ws');
// Every file in public/ is read once at start, compressed, and served from memory.
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.bin':'model/x-javiality','.glb':'model/gltf-binary'},FILES={},DIR=path.join(__dirname,'public');
for(const f of fs.readdirSync(DIR,{recursive:true})){const p=path.join(DIR,f),t=TYPES[path.extname(f)];if(t&&fs.statSync(p).isFile()){const b=fs.readFileSync(p);FILES['/'+f.split(path.sep).join('/')]={t,b,z:t.startsWith('image')?null:zlib.gzipSync(b)}}}
FILES['/']=FILES['/index.html'];FILES['/.well-known/assetlinks.json']={t:TYPES['.json'],b:process.env.ASSETLINKS||'[]'};
const srv=http.createServer((q,r)=>{const f=FILES[q.url.split('?')[0]];if(!f)return r.writeHead(404).end('Not found');const z=f.z&&/gzip/.test(q.headers['accept-encoding']||''),h={'content-type':f.t,'cache-control':f.t.startsWith('model')?'public,max-age=86400':'no-cache'};if(z)h['content-encoding']='gzip';r.writeHead(200,h).end(z?f.z:f.b)});
const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:32768}),rooms=new Map;let n=1;
const dirty=new Set,leave=(s,k)=>{const m=rooms.get(k);if(m&&m.delete(s)){dirty.add(k);if(!m.size)rooms.delete(k)}s.rooms.delete(k)};
wss.on('connection',s=>{s.id='p'+(n++)+Math.random().toString(36).slice(2,6);s.rooms=new Set;s.send(JSON.stringify({id:s.id}));
  s.on('message',b=>{let m;try{m=JSON.parse(b)}catch{return}if(!m||typeof m!=='object')return;if(typeof m.j==='string'&&/^[a-z0-9-]{1,20}$/.test(m.j)&&s.rooms.size<4){if(!rooms.has(m.j))rooms.set(m.j,new Map);rooms.get(m.j).set(s,{});s.rooms.add(m.j);dirty.add(m.j)}else if(typeof m.x==='string')leave(s,m.x);else if(s.rooms.has(m.r)&&m.d&&typeof m.d==='object'){const o=rooms.get(m.r).get(s);for(const[k,v]of Object.entries(m.d).slice(0,8))if(['s','lob','pub'].includes(k))o[k]=v;dirty.add(m.r)}});
  s.on('error',()=>{});s.on('close',()=>{for(const k of[...s.rooms])leave(s,k)})});
setInterval(()=>{for(const k of dirty){const m=rooms.get(k);if(!m)continue;const t=JSON.stringify({r:k,p:[...m].map(([s,d])=>[s.id,d])});for(const s of m.keys())if(s.readyState===1&&s.bufferedAmount<262144)s.send(t)}dirty.clear()},55);
srv.listen(process.env.PORT||8080,'0.0.0.0',()=>console.log('Javiality on port',srv.address().port));
