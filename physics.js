'use strict';
// Player ragdoll, health and bleeding. Taken unchanged from the Javiality player files (player-physics.js).
// ---------- ragdoll ----------
// Javiality ragdoll: nineteen points joined by sticks. It takes over a body exactly where it stands and lets it fall.
const RAG_ENDS={4:[3,7],5:[7,8],6:[8,9],7:[4,10],8:[10,11],9:[11,12],10:[5,13],11:[13,14],12:[14,15],13:[6,16],14:[16,17],15:[17,18],0:[1,2],1:[1,2]};
const RAG_R=[.12,.12,.11,.09,.09,.10,.10,.055,.045,.04,.055,.045,.04,.07,.055,.05,.07,.055,.05];
const RAG_NEAR=[2,2,0,4,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18];// closest point for each hit part, see hit()
class Ragdoll{
  constructor(body,vel=[0,0,0]){const f={};for(const x of body)if(f[x.i]===undefined)f[x.i]=x.m;const P=this.p=[],at=(i,q)=>pt(f[i],q),rig=m=>mMix(m,m,0);
    P[0]=mP(f[3]);P[1]=at(2,[0,.42,0]);P[2]=at(0,[0,.17,0]);P[3]=mP(f[4]);P[4]=mP(f[7]);P[5]=mP(f[10]);P[6]=mP(f[13]);
    for(const[u,l,h,b]of[[4,5,6,7],[7,8,9,10]]){P[b]=mP(f[l]);P[b+1]=mP(f[h]);P[b+2]=at(h,[0,0,-.13])}
    for(const[l,h,b]of[[11,12,13],[14,15,16]]){P[b]=mP(f[l]);P[b+1]=mP(f[h]);P[b+2]=at(h,[0,-.05,-.16])}
    this.o=P.map(q=>sub(q,mul(add(vel,[rnd(-.15,.15),0,rnd(-.15,.15)]),1/90)));this.age=0;this.still=0;
    const st=this.st=[],link=(a,b,k=1)=>st.push([a,b,dist(P[a],P[b]),k]);const T=[0,1,3,4,5,6];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)link(T[i],T[j]);link(1,2);link(2,3,.25);link(2,4,.25);
    for(const[a,b]of[[3,7],[7,8],[8,9],[4,10],[10,11],[11,12],[5,13],[13,14],[14,15],[6,16],[16,17],[17,18]])link(a,b);
    // joints may fold, but not through each other
    this.mn=[[3,8,.16],[4,11,.16],[5,14,.30],[6,17,.30],[13,16,.15],[14,17,.13],[1,13,.42],[1,16,.42],[13,15,.38],[16,18,.38],[2,0,.50],[8,0,.17],[11,0,.17],[7,1,.24],[10,1,.24]];
    this.F={};for(const i in RAG_ENDS){const m=rig(f[i]);this.F[i]=this.turn(m,+i)}this.F[2]=this.torso(3,4,1);this.F[3]=this.torso(5,6,0);
    this.L=body.map(x=>m2(mI(this.F[x.i]),x.m));this.X=['pel','ch','hd'].map((k,i)=>m2(mI(this.F[[3,2,0][i]]),body[k]))}
  torso(a,b,c0){const P=this.p,y=norm(sub(P[1],P[0]));let x=sub(P[b],P[a]);x=norm(sub(x,mul(y,dot(x,y))));return mB(x,y,cross(x,y),P[c0])}
  turn(m,i){const[a,b]=RAG_ENDS[i],P=this.p,u=i===6||i===9?mul(ax(m,2),-1):i===12||i===15?dr(m,norm([0,-.05,-.16])):ax(m,1),v=norm(sub(P[b],P[a])),k=cross(u,v),d=dot(u,v),o=d<-.98?m:m2(q2m([k[0],k[1],k[2],1+d],[0,0,0]),m),r=mMix(o,o,0);r[12]=P[a][0];r[13]=P[a][1];r[14]=P[a][2];return r}
  hit(part,dir,s=4){const j=RAG_NEAR[part]??0;this.still=0;this.age=Math.min(this.age,5);for(const[i,k]of[[j,1],[0,.35],[1,.35]])this.o[i]=sub(this.o[i],mul(dir,s*k/90))}
  step(dt){if(this.still>1.2)return;this.age+=dt;const P=this.p,O=this.o,h=1/90;this.acc=Math.min(.05,(this.acc||0)+dt);let mv=0;
    while(this.acc>=h){this.acc-=h;for(let i=0;i<19;i++){const v=mul(sub(P[i],O[i]),.992),q=P[i];O[i]=q;P[i]=[q[0]+v[0],q[1]+v[1]-9.8*h*h,q[2]+v[2]]}
      for(let n=0;n<7;n++){for(const[a,b,l,k]of this.st){const d=sub(P[b],P[a]),q=len(d)||1e-4,e=mul(d,(q-l)/q*.5*k);P[a]=add(P[a],e);P[b]=sub(P[b],e)}for(const[a,b,l]of this.mn){const d=sub(P[b],P[a]),q=len(d)||1e-4;if(q<l){const e=mul(d,(q-l)/q*.4);P[a]=add(P[a],e);P[b]=sub(P[b],e)}}
        for(let i=0;i<19;i++){const p=P[i],r=RAG_R[i];for(const b of cellAt(p[0],p[2])){if(b.air||p[0]<b.x0-r||p[0]>b.x1+r||p[2]<b.z0-r||p[2]>b.z1+r||p[1]<b.y0-r||p[1]>b.y1+r)continue;
            const up=b.y1+r-p[1],l=p[0]-b.x0+r,q=b.x1+r-p[0],f=p[2]-b.z0+r,g=b.z1+r-p[2],m=Math.min(l,q,f,g);const o=O[i];if(up<=m+.10||up<.3){p[1]=b.y1+r;const k=.45;O[i]=[lerp(o[0],p[0],k),Math.max(o[1],p[1]-.0005),lerp(o[2],p[2],k)]}else if(m===l)p[0]=b.x0-r;else if(m===q)p[0]=b.x1+r;else if(m===f)p[2]=b.z0-r;else p[2]=b.z1+r}}}
      if(this.pins)for(const q of this.pins){const d=sub(q.p,P[q.i]),l=len(d),k=Math.min(1,.05/(l||1));P[q.i]=add(P[q.i],mul(d,k));this.still=0;this.age=Math.min(this.age,4)}
      for(let i=0;i<19;i++)mv=Math.max(mv,dist(P[i],O[i])/h)}
    if(mv)this.still=mv<.12||this.age>9?this.still+dt:0;for(const i in RAG_ENDS)this.F[i]=this.turn(this.F[i],+i);this.F[2]=this.torso(3,4,1);this.F[3]=this.torso(5,6,0)}
  // moves the whole body, for when it drifted away from where its owner says it is
  shift(d){for(let i=0;i<19;i++){this.p[i]=add(this.p[i],d);this.o[i]=add(this.o[i],d)}}
  apply(b){b.forEach((x,j)=>{if(this.L[j])x.m=m2(this.F[x.i],this.L[j])});['pel','ch','hd'].forEach((k,i)=>b[k]=m2(this.F[[3,2,0][i]],this.X[i]));const l=b.find(x=>x.i===6),r=b.find(x=>x.i===9);if(l)b.L=l.m;if(r)b.R=r.m;return b}
}

// ---------- health ----------
const PARTS=['Head','Neck','Chest','Hips','L upper arm','L forearm','L hand','R upper arm','R forearm','R hand','L thigh','L shin','L foot','R thigh','R shin','R foot'];
const GROUPS=['Head','Torso','Left arm','Right arm','Left leg','Right leg'],G_OF=[0,0,1,1,2,2,2,3,3,3,4,4,4,5,5,5];
const OLDRULE={respawn:5,drain:2.4,regen:14,bleed:.6,crawl:7,rescue:4,limbDown:220,headX:2,head:160,walk:2.7,sprint:5.4,crouch:1.4,rage:{t:20,speed:1.3,blunt:1.1,resist:.8},bat:{dmg:25,brk:.4},shots:17,restock:20,room:6,pack:3,lean:.62};
// st: 0 up, 1 crawling, 2 unconscious, 3 dead. hp: head, torso, left arm, right arm, left leg, right leg
class Actor{constructor(){this.heal()}heal(){this.hp=[100,100,100,100,100,100];this.br=0;this.bl=0;this.st=0;this.dt=0;this.blood=100;this.gone=0;this.kd=0;this.rag=null;this.stn=0;this.gd=0;this.hs=0}
  broken(a,b){for(let i=a;i<=b;i++)if(this.br>>i&1)return true;return false}
  hurt(part,dmg,brk,blunt){if(this.st===3)return null;const g=G_OF[part],r={g};this.hp[g]=Math.max(0,this.hp[g]-dmg);if(Math.random()<(blunt?.2:.75))this.bl|=1<<g;if(part>3&&!(this.br>>part&1)&&Math.random()<brk){this.br|=1<<part;r.broke=true}
    const loss=400-this.hp[2]-this.hp[3]-this.hp[4]-this.hp[5];if(g<2&&this.hp[g]<=0){this.st=3;r.dead=true}else if(this.st===0&&(loss>=OLDRULE.limbDown||this.hp.slice(2).some(h=>h<=0))){this.st=1;this.dt=OLDRULE.crawl;r.down=true}return r}
  revive(){this.st=0;this.bl=0;this.blood=Math.max(this.blood,45);for(let i=0;i<6;i++)this.hp[i]=Math.max(this.hp[i],i<2?this.hp[i]:35)}}
// blood runs out while a wound is open: 14 or less blacks out, 0 dies
function stepBlood(a,dt){let n=0;for(let i=0;i<6;i++)if(a.bl>>i&1){n++;if(a.hp[i]>12)a.hp[i]=Math.max(12,a.hp[i]-OLDRULE.bleed*dt)}a.blood=n?Math.max(0,a.blood-(.7+.45*n)*dt):Math.min(100,a.blood+1.2*dt);if(a.blood<=14&&a.st<2)a.st=2;if(a.blood<=0)a.st=3}

