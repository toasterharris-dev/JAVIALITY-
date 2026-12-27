'use strict';
// Javiality people: real human bodies that bend. Shapes, skin, hair and clothes come from MakeHuman's CC0 assets (see CREDITS.md).
// A body is posed by 46 bones worked out from the same rigid parts that hits and ragdolls use, so what you see is what you shoot.
const NBON=46,HVS=(dep)=>`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec3 p;layout(location=1)in vec4 n;layout(location=2)in vec4 tg;layout(location=3)in vec2 uv;layout(location=4)in uvec4 bi;layout(location=5)in vec4 bw;
uniform mat4 V;uniform vec4 B[${NBON*3}];
${dep?'void main(){':`uniform mat4 P;uniform float HU[16];out vec3 w,N,l;out vec4 TG;out vec2 q;out vec2 tb;
int part(uint b){int i=int(b);if(i<4)return i==0?3:i==1?2:i==2?1:0;int s=(i-4)/21,k=(i-4)%21;return k<18?(k==0?4:k<3?5:6)+s*3:10+(k-18)+s*3;}
void main(){`}vec4 a=vec4(0.),b=a,c=a;for(int i=0;i<4;i++){int k=int(bi[i])*3;a+=B[k]*bw[i];b+=B[k+1]*bw[i];c+=B[k+2]*bw[i];}
vec4 h=vec4(p,1.);vec4 k=vec4(dot(a,h),dot(b,h),dot(c,h),1.);${dep?'gl_Position=V*k;}':`w=k.xyz;l=p;mat3 m=transpose(mat3(a.xyz,b.xyz,c.xyz));N=m*n.xyz;TG=vec4(m*tg.xyz,tg.w);q=uv;
float r=0.;for(int i=0;i<4;i++)r+=HU[part(bi[i])]*bw[i];tb=vec2(n.w*127.,r);gl_Position=P*V*k;}`}`;
// MO: 0 skin 1 cloth 2 hair 3 eye 4 plain knit
const HFS=()=>FS.split('void main(){')[0].replace('in vec4 C;flat in float M;','in vec4 TG;in vec2 q,tb;uniform sampler2D TB,TN;uniform int MO;uniform vec4 T0,T1;')+`
float gx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
vec3 sp3(vec3 n,vec3 v,vec3 t,float r,float f0){vec3 y=normalize(t+v);float nl=max(dot(n,t),0.),nv=max(dot(n,v),.06),k=(r+1.)*(r+1.)*.125;float f=f0+(1.-f0)*pow(1.-max(dot(y,v),0.),5.);return vec3(min(gx(max(dot(n,y),0.),r)*f/((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.),6.)*nl);}
vec3 dif(vec3 n,vec3 t,vec3 a){float d=dot(n,t);if(MO==0){vec3 z=clamp((vec3(d)+vec3(.22,.11,.08))/(1.+vec3(.22,.11,.08)),0.,1.);return a*z;}if(MO==2)return a*clamp((d+.4)/1.4,0.,1.);return a*max(d,0.);}
void main(){vec3 v=E-w;float d=length(v);v/=d;vec4 tx=texture(TB,q);float al=1.;if(MO==2){al=clamp((tx.a-.36)/max(fwidth(tx.a),.02)+.5,0.,1.);if(al<.04)discard;}vec3 n=normalize(N);bool bk=!gl_FrontFacing;if(bk)n=-n;
float near=1.-smoothstep(1.5,7.,d),r=.8,f0=.04,H=0.;vec3 a=pow(tx.rgb,vec3(2.2));float lu=dot(a,vec3(.3,.59,.11));
if(MO==5&&tb.x<.5){vec2 e=vec2(abs(l.x),l.y)-vec2(.367,1.209);if(abs(l.x)>.34&&dot(e,vec2(.726,-.688))>.088)discard;}
if(MO==1||MO==5){vec3 t=normalize(TG.xyz-n*dot(n,TG.xyz)),b=cross(n,t)*TG.w,x=texture(TN,q).xyz*2.-1.;n=normalize(t*x.x*1.25+b*x.y*1.25+n*x.z);bool inn=tb.x>2.5;vec4 T=tb.x>.5?T1:T0;float fold=clamp(lu/T.a,0.,3.2);
if(inn)a=vec3(.70,.69,.67)*(.90+.12*fb(l.xy*14.));
else if(MO==5&&tb.x<.5){vec2 c=vec2(abs(l.x)>.21?dot(vec2(abs(l.x)-.203,l.y-1.4),vec2(.651,-.759)):l.y,abs(n.x)>.75&&abs(l.x)<.21?l.z:l.x+l.z*.35)/.118;vec2 f=fract(c);
vec2 band=smoothstep(.0,.02,f)*smoothstep(.40,.38,f),cr=smoothstep(.56,.58,f)*smoothstep(.80,.78,f),ln=smoothstep(.470,.478,f)*smoothstep(.500,.492,f)+smoothstep(.885,.893,f)*smoothstep(.915,.907,f);
vec3 red=T0.rgb,dk=vec3(.018,.020,.028),cm=vec3(.50,.42,.29);vec3 k=mix(red*.75,dk,band.x*.62);k=mix(k,dk,band.y*.62);k=mix(k,cm,cr.x*.52);k=mix(k,cm,cr.y*.52);k=mix(k,vec3(.60,.52,.38),max(ln.x,ln.y)*.6);
vec2 tw=l.xy*1100.;k*=.90+.16*step(.5,fract((tw.x+tw.y)*.25))*near;vec2 e=vec2(abs(l.x),l.y)-vec2(.367,1.209);float cf=abs(l.x)>.34?smoothstep(.040,.044,dot(e,vec2(.726,-.688))):0.;a=k*mix(clamp(fold,.45,1.5),1.12,cf*.5)*(1.-.45*cf*smoothstep(.052,.044,dot(e,vec2(.726,-.688))));}
else a=mix(a,T.rgb*fold,step(0.,T.r));vec3 g=l*1500.;H=(sin(g.x+g.z)*sin(g.y))*.00006*near;a*=.95+.10*ns(l.xy*70.+l.z*50.);r=.86;f0=.03;}
else if(MO==0){a=mix(vec3(lu),a,mix(.66,.88,smoothstep(.03,.25,lu)))*T0.rgb;float p=ns(l.xy*900.+l.z*500.),c=ns(l.xy*300.-l.z*210.);a*=.97+.05*p*near+.03*c;H=(p*.6+c)*.00016*near;r=.50+.10*c;f0=.035;}
else if(MO==2){a=mix(a,T0.rgb*clamp(lu/T0.a,.15,3.),step(0.,T0.r));r=.46;f0=.045;if(bk)a*=.6;}
else if(MO==3){a*=T0.rgb;r=.07;f0=.05;}
else{float k=sin(l.x*900.)*sin(l.z*900.)*.5+.5;a=T0.rgb*(.72+.30*ns(vec2(atan(l.x,-l.z-.02)*46.,l.y*60.))+.12*ns(l.xy*400.));H=ns(vec2(atan(l.x,-l.z-.02)*46.,l.y*330.))*.0007*near;r=.92;f0=.02;if(bk)a*=.35;}
if(tb.y>.01){float s=smoothstep(.62-tb.y*.75,.80-tb.y*.55,fb(l.xy*21.+l.z*17.));a=mix(a,vec3(.16,.006,.006),s*.92);r=mix(r,.28,s);}
if(H!=0.){vec3 px=dFdx(w),py=dFdy(w),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);vec3 g=sign(dt)*(dFdx(H)*r1+dFdy(H)*r2);n=normalize(abs(dt)*n-clamp(g,-abs(dt)*.7,abs(dt)*.7));}
vec3 s=vec3(0.);float sh=shade(w,n);s+=SC*sh*(dif(n,SD,a)+sp3(n,v,SD,r,f0));
for(int i=0;i<NL;i++){vec3 y=L[i].xyz-w;float z=length(y);if(z<L[i].w){y/=z;float k=1.-z/L[i].w;s+=K[i]*k*k*1.7*(dif(n,y,a)+sp3(n,v,y,r,f0));}}
vec3 am=mix(AG,AU,n.y*.5+.5);s+=am*a;float nv=max(dot(n,v),0.),fr=f0+(1.-f0)*pow(1.-nv,5.);vec3 rf=reflect(-v,n);vec3 ev=mix(sky(vec3(rf.x,abs(rf.y),rf.z)),am,smoothstep(.1,.7,r));s+=ev*fr*(1.-r*.7)*(MO==3?.8:MO==2?.12:MO==0?.40:.45);
float f=1.-exp(-d*mix(.0045,.0085,Q.x));s=mix(s,F,f*.88);o=vec4(tone(s),al);}`;
function initFolk(mk){R.hum=mk(HVS(0),HFS());R.humD=mk(HVS(1),DF);R.folk=[]}
const HM={ok:0,m:{},t:{}};
async function loadHumans(){const g=R.g,r=await fetch('people.bin');if(!r.ok)throw Error('people.bin '+r.status);const buf=await r.arrayBuffer(),hl=new DataView(buf).getUint32(0,true),M=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),o=4+hl;
  const bf=(t,a)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,a,g.STATIC_DRAW);return b},A=g.ARRAY_BUFFER;
  for(const[k,m]of Object.entries(M.m)){g.bindVertexArray(null);const uv=bf(A,new Float32Array(buf,o+m.uv,m.n*2)),bi=bf(A,new Uint8Array(buf,o+m.bi,m.n*4)),bw=bf(A,new Uint8Array(buf,o+m.bw,m.n*4));let ix=null;
    const va=m.p.map((_,i)=>{const p=bf(A,new Float32Array(buf,o+m.p[i],m.n*3)),n=bf(A,new Int8Array(buf,o+m.nr[i],m.n*4)),t=bf(A,new Int8Array(buf,o+m.tg[i],m.n*4)),v=g.createVertexArray();g.bindVertexArray(v);const at=(i,b,c,ty,nm)=>{g.bindBuffer(A,b);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,c,ty,nm,0,0)};at(0,p,3,g.FLOAT,false);at(1,n,4,g.BYTE,true);at(2,t,4,g.BYTE,true);at(3,uv,2,g.FLOAT,false);g.bindBuffer(A,bi);g.enableVertexAttribArray(4);g.vertexAttribIPointer(4,4,g.UNSIGNED_BYTE,0,0);at(5,bw,4,g.UNSIGNED_BYTE,true);if(!ix)ix=bf(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(buf,o+m.ix,m.t));else g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ix);g.bindVertexArray(null);return v});HM.m[k]={va,n:m.t,av:m.av}}
  const an=g.getExtension('EXT_texture_filter_anisotropic'),tex=async n=>{const q=await fetch('people/'+n);if(!q.ok)throw Error(n+' '+q.status);const bm=await createImageBitmap(await q.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bm);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);bm.close();HM.t[n.split('.')[0]]=t};
  const L=['eye.png','lash.png','Full_beard.png','Moustache.png','eyebrow001.png','eyebrow006.png','eyebrow010.png','short01.png','short02.png','short03.png','short04.png','afro01.png'];for(let i=0;i<4;i++)L.push(`skin${i}.jpg`);for(let i=0;i<7;i++)L.push(`suit${i}.jpg`,`suit${i}n.jpg`);await Promise.all(L.map(tex));rigHuman(M.J);HM.ok=1}
// ---------- rest pose ----------
const rotOf=m=>mB(ax(m,0),ax(m,1),ax(m,2),[0,0,0]),unit=m=>mB(norm(ax(m,0)),norm(ax(m,1)),norm(ax(m,2)),mP(m));
const swing=(a,b)=>{const d=clamp(dot(a,b),-1,1);if(d>.99999)return mT(0,0,0);let k=cross(a,b);if(len(k)<1e-4)k=cross(a,[1,0,0]);k=norm(k);const s=Math.sqrt(1-d*d),t=1-d,[x,y,z]=k;return new Float32Array([t*x*x+d,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+d,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+d,0,0,0,0,1])};
const frameZ=(dir,y)=>{const z=mul(dir,-1);y=norm(sub(y,mul(z,dot(y,z))));return mB(cross(y,z),y,z,[0,0,0])},neg=p=>mT(-p[0],-p[1],-p[2]),about=(p,R3,p0)=>mm(mT(...p),R3,neg(p0));
function rigHuman(J){const S={};for(const[k,j]of Object.entries({L:J.L,R:J.R})){const dir=(a,b)=>norm(sub(b,a)),h=frameZ(dir(j.wr,j.f[1][0]),sub(j.f[0][0],j.f[3][0])),hi=mI(h),ty=ax(m2(h,mX(.78)),1);
    S[k]={...j,ua:dir(j.sh,j.el),ul:dist(j.sh,j.el),fa:dir(j.el,j.wr),fl:dist(j.el,j.wr),ta:dir(j.hip,j.kn),tl:dist(j.hip,j.kn),sa:dir(j.kn,j.an),sl:dist(j.kn,j.an),hi,
      fi:j.f.map(f=>[0,1,2].map(i=>mI(frameZ(dir(f[i],f[i+1]),ax(h,1))))),ti:[0,1].map(i=>mI(frameZ(dir(j.th[i],j.th[i+1]),ty))),fo:mI(frameZ(norm([j.toe[0]-j.an[0],0,j.toe[2]-j.an[2]]),[0,1,0]))}}
  HM.S=S;HM.ch=neg([0,J.R.sh[1]-.335,J.R.sh[2]]);HM.pe=neg([0,J.R.hip[1]+.04,J.R.hip[2]]);HM.hd=neg([0,J.eye[1]-.128,J.eye[2]+.075]);HM.nk=J.neck}
// stretches along one direction, so a reaching arm stays as thick as it was
const along=(d,k)=>{const q=k-1,[x,y,z]=d;return new Float32Array([1+q*x*x,q*x*y,q*x*z,0,q*x*y,1+q*y*y,q*y*z,0,q*x*z,q*y*z,1+q*z*z,0,0,0,0,1])};
function poseHuman(b){const out=new Float32Array(NBON*12),P={};for(const x of b)(P[x.i]=P[x.i]||[]).push(x.m);const set=(i,m)=>{const o=i*12;for(let r=0;r<3;r++)for(let k=0;k<4;k++)out[o+r*4+k]=m[k*4+r]};
  const pe=m2(P[3][0],HM.pe),ch=m2(P[2][0],HM.ch),hd=m2(P[0][0],HM.hd),n0=HM.nk,nm=mMix(rotOf(ch),rotOf(hd),.5);set(0,pe);set(1,ch);set(3,hd);set(2,about(mul(add(pt(ch,n0),pt(hd,n0)),.5),nm,n0));
  for(const sd of[-1,1]){const S=HM.S[sd<0?'L':'R'],o=4+(sd<0?0:21),B=sd<0?4:7,A=P[B],F=P[B+1],H=P[B+2];
    if(A&&F&&H){const sh=add(pt(ch,S.sh),sub(mP(A[0]),pt(P[2][0],[sd*.212,.335,0]))),el=mP(F[0]),wr=mP(H[0]),rc=rotOf(ch),d=norm(sub(el,sh)),r1=m2(swing(norm(rv(rc,S.ua)),d),rc),e=norm(sub(wr,el)),r2=m2(swing(norm(rv(r1,S.fa)),e),r1),hr=unit(H[0]);hr[12]=hr[13]=hr[14]=0;const r3=m2(hr,S.hi),tw=mMix(r2,m2(swing(norm(rv(r3,S.fa)),e),r3),.55),sf=along(S.fa,dist(wr,el)/S.fl);
      set(o,about(sh,m2(r1,along(S.ua,dist(el,sh)/S.ul)),S.sh));set(o+1,about(el,m2(r2,sf),S.el));set(o+2,about(el,m2(tw,sf),S.el));const pm=about(wr,r3,S.wr);set(o+3,pm);
      for(let f=0;f<4;f++){let at=pt(pm,S.f[f][0]);for(let j=0;j<3;j++){const g=H[1+f*3+j];let D;if(g){const q=unit(g);q[12]=q[13]=q[14]=0;D=about(at,m2(q,S.fi[f][j]),S.f[f][j])}else D=pm;set(o+4+f*3+j,D);if(j<2)at=pt(D,S.f[f][j+1])}}
      let at=pt(pm,S.th[0]);for(let j=0;j<2;j++){const g=H[13+j];let D=pm;if(g){const q=unit(g);q[12]=q[13]=q[14]=0;D=about(at,m2(q,S.ti[j]),S.th[j])}set(o+16+j,D);at=pt(D,S.th[1])}}
    else for(let i=0;i<18;i++)set(o+i,ch);
    const G=sd<0?10:13,T=P[G],K=P[G+1],Z=P[G+2];if(T&&K&&Z){const hp=pt(pe,S.hip),kn=mP(K[0]),an=mP(Z[0]),rp=rotOf(pe),d=norm(sub(kn,hp)),r1=m2(swing(norm(rv(rp,S.ta)),d),rp),e=norm(sub(an,kn)),r2=m2(swing(norm(rv(r1,S.sa)),e),r1),fr=unit(Z[0]);fr[12]=fr[13]=fr[14]=0;set(o+18,about(hp,m2(r1,along(S.ta,dist(kn,hp)/S.tl)),S.hip));set(o+19,about(kn,m2(r2,along(S.sa,dist(an,kn)/S.sl)),S.kn));set(o+20,about(an,m2(fr,S.fo),S.an))}}
  return out}
const rv=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]];
// ---------- looks ----------
const HAIRM=['short01','short02','short03','short04','afro01'],HAIRL={short01:.012,short02:.075,short03:.035,short04:.016,afro01:.006,Full_beard:.018,Moustache:.03,eyebrow001:.02,eyebrow006:.02,eyebrow010:.02,lash:.01};
const SUITOF=[5,1,4,0,4],NOTINT=[-1,-1,-1,1],FLAN=[[.36,.045,.022],[.045,.13,.060],[.040,.085,.22]];
function faceOf(L){if(L.tone)return L;const s=(L.skin[0]*7919+L.hair[1]*5381+L.top[2]*3571+(L.b||0)*.37+(L.h||0)*.61)%1,lu=L.skin[0]*.3+L.skin[1]*.59+L.skin[2]*.11;if(L.face===undefined)L.face=lu<.16?[1,4][s*2|0]:lu<.30?[3,4,0][s*3|0]:[0,2,3,5][s*4|0];L.tex=lu<.16?2:L.face===2||L.face===5?3:s<.5?0:1;const k=L.tex===2?clamp(lu/.075,.75,1.9):clamp(.40+lu*.95,.5,.90);L.tone=L.tex===2?[k,k*.98,k*.95]:[k,k*(.94+.06*k),k*(.90+.10*k)];L.brow=['eyebrow010','eyebrow001','eyebrow010'][s*2.6|0];L.hm=L.tex===2?(s<.5?'afro01':'short01'):HAIRM[(L.h||0)%4];return L}
function drawPerson(b,L,o={}){if(!HM.ok)return drawPersonOld(b,L,o);faceOf(L);const M=HM.m,t=HM.t,P=[],f=L.face,k=L.suit===undefined?SUITOF[L.t]:L.suit,hurt=o.hurt||(()=>0),HU=new Float32Array(16);for(let i=0;i<16;i++)HU[i]=hurt(i)||0;
  const add1=(m,mo,tex,T0,T1,v=0,nt=null)=>P.push({m:M[m],v:M[m].va.length>1?v:0,mo,tex,nt,T0:T0||[1,1,1,1],T1:T1||[1,1,1,1]}),hair=(m,c,al)=>add1(m,2,t[m],[...mix3(c||L.hair,Array(3).fill((c||L.hair)[0]*.3+(c||L.hair)[1]*.59+(c||L.hair)[2]*.11),.25).map(x=>x*((c||L.hair)[0]>.2?.70:1.25)+.004),al||HAIRL[m]],null,f),tone=[...L.tone,1];
  const fl=L.t===4;add1('skin'+(fl?3:k),0,t['skin'+L.tex],tone);add1('suit'+k,fl?5:1,t['suit'+k],[...(k===2?NOTINT.slice(0,3):fl?FLAN[(L.top[1]*997|0)%3]:L.top),M['suit'+k].av[0]],[...L.leg,M['suit'+k].av[1]],0,t[`suit${k}n`]);for(const x of b)if(x.i===12||x.i===15)draw(PPL.foot[L.f],x.m,hurt(x.i)?mix3(L.shoe,[.30,.012,.012],hurt(x.i)):L.shoe);
  if(!o.fp&&!o.nohead){add1('head',0,t['skin'+L.tex],tone,null,f);add1('eyes',3,t.eye,[.95,.84,.66,1],null,f);const w=L.w,cov=w==='ski'||w==='gas';if(!cov)hair(L.brow);hair('lash',[.01,.008,.006]);
    if(w==='beanie')add1('beanie',4,t.eye,[...L.acc,1],null,f);else if(w==='cap'){hair('short04');add1('capd',4,t.eye,[...L.acc,1],null,f);add1('brim',4,t.eye,[...L.acc,1])}else if(cov)add1('ski',4,t.eye,[...L.acc,1],null,f);else if(w!=='hood')hair(L.hm);
    if(w==='hood'||w==='gas')add1('hood',4,t.eye,[...(L.coat||L.top),1],null,f);if(w==='bandana'||w==='hood')add1('bandana',4,t.eye,[...L.acc,1],null,f);if(L.b&&!['ski','gas','hood','bandana'].includes(w))hair(L.b===1?'Full_beard':'Moustache');if(w==='gas')draw(PPL.gas,b.hd)}
  R.folk.push({B:poseHuman(b),HU,P});if(L.vest)draw(MS.vest,vestAt(b.ch,L),L.vest)}
// armour sits outside whatever is worn under it
const vestAt=(ch,L)=>HM.ok&&SUITOF[L.t]===4?mm(ch,mT(0,0,-.004),mS(1.14,1.02,1.20)):ch;
function renderFolk(setEnv){if(!HM.ok||!R.folk.length)return;const g=R.g,u=R.hum.u;g.useProgram(R.hum.p);setEnv(u);g.uniform1i(u.TB,2);g.uniform1i(u.TN,3);for(const q of R.folk){g.uniform4fv(u.B,q.B);g.uniform1fv(u.HU,q.HU);for(const x of q.P){g.uniform1i(u.MO,x.mo);x.mo===2?g.enable(g.SAMPLE_ALPHA_TO_COVERAGE):g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);g.uniform4fv(u.T0,x.T0);g.uniform4fv(u.T1,x.T1);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,x.tex);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,x.nt||x.tex);g.bindVertexArray(x.m.va[x.v]);g.drawElements(g.TRIANGLES,x.m.n,g.UNSIGNED_SHORT,0)}}g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);g.bindVertexArray(null)}
function shadowFolk(){if(!HM.ok||!R.folk.length)return;const g=R.g,u=R.humD.u;g.useProgram(R.humD.p);g.uniformMatrix4fv(u.V,false,R.sv);for(const q of R.folk){g.uniform4fv(u.B,q.B);for(const x of q.P)if(x.mo!==3&&x.m.n>800){g.bindVertexArray(x.m.va[x.v]);g.drawElements(g.TRIANGLES,x.m.n,g.UNSIGNED_SHORT,0)}}g.bindVertexArray(null)}
