'use strict';
// Sounds are modelled from what makes them: struck metal rings at uneven pitches, bone snaps in short dry cracks,
// flesh is dull and wet, cloth and sand are many tiny noises. No recordings and no beeps.
const Synth=(()=>{const N=()=>Math.random()*2-1,U=(a,b)=>a+Math.random()*(b-a);
  const mk=(sr,L,f,g=.92)=>{const o=new Float32Array(sr*L|0);f(o,sr);let m=0,dc=0;for(let i=0;i<o.length;i++){dc+=(o[i]-dc)*.0016;o[i]-=dc}for(const v of o)m=Math.max(m,Math.abs(v));const e=Math.min(o.length,sr*.04|0);for(let i=0;i<o.length;i++){o[i]*=g/(m||1);if(i>o.length-e)o[i]*=(o.length-i)/e}return o};
  // band-shaped noise with its own attack and decay
  const nz=(o,sr,t0,a,d,g,lo,hi,sweep=1)=>{const s=t0*sr|0,n=Math.min(o.length-s,(a+d*6)*sr|0);let x=0,y=0,z=0;for(let i=0;i<n;i++){const t=i/sr,k=t<a?t/a:Math.exp(-(t-a)/d),w=sweep**(t/(a+d*2)),A=1-Math.exp(-6.283*Math.min(hi*w,sr*.45)/sr),B=1-Math.exp(-6.283*lo*w/sr);x+=(N()-x)*A;y+=(x-y)*A;z+=(y-z)*B;o[s+i]+=(y-z)*k*g*2.2}};
  // ringing modes: [pitch, decay, level]
  const ring=(o,sr,t0,M,soft=.0006)=>{const s=t0*sr|0;for(const[f,d,g]of M){if(f>sr*.46)continue;const w=6.283*f/sr,p=U(0,6);const n=Math.min(o.length-s,d*7*sr|0);for(let i=0;i<n;i++){const t=i/sr;o[s+i]+=Math.sin(i*w+p)*Math.exp(-t/d)*g*Math.min(1,t/soft)}}};
  // a bar or blade: stretched overtones, each split into a slightly beating pair
  const bar=(f0,n,d,g,str=.62)=>{const r=[1,2.76,5.40,8.93,13.34,18.64,24.8],M=[];for(let i=0;i<n;i++){const f=f0*(r[i]||1+i*i*1.1)*U(.985,1.015),a=g*Math.pow(str,i)*U(.6,1.1),t=d/(1+i*.75);M.push([f,t,a],[f*U(1.002,1.007),t*.85,a*.7])}return M};
  const grains=(o,sr,t0,L,n,g,lo,hi,d0,d1,sh=1)=>{for(let i=0;i<n;i++){const u=Math.random()**sh;nz(o,sr,t0+u*L,.0006,U(d0,d1),g*U(.25,1)*(1-u*.6),lo*U(.7,1.3),hi*U(.6,1.3))}};
  const thump=(o,sr,t0,f,d,g)=>{const s=t0*sr|0,n=Math.min(o.length-s,d*7*sr|0);let p=0;for(let i=0;i<n;i++){const t=i/sr;p+=6.283*f*(1+.9*Math.exp(-t/.012))/sr;o[s+i]+=Math.sin(p)*Math.exp(-t/d)*g*Math.min(1,t/.0015)}};
  const sat=(o,k)=>{for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*k)};
  return{
  clang:sr=>mk(sr,1.1,(o)=>{const f=U(360,620);ring(o,sr,0,bar(f,6,U(.10,.17),.8,.72));ring(o,sr,0,bar(f*U(1.31,1.52),5,U(.08,.13),.5,.7));nz(o,sr,0,.0003,.0022,2.4,2500,15000);nz(o,sr,.001,.001,.012,.9,900,5200);thump(o,sr,0,U(150,210),.018,.6)}),
  parry:sr=>mk(sr,1.9,(o)=>{const f=U(520,760);ring(o,sr,0,bar(f,7,U(.30,.42),.8,.78));ring(o,sr,.004,bar(f*U(1.42,1.61),6,U(.22,.3),.55,.75));nz(o,sr,0,.0003,.0025,2.8,3000,16000);nz(o,sr,.003,.004,.05,.35,3500,12000,.7);thump(o,sr,0,U(170,230),.02,.6)}),
  metal:sr=>mk(sr,.9,(o)=>{ring(o,sr,0,bar(U(420,760),6,.075,.5,.84));nz(o,sr,0,.0003,.003,1.8,2200,12000);nz(o,sr,.001,.001,.02,.8,300,2400)}),
  stone:sr=>mk(sr,.6,(o)=>{nz(o,sr,0,.0003,.003,2.2,1500,11000);nz(o,sr,.0005,.001,.020,1.6,250,2600);ring(o,sr,0,bar(U(700,1200),4,.05,.35,.6));grains(o,sr,.02,.35,16,.25,900,6000,.001,.004,1.5)}),
  wood:sr=>mk(sr,.45,(o)=>{const f=U(150,230);ring(o,sr,0,[[f,.030,1],[f*2.42,.022,.7],[f*4.1,.013,.45],[f*6.3,.008,.25]]);nz(o,sr,0,.0004,.004,1.5,700,5200);nz(o,sr,.001,.002,.022,.7,120,900)}),
  shieldHit:sr=>mk(sr,.7,(o)=>{const f=U(82,112);ring(o,sr,0,[[f,.060,1.2],[f*1.62,.045,.8],[f*2.35,.032,.55],[f*3.6,.02,.35],[f*5.7,.012,.25]]);nz(o,sr,0,.0005,.006,1.7,500,4200);nz(o,sr,.002,.003,.040,.8,90,700);grains(o,sr,.01,.16,8,.3,1200,5000,.001,.004)}),
  dropM:sr=>mk(sr,.9,(o)=>{const f=U(380,700);for(const[t,g]of[[0,1],[U(.07,.10),.5],[U(.15,.2),.28],[U(.23,.27),.14]]){ring(o,sr,t,bar(f*U(.97,1.03),6,.075,.5*g,.84));nz(o,sr,t,.0004,.004,1.1*g,1500,9000);nz(o,sr,t,.002,.03,.6*g,120,900)}}),
  dropW:sr=>mk(sr,.6,(o)=>{const f=U(170,260);for(const[t,g]of[[0,1],[U(.08,.11),.45],[U(.16,.2),.2]]){ring(o,sr,t,[[f,.025,g],[f*2.6,.015,.6*g]]);nz(o,sr,t,.001,.02,.8*g,120,1600)}}),
  // blows on bodies
  thud:sr=>mk(sr,.4,(o)=>{thump(o,sr,0,U(62,82),.045,1.1);nz(o,sr,0,.0015,.016,2.0,90,U(650,1000));nz(o,sr,.002,.004,.045,.9,60,320);nz(o,sr,0,.0008,.005,.55,900,3200);sat(o,1.25)}),
  punch:sr=>mk(sr,.3,(o)=>{thump(o,sr,0,U(78,100),.03,.9);nz(o,sr,0,.001,.011,2.1,140,1300);nz(o,sr,.001,.002,.026,.8,80,480);sat(o,1.2)}),
  skull:sr=>mk(sr,.5,(o)=>{thump(o,sr,0,U(95,125),.032,1);const f=U(430,560);ring(o,sr,0,[[f,.013,.8],[f*1.9,.009,.6],[f*3.3,.005,.4]]);nz(o,sr,0,.0004,.003,1.7,900,5200);nz(o,sr,.002,.002,.022,1.3,120,900);grains(o,sr,.006,.05,5,.55,1200,5200,.0008,.002);sat(o,1.3)}),
  bone:sr=>mk(sr,.4,(o)=>{let t=0;for(let i=0;i<4+(Math.random()*3|0);i++){nz(o,sr,t,.0002,U(.0008,.0022),U(.8,1.9)*(1-i*.12),U(700,1300),U(4500,8500));ring(o,sr,t,[[U(850,1500),.004,.5],[U(1900,2900),.003,.35]],.0002);t+=U(.004,.026)}nz(o,sr,.002,.002,.03,.5,90,600);grains(o,sr,.03,.09,9,.35,1400,6000,.0006,.0018)}),
  boneIn:sr=>mk(sr,.35,(o)=>{thump(o,sr,0,74,.03,.8);let t=.002;for(let i=0;i<3;i++){nz(o,sr,t,.0006,.004,1.1,300,1900);t+=U(.007,.022)}nz(o,sr,0,.002,.03,.8,70,500)}),
  cut:sr=>mk(sr,.42,(o)=>{nz(o,sr,0,.006,.020,1.1,1600,7200,.6);nz(o,sr,.004,.004,.030,1.6,280,1700,.7);grains(o,sr,.012,.13,16,.55,350,2300,.002,.008,1.3);nz(o,sr,.03,.03,.05,.45,500,2600);thump(o,sr,.002,80,.02,.35)}),
  stab:sr=>mk(sr,.4,(o)=>{nz(o,sr,0,.0008,.006,1.5,500,3800);nz(o,sr,.004,.006,.028,1.7,160,1050);grains(o,sr,.016,.13,13,.6,260,1700,.003,.010,1.4);thump(o,sr,.001,88,.022,.6)}),
  pull:sr=>mk(sr,.55,(o)=>{nz(o,sr,0,.09,.030,1.2,260,1500,1.7);grains(o,sr,.01,.20,26,.5,300,2200,.002,.009,.8);nz(o,sr,.12,.002,.016,1.3,300,2600);grains(o,sr,.14,.22,14,.4,500,3000,.002,.007,1.4)}),
  slide:sr=>mk(sr,.18,(o)=>{nz(o,sr,0,.03,.03,.9,280,1500);grains(o,sr,0,.10,9,.5,350,2000,.002,.007)}),
  squelch:sr=>mk(sr,.25,(o)=>{grains(o,sr,0,.13,15,.8,200,1500,.003,.011,1.2);nz(o,sr,.005,.015,.03,.7,150,900)}),
  sever:sr=>mk(sr,.7,(o)=>{nz(o,sr,0,.003,.014,1.6,1400,8200,.6);nz(o,sr,.003,.003,.030,1.7,220,1500);for(const t of[.006,.013,.021])nz(o,sr,t,.0003,.002,1.5,900,6000);thump(o,sr,.004,72,.035,.8);grains(o,sr,.03,.38,34,.45,350,2600,.002,.010,1.5);sat(o,1.15)}),
  gush:sr=>mk(sr,.9,(o)=>{for(let i=0;i<4;i++)nz(o,sr,i*.17,.04,.055,.9*(1-i*.2),350,2600,.8);grains(o,sr,0,.75,60,.4,500,3400,.001,.006,1.2)}),
  drip:sr=>mk(sr,.09,(o)=>{nz(o,sr,0,.0006,.004,1,700,3600);const f=U(700,1200);let p=0;for(let i=0;i<sr*.03;i++){const t=i/sr;p+=6.283*f*(1+t*9)/sr;o[i+sr*.003|0]+=Math.sin(p)*Math.exp(-t/.006)*.35}}),
  bodyfall:sr=>mk(sr,.7,(o)=>{for(const[t,g]of[[0,.8],[.09,1],[.2,.5]]){thump(o,sr,t,U(52,68),.05,g);nz(o,sr,t,.004,.035,1.5*g,60,620)}grains(o,sr,.02,.35,40,.3,1200,6500,.001,.004,1.2)}),
  // you and what you wear
  heart:sr=>mk(sr,.5,(o)=>{thump(o,sr,0,48,.042,1);nz(o,sr,0,.006,.02,.5,30,140);thump(o,sr,.17,58,.03,.62);nz(o,sr,.17,.005,.014,.35,30,170)}),
  breath:sr=>mk(sr,1.5,(o)=>{nz(o,sr,0,.34,.10,.8,420,1900,1.25);nz(o,sr,.62,.12,.24,1,260,1300,.75)}),
  gulp:sr=>mk(sr,.3,(o)=>{let p=0;for(let i=0;i<sr*.16;i++){const t=i/sr;p+=6.283*(150+190*Math.sin(Math.min(1,t/.12)*1.57)**2)/sr;o[i]+=Math.sin(p)*Math.sin(Math.min(1,t/.16)*3.1416)*.5}nz(o,sr,.02,.03,.03,.8,200,900)}),
  cloth:sr=>mk(sr,.32,(o)=>{nz(o,sr,0,.05,.05,.7,900,5200);grains(o,sr,0,.22,30,.4,1400,7000,.001,.004)}),
  gripW:sr=>mk(sr,.2,(o)=>{nz(o,sr,0,.002,.012,1.2,200,1700);ring(o,sr,0,[[U(210,280),.014,.5]]);grains(o,sr,.004,.06,7,.4,900,4000,.001,.003)}),
  gripM:sr=>mk(sr,.35,(o)=>{nz(o,sr,0,.002,.010,1.1,250,2100);ring(o,sr,.004,bar(U(900,1300),4,.045,.22,.6));grains(o,sr,.004,.06,7,.35,900,4500,.001,.003)}),
  // a foot sinking into snow: a longer, softer crunch
  snow:sr=>mk(sr,.36,(o)=>{nz(o,sr,0,.03,.05,.7,60,300);grains(o,sr,.006,.20,70,.30,700,3600,.0008,.004,1.2);nz(o,sr,.012,.05,.07,.35,900,3000)}),
  step:sr=>mk(sr,.28,(o)=>{nz(o,sr,0,.006,.020,1.0,70,420);grains(o,sr,.002,.11,46,.42,1300,7600,.0006,.003,1.1);nz(o,sr,.004,.012,.03,.3,1800,6500)}),
  plates:sr=>mk(sr,.34,(o)=>{for(const[t,g]of[[0,1],[U(.018,.035),.7],[U(.05,.08),.5],[U(.10,.15),.28]]){ring(o,sr,t,bar(U(900,2100),4,U(.016,.034),.30*g,.7));nz(o,sr,t,.0008,.004,.9*g,1200,6500)}grains(o,sr,0,.20,16,.22,2200,8000,.001,.004);nz(o,sr,0,.010,.030,.5,200,1100)}),
  whoosh:sr=>mk(sr,.34,(o)=>{nz(o,sr,0,.10,.040,1,420,1700,1.5)},.7),
  whooshH:sr=>mk(sr,.5,(o)=>{nz(o,sr,0,.16,.060,1,150,760,1.5);nz(o,sr,.02,.14,.05,.35,500,1500,1.4)},.8),
  // the gun, and Santa
  shot:sr=>mk(sr,1.2,(o)=>{nz(o,sr,0,.0002,.0030,3.4,900,15000);nz(o,sr,.0004,.0006,.020,2.8,170,4200,.6);thump(o,sr,0,U(88,104),.040,1.7);nz(o,sr,.010,.004,.090,.75,110,1500,.6);nz(o,sr,.07,.02,.20,.24,140,1000,.7);ring(o,sr,.030,bar(U(1500,1900),3,.02,.10,.6));sat(o,2.4)}),
  click:sr=>mk(sr,.12,(o)=>{nz(o,sr,0,.0002,.0016,1.8,1500,9000);ring(o,sr,.0005,bar(U(1900,2500),4,.012,.5,.7));nz(o,sr,.018,.0004,.003,.6,700,5000)}),
  brass:sr=>mk(sr,.4,(o)=>{const f=U(3300,4600);for(const[t,g]of[[0,1],[U(.06,.09),.5],[U(.12,.15),.25]])ring(o,sr,t,[[f,.035,g],[f*1.52,.025,.6*g],[f*2.3,.015,.35*g]],.0002)}),
  paper:sr=>mk(sr,.8,(o)=>{nz(o,sr,0,.004,.05,1.2,900,6500,1.4);grains(o,sr,0,.55,70,.8,1300,9000,.0006,.004,1.4);thump(o,sr,0,120,.02,.5)}),
  bells:sr=>mk(sr,.8,(o)=>{for(let i=0;i<7;i++){const t=(i<4?0:.15)+U(0,.03),g=i<4?1:.7;ring(o,sr,t,[[U(2500,3600),U(.08,.14),.5*g],[U(4300,5900),.08,.4*g],[U(6900,8800),.045,.25*g]],.0004)}}),
  // the island: rifle near and far, the crack of a bullet passing, walls that weigh a hundred tons, a flashbang
  shotAR:sr=>mk(sr,1.6,(o)=>{nz(o,sr,0,.0001,.0026,3.8,1400,16000);nz(o,sr,.0003,.0004,.014,3.0,260,6500,.55);thump(o,sr,0,U(104,122),.034,1.6);nz(o,sr,.008,.004,.10,.8,130,1700,.6);nz(o,sr,.09,.05,.30,.22,120,900,.7);ring(o,sr,.026,bar(U(1700,2100),3,.02,.12,.6));ring(o,sr,.062,bar(U(1200,1500),3,.02,.10,.6));sat(o,2.4)}),
  farshot:sr=>mk(sr,2.6,(o)=>{nz(o,sr,0,.002,.045,1.6,70,900,.6);thump(o,sr,0,U(58,70),.09,.9);for(const[t,g]of[[.11,.6],[.24,.5],[.42,.36],[.70,.24],[1.05,.14]])nz(o,sr,t+U(0,.03),.03,.14,g,60,600,.7)}),
  snap:sr=>mk(sr,.35,(o)=>{nz(o,sr,0,.00008,.0011,3.6,2500,16000);nz(o,sr,.0016,.0001,.0014,2.2,1800,14000);nz(o,sr,.003,.004,.030,.4,500,3500,.5)}),
  rumble:sr=>mk(sr,3.2,(o)=>{for(let i=0;i<16;i++)nz(o,sr,U(0,1.6),.08,U(.10,.22),U(.4,1),30,U(120,260));grains(o,sr,0,1.9,130,.5,300,2600,.002,.012);for(let i=0;i<7;i++)thump(o,sr,U(0,1.7),U(34,52),.12,U(.4,.9));nz(o,sr,0,.5,.5,.35,500,1500);thump(o,sr,1.35,46,.16,1.5)}),
  bang:sr=>mk(sr,1.8,(o)=>{nz(o,sr,0,.0001,.005,4,500,16000);nz(o,sr,.0005,.001,.05,2.4,90,3000,.5);thump(o,sr,0,64,.09,1.8);nz(o,sr,.06,.03,.28,.4,80,800,.7);sat(o,2.2)}),
  tone:sr=>mk(sr,3.4,(o)=>{ring(o,sr,0,[[3130,1.0,.5],[3147,.9,.4],[4210,.6,.12]],.05)}),
  magIn:sr=>mk(sr,.3,(o)=>{nz(o,sr,0,.001,.010,1,300,2600);nz(o,sr,.055,.0003,.004,1.8,900,7000);ring(o,sr,.055,bar(U(700,900),4,.018,.4,.6));thump(o,sr,.055,150,.015,.6)}),
  magOut:sr=>mk(sr,.3,(o)=>{nz(o,sr,0,.0003,.003,1.4,1200,8000);nz(o,sr,.012,.01,.03,.8,500,3000);ring(o,sr,.001,bar(U(1100,1400),3,.014,.3,.6))}),
  bolt:sr=>mk(sr,.35,(o)=>{nz(o,sr,0,.0004,.006,1.7,600,6000);ring(o,sr,0,bar(U(620,780),5,.024,.5,.7));nz(o,sr,.004,.008,.03,.5,1200,5000);thump(o,sr,0,130,.018,.7)}),
  pin:sr=>mk(sr,.3,(o)=>{ring(o,sr,0,[[U(3600,4300),.05,.6],[U(5600,6400),.035,.4]],.0004);nz(o,sr,0,.0004,.004,1,2500,12000);nz(o,sr,.03,.004,.02,.4,1500,6000)}),
  lift:sr=>mk(sr,4.2,(o)=>{for(let i=0;i<5;i++)nz(o,sr,i*.7,.35,.40,.6,40,260);ring(o,sr,.05,[[58,1.6,.5],[87,1.4,.3],[116,1.2,.2]],.3);for(let i=0;i<26;i++){const t=.3+i*.14;ring(o,sr,t,bar(U(420,620),3,.02,.12,.6));nz(o,sr,t,.0006,.006,.3,600,4000)}thump(o,sr,.02,60,.12,1.2)}),
  wave:sr=>mk(sr,5,(o)=>{nz(o,sr,0,1.6,.75,.8,160,1300,1.2);nz(o,sr,1.3,.7,.7,.4,900,5000,.8)}),
  // the arena
  gong:sr=>mk(sr,4,(o)=>{ring(o,sr,0,[[86,1.3,1],[131,1.0,.75],[173,.9,.6],[219,.75,.6],[288,.6,.45],[357,.5,.4],[449,.4,.3],[596,.28,.24],[770,.2,.16],[1010,.14,.1]].map(m=>[m[0]*U(.99,1.01),m[1],m[2]]),.012);nz(o,sr,0,.004,.04,.7,60,900)}),
  cheer:sr=>mk(sr,4,(o)=>{const F=[[420,900],[900,1700],[2200,3200]];for(let v=0;v<34;v++){const t=U(0,1.1),L=U(.5,1.5),f=F[Math.random()*3|0];nz(o,sr,t,L*.3,L*.34,U(.2,.55),f[0]*U(.8,1.2),f[1]*U(.85,1.2),U(.85,1.2))}for(let i=0;i<150;i++){const t=.2+Math.random()*2.9;nz(o,sr,t,.0008,U(.004,.009),U(.12,.4)*(1-t/4),900,3400)}})}})();
// runs a long job a few milliseconds at a time
function slices(g,done){const go=()=>{const t=performance.now();let r;do r=g.next();while(!r.done&&performance.now()-t<3);if(r.done)done&&done(r.value);else setTimeout(go,8)};go()}
const Snd={c:null,on(){if(this.c){if(this.c.state==='suspended')this.c.resume();return}try{const c=this.c=new(self.AudioContext||self.webkitAudioContext)();this.o=c.createDynamicsCompressor();this.o.threshold.value=-14;this.o.ratio.value=5;this.o.attack.value=.004;this.g=c.createGain();this.g.gain.value=.85;this.g.connect(this.o);this.o.connect(c.destination);
    // open-air stone walls: a few soft early answers, then a short dark tail
    const L=c.sampleRate*1.3|0,ir=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<L;i++){const t=i/c.sampleRate;lp+=(Math.random()*2-1-lp)*(.32*Math.exp(-t*2.6)+.05);d[i]=lp*Math.exp(-t*4.4)*(t<.02?t/.02:1)*.55}for(const[t,v]of[[.038,.30],[.061,.24],[.094,.18],[.133,.12]]){const k=(t+ch*.007)*c.sampleRate|0;let q=0;for(let j=0;j<220;j++){q+=(Math.random()*2-1-q)*.3;d[k+j]+=q*v*(1-j/220)}}}
    this.rv=c.createConvolver();this.rv.buffer=ir;const w=c.createGain();w.gain.value=.5;this.rv.connect(w).connect(this.g);
    // a little wind over the walls
    const nb=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=nb.getChannelData(0);let z=0;for(let i=0;i<d.length;i++){z+=(Math.random()*2-1-z)*.02;d[i]=z*3}const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;f.type='bandpass';f.frequency.value=320;f.Q.value=.4;g.gain.value=.05;s.connect(f).connect(g).connect(this.g);s.start();this.wind=g}catch(e){this.c=null;return}
    // working them out takes a second or two, so it is done in small slices and never holds up a frame
    const me0=this;slices(function*(){const K=Object.keys(Synth).filter(k=>!/cheer|gong/.test(k));for(let j=0;j<4;j++)for(const k of j?K:[...K]){if(j>1&&/breath|heart|gulp|rumble|lift|wave|bang|tone|bells|paper|farshot/.test(k)||/^(shot|bells|paper|brass|whooshH|parry|shieldHit)$/.test(k)&&!/brass/.test(k))continue;const sr=k==='cheer'?me0.c.sampleRate/3|0:me0.c.sampleRate,d=Synth[k](sr),b=me0.c.createBuffer(1,d.length,sr);b.getChannelData(0).set(d);(me0.bufs[k]||(me0.bufs[k]=[])).push(b);yield}}(),()=>Music.start(this.c,this.o))},bufs:{},
  LV:{clang:.85,parry:1,metal:.7,stone:.8,wood:.95,shieldHit:1.2,dropM:.6,dropW:.6,thud:1.35,punch:1.1,skull:1.4,bone:1.25,boneIn:1.1,cut:1.1,stab:1.2,pull:1.15,slide:.6,squelch:.8,sever:1.45,gush:.7,drip:.25,bodyfall:1.2,heart:.7,breath:.5,gulp:.6,cloth:.45,gripW:.5,gripM:.5,step:.34,snow:.5,plates:.34,whoosh:.42,whooshH:.6,gong:1.1,cheer:.6,shot:2.6,shotAR:2.7,farshot:2.4,snap:1.7,rumble:1.6,bang:3,tone:.22,magIn:.8,magOut:.6,bolt:.8,pin:.6,lift:.8,wave:.3,click:.5,brass:.3,paper:1,bells:1.5},
  // k: which sound, p: where (nothing: at your own body), v: how hard, 0 to 1. Softer hits are also duller
  hit(k,p,v=1,far=45){if(!this.c||!this.bufs[k])return;const c=this.c,L=this.bufs[k],s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),pn=c.createStereoPanner(),E=this.ear,q=p&&E?sub(p,E.p):null,l=q?len(q):0;if(l>far)return;let i=Math.random()*L.length|0;if(L.length>1&&i===L.last)i=(i+1)%L.length;L.last=i;s.buffer=L[i];s.playbackRate.value=.94+Math.random()*.12-(1-v)*.05;const wall=l>2.5&&rayWorld(E.p,mul(q,1/l),l-.6);f.type='lowpass';f.frequency.value=Math.max(400,lerp(2600,18000,v)*Math.exp(-l*1.55/far)*(wall?.25:1));const a=(this.LV[k]||1)*(.25+.75*v)*(wall?.6:1)/(1+l*14.4/far)**1.15;g.gain.value=a;pn.pan.value=l>.3?clamp(dot(q,E.x)/l,-1,1)*.75:0;s.connect(f).connect(g).connect(pn).connect(this.g);if(p&&a>.05){const w=c.createGain();w.gain.value=.10+Math.min(.32,l*.03);g.connect(w).connect(this.rv)}s.start(c.currentTime+l/343)}};
