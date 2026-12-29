'use strict';
// A body cut in two. Each half falls with its own copy of the player ragdoll, shortened to what is left of it.
// a.tc: [3 waist or 2 chest, height of the cut in that part, how the cut leans in x and z]
class Halves{
  constructor(a,body,vel){const[p,y]=a.tc,ch=body.find(x=>x.i===2).m,hp=body.find(x=>x.i===3).m,U=this.U=new Ragdoll(body,add(vel,[0,1.5,0])),D=this.D=new Ragdoll(body,mul(vel,.3));
    this.part=p;this.mesh=a.half||(a.half=splitMesh(p===2?MS.chest:MS.hips,y,a.tc[2],a.tc[3],true));this.hipU=m2(mI(U.F[2]),hp);this.chD=m2(mI(D.F[3]),ch);
    const P0=[...U.p[0]],P1=[...U.p[1]],u=sub(P1,P0),k=clamp(dot(sub(pt(p===2?ch:hp,[0,y,0]),P0),u)/dot(u,u),.1,.75);
    // upper half: the hip points move up to the cut. Lower half: the shoulder points move down to it. The spine line stays, so nothing twists
    this.trim(U,[0,5,6],P0,mix3(P0,P1,k),.8,i=>i>12);this.trim(D,[1,3,4],P1,mix3(P0,P1,Math.max(.3,k)),.5,i=>i===2||i>6&&i<13);this.p=U.p;this.still=0}
  trim(R0,pts,from,to,w,gone){for(const i of pts){const q=R0.p[i],n=add(to,mul(sub(q,from),i===pts[0]?1:w)),v=sub(q,R0.o[i]);R0.p[i]=n;R0.o[i]=sub(n,v)}R0.st=R0.st.filter(l=>!gone(l[0])&&!gone(l[1]));for(const l of R0.st)if(pts.includes(l[0])||pts.includes(l[1]))l[2]=dist(R0.p[l[0]],R0.p[l[1]]);R0.mn=R0.mn.filter(l=>![l[0],l[1]].some(i=>gone(i)||pts.includes(i)))}
  hit(part,dir,s){(part===3||part>9?this.D:this.U).hit(part,dir,s)}
  step(dt){this.U.step(dt);this.D.step(dt);this.still=Math.min(this.U.still,this.D.still)}
  apply(b){const c0=()=>b.map(x=>({i:x.i,m:x.m})),u=c0(),d=c0();this.U.apply(u);this.D.apply(d);let at=-1;b.forEach((x,j)=>{x.m=(x.i===3||x.i>9?d:u)[j].m;if(x.i===this.part)at=j});b.L=u.L;b.R=u.R;b.ch=u.ch;b.hd=u.hd;b.pel=d.pel;const i=this.part,up=i===2?u[at].m:m2(this.U.F[2],this.hipU),lo=i===2?m2(this.D.F[3],this.chD):d[at].m;b.splice(at,1,{i,me:this.mesh[0],m:up},{i,me:this.mesh[1],m:lo});this.cutAt=[up,lo]}
}
