'use strict';
// Javi's Skies match server: passes messages between players. No dependencies: node server.js
// PORT (default 8787) sets the port, WWW (default ./www) the folder with the game.
// /ws?room=NAME puts players in separate rooms; without it everyone shares one room.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');

const PORT = Number(process.env.PORT) || 8787;
const WWW = path.resolve(process.env.WWW || path.join(__dirname, 'www'));
const MAX_CLIENTS = 10, MAX_MESSAGE = 256 * 1024, MAX_QUEUE = 256, MAX_QUEUE_BYTES = 4 * 1024 * 1024, IDLE_MS = 15000;
const MIME = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', webmanifest: 'application/json; charset=utf-8',
  txt: 'text/plain; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  svg: 'image/svg+xml', ico: 'image/x-icon', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg',
  glb: 'model/gltf-binary', wasm: 'application/wasm', woff2: 'font/woff2',
};

function lanAddresses() {
  if (process.env.RENDER) return []; // a public host's inner addresses are no use to players
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list) {
      if (a.family === 'IPv4' && !a.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)) out.push(a.address);
    }
  }
  return out;
}

function reply(req, res, code, type, body, extra) {
  res.writeHead(code, Object.assign({
    'Content-Type': type, 'Content-Length': body.length, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache',
    'Access-Control-Allow-Origin': '*',
  }, extra));
  res.end(req.method === 'HEAD' ? undefined : body);
}
const text = (req, res, code, s) => reply(req, res, code, MIME.txt, Buffer.from(s));

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return text(req, res, 405, 'Method Not Allowed');
  const url = req.url.split('?')[0];
  if (url === '/ws') return text(req, res, 400, 'WebSocket only');
  if (url === '/api/info') {
    return reply(req, res, 200, MIME.json, Buffer.from(JSON.stringify(
      { app: 'javis-skies', ips: lanAddresses(), port: server.address().port, model: 'Node server', quest: false })));
  }
  let name;
  try { name = decodeURIComponent(url); } catch (e) { return text(req, res, 403, 'Forbidden'); }
  if (!name.startsWith('/') || /[\\\0]|\/\//.test(name) || /\/\.\.?\//.test(name + '/')) return text(req, res, 403, 'Forbidden');
  if (name.endsWith('/')) name += 'index.html';
  fs.open(path.join(WWW, name), 'r', (err, fd) => {
    if (err) return text(req, res, 404, 'Not found');
    fs.fstat(fd, (err2, st) => {
      if (err2 || !st.isFile()) { fs.close(fd, () => {}); return text(req, res, 404, 'Not found'); }
      const size = st.size;
      let from = 0, to = size - 1, code = 200;
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (m && m[1] && (!m[2] || +m[2] >= +m[1])) { code = 206; from = +m[1]; if (m[2]) to = Math.min(to, +m[2]); }
      else if (m && !m[1] && m[2]) { code = 206; from = Math.max(0, size - +m[2]); }
      if (code === 206 && from >= size) {
        fs.close(fd, () => {});
        res.writeHead(416, { 'Content-Range': 'bytes */' + size, 'Content-Length': 0 });
        return res.end();
      }
      const head = {
        'Content-Type': MIME[path.extname(name).slice(1).toLowerCase()] || 'application/octet-stream',
        'Content-Length': to - from + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*',
      };
      if (code === 206) head['Content-Range'] = `bytes ${from}-${to}/${size}`;
      res.writeHead(code, head);
      if (req.method === 'HEAD' || size === 0) { fs.close(fd, () => {}); return res.end(); }
      const s = fs.createReadStream(null, { fd, start: from, end: to });
      s.on('error', () => res.destroy());
      res.on('close', () => s.destroy());
      s.pipe(res);
    });
  });
});

// ---- relay ----
const rooms = new Map(); // name -> Set of clients
let lastId = 0;

function frame(op, body) {
  const n = body.length, head = Buffer.alloc(n < 126 ? 2 : n < 65536 ? 4 : 10);
  head[0] = 0x80 | op;
  if (n < 126) head[1] = n;
  else if (n < 65536) { head[1] = 126; head.writeUInt16BE(n, 2); }
  else { head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([head, body]);
}
const say = (o) => frame(1, Buffer.from(JSON.stringify(o)));

class Client {
  constructor(socket, roomName) {
    Object.assign(this, { socket, roomName, id: 0, room: null, queue: [], bytes: 0, buf: Buffer.alloc(0), parts: null, partsOp: 0, silent: 0, done: false });
    socket.setNoDelay(true);
    socket.setTimeout(0);
    socket.on('data', (d) => this.data(d));
    socket.on('drain', () => this.flush());
    socket.on('error', () => this.leave());
    socket.on('close', () => this.leave());
    socket.on('end', () => socket.end());
    this.timer = setInterval(() => { // ping the silent, drop the dead
      if (++this.silent >= 4) socket.destroy();
      else if (this.silent > 1) this.send(frame(9, Buffer.alloc(0)), true);
    }, IDLE_MS);
  }
  join() {
    let room = rooms.get(this.roomName);
    if (!room) rooms.set(this.roomName, room = new Set());
    if (room.size >= MAX_CLIENTS) return this.close(1013);
    this.id = ++lastId;
    this.room = room;
    this.send(say({ t: 'hi', id: this.id, peers: [...room].map((c) => c.id) }), true);
    this.others(say({ t: 'join', id: this.id }), true);
    room.add(this);
  }
  leave() {
    clearInterval(this.timer);
    this.done = true;
    const room = this.room;
    if (!room) return;
    this.room = null;
    room.delete(this);
    for (const c of room) c.send(say({ t: 'left', id: this.id }), true);
    if (!room.size) rooms.delete(this.roomName);
  }
  others(f, critical) { if (this.room) for (const c of this.room) if (c !== this) c.send(f, critical); }
  // A client that falls behind loses its oldest game messages, never the join/left ones.
  send(f, critical) {
    if (this.socket.destroyed || this.socket.writableEnded) return;
    if (!this.queue.length && !this.socket.writableNeedDrain) { this.socket.write(f); return; }
    this.queue.push({ f, critical });
    this.bytes += f.length;
    const full = () => this.queue.length > MAX_QUEUE || this.bytes > MAX_QUEUE_BYTES;
    while (full()) {
      const i = this.queue.findIndex((q) => !q.critical);
      if (i < 0) { this.socket.destroy(); return; }
      this.bytes -= this.queue.splice(i, 1)[0].f.length;
    }
  }
  flush() {
    while (this.queue.length && !this.socket.writableNeedDrain) {
      const q = this.queue.shift();
      this.bytes -= q.f.length;
      this.socket.write(q.f);
    }
  }
  close(code) {
    const b = Buffer.alloc(code ? 2 : 0);
    if (code) b.writeUInt16BE(code);
    this.done = true;
    if (!this.socket.destroyed && !this.socket.writableEnded) this.socket.end(frame(8, b));
    this.leave();
  }
  data(d) {
    this.silent = 0;
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
    while (!this.done) {
      const b = this.buf;
      if (b.length < 2) return;
      const op = b[0] & 15, fin = b[0] & 0x80;
      let n = b[1] & 127, at = 2;
      if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); at = 4; }
      else if (n === 127) { if (b.length < 10) return; n = Number(b.readBigUInt64BE(2)); at = 10; }
      if (!(b[1] & 0x80)) return this.close(1002);
      if (n > MAX_MESSAGE - (this.parts ? this.parts.length : 0) || (op >= 8 && n > 125)) return this.close(1009);
      if (b.length < at + 4 + n) return;
      const body = Buffer.from(b.subarray(at + 4, at + 4 + n));
      for (let i = 0; i < n; i++) body[i] ^= b[at + (i & 3)];
      this.buf = b.subarray(at + 4 + n);
      this.message(op, fin, body);
    }
  }
  message(op, fin, body) {
    if (op === 8) return this.close(body.length >= 2 ? body.readUInt16BE(0) : 0);
    if (op === 9) return this.send(frame(10, body), true);
    if (op === 10) return;
    if (op > 2 || (op === 0 && !this.parts)) return this.close(1002);
    if (op) { this.partsOp = op; this.parts = null; }
    if (this.parts) body = Buffer.concat([this.parts, body]);
    if (!fin) { this.parts = body; return; }
    this.parts = null;
    if (!body.length) return;
    if (this.partsOp === 1) this.others(frame(1, Buffer.concat([Buffer.from(`{"t":"m","id":${this.id},"d":`), body, Buffer.from('}')])), false);
    else { const id = Buffer.alloc(4); id.writeInt32LE(this.id); this.others(frame(2, Buffer.concat([id, body])), false); } // binary: 4-byte sender id first
  }
}

server.on('upgrade', (req, socket, head) => {
  const [url, query] = req.url.split('?'), key = req.headers['sec-websocket-key'];
  if (url !== '/ws' || !key || String(req.headers.upgrade).toLowerCase() !== 'websocket') {
    return socket.end('HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');
  }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  const c = new Client(socket, (new URLSearchParams(query).get('room') || '').slice(0, 64));
  c.join();
  if (head.length) c.data(head);
});

server.listen(PORT, () => {
  console.log(`Javi's Skies: http://localhost:${server.address().port}/`);
  for (const ip of lanAddresses()) console.log(`  on this network: http://${ip}:${server.address().port}/`);
});
