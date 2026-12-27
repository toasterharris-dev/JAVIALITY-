'use strict';
// Javiality: loads .glb models and draws them with real surface maps (colour, roughness, metal, normals).
const PVS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 tg;layout(location=3)in vec2 uv;layout(location=4)in mat4 im;layout(location=8)in vec4 ic;
uniform mat4 V,P;out vec3 w,N,l;out vec4 C,TG;out vec2 q;void main(){vec4 k=im*vec4(p,1.);w=k.xyz;l=p;N=mat3(im)*n;TG=vec4(mat3(im)*tg.xyz,tg.w);C=ic;q=uv;gl_Position=P*V*k;}`;
// shares the sky, shadow and tone code of the main shader, so both kinds of model sit in the same light
const PFS=()=>FS.split('void main(){')[0].replace('flat in float M;','in vec4 TG;in vec2 q;uniform sampler2D TB,TR,TN;')+`
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
vec3 lit(vec3 n,vec3 v,vec3 t,vec3 a,vec3 f0,float r,float m){float nl=max(dot(n,t),0.);if(nl<=0.)return vec3(0.);vec3 h2=normalize(t+v);float nv=max(dot(n,v),.05),nh=max(dot(n,h2),0.),k=(r+1.)*(r+1.)*.125;vec3 f=f0+(1.-f0)*pow(1.-max(dot(h2,v),0.),5.);float g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);return(a*(1.-m)*(1.-f)+f*min(ggx(nh,r)*g,12.)*.9)*nl;}
void main(){vec3 v=E-w;float d=length(v);v/=d;vec3 n=normalize(N),t=normalize(TG.xyz-n*dot(n,TG.xyz)),b=cross(n,t)*TG.w,x=texture(TN,q).xyz*2.-1.;n=normalize(t*x.x+b*x.y+n*x.z);if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);
vec3 a=pow(texture(TB,q).rgb,vec3(2.2))*C.rgb,o3=texture(TR,q).rgb;float ao=o3.r,r=clamp(o3.g,.08,1.),m=o3.b;vec3 f0=mix(vec3(.04),a,m);
vec3 s=vec3(0.);float nl=dot(n,SD);if(nl>0.)s+=SC*shade(w,n)*lit(n,v,SD,a,f0,r,m);
for(int i=0;i<NL;i++){vec3 y=L[i].xyz-w;float z=length(y);if(z<L[i].w){y/=z;float k=1.-z/L[i].w;s+=K[i]*k*k*1.7*lit(n,v,y,a,f0,r,m);}}
vec3 am=mix(AG,AU,n.y*.5+.5);s+=am*a*(1.-m)*ao;
vec3 rf=reflect(-v,n);vec3 ev=mix(sky(vec3(rf.x,abs(rf.y),rf.z)),am,smoothstep(.15,.85,r));if(rf.y<0.)ev=mix(ev,AG,min(1.,-rf.y*2.));
float nv=max(dot(n,v),0.);vec3 fr=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-nv,5.);s+=ev*fr*ao*(1.-r*.35);s+=a*C.a*1.4;
float f=1.-exp(-d*mix(.0045,.0085,Q.x));s=mix(s,F,f*.88);o=vec4(tone(s),1);}`;
function initPBR(mk){R.pbr=mk(PVS,PFS());R.kit=mk(KVS,KFS());initFolk(mk)}
// one instanced draw, whichever way the mesh is stored
function drawG(g,G){g.bindVertexArray(G.va);G.mesh.ix?g.drawElementsInstanced(g.TRIANGLES,G.mesh.n,G.mesh.ixT,0,G.n):g.drawArraysInstanced(g.TRIANGLES,0,G.mesh.n,G.n)}
function groupT(mesh){if(mesh.tx==='k')return groupK(mesh);const g=R.g,va=g.createVertexArray(),ib=g.createBuffer();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,mesh.data,g.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24],[3,2,40]].forEach(([i,n,o])=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,48,o)});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,mesh.ix,g.STATIC_DRAW);mesh.ixT=mesh.ix.BYTES_PER_ELEMENT===4?g.UNSIGNED_INT:g.UNSIGNED_SHORT;
  g.bindBuffer(g.ARRAY_BUFFER,ib);for(let i=0;i<5;i++){g.enableVertexAttribArray(4+i);g.vertexAttribPointer(4+i,4,g.FLOAT,false,80,i*16);g.vertexAttribDivisor(4+i,1)}const G={va,ib,a:new Float32Array(80),n:0,mesh};R.groups.set(mesh,G);return G}
function renderT(V,P,E,setEnv){const g=R.g;let on=false;for(const G of R.groups.values())if(G.n&&G.mesh.tx&&G.mesh.tx!=='k'){if(!on){on=true;g.useProgram(R.pbr.p);setEnv(R.pbr.u);g.uniform1i(R.pbr.u.TB,2);g.uniform1i(R.pbr.u.TR,3);g.uniform1i(R.pbr.u.TN,4)}G.mesh.tx.forEach((t,i)=>{g.activeTexture(g.TEXTURE2+i);g.bindTexture(g.TEXTURE_2D,t)});drawG(g,G)}renderK(setEnv);renderFolk(setEnv)}
// reads a .glb into {name:{mesh,at}}; at is the part's pivot
async function loadGLB(url,sizes=[2048,1024,1024]){const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);const buf=await r.arrayBuffer(),dv=new DataView(buf);if(dv.getUint32(0,true)!==0x46546C67)throw Error('not a glb');const jl=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),B0=28+jl;
  const T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
  const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],K=T[a.componentType],n=N[a.type],w=n*K.BYTES_PER_ELEMENT,st=v.byteStride||w,o=B0+(v.byteOffset||0)+(a.byteOffset||0),out=new K(a.count*n),src=new Uint8Array(buf),dst=new Uint8Array(out.buffer);for(let k=0;k<a.count;k++)dst.set(src.subarray(o+k*st,o+k*st+w),k*w);return out};
  const g=R.g,an=g.getExtension('EXT_texture_filter_anisotropic'),tex=async(i,size)=>{const im=j.images[j.textures[i].source],v=j.bufferViews[im.bufferView],b=new Blob([new Uint8Array(buf,B0+(v.byteOffset||0),v.byteLength)],{type:im.mimeType}),bm=await createImageBitmap(b,{resizeWidth:size,resizeHeight:size,resizeQuality:'high',colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bm);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);bm.close&&bm.close();return t};
  const M=j.materials[0],pb=M.pbrMetallicRoughness,tx=[await tex(pb.baseColorTexture.index,sizes[0]),await tex(pb.metallicRoughnessTexture.index,sizes[1]),await tex(M.normalTexture.index,sizes[2])],out={},walk=(i,p)=>{const n=j.nodes[i],at=add(p,n.translation||[0,0,0]);out[n.name]={at};
    if(n.mesh!==undefined){const q=j.meshes[n.mesh].primitives[0],A=q.attributes,ps=acc(A.POSITION),no=acc(A.NORMAL),ta=acc(A.TANGENT),uv=acc(A.TEXCOORD_0),c=ps.length/3,d=new Float32Array(c*12);let rad=0;for(let k=0;k<c;k++){d.set(ps.subarray(k*3,k*3+3),k*12);d.set(no.subarray(k*3,k*3+3),k*12+3);d.set(ta.subarray(k*4,k*4+4),k*12+6);d.set(uv.subarray(k*2,k*2+2),k*12+10);rad=Math.max(rad,Math.hypot(ps[k*3],ps[k*3+1],ps[k*3+2]))}const ix=acc(q.indices);out[n.name].mesh={data:d,ix,n:ix.length,rad,tx}}
    for(const k of n.children||[])walk(k,at)};for(const i of j.scenes[j.scene||0].nodes)walk(i,[0,0,0]);return out}
// moves a part's points so it can be drawn straight at the gun's own matrix
const bake=(q,o)=>{const d=q.mesh.data;let r=0;for(let i=0;i<d.length;i+=12){for(let k=0;k<3;k++)d[i+k]+=q.at[k]+o[k];r=Math.max(r,Math.hypot(d[i],d[i+1],d[i+2]))}q.mesh.rad=r;return q.mesh};
