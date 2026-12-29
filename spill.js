'use strict';
// What falls out of a body: organs that can be picked up, a rope of gut, and small bits of flesh.
// Everyone works this out alone from the same cuts. An organ is one of the loose pieces (gore.js) under a name everyone knows: owner:o:organ.
// a.wnd.gone: the organs that are not in there any more. The wound list goes from a person to the body they leave, and this goes with it

// name: [seen as (SHAPES), radius on the floor, how big it is drawn]
const LOOSE={heart:.040,brain:.052,liver:.040,'left lung':.042,'right lung':.042,stomach:.040,kidney:.018},ORGMAX=10,ROPES=5,ROPEN=15,ROPEL=.044;
let ropes=[],gibs=[];
function buildOrgans(){const W0=5.01,blob=(r,nu,nv,k,f)=>new Mesh().surf(nu,nv,(u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI,d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)],s=f?f(d):1;return Array.isArray(s)?s:[d[0]*r[0]*s,d[1]*r[1]*s,d[2]*r[2]*s]},k,W0),pipe=(m,P,r,k)=>{for(let i=0;i+1<P.length;i++){const d=sub(P[i+1],P[i]),l=len(d);m.put(along(P[i],d),new Mesh().lathe([[r,0],[r*1.05,l*.5],[r*(i+2===P.length?.92:1),l]],8,k,W0))}return m},O={};
  // heart: broad above, pointed below, a groove down the front, and the cut ends of the big vessels
  O.heart=blob([.042,.052,.038],16,12,[.34,.030,.026],d=>{const y=d[1],w=y<0?1-.42*y*y:1+.06*y;return[d[0]*.042*w+(y<0?-.012*y*y:0),y*.052,d[2]*.038*w*(1-.12*Math.exp(-((d[0]*.8+y*.45)**2)/.010))]});pipe(O.heart,[[.004,.040,0],[.008,.066,0],[.026,.078,.004]],.0125,[.46,.20,.17]);pipe(O.heart,[[-.016,.036,.006],[-.022,.066,.010]],.010,[.20,.045,.080]);pipe(O.heart,[[.018,.030,.014],[.030,.052,.020]],.0075,[.46,.19,.16]);
  // brain: two halves with folds, and the stem below
  O.brain=blob([.056,.050,.068],26,20,[.55,.33,.29],d=>{const g=Math.exp(-((d[0]/.12)**2))*(d[1]>-.5?1:0),q=Math.sin(d[0]*19+Math.sin(d[2]*13)*2.2)*Math.sin(d[2]*17+Math.sin(d[1]*15+d[0]*6)*2);return 1-.20*g+.055*q*(1-g)-.10*Math.max(0,-d[1])});pipe(O.brain,[[0,-.036,.022],[0,-.062,.030]],.011,[.52,.34,.29]);
  O.liver=blob([.082,.044,.052],16,10,[.20,.036,.022],d=>[d[0]*.082,d[1]*.044*(1+.35*d[0])*(d[1]<0?.55:1),d[2]*.052*(1+.18*d[0])*(1-.12*Math.exp(-(((d[0]+.25)/.10)**2)))]);
  O.stomach=blob([.040,.058,.036],14,12,[.52,.23,.18],d=>[d[0]*.040*(1+.25*d[1])+.020*d[1]*d[1],d[1]*.058,d[2]*.036*(1+.25*d[1])]);pipe(O.stomach,[[.018,.050,0],[.014,.078,0]],.009,[.50,.20,.16]);
  for(const s of[-1,1])O[s<0?'left lung':'right lung']=blob([.050,.090,.062],14,12,[.52,.22,.21],d=>[d[0]*.050*(d[0]*s<0?.55:1)*(1-.28*Math.max(0,d[1])),d[1]*.090,d[2]*.062*(1-.25*Math.max(0,d[1]))*(1-.13*Math.exp(-(((d[1]+.2+.4*d[2])/.07)**2)))]);
  O.kidney=blob([.020,.036,.018],10,8,[.24,.040,.030],d=>[d[0]*.020-.010*(1-d[1]*d[1]),d[1]*.036,d[2]*.018]);
  for(const k in O)MS['o_'+k]=O[k].done();
  // one length of gut, a little swollen in the middle, so a row of them reads as folds
  MS.gseg=new Mesh().surf(8,5,(u,v)=>{const a=u*TAU,r=.0098+.0034*Math.sin(v*Math.PI);return[Math.cos(a)*r,(v*1.24-.12)*ROPEL,Math.sin(a)*r]},[.43,.165,.135],W0).done();
  MS.gib=blob([.010,.007,.012],6,4,[.27,.020,.017],d=>1+.35*Math.sin(d[0]*5+d[2]*7)).done()}
// a frame at p whose y points along d
function along(p,d){const y=norm(d);let x=cross(y,Math.abs(y[1])<.9?[0,1,0]:[1,0,0]);x=norm(x);return mB(x,y,cross(x,y),p)}
const goneOf=a=>{const L=a.wnd||(a.wnd=[]);return L.gone||(L.gone=new Set)},ownerOf=a=>a===me?Net.id||'me':a.of||a.id;
const goneBits=a=>{let m=0;if(a.wnd&&a.wnd.gone)for(const n of a.wnd.gone)m|=ORGBIT[n]||0;return m};
// organ n leaves the body of a, from where it sits, moving with v
function looseOrgan(a,n,v,at){const g=goneOf(a);if(!LOOSE[n]||g.has(n)||!a.body)return null;const s=SHAPES.find(s=>s[0]===n),i=s[1],M=partX(a,i,s[2][1]);if(!M)return null;g.add(n);const id=ownerOf(a)+':o:'+n,old=pieces.findIndex(p=>p.id===id);if(old>=0)pieces.splice(old,1);const orgs=pieces.filter(p=>p.org);if(orgs.length>=ORGMAX)pieces.splice(pieces.indexOf(orgs[0]),1);
  const q=new Float32Array(M);q[12]=q[13]=q[14]=0;const p=at||pt(M,s[2]);const o={id,org:n,p,q,r:LOOSE[n],L:[{me:MS['o_'+n],m:mT(0,0,0)}],v:v||[0,0,0],w:[rnd(-4,4),rnd(-3,3),rnd(-4,4)],a,t:T+75,b:T+2.5,cut:[0,0,0]};pieces.push(o);return o}
// an organ that somebody holds or let go of, named by its id. It may still be inside the body here
function organById(id){if(typeof id!=='string')return null;const p=pieces.find(p=>p.id===id);if(p)return p;const k=id.lastIndexOf(':o:');if(k<0)return null;const who=id.slice(0,k),n=id.slice(k+3);if(!Object.hasOwn(LOOSE,n))return null;const b=bodies.filter(b=>b.of===who||b.id===who).pop();return b&&openTo(b).some(o=>o.n===n)?looseOrgan(b,n):null}
// which organs of a dead body can be reached through its openings, where they are (p) and where the opening is (q)
function openTo(b){const S0=b.wnd&&b.wnd.sk,L=[];if(!S0)return L;const g0=goneOf(b);for(const i of[0,2,3]){const s=S0[i],cutHere=b.tc&&b.half&&b.tc[0]===i;if(!s||!(s.open||cutHere))continue;for(const[n,j,c0,r]of SHAPES){if(j!==i||!LOOSE[n]||g0.has(n)||L.some(o=>o.n===n))continue;let q=cutHere&&Math.abs(c0[1]-b.tc[1])<r[1]+.05?[c0[0]*.6,b.tc[1],c0[2]*.6]:null;const F=s.f;for(let g=0;g<s.n&&!q;g++){const k=8+g*16;if(F[k+3]===4){const m=mul(add([F[k],F[k+1],F[k+2]],[F[k+4],F[k+5],F[k+6]]),.5);if(dist(c0,m)<.165)q=m}}if(q){const M=partX(b,i,c0[1]);if(M)L.push({n,p:pt(M,c0),q:pt(M,q)})}}}return L}
// for graspable(): the organ a hand at p could take out of a body. The hand has to be right at the opening, or it takes hold of the body
function organNear(p){let b=null;for(const a of bodies){if(!a.body||!a.wnd||dist(a.body[0].m.slice(12,15),p)>2.2)continue;for(const o of openTo(a)){const e=dist(o.q,p),d=dist(o.p,p);if(e<.075&&(!b||d<b.d))b={d,s:e-.09,to:ownerOf(a)+':o:'+o.n}}}return b}

// ---------- when ----------
// cut in two: what the blade passed close to falls out, and the gut unrolls
function spillHalf(a){if(!a.tc||!a.body||goneOf(a).half)return;const[i,y]=a.tc,g=goneOf(a);g.half=1;for(const[n,j,c0,r]of SHAPES)if(j===i&&LOOSE[n]&&Math.abs(c0[1]-y)<r[1]*1.05)looseOrgan(a,n,[rnd(-.7,.7),rnd(.1,.9),rnd(-.7,.7)]);if(i===3||y<.17)ropeFrom(a,i,[0,y-.004,-.030],9,ROPEN);const M=partX(a,i,y);if(M)gibBurst(pt(M,[0,y,0]),[0,.5,0],8)}
// a belly laid open deep enough: a loop of gut slides out
function spillBelly(a,i,p,n,depth){if(depth<.036||!(i===3||p[1]<.13))return;ropeFrom(a,i,add(p,mul(n,.004)),p[1],Math.round(clamp(7+(depth-.036)*300,7,ROPEN-3)))}
// the skull broke under the blow that killed. Called once, when the body is made
function openSkull(b){const L=b.wnd,k=L&&L.skull;if(!k||T-k.t>2.5||(b.cut||0)&1||goneOf(b).skull)return;goneOf(b).skull=1;const s=inkOf(b,0,1),M=partX(b,0,.15);if(!s||!M)return;const t=norm(cross(k.n,Math.abs(k.n[1])<.8?[0,1,0]:[1,0,0])),m=norm(cross(k.n,t)),c0=skinAt(0,[k.p[0],Math.max(.115,k.p[1]),k.p[2]]).p;openAt(s,4,sub(c0,mul(t,.040)),add(c0,mul(t,.040)),m,.020,.05,0,Math.atan2(k.n[0],-k.n[2]));s.open=(s.open||0)+1;for(let i=0;i<16;i++)dab(s,c0[0]+rnd(-.03,.03),c0[1]+rnd(-.03,.02),c0[2]+rnd(-.02,.02),rnd(.010,.024),rnd(.5,.95));
  const at=pt(M,c0),out=norm(dr(M,k.n));splash(at,add(mul(k.d,.8),mul(out,.4)),1.6);gibBurst(at,add(mul(k.d,1.6),mul(out,.8)),9);if(k.big)looseOrgan(b,'brain',add(mul(k.d,1.3),add(mul(out,.8),[0,.7,0])),add(at,mul(out,.02)))}

// ---------- the rope of gut ----------
function ropeFrom(a,i,p,y,n){const L=a.wnd||(a.wnd=[]);if(ropes.some(r=>r.L===L&&r.i===i))return;const M=partX(a,i,y);if(!M)return;const c0=pt(M,p),N=[],O=[];for(let k=0;k<n;k++){const q=add(c0,[rnd(-.004,.004),-k*.002,rnd(-.004,.004)]);N.push(q);O.push([...q])}ropes.push({L,i,p,y,N,O,n0:2,t:T,still:0,a});if(ropes.length>ROPES)ropes.shift()}
function stepRopes(dt){if(!ropes.length)return;const all=fleshy();dt=Math.min(dt,1/50);ropes=ropes.filter(r=>{const a=r.a&&r.a.wnd===r.L&&r.a.body?r.a:r.a=all.find(a=>a.wnd===r.L&&a.body);if(!a)return T-r.t<1;const M=partX(a,r.i,r.y);if(!M)return true;const c0=pt(M,r.p),N=r.N,O=r.O;
    // it slides out over a second and a half, then hangs. Asleep while neither end moves
    const full=N.length,n=Math.min(full,2+((T-r.t)*9|0)),mv=dist(c0,r.c0||[9,9,9]);if(n===full&&mv<.0012&&r.still>40)return true;r.c0=c0;let fast=0;for(let k=1;k<full;k++){const q=N[k],o=O[k];if(k>=n){for(let j=0;j<3;j++)q[j]=o[j]=c0[j];continue}for(let j=0;j<3;j++){const v=clamp((q[j]-o[j])*.985,-.09,.09);o[j]=q[j];q[j]+=v;if(Math.abs(v)>.0006)fast=1}q[1]-=9.8*dt*dt}
    for(let j=0;j<3;j++)N[0][j]=O[0][j]=c0[j];const hx=partX(a,3,.02),hc=hx&&mP(hx);
    for(let it=0;it<4;it++)for(let k=1;k<n;k++){const p=N[k-1],q=N[k],x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],l=Math.hypot(x,y,z)||1e-5,e=(l-ROPEL)/l*(k===1?1:.5);q[0]-=x*e;q[1]-=y*e;q[2]-=z*e;if(k>1){p[0]+=x*e;p[1]+=y*e;p[2]+=z*e}}
    for(let k=1;k<n;k++){const q=N[k];/* outside of the hips */if(hc&&Math.abs(q[1]-hc[1])<.17){const x=q[0]-hc[0],z=q[2]-hc[2],l=Math.hypot(x,z),R=a.st>1||a.rag?.09:.118;if(l<R&&l>1e-4){q[0]+=x/l*(R-l);q[2]+=z/l*(R-l)}}
      let f=-50;for(const b of cellAt(q[0],q[2]))if(q[0]>b.x0&&q[0]<b.x1&&q[2]>b.z0&&q[2]<b.z1&&b.y1<=q[1]+.08&&b.y1>f)f=b.y1;if(q[1]<f+.012){const o=O[k];q[1]=f+.012;o[0]+=(q[0]-o[0])*.5;o[2]+=(q[2]-o[2])*.5;o[1]=q[1];if(!r.m){r.m=1;mark([q[0],f,q[2]],[0,1,0],.07,70)}}}
    r.still=fast?0:r.still+1;return true})}
function drawRopes(){for(const r of ropes){const N=r.N,n=Math.min(N.length,2+((T-r.t)*9|0));let P=N[0];for(let k=1;k<n;k++){const a=N[k-1],q=N[k],d=sub(q,a);if(len(d)<.004)continue;const s=.019*(k<N.length-1?1:.3),w=norm(cross(d,Math.abs(d[1])<.8*len(d)?[0,1,0]:[1,0,0])),b=norm(cross(d,w)),E=add(q,add(mul(w,Math.sin(k*2.1)*s),mul(b,Math.cos(k*2.7)*s*.7))),e=sub(E,P),l=len(e);if(l>.004){const M=along(P,e),u=l/ROPEL;M[4]*=u;M[5]*=u;M[6]*=u;draw(MS.gseg,M,WHITE)}P=E}}}

// ---------- small bits ----------
function gibBurst(p,d,n){for(let i=0;i<n;i++)gibs.push({p:[...p],v:add(d,[rnd(-1.3,1.3),rnd(.2,2),rnd(-1.3,1.3)]),q:rotV([rnd(-3,3),rnd(-3,3),0]),w:[rnd(-9,9),rnd(-9,9),0],s:rnd(.45,1.25),t:T+30});if(gibs.length>40)gibs.splice(0,gibs.length-40)}
function stepGibs(dt){for(const g of gibs){if(g.r)continue;g.v[1]-=9.8*dt;const f=floorAt(g.p[0],g.p[2],g.p[1]+.03);for(let j=0;j<3;j++)g.p[j]+=g.v[j]*dt;if(g.p[1]<f+.006){g.p[1]=f+.005;g.r=1;g.me||mark([g.p[0],f,g.p[2]],[0,1,0],.035*g.s,60)}else if(Math.abs(g.p[0])>HALF||Math.abs(g.p[2])>HALF){g.p[0]=clamp(g.p[0],-HALF,HALF);g.p[2]=clamp(g.p[2],-HALF,HALF);g.v[0]*=-.1;g.v[2]*=-.1}}keep(gibs,g=>g.t>T&&g.p[1]>-3)}
function drawGibs(){for(const g of gibs){const M=q2m(g.q,g.p);for(let k=0;k<11;k++)if(k%4<3)M[k]*=g.s;draw(g.me||MS.gib,M,WHITE)}}
function stepSpill(dt){stepRopes(dt);stepGibs(dt);for(const o of others.values())for(const n of SIDE){const g=o.h&&o.h[n].gr;if(g&&g.kind===2&&typeof g.to==='string'&&g.to.includes(':o:'))organById(g.to)}}
function clearSpill(){ropes=[];gibs=[]}
