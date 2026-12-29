'use strict';
// Player models: grey mannequin, every limb a named part. The same meshes are used to draw and to detect hits.
const LU=.29,LF=.255,LT=.44,LS=.43;
const MS={};
function buildModels(){
  const g=[1,1,1],pf=(a,v)=>{const x=clamp(v,0,1)*(a.length-1),i=Math.min(a.length-2,x|0),t=x-i,s=t*t*(3-2*t);return lerp(a[i],a[i+1],s)};
  const dk=[.34,.34,.36],L8=(...a)=>new Mesh().loft(...a);
  MS.head=L8([[0,.052,.066,-.006],[.014,.064,.082,-.006],[.075,.078,.095],[.19,.082,.1],[.222,.078,.096],[.236,.064,.082]],.018).box(-.081,.130,-.107,.081,.150,-.095).box(-.056,.106,-.1022,-.018,.124,-.096,dk).box(.018,.106,-.1022,.056,.124,-.096,dk).ext([[-.098,.128],[-.124,.082],[-.098,.074]],.0125,.003).box(-.032,.044,-.0975,.032,.050,-.085,dk).box(-.092,.082,-.012,-.078,.136,.026).box(.078,.082,-.012,.092,.136,.026).done();
  MS.neck=L8([[-.03,.046,.05],[.12,.043,.047]],.012,dk).done();
  MS.chest=L8([[-.035,.112,.078],[-.02,.124,.088],[.14,.138,.098],[.30,.166,.112],[.375,.166,.108],[.41,.13,.084]],.022).ext([[-.108,.21],[-.124,.23],[-.126,.325],[-.108,.345]],.068,.005,[1,1,1],0,0,.076).ext([[-.108,.21],[-.124,.23],[-.126,.325],[-.108,.345]],.068,.005,[1,1,1],0,0,-.076).box(-.05,.02,-.103,-.004,.085,-.08).box(.004,.02,-.103,.05,.085,-.08).box(-.05,.095,-.108,-.004,.16,-.08).box(.004,.095,-.108,.05,.16,-.08).done();
  MS.hips=L8([[-.12,.098,.082],[-.10,.128,.096],[.02,.140,.1],[.07,.128,.092],[.10,.108,.078]],.02).box(-.142,.035,-.104,.142,.062,.104,dk).done();
  MS.uarm=L8([[-.055,.046,.048],[-.04,.056,.058],[.10,.054,.056],[.24,.045,.047],[LU-.012,.043,.045]],.013).loft([[LU-.03,.036,.038],[LU+.03,.036,.038]],.01,dk).done();
  MS.farm=L8([[.018,.042,.044],[.032,.047,.049],[.10,.046,.048],[LF-.03,.032,.035],[LF-.004,.029,.032]],.011).done();
  MS.thigh=L8([[-.04,.066,.072],[-.02,.076,.084],[.16,.074,.08],[LT-.05,.057,.064],[LT-.03,.054,.06]],.016).loft([[LT-.045,.045,.05],[LT+.04,.045,.05]],.012,dk).done();
  MS.shin=L8([[.02,.05,.056],[.036,.056,.062,.004],[.17,.056,.064,.012],[LS-.05,.041,.045,.004],[LS-.01,.04,.044]],.013).box(-.04,.0,-.072,.04,.075,-.05).done();
  MS.foot=new Mesh().ext([[.075,-.09],[.078,-.02],[.05,.012],[-.04,.012],[-.09,-.022],[-.175,-.042],[-.19,-.06],[-.19,-.09]],.047,.007).ext([[.08,-.092],[.08,-.074],[-.195,-.074],[-.195,-.092]],.05,.003,dk).done();
  {const pm=new Mesh().loft([[-.012,.021,.030],[-.002,.0215,.034],[.030,.0205,.0415],[.082,.0165,.0455],[.094,.013,.0425]],.0075,g),kn=new Mesh;for(let i=0;i<4;i++)kn.box(-.0135,[.036,.0125,-.0115,-.0345][i]-.0085,-.098,.0135,[.036,.0125,-.0115,-.0345][i]+.0085,-.080);MS.palm=new Mesh().put(mX(-Math.PI/2),pm).put(mT(0,0,0),kn).done()}
  const fs=(L,w,h,tip)=>new Mesh().put(mX(-Math.PI/2),new Mesh().loft([[-.003,w*.92,h*.92],[.003,w,h],[L-.004,w*.95,h*.95],[L+(tip?.002:.001),w*(tip?.72:.88),h*(tip?.74:.88)]],.0032,g)).done();
  MS.f=[fs(.042,.0088,.0094),fs(.027,.0082,.0088),fs(.022,.0076,.0082,1)];MS.th=[fs(.042,.0112,.0118),fs(.033,.0096,.0104,1)];
  const flat=(n,r,k,y,j=.35)=>{const p=Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=r*rnd(1-j,1+j);return[Math.cos(a)*q,y,Math.sin(a)*q]}),m=new Mesh;for(let i=0;i<n;i++)m.tri([0,y,0],p[i],p[(i+1)%n],[0,1,0],[0,1,0],[0,1,0],k);return m};
  // blood on the ground. Red holds how thick it lies there: the shader makes the ragged edge out of that
  {const F=(f,n=1)=>{const m=new Mesh;f(m);m.done();m.film=m.far=true;return m},U=[0,1,0],tri=(m,a,b,c0)=>{for(const p of[a,b,c0])m.v.push(p[0],0,p[1],...U,p[2],0,0,0,5.3)},disc=(m,n,x,z,f,k,rim)=>{for(let i=0;i<n;i++){const A=f(i/n*TAU),B=f((i+1)%n/n*TAU);if(!rim){tri(m,[x,z,k],[x+B[0],z+B[1],0],[x+A[0],z+A[1],0]);continue}const q=(P,t,h)=>[x+P[0]*t,z+P[1]*t,h],a=q(A,rim,k*.8),b=q(B,rim,k*.8),c0=q(B,1,0),d=q(A,1,0);tri(m,[x,z,k],a,b);tri(m,a,d,c0);tri(m,a,c0,b)}};
  MS.blot=[0,1,2,3].map(()=>F(m=>{const p1=rnd(TAU),p2=rnd(TAU),R0=a=>.74+.12*Math.sin(2*a+p1)+.09*Math.sin(3*a+p2)+.06*Math.sin(5*a+p1);disc(m,14,0,0,a=>[Math.cos(a)*R0(a),Math.sin(a)*R0(a)],1,.55);for(let i=0;i<5;i++){const a=rnd(TAU),q=rnd(1.0,1.7),s=rnd(.07,.17),l=rnd(1.2,2.2),c0=Math.cos(a),s0=Math.sin(a);disc(m,5,c0*q,s0*q,b=>{const u=Math.cos(b)*s*l,v=Math.sin(b)*s;return[c0*u-s0*v,s0*u+c0*v]},1.35,0)}}));
  MS.pool=F(m=>disc(m,28,0,0,a=>[Math.cos(a),Math.sin(a)],1.1,.70));
  MS.smear=F(m=>{const X=[-1,-.6,0,.6,1],K=[0,.9,1,.9,0];for(let i=0;i<4;i++)for(const[a,b,e,f]of[[-.5,.5,1,1]]){const p=(j,z,k)=>[X[j],z,K[j]*k];tri(m,p(i,a,e),p(i+1,b,f),p(i+1,a,e));tri(m,p(i,a,e),p(i,b,f),p(i+1,b,f))}});
  // a loop of gut that hangs out of a body cut in two
  {const C=[[-.045,.02,.0],[-.050,-.06,-.012],[-.028,-.125,-.016],[-.002,-.075,-.010],[.004,-.02,.004],[.022,-.07,.010],[.030,-.155,.002],[.052,-.120,-.008],[.056,-.03,-.004],[.050,.02,.004]],at=v=>{const x=clamp(v,0,1)*(C.length-1),i=Math.min(C.length-2,x|0),t=x-i,g=k=>C[clamp(k,0,C.length-1)],a=g(i-1),b=g(i),c0=g(i+1),d=g(i+2);return[0,1,2].map(k=>.5*(2*b[k]+(c0[k]-a[k])*t+(2*a[k]-5*b[k]+4*c0[k]-d[k])*t*t+(3*b[k]-a[k]-3*c0[k]+d[k])*t*t*t))};MS.guts=new Mesh().surf(7,34,(u,v)=>{const p=at(v),d=norm(sub(at(v+.01),at(v-.01))),n=norm(cross([.2,.1,1],d)),b=cross(d,n),r=.0118*(1+.10*Math.sin(v*88)),a=u*TAU;return add(p,add(mul(n,Math.cos(a)*r),mul(b,Math.sin(a)*r)))},[.40,.150,.125],5.01).done()}
  // a foot: ball and toes, then the heel
  MS.fprint=F(m=>{disc(m,12,0,-.105,a=>[Math.cos(a)*.052,Math.sin(a)*(Math.sin(a)<0?.092:.075)],.95,.72);disc(m,9,0,.040,a=>[Math.cos(a)*.040,Math.sin(a)*.042],.8,.68)})}
  // ---- weapons: grip at the origin, blade or head along +y, cutting edge toward -z. The top of every mesh is len in weapons.js, the bottom is tail
  // materials: 8.3 turned wood, 0 smooth leather, 7 cord and rubber, 14 working steel, 15 polished steel
  const M=()=>new Mesh,st=[.30,.31,.34],wood=c(0x8a5a34),ash=c(0xa9794a),dkw=c(0x3a2417),lea=c(0x4a2a1c),blk=c(0x211d1c),brass=c(0xa58c60),iron=[.13,.135,.145],stl=[.50,.52,.55],edg=[.80,.82,.86],WD=8.3;
  // skin: rings of points joined up. Crisp across a ring and smooth along the length, so blades keep clean bevels. rd: smooth all round
  const skin=(G,k,m=15,rd=0)=>{const o=M(),n=G[0].length,e=G.length-1,C=typeof k==='function'?k:()=>k,F=G.map((r,j)=>r.map((p,i)=>{const q=(i+1)%n,a=G[Math.max(0,j-1)],b=G[Math.min(e,j+1)];let x=sub(r[q],p);for(const d of[1,-1,2,-2])if(len(x)<1e-5&&G[j+d])x=sub(G[j+d][q],G[j+d][i]);return norm(cross(x,sub(add(b[i],b[q]),add(a[i],a[q]))))})),N=(i,j,s)=>rd?norm(add(F[j][i],F[j][(i+n-1)%n])):F[j][s];
      for(let j=0;j<e;j++)for(let i=0;i<n;i++){const q=(i+1)%n,a=G[j][i],b=G[j][q],u=G[j+1][q],d=G[j+1][i],k1=C(i,j);if(dist(a,b)>1e-5)o.tri(a,b,u,N(i,j,i),N(q,j,i),N(q,j+1,i),k1,0,m);if(dist(u,d)>1e-5)o.tri(a,u,d,N(i,j,i),N(q,j+1,i),N(i,j+1,i),k1,0,m)}return o},
    lid=(r,k,m=15)=>{const o=M();for(let i=1;i+1<r.length;i++)o.flat(r[0],r[i],r[i+1],k,0,m);return o},
    // blade cross-sections from the edge (0) to the back (1): [where, thickness, 1 = floor of the fuller]
    SEC={dia:[[0,0],[.5,1],[1,0]],ful:[[0,0],[.30,1],[.41,1,1],[.59,1,1],[.70,1],[1,0]],one:[[0,0],[.26,.8],[.68,1],[.75,1,1],[.90,1,1],[1,.9]],flat:[[0,0],[.15,.85],[1,1]],kat:[[0,0],[.26,.52],[.64,1],[1,.5]]},
    // rows: [edge y, edge z, back y, back z, half thickness, fuller depth 0 to 1]
    bld=(sec,rows,k=stl,m=15,ek=edg)=>{const s=SEC[sec],n=s.length,O=s.map((_,i)=>[i,1]);for(let i=n-1;i>=0;i--)if(s[i][1])O.push([i,-1]);return skin(rows.map(([ya,za,yb,zb,t,f=0])=>O.map(([i,q])=>[q*t*s[i][1]*(s[i][2]?1-f*.6:1),lerp(ya,yb,s[i][0]),lerp(za,zb,s[i][0])])),(i,j)=>{const a=s[O[i][0]],b=s[O[(i+1)%O.length][0]];return!a[1]||!b[1]?ek:a[2]&&b[2]&&rows[j][5]&&(rows[j+1]||[])[5]?mul(k,.55):k},m)},
    // straight and sharp on both sides: [y, half width, half thickness, fuller]
    dbl=(sec,r,k,m)=>bld(sec,r.map(([y,w,t,f])=>[y,-w,y,w,t,f]),k,m),
    // curved: f(0..1) gives [y, z, width toward the edge, width toward the back, half thickness, fuller]
    crv=(sec,n,f,k,m,ek)=>bld(sec,Array.from({length:n+1},(_,j)=>{const v=j/n,p=f(v),a=f(Math.max(0,v-.02)),b=f(Math.min(1,v+.02)),y=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(y,z),u=-z/l,w=y/l;return[p[0]-u*p[2],p[1]-w*p[2],p[0]+u*p[3],p[1]+w*p[3],p[4],p[5]]}),k,m,ek),
    // a forged bar lying along z: [z, half thickness x, half height y, middle y]
    bar=(r,k=st,m=15,q=.32)=>{const G=r.map(([z,x,y,o=0])=>{const d=Math.min(x,y)*q;return[[x,o+y-d],[x-d,o+y],[d-x,o+y],[-x,o+y-d],[-x,o+d-y],[d-x,o-y],[x-d,o-y],[x,o+d-y]].map(p=>[p[0],p[1],z])});return skin(G,k,m).put(MS1,lid(G[0],typeof k==='function'?k(0,0):k,m)).put(MS1,lid(G[G.length-1],typeof k==='function'?k(0,r.length-2):k,m))},MS1=mT(0,0,0),
    // a handle along y, round or oval: [y, radius x, radius z, shift z]
    haft=(r,k=wood,m=WD,n=10,rd=1)=>{const G=r.map(([y,x,z=x,o=0])=>Array.from({length:n},(_,i)=>{const a=(i+(n===8?.5:0))*TAU/n;return[Math.cos(a)*x,y,o+Math.sin(a)*z]}));return skin(G,k,m,rd).put(MS1,lid(G[0],k,m)).put(MS1,lid(G[G.length-1],k,m))},
    // a rod bent along a path. r: thickness, or a list of them
    tube=(P,r,k=st,m=15,n=6,rd=1,x0=[1,0,0])=>skin(P.map((p,j)=>{const d=norm(sub(P[Math.min(P.length-1,j+1)],P[Math.max(0,j-1)])),x=norm(sub(x0,mul(d,dot(x0,d)))),y=cross(d,x),R1=r.length?r[j]:r;return Array.from({length:n},(_,i)=>{const a=i*TAU/n;return add(p,add(mul(x,Math.cos(a)*R1),mul(y,Math.sin(a)*R1)))})}),k,m,rd),
    // leather or cord wound over a handle, with n ridges
    wrap1=(r,a,b,n,k=lea,m=0,sz=1.18,sw=.08)=>{const p=[];for(let i=0;i<=2*n;i++){const t=i/(2*n);p.push([r*(sw?i%2?1.03:.955:i%2?1.07:1.02)*(1+sw*Math.sin(t*Math.PI)),lerp(a,b,t)])}return M().lathe([[r*.8,a],...p,[r*.8,b]],10,k,m,0,[0,0,0],1,sz)},
    // rivets on both flat sides
    riv=(o,L,x,r=.0035,k=stl)=>{for(const[y,z]of L)for(const s of[-1,1])o.put(mm(mT(s*x,y,z),mZ(-s*Math.PI/2)),M().lathe([[r,-.001],[r*.75,r*.45],[0,r*.6]],6,k,15));return o},
    // an axe bit, from the eye to the edge: [z, lowest y, highest y, half thickness, how far the middle stands out]
    bit=(r,k,m=15,ek=edg)=>{const n=6,G=r.map(([z,a,b,x,o=0])=>{const p=s=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return[s*x,lerp(a,b,t),z-o*(1-(2*t-1)**2)]});return[...p(1),...p(-1).reverse()]});return skin(G,(i,j)=>j===G.length-2?ek:k,m).put(MS1,lid(G[0],k,m))},
    ring=(R0,r,k=st,m=15,a=14,b=5)=>M().surf(a,b,(u,v)=>{const p=u*TAU,q=v*TAU;return[Math.cos(p)*(R0+Math.cos(q)*r),Math.sin(q)*r,Math.sin(p)*(R0+Math.cos(q)*r)]},k,m),
    arcP=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),disc=(o,y,r,h,k=st,sz=1)=>o.lathe([[0,y-h],[r*.92,y-h],[r,y-h*.5],[r,y+h*.5],[r*.92,y+h],[0,y+h]],14,k,15,0,[0,0,0],1,sz),
    langets=(o,x,y0,y1,w=.008,k=st)=>{for(const s of[-1,1])o.box(s*x-.0016,y0,-w,s*x+.0016,y1,w,k,15);return riv(o,[[y0+.018,0],[lerp(y0,y1,.55),0]],x+.0016,.0038)};

  // medicine: a tourniquet, a splint, a small bottle, and what they look like once they are on
  MS.tq=M().surf(22,3,(u,v)=>{const a=u*TAU;return[Math.cos(a)*.030,(v-.5)*.030,Math.sin(a)*.026]},[.05,.05,.055],10).box(-.030,-.006,.024,.034,.006,.036,[.10,.10,.11]).done();
  MS.splint=M().box(-.013,-.095,-.004,-.004,.095,.004,c(0xa8824f),8).box(.004,-.095,-.004,.013,.095,.004,c(0xa8824f),8).box(-.016,-.055,-.007,.016,-.038,.007,c(0xd8cdb8),10).box(-.016,.038,-.007,.016,.055,.007,c(0xd8cdb8),10).done();
  // belt pouches the treatment items stick out of
  MS.pouch=M();for(const[x,w,z0,z1]of[[-.138,.030,-.158,-.085],[-.050,.042,-.212,-.095],[.050,.042,-.212,-.095],[.138,.030,-.158,-.085]])MS.pouch.put(mT(x,0,(z0+z1)/2),M().loft([[-.052,w*.86,(z1-z0)*.40],[-.046,w*.95,(z1-z0)*.46],[.012,w,(z1-z0)*.5],[.018,w,(z1-z0)*.5]],.008,c(0x3a2417),10)).box(x-w-.001,.004,z0-.001,x+w+.001,.012,z1,c(0x5a3a24),10);MS.pouch.done();
  MS.vial=M().lathe([[0,-.045],[.017,-.045],[.0185,-.040],[.0185,.018],[.010,.030],[.010,.042]],14,[.30,.10,.06],15).lathe([[.0085,.040],[.0095,.056],[0,.058]],10,c(0x9a7a4e),8).lathe([[.0190,-.030],[.0190,.008]],14,c(0xd9c9a4),10).done();
  // limbs and trunk are squarish, so what goes round them is too
  const sq=a=>{const x=Math.cos(a),z=Math.sin(a),r=(Math.abs(x)**7+Math.abs(z)**7)**(-1/7);return[x*r,z*r]};MS.wrap=M().surf(40,8,(u,v)=>{const q=sq(u*TAU),r=1+.030*Math.sin(v*25+u*TAU);return[q[0]*r,v-.5,q[1]*r]},c(0xd9d0bd),10).done();MS.strapOn=M().surf(36,2,(u,v)=>{const q=sq(u*TAU);return[q[0],v-.5,q[1]]},[.05,.05,.055],10).done();MS.sticks=M();for(const x of[-1,1])MS.sticks.box(x*1.06-.10,-.5,-.12,x*1.06+.10,.5,.12,c(0xa8824f),8);MS.sticks.done();
  // the watch: steel case, turned bezel, crown, leather strap
  MS.watch=M().lathe([[0,0],[.0335,0],[.0375,.002],[.0385,.006],[.0380,.0095],[.0350,.0120],[.0335,.0122],[.0330,.0108],[0,.0108]],40,[.085,.088,.095],15).lathe([[.0335,.0123],[.0350,.0121],[.0362,.0112]],40,[.55,.56,.58],15).box(.0375,.0035,-.0035,.0425,.0085,.0035,[.50,.51,.54],15).box(.0360,.0040,-.0125,.0395,.0080,-.0090,[.42,.43,.46],15).box(.0360,.0040,.0090,.0395,.0080,.0125,[.42,.43,.46],15);for(let i=0;i<24;i++){const a=i*TAU/24;MS.watch.put(mm(mY(a),mT(.0378,.0055,0)),M().box(-.001,-.0022,-.0010,.0006,.0022,.0010,[.05,.052,.056],15))}MS.watch.done();
  // the same from further away
  MS.watchS=M().lathe([[0,0],[.0375,.002],[.0380,.0095],[.0335,.0120],[0,.0112]],12,[.085,.088,.095],15).done();
  MS.roll=new Mesh().lathe([[0,-.03],[.028,-.03],[.028,.03],[.009,.03],[.009,-.03]],18,c(0xe8dfcf)).lathe([[.0283,-.008],[.0283,.008]],18,c(0xb5473c)).done();
  MS.strap=new Mesh().surf(28,2,(u,v)=>{const q=sq(u*TAU),t=1+.02*Math.sin(v*Math.PI);return[q[0]*t,v-.5,q[1]*t]},c(0x3b2418),10).done();
  MS.dot=new Mesh().lathe([[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1]],8).done();MS.ident=mT(0,0,0);
  MS.flame=new Mesh().lathe([[0,0],[.075,.05],[.095,.13],[.06,.24],[.02,.36],[0,.40]],9,[1,.42,.10],0,1).done();
  MS.sky=new Mesh().surf(28,16,(u,v)=>{const t=clamp(v,0,1)*Math.PI*.62;return[Math.cos(u*TAU)*Math.sin(t)*1500,Math.cos(t)*1500,Math.sin(u*TAU)*Math.sin(t)*1500]},[1,1,1],6).done();MS.sky.far=true;MS.sky.late=2;for(const m of[MS.drop=new Mesh().lathe([[0,-1],[.9,-.1],[.55,.7],[0,1.4]],6,[1,1,1],5).done()])for(let i=10;i<m.data.length;i+=11)m.data[i]=5.2;
  // plain grey parts of weapons are steel
  for(const k in MW){const d=MW[k].data;for(let i=0;i<d.length;i+=11){const r=d[i+6],b=d[i+8];if(d[i+10]===0&&r>.13&&Math.abs(r-b)<.07){d[i+10]=15;for(let j=6;j<9;j++)d[i+j]*=.85}else if(d[i+10]===0&&Math.abs(r-brass[0])<.01&&Math.abs(b-brass[2])<.01)d[i+10]=15;else if(d[i+10]===8&&!WEAP[k].shield)for(let j=6;j<9;j++)d[i+j]*=[0,0,0,0,0,0,.60,.66,.74][j]}}
  MAIN.push(MS.head,MS.neck,MS.chest,MS.hips,MS.uarm,MS.farm,MS.palm,MS.uarm,MS.farm,MS.palm,MS.thigh,MS.shin,MS.foot,MS.thigh,MS.shin,MS.foot);inkInit()}
// the one mesh that stands for each body part when it is cut or broken
const MAIN=[],PLEN=[.236,.12,.41,.1,LU,LF,.09,LU,LF,.09,LT,LS,.1,LT,LS,.1];
const MW={};
// how a weapon sits in the right and left hand
const IN_R=mm(mT(-.026,0,-.062),mX(-.5)),IN_L=mm(mT(.026,0,-.062),mX(-.5)),INV_R=mI(IN_R),INV_L=mI(IN_L);
// smallest turn that brings direction u onto v
function arc(u,v){const k=cross(u,v),d=dot(u,v);return d<-.99?mT(0,0,0):q2m([k[0],k[1],k[2],1+d],[0,0,0])}
// two-bone reach
function ik(a,t,l1,l2,pole,grow=1){let d=sub(t,a),L=len(d),k=1;const m0=l1+l2-.002;if(L>m0&&grow>1){k=Math.min(grow,L/m0+.001);l1*=k;l2*=k}const mx=l1+l2-.002;if(L>mx){t=add(a,mul(d,mx/L));d=sub(t,a);L=mx}L=Math.max(L,Math.abs(l1-l2)+.01);const n=norm(d),q=clamp((l1*l1+L*L-l2*l2)/(2*L),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-q*q));let p=sub(pole,mul(n,dot(pole,n)));p=norm(p);return[add(add(a,mul(n,q)),mul(p,h)),t,k]}
// s: {cr crouch 0..1, ph stride phase, mv speed 0..1.4, md [x,z] move dir, pt pitch, lie 0/1, eye?, head?, lh, rh (hand matrices, body-local), lc, rc finger curls}
const RISE=.715;
function posture(s){const cr=s.cr||0;if(s.eye&&s.head){const nt=pt(s.head,[0,-.075,.02]),hx=nt[0]-(s.ox||0),hz=nt[2]-(s.oz||0)-.0,q=Math.min(.6,Math.hypot(hx,hz)),/* from the neck, not the eyes: they sink when you look down, but your hips do not */up=nt[1]+.203+(RISE-Math.sqrt(RISE*RISE-q*q)),bob=Math.abs(Math.sin(s.ph||0))*.018*(s.mv||0),hipY=clamp(.93-(1.64-up)*.86,.34,1)-bob,pel=[(s.ox||0)-hx*.16,hipY,(s.oz||0)-hz*.16+cr*.10],y=norm(sub(nt,s.sit?pel.splice(0,3,0,.22,.05)&&pel:pel)),r=norm(cross(y,[0,0,1])),z=cross(r,y),ch=mB(r,y,z,sub(nt,mul(y,.425)));return{pel,ch,nk:nt,hd:s.head,lean:0,cr,hp:mB(...(()=>{const Y=norm(mix3([0,1,0],y,.35)),X=norm(cross(Y,[0,0,1]));return[X,Y,cross(X,Y)]})(),pel)}}
  const hipY=lerp(.93,.56,cr),lean=.03+cr*.42+(s.sp?.17:0),bob=Math.abs(Math.sin(s.ph||0))*.03*(s.mv||0),pel=[s.ox||0,hipY-bob*.6,(s.oz||0)+cr*.12],ch=mm(mT(...pel),mX(-lean),mT(0,.09,0)),nk=pt(ch,[0,.425,0]);const hd=mm(mT(nk[0],nk[1]+.085,nk[2]-.012),mX(clamp((s.pt||0)*.75,-.8,.8)));return{pel,ch,nk,hd,lean,cr,hp:m2(mT(...pel),mX(-lean*.4))}}
const eyeOf=s=>{if(s.eye&&s.head)return pt(s.head,[0,.128,-.075]);const p=posture(s);return add(add(p.nk,[0,.085,-.012]),[0,.128,-.075])};
function buildBody(s,root){const q=posture(s),o=[],{pel,ch,nk,hd}=q,P=(i,me,m)=>o.push({i,me,m:m2(root,m)});
  P(0,MS.head,hd);P(1,MS.neck,bone(nk,add(mP(hd),[0,.03,.01]),[0,0,1]));P(2,MS.chest,ch);P(3,MS.hips,q.hp);
  for(const sd of[-1,1]){const b=sd<0?4:7,H=sd<0?s.lh:s.rh,sh0=pt(ch,[sd*.212,.335,0]);if(H){const rd=sub(mP(H),sh0),rl=len(rd),sh=s.eye?add(sh0,mul(rd,clamp((rl-.44)*.6,0,.075)/(rl||1))):sh0,[el,wr,k]=ik(sh,mP(H),LU,LF,sd<0&&s.wat?[-1,-.55,-1.5]:[sd*.55,-1,.35],s.eye?1.6:1),ks=mS(1,k,1);P(b,MS.uarm,m2(bone(sh,el,[0,0,1]),ks));P(b+1,MS.farm,m2(bone(el,wr,[0,0,1]),ks));const h=new Float32Array(H);h[12]=wr[0];h[13]=wr[1];h[14]=wr[2];hand(h,sd,sd<0?s.lc:s.rc,(me,m)=>P(b+2,me,m));o[sd<0?'L':'R']=m2(root,h)}
    const lb=sd<0?10:13,hp=pt(q.hp,[sd*.088,-.04,0]),ph=(s.ph||0)+(sd>0?Math.PI:0),A=.34*Math.min(1.25,s.mv||0),md=s.md||[0,-1],up=Math.max(0,Math.sin(ph))*.17*Math.min(1,(s.mv||0)*1.4);
    let an=s.lie?[sd*(.12+(s.mv?.05:0)),hipYlie(ph,s.mv),.02]:[sd*.105+(s.ox||0)*.9+md[0]*Math.cos(ph)*A,.09+up,(s.oz||0)*.9+.03-cr0(s)*.02+md[1]*Math.cos(ph)*A+(s.mv?0:sd*.05)];
    if(s.sit)an=s.bike?[sd*.20,-.17,.04]:[sd*.13,.10,-.52];const[kn,ak]=ik(hp,an,LT,LS,s.bike?[sd*.5,.6,-1]:s.sit?[sd*.12,1,-.25]:[sd*.16,s.lie?0:.05,-1]);P(lb,MS.thigh,bone(hp,kn,[0,0,1]));P(lb+1,MS.shin,bone(kn,ak,[0,0,1]));P(lb+2,MS.foot,mm(mT(...ak),mY(-sd*.14),mX(s.lie?-1.1:-up*1.6)))}
  o.pel=m2(root,q.hp);o.ch=m2(root,ch);o.hd=m2(root,hd);return o}
const cr0=s=>s.cr||0,hipYlie=(ph,mv)=>.09+(mv?Math.max(0,Math.sin(ph))*.22:0);
function hand(H,sd,cu,P){cu=cu||[.3,.3,.35,.4,.4];P(MS.palm,H);const Y=[.0368,.0128,-.0116,-.0352],Ls=[1,1.08,1,.8];for(let i=0;i<4;i++){let m=mm(H,mT(0,Y[i],-.092+Math.abs(i-1.3)*.004),mX((1.45-i)*.15*(1-Math.min(1,cu[i+1])*.62)));const k=cu[i+1];for(let j=0;j<3;j++){m=m2(m,mY(sd*k*[.95,1.15,.8][j]));P(MS.f[j],m);m=m2(m,mT(0,0,-[.042,.027,.021][j]*(j?1:Ls[i]*.97)))}}
  let m=mm(H,mT(-sd*.012,.036,-.024),mX(.78-cu[0]*.16),mY(sd*(-.1+cu[0]*.7)));P(MS.th[0],m);m=mm(m,mT(0,0,-.042),mX(-.35*cu[0]-.25),mY(sd*cu[0]*.35));P(MS.th[1],m)}
function drawBody(b,col=[.36,.36,.38],o={}){for(const x of b){if(o.fp&&x.i<2||o.cut>>x.i&1)continue;const t=o.tint&&o.tint(x.i);draw(x.me,x.m,t||col)}}
// every part the ray passes through, nearest first
function hitBody(b,o,d,max){const r={};for(const x of b){const m=x.m,s2=m[4]*m[4]+m[5]*m[5]+m[6]*m[6],R0=x.me.rad*Math.max(1,Math.sqrt(s2)),v=sub(o,mP(m)),tc=-dot(v,d),q=dot(v,v)-tc*tc;if(q>R0*R0||tc<-R0||tc>max+R0)continue;const lo=[v[0]*m[0]+v[1]*m[1]+v[2]*m[2],(v[0]*m[4]+v[1]*m[5]+v[2]*m[6])/s2,v[0]*m[8]+v[1]*m[9]+v[2]*m[10]],ld=[d[0]*m[0]+d[1]*m[1]+d[2]*m[2],(d[0]*m[4]+d[1]*m[5]+d[2]*m[6])/s2,d[0]*m[8]+d[1]*m[9]+d[2]*m[10]],t=rayMesh(x.me,lo,ld,max,s2>1.001);if(t>=0&&(r[x.i]===undefined||t<r[x.i]))r[x.i]=t}return Object.entries(r).map(([i,t])=>({part:+i,dist:t})).sort((a,b)=>a.dist-b.dist)}
// cuts a mesh in two along a plane and closes both halves with a flat, clean face.
// y: where the plane crosses the middle of the part, nx,nz: how it leans. spine: part of the trunk
function splitMesh(me,y,nx,nz,spine){const n=norm([nx,1,nz]),d0=n[1]*y,D=me.data,H=new Mesh,L=new Mesh,seg=[];for(let i=0;i<D.length;i+=33){const V=[0,1,2].map(k=>D.slice(i+k*11,i+k*11+11)),s=V.map(v=>v[0]*n[0]+v[1]*n[1]+v[2]*n[2]-d0),A=[],B=[],X=[];for(let k=0;k<3;k++){const a=V[k],b=V[(k+1)%3],p=s[k],q=s[(k+1)%3];(p>=0?A:B).push(a);if(p>=0!==q>=0){const t=p/(p-q),m=a.map((v,j)=>v+(b[j]-v)*t);m[10]=a[10];A.push(m);B.push(m);X.push([m[0],m[1],m[2]])}}for(const[P,M]of[[A,H],[B,L]])for(let k=1;k+1<P.length;k++)M.v.push(...P[0],...P[k],...P[k+1]);if(X.length===2)seg.push(X)}
  if(seg.length){const p=me.of??MAIN.indexOf(me),o=cutOutline(seg,n);if(o.P.length>2){// the other side is the same face seen in a mirror
    const F=new Mesh,v=F.v;cutFace(F,n,n,d0,o,p<0?(spine?2:4):p,y);L.v=L.v.concat(v);for(let i=0;i<v.length;i+=11){const h=2*(v[i]*n[0]+v[i+1]*n[1]+v[i+2]*n[2]-d0),k=2*(v[i+3]*n[0]+v[i+4]*n[1]+v[i+5]*n[2]);for(let j=0;j<3;j++){v[i+j]-=h*n[j];v[i+3+j]-=k*n[j]}}H.v=H.v.concat(v)}}return[H.done(),L.done()]}
// the outside line of the cut, seen from its middle. Parts are built of overlapping blocks, and only the outermost counts
function cutOutline(seg,n){let x=sub([1,0,0],mul(n,n[0]));x=norm(x);const z=cross(x,n);let x0=9,x1=-9,z0=9,z1=-9;for(const e of seg)for(const q of e){const u=dot(q,x),w=dot(q,z);x0=Math.min(x0,u);x1=Math.max(x1,u);z0=Math.min(z0,w);z1=Math.max(z1,w)}const cx=(x0+x1)/2,cz=(z0+z1)/2,m=add(mul(x,cx),add(mul(z,cz),mul(n,dot(seg[0][0],n)))),S=seg.map(e=>e.map(q=>[dot(q,x)-cx,dot(q,z)-cz]));
  const env=a=>{const c0=Math.cos(a),s0=Math.sin(a);let r=0;for(const[p,q]of S){const ex=q[0]-p[0],ez=q[1]-p[1],D=c0*ez-s0*ex;if(Math.abs(D)<1e-12)continue;const t=(p[0]*ez-p[1]*ex)/D,u=(p[0]*s0-p[1]*c0)/D;if(t>r&&u>-1e-6&&u<1+1e-6)r=t}return r},A=[];
  for(const e of S)for(const q of e){const r=Math.hypot(q[0],q[1]),a=Math.atan2(q[1],q[0]),e0=env(a-1e-4),e1=env(a+1e-4);if(Math.max(e0,e1)<=r+4e-4)A.push([a,r,e0,e1])}A.sort((a,b)=>a[0]-b[0]);
  const P=[];let la=-9;for(const[a,r,e0,e1]of A){if(a-la<2e-4)continue;la=a;const at=q=>P.push([Math.cos(a)*q,Math.sin(a)*q]);if(Math.abs(e0-e1)>.002&&e0>0&&e1>0){at(e0);at(e1)}else at(r)}return{P,x,z,m,env}}
// what a clean cut shows. In each part's own space, as [kind, x, z, half width, half depth]: b bone, v blood vessel, t windpipe, s spine.
// Organs are not modelled here: the shader looks for them behind the hollow (material 5.045, see cave() in engine.js)
const LIMB={4:[['b',.002,.002,.0125,.0125],['v',-.019,.010],['v',-.023,.004]],5:[['b',-.013,.002,.0085,.0080],['b',.013,.004,.0078,.0088],['v',-.002,-.012],['v',.004,-.015]],10:[['b',.004,-.004,.0165,.0165],['v',-.024,.012],['v',-.030,.004]],11:[['b',-.006,-.016,.0150,.0165],['b',.021,.012,.0068,.0068],['v',.004,.012],['v',-.005,.016]],1:[['s',0,.018,.0135,.0115],['t',0,-.020,.0098,.0088],['v',-.024,-.008],['v',.024,-.008]]};
function insides(p,y){if(p===2)return y>.31?[['t',0,-.012,.010,.009],['v',.014,.034],['s',0,.064,.021,.017]]:[['v',.010,.040],['s',0,.064,.021,.017]];if(p===3)return[['v',.014,.036],['s',0,.060,.022,.018]];return LIMB[p>=7&&p<=8||p>=13?p-3:p]||[]}
function cutFace(M,N,n,d0,o,p,y){const{P,x,z,m}=o,K=P.length,trunk=p===2||p===3,R0=P.reduce((a,q)=>a+Math.hypot(...q),0)/K;
  // a, b in the plane of the cut, h: how far it stands out of it
  const at=(a,b,h=0)=>add(add(m,add(mul(x,a),mul(z,b))),mul(N,h)),tri=(a,b,c0,k,mt)=>M.tri(a,b,c0,N,N,N,k,0,mt),inn=(q,d)=>{const r=Math.hypot(...q),t=Math.max(.1,1-d/r);return[q[0]*t,q[1]*t]};
  // rings from the outside in: skin, fat, then red meat. The skin takes the player's own colour
  const T0=p===0?[[.0032,[1,1,1],5],[.0060,[.60,.36,.17],5.04],[.0150,[.72,.64,.47],5.03],[.0170,[.20,.03,.025],5]]:trunk?[[.0032,[1,1,1],5],[.0110,[.62,.39,.17],5.04],[.0270,[.235,.017,.013],5.02],[.0285,[.42,.17,.12],5]]:[[.0026,[1,1,1],5],[p===1?.0050:Math.min(.0085,R0*.15),[.62,.39,.17],5.04]],fill=p===0?[[.1,0,0],5.045]:trunk?[[p===2?.2:.3,0,0],5.045]:[[.225,.016,.012],5.02];let d=0;
  for(let i=0;i<K;i++){const a=P[i],b=P[(i+1)%K];d=0;let A=at(...a),B=at(...b);for(const[e,k,mt]of T0){const qa=inn(a,e),qb=inn(b,e),h=mt===5?0:-.0004,A2=at(qa[0],qa[1],h),B2=at(qb[0],qb[1],h);tri(A,A2,B2,k,mt);tri(A,B2,B,k,mt);A=A2;B=B2}tri(at(0,0,trunk||!p?0:.0012),A,B,fill[0],fill[1])}
  // round things lie in the face where the plane meets them. A low wall round each keeps them from floating
  const put=(X,Z)=>{const q=sub([X,(d0-n[0]*X-n[2]*Z)/n[1],Z],m);return[dot(q,x),dot(q,z)]},ring=(c0,a,b,rx,rz,h0,h1,k,mt,sl=0,t=0,s=12)=>{const ct=Math.cos(t),st=Math.sin(t),q=(i,f,h)=>{const w=i*TAU/s,u=Math.cos(w)*rx*f,v=Math.sin(w)*rz*f;return at(c0[0]+u*ct-v*st,c0[1]+u*st+v*ct,h)},nr=i=>{if(!sl)return N;const w=i*TAU/s;return norm(add(N,add(mul(x,Math.cos(w)*sl),mul(z,Math.sin(w)*sl))))};for(let i=0;i<s;i++){const j=i+1;if(b>.001){M.tri(q(i,a,h0),q(i,b,h1),q(j,b,h1),nr(i),sl?N:nr(i),sl?N:nr(j),k,0,mt);M.tri(q(i,a,h0),q(j,b,h1),q(j,a,h0),nr(i),sl?N:nr(j),nr(j),k,0,mt)}else M.tri(q(i,a,h0),q(i,0,h1),q(j,a,h0),nr(i),N,nr(j),k,0,mt)}};
  const bone=(c0,rx,rz,t=0,s=12)=>{ring(c0,1.16,1,rx,rz,0,.0014,[.40,.20,.15],5,0,t,s);ring(c0,1,.60,rx,rz,.0014,.0016,[.78,.70,.53],5.03,0,t,s);ring(c0,.60,0,rx,rz,.0016,.0008,[.38,.105,.06],5.04,0,t,s)};
  if(trunk){// ribs stand in the wall of the chest
    if(p===2&&y>.06)for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;if(Math.abs(Math.sin(a)-1)<.12)continue;const r=o.env(a)-.0190;if(r<.03)continue;bone([Math.cos(a)*r,Math.sin(a)*r],.0110,.0045,a+Math.PI/2+.25,6)}}
  for(const[k,X,Z,rx,rz]of insides(p,y)){const c0=put(X,Z);
    if(k==='b')bone(c0,rx,rz);
    else if(k==='v'){ring(c0,1,.55,.0036,.0036,.0004,.0012,[.50,.20,.15],5,0,0,8);ring(c0,.55,0,.0036,.0036,.0012,.0004,[.045,.003,.003],5,0,0,8)}
    else if(k==='t'){ring(c0,1.1,.66,rx,rz,.0006,.0016,[.66,.52,.42],5.03);ring(c0,.66,0,rx,rz,.0016,.0005,[.05,.006,.006],5)}
    else if(k==='s'){for(const e of[-1,0,1]){const q=put(X+e*rx*.95,Z+rz*(e?.95:1.45));bone(q,e?rx*.42:rx*.22,e?rz*.24:rz*.62,e*.5,8)}bone(c0,rx,rz,0,14);const q=put(X,Z+rz*.98);ring(q,1,.6,rx*.40,rz*.36,.0020,.0021,[.55,.40,.30],5,0,0,8);ring(q,.6,0,rx*.40,rz*.36,.0021,.0021,[.70,.60,.45],5,0,0,8)}
  }}
// ---------- bones you can see ----------
// a number from 0 to 1 that is the same on every headset for the same words and numbers
function lot(...q){let h=2166136261;for(const ch of q.join())h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;h=Math.imul(h,3266489917)>>>0;return((h^h>>>16)>>>0)/4294967296}
// a finished mesh made of these numbers
function meshOf(d){const m=new Mesh;m.v=d;return m.done()}
// a finished mesh with a few more triangles on it. Quick: it happens in the middle of a fight
function joined(me,m){const a=me.data,o=new Mesh,d=new Float32Array(a.length+m.v.length);d.set(a);d.set(m.v,a.length);const n=d.length/11,t=new Float32Array(n*3);let r=0;for(let i=0;i<n;i++){const x=t[i*3]=d[i*11],y=t[i*3+1]=d[i*11+1],z=t[i*3+2]=d[i*11+2];r=Math.max(r,x*x+y*y+z*z)}return Object.assign(o,{v:null,data:d,n,tris:t,rad:Math.sqrt(r)})}
// the splintered end of a bone. It stands on y = 0 and points up, one side longer than the other, hollow at the end. rx, rz: half its width and depth, L: how long
function splinter(rx,rz,L,seed){const m=new Mesh,n=9,A=lot(seed,'a')*TAU,H=[],mt=5.03;for(let i=0;i<n;i++)H.push(L*(.30+.36*(.5+.5*Math.cos(i*TAU/n-A))**2+.34*(i%2?.45+.55*lot(seed,i):.15*lot(seed,i))));const at=(i,r,y)=>{const a=i%n*TAU/n;return[Math.cos(a)*rx*r,y,Math.sin(a)*rz*r]},raw=[.17,.018,.014],mid=[.62,.47,.33],tip=[.80,.72,.55],red=[.13,.011,.009];
  for(let i=0;i<n;i++){const j=i+1,h=H[i],g=H[j%n],q=(a,b,c0,d,k)=>m.flat(a,b,c0,k,0,mt).flat(a,c0,d,k,0,mt);q(at(i,1.10,-.012),at(j,1.10,-.012),at(j,1.04,L*.16),at(i,1.04,L*.16),raw);q(at(i,1.04,L*.16),at(j,1.04,L*.16),at(j,1,g*.62),at(i,1,h*.62),mid);q(at(i,1,h*.62),at(j,1,g*.62),at(j,.80,g),at(i,.80,h),tip);
    // the wall is thick, and red marrow sits in the hollow
    q(at(i,.80,h),at(j,.80,g),at(j,.52,g*.93),at(i,.52,h*.93),tip);q(at(i,.52,h*.93),at(j,.52,g*.93),at(j,.46,L*.34),at(i,.46,L*.34),red);m.flat(at(i,.46,L*.34),at(j,.46,L*.34),[0,L*.32,0],[.12,.010,.008],0,5)}return m}
// a mesh with an extra row of corners along a plane, so it can be bent and dented there
function scored(d,n,d0){const o=[];for(let i=0;i<d.length;i+=33){const V=[0,1,2].map(k=>d.slice(i+k*11,i+k*11+11)),s=V.map(v=>v[0]*n[0]+v[1]*n[1]+v[2]*n[2]-d0);if(s.every(x=>x>=-1e-5)||s.every(x=>x<=1e-5)){for(const v of V)o.push(...v);continue}const A=[],B=[];for(let k=0;k<3;k++){const a=V[k],b=V[(k+1)%3],p=s[k],q=s[(k+1)%3];(p>=0?A:B).push(a);if(p>=0!==q>=0){const t=p/(p-q),m=Array.from(a,(v,j)=>v+(b[j]-v)*t);m[10]=a[10];A.push(m);B.push(m)}}for(const P of[A,B])for(let k=1;k+1<P.length;k++)o.push(...P[0],...P[k],...P[k+1])}return o}
// a broken limb: two pieces that meet at an angle where there is no joint, swollen and black and blue round the break.
// A, D: where the two pieces sit in the part's own space, S: where a bone end sticks out if it went through the skin
const BENT={},BONER={4:[.0112,.0112],5:[.0088,.0082],10:[.0150,.0150],11:[.0135,.0145]};
function bent(i){if(BENT[i])return BENT[i];const L=PLEN[i],sg=i%2?1:-1,ang=(i>9?.25:.33)*sg,sn=Math.sin(ang),cs=Math.cos(ang),b=i>9?i-(i>12?3:0):i-(i>6?3:0),R0=THICK[i],wide=(an,y)=>{const u=[Math.sin(an),0,Math.cos(an)],t=rayMesh(MAIN[i],[u[0]*.4,y,u[2]*.4],mul(u,-1),.4,true);return t<0?0:.4-t},half=low=>{const n=[low?sn:-sn,1,0],dir=low?-1:1;let d=Array.from(MAIN[i].data);for(const k of[0,.018,.044,.080])d=scored(d,n,L/2+dir*k);const o=[];
    for(let t=0;t<d.length;t+=33){let c0=0;for(let k=0;k<3;k++){const v=t+k*11;c0+=d[v]*n[0]+d[v+1]-L/2}if(c0*dir<=0)continue;for(let k=0;k<3;k++){const v=t+k*11,x=d[v],y=d[v+1],z=d[v+2],q=x*n[0]+y-L/2,an=Math.atan2(x,z),f=Math.exp(-((q/.044)**2)),g=1.2*Math.exp(-((q/.064)**2))*(.88+.12*Math.sin(an*3+i))+.18*Math.exp(-(((q-dir*.075)/.03)**2))*(.5+.5*Math.sin(an*2+i*2)),c1=clamp(g,0,1),near=Math.exp(-((q/.022)**2)),w0=near>.02?wide(an,y):0,w1=near>.02?wide(an,L/2):0,fit=w0>.01&&w1>.01?lerp(1,w1/w0,near):1,lump=fit*(1+f*(.20+.07*Math.sin(an*2+i))),y1=y-n[0]*x*(lump-1)*near-dir*.0022*Math.exp(-((q/.004)**2));
        // both halves are as thick as each other where they meet, so the skin closes. The swelling leans the surface a little
        const N1=norm([d[v+3],d[v+4]+q*f*5.5,d[v+5]]);o.push(x*lump,y1,z*lump,...N1,d[v+6]*lerp(1,.40,c1),d[v+7]*lerp(1,.17,c1),d[v+8]*lerp(1,.24,c1),d[v+9],d[v+10])}}return meshOf(o)};
  const lo=half(true),hi=half(false),st=mS(1,1/cs,1),A=mm(mZ(ang),st),D=mm(mT(0,L,0),mZ(-ang),st,mT(0,-L,0));
  // the upper bone goes on straight where the limb turns away, and comes out on the outside of the bend
  const mid=pt(A,[0,L/2,0]),dir=norm([-sg*.80,.52,i>9?-.35:.30]),o1=toPart(D,mid),d1=sub(toPart(D,add(mid,dir)),o1),t=rayMesh(hi,o1,d1,.4,true),out=add(mid,mul(dir,(t>0?t:R0)-.004)),S0=bone(out,add(out,dir),[0,0,1]),[rx,rz]=BONER[b],sh=new Mesh;
  // torn skin and meat round it
  for(let k=0;k<11;k++){const p=j=>{const a=j%11*TAU/11,r=1.75+.75*lot(i,j%11);return[[Math.cos(a)*rx*.9,.004,Math.sin(a)*rz*.9],[Math.cos(a)*rx*(r*.5+.55),.0075,Math.sin(a)*rz*(r*.5+.55)],[Math.cos(a)*rx*r,-.007,Math.sin(a)*rz*r]]},a=p(k),c0=p(k+1);sh.quad(a[0],c0[0],c0[1],a[1],[.10,.006,.006],0,5).quad(a[1],c0[1],c0[2],a[2],[.25,.022,.018],0,5.02)}
  sh.put(mm(mT(0,0,0),mX(.10)),splinter(rx,rz,i>9?.052:.042,'b'+i));return BENT[i]={lo,hi,A,D,S:S0,sh:sh.done(),at:out,in:o1,to:d1,t:t>0?t:R0}}
// which life of this player is it? Bodies are numbered, and the number of the next one is sent along (o.lf), so everybody agrees
const lifeOf=a=>a===me?(me.dn|0)+1:typeof a.of==='string'?+(/_(\d+)$/.exec(a.id)||[0,1])[1]:(a.lf??a.dn??0)+1;
// did this break go through the skin? About every second one does
const openBreak=(a,i)=>lot('br',i,a===me?Net.id||'me':a.of||a.id,lifeOf(a))<.5;
function drawBroken(a,x,t,e){const i=x.i,B=bent(i);draw(B.lo,m2(x.m,B.A),t,e);draw(B.hi,m2(x.m,B.D),t,e);const L=a.wnd||(a.wnd=[]);if(L.brk)L.brk&=a.br;if(!openBreak(a,i))return;draw(B.sh,m2(x.m,B.S));
  // the first time it is seen: blood round the hole, and it goes on seeping. My own also costs blood
  if(L.brk>>i&1)return;L.brk|=1<<i;const s=inkOf(a,i,1);if(!s)return;const c0=add(B.in,mul(B.to,B.t));dab(s,...c0,.030,.95);for(let k=0;k<9;k++)dab(s,c0[0]+rnd(-.02,.02),c0[1]+rnd(-.050,.020),c0[2]+rnd(-.02,.02),rnd(.008,.017),rnd(.5,.95));note(a,{i,k:'break',p:c0,e:add(c0,[.004,.012,.004]),f:.8});if(a===me)openWound(i,.25,'cut')}
// the same bone in a limb that was cut through. In four cuts out of ten a splintered end stands 3 to 6 cm out of the stump. q: the cut, the same numbers on every headset
const boneOut=q=>q[0]>3&&q[0]<9&&lot('cut',...q)<.40,boneLen=q=>.030+.030*lot('len',...q);
// adds bone to both sides of a cut: lo stays on the body, hi flies off with a short end
function boneEnds(q,lo,hi){if(!boneOut(q))return[lo,hi];const[p,y,nx,nz]=q,L=boneLen(q),add0=(me,low)=>{const m=new Mesh;let j=0;for(const[k,X,Z,rx,rz]of insides(p,y))if(k==='b'){const l=low?j?L*.62:L:.012+.008*lot(p,y,j);m.put(mm(mT(X,y-nx*X-nz*Z-(low?.004:-.004),Z),low?mX(.05+j*.05):mX(Math.PI)),splinter(rx*1.04,rz*1.04,l,'c'+q.join()+j+low));j++}return joined(me,m)};return[add0(lo,true),add0(hi,false)]}
function freeMesh(m){const G=R.groups.get(m);if(!G)return;R.g.deleteVertexArray(G.va);giveBack(G.off,G.cap);R.g.deleteBuffer(G.vb);R.groups.delete(m)}
