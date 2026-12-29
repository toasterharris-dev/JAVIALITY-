'use strict';
// What a bullet does to a body, how the body copes, and treating it by hand.
// Blood is 0 to 100. st: 0 up, 1 incapacitated (sitting, can crawl and treat itself), 2 unconscious, 3 dead.
const LIMIT={down:42,out:26,dead:10,up:46};
const newVitals=()=>({...freshVitals(),mor:0,sips:0,adr:0,crash:0,up:0,black:0,fall:0,lungT:0});
const badLeg=()=>{for(const i of[10,11,13,14])if(me.br>>i&1&&!(me.v.sp>>i&1))return true;return lame(me)},numb=()=>me.v.mor>0||me.v.adr>0;
const fall=n=>{if(n===3)die();else if(me.st<n){me.st=n;me.v.up=0;dropAll();if(n===1){Snd.hit('bodyfall',me.p);toast('You are incapacitated. Stop the bleeding, or use adrenaline.',4)}}};
const knockOut=s=>{if(me.st<2){me.st=2;dropAll();Snd.hit('bodyfall',me.p)}me.v.wake=T+s};

// hits: [part, x, y, z, dx, dy, dz, cut] in that part's own space. v: speed of the bullet in m/s. Only the one who is hit works this out
function shotThrough(part,at,d,v){if(me.st===3)return;const V=me.v,E=clamp(v*v/700000,.2,1.4),g=G_OF[part],names=organsHit(part,at,d,.34);hurtT=T;pulse('left',1,140);pulse('right',1,140);me.hp[g]=Math.max(0,me.hp[g]-(part<2?70:part<4?46:38)*E);V.pain=Math.min(1,V.pain+(part<4?.75:.45)*E);
  if(part===0){if(names.includes('brain')||me.hp[0]<=0)return die();V.conc=1;openWound(0,.5,'cut');knockOut(9);return}
  if(part===1)return die();
  // does the line pass through bone?
  const L=PLEN[part]||.1,q=closest(at,add(at,mul(d,.3)),[0,.01,0],[0,L,0]),onBone=part>3&&q.d<.024;if(part>3&&(onBone||part%3===0)&&!(me.br>>part&1)){crack(part,9);Snd.hit('bone',null);toast('Broken: '+BONE[part],2.5)}else if(part===3&&Math.random()<.4){me.br|=8;Snd.hit('bone',null)}
  let art=false;for(const n of names){const r=organ(n);if(r==='dead')return die();if(r==='artery')art=true}
  openWound(part,(part<4?.85:.55)*E+(onBone?.35:0),'stab');if(art)openWound(part,2.7,'artery');Snd.hit('stab',null);
  if(part===2||part===3)V.fall=T+(names.includes('heart')||names.includes('aorta')?.3:rnd(.8,2.2));else if(part>9&&badLeg()&&!numb())V.fall=T+.12;else if(part>9)V.fall=0;
  if(V.lung&&!V.lungT)V.lungT=T;if(!V.org.length)toast('You are hit: '+PARTS[part].toLowerCase(),2.5)}
function lostLimb(q){openWound(q[0],3.2,'stump');me.v.pain=1;me.v.fall=T+.2;toast('A tourniquet stops this. There is one in a medkit.',4)}

function stepVitals(dt){const V=me.v;if(me.st===3)return;let ext=0;for(const w of V.w){if(w.done)continue;ext+=w.r;if(w.t==='stab'||w.t==='cut'){w.r*=Math.exp(-dt/(w.r<.25?30:140));if(w.r<.02)w.done=true}}V.w=V.w.filter(w=>!w.done||w.t==='stump'||w.t==='artery');
  for(const k of['dose','mor','adr','winded'])V[k]=Math.max(0,V[k]-dt);V.int*=Math.exp(-dt/(V.dose>0?6:V.dying?999:110));if(V.int<.03)V.int=0;V.conc=Math.max(0,V.conc-dt*.10);
  // pain fades slowly. An unsplinted break keeps some of it alive, morphine covers all of it
  const fl=(me.br&~V.sp)?.30:0;V.pain=V.mor>0?Math.max(0,V.pain-dt*.5):Math.max(fl,V.pain-dt*.022);
  if(V.wasAdr&&!(V.adr>0)){V.crash=14;toast('The adrenaline is wearing off.',2.5)}V.wasAdr=V.adr>0;V.crash=Math.max(0,V.crash-dt);
  const out=ext*(V.adr>0?1.2:1)+V.int*(V.dose>0?.3:1),b0=me.blood;me.blood=clamp(me.blood-out*dt+(out<.06?.34*dt:0),0,100);V.out=out;me.bl=0;for(const w of V.w)if(!w.done&&w.r>.04)me.bl|=1<<G_OF[w.p];
  const lost0=100-me.blood,over=V.sips>2.4,want=clamp(68+(100-me.stam)*.85+lost0*1.2+V.pain*26+(V.adr>0?48:0)-(V.mor>0?14:0)-(over?34:0)+(T-hurtT<5?20:0),over?34:52,196)*(me.blood<34?clamp((me.blood-6)/28,.3,1):1);V.hr=lerp(V.hr,V.dying?lerp(150,0,clamp(1-(V.dying-T)/2.6,0,1)):want,1-Math.exp(-dt*.7));V.sat=lerp(V.sat,clamp(98-V.lung*9-Math.max(0,lost0-25)*.3-(100-me.stam)*.04-(over?24:0),48,99),1-Math.exp(-dt*.4));V.sips=Math.max(0,V.sips-dt/75);
  const o=V.beat;V.beat+=dt*V.hr/60;if(Math.floor(o)!==Math.floor(V.beat)){V.ecg=T;if(V.hr>128||me.blood<62||me.st)Snd.hit('heart',null,clamp((V.hr-90)/90+(62-me.blood)/60,.12,.9))}
  for(const[l,m]of[[74,'You are losing a lot of blood.'],[56,'You feel faint. Stop the bleeding.']])if(b0>l&&me.blood<=l)toast(m,3);
  if(V.black&&T>V.black&&me.st<2){V.black=0;knockOut(30)}if(V.dying&&T>V.dying||me.blood<=LIMIT.dead)return die();
  if(V.fall&&T>V.fall){V.fall=0;fall(1)}
  if(me.st===0&&(me.blood<=(V.adr>0?LIMIT.out+4:LIMIT.down)||over&&V.sat<74))fall(1);if(me.st===0&&badLeg()&&!numb()&&!V.fall)V.fall=T+.6;
  if(me.st===1&&me.blood<=LIMIT.out){knockOut(4);toast('You blacked out.')}if(me.st===2&&me.blood>LIMIT.out+3&&T>(V.wake||0)&&!V.black&&!over){me.st=1;V.up=0;toast('You are awake again.')}
  // back on your feet: the bleeding is under control, there is enough blood, and the legs can carry you
  if(me.st===1){const ok=V.adr>0&&me.blood>LIMIT.out+4&&!lame(me)||out<.3&&me.blood>LIMIT.up&&V.pain<.72&&(!badLeg()||numb())&&!lame(me);V.up=ok?V.up+dt/(V.adr>0?1.2:5):0;if(V.up>=1){me.st=0;V.up=0;V.fall=0;toast('You are back on your feet.')}}}
// why can I not get up? One plain line for the player
function whyDown(){const V=me.v;if(me.st===2)return'Unconscious. Somebody has to help you.';if(lame(me))return'A leg is gone. You need to be dragged.';if(bleeding()>.3)return'You are bleeding. Bandage it or use a tourniquet.';if(V.int>.3)return'You are bleeding inside. Use the clotting bottle.';if(badLeg()&&!numb())return'Broken leg. Use a splint, morphine or adrenaline.';if(me.blood<=LIMIT.up)return'Too little blood. Rest, or use adrenaline.';if(V.pain>=.72)return'Too much pain. Rest, or use morphine.';return'Getting up'}

// ---------- treating somebody ----------
const openOn=(a,i)=>a===me?me.v.w.some(w=>!w.done&&w.p===i):!!((a.wpm|0)>>i&1),bandaged=(a,i)=>!!((a===me?me.v.wr:a.wr|0)>>i&1),breakOn=(a,i)=>i>3&&!!(a.br>>i&1),limbOf=i=>armOf(i)>=0?[4,5,6].map(x=>x+armOf(i)*3):legOf(i)>=0?[10,11,12].map(x=>x+legOf(i)*3):[i],isLimb=i=>i>3;
// the body part a hand is on, mine or that of somebody close by. A hand cannot reach the arm it belongs to
function touching(p,n,want,only){let b=null;const own=n==='left'?0:1;for(const a of only?[only]:people()){if(!a.body||a.st===3&&a!==me||a!==me&&(dist(a.p,me.p)>2.6||a.role!=='runner'))continue;for(let i=0;i<16;i++){if(a===me&&armOf(i)===own||lost(a,i)||want&&!want(a,i))continue;const M=partM(a,i);if(!M)continue;const L=i===3?.06:PLEN[i],q=closest(p,p,pt(M,[0,i===3?-.06:0,0]),pt(M,[0,L,0])),d=q.d-THICK[i];if(d<.11&&(!b||d<b.d-(a===me?0:.02)))b={a,i,d,M}}}return b}
const mouthOf=a=>a===me&&vr.hm?pt(vr.hm,[0,-.085,-.06]):a.body&&a.body.hd?pt(a.body.hd,[0,.055,-.10]):null;
// done to me, by my own hand or somebody else's
function medOn(k,i){const V=me.v;if(me.st===3)return;const on=limbOf(i);if(k==='roll'){let big=false;for(const w of V.w)if(w.p===i&&!w.done){if(w.t==='artery'||w.t==='stump'){w.r*=.30;big=true}else{w.r=0;w.done=true}}V.wr|=1<<i;me.hp[G_OF[i]]=Math.min(100,me.hp[G_OF[i]]+14);V.pain=Math.max(0,V.pain-.12);toast(big?'Bandaged, but it still seeps. Use a tourniquet.':'Bandaged: '+PARTS[i].toLowerCase(),3)}
  if(k==='tq'){for(const w of V.w)if(on.includes(w.p)){w.r=0;w.done=true}V.tq|=1<<(on.find(x=>!lost(me,x))??i);toast('Tourniquet tight. The '+(armOf(i)>=0?'arm':'leg')+' stopped bleeding.',3)}
  if(k==='splint'){for(const x of on)if(me.br>>x&1){V.sp|=1<<x;me.br&=~(1<<x);V.bone[x]=TOUGH[x]*.4}V.pain=Math.max(0,V.pain-.2);toast('Splint on: '+PARTS[i].toLowerCase(),2.5)}
  if(k==='clot'){V.dose=45;toast(V.int>0?'The bleeding inside is slowing down.':'You were not bleeding inside.',3)}
  if(k==='morph'){V.mor=70;V.sips+=1;toast(V.sips>2.4?'Too much morphine. Your breathing slows down.':'The pain is gone for a while.',3)}
  if(k==='adr'){V.adr=38;V.crash=0;V.pain=Math.min(V.pain,.35);me.stam=100;if(me.st===2&&me.blood>LIMIT.out-6&&!V.dying){me.st=1;V.wake=0}Snd.hit('breath',null,1);toast('Adrenaline: 38 seconds of it.',3)}}
// somebody used something on somebody. If it was not on me, tell them
function give(a,k,i){if(a===me){medOn(k,i);return}emit({k:'m',to:a.id,m:ITEMK.indexOf(k),i});if(k==='roll')a.wpm&=~(1<<i);addXP(10,'Helped '+a.name);score.helps++;toast(({roll:'Bandaged',tq:'Tourniquet on',splint:'Splint on',clot:'Clotting bottle given to',morph:'Morphine given to',adr:'Adrenaline given to'})[k]+' '+a.name,2.5)}
// H: what the hand holds, p: where the palm is, tr: how far the trigger is pulled. Returns true when the item is used up
function treat(n,H,p,tr,dt){const k=H.k;H.busy=false;H.on=null;
  if(k==='roll'){const t=touching(p,n,openOn)||touching(p,n),L=H.wp;H.wp=t?pt(mI(t.M),p):null;H.on=t;if(!t||!openOn(t.a,t.i)){if(t&&!H.told){H.told=1;toast('No open wound there.',1.8)}return false}const id=(t.a===me?'me':t.a.id)+t.i;
    // wrapping counts how far the hand travels round the wound, not time
    if(H.wi!==id){H.wi=id;H.prog=0}if(L){const m=Math.min(.05,dist(L,H.wp));if(m>.0015){const o=H.prog;H.prog+=m/(t.i===2||t.i===3?1.3:t.i<2?.8:.75);H.busy=true;if(Math.floor(o*10)!==Math.floor(H.prog*10)){pulse(n,.3,18);Snd.hit('cloth',p,.6)}}}if(H.prog<1)return false;give(t.a,k,t.i);Snd.hit('cloth',p);pulse(n,.7,80);return true}
  if(k==='clot'||k==='morph'){let who=null;for(const a of people()){if(a.st===3||a!==me&&(a.role!=='runner'||dist(a.p,me.p)>2.4))continue;const m=mouthOf(a);if(m&&dist(m,p)<.17){who=a;break}}if(!who){H.prog=0;H.sip=0;return false}if(H.sip)return false;H.prog=(H.prog||0)+dt/1.1;H.busy=true;if(Math.floor(H.prog*3)!==Math.floor((H.prog-dt/1.1)*3))Snd.hit('gulp',p,.6);if(H.prog<1)return false;H.prog=0;H.sip=1;give(who,k,0);if(k==='clot')return true;me.doses--;return me.doses<=0}
  if(k==='adr'){const t=touching(p,n);H.on=t;if(!t||tr<.5){H.prog=0;return false}H.prog=(H.prog||0)+dt/.45;H.busy=true;if(H.prog<1)return false;Snd.hit('click',p);pulse(n,1,90);give(t.a,k,t.i);return true}
  if(k==='tq'||k==='splint'){const lim=(a,i)=>isLimb(i),t=touching(p,n,k==='splint'?(a,i)=>breakOn(a,i):(a,i)=>isLimb(i)&&limbOf(i).some(x=>openOn(a,x)))||touching(p,n,lim);H.on=t;if(!t||tr<.45){H.prog=0;return false}if(k==='splint'&&!limbOf(t.i).some(x=>breakOn(t.a,x))){if(!H.told){H.told=1;toast('That bone is not broken.',1.8)}return false}H.busy=true;const o=H.prog||0;H.prog=o+dt/1.4;if(Math.floor(o*6)!==Math.floor(H.prog*6)){Snd.hit('cloth',p,.5);pulse(n,.3,18)}if(H.prog<1)return false;Snd.hit(k==='splint'?'bone':'cloth',p,.6);pulse(n,1,110);give(t.a,k,t.i);return true}
  return false}
