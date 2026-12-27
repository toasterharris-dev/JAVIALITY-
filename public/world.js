'use strict';
// Javiality: collision grid, map chunks, and everything outside the old town.
// Same plan units as the main map (0.3 m each). The old town keeps x 0..380, y 0..500.

// ---------- collision grid: boxes are looked up by 8 m cell instead of one long list ----------
let SG=null,qn=0;const GC=8,gk=(i,j)=>(i+512)*1024+j+512,NONE=[];
function buildGrid(){SG=new Map;for(const b of S){b.q=0;const i1=Math.floor((b.x1+.7)/GC),j1=Math.floor((b.z1+.7)/GC);for(let i=Math.floor((b.x0-.7)/GC);i<=i1;i++)for(let j=Math.floor((b.z0-.7)/GC);j<=j1;j++){const k=gk(i,j),l=SG.get(k);l?l.push(b):SG.set(k,[b])}}}
const cellAt=(x,z)=>SG?SG.get(gk(Math.floor(x/GC),Math.floor(z/GC)))||NONE:S;
function boxesIn(x0,z0,x1,z1){if(!SG)return S;const o=[];qn++;for(let i=Math.floor(x0/GC);i<=Math.floor(x1/GC);i++)for(let j=Math.floor(z0/GC);j<=Math.floor(z1/GC);j++)for(const b of SG.get(gk(i,j))||NONE)if(b.q!==qn){b.q=qn;o.push(b)}return o}
// highest floor under a point that is not above y
function floorAt(x,z,y,list,r=0){let h=-50;for(const b of cellAt(x,z))if(b.y1<=y&&b.y1>h&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r&&!b.air)h=b.y1;return h}
function rayWorld(o,d,max){let best=max,hit=null;const test=b=>{let t0=0,t1=best,a=0;for(let k=0;k<3;k++){const l=k===0?b.x0:k===1?b.y0:b.z0,u=k===0?b.x1:k===1?b.y1:b.z1;if(Math.abs(d[k])<1e-9){if(o[k]<l||o[k]>u)return;continue}let i=(l-o[k])/d[k],j=(u-o[k])/d[k];if(i>j){const q=i;i=j;j=q}if(i>t0){t0=i;a=k}if(j<t1)t1=j;if(t0>t1)return}if(t0<best&&t0>0){best=t0;hit={t:t0,b,n:[0,1,2].map(i=>i===a?-Math.sign(d[a]):0)}}};
  if(!SG){for(const b of S)if(!b.air)test(b);return hit}
  qn++;let i=Math.floor(o[0]/GC),j=Math.floor(o[2]/GC);const si=d[0]<0?-1:1,sj=d[2]<0?-1:1,dx=Math.abs(d[0])<1e-9?1e9:GC/Math.abs(d[0]),dz=Math.abs(d[2])<1e-9?1e9:GC/Math.abs(d[2]);let tx=dx>=1e9?1e9:((i+(si>0?1:0))*GC-o[0])/d[0],tz=dz>=1e9?1e9:((j+(sj>0?1:0))*GC-o[2])/d[2];
  for(let n=0;n<260;n++){for(const b of SG.get(gk(i,j))||NONE)if(b.q!==qn){b.q=qn;if(!b.air)test(b)}const t=Math.min(tx,tz);if(t>best)break;if(tx<tz){i+=si;tx+=dx}else{j+=sj;tz+=dz}}return hit}

// ---------- drawing chunks: 72 m squares, skipped when far away or behind you ----------
const CHK=new Map,CU=240;
// small things live in a second mesh per square that is only drawn up close
function chunk(px,py,small){const k=(small?'s':'')+Math.floor(px/CU)+','+Math.floor(py/CU);let m=CHK.get(k);if(!m){CHK.set(k,m=new Mesh);m.far=small?95:340}return m}
let CHL=[];
function finishChunks(){CHL=[...CHK.values()].filter(m=>m.v&&m.v.length).map(m=>{m.done();return boxOf(m)});CHK.clear()}
// the old town is built as one piece; cut it into squares so only what is in view gets drawn
function splitWorld(m,size=26){const P=new Map,d=m.data;for(let o=0;o<d.length;o+=33){const k=Math.floor((d[o]+d[o+11]+d[o+22])/3/size)+','+Math.floor((d[o+2]+d[o+13]+d[o+24])/3/size);let l=P.get(k);if(!l)P.set(k,l=[]);l.push(o)}for(const l of P.values()){const q=new Mesh;q.v=[];for(const o of l)for(let i=0;i<33;i++)q.v.push(d[o+i]);q.done();CHL.push(boxOf(q))}}
function boxOf(m){let a=1e9,b=1e9,c0=-1e9,d=-1e9;for(let i=0;i<m.tris.length;i+=3){a=Math.min(a,m.tris[i]);c0=Math.max(c0,m.tris[i]);b=Math.min(b,m.tris[i+2]);d=Math.max(d,m.tris[i+2])}return{m,far:m.far||340,x0:a,z0:b,x1:c0,z1:d}}
// f: which way you look, flat. Chunks close by are always drawn because their shadows reach you
function drawWorld(E,f){for(const q of CHL){const nx=clamp(E[0],q.x0,q.x1)-E[0],nz=clamp(E[2],q.z0,q.z1)-E[2],d=Math.hypot(nx,nz);if(d>q.far)continue;if(d>30&&f){let v=false;for(const x of[q.x0,q.x1])for(const z of[q.z0,q.z1]){const a=x-E[0],b=z-E[2];if(a*f[0]+b*f[1]>-.25*Math.hypot(a,b)){v=true}}if(!v)continue}draw(q.m,MS.ident)}}

// ---------- the city around the old town ----------
const CITY={x0:-660,y0:-520,x1:1040,y1:1020};
function buildOuter(auto){
  let q=4711;const rr=(a=1,b)=>{q=(q*16807)%2147483647;const v=q/2147483647;return b===undefined?v*a:a+v*(b-a)},pick=l=>l[rr()*l.length|0];
  const O=(px,py,pw,ph,y0,y1,k,m=0,o={})=>{W=chunk(px+pw/2,py+ph/2,o.ghost&&Math.max(pw,ph)<=22&&y1-y0<2.6||y1-y0<.05);B(px,py,pw,ph,y0,y1,k,m,o)},G=(px,py,pw,ph,y0,y1,k,m=0,e=0)=>O(px,py,pw,ph,y0,y1,k,m,{ghost:1,e});
  const cut=(rs,hs)=>{for(const h of hs){const o=[];for(const r of rs){if(h[0]>=r[2]||h[2]<=r[0]||h[1]>=r[3]||h[3]<=r[1]){o.push(r);continue}const x0=Math.max(r[0],h[0]),x1=Math.min(r[2],h[2]);if(r[0]<h[0])o.push([r[0],r[1],h[0],r[3]]);if(r[2]>h[2])o.push([h[2],r[1],r[2],r[3]]);if(r[1]<h[1])o.push([x0,r[1],x1,h[1]]);if(r[3]>h[3])o.push([x0,h[3],x1,r[3]])}rs=o}return rs};
  // one collision box, many drawn pieces
  const slab=(x0,y0,x1,y1,h,k,m)=>{solid(WX(x0),-.6,WZ(y0),WX(x1),h,WZ(y1),'stone');for(let i=Math.floor(x0/CU);i*CU<x1;i++)for(let j=Math.floor(y0/CU);j*CU<y1;j++){const a=Math.max(x0,i*CU),b=Math.max(y0,j*CU),c0=Math.min(x1,i*CU+CU),d=Math.min(y1,j*CU+CU);if(c0-a>.01&&d-b>.01)G(a,b,c0-a,d-b,h-.4,h,k,m)}};
  const grass=c(0x3f4a2c),dirt=c(0x7a6248),pave=c(0x82808a),lot=c(0x46474f);
  // ---- roads
  const HR=[[-640,-500,1020,-456],[-596,-200,976,-170],[-596,140,0,170],[380,140,976,170],[-596,342,0,372],[380,342,976,372],[-596,680,976,710],[-640,956,1020,1000]];
  const VR=[[-640,-456,-596,956],[976,-456,1020,956],[-190,-456,-160,956],[540,-456,570,956],[-420,-170,-394,680],[760,-170,786,680],[175,-456,201,-200],[175,710,201,956]];
  for(const r of HR)slab(...r,.02,K.asph,3);for(const v of VR)for(const r of cut([v],HR))slab(...r,.02,K.asph,3);
  const inAny=(l,x,y,g=3)=>l.some(r=>x>r[0]-g&&x<r[2]+g&&y>r[1]-g&&y<r[3]+g);
  for(const r of HR){const y=(r[1]+r[3])/2,big=r[3]-r[1]>40;for(let x=r[0]+6;x<r[2]-10;x+=26)if(!inAny(VR,x+5,y,16))G(x,y-.5,11,1,.02,.036,K.yel);if(big)for(const o of[-19,19])for(let x=r[0]+20;x<r[2]-60;x+=60)G(x,y+o,60,.7,.02,.036,K.white)}
  for(const r of VR){const x=(r[0]+r[2])/2,big=r[2]-r[0]>40;for(let y=r[1]+6;y<r[3]-10;y+=26)if(!inAny(HR,x,y+5,16))G(x-.5,y,1,11,.02,.036,K.yel);if(big)for(const o of[-19,19])for(let y=r[1]+4;y<r[3]-60;y+=60)G(x+o,y,.7,60,.02,.036,K.white)}
  for(const v of VR.slice(2,4))for(const h of HR.slice(1,7))for(let i=0;i<7;i++){if(v[2]>h[0]&&v[0]<h[2]){G(v[0]+2+i*4,h[1]-9,2,7,.02,.036,K.white);G(v[0]+2+i*4,h[3]+2,2,7,.02,.036,K.white)}}
  // ---- blocks
  const cb=.12,blk=(x,y,w,h,k,m,t=cb)=>slab(x,y,x+w,y+h,t,k,m);
  blk(-596,-456,406,256,lot,3,.02);blk(-160,-456,335,256,pave,4);blk(201,-456,339,256,pave,4);blk(570,-456,406,256,lot,3,.02);
  for(const[y,h]of[[-170,310],[170,172],[372,308]]){blk(-596,y,176,h,grass,13);blk(-394,y,204,h,grass,13);blk(-160,y,160,h,pave,4);blk(380,y,160,h,pave,4)}
  blk(0,-170,380,170,pave,4);blk(0,500,380,180,pave,4);
  blk(570,-170,190,310,lot,3,.02);blk(786,-170,190,310,pave,4);blk(570,170,190,172,grass,13);blk(786,170,190,172,grass,13);blk(570,372,190,308,dirt,13,.02);blk(786,372,190,308,dirt,13,.02);
  blk(-596,710,406,246,grass,13,.02);blk(-160,710,335,246,lot,3,.02);blk(201,710,339,246,pave,4);blk(570,710,406,246,grass,13,.02);
  for(const r of[[-660,-520,1040,-500],[-660,1000,1040,1020],[-660,-500,-640,1000],[1020,-500,1040,1000]])slab(...r,.02,dirt,13);
  // ---- edge of the map: concrete barrier, an unseen wall behind it that bullets ignore, and a skyline
  for(const[x,y,w,h]of[[-660,-520,1700,3],[-660,1017,1700,3],[-660,-517,3,1534],[1037,-517,3,1534]]){solid(WX(x),-1,WZ(y),WX(x+w),1.1,WZ(y+h),'stone');S.push({x0:WX(x),y0:1,z0:WZ(y),x1:WX(x+w),y1:60,z1:WZ(y+h),ty:'stone',air:1});const n=Math.round(Math.max(w,h)/40);for(let i=0;i<n;i++)w>h?G(x+i*w/n+.4,y,w/n-.8,h,0,1.1,K.con,4):G(x,y+i*h/n+.4,w,h/n-.8,0,1.1,K.con,4)}
  for(let i=0;i<72;i++){const s=i%4,w=rr(50,110),d=rr(36,60),h=rr(14,54),t=s<2?rr(-640,980):rr(-500,960),g=rr(14,60),o=[[t,-520-d-g],[t,1020+g],[-660-d-g,t],[1040+g,t]][s];G(o[0],o[1],s<2?w:d,s<2?d:w,-1,h,pick([K.brick2,c(0x6d6a70),K.brick,c(0x857a6c),c(0x5f6672)]),2)}
  // ---- parts
  const wallK=[K.brick,K.brick2,c(0x8a7f74),c(0x6d6a70),c(0x9b8b78),c(0x6b7078),c(0xa08a7c)],glass=c(0x56666e);
  const bld=(x,y,w,h,H,k,o={})=>{O(x,y,w,h,0,H,k,2);G(x-.8,y-.8,w+1.6,h+1.6,H,H+.45,K.con,4);G(x-.5,y-.5,w+1,h+1,3.3,3.55,c(0xa39a96),4);for(let i=1;i*5.4+3.4<H-1;i++)if(i%2)G(x-.35,y-.35,w+.7,h+.7,3.4+i*5.4-.08,3.4+i*5.4+.08,c(0xa39a96),4);
    if(!o.plain){const kk=pick([c(0x2f3138),c(0x3b3a38),c(0x47372f)]);G(x-.3,y-.3,w+.6,h+.6,.1,3.3,kk,4);const n=Math.max(2,w/16|0),m=Math.max(2,h/16|0);for(let i=0;i<n;i++)for(const s of[y-.5,y+h+.3])G(x+2+i*(w-4)/n,s,(w-4)/n-2.4,.2,.5,2.8,glass,15);for(let i=0;i<m;i++)for(const s of[x-.5,x+w+.3])G(s,y+2+i*(h-4)/m,.2,(h-4)/m-2.4,.5,2.8,glass,15);
      if(rr()<.7){const s=rr()<.5,kk2=pick([K.red,K.teal,K.och,K.blue]);for(let i=0;i<3;i++)G(x+6+i*5,s?y-5:y+h,5,5,2.95,3.05,i%2?K.white:kk2)}}
    for(let i=0;i<1+(w*h/1800|0);i++)G(x+rr(4,w-10),y+rr(4,h-8),rr(4,8),rr(3,6),H+.45,H+rr(1.2,2.4),c(0x9a9a9c));if(!o.plain)dressBuilding(x,y,w,h,H,(a,b)=>chunk(a,b,1));W=chunk(x+w/2,y+h/2);if(H>16&&rr()<.5){W.lathe([[.06,H],[.03,H+5]],6,K.steel,0,0,[WX(x+w/2),0,WZ(y+h/2)])}};
  const tree=(px,py,s=1)=>{W=chunk(px,py,1);const x=WX(px),z=WZ(py),leaf=[c(0x5d7a35),c(0x4c6b30),c(0x6f8a3d)];W.lathe([[.17*s,0],[.11*s,1.4*s],[.05*s,3*s]],6,c(0x5a4634),8,0,[x,0,z]);solid(x-.14,0,z-.14,x+.14,2.4*s,z+.14,'wood');for(let i=0;i<4;i++){rr();rr();rr();rr()}crown(x,z,s,px)};
  const lampAt=(x,y,k,h)=>{W=chunk(x,y,1);lamp(x,y,k,h)},signAt=(t,x,y,h0,w,h,yaw,col,k)=>{W=chunk(x,y,1);board(t,x,y,h0,w,h,yaw,col,k)};
  // smooth ramp: thin steps to stand on, one clean wedge to look at. dir: +x -x +y -y is the way up
  const ramp=(x,y,w,h,H,dir,k,m)=>{const n=Math.ceil(H/.07),X=dir[1]==='x',up=dir[0]==='+';for(let i=0;i<n;i++){const t=(up?i:n-1-i)/n,hh=H*(i+1)/n;X?solid(WX(x+w*t),0,WZ(y),WX(x+w*(t+1/n)),hh,WZ(y+h)):solid(WX(x),0,WZ(y+h*t),WX(x+w),hh,WZ(y+h*(t+1/n)))}W=chunk(x+w/2,y+h/2);const a=WX(x),b=WZ(y),d=WX(x+w),e=WZ(y+h),f=(p,q)=>[p,(X?(p===a)!==up:(q===b)!==up)?H:0,q],A=f(a,b),Bb=f(d,b),C=f(d,e),D=f(a,e),z=p=>[p[0],0,p[2]];W.quad(A,Bb,C,D,k,0,m);for(const[p,r]of[[A,Bb],[Bb,C],[C,D],[D,A]])W.quad(p,r,z(r),z(p),k,0,m)};
  const fence=(x,y,w,h)=>{O(x,y,w,h,0,1.1,c(0x9a8468),8)};
  // ---- downtown: rows of buildings with alleys wide enough to drive
  const city=(x,y,w,h,lo,hi,gap=17,sz=66)=>{const nx=Math.max(1,Math.round(w/sz)),ny=Math.max(1,Math.round(h/sz)),cw=w/nx,ch=h/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=x+i*cw+gap/2,b=y+j*ch+gap/2,p=cw-gap,r=ch-gap;if(rr()<.16){for(let n=0;n<3;n++)tree(a+rr(6,p-6),b+rr(6,r-6),rr(.8,1.2));continue}bld(a,b,p,r,rr(lo,hi),pick(wallK))}};
  city(-160,-456,335,256,14,38);city(201,-456,339,256,14,44);city(0,-165,380,150,8,20,17,74);
  city(-158,-168,156,306,7,16);city(-158,172,156,168,7,14);city(-158,374,156,304,7,15);city(382,-168,156,306,8,18);city(382,172,156,168,7,14);city(382,374,156,304,7,16);city(2,520,376,158,7,18,17,74);city(201,712,339,242,7,14,24,82);
  // ---- docks: container lanes, ramps, a long shed
  bld(-570,-440,150,44,8,c(0x5d6670),{plain:1});for(let i=0;i<5;i++)G(-562+i*29,-396,18,.4,.05,4.4,c(0x8a9096));
  const box=(x,y,t,h0=0)=>{const w=t?8:20.5,h=t?20.5:8,k=pick([K.red,K.teal,K.och,K.blue,c(0x5c6b3f),c(0x7b7f86)]);O(x,y,w,h,h0,h0+2.6,k);for(let i=1;i<8;i++)t?G(x-.15,y+i*2.5,8.3,.5,h0+.1,h0+2.5,k.map(v=>v*.72)):G(x+i*2.5,y-.15,.5,8.3,h0+.1,h0+2.5,k.map(v=>v*.72))};
  for(let r=0;r<4;r++)for(let i=0;i<9;i++){if(rr()<.2||i===4)continue;const x=-580+i*42,y=-372+r*42;box(x,y,0);if(rr()<.45)box(x,y,0,2.6)}
  ramp(-400,-440,34,16,2.4,'+x',K.steel,4);O(-366,-440,30,16,0,2.4,K.steel,4);ramp(-336,-440,34,16,2.4,'-x',K.steel,4);
  for(const x of[-300,-230]){G(x,-420,2,2,0,14,K.och);G(x,-240,2,2,0,14,K.och)}G(-300,-422,2,186,13,14,K.och);G(-230,-422,2,186,13,14,K.och);G(-302,-330,76,5,14,15,K.och);
  signAt('Harbor docks',-215,-203,2.8,7,.9,0,'#fff',c(0x24566f));
  // ---- mall and the big car park: open ground for drifting
  bld(590,-444,366,54,8,c(0xb0a596));G(700,-389.5,140,.8,4.2,6.6,c(0x2f3138));sign('Northgate mall',770,-388.4,5.4,1.7,0,'#ffe3d2','rgba(0,0,0,0)');
  for(let r=0;r<2;r++)for(let i=0;i<20;i++)G(600+i*17,-372+r*18,.6,15,.02,.036,K.white);for(let i=0;i<9;i++){W=chunk(610+i*34,-364,1);if(i%3)auto(608+i*34,-364,0,pick([K.red,K.teal,K.white,K.dark,K.blue,K.och]))}
  for(let i=0;i<14;i++){const a=i/14*TAU,x=770+Math.cos(a)*60,y=-272+Math.sin(a)*46;W=chunk(x,y,1);W.lathe([[.17,.02],[.17,.05],[.10,.06],[.02,.62],[0,.63]],8,[.9,.28,.06],0,0,[WX(x),0,WZ(y)])}
  for(const[x,y]of[[640,-320],[900,-320],[640,-225],[900,-225]])lampAt(x,y,[.85,.9,1],8);
  // ---- suburbs: houses with gable roofs, drives and hedges
  const house=(x,y,flip)=>{const k=pick([c(0xb9ad98),c(0x8fa0a3),c(0xa9836a),c(0xc3b8a0),c(0x7f8a70)]),rk=pick([c(0x4a3630),c(0x3c3f47),c(0x5b4438)]);O(x,y,36,26,0,3.1,k,8);W=chunk(x+18,y+13);W.put(mT(WX(x+18),3.1,WZ(y+13)),new Mesh().ext([[-4.5,-.1],[4.5,-.1],[0,2.5]],5.9,.05,rk,8));const f=flip?y-.4:y+26;G(x+15,f,4,.4,.1,2.2,c(0x5b3520),8);for(const a of[4,25])G(x+a,f,7,.4,1,2.2,glass,15);G(x-.4,y+8,.4,7,1,2.2,glass,15);G(x+36,y+8,.4,7,1,2.2,glass,15);G(x+12,flip?y-7:y+26.4,10,6.6,.1,.3,K.con,4);G(x+38,flip?y-24:y,11,50,.1,.135,K.con,4);O(x+26,y+(flip?18:2),3,3,3,6,K.brick,1);W=chunk(x+18,y+13,1);dressHouse(x,y,flip);if(rr()<.45){W=chunk(x+43,y+6,1);auto(x+43.5,y+10,0,pick([K.red,K.teal,K.white,K.dark,K.blue]))}for(let i=0;i<2;i++)tree(x+rr(-6,6),flip?y+34:y-8,rr(.7,1.1))};
  for(const[X,n]of[[-586,3],[-384,3]])for(const Y of[-160,-70,20,82,182,282,384,470,556,624]){if(X===-384&&Y===182)continue;for(let i=0;i<n;i++){const f=(Y===82||Y===282||Y===624)?false:true;if(rr()<.9)house(X+i*(X<-500?56:64),f?Y+26:Y+20,f)}}
  for(const y of[-24,428,524])for(const x of[-592,-390]){fence(x,y+2,x<-500?80:90,.6);fence(x+(x<-500?100:110),y+2,x<-500?68:90,.6)}
  bld(-380,180,60,40,6,c(0x9a5b4d),{plain:1});sign('Westside hall',-350,220.8,4.4,.9,0,'#ffe3d2','#4b2f38');
  // ---- gas station
  O(600,0,60,30,0,4,c(0xb7b2a8),4);G(599,-1,62,32,4,4.4,K.red);G(606,30.2,30,.3,.7,2.8,glass,15);G(642,30.2,8,.3,.05,2.5,glass,15);G(604,60,84,36,4.6,5.2,K.white);G(603.6,59.6,84.8,36.8,4.8,5.05,K.red);for(const[x,y]of[[616,77],[674,77]])O(x,y,2,2,0,4.6,K.steel);for(const x of[632,656]){O(x-1.5,72,3,12,0,.18,K.con,4);O(x-1,76,2,4,.18,1.7,K.red);G(x-1.1,76.6,2.2,2.8,1.1,1.55,[.2,.5,.45],0,.6)}light(646,78,4.2,14,[1,.95,.85],1.8);G(620,64,50,1,4.5,4.6,K.white,0,3);sign('Fuel and go',630,31,3.4,.8,0,'#fff','#a8483f');signAt('Gas',584,120,5,2.6,1.4,Math.PI/2,'#fff',K.red);
  bld(600,-150,130,50,7,c(0x8a7f74));for(let i=0;i<8;i++)G(602+i*16,-98,12,.3,.1,2.2,c(0x5b3520),8);sign('Motel',665,-99,4.4,1.1,0,'#fff','#24566f');
  city(788,-168,186,306,8,20);
  // ---- park and pond
  for(let i=0;i<34;i++)tree(rr(580,970),rr(180,334),rr(.9,1.5));G(820,226,90,60,.12,.15,c(0x0f5a55),9);for(const[x,y]of[[815,220],[915,292],[600,336],[950,180]])lampAt(x,y);
  // ---- dirt track with jumps
  const tyre=(x,y,w,h)=>O(x,y,w,h,0,.9,[.03,.03,.034],7);
  for(const X of[570,786]){tyre(X+52,430,86,3);tyre(X+52,612,86,3);tyre(X+52,433,3,179);tyre(X+135,433,3,179)}
  for(const[x,y]of[[582,470],[930,470]]){ramp(x,y,34,40,1.9,'+y',dirt,13);O(x,y+40,34,14,0,1.9,dirt,13);ramp(x,y+54,34,46,1.9,'-y',dirt,13)}
  ramp(715,520,34,34,1.4,'+y',dirt,13);ramp(715,590,34,34,1.4,'-y',dirt,13);ramp(800,560,34,34,1.4,'-y',dirt,13);ramp(800,490,34,34,1.4,'+y',dirt,13);
  signAt('Dust bowl',773,362,2.4,6,.9,0,'#ffe3d2',c(0x5b2d28));
  // ---- farmland, factory row, airstrip
  for(let i=0;i<40;i++){const x=rr(-580,-210),y=rr(724,940);if(i<16)tree(x,y,rr(.9,1.4));else{W=chunk(x,y,1);W.put(mm(mT(WX(x),.62,WZ(y)),mZ(Math.PI/2)),new Mesh().lathe([[0,-.6],[.62,-.6],[.62,.6],[0,.6]],12,c(0xb08a45),10));solid(WX(x)-.6,0,WZ(y)-.6,WX(x)+.6,1.24,WZ(y)+.6,'wood')}}
  O(-330,740,70,44,0,6,c(0x7c2f26),8);W.put(mT(WX(-295),6,WZ(762)),new Mesh().ext([[-7,-.1],[7,-.1],[0,4]],10.8,.05,c(0x3c3f47),8));G(-306,784,22,.4,.05,4,K.white,8);
  bld(-140,740,120,60,9,c(0x6b7078),{plain:1});bld(20,740,120,60,8,c(0x8a7f74),{plain:1});bld(-140,860,130,60,10,c(0x5d6670),{plain:1});for(const x of[40,64,88]){W=chunk(x,880);W.lathe([[2.4,0],[2.4,7],[2.0,7.6],[0,7.7]],16,c(0x9a9da2),0,0,[WX(x),0,WZ(880)]);solid(WX(x)-2,0,WZ(880)-2,WX(x)+2,7.6,WZ(880)+2)}
  G(590,800,370,60,.02,.05,K.asph,3);for(let x=600;x<940;x+=30)G(x,829,16,2,.05,.066,K.white);for(let i=0;i<8;i++)for(const x of[594,936])G(x,804+i*7,18,3,.05,.066,K.white);bld(600,890,100,44,8,c(0x7b7f86),{plain:1});signAt('Old airfield',773,722,2.4,7,.9,0,'#fff',c(0x24566f));
  // ---- lamps, street trees
  for(let x=-560;x<960;x+=105)for(const y of[-164,674])if(!inAny(VR,x,y))lampAt(x,y);for(let x=-570;x<960;x+=105)for(const y of[176,336])if((x<-20||x>400)&&!inAny(VR,x,y))lampAt(x,y);
  for(let y=-430;y<940;y+=110)for(const x of[-153,533])if(!inAny(HR,x,y))lampAt(x,y);
  for(let y=-380;y<940;y+=110)for(const x of[-196,576])if(!inAny(HR,x,y))tree(x,y,.95);
  dressCity(chunk);
  // ---- new safes, traders and cash machines stand against these walls
  for(const[x,y]of[[-540,-394],[630,-3],[-350,177],[60,803],[661.8,14],[-300,222]])light(x,y,2.8,7,[1,.8,.55],1.3);
}
