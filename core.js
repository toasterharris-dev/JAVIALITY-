'use strict';
// The ground rules everything shares: solid boxes, a clock, and the list of people.
const S=[],HALF=2000,WEAP={};
// ty: what it is made of (sound and dust). A box can move: change its y0 and y1, never its x or z
function solid(x0,y0,z0,x1,y1,z1,ty='stone'){const b={x0:Math.min(x0,x1),y0,z0:Math.min(z0,z1),x1:Math.max(x0,x1),y1,z1:Math.max(z0,z1),ty};S.push(b);return b}
const CELLS=new Map;let cellN=0;
function cellAt(x,z){if(cellN!==S.length){CELLS.clear();cellN=S.length}const i=Math.floor(x),j=Math.floor(z),k=i*16384+j;let L=CELLS.get(k);if(!L){L=S.filter(b=>b.x1>i-.7&&b.x0<i+1.7&&b.z1>j-.7&&b.z0<j+1.7);if(CELLS.size>6000)CELLS.clear();CELLS.set(k,L)}return L}
function floorAt(x,z,y,r=0){let h=-50;for(const b of cellAt(x,z))if(b.y1<=y&&b.y1>h&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)h=b.y1;return h}
// the first solid thing a line meets: how far, which way its face looks, and which box. ghost boxes stop people, not bullets
function rayWorld(o,d,max){let best=max,hit=null;for(const b of max<.65?cellAt(o[0],o[2]):S){if(b.ghost)continue;let t0=0,t1=best,a=0,ok=true;for(let k=0;k<3;k++){const l=k===0?b.x0:k===1?b.y0:b.z0,u=k===0?b.x1:k===1?b.y1:b.z1;if(Math.abs(d[k])<1e-9){if(o[k]<l||o[k]>u){ok=false;break}continue}let i=(l-o[k])/d[k],j=(u-o[k])/d[k];if(i>j){const q=i;i=j;j=q}if(i>t0){t0=i;a=k}if(j<t1)t1=j;if(t0>t1){ok=false;break}}if(ok&&t0<best&&t0>0){best=t0;hit={t:t0,n:[0,1,2].map(k=>k===a?-Math.sign(d[a]):0),b}}}return hit}

let T=0,hurtT=-9;
const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000,nv=(v,d,a=-1e4,b=1e4)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,int=(v,d,a,b)=>nv(v,d,a,b)|0;
const items=[],others=new Map,vr={rig:[0,0,0],yaw:0,b:{}},bodies=[];
const sm=t=>t*t*(3-2*t);
const freshHands=()=>({left:{k:''},right:{k:''}});
const people=()=>[me,...others.values()];
function rotV(v){const a=len(v);if(a<1e-7)return[0,0,0,1];const s=Math.sin(a/2)/a;return[v[0]*s,v[1]*s,v[2]*s,Math.cos(a/2)]}
const segDist=(p,a,b)=>{const u=sub(b,a),k=clamp(dot(sub(p,a),u)/(dot(u,u)||1),0,1);return[dist(p,add(a,mul(u,k))),k]};
// things the gore code asks for that this game does not have
const Music={start(){}},carried=()=>false,onShield=()=>false,shieldM=M=>M,bodyOf=id=>id==='me'?me:others.get(id);
let vrs=null;
const pulse=(h,a,ms)=>{if(vrs)for(const s of vrs.inputSources)if(s.handedness===h)try{s.gamepad.hapticActuators[0].pulse(a,ms)}catch(e){}};
const toast=(s,t=2.4)=>{vr.msg=[s,T+t]};
// someone comes and stays in shape: everything that a new round has to put back
function freshBody(a){clearCuts(a);setTorso(a,0);a.heal();a.wnd=[];a.stk=[];a.rag=null;a.lay=null;a.from=null;a.up=0;a.kd=0;a.gb=100;a.gutT=undefined;a.wr=a.sp=a.tq=a.wpm=0;a.ln=[0,0,0,0];a.dn=RD.n;a.pool=0;a.gw=null}
const newPerson=o=>Object.assign(new Actor,{p:[0,0,0],vy:0,yaw:0,cr:0,ph:0,mv:0,md:[0,-1],h:freshHands(),W:{},stk:[],cp:[],cut:0,tc:0,wnd:[],wr:0,sp:0,tq:0,wpm:0,gb:100,ln:[0,0,0,0],it:['',''],rec:[0,0],rv:[0,0],gun:{slide:0,mag:true,trig:0},dg:[],kit:null,role:'lobby',safe:false,lv:1},o);
