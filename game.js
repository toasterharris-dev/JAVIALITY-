'use strict';
// The rules of Javi's Island: rounds, the sniper, bullets, dragging, flashbangs, and what is sent to the others.
// ---------- tuning: change numbers here ----------
const RULE={runners:20,min:2,wait:15,waitAll:6,load:4.5,gate:8,round:480,end:12,
  walk:2.6,sprint:5.6,pump:1.0,crouch:1.3,crawl:.55,drag:1.35,drag2:2.1,accel:3.2,brake:8,drain:6.0,regen:9,lean:.62,
  fuse:1.5,xp:{safe:120,drag:60,wall:5,help:10,kill:60,wipe:150,played:15}};
const me=newPerson({me:1,p:[0,0,MAP.lobby+14],stam:100,v:newVitals(),inv:{},slots:[],doses:3,zero:200,zoom:4,al:0,rn:0,name:'Player',Gw:null,breath:1,face:0});
// the round, the same for everybody. One player's headset (the host) runs it, the others copy it
let RD={n:0,ph:'lobby',t:0,sn:'',run:[],tod:600,hist:[],res:null},evs=[],evId=1,casings=[],bullets=[],nades=[],score={walls:0,helps:0,kills:0,safe:false,xp:0},hostNow=false,joinT=0;
const opts={chance:true,load:['flash','kit','roll'],xp:0};
let letGo=()=>{};
const emit=e=>evs.push({...e,i:evId++,t0:T});
const byId=id=>id===Net.id||id==='me'?me:others.get(id);

// ---------- level ----------
const levelOf=xp=>{let l=1,n=150;while(xp>=n){xp-=n;l++;n+=75}return{l,xp,n}},slotsAt=l=>l>=8?5:l>=4?4:3;
function saveOpts(){try{localStorage.setItem('island-me',JSON.stringify(opts))}catch(e){}}
function addXP(n,why){const a=levelOf(opts.xp).l;opts.xp+=n;score.xp+=n;saveOpts();const b=levelOf(opts.xp).l;if(b>a)toast('Level '+b+(slotsAt(b)>slotsAt(a)?'. You can carry one more tool.':''),4);else if(why&&n>=20)toast('+'+n+' XP  '+why,2.5)}

// ---------- posture ----------
const DOWNHAND=mX(-Math.PI/2);
const dragOf=a=>{const id=a===me?Net.id:a.id;let n=0;for(const q of people())if(q!==a)for(const d of q.dg)if(d[0]===id)n++;return n};
const handAt=(a,n)=>{const M=n?a.RH:a.LH;return M&&pt(M,[0,0,-.075])};
function pose(a,dt){const l=a.ln;for(const i of[0,1]){l[i+2]+=(-l[i]*60-l[i+2]*9)*dt;l[i]=clamp(l[i]+l[i+2]*dt,-.5,.5)}
  const sit=a.st===1,s={cr:a.cr,ph:a.ph,mv:a.mv,md:a.md,sp:a.run,sit,lie:false,lc:a.lc,rc:a.rc},root=a.root=a===me||sit?m2(mT(...a.p),mY(a.yaw)):mm(mT(...a.p),mX(l[1]),mZ(-l[0]),mY(a.yaw));let G=null;
  if(a.vr){s.eye=a.vr.h[13];s.ox=0;s.oz=-.025;s.head=m2(a.vr.h,mT(0,-.128,.075));s.rh=a.vr.r;s.lh=a.vr.l}else{const w=a.mv?Math.sin(a.ph)*.16:Math.sin(T*1.6)*.012;for(const k of[-1,1])s[k>0?'rh':'lh']=mm(mT(k*.255,sit?.30:.86,k*w-(sit?.2:0)),DOWNHAND)}
  // the rifle points along the line between both hands
  if(a.role==='sniper'&&a.st<2&&!noHand(a,'right')){G=m2(s.rh,RIF_IN_HAND);if(a.two){const gp=pt(G,[0,-.02,.03]),u=norm(dr(G,sub(AR.spot,[0,-.02,.03]))),v=norm(sub(pt(s.lh,[.032,.020,-.055]),gp)),R0=arc(u,v),M=new Float32Array(G);for(let i=0;i<3;i++)M[12+i]-=gp[i];G=m2(R0,M);for(let i=0;i<3;i++)G[12+i]+=gp[i]}
    if(a===me){let W0=m2(root,G);const o=me.gs;if(o&&dist(mP(o),mP(W0))<.6){const an=Math.acos(clamp(dot(ax(o,2),ax(W0,2)),-1,1)),ev=mP(W0),gp=pt(W0,[0,.045,-.36]),f=floorAt(gp[0],gp[2],gp[1]+.06);me.rest=f>MAP.roof+.5&&gp[1]-f<.10;const slow=(me.two?1:3)*(me.rest?.5:1)*(me.hold?.4:1)*clamp(5/me.zoom,.5,1.2),k=1-Math.exp(-dt*(6*slow+an*280)),M=mMix(o,W0,k),q=mix3(mP(o),ev,1-Math.exp(-dt*45));M[12]=q[0];M[13]=q[1];M[14]=q[2];W0=M}me.gs=W0;G=m2(mI(root),W0)}
    G=mm(G,mT(0,0,a.rec[0]*.22),mT(0,-.02,.03),mY(a.rec[1]),mX(a.rec[0]),mT(0,.02,-.03));s.rh=m2(G,mI(RIF_IN_HAND));if(a.two)s.lh=mm(G,mT(-.040,AR.spot[1]-.020,AR.spot[2]+.062),mY(-.14));s.rc=[.9,.35+(a.gun.trig||0)*.35,1.15,1.2,1.2];if(a.two)s.lc=[.5,1.0,1.05,1.05,1.05]}else if(a===me)me.gs=null;
  for(const n of[0,1])if(a.it[n]&&a.it[n]!=='kit')s[n?'rc':'lc']=[.8,1.05,1.1,1.1,1.15];if(!s.lc)s.lc=[.2,.25,.3,.35,.4];if(!s.rc)s.rc=[.2,.25,.3,.35,.4];
  a.body=buildBody(s,root);a.LH=a.body.L;a.RH=a.body.R;a.G=G;a.Gw=G?m2(root,G):null;
  const dn=dragOf(a),down=a.st>=2||a.st===1&&dn>0||a.kd>T;
  if(!down){if(a.rag){a.rag=null;a.from=a.lay;a.up=.6}if(a.up>0){a.up-=dt;const k=sm(1-clamp(a.up/.6,0,1));if(a!==me)a.body.forEach((x,i)=>{if(a.from[i])x.m=mMix(a.from[i],x.m,k)})}return}
  if(!a.rag){const v=a.ht>T-.9?a.hv:[0,0,0];a.rag=a.tc?new Halves(a,a.body,v):new Ragdoll(a.body,add(v,a.fv||[0,0,0]));a.pool=0}
  // hands that hold on to it pull it along
  const id=a===me?Net.id:a.id,R0=a.rag.U||a.rag;R0.pins=null;if(dn)for(const q of people())if(q!==a)for(const d of q.dg)if(d[0]===id){const h=handAt(q,d[1]);if(h)(R0.pins=R0.pins||[]).push({i:d[2],p:h})}
  a.rag.step(dt);a.rag.apply(a.body);a.lay=a.body.map(x=>x.m);const hip=R0.p[0];
  if(a===me){me.p=[hip[0],Math.max(floorAt(hip[0],hip[2],hip[1]+.4),-3),hip[2]]}else if(a.net){const d=[a.net[0]-hip[0],0,a.net[2]-hip[2]],e=len(d);if(e>.4&&!me.dg.some(q=>q[0]===a.id))R0.shift(mul(d,e>5?1:Math.min(1,dt*2.5)));a.p=[hip[0],a.net[1],hip[2]]}
  if(a.st===3&&a.rag.still>.2&&!a.pool){a.pool=1;const p=R0.p[a.cut&1?1:3],f=floorAt(p[0],p[2],p[1]+.3);if(f>-3)pools.push({p:[p[0],f+.004,p[2]],s:.1,m:rnd(3.2,5.5),r:rnd(TAU),i:Math.random()*4|0,t:T+90})}
  if(a.tc&&a.half)spillHalf(a)}

// ---------- drawing people ----------
const SUITS=[0xc8542e,0x2f7f8c,0xd9a52e,0x4a6fb5,0x8f3f5e,0x5c8a3a,0xb7b2a4,0x6b4a8c,0xd07a8a,0x3d8f73,0x946034,0x394b63].map(c),GREY=c(0x9a9ba3);
const suitOf=a=>a.suit||(a.suit=SUITS[Math.floor(lot('suit',a===me?Net.id||'me':a.id)*SUITS.length)]);
const paleness=a=>{const b=a.st>2?30:a===me?me.blood:a.gb??100,pale=clamp((70-b)/50,0,.6)*.5,su=suitOf(a);return i=>{const k=i===2||i===3?su:mix3(GREY,[.62,.64,.66],pale);return mix3(k,[.16,.035,.05],clamp((100-a.hp[G_OF[i]])/100,0,1)*.14)}};
const SLOT={kit:mm(mT(-.222,-.035,.015),mZ(Math.PI/2),mY(Math.PI/2)),at:[[-.118,.040,-.138],[-.040,.040,-.172],[.045,.040,-.172],[.122,.040,-.138]]};
const beltM=(a,j)=>{const p=SLOT.at[j];return m2(a.body.pel,mm(mT(...p),mY(-p[0]*3.2)))};
function drawPerson(a,fp){const sk=paleness(a),cut=a.cut|0,ink=a.wnd&&a.wnd.sk||{},X=a===me?me.v:a;for(const x of a.body){if(fp&&x.i<2)continue;const t=sk(x.i),main=x.me===MAIN[x.i],s=ink[x.i],e=s?inkE(s,x.i%3===0&&x.i>3&&x.i<10&&!main):0;if(cut>>x.i&1){if(main&&a.stump&&a.stump[x.i])draw(a.stump[x.i],x.m,t,e);continue}
    if(main&&x.i>3&&x.i%3!==0&&a.br>>x.i&1)drawBroken(a,x,t,e);else draw(x.me,x.m,t,e);if(!main)continue;const i=x.i,r=THICK[i];
    if((X.wr|0)>>i&1&&i%3!==0){const w=i===2?[.150,.24,.118,.19]:i===1?[.054,.07,.056,.045]:[r*1.02,.115,r*1.08,WRAPY[i]];draw(MS.wrap,m2(x.m,mm(mT(0,w[3],0),mS(w[0],w[1],w[2]))))}else if((X.wr|0)>>i&1&&(i===3||i===0))draw(MS.wrap,m2(x.m,i?mm(mT(0,.01,0),mS(.148,.12,.108)):mm(mT(0,.178,-.004),mS(.088,.062,.105))));
    if((X.tq|0)>>i&1&&i>3)draw(MS.tq,m2(x.m,mm(mT(0,i>9?.10:.07,0),mS(r/.028,1.1,r/.025))));if((X.sp|0)>>i&1&&i>3){draw(MS.sticks,m2(x.m,mm(mT(0,PLEN[i]*.5,0),mS(r*1.0,PLEN[i]*.72,r*1.0))));for(const y of[.28,.72])draw(MS.wrap,m2(x.m,mm(mT(0,PLEN[i]*y,0),mS(r*1.14,.04,r*1.14))))}}
  if(a.tc&&a.half){const G=gutM(a);if(G)draw(MS.guts,G)}
  // belt: a pouch for every tool, and what is still in it
  const B=a===me?me.slots.map(k=>[k,me.inv[k]|0]):a.belt||[];let j=0;if(a.role!=='sniper')for(const[k,n]of B){if(k==='kit'){if(n>0)drawKit(m2(a.body.pel,SLOT.kit),0);continue}const M=beltM(a,j++);if(j>4)break;draw(MS.poc,M);if(n>0)drawItem(k,m2(M,mm(mT(0,k==='adr'?.020:.030,0),k==='roll'?mX(Math.PI/2):mT(0,0,0))))}else for(let i=0;i<3;i++){const M=beltM(a,i);draw(MS.poc,M);draw(GM.mag,mm(M,mT(0,-.045,.085)))}
  if(a.Gw)drawRifle(a.Gw,a.gun);for(const n of[0,1]){const k=a.it[n],H=n?a.RH:a.LH;if(!k||!H||k==='kit')continue;drawItem(k,k==='mag'?m2(H,magHold(n?'right':'left')):m2(H,inFist(n?'right':'left')))}if(a.kit&&a.kit.w)drawKit(kitM(a),a.kit.o,a.kit.c);
  if(a.LH&&!(cut>>5&1)&&!(cut>>6&1)){const far=!fp;draw(far?MS.watchS:MS.watch,m2(a.LH,mB([0,1,0],[-1,0,0],[0,0,1],[-.030,0,.030])));draw(MS.strap,m2(a.LH,mm(mT(0,0,.030),mX(Math.PI/2),mS(.0335,.021,.0355))));if(fp){const m=m2(a.LH,mB([0,0,-1],[0,-1,0],[-1,0,0],[-.0424,0,.030]));quad(watch.t,m,.0655,.0655)}}}
// where a medkit is: 1 in the left hand, 2 in the right, 3 on the ground
const kitM=a=>{const q=a.kit;if(q.w===3)return m2(mT(...q.p),mY(q.y));const H=q.w===1?a.LH:a.RH;return m2(H,kitHold(q.w===1?'left':'right'))};

// ---------- the rifle ----------
function fire(){const g=me.gun,M=me.Gw;if(!M||me.st>1)return;g.trig=1;setTimeout(()=>g.trig=0,90);if(!g.ch||g.lock||g.slide>.3){Snd.hit('click',mP(M),.7);toast(!g.mag?'No magazine. Take one from your belt with your left hand.':g.mag&&!g.n?'Empty. Press A to drop the magazine.':'Pull the charging handle back.',2);return}
  const o=pt(M,AR.muz);let d=norm(mul(ax(M,2),-1));const w=me.two?.00012:.004;d=norm(add(d,[rnd(-w,w),rnd(-w,w),rnd(-w,w)]));g.ch=false;shoot(o,d,true);emit({k:'s',o:o.map(r2),d:d.map(v=>Math.round(v*1e5)/1e5)});
  const u=ax(M,1),r=ax(M,0);casings.push({p:pt(M,AR.ej),v:add(mul(r,rnd(1.9,2.9)),mul(u,rnd(1.1,1.9))),q:rnd(6),w:rnd(20,34),t:T+30,me:GM.shell,s:'brass'});if(g.n>0){g.n--;g.ch=true;g.kick=1}else{g.lock=true;g.slide=1}
  const k=me.two?.55:2;me.rv[0]+=rnd(AR.rec[0],AR.rec[1])*k;me.rv[1]+=rnd(-AR.rec[2],AR.rec[2])*k;pulse('right',1,55);if(me.two)pulse('left',.6,45)}
function shoot(o,d,mine){bullets.push({p:o,v:mul(d,BAL.v),mine,t:T+2.4,done:0,a:o});flash={p:add(o,mul(d,.06)),t:.035,s:1,v:Math.random()*3|0};R.flash={p:add(o,mul(d,.3)),r:9,c:[3.2,2.0,1.0]};for(let i=0;i<4;i++)puff(add(o,mul(d,.05+i*.06)),add(mul(d,2.4-i*.5),[rnd(-.1,.1),rnd(.05,.25),rnd(-.1,.1)]),.03,.34,.7,.16,[.62,.62,.64]);const near=!Snd.ear||dist(o,Snd.ear.p)<25;Snd.hit(near?'shotAR':'farshot',o,1,near?60:900)}
// what it hits answers: earth throws a tall puff you can see through the scope, stone a pale one, steel sparks
function impact(p,n,d,b,far){const ty=b.ty,wall=!!b.wall,big=clamp(far/90,.35,2.6);if(ty==='metal'){Snd.hit('metal',p,.8,120);for(let i=0;i<12;i++)sparks.push({p:[...p],o:p,v:add(mul(norm(add(add(d,mul(n,-2*dot(d,n))),[rnd(-.7,.7),rnd(-.4,.8),rnd(-.7,.7)])),rnd(3,10)),[0,.6,0]),t:rnd(.08,.3)})}else Snd.hit(ty==='wood'?'wood':'stone',p,.8,120);const k=ty==='dirt'?[.36,.29,.19]:ty==='snow'?[.86,.90,.95]:ty==='wood'?[.42,.30,.18]:[.62,.59,.54];for(let i=0;i<5;i++)puff(add(p,mul(n,.05)),add(mul(n,rnd(1.2,3.4)*(ty==='dirt'?1.3:1)),[rnd(-.6,.6),rnd(-.1,.5),rnd(-.6,.6)]),.05*big,.85*big,rnd(.6,1.3),.42,k);if(!wall&&ty!=='metal')decals.push({me:MS.pool,m:frameOn(add(p,mul(n,.002)),n,.022),t:T+40,l:40,k:[1,T-200,1],n:rnd(60)})}
// a bullet flies its real curve in steps of 1/300 of a second (about 3 m)
function stepBullets(dt){for(const b of bullets){if(b.done)continue;let left=dt;b.a=b.p;while(left>1e-6&&!b.done){const h=Math.min(left,1/300);left-=h;const p0=b.p,q={p:b.p,v:b.v};flyStep(q,h);const v=sub(q.p,p0),L=len(v),d=mul(v,1/L),w=rayWorld(p0,d,L),lim=w?w.t:L;
      if(b.mine)for(const a of others.values()){if(!a.body||a.role!=='runner'||a.al===3||a.al===0)continue;const c0=a.body.ch?mP(a.body.ch):add(a.p,[0,1,0]);if(segDist(c0,p0,q.p)[0]>1.5)continue;const H=hitBody(a.body,p0,d,lim).filter(x=>!lost(a,x.part)&&!(a.shot===b&&a.shotP.has(x.part)));if(!H.length)continue;if(a.shot!==b){a.shot=b;a.shotP=new Set}const out=[];for(const x of H){a.shotP.add(x.part);const s=len(b.v),at=add(p0,mul(d,x.dist)),M=partX(a,x.part,.1),l=toPart(M,at),e=norm(sub(toPart(M,add(at,d)),l)),i=x.part,cut=s>560&&(i>3&&i%3===0?Math.random()<.35:i>3&&Math.random()<.07);out.push([i,...l.map(r3),...e.map(r3),cut?[i,r3(clamp(l[1],.04,PLEN[i])),r2(rnd(-.3,.3)),r2(rnd(-.3,.3))]:0]);b.v=mul(b.v,i>3||i===1?.86:.62);if(len(b.v)<170||out.length>3){b.done=1;break}}
        const sp=Math.round(len(q.v)),r=Math.round(dist(b.o||(b.o=[...me.p]),p0));paintHit(a,out,sp);emit({k:'h',to:a.id,b:out,v:sp});b.hit=1;if(a.al===1)toast('Hit '+a.name+' at '+r+' m: '+PARTS[out[0][0]].toLowerCase(),2)}
      else if(Snd.ear&&!b.wz){const e=Snd.ear.p,c0=segDist(e,p0,q.p);if(c0[0]<14&&c0[1]<1){b.wz=1;const at=add(p0,mul(v,c0[1]));Snd.hit('snap',at,clamp(1.15-c0[0]/14,.15,1),40);if(c0[0]<2)pulse('left',.25,30)}}
      if(w&&!b.done){const p=add(p0,mul(d,w.t));impact(p,w.n,d,w.b,Snd.ear?dist(p,Snd.ear.p):50);b.p=p;b.done=1;break}b.p=q.p;if(!b.done)b.v=mul(norm(q.v),Math.min(len(q.v),len(b.v)))}
    if(b.t<T||b.p[1]<-6)b.done=1}keep(bullets,b=>!b.done||!b.gone&&(b.gone=1))}
// paints a hit on somebody: a small hole where it went in, a torn one where it came out, and what flies out behind
function paintHit(a,L,v){if(!a.body)return;for(const h of L){const[part,x,y,z,dx,dy,dz,cut]=h;if(lost(a,part))continue;const M=partX(a,part,y);if(!M)continue;const at=pt(M,[x,y,z]),dir=norm(dr(M,[dx,dy,dz])),S0=skinAt(part,[x,y,z]);wound(a,part,at,dir,'stab',.5,null,{k:'bullet',len:.1,kg:0});splash(at,mul(dir,-1),.35);
    const B=a.body.filter(q=>q.i===part),bk=hitBody(B,add(at,mul(dir,.6)),mul(dir,-1),.6)[0],ex=bk?add(at,mul(dir,.6-bk.dist)):add(at,mul(dir,.12)),s=inkOf(a,part,1);if(s&&v>330){const e=skinAt(part,toPart(M,ex)),n=e.n,t=norm(cross(n,[.31,.9,.2])),b=cross(n,t),r=part<2?.024:part<4?.017:.014,an=rnd(TAU);for(let i=0;i<3;i++){const q=an+i*2.1,u=add(mul(t,Math.cos(q)),mul(b,Math.sin(q))),l=r*(i?1:1.5);openAt(s,3,skinAt(part,sub(e.p,mul(u,l*.7))).p,skinAt(part,add(e.p,mul(u,l*.7))).p,norm(cross(n,u)),.003+r*.16,.012,part>3?.010:.02,.6)}for(let i=0;i<9;i++)dab(s,e.p[0]+rnd(-.02,.02),e.p[1]+rnd(-.02,.02),e.p[2]+rnd(-.01,.01),rnd(.007,.018),rnd(.4,.95));note(a,{i:part,k:'cut',p:e.p,e:add(e.p,mul(t,.012)),f:part<4?1.1:.8,art:part>3&&Math.random()<.35});if(part===0){a.wnd.skull={p:e.p,n:e.n,d:dir,t:T,big:v>560}}}
    splash(ex,dir,part<4?1.7:1.2);if(part<4||cut)gibBurst(ex,mul(dir,2.4),part===0?7:4);{const w=rayWorld(ex,dir,2.4);if(w)for(let i=0;i<4;i++)mark(add(add(ex,mul(dir,w.t)),[rnd(-.2,.2),rnd(-.2,.2),rnd(-.05,.05)].map((q,j)=>w.n[j]?0:q)),w.n,rnd(.03,.09),70)}
    a.hv=mul(dir,2.4);a.ht=T;a.ln[2]+=dir[0]*1.6;a.ln[3]+=dir[2]*1.6;if(a.rag&&(a.rag.hit||a.rag.U))a.rag.hit(part,dir,3.5);Snd.hit(part===0?'skull':'punch',at,1,90);if(cut){const q=cut.map((v,i)=>nv(v,0,-1,i?1:15));addCut(a,q,dir);if(a===me)lostLimb(tidyCut(q)||[part])}}}

// ---------- flashbangs ----------
function throwFlash(p,v){const id=(Net.id||'me')+':'+evId;nades.push({id,p,v,q:rotV([rnd(-1,1),rnd(-1,1),0]),w:[rnd(-9,9),rnd(-4,4),rnd(-9,9)],t:T+RULE.fuse,mine:true});emit({k:'f',o:p.map(r2),v:v.map(r2)});Snd.hit('cloth',p)}
function stepNades(dt){for(const n of nades){if(n.t<=T){if(n.mine){bang(n.p);emit({k:'b',o:n.p.map(r2)})}else if(n.t<T-.6)bang(n.p);else continue;n.dead=1;continue}n.v[1]-=9.8*dt;const L=len(n.v)*dt,d=norm(n.v);let h=L>1e-5&&rayWorld(n.p,d,L+.03);if(!h&&L>.02)for(const a of people()){if(!a.body||a===me&&n.mine&&n.t-T>RULE.fuse-.25||dist(a.p,n.p)>2)continue;const q=hitBody(a.body,n.p,d,L+.02)[0];if(q){h={t:q.dist,n:mul(d,-1)};break}}if(h){n.p=add(n.p,mul(d,Math.max(0,h.t-.03)));const vn=dot(n.v,h.n);n.v=mul(sub(n.v,mul(h.n,1.42*vn)),.68);n.w=mul(n.w,.6);if(Math.abs(vn)>.8)Snd.hit('dropM',n.p,.5)}else n.p=add(n.p,mul(n.v,dt));n.q=m2q(m2(q2m(rotV(mul(n.w,dt)),[0,0,0]),q2m(n.q,[0,0,0])))}keep(nades,n=>!n.dead)}
// how much of the flash reaches your eyes. The sniper looks at a dark field through glass, so it hits them far harder
function bang(p){Snd.hit('bang',p,1,500);flash={p,t:.10,s:9,v:0};R.flash={p:add(p,[0,.3,0]),r:40,c:[14,14,15]};for(let i=0;i<7;i++)puff(p,[rnd(-1.6,1.6),rnd(.4,2.4),rnd(-1.6,1.6)],.25,1.4,rnd(1.2,2.6),.5,[.84,.85,.88]);const E=vr.hm?mP(vr.hm):add(me.p,[0,1.6,0]),v=sub(p,E),l=len(v),d=mul(v,1/l);if(rayWorld(E,d,l-.25))return;const look=vr.hm?mul(ax(vr.hm,2),-1):[0,0,-1],f=dot(look,d);let k=0,len0=0;
  if(me.role==='sniper'&&me.al===1){k=f>.45?.97:f>0?.7:.3;len0=f>.45?5.2:f>0?3:1.1;if(SC.on&&f>.2&&dot(mul(ax(scopeCam(),2),-1),d)>Math.cos(1.6*SC.A/me.zoom)){k=1;len0=7}}
  else if(l<16){k=(f>.3?.42:.16)*(1-l/16);len0=1.3}if(k>vr.blindK*(vr.blindT>T?1:0)){vr.blindK=k;vr.blindL=len0;vr.blindT=T+len0}if(l<16||me.role==='sniper'&&k>.6)Snd.hit('tone',null,me.role==='sniper'?.5:.8*(1-l/16))}
const blindNow=()=>{if(!(vr.blindT>T))return 0;const u=1-(vr.blindT-T)/vr.blindL;return vr.blindK*(u<.38?1:sm(1-(u-.38)/.62))};
function stepCasings(dt){for(const b of casings){if(b.rest)continue;b.v[1]-=9.8*dt;const n=add(b.p,mul(b.v,dt)),f=floorAt(n[0],n[2],b.p[1]+.03);if(n[1]<=f+.008){n[1]=f+.008;if(Math.abs(b.v[1])>.6){Snd.hit(b.s,n,.6);b.v=[b.v[0]*.5,-b.v[1]*.34,b.v[2]*.5];b.w*=.6}else b.rest=true}b.p=n;b.q+=b.w*dt}keep(casings,b=>b.t>T);if(casings.length>50)casings.shift()}

// ---------- dying, getting out, watching ----------
function dropAll(){for(const n of SIDE){const H=vr.hand&&vr.hand[n];if(H)letGo(n,H,true)}me.dg=[];me.two=null;me.run=false}
function die(){if(me.st===3)return;dropAll();me.st=3;me.blood=Math.min(me.blood,12);me.al=2;me.diedT=T;me.out=0;openSkull(me);Snd.hit('bodyfall',me.p);emit({k:'x',by:me.by||''});toast('You died. You can watch until the round ends.',5);addXP(RULE.xp.played)}
function getSafe(){if(me.al!==1)return;dropAll();me.al=3;me.diedT=T;score.safe=true;addXP(RULE.xp.safe,'You made it');emit({k:'y'});Snd.hit('bells',null)}
const watching=()=>me.role==='runner'&&(me.al===2&&T>me.diedT+4||me.al===3&&T>me.diedT+5);

// ---------- walking ----------
function slide(p,dx,dz,h){const n=Math.ceil(Math.hypot(dx,dz)/.12)||1,r=.27;for(let k=0;k<n;k++){for(const[i,d]of[[0,dx/n],[2,dz/n]]){const o=p[i];p[i]+=d;for(const b of cellAt(p[0],p[2]))if(p[0]>b.x0-r&&p[0]<b.x1+r&&p[2]>b.z0-r&&p[2]<b.z1+r&&b.y1>p[1]+.47&&b.y0<p[1]+h){p[i]=o;break}}const f=floorAt(p[0],p[2],p[1]+.47,.1);if(f>p[1])p[1]=f}}
// bodies are solid, limb by limb: every part of you against every part of whoever is close
const SHELL=[0,2,3,4,5,7,8,10,11,13,14];
function bump(){if(!me.body||me.st>1)return[0,0];let X=0,Z=0;const cap=(a,i)=>{const x=a.body.find(q=>q.i===i);if(!x)return null;const L=i===3?.06:PLEN[i];return[pt(x.m,[0,i===3?-.06:0,0]),pt(x.m,[0,L,0])]};let mine=null;
  for(const a of others.values()){if(!a.body||a.al===3||a.st>1||Math.abs(a.p[1]-me.p[1])>1.5)continue;const dx=me.p[0]-a.p[0],dz=me.p[2]-a.p[2],D=Math.hypot(dx,dz);if(D>1.5)continue;mine=mine||SHELL.map(i=>[i,cap(me,i)]).filter(q=>q[1]&&!lost(me,q[0]));for(let j=0;j<16;j++){if(j===1||j%3===0&&j>3||lost(a,j))continue;const B=cap(a,j);if(!B)continue;for(const[i,A]of mine){const q=closest(A[0],A[1],B[0],B[1]),r=THICK[i]*.92+THICK[j]*.92-q.d;if(r<=0)continue;let nx=q.a[0]-q.b[0],nz=q.a[2]-q.b[2],l=Math.hypot(nx,nz);if(l<.02){nx=dx;nz=dz;l=Math.hypot(nx,nz)||1}const k=Math.min(r,.12)/l,wx=nx*k,wz=nz*k;if(Math.abs(wx)>Math.abs(X))X=wx;if(Math.abs(wz)>Math.abs(Z))Z=wz}}}
  // ragdolls give way to feet
  for(const a of others.values()){const R0=a.rag&&(a.rag.U||a.rag);if(!R0||me.dg.some(d=>d[0]===a.id)||Math.hypot(a.p[0]-me.p[0],a.p[2]-me.p[2])>1.6)continue;for(let i=0;i<19;i++){const p=R0.p[i],x=p[0]-me.p[0],z=p[2]-me.p[2],l=Math.hypot(x,z),r=.17+RAG_R[i];if(l<r&&l>1e-3&&p[1]-me.p[1]<.5){p[0]+=x/l*(r-l)*.4;p[2]+=z/l*(r-l)*.4;R0.still=0}}}return[X*.55,Z*.55]}
// a hand stops at walls and at other people instead of going through them
function solidHand(m,from){const p=pt(m,[0,0,-.06]);let o=p;const d=sub(p,from),L=len(d);if(L>.1){const w=rayWorld(from,mul(d,1/L),L);if(w)o=add(add(from,mul(d,(w.t-.02)/L)),mul(w.n,.03))}for(const a of others.values()){if(!a.body||a.al===3||dist(a.p,me.p)>2.2)continue;for(const x of a.body){if(x.me!==MAIN[x.i]||lost(a,x.i))continue;const i=x.i,q=closest(o,o,mP(x.m),pt(x.m,[0,PLEN[i],0])),r=THICK[i]*.82+.028;if(q.d<r&&q.d>.004){o=add(o,mul(sub(q.a,q.b),(r-q.d)/q.d))}}}const e=sub(o,p);if(len(e)<.002)return m;const M=new Float32Array(m);for(let i=0;i<3;i++)M[12+i]+=e[i];return M}
// sprinting: it takes a moment to get up to speed, only works forward, and gets slower as your breath runs out.
// Pumping your arms makes you faster
function move(dt,ix,iz){let l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l;l=1}const V=me.v,adr=V.adr>0,play=me.role!=='lobby';let top=0;const leg=badLeg()?.62:((me.br|V.sp)&0xFC00)?.80:1,weak=clamp((me.blood-20)/45,.55,1);
  if(me.st===0){const fwd=l>.3&&iz<-.55*l,can=me.sp&&fwd&&me.cr<.35&&(me.stam>1||adr)&&!me.winded&&!me.dg.length&&!badLeg();me.run=can;const tired=lerp(.66,1,clamp(me.stam/40,0,1));top=can?(RULE.sprint*tired+(me.pump||0)*RULE.pump)*(adr?1.12:1):lerp(RULE.walk,RULE.crouch,me.cr)*l;top*=leg*weak*(V.mor>0?.94:1)*(V.crash>0?.85:1);if(me.dg.length){const n=Math.max(1,...me.dg.map(d=>{const a=byId(d[0]);return a?dragOf(a):1}));top=Math.min(top,n>1?RULE.drag2:RULE.drag)}}else if(me.st===1)top=dragOf(me)?0:RULE.crawl*l;
  if(l<.05)top=0;const v0=me.spd||0;me.spd=top>v0?Math.min(top,v0+RULE.accel*(v0<RULE.walk?3:1)*(adr?1.3:1)*dt):Math.max(top,v0-RULE.brake*dt);if(l>.05){me.dirX=lerp(me.dirX??ix,ix/l,1-Math.exp(-dt*(me.run?6:14)));me.dirZ=lerp(me.dirZ??iz,iz/l,1-Math.exp(-dt*(me.run?6:14)))}
  // breath: goes while you sprint or drag, comes back after a second of rest, faster standing still
  if(play&&me.st===0){const work=me.run?RULE.drain*(1+.35*(me.pump||0)):me.dg.length&&me.spd>.3?3.4:0;if(work&&!adr){me.stam=Math.max(0,me.stam-work*dt);me.restT=T;if(me.stam<=0){me.winded=true;me.sp=false;toast('Out of breath.',1.6)}}else if(T-(me.restT||0)>1.1)me.stam=Math.min(100,me.stam+dt*RULE.regen*(me.spd>.5?.5:1)*weak*(V.lung?.4:1))}else me.stam=Math.min(100,me.stam+dt*9);if(me.stam>26)me.winded=false;
  if(play&&me.st<2&&(me.stam<48||V.lung)&&T>(me.brT||0)){me.brT=T+lerp(1.15,2.1,me.stam/48);Snd.hit('breath',null,lerp(.9,.3,clamp(me.stam/48,0,1)))}
  const c0=Math.cos(me.yaw),s0=Math.sin(me.yaw),dx=((me.dirX||0)*c0+(me.dirZ||0)*s0)*me.spd*dt,dz=(-(me.dirX||0)*s0+(me.dirZ||0)*c0)*me.spd*dt,o=[...me.p],b=bump(),h=me.st?.5:lerp(1.75,1.2,me.cr);slide(me.p,dx+b[0],dz+b[1],h);
  // whoever stands where a wall comes up is pushed off it
  for(const w of WALLS)if(w.h>.05&&Math.abs(me.p[0]-w.x)<MAP.wallW/2+.3&&Math.abs(me.p[2]-w.z)<MAP.wallT/2+.3&&me.p[1]<w.h-.05){const s=me.p[2]>=w.z?1:-1;me.p[2]=w.z+s*(MAP.wallT/2+.31);me.p[1]=0}
  const v=Math.hypot(me.p[0]-o[0],me.p[2]-o[2])/dt;me.mv=lerp(me.mv,Math.min(1.4,v/3.2),1-Math.exp(-dt*12));if(me.mv<.03)me.mv=0;if(l>.05)me.md=[ix/l,iz/l];const ph=me.ph;me.ph+=v*dt*(me.st?5:me.run?1.85:2.5);if(v>.4&&!me.st&&Math.floor(ph/Math.PI)!==Math.floor(me.ph/Math.PI))Snd.hit(inLobby(me.p)&&!inLift(me.p)?'snow':'step',null,me.run?1:.6);
  const f=floorAt(me.p[0],me.p[2],me.p[1]+.47,.1);if(me.p[1]>f+.001){const drop0=me.p[1]-f;if(drop0<.25&&me.vy>=-1){me.p[1]=f;me.vy=0}else{me.vy-=9.8*dt;me.p[1]+=me.vy*dt;if(me.p[1]<=f){me.p[1]=f;me.vy=0}}}else me.vy=0;return[me.p[0]-o[0],me.p[2]-o[2]]}

// ---------- the round ----------
const running=()=>RD.run.filter(id=>{const a=byId(id);return a&&(a.rn===RD.n?a.al===1:RD.el<14)}).length;
const inLobbyAll=()=>people().filter(a=>a.role==='lobby'),ready=()=>people().filter(a=>a.role==='lobby'&&a.lift);
function pickSniper(ids){// never more than twice in a row; players who turned it off are only taken when nobody else is left
  const H=RD.hist,two=H.length>1&&H[0]===H[1]?H[0]:null,L=ids.filter(id=>id!==two),yes=L.filter(id=>{const a=byId(id);return a===me?opts.chance:a&&a.chance}),P=yes.length?yes:L;return P[Math.random()*P.length|0]}
function setPhase(ph,t,x){RD={...RD,...x,ph,t,el:0};onPhase()}
function hostStep(){const R0=ready(),n=R0.length;
  if(RD.ph==='lobby'){if(n>=RULE.min)setPhase('count',RULE.wait)}
  else if(RD.ph==='count'){if(n<RULE.min)return setPhase('lobby',0);if(n===inLobbyAll().length)RD.t=Math.min(RD.t,RULE.waitAll);if(RD.t<=0){let ids=R0.map(a=>a===me?Net.id:a.id).sort(()=>Math.random()-.5).slice(0,RULE.runners+1);const sn=pickSniper(ids);setPhase('load',RULE.load,{n:RD.n+1,sn,run:ids.filter(i=>i!==sn),tod:TODS.filter(t=>isNight(t)===(Math.random()<.5)).sort(()=>Math.random()-.5)[0]??600,hist:[sn,...RD.hist].slice(0,2),res:null})}}
  else if(RD.ph==='load'){if(RD.t<=0)setPhase('play',RULE.round+RULE.gate)}
  else if(RD.ph==='play'){const sn=byId(RD.sn),gone=RD.el>14&&(!sn||sn.rn!==RD.n);if(RD.el>4&&(!running()||gone||RD.t<=0)){const safe=RD.run.filter(id=>{const a=byId(id);return a&&a.rn===RD.n&&a.al===3}).length;setPhase('end',RULE.end,{res:{safe,of:RD.run.length,why:gone?'gone':RD.t<=0?'time':''}})}}
  else if(RD.ph==='end'&&RD.t<=0)setPhase('lobby',0)}
let phSeen='lobby0';
function onPhase(){const key=RD.ph+RD.n;if(key===phSeen)return;phSeen=key;const mine=RD.sn===Net.id||RD.run.includes(Net.id);
  if(RD.ph==='load'&&mine){me.role='load';Snd.hit('lift',null);vr.menu=false;vr.pm=null}
  if(RD.ph==='play'){if(me.role==='load'||mine&&me.role==='lobby'&&RD.el<6)enterField();resetWalls()}
  if(RD.ph==='end'&&RD.res){const r=RD.res;if(me.role==='sniper'&&!r.safe&&!r.why){addXP(RULE.xp.wipe,'Nobody got through')}Snd.hit(r.safe?'cheer':'gong',null,.7)}
  if(RD.ph==='lobby'&&me.role!=='lobby')toLobby();if(RD.ph==='lobby')for(const a of others.values())freshBody(a)}
function clean(){clearGore();smoke=[];casings=[];bullets=[];nades=[];vr.blindT=0}
function clearGore(){for(const p of pieces)dropPiece(p);pieces=[];bits=[];mist=[];decals=[];pools=[];sparks=[];clearSpill()}
function freshMe(){freshBody(me);Object.assign(me,{v:newVitals(),blood:100,stam:100,spd:0,sp:false,winded:false,crW:false,dg:[],two:null,it:['',''],kit:null,vy:0,cr:0,by:'',doses:3,rv:[0,0],rec:[0,0],gs:null,out:0,fv:null,dirX:0,dirZ:-1});vr.hand={left:{k:''},right:{k:''}};vr.spec=null;vr.menu=false;vr.pm=null}
function enterField(){clean();freshMe();score={walls:0,helps:0,kills:0,safe:false,xp:0};me.rn=RD.n;me.al=1;if(RD.sn===Net.id){me.role='sniper';me.p=[0,MAP.roof,7.15];me.gun={slide:0,trig:0,mag:true,n:AR.cap-1,ch:true,lock:false};me.zoom=4;me.zero=200;vr.reset={yaw:Math.PI};toast('You are the sniper. Stop them before they reach the tower.',5)}
  else{me.role='runner';const i=Math.max(0,RD.run.indexOf(Net.id));me.p=[-13+(i%10)*2.9,0,326+(i/10|0)*3+rnd(-.5,.5)];me.slots=opts.load.slice(0,slotsAt(levelOf(opts.xp).l));me.inv={};for(const k of me.slots)me.inv[k]=TOOLS[k].n;if(me.inv.kit)me.kitC=KITS.map(k=>k[1]);vr.reset={yaw:0};toast('You are a runner. Step on the green pads to raise the walls.',5)}}
function toLobby(){clean();freshMe();me.role='lobby';me.al=0;me.slots=[];me.inv={};me.p=[rnd(-3.5,3.5),0,MAP.lobby+15+rnd(-3,3)];vr.reset={yaw:0};DOOR.k=0}
function stepRound(dt){RD.t=Math.max(0,RD.t-dt);RD.el=(RD.el||0)+dt;
  // who runs the round? The smallest id that already knows the state of it
  let host=null;for(const[id,o]of others)if(o.rd&&(host===null||id<host))host=id;const early=T-joinT<2.6;hostNow=!early&&(host===null||(Net.id||'')<host)||Net.mode==='local'&&!others.size&&!early;if(host!==null&&!(hostNow)){const g=others.get(host).rd;if(g.n>RD.n||g.n===RD.n&&g.ph!==RD.ph||RD.fresh){RD={...g,el:g.el};onPhase();if(RD.ph==='play'&&Array.isArray(g.up))for(const[i,t]of g.up)if(WALLS[i]&&WALLS[i].t<0)raiseWall(i,t)}else if(Math.abs(g.t-RD.t)>1.2)RD.t=g.t}else if(hostNow)hostStep();
  me.lift=me.role==='lobby'&&inLift(me.p);DOOR.k=clamp(DOOR.k+(RD.ph==='load'?dt/1.6:-dt/1.6),0,1);
  if(RD.ph==='play'){if(RD.el>RULE.gate&&GATE.t<0){GATE.t=0;Snd.hit('rumble',[0,1,318],.8,90);if(me.role==='runner'&&me.al===1)toast('Run!',2)}stepWalls(dt);
    if(me.role==='runner'&&me.al===1){if(isSafe(me.p))getSafe();else if(me.st<2)for(const[i,w]of WALLS.entries())if(padReady(w)&&Math.abs(me.p[0]-w.pad[0])<.95&&Math.abs(me.p[2]-w.pad[2])<.95&&me.p[1]<.5){raiseWall(i);emit({k:'w',n:i});score.walls++;addXP(RULE.xp.wall);pulse('left',.7,120);pulse('right',.7,120);toast('Wall up for '+MAP.hold+' seconds',2)}}}
  if(RD.ph==='load'&&me.role==='load')vr.fade=clamp((1.6-RD.t)/1.4,0,1);else vr.fade=Math.max(0,(vr.fade||0)-dt*1.4)}

// ---------- telling the others ----------
const packM=m=>[...mP(m).map(v=>Math.round(v*1000)),...m2q(m).map(v=>Math.round(v*1000))],SR=['lobby','runner','sniper','load'];
let sendT=0,seqN=0;
function sync(dt){Net.poll();if(!Net.ch)return;if(T-joinT<1.5&&Net.peers.size>=Net.max){joinT=-9;return Net.onFull()}sendT-=dt;if(sendT<=0){sendT=1/12;evs=evs.filter(e=>T-e.t0<2.2).slice(-16);const V=me.v;let wpm=0;for(const w of V.w)if(!w.done&&w.r>.04)wpm|=1<<w.p;
    const s={z:++seqN,n:me.name,a:[...me.p.map(v=>Math.round(v*100)),Math.round((me.yaw%TAU)*1000),Math.round(me.cr*100),Math.round(me.mv*100),Math.round(me.md[0]*100),Math.round(me.md[1]*100),me.run?1:0,me.st,SR.indexOf(me.role),me.al,me.rn,(me.lift?1:0)|(opts.chance?2:0)|(me.two?4:0)|(me.gun.lock?8:0)|(me.gun.mag?16:0),me.br,me.bl,V.wr,V.sp,V.tq,wpm,Math.round(me.blood),levelOf(opts.xp).l,ITEMK.indexOf(me.it[0]),ITEMK.indexOf(me.it[1])],h:me.hp.map(Math.round),e:evs.map(({t0,...e})=>e)};
    if(me.vr&&me.al!==2)s.v=[packM(me.vr.h),packM(me.vr.l),packM(me.vr.r)];if(me.dg.length)s.d=me.dg;if(me.cp.length)s.c=me.cp;if(me.slots.length)s.q=me.slots.map(k=>[TK.indexOf(k),me.inv[k]|0]);if(me.kit&&me.kit.w)s.k=[me.kit.w,...me.kit.p.map(r2),r2(me.kit.y),r2(me.kit.o),me.kit.c];
    if(hostNow)s.g={n:RD.n,ph:RD.ph,t:r2(RD.t),el:r2(RD.el||0),sn:RD.sn,run:RD.run,tod:RD.tod,hist:RD.hist,res:RD.res,up:WALLS.map((w,i)=>[i,r2(w.t)]).filter(q=>q[1]>=0)};Net.send(s)}
  for(const[id,d]of Net.peers){const s=d&&d.s;if(!s||!Array.isArray(s.a))continue;let o=others.get(id);const a=s.a,P=[nv(a[0],0,-1e6,1e6)/100,nv(a[1],0,-1e6,1e6)/100,nv(a[2],0,-1e6,1e6)/100];
    if(!o){o=newPerson({id,p:P,net:P,vel:[0,0,0],yaw:nv(a[3],0,-1e5,1e5)/1000,last:0,z:-1});for(const e of Array.isArray(s.e)?s.e:[])o.last=Math.max(o.last,nv(e&&e.i,0,0,1e9));others.set(id,o);toast(String(s.n||'A player').slice(0,14)+' joined',2)}
    const k=1-Math.exp(-dt*14);if(s.z!==o.z){const dtN=clamp(T-(o.zt||T-.08),.04,.5);o.vel=dist(P,o.net)>4?[0,0,0]:mix3(o.vel,mul(sub(P,o.net),1/dtN),.6);o.z=s.z;o.zt=T;o.net=P;o.name=String(s.n||'Player').slice(0,14);const st0=o.st,role0=o.role;o.cr=nv(a[4],0,0,100)/100;o.mv=nv(a[5],0,0,200)/100;o.md=[nv(a[6],0,-100,100)/100,nv(a[7],-100,-100,100)/100];o.run=!!a[8];o.st=int(a[9],0,0,3);o.role=SR[int(a[10],0,0,3)];o.al=int(a[11],0,0,3);o.rn=int(a[12],0,0,1e9);const f=int(a[13],0,0,63);o.lift=!!(f&1);o.chance=!!(f&2);o.two=f&4?1:null;o.gun.lock=!!(f&8);o.gun.mag=!!(f&16);o.br=int(a[14],0,0,65535);o.bl=int(a[15],0,0,63);o.wr=int(a[16],0,0,65535);o.sp=int(a[17],0,0,65535);o.tq=int(a[18],0,0,65535);o.wpm=int(a[19],0,0,65535);o.gb=nv(a[20],100,0,100);o.lv=int(a[21],1,1,999);o.it=[ITEMK[int(a[22],0,0,10)]||'',ITEMK[int(a[23],0,0,10)]||''];if(Array.isArray(s.h))for(let i=0;i<6;i++)o.hp[i]=nv(s.h[i],100,0,100);
      o.dg=Array.isArray(s.d)?s.d.slice(0,2).filter(Array.isArray).map(q=>[String(q[0]),q[1]?1:0,int(q[2],0,0,18)]):[];o.belt=Array.isArray(s.q)?s.q.slice(0,5).filter(Array.isArray).map(q=>[TK[int(q[0],0,0,4)],int(q[1],0,0,9)]):[];o.kit=Array.isArray(s.k)?{w:int(s.k[0],0,0,3),p:[nv(s.k[1],0),nv(s.k[2],0),nv(s.k[3],0)],y:nv(s.k[4],0),o:nv(s.k[5],0,0,1),c:Array.isArray(s.k[6])?s.k[6].slice(0,4).map(v=>int(v,0,0,9)):[0,0,0,0]}:null;
      o.rd=null;const g=s.g;if(g&&typeof g==='object'&&['lobby','count','load','play','end'].includes(g.ph))o.rd={n:int(g.n,0,0,1e9),ph:g.ph,t:nv(g.t,0,0,3600),el:nv(g.el,0,0,3600),sn:String(g.sn||''),run:Array.isArray(g.run)?g.run.slice(0,RULE.runners).map(String):[],tod:nv(g.tod,600,0,1800),hist:Array.isArray(g.hist)?g.hist.slice(0,2).map(String):[],res:g.res&&typeof g.res==='object'?{safe:int(g.res.safe,0,0,99),of:int(g.res.of,0,0,99),why:String(g.res.why||'')}:null,up:Array.isArray(g.up)?g.up.slice(0,30).filter(Array.isArray).map(q=>[int(q[0],0,0,99),nv(q[1],0,0,60)]):[]};
      if(role0!==o.role||dist(o.p,P)>8){freshBody(o);o.p=P;o.vel=[0,0,0];o.vrL=null}if(o.st!==st0&&o.st>0&&st0===0){o.fv=mul(o.vel,.8);if(o.st===1)o.kd=T+1.5}if(o.st===3&&st0!==3)openSkull(o);setCuts(o,s.c);
      if(Array.isArray(s.v)&&s.v.length===3&&s.v.every(q=>Array.isArray(q)&&q.length===7&&q.every(n=>typeof n==='number'&&isFinite(n)))){const m=s.v.map(q=>q2m(q.slice(3),q.slice(0,3).map(v=>clamp(v/1000,-2.5,2.5))));o.vt=m;if(!o.vr)o.vr={h:m[0],l:m[1],r:m[2]}}else{o.vr=null;o.vt=null}}
    if(!o.rag){const w=add(o.net,mul(o.vel,Math.min(.16,T-o.zt+.04)));o.p=dist(o.p,w)>5?w:mix3(o.p,w,k)}let dy=nv(a[3],0,-1e5,1e5)/1000-o.yaw;dy=((dy+Math.PI)%TAU+TAU)%TAU-Math.PI;o.yaw+=dy*k;if(o.vt&&o.vr)o.vr={h:mMix(o.vr.h,o.vt[0],k),l:mMix(o.vr.l,o.vt[1],k),r:mMix(o.vr.r,o.vt[2],k)};{const p0=o.ph;o.ph+=o.mv*3.2*dt*(o.run?1.85:2.4);if(o.mv>.15&&!o.st&&Math.floor(p0/Math.PI)!==Math.floor(o.ph/Math.PI))Snd.hit(inLobby(o.p)?'snow':'step',o.p,o.run?1:.6)}
    for(const e of Array.isArray(s.e)?s.e:[]){const i=nv(e&&e.i,0,0,1e9);if(i<=o.last)continue;o.last=i;heard(o,e)}}
  for(const[id,o]of others)if(!Net.peers.has(id)){toast(o.name+' left',2);clearCuts(o);setTorso(o,0);others.delete(id)}}
const vec=(v,m=1e4)=>Array.isArray(v)&&v.length>2?v.slice(0,3).map(q=>nv(q,0,-m,m)):null;
// something another player did
function heard(o,e){if(!e||typeof e!=='object')return;const p=vec(e.o);
  if(e.k==='s'&&p&&vec(e.d,1)&&o.role==='sniper'){shoot(p,norm(vec(e.d,1)),false);o.rv[0]+=2.4;o.gun.kick=1}
  else if(e.k==='h'&&Array.isArray(e.b)&&o.role==='sniper'){const a=byId(String(e.to)),v=nv(e.v,600,0,1100),L=e.b.slice(0,4).filter(h=>Array.isArray(h)&&h.length>=7).map(h=>[int(h[0],2,0,15),...h.slice(1,7).map(q=>nv(q,0,-1,1)),Array.isArray(h[7])?h[7].slice(0,4):0]);if(!a||a.role!=='runner')return;paintHit(a,L,v);if(a===me&&me.al===1){me.by=o.id;let s=v;for(const h of L){if(h[7]===0||!h[7])shotThrough(h[0],h.slice(1,4),norm(h.slice(4,7)),s);s*=h[0]>3?.9:.7}}}
  else if(e.k==='w')raiseWall(int(e.n,-1,-1,99));else if(e.k==='f'&&p&&vec(e.v,40))nades.push({p,v:vec(e.v,40),q:[0,0,0,1],w:[7,2,5],t:T+RULE.fuse});else if(e.k==='b'&&p){const n=nades.find(n=>!n.mine&&dist(n.p,p)<14);if(n)n.dead=1;keep(nades,n=>!n.dead);bang(p)}
  else if(e.k==='m'&&e.to===Net.id&&me.al===1){const k=ITEMK[int(e.m,0,0,10)];if(['roll','tq','splint','clot','morph','adr'].includes(k)){toast(o.name+' is helping you.',2);medOn(k,int(e.i,0,0,15))}}
  else if(e.k==='k'&&e.to===Net.id&&me.kitC){const j=int(e.n,0,0,3);me.kitC[j]=Math.max(0,me.kitC[j]-1)}
  else if(e.k==='x'){if(e.by===Net.id&&me.role==='sniper'){score.kills++;addXP(RULE.xp.kill,o.name+' is dead')}else toast(o.name+' is dead. '+Math.max(0,running()-(o.al===1?1:0))+' still running',2.5)}
  else if(e.k==='y'){toast(o.name+' made it to the tower',2.5);if(me.lastDrag===o.id&&T-me.lastDragT<25)addXP(RULE.xp.drag,'You got '+o.name+' to safety')}}
