'use strict';
// What happens inside a body: organs, wounds that bleed, blood, bones, and treating all of it by hand.
// Blood is 0 to 100, where 100 is five litres. All bleeding rates are per second on that scale.
const SIDE=['left','right'],armOf=i=>i>=4&&i<=6?0:i>=7&&i<=9?1:-1,legOf=i=>i>=10&&i<=12?0:i>=13&&i<=15?1:-1;
// organs sit inside the parts: p part, c middle in that part's own space, r radius. The body faces -z, its left is -x
const ORGANS=[
  {n:'brain',p:0,c:[0,.150,.005],r:.078},{n:'neck',p:1,c:[0,.045,0],r:.042},
  {n:'heart',p:2,c:[-.022,.255,-.030],r:.050},{n:'left lung',p:2,c:[-.088,.270,.005],r:.066},{n:'right lung',p:2,c:[.088,.270,.005],r:.066},
  {n:'liver',p:2,c:[.055,.120,-.015],r:.062},{n:'stomach',p:2,c:[-.052,.105,-.015],r:.052},{n:'gut',p:3,c:[0,.015,-.030],r:.085},
  {n:'aorta',p:2,c:[.004,.215,.030],r:.020,l:.10},{n:'left kidney',p:2,c:[-.050,.085,.050],r:.030},{n:'right kidney',p:2,c:[.050,.085,.050],r:.030},{n:'spleen',p:2,c:[-.095,.135,.022],r:.032},
  {n:'artery',p:4,c:[0,.13,0],r:.026,l:.10},{n:'artery',p:7,c:[0,.13,0],r:.026,l:.10},{n:'artery',p:10,c:[0,.16,-.012],r:.034,l:.14},{n:'artery',p:13,c:[0,.16,-.012],r:.034,l:.14}];
// every organ that a straight wound channel passes through. a: entry, d: direction (both in the part's space), L: depth
function organsHit(part,a,d,L){const o=[];for(const g of ORGANS){if(g.p!==part)continue;const e=add(a,mul(d,L)),l=g.l||0,q=closest(a,e,sub(g.c,[0,l,0]),add(g.c,[0,l,0]));if(q.d<g.r)o.push(g.n)}return o}
// closest points of two line pieces
function closest(p1,q1,p2,q2){const d1=sub(q1,p1),d2=sub(q2,p2),r=sub(p1,p2),a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r);let s,t;if(a<1e-9&&e<1e-9)s=t=0;else if(a<1e-9){s=0;t=clamp(f/e,0,1)}else{const c0=dot(d1,r);if(e<1e-9){t=0;s=clamp(-c0/a,0,1)}else{const b=dot(d1,d2),D=a*e-b*b;s=D>1e-9?clamp((b*f-c0*e)/D,0,1):0;t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c0/a,0,1)}else if(t>1){t=1;s=clamp((b-c0)/a,0,1)}}}const A=add(p1,mul(d1,s)),B=add(p2,mul(d2,t));return{d:dist(A,B),s,t,a:A,b:B}}

const freshVitals=()=>({w:[],int:0,org:[],bone:new Float32Array(16),conc:0,lung:0,hr:72,sat:98,wr:0,sp:0,tq:0,dose:0,winded:0,dying:0,pain:0,beat:0,ecg:0});
// wounds: p part, r bleeding rate, t kind (cut, stab, artery, stump), done: dressed
function openWound(p,r,t,at){const V=me.v;if(!(r>0))return;V.w.push({p,r:Math.min(6,r),t,at,done:false});if(V.w.length>14){V.w.sort((a,b)=>b.r-a.r);V.w.length=14}V.pain=Math.min(1,V.pain+r*.25);V.wr&=~(1<<p)}
const bleeding=()=>me.v.w.reduce((s,w)=>s+(w.done?0:w.r),0),inside=()=>me.v.int;
const ORGMSG={heart:'Your heart is pierced.',aorta:'The great artery behind your heart is cut.','left kidney':'Your left kidney is hit. You are bleeding inside.','right kidney':'Your right kidney is hit. You are bleeding inside.',spleen:'Your spleen is torn. You are bleeding inside.','left lung':'Your left lung is hit. You cannot catch your breath.','right lung':'Your right lung is hit. You cannot catch your breath.',liver:'Your liver is hit. You are bleeding inside.',stomach:'You are hit in the stomach. You are bleeding inside.',gut:'You are hit in the gut. You are bleeding inside.'};
function organ(n,by){const V=me.v;if(n==='brain'||n==='neck')return'dead';if(n==='artery')return'artery';if(V.org.includes(n))return'';V.org.push(n);// some of them end you: first the light goes, then the rest. Bleeding from the others can still be stopped with the bottle
  const end=(b,d)=>{V.black=Math.min(V.black||1e9,T+b);V.dying=Math.min(V.dying||1e9,T+d)};if(n==='heart'){end(1.6,5);V.int+=7}else if(n==='aorta'){end(2.4,7);V.int+=7}else if(n.endsWith('lung')){V.lung++;V.int+=.9;if(V.lung>1)end(7,16)}else V.int+=n==='liver'?2.6:n==='spleen'?2.1:n.endsWith('kidney')?1.3:n==='stomach'?.9:1;toast(ORGMSG[n],3.5);return''}
// bones. f: force of the blow. Damage adds up, so a second hit on the same spot breaks it sooner
const TOUGH=[1.1,.9,.72,1.15,.74,.5,.46,.74,.5,.46,1.1,.7,.62,1.1,.7,.62],BONE=['skull','neck','ribs','hip','left upper arm','left forearm','left hand','right upper arm','right forearm','right hand','left thigh','left shin','left foot','right thigh','right shin','right foot'];
function crack(p,f){const V=me.v;if(me.br>>p&1)return false;V.bone[p]+=Math.max(0,f-.16);if(V.bone[p]<TOUGH[p])return false;me.br|=1<<p;V.sp&=~(1<<p);V.pain=Math.min(1,V.pain+.5);return true}
const hurtArm=n=>{const l=n==='left'?[4,5,6]:[7,8,9];let k=1;for(const i of l)if(me.br>>i&1)k*=.42;else if(me.v.sp>>i&1)k*=.82;if(me.v.tq>>l[0]&1||me.v.tq>>l[1]&1)k*=.75;return k},hurtLegs=()=>{let k=1;for(const i of[3,10,11,12,13,14,15])if(me.br>>i&1)k*=.45;else if(me.v.sp>>i&1)k*=.8;return Math.max(.2,k)};
const lame=a=>!!((a.cut||0)&0xFC00);

const partM=(a,i)=>{const x=a.body&&a.body.find(q=>q.i===i);return x&&mMix(x.m,x.m,0)};
// how thick each part is, for wrapping and for collisions
const THICK=[.105,.052,.150,.140,.057,.049,.040,.057,.049,.040,.082,.064,.055,.082,.064,.055],WRAPY=[.175,.045,.21,.0,.13,.13,0,.13,.13,0,.20,.19,0,.20,.19,0];
