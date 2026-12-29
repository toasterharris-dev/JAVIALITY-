'use strict';
// Your headset and two hands: grabbing, the medkit, the rifle, the panels, and the picture of every frame.
{
const $=i=>document.getElementById(i),STAND=1.64;
let mode='menu',cv,last=0,orbit=0,watchT=0,fovy=1;
vr.hand={left:{k:''},right:{k:''}};vr.blindT=0;vr.blindK=0;
const IDX={left:0,right:1},other=n=>n==='left'?'right':'left',palm=(n,m)=>pt(m,[n==='left'?.018:-.018,0,-.058]);
const beltAt=k=>{const b=me.body;if(k==='kit')return pt(m2(b.pel,SLOT.kit),[0,.03,0]);const j=me.slots.filter(q=>q!=='kit').indexOf(k);return mP(beltM(me,j))};

// ---------- taking and letting go ----------
function grab(n,p){const H=vr.hand[n],O=vr.hand[other(n)];if(H.k||noHand(me,n))return;
  // the pin of a flashbang in the other hand
  if(O.k==='flash'&&dist(p,pt(m2(O.m,inFist(other(n))),[.02,.058,0]))<.12){O.k='pinned';Snd.hit('pin',p);pulse(n,.7,40);casings.push({p:[...p],v:[rnd(-1,1),1,rnd(-1,1)],q:0,w:14,t:T+8,me:MS.pin,s:'pin'});return}
  let b=null;const near=(d,max,f)=>{if(d<max&&(!b||d/max<b.d))b={d:d/max,f}};
  for(const a of people()){if(!a.kit||!a.kit.w||a!==me&&dist(a.p,me.p)>3)continue;const M=kitM(a),q=a.kit;if(a===me&&q.o<.3)near(dist(p,pt(M,[0,.055,.088])),.12,()=>{H.lid=true;Snd.hit('click',p,.6)});
    if(q.o>.35)KITS.forEach(([k,,[x,z]],i)=>{if(q.c[i]>0)near(dist(p,pt(M,[x,.045,z])),.085,()=>{H.k=k;H.from='kit';H.kitOf=a;H.ki=i;q.c[i]--;if(a===me)me.kitC=q.c;else emit({k:'k',to:a.id,n:i});Snd.hit('cloth',p);toast(KITNAME[k]+hint(k),2.6)})});
    if(a===me&&q.w===3)near(dist(p,pt(M,[0,.04,-.06])),.17,()=>{q.w=IDX[n]+1;H.k='kit';Snd.hit('gripM',p)})}
  if(me.role==='runner'){for(const k of me.slots)if(me.inv[k]>0)near(dist(p,beltAt(k)),k==='kit'?.17:.125,()=>{me.inv[k]--;H.k=k;H.from='belt';H.prog=0;H.told=0;if(k==='kit')me.kit={w:IDX[n]+1,p:[...me.p],y:me.yaw,o:0,c:me.kitC||KITS.map(q=>q[1])};Snd.hit('cloth',p);toast(TOOLS[k].name+(k==='kit'||k==='flash'?'. '+TOOLS[k].tip:hint(k)),3)});
    // hold on to somebody who is down
    for(const a of others.values()){if(!a.body||a.role!=='runner'||a.al===3||!(a.st>0)||dist(a.p,me.p)>2.6)continue;for(let i=0;i<16;i++){if(lost(a,i))continue;const x=partM(a,i);if(!x)continue;const q=closest(p,p,mP(x),pt(x,[0,i===3?.05:PLEN[i],0])),d=q.d-THICK[i];near(Math.max(0,d)+.02,.13,()=>{me.dg=[...me.dg.filter(g=>g[1]!==IDX[n]),[a.id,IDX[n],RAG_NEAR[i]]];H.drag=a.id;me.lastDrag=a.id;Snd.hit('cloth',p,1);toast('Dragging '+a.name,1.6)})}}}
  if(b){b.f();pulse(n,.5,35)}}
const hint=k=>({roll:': wrap it round the wound.',tq:': hold it on the arm or leg and pull the trigger.',splint:': hold it on the break and pull the trigger.',clot:': bring it to a mouth.',morph:': bring it to a mouth.',adr:': press it on a thigh and pull the trigger.'})[k]||'';
letGo=(n,H,force)=>{if(H.drag){me.dg=me.dg.filter(g=>g[1]!==IDX[n]);H.drag=null}if(H.lid){H.lid=false;if(me.kit)me.kit.to=me.kit.o>.32?1:0}const k=H.k;if(!k)return;H.k='';H.prog=0;H.wp=null;H.sip=0;H.told=0;const p=H.p||add(me.p,[0,1,0]);
  if(k==='pinned'){const v=force?[0,0,0]:mul(H.v||[0,0,0],1.3),s=len(v);throwFlash(p,s>26?mul(v,26/s):v)}
  else if(k==='kit'){if(!force&&me.body&&dist(p,beltAt('kit'))<.20&&me.kit.o<.2){me.inv.kit=1;me.kitC=me.kit.c;me.kit=null}else{const M=kitM({...me,kit:{...me.kit,w:IDX[n]+1}}),q=mP(M),z=ax(M,2);me.kit={...me.kit,w:3,p:[q[0],Math.max(floorAt(q[0],q[2],q[1]+.1),floorAt(me.p[0],me.p[2],me.p[1]+.3)),q[2]],y:Math.atan2(z[0],z[2])}}Snd.hit('dropW',p,.6)}
  else if(k==='mag'){if(H.used)H.used=0;else casings.push({p:[...p],v:[0,-.5,0],q:0,w:3,t:T+20,me:GM.mag,s:'dropM'})}
  else if(H.from==='kit'&&H.kitOf===me&&me.kitC){me.kitC[H.ki]++;Snd.hit('cloth',p,.6)}else if(me.inv){if(H.from==='kit'){if(me.kitC)me.kitC[H.ki]++}else me.inv[k]=(me.inv[k]|0)+1;Snd.hit('cloth',p,.6)}};

// ---------- the rifle in your hands ----------
function rifleHands(dt,L,Rr){const g=me.gun,G=me.Gw,H=vr.hand.left;if(!G)return;const lp=L&&palm('left',H.m),gl=L&&pt(mI(G),lp);
  if(g.kick>0){g.kick-=dt*13;g.slide=Math.sin(clamp(g.kick,0,1)*Math.PI)}else if(vr.rack==null)g.slide=g.lock?1:0;
  if(Rr){if(Rr.dn(0)&&!vr.over&&me.al===1)fire();if(Rr.dn(4)&&g.mag){g.mag=false;g.n=0;Snd.hit('magOut',mP(G));casings.push({p:pt(G,[0,-.03,.01]),v:mul(ax(G,1),-1.2),q:0,w:3,t:T+30,me:GM.mag,s:'dropM'})}
    if(Math.abs(Rr.y)>.3){const z=me.zoom;me.zoom=clamp(me.zoom*Math.exp(-Rr.y*dt*1.5),3,12);if(Math.floor(z)!==Math.floor(me.zoom))pulse('right',.15,10)}}
  if(!L)return;me.breath=clamp(me.breath+(me.hold?-dt/5:dt/7),0,1);me.hold=L.b[0]&&me.breath>.02&&!me.holdX;if(me.breath<=.02)me.holdX=true;if(!L.b[0])me.holdX=false;
  if(L.dn(4)||L.up(5)&&!vr.yH){me.zero=clamp(me.zero+(L.dn(4)?-50:50),50,400);Snd.hit('click',mP(G),.5);pulse('left',.3,15);toast('Scope set to '+me.zero+' m',1.4)}
  const atPull=dist(gl,AR.pull)<.105,onGuard=closest(gl,gl,[0,.045,-.19],[0,.045,-.50]).d<.11;
  if(L.dn(1)&&!H.k){if(atPull)vr.rack=gl[2];else if(onGuard){me.two=1;pulse('left',.4,30)}else{const M=me.body.pel,q=pt(mI(M),lp);if(q[2]<.05&&Math.abs(q[0])<.34&&Math.abs(q[1]-.02)<.24){H.k='mag';Snd.hit('gripM',lp);pulse('left',.6,40)}}}
  if(me.two&&(!L.b[1]||closest(gl,gl,[0,.045,-.15],[0,.045,-.55]).d>.36))me.two=null;
  if(H.k==='mag'&&!g.mag&&dist(pt(m2(H.m,magHold('left')),AR.top),pt(G,AR.feed))<.12){H.used=1;letGo('left',H);g.mag=true;g.n=AR.cap;Snd.hit('magIn',mP(G));pulse('left',.9,60);pulse('right',.5,40);if(!g.ch)toast('Pull the charging handle.',2)}
  if(vr.rack!=null){const z=clamp((gl[2]-vr.rack)/AR.trav,0,1);g.slide=Math.max(z,g.lock?1:0);if(z>.85&&!vr.rk){vr.rk=true;Snd.hit('bolt',mP(G),.8);pulse('left',.6,40)}if(L.up(1)){if(vr.rk){if(g.ch)casings.push({p:pt(G,AR.ej),v:add(mul(ax(G,0),1.2),[0,1.2,0]),q:0,w:9,t:T+20,me:GM.shell,s:'brass'});g.ch=false;if(g.mag&&g.n>0){g.n--;g.ch=true;g.lock=false}else g.lock=!!g.mag;Snd.hit('bolt',mP(G));pulse('left',.7,40)}g.slide=g.lock?1:0;vr.rack=null;vr.rk=false}}}

// ---------- every frame: read the headset ----------
function readXR(fr){const vp=fr.getViewerPose(vr.ref);if(!vp)return null;const hands={};for(const s of vrs.inputSources){if(!s.gamepad||!s.gripSpace||!IDX.hasOwnProperty(s.handedness))continue;const g=fr.getPose(s.gripSpace,vr.ref),r=fr.getPose(s.targetRaySpace,vr.ref);if(!g||!r)continue;const m=new Float32Array(r.transform.matrix),q=g.transform.matrix,a=s.gamepad.axes;m[12]=q[12];m[13]=q[13];m[14]=q[14];hands[s.handedness]={m,b:s.gamepad.buttons.map(b=>b.pressed),v:s.gamepad.buttons.map(b=>b.value),x:a[2]??a[0]??0,y:a[3]??a[1]??0}}return{vp,head:new Float32Array(vp.transform.matrix),hands}}
function input(dt,I0){const h0=I0.head,Rg=()=>m2(mT(...vr.rig),mY(vr.yaw));if(vr.reset){const f=mul(ax(h0,2),-1);vr.yaw=(vr.reset.yaw||0)-Math.atan2(-f[0],-f[2]);const q=pt(mY(vr.yaw),mP(h0));vr.rig=[me.p[0]-q[0],me.p[1],me.p[2]-q[2]];me.cam=me.p[1];me.lean=0;vr.reset=null}
  const hs={};for(const n of SIDE){const s=I0.hands[n];if(!s){vr.b[n]=null;continue}const old=vr.b[n]||[];hs[n]={...s,dn:i=>s.b[i]&&!old[i],up:i=>!s.b[i]&&!!old[i]};vr.b[n]=s.b}const L=hs.left,Rr=hs.right;vr.raw=h0[13];
  let ix=L&&Math.abs(L.x)>.15?L.x:0,iz=L&&Math.abs(L.y)>.15?L.y:0;const spec=watching(),busy=vr.fade>.3;if(!spec)vr.spec=null;else if(!vr.spec)hop();
  let H=m2(Rg(),h0);
  // turning in steps
  if(Rr){if(Math.abs(Rr.x)>.75&&!vr.turned&&!(SC.on&&Math.abs(Rr.y)>.3)){vr.turned=true;const a=-Math.sign(Rr.x)*Math.PI/6,p=[H[12],0,H[14]];vr.yaw+=a;const e=dr(mY(a),sub([vr.rig[0],0,vr.rig[2]],p));vr.rig[0]=p[0]+e[0];vr.rig[2]=p[2]+e[2];H=m2(Rg(),h0)}else if(Math.abs(Rr.x)<.4)vr.turned=false;if(Rr.dn(3))me.crW=!me.crW}
  if(spec){// watching: fly where you look, trigger jumps to the next runner
    const f=mul(ax(H,2),-1),r=ax(H,0),v=add(mul(f,-iz),mul(r,ix));for(let i=0;i<3;i++)vr.spec[i]=vr.spec[i]+v[i]*dt*11;vr.spec[1]=clamp(vr.spec[1]+(Rr&&Math.abs(Rr.y)>.3?-Rr.y*dt*6:0),1,80);vr.spec[0]=clamp(vr.spec[0],-61,61);vr.spec[2]=clamp(vr.spec[2],-21,346);if(Rr&&Rr.dn(0)&&!vr.over)hop();if(Rr&&Rr.dn(0)&&vr.over)vr.over();const q=pt(mY(vr.yaw),mP(h0));vr.rig=[vr.spec[0]-q[0],vr.spec[1]-q[1],vr.spec[2]-q[2]];H=m2(Rg(),h0);vr.ray=Rr?m2(Rg(),Rr.m):H;menuKey(L,dt);return H}
  const f=mul(ax(H,2),-1);if(!me.rag)me.yaw=Math.atan2(-f[0],-f[2]);
  // leaning keeps your feet where they are; stepping or walking takes the body along
  if(me.st<2&&!me.rag){const hx=H[12]+Math.sin(me.yaw)*.1-me.p[0],hz=H[14]+Math.cos(me.yaw)*.1-me.p[2],off=Math.hypot(hx,hz);vr.stepT=off>.09?(vr.stepT||0)+dt:0;const go=vr.walk?dt*10:off>RULE.lean?1:vr.stepT>.55?dt*4:0,k=off>1.2?1:off>RULE.lean&&!vr.walk?1-RULE.lean/off:Math.min(1,go);if(k)slide(me.p,hx*k,hz*k,1.2);me.lean=off;if(off>.8){vr.rig[0]-=hx*.2;vr.rig[2]-=hz*.2}}
  if(L&&L.dn(3))me.sp=!me.sp;if(Math.hypot(ix,iz)<.2)me.sp=false;if(mode!=='play'||vr.cal||busy||vr.menu||me.st>1||RD.ph==='load'&&me.role==='load')ix=iz=0;
  // arms that pump make a faster sprint
  {let s=0;for(const n of SIDE)if(hs[n]){const y=hs[n].m[13]-h0[13],z=hs[n].m[14]-h0[14],q=vr.pm0&&vr.pm0[n];if(q)s+=Math.hypot(y-q[0],z-q[1])/dt;(vr.pm0=vr.pm0||{})[n]=[y,z]}me.pump=lerp(me.pump||0,clamp((s/2-.7)/1.5,0,1),1-Math.exp(-dt*4))}
  vr.walk=Math.hypot(ix,iz)>.15;const b0=[...me.p],mv=me.rag?[0,0]:move(dt,ix,iz);if(me.rag){const d=[me.p[0]-(vr.rp||me.p)[0],me.p[2]-(vr.rp||me.p)[2]];vr.rig[0]+=d[0];vr.rig[2]+=d[1];vr.rp=[...me.p]}else{vr.rp=null;vr.rig[0]+=mv[0];vr.rig[2]+=mv[1]}
  me.cam=Math.abs((me.cam??me.p[1])-me.p[1])>1?me.p[1]:lerp(me.cam??me.p[1],me.p[1],1-Math.exp(-dt*14));vr.drop=lerp(vr.drop||0,me.st===1?.74:me.st>1?1.2:me.crW?.5:0,1-Math.exp(-dt*7));vr.rig[1]=me.cam-vr.drop+(vr.off||0);H=m2(Rg(),h0);if(H[13]<me.p[1]+.3){vr.rig[1]+=me.p[1]+.3-H[13];H=m2(Rg(),h0)}
  me.cr=clamp((1.5-(H[13]-me.p[1])-Math.min(.25,(me.lean||0)**2*.7))/.5,0,1);{const h=mP(H);vr.inWall=cellAt(h[0],h[2]).some(b=>!b.ghost&&h[0]>b.x0&&h[0]<b.x1&&h[1]>b.y0&&h[1]<b.y1&&h[2]>b.z0&&h[2]<b.z1)}
  // hands. They stop at walls and people; what they do is still measured where they really are
  const I=mI(m2(mT(...me.p),mY(me.yaw))),sh=pt(H,[0,-.22,.05]);for(const n of SIDE){const Q=vr.hand[n],w=hs[n]?m2(Rg(),hs[n].m):m2(H,mT(n==='left'?-.25:.25,-.5,-.2)),p=palm(n,w);Q.raw=w;Q.m=me.st<2&&!me.rag&&!Q.k&&!Q.drag?solidHand(w,sh):w;Q.p=p;const V=Q.tr0||(Q.tr0=[]);V.push([T,p]);while(V.length>2&&T-V[0][0]>.075)V.shift();Q.v=mul(sub(p,V[0][1]),1/Math.max(.012,T-V[0][0]))}
  me.vr={h:m2(I,H),l:m2(I,vr.hand.left.m),r:m2(I,vr.hand.right.m)};const cl=h=>h?[h.v[1]*.9+.1,.15+(h.v[0]||0)*.95,.15+h.v[1]*1.05,.15+h.v[1]*1.1,.15+h.v[1]*1.15]:null;me.lc=cl(L);me.rc=cl(Rr);vr.ray=vr.hand.right.raw;
  if(Rr&&Rr.dn(0)&&vr.over){vr.over();pulse('right',.4,30)}
  if(mode==='play'&&me.al===1&&me.st<2&&me.body){if(me.role==='sniper')rifleHands(dt,L,Rr);else for(const n of SIDE){const h=hs[n],Q=vr.hand[n];if(!h){continue}if(h.dn(1)){grab(n,Q.p);if(Q.k)Q.m=Q.raw}if(h.up(1))letGo(n,Q);const tr=h.v[0]||0;
      if(Q.lid&&me.kit&&me.kit.w){const q=pt(mI(kitM(me)),Q.p),a=Math.atan2(q[1]-.052,q[2]+.087);me.kit.o=clamp((a<-1.6?a+TAU:a)/1.95,0,1);me.kit.to=undefined}
      if(Q.k==='kit'&&h.dn(0))me.kit.to=me.kit.o>.5?0:1;if(Q.k==='flash'&&h.dn(0)){Q.k='pinned';Snd.hit('pin',Q.p);pulse(n,.7,40)}
      if(Q.k&&!['kit','flash','pinned'].includes(Q.k)&&treat(n,Q,Q.p,tr,dt)){Q.k='';Q.prog=0;Q.wp=null;Q.sip=0}
      if(Q.drag){const a=others.get(Q.drag),g=me.dg.find(g=>g[1]===IDX[n]);if(!a||!g||a.al===3||a.st===0)letGo(n,Q);else{const R0=a.rag&&(a.rag.U||a.rag);if(R0&&dist(R0.p[g[2]],handAt(me,IDX[n])||Q.p)>1.15)letGo(n,Q);me.lastDragT=T}}}
    if(me.kit&&me.kit.to!==undefined){const k=me.kit;k.o+=clamp(k.to-k.o,-dt*4,dt*4);if(k.o===k.to)k.to=undefined}}
  me.it=[vr.hand.left.k,vr.hand.right.k];menuKey(L,dt);return H}
function menuKey(L,dt){vr.yH=false;if(L&&L.b[5]){vr.yT=(vr.yT||0)+dt;if(vr.yT>.6&&!vr.yD){vr.yD=true;if(mode==='play'){vr.menu=!vr.menu;vr.pm=null;pulse('left',.5,40)}}}else{vr.yH=!!vr.yD;vr.yT=0;vr.yD=false}}
// the next place to watch from
let hopI=0;function hop(){const L=[...others.values()].filter(a=>a.role==='runner'&&a.al===1),a=L.length?L[hopI++%L.length]:null,p=a?a.p:me.al===3?[0,0,30]:me.p;vr.spec=[p[0]+(a?0:3),p[1]+2.6,p[2]+5];if(a)toast('Watching '+a.name+'. Trigger: next player',2.5)}

// ---------- panels ----------
function setHeight(){vr.off=clamp(STAND-vr.raw,-.9,.9);vr.cal=false;vr.pm=null;try{localStorage.setItem('island-height',String(vr.off))}catch(e){}Snd.hit('click',null);toast('Height set.')}
const leaves=()=>{const n=ready().length,all=inLobbyAll().length;return RD.ph==='count'?n+' of '+all+' players in. Leaves in '+Math.ceil(RD.t)+' s':RD.ph==='load'?'Going down':RD.ph==='play'||RD.ph==='end'?'A round is running. '+running()+' still in it':n<2?'Waiting for one more player':'Leaving soon'};
function toggle(k){const m=slotsAt(levelOf(opts.xp).l),i=opts.load.indexOf(k);if(i>=0)opts.load.splice(i,1);else if(opts.load.length>=m)return toast('You can carry '+m+' tools. Take one out first.',2.5);else opts.load.push(k);saveOpts();Snd.hit('cloth',null)}
function panelNow(){if(vr.cal)return{t:'Set your height',l:'Stand up straight and look forward',b:[['Set my height',setHeight,1],...(vr.saved!=null?[['Use my last height',()=>{vr.off=vr.saved;vr.cal=false;vr.pm=null}]]:[])]};
  if(mode!=='play'){if(vr.busy)return{t:'Joining',l:'One moment',b:[['Please wait',null]]};if(vr.pad!=null)return{t:'Lobby code',l:vr.pad||'Tap the numbers',cols:3,b:[...'123456789'].map(n=>[n,()=>{if(vr.pad.length<6)vr.pad+=n}]).concat([['Delete',()=>vr.pad=vr.pad.slice(0,-1)],['0',()=>{if(vr.pad.length<6)vr.pad+='0'}],['Join',vr.pad.length>1&&(()=>play(vr.pad,Net.list.some(l=>l.code===vr.pad&&l.pub))),1],['Back',()=>vr.pad=null]])};
    return{t:'Javi’s Island',l:{online:'Online',local:'No server here, so no other players',offline:'Connection lost',starting:'Connecting'}[Net.mode],b:[['Join a random lobby',()=>play(Net.random()||Net.newCode(),true),1],['Join with a code',()=>vr.pad=''],['Create a public lobby',()=>play(Net.newCode(),true)],['Create a private lobby',()=>play(Net.newCode(),false)],...Net.list.filter(l=>l.pub&&l.n<Net.max).slice(0,3).map(l=>['Lobby '+l.code,()=>play(l.code,true),0,l.n+' of '+Net.max]),['Set my height again',()=>{vr.cal=true;vr.pm=null}],['Leave VR',()=>vrs&&vrs.end()]]}}
  const chance=['Sniper chance: '+(opts.chance?'on':'off'),()=>{opts.chance=!opts.chance;saveOpts()},opts.chance];
  if(vr.menu)return{t:'Lobby '+(Net.code||''),l:others.size+1+' of '+Net.max+' players.  '+({online:'Connected',local:'Not connected',offline:'Connection lost',starting:'Connecting'}[Net.mode]),b:[chance,['Graphics: '+(Gfx.low?'low':'high'),()=>setGfx(!Gfx.low)],['Set my height again',()=>{vr.menu=false;vr.cal=true;vr.pm=null}],['Close',()=>vr.menu=false],['Leave the lobby',()=>{vr.menu=false;leave()}]]};
  if(RD.ph==='end'&&RD.res&&me.role!=='lobby'){const r=RD.res;return{t:r.why==='gone'?'The sniper left':r.safe?r.safe+' of '+r.of+' made it':'The sniper wins',l:(me.role==='sniper'?'You were the sniper':score.safe?'You reached the tower':'You did not make it')+'.  Back in '+Math.ceil(RD.t)+' s',b:[[me.role==='sniper'?'Kills':'Walls raised',null,0,String(me.role==='sniper'?score.kills:score.walls)],...(me.role==='sniper'?[]:[['Times you helped',null,0,String(score.helps)]]),['XP earned',null,0,'+'+score.xp],['Level',null,0,String(levelOf(opts.xp).l)]]}}
  if(me.role==='lobby'&&me.lift||me.role==='load'){const v=levelOf(opts.xp),m=slotsAt(v.l);return{t:'Level '+v.l+'     '+opts.load.length+' of '+m+' tools',l:leaves(),bar:v.xp/v.n,b:[...TK.map(k=>[TOOLS[k].name+(TOOLS[k].n>1?' x'+TOOLS[k].n:''),()=>toggle(k),opts.load.includes(k),opts.load.includes(k)?'Taking it':'']),chance]}}return null}

// ---------- the picture ----------
function drawGore(E){drawRopes();drawGibs();for(const i of pieces){const k=i.org?WHITE:GREY,B=new Float32Array(i.q);B[12]=i.p[0];B[13]=i.p[1];B[14]=i.p[2];for(const x of i.L)draw(x.me,m2(B,x.m),k,inkE(x.sk,x.fin))}const k=[0,0,0];
  for(const p of pools){const r=p.s;k[0]=clamp((p.t-T)/6,0,1);k[1]=p.b??T;k[2]=1;draw(MS.pool,mB([r,0,0],[0,1,0],[0,0,r],p.p),k,p.r)}for(const d of decals){k[0]=d.k[0]*clamp((d.t-T)/8,0,1);k[1]=d.k[1];k[2]=d.k[2];draw(d.me,d.m,k,d.n)}for(const b of bits){const s=len(b.v);draw(MS.drop,m2(bone(b.p,add(b.p,b.v),[.1,0,1]),mS(b.s,b.s*(1+Math.min(2.6,s*.34)),b.s)),RED)}
  for(const m of mist){const f=m.t/m.l,[x,y,z]=facing(E,m.p),c0=Math.cos(m.r),n0=Math.sin(m.r);quad(FX.mist.t,mB(add(mul(x,c0),mul(y,n0)),add(mul(x,-n0),mul(y,c0)),z,m.p),m.s*2,m.s*2,[.42,.02,.02,m.a*f],false,2)}}
const over=(k,a)=>quad(FX.white.t,m2(vr.hm,mT(0,0,-.24)),2.6,2.6,[...k,a],true,2),note1=(s,E,y,h=.052)=>{const f=[-Math.sin(vr.gaze||0),0,-Math.cos(vr.gaze||0)];bill(textTex(s,'#fff','rgba(18,28,26,.80)'),add(E,add(mul(f,1.12),[0,y,0])),E,h,true)};
function scene(E,dt,isVR){beginFrame();inkUp();R.eyeQuads=null;vr.lobbyAir=inLobby(E);const night=R.env.night,spec=!!vr.spec;drawMap(E,night);draw(MS.sky,mT(E[0],0,E[2]));
  for(const a of others.values()){if(!a.body||a.al===3&&a.role!=='lobby'||inLobby(a.p)!==inLobby(E))continue;drawPerson(a);if((inLobby(E)||me.role!=='sniper')&&a.al!==2){const d=dist(a.p,E);if(d<(inLobby(E)?14:spec?60:9)){const h=a.body.hd?mP(a.body.hd):add(a.p,[0,1.7,0]);bill(textTex(a.name+(inLobby(E)?'   '+a.lv:''),'#fff','rgba(18,28,26,.62)'),add(h,[0,.42,0]),E,clamp(d*.024,.055,1),false)}}}
  if(isVR&&me.body&&!spec&&!(me.al===3&&T>me.diedT+5))drawPerson(me,true);else if(me.body&&spec&&me.al===2)drawPerson(me);
  for(const n of nades)drawItem('pinned',q2m(n.q,n.p));for(const b of casings)draw(b.me,mm(mT(...b.p),mY(b.q*.3),mX(b.rest?Math.PI/2:b.q)));for(const b of bullets)if(!b.gone&&b.a&&dist(b.a,b.p)>.5){const d=norm(sub(b.p,b.a)),L=Math.min(dist(b.a,b.p),5),m=add(b.p,mul(d,-L/2));let z=sub(E,m);z=norm(sub(z,mul(d,dot(z,d))));quad(FX.streak.t,mB(d,cross(z,d),z,m),L,.012+dist(E,m)*.0006,[1,.86,.62,.30],false,1)}
  drawGore(E);drawSmoke(E);for(const s of signs)if(inLobby(mP(s.m))===inLobby(E)){const t=textTex(s.t,s.col,s.bg);quad(t.t,s.m,s.h*t.w/t.h,s.h)}
  if(inLobby(E))for(const b of BOARDS)quad(b.tex.t,b.m,2.9,1.87);
  if(isVR&&vr.hm){const g=mul(ax(vr.hm,2),-1);if(Math.hypot(g[0],g[2])>.3){let d=Math.atan2(-g[0],-g[2])-(vr.gaze||0);d=((d+Math.PI)%TAU+TAU)%TAU-Math.PI;vr.gaze=(vr.gaze||0)+d*(1-Math.exp(-dt*6))}
    if(vr.inWall&&!spec)over([0,0,0],1);const low=me.al!==1?0:Math.max(clamp(1-(T-hurtT)*1.6,0,1)*.75,me.st===1?.35:0,clamp((60-me.blood)/45,0,1)*.6);if(low>.02)quad(FX.vig.t,m2(vr.hm,mT(0,0,-.3)),1.5,1.5,[.45,.012,.014,low],true,2);
    if(me.v.crash>0&&me.al===1)quad(FX.vig.t,m2(vr.hm,mT(0,0,-.31)),1.5,1.5,[.05,.05,.07,.5*Math.min(1,me.v.crash/3)],true,2);vr.dark=lerp(vr.dark||0,me.al===1&&me.st===2?.96:me.al===2&&!spec?clamp((T-me.diedT-.6)/2.4,0,1):0,1-Math.exp(-dt*5));if(vr.dark>.01)over([0,0,0],vr.dark);const bl=blindNow();if(bl>.01)over([1,1,1],bl);if(vr.fade>.01)over([0,0,0],vr.fade);
    drawPanel(E,vr.ray,panelNow());let s=vr.msg&&vr.msg[1]>T?vr.msg[0]:'';if(s)note1(s,E,vr.pm?vr.pmTop+.07-E[1]:-.34);if(me.al===1&&me.st>0)note1(whyDown()+(me.v.up>0&&me.st===1?' '+Math.round(me.v.up*100)+'%':''),E,.26);
    else if(!s&&me.role==='sniper'&&SC.on)note1(me.zoom.toFixed(1)+'x   set to '+me.zero+' m',E,-.30,.036);else if(!s)for(const n of SIDE){const Q=vr.hand[n];if(Q.busy&&Q.prog>0&&Q.k)note1((TOOLS[Q.k]?TOOLS[Q.k].name:KITNAME[Q.k])+' '+Math.min(99,Math.round(Q.prog*100))+'%',E,-.34)}
    if(RD.ph==='play'&&RD.el<RULE.gate&&me.al===1)note1('The gate opens in '+Math.ceil(RULE.gate-RD.el),E,.20)}
  upload();const f0=SC.on?(()=>{const C=scopeCam(),d=mul(ax(C,2),-1),w=rayWorld(mP(C),d,600);SC.far=w?w.t:300;return add(mP(C),mul(d,SC.far))})():E;R.sk=!R.sk;if(R.sk||!R.sv||!isVR||SC.on)shadows(f0,R.env)}

function step(dt,I0){T+=dt;let H=null;R.tod=inLobby(vr.hm&&vrs||vr.sim?mP(vr.hm||me.root||MS.ident):[0,0,0])||mode==='play'?RD.tod:1010;if(mode==='play')stepRound(dt);for(const i of[0,1]){me.rv[i]+=(-me.rec[i]*(me.two?330:240)-me.rv[i]*(me.two?23:16))*dt;me.rec[i]+=me.rv[i]*dt}for(const o of others.values()){for(const i of[0,1]){o.rv[i]+=(-o.rec[i]*260-o.rv[i]*17)*dt;o.rec[i]+=o.rv[i]*dt}if(o.gun.kick>0){o.gun.kick-=dt*13;o.gun.slide=Math.sin(clamp(o.gun.kick,0,1)*Math.PI)}else o.gun.slide=o.gun.lock?1:0}
  if(I0)H=input(dt,I0);if(me.al===1)stepVitals(dt);feedEcg(dt);if(H||me.rag)pose(me,dt);for(const a of others.values())pose(a,dt);if(mode==='play')sync(dt);
  stepPieces(dt);stepSpill(dt);stepFx(dt);stepBullets(dt);stepNades(dt);stepCasings(dt);stepSmoke(dt);if(mode!=='play')demoWalls(dt);
  return H}
// behind the front page walls go up and down over an empty field
let demoT=0;function demoWalls(dt){demoT-=dt;if(demoT<0&&!vrs){demoT=rnd(1.6,3.4);raiseWall(Math.random()*WALLS.length|0)}stepWalls(dt)}
function frame(t,fr){const dt=clamp((t-last)/1000,.001,.05);last=t;const inVR=!!(vrs&&fr),gl=R.g;if(inVR)vrs.requestAnimationFrame(frame);const I0=inVR?readXR(fr):null;if(inVR&&!I0)return;R.env=skyNow();const H=step(dt,I0);watchT-=dt;if(watchT<0&&inVR){watchT=.12;drawWatch()}
  if(inVR){const ly=vrs.renderState.baseLayer,E=mP(H);vr.hm=H;Snd.ear={p:E,x:ax(H,0)};SC.on=me.role==='sniper'&&me.al===1&&scopeOn(E);scene(E,dt,true);if(SC.on){SC.busy=true;renderScope();SC.busy=false}gl.bindFramebuffer(gl.FRAMEBUFFER,ly.framebuffer);gl.clearColor(...R.env.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    // the picture gets a little smaller when the headset cannot keep up
    vr.ft=lerp(vr.ft||.012,dt,.02);if(T>(vr.qt||3)){vr.qt=T+1.2;vr.vs=clamp((vr.vs||1)+(vr.ft>.0152?-.08:vr.ft<.0142?.04:0),.6,1)}const Rg=m2(mT(...vr.rig),mY(vr.yaw));for(const v of I0.vp.views){if(v.requestViewportScale)try{v.requestViewportScale(vr.vs||1)}catch(e){}const q=ly.getViewport(v);gl.viewport(q.x,q.y,q.width,q.height);const vw=m2(Rg,new Float32Array(v.transform.matrix));render(mI(vw),v.projectionMatrix,mP(vw))}return}
  if(!vrs)requestAnimationFrame(frame);else return;orbit+=dt;flat(m2(mT(Math.sin(orbit*.05)*10,15+Math.sin(orbit*.07)*1.5,214+Math.sin(orbit*.03)*24),mm(mY(Math.sin(orbit*.04)*.16),mX(-.02))),dt)}
// draws to the page itself, from wherever C is
function flat(C,dt,wantF=1.02){const gl=R.g,d=Math.min(devicePixelRatio||1,1.6)*R.q0,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const E=mP(C),vrOn=!!vr.sim;Snd.ear={p:E,x:ax(C,0)};R.env=skyNow();scene(E,dt,vrOn);if(SC.on){SC.busy=true;renderScope();SC.busy=false}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(...R.env.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const asp=w/h;render(mI(C),mPersp(asp<.8?wantF*1.15:wantF,asp,.03,1700),E);if(!vrOn)perf(dt)}
R.q0=1;let slow=0;function perf(dt){slow=lerp(slow,dt,.03);if(slow>.034&&R.q0>.5){R.q0*=.85;slow=.022}}

// ---------- the page outside the headset ----------
const setT=(e,s)=>{if(e&&e.textContent!==s)e.textContent=s};
async function play(code,pub){vr.busy=true;vr.pad=null;Snd.on();me.name=(($('name')||{}).value||'Player').trim().slice(0,14)||'Player';try{localStorage.setItem('island-name',me.name)}catch(e){}others.clear();evs=[];RD={n:0,ph:'lobby',t:0,sn:'',run:[],tod:600,hist:[],res:null,el:0};phSeen='lobby0';resetWalls();await Net.join(code,pub);joinT=T;me.suit=null;mode='play';toLobby();vr.busy=false;vr.pm=null;toast(Net.mode==='online'?'Lobby '+code+'. Tell your friends the code, then step into the elevator.':'No connection to other players. A round needs two.',6)}
async function leave(){mode='menu';for(const a of others.values()){clearCuts(a);setTorso(a,0)}others.clear();resetWalls();toLobby();await Net.leave()}
function list(){const m=Net.mode;setT($('net'),{online:'Online. Lobbies are open',local:'No connection to other players here',offline:'Connection lost. Reload the page',starting:'Connecting'}[m]);if($('net'))$('net').dataset.m=m}
async function startVR(){Snd.on();setT($('err'),'');try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});await R.g.makeXRCompatible();const layer=new XRWebGLLayer(s,R.g,{framebufferScaleFactor:1.1});try{layer.fixedFoveation=.6}catch(e){}s.updateRenderState({baseLayer:layer,depthNear:.03,depthFar:1700});vr.saved=null;try{const q=parseFloat(localStorage.getItem('island-height'));if(isFinite(q))vr.saved=clamp(q,-.9,.9)}catch(e){}vr.off=vr.saved||0;vr.cal=true;let floor=true;vr.ref=await s.requestReferenceSpace('local-floor').catch(()=>{floor=false;return s.requestReferenceSpace('local')});if(!floor)vr.ref=vr.ref.getOffsetReferenceSpace(new XRRigidTransform({x:0,y:-1.6,z:0}));mode='menu';resetWalls();toLobby();vr.b={};vrs=s;s.onend=()=>{vrs=null;me.vr=null;vr.hm=null;SC.on=false;leave();last=performance.now();requestAnimationFrame(frame)};s.requestAnimationFrame(frame)}catch(e){setT($('err'),'VR could not start: '+e.message)}}
async function headset(){let ok=false;try{ok=!!navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr')}catch(e){}$('bVR').hidden=!ok;$('need').hidden=ok}
function boot(){cv=$('gl');if(!initGL(cv)){setT($('net'),'This device has no WebGL2, which the game needs.');return}buildModels();buildOrgans();buildGear();buildField();buildLobby();makeFx();makeScope();
  try{$('name').value=localStorage.getItem('island-name')||'';const o=JSON.parse(localStorage.getItem('island-me'));if(o&&typeof o==='object'){opts.chance=o.chance!==false;opts.xp=int(o.xp,0,0,1e8);if(Array.isArray(o.load))opts.load=[...new Set(o.load.filter(k=>TOOLS[k]))].slice(0,slotsAt(levelOf(opts.xp).l))}}catch(e){}
  Net.onList=list;Net.onFull=()=>leave().then(()=>toast('That lobby is full. Try another one.',4));Net.start().catch(()=>Net.fail());list();$('bVR').onclick=startVR;headset();if(navigator.xr&&navigator.xr.addEventListener){navigator.xr.addEventListener('devicechange',headset);navigator.xr.addEventListener('sessiongranted',()=>{if(!vrs)startVR()})}
  self.ISLE={me,others,vr,opts,play,leave,step,flat,startVR,panelNow,setHeight,grab,letGo,get RD(){return RD},get T(){return T},get mode(){return mode},set mode(v){mode=v}};if(!/still/.test(location.search))requestAnimationFrame(t=>{last=t;frame(t)})}
boot();
}
