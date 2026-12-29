'use strict';
// Javi's Island: one long empty field, a very tall tower at the far end, and a snowy lobby far away from both.
// Meters. The tower stands at 0,0. Runners start at z = 326 and run toward it.
const MAP={wallH:10,wallW:24,wallT:1.2,up:1.3,hold:15,down:7,rest:4,roof:60,edge:78,lobby:-1000,half:64,start:326,safeZ:15.2,lift:[0,-1012]};
// every giant wall: where it stands. Its pad lies on the side of the runners
const WALLS=[];for(const[z,xs]of[[290,[-40,0,40]],[250,[-21,21]],[210,[-40,0,40]],[170,[-21,21]],[132,[-40,0,40]],[96,[-21,21]],[62,[-36,0,36]],[36,[-18,18]]])for(const x of xs)WALLS.push({x,z,pad:[x,0,z+5.5],t:-1,h:0});
const GATE={h:2.6,t:-1,b:null},DOOR={k:0};
// how high a wall stands t seconds after somebody stepped on its pad: up fast, 15 seconds, then slowly down
const wallAt=t=>t<0?0:t<MAP.up?MAP.wallH*sm(t/MAP.up):t<MAP.up+MAP.hold?MAP.wallH:Math.max(0,MAP.wallH*(1-(t-MAP.up-MAP.hold)/MAP.down)),WALLEND=MAP.up+MAP.hold+MAP.down;
const signs=[],WORLD={},PINES=[];
function lampPost(m,x,z,y0=0,k=[1,.72,.42],h=4.2){m.lathe([[.14,0],[.10,.35],[.06,.45],[.05,h]],8,c(0x3a3d42),0,0,[x,y0,z]).lathe([[0,h+.34],[.16,h+.26],[.20,h+.06],[.05,h]],8,c(0x3a3d42),0,0,[x,y0,z]).lathe([[0,h-.10],[.11,h-.08],[.13,h+.03],[0,h+.05]],8,k,11,0,[x,y0,z]);solid(x-.1,y0,z-.1,x+.1,y0+h,z+.1,'metal');R.lights.push({p:[x,y0+h-.15,z],r:17,c:mul(k,2.0),n:1})}
const later=(m,k)=>{m.done();m.late=k;return m};

function buildField(){const con=c(0x9b978f),dk=c(0x4c4d50),steel=c(0x5d646b),yel=c(0xd8a12c),blk=c(0x1a1b1d),bed=c(0x6e6a63);
  // the island itself: flat where people run, then the walls
  const G=new Mesh,hgt=(x,z)=>{const dx=Math.max(0,Math.abs(x)-74),dz=Math.max(0,-18-z,z-350),d=Math.hypot(dx,dz)+5*Math.sin(x*.05+z*.031)*(dx+dz>0?1:0);return d<=0?0:-.0011*d*d+.5*sm(clamp(d/14,0,1))*Math.sin(x*.21+z*.13)*(d<40?1:0)};
  const X=[],Z=[];for(let x=-200;x<=200;x+=x<-60||x>=60?7:15)X.push(x);for(let z=-150;z<=480;z+=z<-20||z>=345?7:16)Z.push(z);const N=(x,z)=>norm([hgt(x-1,z)-hgt(x+1,z),2,hgt(x,z-1)-hgt(x,z+1)]);
  for(let j=0;j+1<Z.length;j++)for(let i=0;i+1<X.length;i++){const q=[[X[i],Z[j]],[X[i+1],Z[j]],[X[i+1],Z[j+1]],[X[i],Z[j+1]]],P=q.map(([x,z])=>[x,hgt(x,z),z]),n=q.map(([x,z])=>N(x,z)),y=(P[0][1]+P[1][1]+P[2][1]+P[3][1])/4,sand=y<-.42;const k=sand?[.50,.40,.25]:[.30,.31,.13],m=sand?12:20;G.tri(P[0],P[2],P[1],n[0],n[2],n[1],k,0,m).tri(P[0],P[3],P[2],n[0],n[3],n[2],k,0,m)}
  WORLD.ground=later(G,1);
  solid(-200,-3,-150,200,0,480,'dirt');const H=MAP.half;
  // ---- the giant black walls round the whole map. Higher than the tower, so there is nothing to see but the field and the sky
  {const X=H+1,Z0=-24,Z1=350,Y=MAP.edge,k=[.0075,.0075,.0085],k2=[.0028,.0028,.0034],B=new Mesh;solid(-X-4,-3,Z0-4,-X,Y,Z1+4);solid(X,-3,Z0-4,X+4,Y,Z1+4);solid(-X-4,-3,Z0-4,X+4,Y,Z0);solid(-X-4,-3,Z1,X+4,Y,Z1+4);
    for(const s of[-1,1])B.box(s*X,-1,Z0-4,s*(X+4),Y,Z1+4,k,22);B.box(-X-4,-1,Z0-4,X+4,Y,Z0,k,22).box(-X-4,-1,Z1,X+4,Y,Z1+4,k,22);
    // ribs, a heavy foot and a lip on top give the eye something to measure them by
    for(let z=Z0+11;z<Z1;z+=22)for(const s of[-1,1])B.box(s*(X-1.1),-1,z-1.4,s*X,Y,z+1.4,k2,22);for(let x=-X+10.8;x<X;x+=21.7){B.box(x-1.4,-1,Z0,x+1.4,Y,Z0+1.1,k2,22);B.box(x-1.4,-1,Z1-1.1,x+1.4,Y,Z1,k2,22)}
    for(const[y0,y1,d]of[[-1,2.4,.7],[Y-3,Y+1,1.8]]){for(const s of[-1,1])B.box(s*(X-d),y0,Z0,s*(X+4.2),y1,Z1,k2,22);B.box(-X-4,y0,Z0-4.2,X+4,y1,Z0+d,k2,22).box(-X-4,y0,Z1-d,X+4,y1,Z1+4.2,k2,22)}WORLD.edge=later(B,1);WORLD.edge.far=true}
  const W=new Mesh;
  // slots the walls sleep in, and the plates around them
  for(const w of WALLS){const a=MAP.wallW/2,t=MAP.wallT/2;for(const s of[-1,1]){W.box(w.x-a-.5,-.05,w.z+s*(t+.05),w.x+a+.5,.05,w.z+s*(t+.55),steel,4);W.box(w.x+s*(a+.05),-.05,w.z-t-.05,w.x+s*(a+.5),.05,w.z+t+.05,steel,4)}W.box(w.x-a-.05,-.05,w.z-t-.05,w.x+a+.05,.012,w.z+t+.05,blk);for(let i=0;i<12;i++)W.quad([w.x-a+i*2,.053,w.z+t+.12],[w.x-a+i*2+.5,.053,w.z+t+.46],[w.x-a+i*2+1.3,.053,w.z+t+.46],[w.x-a+i*2+.8,.053,w.z+t+.12],yel);
    // a trodden path from the pad to the wall, so runners see which wall a pad belongs to
    const p=w.pad;W.box(p[0]-1.25,-.05,p[2]-1.25,p[0]+1.25,.035,p[2]+1.25,dk,4);W.quad([p[0]-.12,.02,p[2]-1.3],[p[0]+.12,.02,p[2]-1.3],[p[0]+.12,.02,w.z+t+.6],[p[0]-.12,.02,w.z+t+.6],yel);w.b=solid(w.x-a,-12,w.z-t,w.x+a,-.02,w.z+t);w.b.wall=w}
  // ---- the bunker the runners start in
  {const z0=318,z1=337,x=17;W.box(-x,0,z1-.5,x,3.4,z1,con,4).box(-x,0,z0,-x+.5,3.4,z1,con,4).box(x-.5,0,z0,x,3.4,z1,con,4).box(-x-.4,3.4,z0-.6,x+.4,4.0,z1+.4,con,4).box(-x,GATE.h,z0,x,3.4,z0+.5,con,4).box(-x-.4,4.0,z0-.6,x+.4,4.25,z0-.2,dk,4);
    for(let i=0;i<5;i++){const u=-x+i*x/2;W.box(u-.45,0,z0-.05,u+.45,3.4,z0+.55,con,4);solid(u-.45,0,z0-.05,u+.45,3.4,z0+.55)}
    solid(-x,0,z1-.5,x,3.4,z1);solid(-x,0,z0,-x+.5,3.4,z1);solid(x-.5,0,z0,x,3.4,z1);solid(-x-.4,3.4,z0-.6,x+.4,4.25,z1+.4);solid(-x,GATE.h,z0,x,3.4,z0+.5);W.box(-x+.5,-.05,z0+.5,x-.5,.02,z1-.5,bed,4);
    for(const u of[-11,0,11]){W.box(u-1.2,3.30,327.7,u+1.2,3.38,328.1,[1,.80,.55],11);R.lights.push({p:[u,3.0,327.9],r:12,c:[1.5,1.15,.75]})}for(let i=0;i<4;i++)W.box(-13.5+i*7.5,.02,z1-1.3,-9+i*7.5,.48,z1-.7,c(0x6b4f33),8);for(let i=0;i<4;i++)solid(-13.5+i*7.5,0,z1-1.3,-9+i*7.5,.48,z1-.7,'wood');
    GATE.b=solid(-x,0,z0+.12,x,GATE.h,z0+.38,'metal');signs.push({t:'Runners',m:mm(mT(0,3.70,z0-.62),mY(Math.PI)),h:.42,col:'#f3e6c8',bg:'rgba(0,0,0,0)'},{t:'Reach the green light under the tower',m:mm(mT(0,2.98,z0+.52)),h:.34,col:'#f3e6c8',bg:'rgba(0,0,0,0)'})}
  // ---- the tower: a shaft of concrete, 60 m, and the way in under a roof the sniper cannot see through
  {const Y=MAP.roof,q=6;W.box(-q,5.6,-q,q,Y-2.4,q,con,4).box(-q,0,-q,-q+.6,5.6,q,con,4).box(q-.6,0,-q,q,5.6,q,con,4).box(-q,0,-q,q,5.6,-q+.6,con,4).box(-q,0,q-.6,-2.6,5.6,q,con,4).box(2.6,0,q-.6,q,5.6,q,con,4).box(-2.6,3.7,q-.6,2.6,5.6,q,con,4);
    solid(-q,5.2,-q,q,Y-2.4,q);solid(-q,0,-q,-q+.6,5.6,q);solid(q-.6,0,-q,q,5.6,q);solid(-q,0,-q,q,5.6,-q+.6);solid(-q,0,q-.6,-2.6,5.6,q);solid(2.6,0,q-.6,q,5.6,q);solid(-2.6,3.7,q-.6,2.6,5.6,q);
    for(const s of[-1,1]){W.box(s*7,0,q,s*7.5,5.2,17,con,4);solid(s*7,0,q,s*7.5,5.2,17);for(let i=0;i<5;i++)W.box(s*q,8+i*10,-1.1,s*(q+.05),9.6+i*10,1.1,[.02,.025,.03],14).box(s*(q+.0),7.7+i*10,-1.3,s*(q+.14),7.95+i*10,1.3,con,4)}
    for(let i=0;i<5;i++)W.box(-.9,10+i*10,q,.9,11.7+i*10,q+.05,[.02,.025,.03],14).box(-1.1,9.7+i*10,q,1.1,9.95+i*10,q+.14,con,4);for(let i=1;i<6;i++)W.box(-q-.08,i*10-.2+5,-q-.08,q+.08,i*10+.15+5,q+.08,dk,4);
    W.box(-7.8,5.2,q,7.8,5.7,17.4,con,4);solid(-7.8,5.2,q,7.8,5.7,17.4);W.box(-7.8,5.12,17.2,7.8,5.2,17.4,[.12,1,.42],11).box(-7,-.05,q-.6,7,.03,17,bed,4).box(-q+.6,-.05,-q+.6,q-.6,.03,q-.6,bed,4);for(const s of[-1,1])W.box(s*7.02,.0,16.94,s*6.90,5.12,17.02,[.12,1,.42],11);
    R.lights.push({p:[0,4.6,15],r:16,c:[.35,2.3,1.0]},{p:[0,4.2,0],r:12,c:[.9,1.3,1.0]});signs.push({t:'Safe',m:mm(mT(0,4.45,q+.03)),h:.75,col:'#9df5bd',bg:'rgba(0,0,0,0)'},{t:'Safe',m:mm(mT(0,6.6,17.42)),h:1.7,col:'#9df5bd',bg:'rgba(10,30,18,.92)'});
    // the nest on top. The sill is low, so the rifle can point steeply down
    for(let i=0;i<4;i++)W.box(-q-.5*i,Y-2.4+.45*i,-q-.5*i,q+.5*i,Y-1.95+.45*i,q+.5*i,con,4);const n=8;W.box(-n,Y-.6,-n,n,Y,n,c(0x7d7468),4);solid(-n,Y-2.4,-n,n,Y,n);
    for(const s of[-1,1]){W.box(-n,Y,s*(n-.18),n,Y+.86,s*n,con,4).box(s*(n-.18),Y,-n,s*n,Y+.86,n,con,4).box(-n,Y+.86,s*(n-.24),n,Y+.92,s*(n+.06),c(0x5a4331),8).box(s*(n-.24),Y+.86,-n,s*(n+.06),Y+.92,n,c(0x5a4331),8);solid(-n,Y,s*(n-.18),n,Y+.92,s*n);solid(s*(n-.18),Y,-n,s*n,Y+.92,n);const g=solid(-n-1,Y+.92,s*(n-.12),n+1,Y+6,s*(n+1));g.ghost=1;solid(s*(n-.12),Y+.92,-n-1,s*(n+1),Y+6,n+1).ghost=1;for(const u of[-1,1]){W.box(s*(n-.35),Y,u*(n-.35),s*n,Y+3.2,u*n,con,4);solid(s*(n-.35),Y,u*(n-.35),s*n,Y+3.2,u*n)}}
    W.box(-n-1,Y+3.2,-n-1,n+1,Y+3.55,n+1,c(0x4b4e51),4);solid(-n-1,Y+3.2,-n-1,n+1,Y+3.55,n+1);W.lathe([[.09,0],[.07,4],[.02,6]],6,steel,0,0,[5.5,Y+3.55,-5.5]).lathe([[0,-.18],[.16,-.1],[.16,.1],[0,.18]],8,[1,.08,.05],11,0,[5.5,Y+9.6,-5.5]);
    // a table, a crate of magazines, a stool, a lamp
    W.box(-6.6,Y+.74,-6.9,-3.4,Y+.80,-5.5,c(0x6b4f33),8);for(const a of[-6.5,-3.6])for(const b of[-6.8,-5.7])W.box(a,Y,b,a+.1,Y+.74,b+.1,c(0x6b4f33),8);solid(-6.6,Y+.70,-6.9,-3.4,Y+.80,-5.5,'wood');W.box(-6.2,Y+.80,-6.6,-5.4,Y+1.02,-6.0,c(0x4c5a37)).box(-4.6,Y+.80,-6.5,-4.1,Y+1.0,-6.1,c(0x3b3f33));W.box(-.9,Y+3.10,-.12,.9,Y+3.18,.12,[1,.74,.45],11);R.lights.push({p:[0,Y+2.8,0],r:11,c:[.9,.62,.36],n:1})}
  // how far it is from the tower, for the sniper
  for(let z=50;z<=300;z+=50)for(const s of[-1,1]){W.box(s*57-2.1,2.2,z-.06,s*57+2.1,4.6,z+.06,c(0x2b3a37));for(const u of[-1.6,1.6])W.box(s*57+u-.08,0,z-.06,s*57+u+.08,2.2,z+.06,c(0x4a4f52));signs.push({t:String(z),m:mm(mT(s*57,3.4,z-.08),mY(Math.PI)),h:2.0,col:'#f3e6c8',bg:'rgba(0,0,0,0)'})}
  // dry tufts, more of them near the edges
  let q=11;const rr=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<2600;i++){const x=(rr()*2-1)*63,z=18+rr()*296,near=WALLS.some(w=>Math.abs(z-w.z)<1.6&&Math.abs(x-w.x)<13||Math.hypot(x-w.pad[0],z-w.pad[2])<2);if(near)continue;const h=.10+rr()*.22,a=rr()*TAU,k=mix3([.19,.17,.06],[.10,.13,.04],rr());for(let b=0;b<3;b++){const t=a+b*2.1,dx=Math.cos(t),dz=Math.sin(t),l=.04+rr()*.08;W.tri([x-dz*.018,0,z+dx*.018],[x+dz*.018,0,z-dx*.018],[x+dx*l,h,z+dz*l],[0,1,0],[0,1,0],[0,1,0],k)}}
  for(let i=0;i<26;i++){const x=(rr()*2-1)*62,z=40+rr()*270,s=.06+rr()*.14;W.lathe([[0,-.05],[s*1.2,0],[s,s*.55],[0,s*.8]],6,[.21,.20,.18],12,0,[x,0,z],1+rr()*.6)}
  WORLD.field=later(W,0);
  // the giant wall, one mesh for all of them. y 0 is its foot
  {const w=MAP.wallW/2,h=MAP.wallH,t=MAP.wallT/2,m=new Mesh().box(-w,-.3,-t,w,h,t,c(0xa39d92),4);for(let i=0;i<=6;i++)m.box(-w+i*4-.18,0,-t-.08,-w+i*4+.18,h-.5,t+.08,c(0x6b6a68),4);m.box(-w-.05,h-.55,-t-.1,w+.05,h+.06,t+.1,c(0x55585b),4).box(-w,h-.40,t+.1,w,h-.28,t+.13,[1,.62,.16],11).box(-w,h-.40,-t-.13,w,h-.28,-t-.1,[1,.62,.16],11);for(let i=0;i<24;i++)for(const s of[-1,1])m.quad([-w+i,.15,s*(t+.005)],[-w+i+.5,.15,s*(t+.005)],[-w+i+.9,.75,s*(t+.005)],[-w+i+.4,.75,s*(t+.005)],i%2?yel:blk);MS.wall=m.done()}
  MS.pad=new Mesh().box(-.85,.03,-.85,.85,.075,.85,c(0x33363a),4).done();MS.padOn=new Mesh().box(-.62,.07,-.62,.62,.09,.62,[1,1,1],0,.0).done();MS.gate=(()=>{const m=new Mesh;for(let i=0;i<11;i++)m.box(-17,i*GATE.h/11+.01,.12,17,(i+1)*GATE.h/11-.01,.36,c(i%2?0x5a6167:0x50575d),0);return m.done()})()}

const BOARDS=[{at:[-4.6,4,.55],t:'Runners',l:[['Left stick','walk. Press it to sprint'],['Pump your arms','sprint faster'],['Right stick','turn. Press it to crouch'],['Green pads','raise a wall for 15 seconds'],['Grip at your belt','take a tool'],['Medkit','pull the lid open, take items'],['Bandage','wrap it round the wound'],['Flashbang','pull the pin, then throw'],['Grip a downed player','drag them'],['Hold Y','menu and settings']]},
  {at:[4.6,4,-.55],t:'Sniper',l:[['Right trigger','fire'],['Left grip','hold the front of the rifle'],['Left trigger','hold your breath'],['Right stick up, down','scope zoom'],['X and Y','set the scope distance'],['A','drop the magazine'],['Left grip at belt','take a new magazine'],['Handle at the back','pull it to load'],['Signs on the field','distance in meters'],['Hold Y','menu and settings']]}];
function buildLobby(){const L=MAP.lobby,sn=[.80,.84,.90],W=new Mesh,[ex,ez]=MAP.lift,rust=c(0x7a4a34),st=c(0x4a5057),dk=c(0x26292d);let q=5;const rr=()=>(q=(q*16807)%2147483647)/2147483647;
  const G=new Mesh,hgt=(x,z)=>{const d=Math.max(0,Math.hypot(x,z-L)-44);return .012*d*d/(1+d*.02)*(.55+.45*Math.sin(x*.06+1)*Math.cos(z*.05))+.20*sm(clamp(d/10,0,1))*Math.sin(x*.3)*Math.sin(z*.27)},N=(x,z)=>norm([hgt(x-1,z)-hgt(x+1,z),2,hgt(x,z-1)-hgt(x,z+1)]);
  for(let i=-16;i<16;i++)for(let j=-16;j<16;j++){const s=12,Q=[[i*s,j*s+L],[i*s+s,j*s+L],[i*s+s,j*s+s+L],[i*s,j*s+s+L]],P=Q.map(([x,z])=>[x,hgt(x,z),z]),n=Q.map(([x,z])=>N(x,z));G.tri(P[0],P[2],P[1],n[0],n[2],n[1],sn,0,21).tri(P[0],P[3],P[2],n[0],n[3],n[2],sn,0,21)}WORLD.snow=later(G,1);
  solid(-200,-3,L-200,200,0,L+200,'snow');for(let i=0;i<28;i++){const a=i/28*TAU,x=Math.cos(a)*50,z=L+Math.sin(a)*50;solid(x-6.5,0,z-6.5,x+6.5,12,z+6.5).ghost=1}
  // pines, a ring of them, heavier with snow toward the top
  for(let i=0;i<90;i++){const a=rr()*TAU,r=i<14?22+rr()*20:46+rr()*70,x=Math.cos(a)*r,z=L+Math.sin(a)*r;if(Math.abs(x)<9&&z>L-30)continue;const y=hgt(x,z)-.1,h=4+rr()*7,w=h*.23;W.lathe([[h*.028,0],[h*.02,h*.35]],6,c(0x4a3728),8,0,[x,y,z]);for(let k=0;k<4;k++){const b=h*(.16+k*.20),R0=w*(1-k*.21);W.lathe([[0,b+.02],[R0,b],[R0*.93,b+h*.03],[R0*.18,b+h*.30]],8,[.030,.062,.042],0,0,[x,y,z]).lathe([[R0*.80,b+h*.072],[R0*.16,b+h*.315],[0,b+h*.33]],8,[.70,.75,.82],0,0,[x,y+.02,z])}if(r<46)solid(x-.25,0,z-.25,x+.25,h,z+.25,'wood')}
  for(let i=0;i<22;i++){const a=i/22*TAU+rr()*.2,r=300+rr()*90,h=55+rr()*85,x=Math.cos(a)*r,z=L+Math.sin(a)*r,s=60+rr()*50,k=.8+rr()*.2;W.lathe([[s,-12],[s*.62,h*.35],[s*.30,h*.72],[0,h]],6,[.34*k,.40*k,.50*k],0,0,[x,0,z]).lathe([[s*.36,h*.62],[s*.29,h*.735],[0,h*1.01]],6,[.74,.79,.88],0,0,[x,.6,z])}
  // ---- the elevator: a freight lift with room for everybody, standing alone in the snow
  const a=5,h=5.2;W.box(ex-a-.4,-.1,ez-a-.4,ex+a+.4,.16,ez+a+.4,st,4).box(ex-a,.16,ez-a,ex+a,.20,ez+a,dk,4);solid(ex-a-.4,-1,ez-a-.4,ex+a+.4,.20,ez+a+.4,'metal');for(let i=0;i<9;i++)for(let j=0;j<9;j++)W.box(ex-a+.35+i*1.1,.20,ez-a+.35+j*1.1,ex-a+.95+i*1.1,.212,ez-a+.42+j*1.1,st);
  for(const s of[-1,1])for(const u of[-1,1]){W.box(ex+s*a-.22,.16,ez+u*a-.22,ex+s*a+.22,h,ez+u*a+.22,rust);solid(ex+s*a-.22,0,ez+u*a-.22,ex+s*a+.22,h,ez+u*a+.22,'metal')}
  for(const y of[h-.35,.95]){W.box(ex-a,y,ez-a-.12,ex+a,y+.30,ez-a+.12,rust);for(const s of[-1,1])W.box(ex+s*a-.12,y,ez-a,ex+s*a+.12,y+.30,ez+a,rust)}W.box(ex-a,h-.35,ez+a-.12,ex+a,h-.05,ez+a+.12,rust);
  // bars instead of walls, so the snow stays in view
  for(let i=1;i<20;i++){const t=-a+i*a/10;W.box(ex+t-.025,.16,ez-a-.03,ex+t+.025,h-.3,ez-a+.03,st);for(const s of[-1,1])W.box(ex+s*a-.03,.16,ez+t-.025,ex+s*a+.03,h-.3,ez+t+.025,st)}solid(ex-a,0,ez-a-.1,ex+a,h,ez-a+.1,'metal');for(const s of[-1,1])solid(ex+s*a-.1,0,ez-a,ex+s*a+.1,h,ez+a,'metal');
  W.box(ex-a-.5,h,ez-a-.5,ex+a+.5,h+.22,ez+a+.5,st,4).box(ex-a-.5,h+.22,ez-a-.5,ex+a+.5,h+.40,ez+a+.5,sn,21);for(const s of[-1,1])W.box(ex+s*2.2-.15,h+.2,ez-.9,ex+s*2.2+.15,h+2.6,ez+.9,rust);W.put(mm(mT(ex,h+1.9,ez),mZ(Math.PI/2)),new Mesh().lathe([[0,-1.7],[.35,-1.7],[.35,-.5],[1.0,-.5],[1.0,-.38],[.82,-.38],[.82,.38],[1.0,.38],[1.0,.5],[.35,.5],[.35,1.7],[0,1.7]],18,st));for(const u of[-.7,.7])W.box(ex-.04+u*.2,.2+h,ez+u-.04,ex+.04+u*.2,h+1.9,ez+u+.04,dk);
  for(const s of[-1,1]){W.box(ex+s*2.6-.8,h-.42,ez-.10,ex+s*2.6+.8,h-.34,ez+.10,[1,.78,.50],11);R.lights.push({p:[ex+s*2.6,h-.7,ez],r:13,c:[1.7,1.25,.75]})}
  signs.push({t:'Elevator to the island',m:mm(mT(ex,h-.05+.85,ez+a+.52)),h:.72,col:'#ffe9c4',bg:'rgba(28,24,22,.95)'});
  for(const s of[-1,1])for(const z of[12,0,-6])lampPost(W,s*7.5,L+z);
  // a trodden path from where you arrive to the lift, benches, and crates half under the snow
  W.box(-1.8,-.05,L-6.5,1.8,.018,L+20,[.52,.56,.63],21);for(const[x,z,r]of[[-13,4,.4],[13.5,6,-.5],[-14,-9,1.2]]){W.put(mm(mT(x,0,L+z),mY(r)),new Mesh().box(-1,.40,-.22,1,.47,.22,c(0x6b4a30),8).box(-.85,0,-.2,-.72,.40,.2,st).box(.72,0,-.2,.85,.40,.2,st).box(-.98,.47,-.20,.98,.53,.20,sn,21));solid(x-.8,0,L+z-.5,x+.8,.5,L+z+.5,'wood')}for(const[x,z,s]of[[8.6,-15,1],[9.9,-14.2,.7],[-9.4,-16,1.1]]){W.box(x-s/2,0,L+z-s/2,x+s/2,s,L+z+s/2,c(0x7b5a3a),8).box(x-s/2-.02,s,L+z-s/2-.02,x+s/2+.02,s+.1,L+z+s/2+.02,sn,21);solid(x-s/2,0,L+z-s/2,x+s/2,s,L+z+s/2,'wood')}
  // two boards beside the path tell how to play
  for(const b of BOARDS){const[x,z,r]=b.at,m=mm(mT(x,0,L+z),mY(r));W.put(m,new Mesh().box(-1.55,.75,-.05,1.55,2.75,0,c(0x5a4331),8).box(-1.62,2.75,-.12,1.62,2.86,.10,sn,21).box(-1.45,0,-.05,-1.30,.75,0,c(0x4a3728),8).box(1.30,0,-.05,1.45,.75,0,c(0x4a3728),8));solid(x-1,0,L+z-.7,x+1,2.8,L+z+.7,'wood');b.m=m2(m,mT(0,1.75,.012));
    b.tex=canvasTex(900,580,(q,w,h)=>{q.fillStyle='#e9d9b4';q.fillRect(0,0,w,h);q.fillStyle='#16211f';q.font='800 60px Rubik,system-ui,sans-serif';q.fillText(b.t,36,74);b.l.forEach(([k,v],i)=>{const y=128+i*48;q.font='700 29px Rubik,system-ui,sans-serif';q.fillStyle='#a33d1f';q.fillText(k,36,y);q.font='500 29px Rubik,system-ui,sans-serif';q.fillStyle='#16211f';q.fillText(v,330,y)})})}
  WORLD.lobby=later(W,0);
  MS.ldoor=(()=>{const m=new Mesh;for(let i=0;i<10;i++)m.box(i*.5,0,-.04,i*.5+.06,4.7,.04,st);for(const y of[0,1.2,2.4,3.6,4.6])m.box(0,y,-.05,5,y+.09,.05,rust);return m.done()})();
  MS.flake=new Mesh().lathe([[0,-1],[1,0],[0,1]],4,[1,1,1],0,.25).done();MS.flake.far=true}
const inLift=p=>Math.abs(p[0]-MAP.lift[0])<4.9&&Math.abs(p[2]-MAP.lift[1])<4.9&&p[1]<3,inLobby=p=>p[2]<-500,isSafe=p=>p[2]<MAP.safeZ&&p[2]>-7&&Math.abs(p[0])<7.4&&p[1]<4.5&&p[1]>-2;

// the sky of a round. Night here is a bright moon, so runners can be seen, just not easily
const TODS=[260,430,600,820,1010,1430,1500,1570],isNight=t=>t>=1200;
function skyNow(){const e=skyOld();if(vr.lobbyAir){e.sd=norm([.45,.42,.55]);e.sc=[.95,.98,1.10];e.au=[.44,.50,.62];e.ag=[.36,.38,.44];e.zn=[.26,.33,.44];e.hz=[.60,.66,.74];e.fog=[.60,.66,.74];e.dk=[.10,.08,.06];e.night=.55;e.stars=0;e.cl=1}else if(!e.day){e.sc=mul(e.sc,1.9);e.au=mul(e.au,1.75);e.ag=mul(e.ag,1.6)}return e}

// ---------- the walls ----------
function raiseWall(i,t=0){const w=WALLS[i];if(!w||w.t>=0&&w.t<WALLEND+MAP.rest)return false;w.t=t;Snd.hit('rumble',[w.x,1,w.z],1,140);return true}
function resetWalls(){for(const w of WALLS){w.t=-1;w.h=0;w.b.y0=-12;w.b.y1=-.02}GATE.t=-1;GATE.b.y0=0;GATE.b.y1=GATE.h}
function stepWalls(dt){for(const w of WALLS){if(w.t<0)continue;const o=w.t;w.t+=dt;w.h=wallAt(w.t);w.b.y1=w.h>.02?w.h:-.02;w.b.y0=w.b.y1-12;if(o<MAP.up+MAP.hold&&w.t>=MAP.up+MAP.hold)Snd.hit('rumble',[w.x,1,w.z],.7,120);if(w.h>.1&&w.h<MAP.wallH&&Math.random()<dt*14)dust([w.x+rnd(-12,12),.1,w.z+(Math.random()<.5?-.9:.9)],w.t<2?1:.5);if(w.t>WALLEND+MAP.rest)w.t=-1}
  if(GATE.t>=0){GATE.t+=dt;const k=clamp(GATE.t/2.2,0,1);GATE.b.y1=GATE.h*(1-k)-.02;GATE.b.y0=GATE.b.y1-GATE.h}}
const padReady=w=>w.t<0;
function drawMap(E,night){if(inLobby(E)){draw(WORLD.snow,MS.ident);draw(WORLD.lobby,MS.ident);const[x,z]=MAP.lift,o=(1-sm(DOOR.k))*4.7;draw(MS.ldoor,mT(x-5-o,.2,z+5.05));draw(MS.ldoor,mm(mT(x+5+o,.2,z+5.05),mY(Math.PI)));
    // snow in the air: a box of flakes that moves with you
    for(let i=0;i<340;i++){const f=(i*.61803)%1,g=(i*.7548)%1,k=(i*.5698)%1,B=26,y=((k*14-T*(.75+f*.5))%14+14)%14,sx=Math.sin(T*.7+i)*.4,px=((f*B+sx-E[0])%B+B)%B-B/2+E[0],pz=((g*B+T*.35-E[2])%B+B)%B-B/2+E[2];if(inLift([px,0,pz])||Math.abs(px-E[0])+Math.abs(pz-E[2])<.8)continue;const s=.016+.018*f;draw(MS.flake,mm(mT(px,y,pz),mS(s,s,s)),WHITE)}}
  else{draw(WORLD.ground,MS.ident);draw(WORLD.edge,MS.ident);draw(WORLD.field,MS.ident);for(const w of WALLS){if(w.h>.02)draw(MS.wall,mT(w.x,w.h-MAP.wallH,w.z));const r=padReady(w),M=mT(w.pad[0],w.t>=0&&w.t<1?-.035:0,w.pad[2]);draw(MS.pad,M);draw(MS.padOn,M,r?[.10,.95,.40]:[.95,.20,.08],r?.55+.35*night+.25*Math.sin(T*3):.35)}if(GATE.b.y1>0)draw(MS.gate,mT(0,GATE.b.y1-GATE.h,318))}}
