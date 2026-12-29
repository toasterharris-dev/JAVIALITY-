'use strict';
// Javimory engine (from Javiality): math, mesh building, WebGL2 renderer
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],dist=(a,b)=>{const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2];return Math.sqrt(x*x+y*y+z*z)};
// column-major 4x4 matrices. These run thousands of times a frame, so they are written out: no lists made only to be copied, no Math.hypot
const mB=(x,y,z,p)=>{const o=new Float32Array(16);o[0]=x[0];o[1]=x[1];o[2]=x[2];o[4]=y[0];o[5]=y[1];o[6]=y[2];o[8]=z[0];o[9]=z[1];o[10]=z[2];o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1;return o};
const mT=(x,y,z)=>{const o=new Float32Array(16);o[0]=o[5]=o[10]=o[15]=1;o[12]=x;o[13]=y;o[14]=z;return o};
const mX=a=>{const c=Math.cos(a),s=Math.sin(a),o=new Float32Array(16);o[0]=o[15]=1;o[5]=c;o[6]=s;o[9]=-s;o[10]=c;return o};
const mY=a=>{const c=Math.cos(a),s=Math.sin(a),o=new Float32Array(16);o[5]=o[15]=1;o[0]=c;o[2]=-s;o[8]=s;o[10]=c;return o};
const mZ=a=>{const c=Math.cos(a),s=Math.sin(a),o=new Float32Array(16);o[10]=o[15]=1;o[0]=c;o[1]=s;o[4]=-s;o[5]=c;return o};
const mS=(x,y,z)=>{const o=new Float32Array(16);o[0]=x;o[5]=y;o[10]=z;o[15]=1;return o};
function m2(a,b){const o=new Float32Array(16),a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],aa=a[10],ab=a[11],ac=a[12],ad=a[13],ae=a[14],af=a[15];for(let c=0;c<16;c+=4){const x=b[c],y=b[c+1],z=b[c+2],w=b[c+3];o[c]=a0*x+a4*y+a8*z+ac*w;o[c+1]=a1*x+a5*y+a9*z+ad*w;o[c+2]=a2*x+a6*y+aa*z+ae*w;o[c+3]=a3*x+a7*y+ab*z+af*w}return o}
const mm=(a,b,...r)=>{let o=b?m2(a,b):a;for(let i=0;i<r.length;i++)o=m2(o,r[i]);return o};
const mP=m=>[m[12],m[13],m[14]],ax=(m,i)=>[m[i*4],m[i*4+1],m[i*4+2]];
const pt=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const dr=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
function mI(m){const o=new Float32Array(16),x=m[12],y=m[13],z=m[14];o[0]=m[0];o[1]=m[4];o[2]=m[8];o[4]=m[1];o[5]=m[5];o[6]=m[9];o[8]=m[2];o[9]=m[6];o[10]=m[10];o[12]=-(m[0]*x+m[1]*y+m[2]*z);o[13]=-(m[4]*x+m[5]*y+m[6]*z);o[14]=-(m[8]*x+m[9]*y+m[10]*z);o[15]=1;return o}
function mPersp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
function mMix(a,b,t){const z=norm(mix3(ax(a,2),ax(b,2),t));let y=mix3(ax(a,1),ax(b,1),t);y=norm(sub(y,mul(z,dot(y,z))));return mB(cross(y,z),y,z,mix3(mP(a),mP(b),t))}
// bone: origin a, +y toward b, z near hint
function bone(a,b,hint){const y=norm(sub(b,a));let z=sub(hint,mul(y,dot(hint,y)));if(len(z)<1e-3)z=cross(y,[1,0,0]);z=norm(z);return mB(cross(y,z),y,z,a)}
const m2q=m=>{const t=m[0]+m[5]+m[10];let x,y,z,w,s;if(t>0){s=Math.sqrt(t+1)*2;w=s/4;x=(m[6]-m[9])/s;y=(m[8]-m[2])/s;z=(m[1]-m[4])/s}else if(m[0]>m[5]&&m[0]>m[10]){s=Math.sqrt(1+m[0]-m[5]-m[10])*2;w=(m[6]-m[9])/s;x=s/4;y=(m[1]+m[4])/s;z=(m[8]+m[2])/s}else if(m[5]>m[10]){s=Math.sqrt(1+m[5]-m[0]-m[10])*2;w=(m[8]-m[2])/s;x=(m[1]+m[4])/s;y=s/4;z=(m[6]+m[9])/s}else{s=Math.sqrt(1+m[10]-m[0]-m[5])*2;w=(m[1]-m[4])/s;x=(m[8]+m[2])/s;y=(m[6]+m[9])/s;z=s/4}return[x,y,z,w]};
const q2m=(q,p)=>{const l=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3])||1,x=q[0]/l,y=q[1]/l,z=q[2]/l,w=q[3]/l,o=new Float32Array(16);o[0]=1-2*(y*y+z*z);o[1]=2*(x*y+z*w);o[2]=2*(x*z-y*w);o[4]=2*(x*y-z*w);o[5]=1-2*(x*x+z*z);o[6]=2*(y*z+x*w);o[8]=2*(x*z+y*w);o[9]=2*(y*z-x*w);o[10]=1-2*(x*x+y*y);o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1;return o};

// mesh builder: 11 floats per vertex (pos, normal, rgb, glow, material)
class Mesh{
  constructor(){this.v=[]}
  tri(a,b,c,na,nb,nc,k,e=0,m=0){for(const[p,n]of[[a,na],[b,nb],[c,nc]])this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],k[0],k[1],k[2],e,m);return this}
  flat(a,b,c,k,e,m){const n=norm(cross(sub(b,a),sub(c,a)));return this.tri(a,b,c,n,n,n,k,e,m)}
  quad(a,b,c,d,k,e,m){return this.flat(a,b,c,k,e,m).flat(a,c,d,k,e,m)}
  box(x0,y0,z0,x1,y1,z1,k=[1,1,1],m=0,e=0){const p=(i)=>[i&1?x1:x0,i&2?y1:y0,i&4?z1:z0];for(const f of[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])this.quad(p(f[0]),p(f[1]),p(f[2]),p(f[3]),k,e,m);return this}
  surf(nu,nv,f,k=[1,1,1],m=0,e=0){const P=[],N=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=clamp(j/nv,.004,.996),h=.004;P.push(f(u,j/nv));N.push(norm(cross(sub(f(u+h,v),f(u-h,v)),sub(f(u,v+h*.9),f(u,v-h*.9)))))}const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;this.tri(P[a],P[b],P[d],N[a],N[b],N[d],k,e,m).tri(P[a],P[d],P[c],N[a],N[d],N[c],k,e,m)}return this}
  lathe(pr,seg=14,k,m,e,o=[0,0,0],sx=1,sz=1){const at=v=>{const x=v*(pr.length-1),i=Math.min(pr.length-2,Math.max(0,x|0)),t=x-i;return[lerp(pr[i][0],pr[i+1][0],t),lerp(pr[i][1],pr[i+1][1],t)]};return this.surf(seg,pr.length-1,(u,v)=>{const[r,y]=at(v);return[o[0]+Math.cos(u*TAU)*r*sx,o[1]+y,o[2]+Math.sin(u*TAU)*r*sz]},k,m,e)}
  // side profile in [z,y], extruded along x with a bevel so edges catch light
  ext(poly,hw,bev=.002,k=[1,1,1],m=0,e=0,cx=0){let A=0;const n=poly.length;for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)poly=[...poly].reverse();
    const ins=poly.map((p,i)=>{const a=poly[(i+n-1)%n],b=poly[(i+1)%n],e1=[p[0]-a[0],p[1]-a[1]],e2=[b[0]-p[0],b[1]-p[1]],l1=Math.hypot(...e1)||1,l2=Math.hypot(...e2)||1,nx=-(e1[1]/l1+e2[1]/l2),ny=e1[0]/l1+e2[0]/l2,l=Math.hypot(nx,ny)||1;return[p[0]+nx/l*bev,p[1]+ny/l*bev]});
    const T=earclip(ins);for(const s of[-1,1]){const x=cx+s*hw,xi=cx+s*(hw-bev);for(const t of T)this.flat(...t.map(i=>[x,ins[i][1],ins[i][0]]),k,e,m);for(let i=0;i<n;i++){const j=(i+1)%n;this.quad([x,ins[i][1],ins[i][0]],[x,ins[j][1],ins[j][0]],[xi,poly[j][1],poly[j][0]],[xi,poly[i][1],poly[i][0]],k,e,m)}}
    for(let i=0;i<n;i++){const j=(i+1)%n,a=cx-hw+bev,b=cx+hw-bev;this.quad([a,poly[i][1],poly[i][0]],[b,poly[i][1],poly[i][0]],[b,poly[j][1],poly[j][0]],[a,poly[j][1],poly[j][0]],k,e,m)}return this}
  // stacked chamfered rectangles: [y, half width, half depth, z offset]
  loft(rs,ch=.012,k=[1,1,1],m=0){const ring=([y,w,d,z=0])=>{const q=Math.min(ch,w*.6,d*.6);return[[w-q,d],[q-w,d],[-w,d-q],[-w,q-d],[q-w,-d],[w-q,-d],[w,q-d],[w,d-q]].map(p=>[p[0],y,p[1]+z])};const R0=rs.map(ring);for(let i=0;i+1<R0.length;i++)for(let j=0;j<8;j++){const n=(j+1)%8;this.quad(R0[i][j],R0[i][n],R0[i+1][n],R0[i+1][j],k,0,m)}for(const r of[R0[0],R0[R0.length-1]])for(let j=1;j<7;j++)this.flat(r[0],r[j],r[j+1],k,0,m);return this}
  put(M,o){for(let i=0;i<o.v.length;i+=11){const p=pt(M,o.v.slice(i,i+3)),n=norm(dr(M,o.v.slice(i+3,i+6)));this.v.push(...p,...n,...o.v.slice(i+6,i+11))}return this}
  done(){this.data=new Float32Array(this.v);this.n=this.v.length/11;this.v=null;const T=new Float32Array(this.n*3);let R=0;for(let i=0;i<this.n;i++){for(let j=0;j<3;j++)T[i*3+j]=this.data[i*11+j];R=Math.max(R,Math.hypot(T[i*3],T[i*3+1],T[i*3+2]))}this.tris=T;this.rad=R;return this}
}
function earclip(p){const I=p.map((_,i)=>i),o=[],c=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);let g=0;while(I.length>3&&g++<500){let ok=0;for(let i=0;i<I.length;i++){const a=I[(i+I.length-1)%I.length],b=I[i],d=I[(i+1)%I.length];if(c(p[a],p[b],p[d])<=0)continue;if(I.some(q=>q!==a&&q!==b&&q!==d&&c(p[a],p[b],p[q])>=0&&c(p[b],p[d],p[q])>=0&&c(p[d],p[a],p[q])>=0))continue;o.push([a,b,d]);I.splice(i,1);ok=1;break}if(!ok)break}if(I.length===3)o.push(I);return o}
// exact ray against a mesh's own triangles (ray already in mesh space)
function rayMesh(me,o,d,max,any){if(!any){const tc=-dot(o,d),q=dot(o,o)-tc*tc;if(q>me.rad*me.rad)return-1}const T=me.tris;let best=-1;for(let i=0;i<T.length;i+=9){const ax=T[i],ay=T[i+1],az=T[i+2],e1x=T[i+3]-ax,e1y=T[i+4]-ay,e1z=T[i+5]-az,e2x=T[i+6]-ax,e2y=T[i+7]-ay,e2z=T[i+8]-az,px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const f=1/det,sx=o[0]-ax,sy=o[1]-ay,sz=o[2]-az,u=f*(sx*px+sy*py+sz*pz);if(u<-1e-5||u>1.00001)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(d[0]*qx+d[1]*qy+d[2]*qz);if(v<-1e-5||u+v>1.00001)continue;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>=0&&t<=max&&(best<0||t<best))best=t}return best}

const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;layout(location=3)in float m;layout(location=4)in mat4 im;layout(location=8)in vec4 ic;
uniform mat4 V,P;out vec3 w,N,l;out vec4 C;flat out float M,Y;void main(){vec4 q=im*vec4(p,1.);w=q.xyz;l=p;N=mat3(im)*n;Y=ic.a;// Y below 0: this thing has blood on it. The whole part is its row in the blood pictures (gore.js), the rest is its glow
 C=m>5.25&&m<5.5?vec4(c.r*ic.r,ic.gba):vec4(m>4.5&&m<5.05&&c.r<.985?c.rgb:c.rgb*ic.rgb,max(c.a,ic.a<0.?fract(-ic.a):ic.a));M=m;gl_Position=P*V*q;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;precision highp sampler2DArray;precision highp sampler2D;in vec3 w,N,l;in vec4 C;flat in float M,Y;
uniform vec3 E;uniform vec4 L[8];uniform vec3 K[8];uniform int NL;uniform vec3 F,SD,SC,AU,AG,ZN,HZ,DK;uniform vec4 Q;uniform mat4 SV;uniform sampler2DShadow SM;uniform sampler2DArray BT;uniform sampler2D GT;out vec4 o;
// Q: x night 0..1, y seconds, z stars, w cloud light
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
#ifdef LOW
float fb(vec2 p){return ns(p)*.62+ns(p*2.13+7.)*.38;}
#else
float fb(vec2 p){return ns(p)*.55+ns(p*2.13+7.)*.28+ns(p*4.31+3.)*.17;}
#endif
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 k=mix(HZ,ZN,pow(y,.48));float s=max(dot(d,SD),0.);k+=DK*pow(s,3.)*exp(-y*3.2);return k+SC*(pow(s,48.)*.10+pow(s,9.)*.035);}
// what polished metal sees: sky above, sunlit sand below
vec3 envr(vec3 r){return r.y>0.?sky(r):mix(HZ*.45,vec3(.20,.21,.17)*(SC*.40+AU*.45),smoothstep(0.,-.22,r.y));}
vec3 tone(vec3 q){q*=1.05;q=(q*(2.51*q+.03))/(q*(2.43*q+.59)+.14);float g=dot(q,vec3(.3,.59,.11));return pow(clamp(mix(vec3(g),q,1.10),0.,1.),vec3(.4545));}
float shade(vec3 p,vec3 n){vec4 q=SV*vec4(p+n*.06,1.);vec3 c=q.xyz*.5+.5;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99||c.z>1.)return 1.;float r=0.,t=1./2048.;c.z-=.0007;
#ifdef LOW
return mix(.5*(texture(SM,c+vec3(-.0004,-.0002,0))+texture(SM,c+vec3(.0004,.0002,0))),1.,max(smoothstep(.42,.5,abs(c.x-.5)),smoothstep(.42,.5,abs(c.y-.5))));
#endif
 r+=texture(SM,c+vec3(-t,-t*.4,0));r+=texture(SM,c+vec3(t*.4,-t,0));r+=texture(SM,c+vec3(t,t*.4,0));r+=texture(SM,c+vec3(-t*.4,t,0));vec2 g=smoothstep(.42,.5,abs(c.xy-.5));return mix(r*.25,1.,max(g.x,g.y));}
// blood by how thick it lies and how dry it is
vec3 bloodK(float k,float dry){return mix(mix(vec3(.165,.0060,.0075),vec3(.078,.0027,.0036),k),mix(vec3(.078,.0165,.0115),vec3(.034,.0080,.0062),k),dry);}
// nearest cell: distance to its edge, and a number that is its own
vec2 cell(vec2 p){vec2 i=floor(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y),q=c+.5+(vec2(h(c+.7),h(c+5.3))-.5)*.75-p;float t=dot(q,q);if(t<a){b=a;a=t;id=h(c+2.1);}else if(t<b)b=t;}return vec2(sqrt(b)-sqrt(a),id);}
// ---------- inside the body ----------
//ORGANS
float hitE(vec3 p,vec3 d,vec3 c,vec3 r,out float C){vec3 o=(p-c)/r,e=d/r;float A=dot(e,e),B=dot(o,e);C=dot(o,o)-1.;float D=B*B-A*C;return D<0.||B>0.&&C>0.?9.:(-B-sqrt(D))/A;}
// the coils of the gut: how high the tube stands here, 0 in the folds between
float coil(vec3 p){return abs(sin(p.y*128.+1.9*sin(p.x*44.+p.z*20.+1.7*sin(p.y*52.))));}
vec3 gutK(vec3 P,inout vec3 N){float h0=coil(P),e=.0014;vec3 g=vec3(coil(P+vec3(e,0,0)),coil(P+vec3(0,e,0)),coil(P+vec3(0,0,e)))-h0;N=normalize(N-g*2.6*(1.15-h0));return mix(mix(vec3(.55,.265,.225),vec3(.64,.36,.30),ns(P.xy*52.+P.z*39.))*(.35+.75*smoothstep(.0,.50,h0)),vec3(.36,.045,.04),.5*smoothstep(.045,.0,abs(ns(P.xy*75.+P.z*33.)-.5)));}
// looks along d from p, a point inside the trunk (pt 2 chest, 3 hips) or the skull (0), and returns what is there. t: how far off it is, N: which way it faces,
// oc: how much light gets there. dy: heartbeat, breath, covered, which organs are hurt. te: where the last one was torn. cut: p lies in a clean cut through it all
vec3 cave(vec3 p,vec3 d,int pt,vec4 dy,vec4 te,bool cut,out vec3 N,out float oc,out float t){int i0=pt==2?0:pt==3?OH:OB,i1=pt==2?OH:pt==3?OB:ON,id=-1;t=9.;float q=0.,C;
 int gn=int(dy.w+.5)>>8;for(int i=i0;i<i1;i++){if((gn&OM[i])!=0)continue;vec3 r=OR[i]*(i==0?1.+.07*dy.x:i<3?1.+.05*dy.y:1.);float u=hitE(p,d,OC[i],r,C);if(C<0.){if(cut){if(C<q){q=C;id=i;t=0.;N=vec3(0);}continue;}u=0.;}if(q==0.&&u<t){t=u;id=i;N=normalize((p+d*u-OC[i])/(r*r));}}
 vec3 k;float back=9.;if(pt>0){// the wall behind, and the spine standing out of it
  vec2 e=vec2(.146,.094),o=p.xz/e,v2=d.xz/e;float A=max(dot(v2,v2),1e-5),B=dot(o,v2),D=B*B-A*(dot(o,o)-1.);back=D>0.?(-B+sqrt(D))/A:.2;float yb=d.y>0.?((pt==2?.372:.12)-p.y)/max(d.y,1e-4):((pt==2?-.045:-.125)-p.y)/min(d.y,-1e-4);bool lid=yb<back;back=max(min(back,yb),0.);
  vec2 sp=p.xz-vec2(0.,.068);float a2=max(dot(d.xz,d.xz),1e-5),b2=dot(sp,d.xz),c2=dot(sp,sp)-.00036,d2=b2*b2-a2*c2,ts=d2>0.&&b2<0.?(-b2-sqrt(d2))/a2:9.;
  if(ts<t&&ts<back+.03){t=ts;id=20;N=normalize(vec3(sp+d.xz*ts,0.)).xzy;}else if(back<t){t=back;id=lid?22:21;vec3 b=p+d*back;N=lid?vec3(0.,-sign(d.y),0.):-normalize(vec3(b.x/(e.x*e.x),0.,b.z/(e.y*e.y)));}}
 else if(id<0){t=.03;id=22;N=-d;}
 // the rib cage, broken here and there, lies just under the wall of the chest
 bool rb=false;if(pt==2&&!cut){vec2 re=vec2(.124,.080),ro=p.xz/re,rv=d.xz/re;float A=max(dot(rv,rv),1e-5),B=dot(ro,rv),D=B*B-A*(dot(ro,ro)-1.);if(D>0.&&B<0.){float s=max((-B-sqrt(D))/A,0.);vec3 R=p+d*s;float c=(R.y+abs(R.x)*.30)/.040,f=fract(c)-.5;if(s<t&&R.y>.135&&abs(f)<.18&&ns(vec2(floor(c)*7.3+1.,atan(R.x,-R.z)*5.))>.40){rb=true;t=s;id=23;N=normalize(vec3(R.x/(re.x*re.x),f*170.,R.z/(re.y*re.y)));}}}
 vec3 P=p+d*t,o=id<ON&&id>=0?(P-OC[id])/OR[id]:P;float a1=ns(P.xy*52.+P.z*39.),a3=ns(P.xy*240.+P.zx*190.),in_=cut&&t==0.?1.-sqrt(1.+q):0.;
 if(id==0){float ft=smoothstep(.50,.66,ns(vec2(atan(o.x,-o.z)*1.6,o.y*2.6)+3.));k=mix(vec3(.20,.013,.011)*(.7+.6*a3),vec3(.50,.27,.10),ft*.75);k=mix(k,vec3(.10,.004,.012),smoothstep(.07,.02,abs(o.x*.8+o.y*.5+.12*sin(o.y*9.)))*.8);if(in_>0.){k=vec3(.21,.015,.012)*(.6+.7*a3);k=mix(k,vec3(.030,.002,.003),smoothstep(.40,.46,in_)*step(.10,abs(o.x+.15*o.z)));}}
 else if(id<3){vec2 c=cell(vec2(P.x+P.z*.6,P.y)*105.);k=mix(vec3(.47,.205,.195),vec3(.32,.155,.17),a1)*(.80+.30*c.y);k=mix(vec3(.21,.075,.085),k,smoothstep(.02,.12,c.x));k*=mix(.45,1.,smoothstep(.0,.035,abs(o.y+.25+.35*o.z)));if(in_>0.)k=mix(vec3(.31,.085,.078)*(.55+.8*a3),vec3(.06,.005,.006),step(.80,ns(P.xz*150.+P.y*60.)));}
 else if(id==3){k=vec3(.155,.028,.017)*(.75+.45*a1);k*=mix(.5,1.,smoothstep(0.,.05,abs(o.x+.28)));if(in_>0.)k=mix(vec3(.135,.022,.014)*(.8+.4*a3),vec3(.035,.003,.003),step(.83,ns(P.xz*95.+7.)));}
 else if(id==4){k=mix(vec3(.50,.235,.175),vec3(.58,.30,.23),a1);k=mix(k,vec3(.30,.03,.025),.6*smoothstep(.05,.0,abs(ns(P.xy*42.+5.)-.5)));if(in_>0.)k=vec3(.38,.15,.12);if(in_>.16)k=mix(vec3(.34,.115,.09),vec3(.17,.055,.025)*(.6+.8*a3),smoothstep(.16,.24,in_+.05*sin(atan(o.x,o.z)*13.)));}
 else if(id==5||id==9){k=gutK(P,N);if(in_>0.){vec2 c=cell(P.xz*42.+vec2(ns(P.xz*30.),ns(P.zx*30.+4.))*1.2);k=mix(vec3(.15,.018,.016),mix(vec3(.40,.17,.135),vec3(.15,.050,.030)*(.5+.9*a3),smoothstep(.30,.46,c.x+.12*a1)),smoothstep(.02,.12,c.x))*(.70+.45*c.y);N=vec3(0.);}}
 else if(id==6||id==7)k=vec3(.20,.035,.026)*(.8+.4*a1);
 else if(id==8)k=vec3(.50,.215,.165)*(.85+.3*a1);
 else if(id==10){float w=abs(ns(P.xz*62.+P.y*41.+ns(P.zx*47.)*1.6)-.5);k=in_>0.?mix(vec3(.34,.165,.150),vec3(.47,.33,.275),smoothstep(.0,.07,in_-.36*smoothstep(.02,.26,w)-.05)):vec3(.42,.205,.185);k*=mix(.32,1.,smoothstep(.0,.06,w+smoothstep(.22,.45,in_)*.3));k=mix(k,vec3(.09,.012,.012),smoothstep(.030,.012,abs(o.x))*step(o.z,.55)*step(.0,1.-in_));}
 else if(id==20){float b=abs(fract(P.y*31.)-.5);k=mix(vec3(.34,.20,.15),vec3(.46,.36,.25),smoothstep(.06,.18,b))*(.60+.55*a1);k=mix(k,vec3(.22,.03,.025),.55*smoothstep(.45,.7,a3));}
 else{k=vec3(.17,.017,.014)*(.6+.7*a1);if(pt==2&&id==21&&P.y>.05)k=mix(k,vec3(.42,.25,.18),.75*smoothstep(.17,.09,abs(fract((P.y+abs(P.x)*.35)*25.)-.5)));}
 // hurt: darker, and torn open where the blade went through
 if(id>=0&&id<ON){int b=OM[id];if(b>0&&(int(dy.w+.5)&255&b)>0){vec3 u=P-te.xyz;u.y+=u.x*.45;u.x*=.55;float r=length(u)/max(te.w,.001),z=(ns(P.xy*130.+P.zz*110.)-.5)*.9+(a3-.5)*.35,h1=1.-smoothstep(.34,.60,r+z);k*=mix(.72,.45,smoothstep(2.2,.8,r));k=mix(k,vec3(.17,.013,.012)*(.35+1.2*a3),1.-smoothstep(.55,.95,r+z));k=mix(k,vec3(.022,.0015,.0018),h1*.9);if(r<1.1)N=dot(N,N)<.1?N:normalize(mix(N,-d,.7*(1.-smoothstep(.5,1.1,r))));}}
 if(rb)k=mix(vec3(.66,.56,.41),vec3(.34,.055,.045),smoothstep(.42,.74,ns(P.xy*70.)))*(.78+.34*a3);
 // blood over everything, and less light the deeper it lies
 k=mix(k,vec3(.095,.0035,.0040),.80*smoothstep(.60,.72,ns(P.xy*31.+P.zy*17.+2.)));oc=(.16+.84*exp(-t*(cut?15.:10.)))*(dot(N,N)<.1?1.:.40+.60*pow(clamp(-dot(N,d),0.,1.),.7));return k;}
void main(){vec3 v=E-w;float d=length(v);v/=d;
if(M>5.5&&M<6.5){vec3 r=-v;vec3 k=sky(r);if(r.y>.0){vec2 g=r.xz/max(r.y,.04);float sd=dot(r,SD);if(Q.z>.01){vec2 sc=vec2(atan(r.z,r.x)*46.,asin(r.y)*46.);vec2 id=floor(sc);float st=h(id);vec2 f=fract(sc)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.6;k+=vec3(.9,.95,1.)*Q.z*step(.90,st)*smoothstep(.10,.0,length(f))*(st-.88)*7.*smoothstep(.02,.25,r.y);}
 k+=SC*smoothstep(.9992,.9996,sd)*mix(3.5,2.4,Q.x);if(r.y>.03){vec2 cp=g*.55+Q.y*.0035;
#ifdef LOW
float c=smoothstep(.50,.80,fb(cp));
#else
float c=smoothstep(.50,.80,fb(cp)*.75+fb(cp*2.7)*.25);
#endif
float lit=.55+.45*ns(cp*2.+SD.xz*.5);vec3 cc=mix(HZ*.9,HZ+SC*.28+AU*.5,lit)*Q.w+DK*.35;k=mix(k,cc,c*smoothstep(.03,.22,r.y)*.82);}}o=vec4(tone(k),1);return;}
vec3 n=normalize(N);if(dot(n,v)<0.)n=-n;vec3 a=C.rgb,e=a*C.a;float sp=.10,gl=18.,H=0.,mir=0.,near=1.-smoothstep(5.,22.,d),al=1.,bl=0.;
vec2 u=abs(n.y)>.7?l.xz:abs(n.x)>.7?l.zy:l.xy;bool up=n.y>.7;
if(M<.5){a*=.93+.14*ns(l.xy*5.+l.z*3.7);sp=.22;gl=26.;}
else if(M<1.5){vec2 b=u*vec2(2.2,6.);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b),id=floor(b);float g=smoothstep(.02,.07,f.x)*smoothstep(.98,.93,f.x)*smoothstep(.04,.14,f.y)*smoothstep(.97,.88,f.y);float r=h(id);a=mix(a*vec3(.62,.60,.60),a*(.72+.5*r)*mix(vec3(1.),vec3(1.06,.93,.88),h(id+9.)),g);a*=.78+.34*fb(u*.55);a*=1.-.25*smoothstep(.45,.9,ns(vec2(u.x*2.6,u.y*.18)));H=g*.006+.003*ns(u*38.)*near;}
else if(M<2.5){if(abs(n.y)<.5){vec2 q=u/vec2(3.,2.7),f=fract(q),id=floor(q);float bx=step(.22,f.x)*step(f.x,.78)*step(.24,f.y)*step(f.y,.82),g=step(.255,f.x)*step(f.x,.745)*step(.285,f.y)*step(f.y,.785);vec2 b=u*vec2(2.2,6.);b.x+=.5*mod(floor(b.y),2.);vec2 bf=fract(b);float mo=step(.05,bf.x)*step(.1,bf.y);a*=mix(.7,.86+.25*h(floor(b)),mix(1.,mo,near))*(.8+.32*fb(u*.4));a*=1.-.22*smoothstep(.5,.9,ns(vec2(u.x*2.2,u.y*.12)));H=mo*.005*near;
  if(bx>.5){a=vec3(.30,.29,.28);H=.02;}if(g>.5){float br=step(.022,abs(f.x-.5))*step(.018,abs(f.y-.56));float r=h(id+floor(w.xz*.02)*7.);H=0.;if(br>.5){a=mix(vec3(.02,.025,.035),vec3(.10,.09,.08),step(.55,r)*step(f.y,.30+.45*h(id+5.)));mir=.75;sp=1.;gl=90.;float on=step(.60,h(id*1.7+floor(w.xz*.021)*3.+.5))*Q.x;if(on>0.){vec2 c=(f-vec2(.5,.535))/vec2(.245,.25);vec2 pv=vec2(abs(n.x)>.7?v.z:v.x,v.y)/max(abs(dot(v,n)),.3)*.5;vec2 rp=c-pv;float cu=smoothstep(.42,.56,abs(c.x)+.30*h(id+4.)),lm=exp(-length(rp-vec2(0.,.75))*1.5);vec3 wc=mix(vec3(1.,.60,.28),vec3(.62,.78,1.),step(.80,h(id+2.)));float room=.16+.95*lm;room*=mix(1.,.45,step(.55,ns(rp*vec2(2.6,1.7)+id*3.))*step(rp.y,.15));vec3 lt=mix(wc*room,wc*vec3(.62,.50,.42)*(.62+.16*sin(c.x*38.)),cu);e=lt*on*(.55+.6*h(id+8.));mir=.12;a*=.3;}}else a=vec3(.22,.21,.21);}
  float ld=smoothstep(.20,.205,f.y)*smoothstep(.24,.235,f.y)*step(.19,f.x)*step(f.x,.81);a=mix(a,vec3(.42,.40,.39),ld);}}
else if(M<3.5){float b=ns(u*.45),g=h(floor(u*46.));a*=.72+.34*b+.12*g*near;float c=abs(ns(u*.8+4.)-.5)+abs(ns(u*3.1)-.5)*.35;a*=mix(.55,1.,smoothstep(.012,.035,c));H=(.0022*ns(u*30.)+.0012*g)*near;float pd=up?smoothstep(.655,.70,fb(u*.42+11.)):0.;a*=mix(1.,.42,pd);H*=1.-pd;mir=pd*.85;sp=mix(.18,1.4,pd);gl=mix(14.,120.,pd);}
else if(M<4.5){vec2 f=abs(fract(u/2.4)-.5);float j=smoothstep(.498,.488,max(f.x,f.y));a*=(.80+.30*fb(u*1.1))*(.93+.14*ns(u*17.))*mix(.62,1.,j);a*=1.-.18*smoothstep(.60,.85,ns(u*.33+2.));H=j*.004+.0025*ns(u*26.)*near;}
else if(M>5.25&&M<5.5){// blood lying on a floor or wall. C: how thick, when it landed, what it is (0 drops, 1 pool, 2 smear, 3 footprint), its own number
 vec2 q=w.xz+w.y*vec2(.71,.37);float z=ns(q*64.)*.55+ns(q*21.+C.a)*.45,k=C.r;if(C.b>1.5&&C.b<2.5)k*=.25+1.35*ns(vec2(l.x*9.+C.a,ns(q*2.)*3.))*(.45+.75*ns(vec2(l.x*37.+C.a,ns(q*3.)*4.)));bool po=C.b>.5&&C.b<1.5;float t=po?k+(ns(l.xz*2.7+C.a*9.)-.5)*.46+(ns(q*5.3+C.a)-.5)*.34+(ns(q*19.)-.5)*.16+(z-.5)*.08:k+(z-.5)*.42;
 float tk=smoothstep(.22,.95,t),dry=smoothstep(14.,75.,Q.y-C.g+(1.-tk)*26.);al=smoothstep(.10,po?.17:.24,t)*mix(.80,.98,tk)*(1.-.10*dry);a=bloodK(tk,dry);e=vec3(0);H=(.0016*smoothstep(.08,.42,t)+.0003*z*dry)*near;sp=mix(.55,.03,dry);gl=mix(420.,14.,dry);mir=.20*tk*(1.-dry);}
else if(M>5.005&&M<5.05){// cut faces. .01 brain, .02 muscle in bundles, .03 bone, .04 fat
 if(M<5.015){float r=abs(ns(l.xz*85.+ns(l.zx*60.)*2.)-.5);a*=.45+.75*smoothstep(.02,.16,r);H=smoothstep(.0,.2,r)*.0012*near;sp=.08;gl=70.;}
 else if(M<5.025){vec2 q=l.xz*58.+l.y*9.;q+=vec2(ns(q*1.3),ns(q*1.3+9.))*1.3;vec2 k=cell(q);float g=ns(l.xz*720.)*.6+ns(l.xz*260.)*.4,s=smoothstep(.0,.05+.10*ns(q*.7),k.x);a*=(.50+.62*k.y)*(.55+.80*g);a=mix(mix(a,vec3(.27,.085,.060),.62),a,mix(1.,s,near));H=(s*.0007+g*.0005)*near;sp=.11;gl=90.;}
 else if(M<5.035){a*=.80+.30*ns(l.xz*260.);sp=.08;gl=60.;}
 else if(M>5.043){// the hollow of the trunk or skull, cut across. red says which: .1 skull, .2 chest, .3 hips. The organs are looked for from here inwards
  vec3 lx=dFdx(l),ly=dFdy(l),px=dFdx(w),py=dFdy(w),r1=cross(py,n),r2=cross(n,px),nl=normalize(cross(lx,ly))*(dot(cross(px,py),n)<0.?-1.:1.);float dt=dot(px,r1);dt=abs(dt)<1e-12?1e-12:dt;vec3 dl=normalize(-lx*(dot(v,r1)/dt)-ly*(dot(v,r2)/dt)-nl*max(dot(v,n),.05)),N1;float oc,t;int pt=C.r<.15?0:C.r<.25?2:3;vec4 dy=vec4(0),te=vec4(0);if(Y<-.5){int rw=int(-Y)-1;if(rw<64){dy=texelFetch(GT,ivec2(62,rw),0);te=texelFetch(GT,ivec2(63,rw),0);}}
  a=cave(l,dl,pt,dy,te,true,N1,oc,t)*oc*.85;if(t>0.&&dot(N1,N1)>.1){vec3 s1=cross(ly,nl),s2=cross(nl,lx);float d1=dot(lx,s1);d1=abs(d1)<1e-12?1e-12:d1;n=normalize(px*(dot(N1,s1)/d1)+py*(dot(N1,s2)/d1)+n*dot(N1,nl));if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);}sp=t>0.?.24*oc:.07;gl=80.;e=vec3(0);}
 else{vec2 k=cell(l.xz*210.);a*=.72+.42*k.y;a=mix(a*vec3(.8,.45,.35),a,smoothstep(.0,.16,k.x));H=smoothstep(0.,.2,k.x)*.0006*near;sp=.08;gl=60.;}
 float r=M>5.043?0.:ns(l.xz*31.+7.);a=mix(a,vec3(.085,.0034,.0036),.80*smoothstep(.58,.80,r));}
else if(M>5.05&&M<5.5){float r=ns(l.xz*2.1+w.xz*7.+l.y);a*=.62+.55*r;H=r*.0022*near;sp=1.0;gl=46.;mir=.07;}
else if(M<5.5){float r=ns(l.xz*38.+l.y*31.),t=ns(l.xy*110.+l.z*90.);a*=.62+.5*r+.16*t;H=(r*.0012+t*.0004)*near;sp=.12;gl=90.;mir=.02;}
else if(M<7.5){vec2 f=fract(l.zy*420.)-.5;a*=.6+.8*smoothstep(.45,.2,length(f));}
else if(M<8.5){float g=M>8.2?ns(vec2(l.x*260.+l.z*190.,l.y*9.))*.7+ns(vec2(l.z*90.-l.x*60.,l.y*3.))*.3:ns(vec2(l.x*90.,l.y*7.)),pk=M>8.1?1.:fract((abs(n.y)>.7?l.x:l.y)*3.2);a*=(.68+.5*g)*mix(.5,1.,smoothstep(.0,.05,pk));H=g*(M>8.2?.0003:.002)*near;}
else if(M<9.5){float r=ns(w.xz*1.4+Q.y*.22)+ns(w.zx*3.1-Q.y*.17);n=normalize(n+vec3(ns(w.xz*4.+Q.y*.5)-.5,0.,ns(w.zx*4.-Q.y*.4)-.5)*.22);e+=vec3(.01,.06,.055)*r*(1.-.86*Q.x);sp=1.6;gl=70.;mir=.4;}
else if(M<10.5){sp=0.;a*=.75+.5*ns(vec2(l.x*60.,l.y*22.)+l.z*40.);}
else if(M<11.5){e=a*(.10+3.4*Q.x);a*=.8;}
else if(M<12.5){float r=ns(l.xz*7.+l.y*5.)*.6+ns(l.zy*17.+l.x*9.)*.4;a*=.45+1.0*r;H=r*.05;sp=.05;}
else if(M>21.5){// the black walls round the map: big plates with thin seams
 vec2 q=u/vec2(5.5,6.),f=abs(fract(q)-.5);float j=smoothstep(.4965,.491,max(f.x,f.y));a*=(.70+.55*h(floor(q)+3.))*(.85+.30*fb(u*.35))*mix(.25,1.,mix(1.,j,1.-smoothstep(60.,200.,d)));sp=.010;gl=14.;}
else if(M>20.5){// snow: soft drifts, blue in the hollows, a glint here and there
 float b=ns(w.xz*.22)*.6+ns(w.xz*.9+3.)*.4,g=ns(w.xz*9.);a*=mix(vec3(.80,.87,1.),vec3(1.02,1.01,1.),b)*(.90+.10*g);H=(b*.10+g*.006+ns(w.xz*46.)*.0016)*(1.-smoothstep(10.,60.,d));float s0=step(.985,h(floor(w.xz*70.)))*near;sp=.10+s0*3.;gl=mix(12.,90.,s0);}
else if(M>19.5){// dry island grass with bare earth showing through
 float b=ns(w.xz*.045)*.6+ns(w.xz*.19+5.)*.4,g=ns(w.xz*vec2(7.,3.1)),f=ns(w.xz*vec2(38.,21.)),e0=smoothstep(.60,.74,b+.16*(g-.5));a=mix(mix(vec3(.078,.092,.034),vec3(.165,.142,.062),b),vec3(.42,.52,.30)*a,.35)*(.62+.42*g+.36*f*near);a=mix(a,vec3(.200,.142,.088)*(.75+.4*g+.2*f*near),e0);H=(f*.007+g*.016)*near;sp=.03;gl=10.;}
else if(M>18.5){vec2 q=vec2(l.x*1.3+l.z*.9,l.x*.9-l.z*1.3);float s=ns(vec2(q.x*150.,l.y*26.+q.y*20.)),t=ns(vec2(q.y*330.,l.y*40.+3.));a*=.50+.50*s+.40*mix(.5,t,near);H=s*.0006*near;sp=.10;gl=12.;}
else if(M>17.5){vec3 g3=l*1700.;float wv=sin(g3.x+g3.z)*sin(g3.y),nn=1.-smoothstep(.5,2.,d);vec2 q=vec2(l.x+l.z*.8,l.y+l.z*.3);a*=.84+.20*fb(q*13.)+.08*ns(q*60.);a*=1.+.14*wv*nn;H=ns(q*vec2(17.,30.)+fb(q*8.)*1.6)*.0016*near;sp=.02;gl=6.;a+=a*.35*pow(1.-max(dot(n,v),0.),3.);}
else if(M>16.5){float p=ns(l.xy*640.+l.z*333.),b=ns(l.xy*34.+l.z*21.);a*=.93+.12*b+.05*p*near;a*=mix(vec3(1.),vec3(1.05,.95,.93),ns(l.xy*11.+l.zz*9.));H=p*.00004*near;sp=.16;gl=14.;e+=a*vec3(.10,.028,.016)*(AU+AG)*pow(1.-max(dot(n,v),0.),2.);}
else if(M>15.5){float L0=dot(a,vec3(.33)),w0=ns(l.zy*42.+l.xx*9.);a*=.80+.30*ns(vec2(l.z*70.,l.y*520.))+.10*w0;a=mix(a,a*1.6+.035,smoothstep(.74,.96,w0)*.55);sp=.45+1.5*L0;gl=mix(20.,64.,clamp(L0*3.,0.,1.));mir=.05+.55*L0;}
else if(M>15.1){// mail: rows of small rings, each row half a ring on. .2 a shirt, .3 a sleeve. From further away only their mean grey is left
 vec2 q=vec2((atan(l.x,-l.z)/6.2831853+.5)*(M>15.25?46.:112.),l.y*118.);if(M>15.35)q.x=(l.x+l.z*.6)*126.;float r0=floor(q.y);q.x+=.5*mod(r0,2.);vec2 f=fract(q)-.5;float far=smoothstep(1.1,4.,d)*.86,e0=length(f*vec2(.92,1.05)),g=smoothstep(.15,.06,abs(e0-.37)),z=ns(vec2(atan(l.x,-l.z)*5.,l.y*17.));a*=mix(mix(.14,1.12,g)*(.86+.28*h(floor(q)+3.)),.50,far)*(.84+.32*z)*(1.+.30*far*sin(q.x*1.5708)*sin(q.y*1.5708));H=(g*.0011+f.y*.0007)*(1.-far)+z*.004;sp=mix(.25+.9*g,.55,far);gl=mix(70.,22.,far);mir=.3;}
else if(M>14.5){sp=1.2;gl=90.;mir=.8;}
else if(M>13.5){float g0=smoothstep(.75,.25,l.y)*(.35+.65*ns(l.zy*6.));a*=.93+.10*ns(l.xz*31.);a+=vec3(.010)*step(.93,h(floor(l.zy*900.)+floor(l.x*900.)))*near;a=mix(a,vec3(.16,.13,.10),g0*.55);sp=1.5*(1.-g0*.8);gl=110.;mir=.26*(1.-g0);}
else{float r=ns(u*3.)*.5+ns(u*19.)*.5;a*=.62+.7*r;H=r*.012*near;sp=.03;}
if(Y<-.5){int rw=int(-Y)-1;vec4 h0=texelFetch(GT,ivec2(0,rw),0),h1=texelFetch(GT,ivec2(1,rw),0);
 if(rw>63){// a bloody weapon. h0: from where to where, how much, 1 for a shield
  float z=h0.w>.5?ns(l.xy*46.+h1.x)*.62+ns(l.xy*130.)*.38:ns(vec2(l.y*24.+h1.x,(l.x+l.z)*55.))*.62+ns(vec2(l.y*120.,(l.x-l.z)*130.+h1.x))*.38,k=h0.z*(h0.w>.5?1.:smoothstep(h0.x-.07,h0.x+.05,l.y)*(1.-smoothstep(h0.y,h0.y+.08,l.y))),t=z+k*.50-(h0.w>.5?.80:.74);bl=smoothstep(0.,.07,t);float tk=smoothstep(.0,.34,t),dry=smoothstep(12.,60.,Q.y-h1.w+(1.-tk)*16.);a=mix(a,bloodK(tk,dry),bl*mix(.82,1.,tk));sp=mix(sp,mix(.6,.08,dry),bl);gl=mix(gl,mix(120.,16.,dry),bl);mir=mix(mir,.08*(1.-dry),bl);}
 else if(M<.5){// skin. Where on the wrapped-round picture of this part are we?
  vec3 q=l;if(fract(-Y)>.25)q=vec3(l.x,l.y,l.z*.5-.082);vec2 c=h0.w>.5?vec2(q.x,q.y-h1.x):vec2(q.x,-q.z);float yl=h0.w>.5?-q.z:q.y,cy=clamp(yl,h0.x,h0.y);vec2 uv=vec2(atan(c.x,c.y)/6.2831853+.5,(cy+h0.z*atan(yl-cy,length(c))-h1.y)*h1.z);
  vec4 b=textureLod(BT,vec3(uv,float(rw)),0.),id=texelFetch(BT,ivec3(ivec2(uv*128.)&127,rw),0);vec3 lx=dFdx(l),ly=dFdy(l),r1=cross(dFdy(w),n),r2=cross(n,dFdx(w)),n0=n;float dt=dot(dFdx(w),r1);dt=abs(dt)<1e-12?1e-12:dt;float nv=max(dot(n,v),.2),film=1.;
  int pk=int(id.a*255.+.5);for(int k=0;k<3;k++){int g=k<1?int(id.b*255.+.5):k<2?pk&15:pk>>4;if(g<1)continue;g=g*4-2;vec4 g0=texelFetch(GT,ivec2(g,rw),0),g1=texelFetch(GT,ivec2(g+1,rw),0),g2=texelFetch(GT,ivec2(g+2,rw),0),g3=texelFetch(GT,ivec2(g+3,rw),0);vec3 D=l-g0.xyz;float ag=Q.y-g3.x;
   if(g0.w>1.5&&g0.w<2.5){// a bruise: red at first, then it swells and turns blue-black
    float r=length(D),z=ns(l.xy*55.+l.z*47.+g3.y),x=r/g1.w+(z-.5)*.55,f=1.-smoothstep(.35,1.,x),s=smoothstep(.5,11.,ag);vec3 gr=(dot(lx,D)*r1+dot(ly,D)*r2)/(dt*max(r,1e-4));n=normalize(n+gr*g2.w*(.25+.75*s)*smoothstep(0.,.5,r/g1.w)*(1.-smoothstep(.55,1.1,r/g1.w)));
    a*=mix(vec3(1.),mix(vec3(.98,.50,.44),mix(vec3(.50,.27,.40),vec3(.19,.10,.17),smoothstep(.75,.2,x)),s),f*g3.w);a*=mix(vec3(1.),vec3(1.,.93,.70),s*g3.w*.6*smoothstep(1.3,.9,x)*smoothstep(.6,.9,x));continue;}
   if(g0.w>3.5){// the body laid open. g3.z: chest 2 or hips 3
    vec4 dy=texelFetch(GT,ivec2(62,rw),0);vec3 ex=g1.xyz-g0.xyz;float L=max(length(ex),1e-4),x=dot(D,g2.xyz)+(ns(vec2(dot(D,ex)/L*110.,g3.y))-.5)*.0045+(ns(vec2(dot(D,ex)/L*430.,g3.y+3.))-.5)*.0012,s=dot(D,ex)/(L*L),W=s<0.||s>1.?0.:g1.w*pow(4.*s*(1.-s),.55),ax=W>0.?abs(x):length(vec2(x,(s<0.?-s:s-1.)*L)),ed=W-ax,aa=.0002+d*.0011,sx=x<0.?-1.:1.;
    if(dy.z>.5){// a dressing lies over it
     float r=max(abs(x)-g1.w-.012,abs(s-.5)*L-L*.5-.014);if(r<0.){float z=ns(l.xy*70.+l.z*50.),we=.80+.20*sin((l.x+l.z)*1500.)*sin(l.y*1500.)*(1.-smoothstep(.5,1.5,d));a=mix(vec3(.62,.55,.44)*we*smoothstep(-.0002,-.0025,r-.0012),bloodK(.35,.5),smoothstep(-.004,.010,ed+(z-.5)*.022)*.92);sp=.02;film=0.;}continue;}
    vec3 gx=(dot(lx,g2.xyz)*r1+dot(ly,g2.xyz)*r2)/dt;float f=smoothstep(-aa,aa,ed),lp=exp(-max(-ed,0.)/.0085)*(1.-f);n=normalize(n+gx*sx*lp*.75);a*=mix(vec3(1.),vec3(.95,.42,.37),lp*.9);
    if(f>.001){vec3 px=dFdx(w),py=dFdy(w),nl=normalize(cross(lx,ly))*(dot(cross(px,py),n0)<0.?-1.:1.),dl=normalize(-lx*(dot(v,r1)/dt)-ly*(dot(v,r2)/dt)-nl*max(dot(v,n0),.10)),N1,k0;int pt=int(g3.z+.5);bool ch=pt==2&&l.y>.15;
     // first through the thickness of the wall: does the look end on the side of the opening?
     float cz=max(-dot(dl,nl),.10),kx=dot(dl,g2.xyz)/cz,ks=dot(dl,ex)/(L*L*cz),Th=ch?.017:.0165,sd=kx<0.?-1.:1.,z=(W-x*sd)/max(abs(kx),1e-3),s2=clamp(s+ks*min(z,Th),0.,1.),W2=g1.w*pow(4.*s2*(1.-s2),.55);z=max(0.,(W2-x*sd)/max(abs(kx),1e-3));float oc,t,s0=.40,fb=ns(vec2(s2*L*420.,z*620.+g3.y))*.6+ns(vec2(s2*L*130.,z*150.))*.4;
     // low in the belly the gut presses outwards into the opening
     float tb=9.;vec3 Nb,pb;if(!ch&&(pt==3||g0.y+g1.y<.17)){vec3 nc=vec3(sin(g3.w),0.,-cos(g3.w)),el=ex/L,c0=(g0.xyz+g1.xyz)*.5-nc*.0225,o=l-c0,r=vec3(L*.47,g1.w*1.3,.0215);float C;tb=hitE(vec3(dot(o,el),dot(o,g2.xyz),dot(o,nc)),vec3(dot(dl,el),dot(dl,g2.xyz),dot(dl,nc)),vec3(0),r,C);if(C<0.)tb=0.;pb=l+dl*tb;vec3 u=pb-c0;Nb=normalize(el*dot(u,el)/(r.x*r.x)+g2.xyz*dot(u,g2.xyz)/(r.y*r.y)+nc*dot(u,nc)/(r.z*r.z));}
     if(tb<9.&&tb*cz<min(z,Th)){N1=Nb;k0=gutK(pb,N1);if((int(dy.w+.5)&32)>0)k0=mix(k0*.75,vec3(.16,.012,.011),smoothstep(.50,.66,ns(pb.xy*62.+pb.z*40.)));k0=mix(k0,vec3(.095,.0035,.0040),.8*smoothstep(.60,.72,ns(pb.xy*31.+pb.zy*17.+2.)));oc=.55+.45*exp(-tb*22.);}
     else if(z<Th||s+ks*Th<0.||s+ks*Th>1.){z=min(z,Th);float z1=z+fb*.0014;k0=mix(mix(a,vec3(.42,.13,.10),.6),mix(vec3(.40,.225,.105),vec3(.20,.022,.018),smoothstep(.42,.72,ns(vec2(s2*L*85.,z*210.+g3.y))))*(.62+.6*fb),smoothstep(.0012,.0024,z1));k0=mix(k0,vec3(.150,.0105,.0090)*(.45+1.1*fb),smoothstep(.0048,.0064,z1));oc=mix(1.,.42,z/Th);N1=normalize(nl*.45-g2.xyz*sd);}
     else{float rb=0.,ru=0.,re=0.;if(pt==2)for(int j=0;j<3;j++){float zr=.0060+float(j)*.0040;vec3 b=l+dl*(zr/cz);float xq=abs(x+kx*zr),u=(fract((b.y+abs(b.x)*.35)*25.)-.5)*2.;bool st=abs(b.x)<.016&&b.z<0.&&b.y>.165;if(st&&xq>g1.w*.24||!st&&(abs(u)<.30&&b.y>.125+.07*smoothstep(.11,.0,abs(b.x))*step(b.z,0.))){rb=float(j)+1.;ru=st?b.x/.016:u/.30;re=st?1.-smoothstep(g1.w*.24,g1.w*.24+.0020,xq):0.;break;}}
      if(rb>0.){k0=vec3(.47,.36,.24)*(.75+.35*ns(l.xy*160.))*(rb>2.5?.30:rb>1.5?.48:1.);k0=mix(k0,vec3(.20,.022,.018),max(re*.9,.75*smoothstep(.40,.72,ns(l.xy*80.+l.z*60.))));oc=.78;N1=normalize(nl+(abs(l.x+dl.x*.01/cz)<.016&&l.y>.165&&l.z<0.?vec3(1,0,0):vec3(0,1,0))*ru*.95);s0=.30;}
      else{k0=cave(l+dl*(Th/cz),dl,pt,dy,texelFetch(GT,ivec2(63,rw),0),false,N1,oc,t);oc*=.80;}}
     vec3 s1=cross(ly,nl),q2=cross(nl,lx);float d1=dot(lx,s1);d1=abs(d1)<1e-12?1e-12:d1;vec3 nw=normalize(px*(dot(N1,s1)/d1)+py*(dot(N1,q2)/d1)+n0*dot(N1,nl));if(dot(nw,v)<0.)nw=normalize(nw-v*dot(nw,v)*1.02);a=mix(a,k0*oc,f);n=normalize(mix(n,nw,f));sp=mix(sp,s0*oc,f);gl=mix(gl,80.,f);film=min(film,1.-f);}continue;}
   // an opening: g0 g1 its two ends, g1.w half its width, g2 across it and how deep, g3 when, its number, how deep the bone is, how much blood stands in it
   vec3 ex=g1.xyz-g0.xyz;float L=max(length(ex),1e-4),x=dot(D,g2.xyz),s=dot(D,ex)/(L*L),rg=g0.w>2.5?1.:.16,W,ax;ex/=L;
   if(g0.w>.5&&g0.w<1.5){W=g1.w*(.8+.4*ns(D.xy*300.+D.z*170.+g3.y));ax=length(vec2(x,(s-.5)*L));}else{x+=((ns(vec2(s*L*330.,g3.y))-.5)*.0030+(ns(vec2(s*L*75.,g3.y+4.))-.5)*.0100)*rg;W=s<0.||s>1.?0.:g1.w*pow(4.*s*(1.-s),.55)*(.82+.36*ns(vec2(s*L*90.,g3.y+9.)));ax=W>0.?abs(x):length(vec2(x,(s<0.?-s:s-1.)*L));}
   vec3 gx=(dot(lx,g2.xyz)*r1+dot(ly,g2.xyz)*r2)/dt;float ed=W-ax,aa=.0002+d*.0011,sx=x<0.?-1.:1.,f=smoothstep(-aa,aa,ed),lp=exp(-max(-ed,0.)/(.0022+g1.w*.45))*(1.-f);
   // lips: raised, sore, and pale right at the edge
   n=normalize(n+gx*sx*lp*.55);a*=mix(vec3(1.),vec3(.95,.46,.40),lp*.85);
   if(f>.001){float k=dot(v,gx)/nv,De=max(g2.w*(.25+.75*sqrt(clamp(W/g1.w,0.,1.))),.001),sl=W/De,za=(W-x)/max(sl-k,1e-3),zb=(W+x)/max(sl+k,1e-3);if(sl-k<=1e-3)za=9.;if(sl+k<=1e-3)zb=9.;float z=min(za,zb),sd=za<zb?1.:-1.;if(g0.w>.5&&g0.w<1.5){z=De*clamp(ed/W*1.4,0.,1.);sd=sx;}z=min(z,De);
    float fb=ns(vec2(s*L*420.,z*700.+g3.y))*.6+ns(vec2(s*L*120.,z*160.))*.4,lv=De*(1.-g3.w*smoothstep(0.,5.,ag));vec3 k0=mix(mix(a,vec3(.42,.13,.10),.6),vec3(.46,.24,.105)*(.6+.7*fb),smoothstep(.0007,.0016,z));k0=mix(k0,vec3(.128,.0085,.0080)*(.40+1.2*fb),smoothstep(.0028-.0018*rg,.0048-.0022*rg,z+fb*.0012));float oc=mix(1.,.20,smoothstep(.0,1.,z/max(De,.012)));vec3 nw=normalize(n0*.55-gx*sd);float s0=.45,g9=44.;
    float bz=g3.z+pow((s-.42-.16*fract(g3.y))*L,2.)*42.+.004*fb;if(g3.z>0.&&z>bz){z=bz;k0=mix(vec3(.56,.44,.29),vec3(.22,.022,.015),.25+.75*smoothstep(.35,.65,ns(vec2(s*L*150.,x*260.+g3.y))));oc=.62;nw=normalize(n0-gx*sd*.3);s0=.35;}
    if(z>lv){float dr=smoothstep(25.,90.,ag);k0=mix(vec3(.085,.0032,.0030),vec3(.030,.006,.005),dr);oc=.95;nw=normalize(n0+gx*sx*.35*smoothstep(.5,1.,ax/W));s0=.9*(1.-dr*.9);g9=150.;film=min(film,1.-f);}
    a=mix(a,k0*oc,f);n=normalize(mix(n,nw,f*.9));sp=mix(sp,s0*oc,f);gl=mix(gl,g9,f);film=min(film,1.-f*.85);}}
  // blood on top of it, thin at the edges and thick where it gathered
  if(b.r>.03&&film>.01){float z=ns(l.xy*165.+l.z*121.)*.5+ns(l.zy*52.+l.x*67.)*.5,t=b.r+(z-.5)*.34+(ns(l.xy*420.+l.z*377.)-.5)*.10*near,f=smoothstep(.17,.25,t)*film,tk=smoothstep(.22,.88,t),dry=smoothstep(12.,65.,Q.y-h1.w-b.g*510.+(1.-tk)*18.);a=mix(a,bloodK(tk,dry),f*mix(.86,.98,tk));sp=mix(sp,mix(.55,.05,dry),f);gl=mix(gl,mix(150.,16.,dry),f);mir=max(mir,.05*f*tk*(1.-dry));H=.0007*smoothstep(.17,.75,b.r+(ns(l.xy*90.+l.z*77.)-.5)*.12)*film*near;}}}
#ifndef LOW
if(H>0.){vec3 px=dFdx(w),py=dFdy(w),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);vec3 g=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2);n=normalize(abs(dt)*n-clamp(g,-abs(dt)*.9,abs(dt)*.9));}
#endif
float ao=1.;if(!up&&w.y>-.02&&M>.5&&M<2.6)ao=.62+.38*smoothstep(0.,1.1,w.y);
vec3 q=a*mix(AG,AU,n.y*.5+.5)*ao;float nl=dot(n,SD);if(nl>0.){float s=shade(w,n);q+=a*SC*nl*s;q+=SC*s*sp*pow(max(dot(n,normalize(SD+v)),0.),gl)*1.4;}
for(int i=0;i<NL;i++){vec3 t=L[i].xyz-w;float r=length(t);if(r<L[i].w){t/=r;float k=1.-r/L[i].w;k*=k;
#ifdef LOW
q+=K[i]*k*a*max(dot(n,t),0.)*1.6;
#else
q+=K[i]*k*(a*max(dot(n,t),0.)*1.6+pow(max(dot(n,normalize(t+v)),0.),gl)*sp*1.7);
#endif
}}
float fr=pow(1.-max(dot(n,v),0.),4.);if(M>13.5&&M<15.5&&Q.x<2.){vec3 r=reflect(-v,n);q=mix(q*.42+envr(r)*mix(a,vec3(.9),fr*.55)*.92,q+envr(r)*(.02+.25*fr)*sp,bl);}else if(mir>.01){vec3 r=reflect(-v,n);r.y=abs(r.y);q=mix(q,sky(r)*.85,mir*(.14+.86*fr));}else q+=AU*fr*.10*(.4+a)*(M>21.5?.06:1.);
q+=e*1.4;float f=1.-exp(-d*mix(.0011,.0016,Q.x));q=mix(q,F,f*(M>21.5?.055:.88));o=vec4(tone(q),al);}`;
const DV=`#version 300 es
layout(location=0)in vec3 p;layout(location=4)in mat4 im;uniform mat4 V;void main(){gl_Position=V*im*vec4(p,1.);}`,DF=`#version 300 es
precision mediump float;void main(){}`;
const QV=`#version 300 es
layout(location=0)in vec2 p;uniform mat4 V,P,W;uniform vec2 S;out vec2 u;void main(){u=p+.5;u.y=1.-u.y;gl_Position=P*V*W*vec4(p*S,0,1);}`;
const QF=`#version 300 es
precision mediump float;in vec2 u;uniform sampler2D T;uniform vec4 C;out vec4 o;void main(){o=texture(T,u)*C;if(o.a<.004)discard;}`;
// low graphics, for headsets that struggle: a lighter way of painting, smaller shadows, a smaller picture, less blood in the air.
// Nothing that matters in a fight changes: everybody sees the same people, weapons, bodies and wounds
const Gfx={low:false};
function setGfx(low){Gfx.low=!!low;if(!R.g)return;const k=low?'lo':'hi',src=FS.replace('//ORGANS',organGLSL());R.main=R[k]||(R[k]=R.mk(VS,low?src.replace('\n','\n#define LOW 1\n'):src));shadowMap(low?1024:2048,23);R.sv=null}
function shadowMap(N,X){const g=R.g;if(R.sn===N)return;R.sn=N;R.sx=X;if(R.sm)g.deleteTexture(R.sm);R.sm=g.createTexture();g.bindTexture(g.TEXTURE_2D,R.sm);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,N,N);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,k,v);if(!R.sf)R.sf=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,R.sf);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,R.sm,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null)}
const R={groups:new Map,quads:[],lights:[],fog:[.035,.032,.06],flash:null};
function initGL(cv){const g=R.g=cv.getContext('webgl2',{antialias:true,alpha:false,xrCompatible:true,powerPreference:'high-performance'});if(!g)return false;R.cv=cv;
  const mk=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(p,i).name;u[a.replace('[0]','')]=g.getUniformLocation(p,a)}return{p,u}};
  R.mk=mk;R.dep=mk(DV,DF);setGfx(Gfx.low);R.q=mk(QV,QF);R.qv=g.createVertexArray();g.bindVertexArray(R.qv);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);return true}
// What is drawn this frame, all meshes together in one buffer that goes to the graphics chip in one piece (one large sending is much
// cheaper than a hundred small ones). Every mesh owns a stretch of it: off where it starts, cap for how many, both counted in instances of 20 numbers
const INST={a:new Float32Array(20*2048),top:0,free:new Map,ib:null};
function stretch(cap){const f=INST.free.get(cap);if(f&&f.length)return f.pop();const o=INST.top;INST.top+=cap;if(INST.top*20>INST.a.length){const b=new Float32Array(Math.max(INST.a.length*2,INST.top*20));b.set(INST.a);INST.a=b}return o}
function giveBack(off,cap){let f=INST.free.get(cap);if(!f)INST.free.set(cap,f=[]);f.push(off)}
function pointAt(G){const g=R.g;g.bindVertexArray(G.va);g.bindBuffer(g.ARRAY_BUFFER,INST.ib);for(let i=0;i<5;i++)g.vertexAttribPointer(4+i,4,g.FLOAT,false,80,G.off*80+i*16)}
function group(mesh){let G=R.groups.get(mesh);if(G)return G;const g=R.g,va=g.createVertexArray(),vb=g.createBuffer();if(!INST.ib)INST.ib=g.createBuffer();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,mesh.data,g.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24],[3,1,40]].forEach(([i,n,o])=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,44,o)});G={va,vb,cap:4,off:stretch(4),n:0,mesh};pointAt(G);for(let i=0;i<5;i++){g.enableVertexAttribArray(4+i);g.vertexAttribDivisor(4+i,1)}R.groups.set(mesh,G);return G}
const WHITE=[1,1,1];function draw(mesh,m,k=WHITE,e=0){const G=R.groups.get(mesh)||group(mesh);if(G.n===G.cap){const o=G.off,c=G.cap;G.cap*=2;G.off=stretch(G.cap);INST.a.copyWithin(G.off*20,o*20,(o+c)*20);giveBack(o,c);pointAt(G)}const a=INST.a,o=(G.off+G.n++)*20;a.set(m,o);a[o+16]=k[0];a[o+17]=k[1];a[o+18]=k[2];a[o+19]=e}
const quad=(tex,m,w,h,c=[1,1,1,1],top=false,soft=0)=>R.quads.push({tex,m,w,h,c,top,soft});
const drawG=(g,G)=>{g.bindVertexArray(G.va);g.drawArraysInstanced(g.TRIANGLES,0,G.mesh.n,G.n)};
function beginFrame(){for(const G of R.groups.values())G.n=0;R.quads.length=0;}
function upload(){const g=R.g;g.bindBuffer(g.ARRAY_BUFFER,INST.ib);g.bufferData(g.ARRAY_BUFFER,INST.a.subarray(0,INST.top*20),g.DYNAMIC_DRAW)}
// sun and moon shadows: one depth picture of the block around the player
function shadows(E,env){const g=R.g,d=env.sd,X=R.sx,z=d,x=norm(cross([0,1,0.001],z)),y=cross(z,x),tx=2*X/R.sn,cx=Math.round(dot(E,x)/tx)*tx,cy=Math.round(dot(E,y)/tx)*tx,c0=add(add(mul(x,cx),mul(y,cy)),mul(z,dot(E,z)));const V=mI(mB(x,y,z,add(c0,mul(z,90)))),O=new Float32Array([1/X,0,0,0,0,1/X,0,0,0,0,-2/200,0,0,0,-1,1]);R.sv=m2(O,V);
  g.bindFramebuffer(g.FRAMEBUFFER,R.sf);g.viewport(0,0,R.sn,R.sn);g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(2,3);g.useProgram(R.dep.p);g.uniformMatrix4fv(R.dep.u.V,false,R.sv);for(const G of R.groups.values())if(G.n&&!G.mesh.far)drawG(g,G);g.disable(g.POLYGON_OFFSET_FILL)}
function render(V,P,E,LE=E){const g=R.g,ev=R.env;const N0=(Gfx.low?4:8)-(R.flash?1:0),Ls=R.lights.filter(l=>!l.n||ev.night>.02).map(l=>[l,dist(l.p,LE)-l.r*.6]).sort((a,b)=>a[1]-b[1]),/* the last few fade in and out with distance, so none of them jumps */far0=Ls.length>N0?Ls[N0][1]:1e9,s=Ls.slice(0,N0).filter(x=>x[1]<120).map(x=>({p:x[0].p,r:x[0].r,c:mul(x[0].c,(x[0].n?ev.night:1)*clamp((far0-x[1])/1.5,0,1))}));if(R.flash)s.push(R.flash);const A=new Float32Array(32),B=new Float32Array(24);s.forEach((l,i)=>{A.set([...l.p,l.r],i*4);B.set(l.c,i*3)});
  const setEnv=u=>{g.uniformMatrix4fv(u.V,false,V);g.uniformMatrix4fv(u.P,false,P);g.uniform3fv(u.E,E);for(const[k,n]of[['F','fog'],['SD','sd'],['SC','sc'],['AU','au'],['AG','ag'],['ZN','zn'],['HZ','hz'],['DK','dk']])if(u[k])g.uniform3fv(u[k],ev[n]);if(u.Q)g.uniform4f(u.Q,ev.night,ev.t,ev.stars,ev.cl);g.uniformMatrix4fv(u.SV,false,R.sv);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,R.sm);g.uniform1i(u.SM,1);if(u.BT){g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D_ARRAY,INK.tex);g.uniform1i(u.BT,2);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,INK.dat);g.uniform1i(u.GT,3)}g.uniform1i(u.NL,s.length);g.uniform4fv(u.L,A);g.uniform3fv(u.K,B)};
  g.useProgram(R.main.p);setEnv(R.main.u);
  g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.depthMask(true);/* the yard goes after the people in front of it and the sky last, so what is hidden is never painted */for(let k=0;k<3;k++)for(const G of R.groups.values())if(G.n&&!G.mesh.film&&(G.mesh.late||0)===k)drawG(g,G);
  // blood on the ground has soft edges, so it goes on last
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(-1,-2);for(const G of R.groups.values())if(G.n&&G.mesh.film)drawG(g,G);g.disable(g.POLYGON_OFFSET_FILL);
  const q=R.q.u;g.useProgram(R.q.p);g.uniformMatrix4fv(q.V,false,V);g.uniformMatrix4fv(q.P,false,P);g.bindVertexArray(R.qv);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.activeTexture(g.TEXTURE0);const Qs=R.eyeQuads?R.quads.concat(R.eyeQuads(E)):R.quads;for(const pass of[false,true]){if(pass){if(R.helm){R.helm(g,V,P);g.useProgram(R.q.p);g.bindVertexArray(R.qv);g.activeTexture(g.TEXTURE0)}g.disable(g.DEPTH_TEST)}for(const t of Qs)if(t.top===pass){g.depthMask(!t.soft);g.blendFunc(g.SRC_ALPHA,t.soft===1?g.ONE:g.ONE_MINUS_SRC_ALPHA);g.bindTexture(g.TEXTURE_2D,t.tex);g.uniformMatrix4fv(q.W,false,t.m);g.uniform2f(q.S,t.w,t.h);g.uniform4fv(q.C,t.c);g.drawArrays(g.TRIANGLE_STRIP,0,4)}}g.depthMask(true);g.enable(g.DEPTH_TEST);g.disable(g.BLEND)}
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),g=R.g,t=g.createTexture();const o={c,x,t,w,h,up(){g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)}};if(f)f(x,w,h);o.up();return o}
const _tt=new Map;function textTex(s,col='#fff',bg='rgba(20,21,32,.82)'){const k=s+col+bg;if(_tt.has(k))return _tt.get(k);const m=document.createElement('canvas').getContext('2d'),F='600 44px Rubik,system-ui,sans-serif';m.font=F;const w=Math.ceil(m.measureText(s).width)+44;const t=canvasTex(w,68,(x)=>{x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(0,0,w,68,12):x.rect(0,0,w,68);x.fill();x.font=F;x.fillStyle=col;x.textBaseline='middle';x.fillText(s,22,37)});_tt.set(k,t);return t}
const c=(h)=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255].map(v=>v**2.2);
// time of day, the same for everyone: 20 minutes of day, then 10 of night
const sst=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
function skyOld(){const t=R.tod!==undefined?R.tod:(Date.now()/1000)%1800,day=t<1200,f=day?t/1200:(t-1200)/600,el=Math.sin(Math.PI*f),h=(day?6+14*f:20+10*f)%24,D=day?sst(0,.28,el):0,G=Math.exp(-((el/(day?.24:.13))**2)),a=Math.PI*(.04+.92*f),sd=norm([Math.cos(a),Math.max(.10,Math.sin(a)*(day?.95:.85)),day?.42:-.38]),v=(p,q)=>mix3(p,q,D);
  const sc=day?mul(mix3([1,.46,.20],[1,.93,.82],sst(.08,.55,el)),1.72*sst(0,.10,el)):mul([.42,.52,.85],.62*sst(0,.16,el)),dk=mul([.85,.33,.12],G*.75);
  return{h,day,night:1-sst(.18,.5,D),t:(t+performance.now()/1000%1)%3600,stars:1-sst(0,.35,D),cl:lerp(.55,1,D),sd,sc,dk,au:add(v([.155,.18,.30],[.34,.42,.56]),mul([.22,.11,.08],G)),ag:add(v([.085,.08,.11],[.20,.185,.17]),mul([.10,.05,.03],G)),zn:v([.010,.014,.045],[.085,.23,.60]),hz:add(v([.045,.05,.095],[.50,.66,.86]),mul([.30,.13,.08],G)),fog:add(v([.045,.05,.09],[.52,.65,.80]),mul([.26,.13,.09],G))}}
