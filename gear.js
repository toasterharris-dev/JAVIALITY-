'use strict';
// The rifle, its scope, and everything a runner can carry. Built from triangles, no pictures.
// Rifle space: grip top at the origin, barrel along -z, up is y. The bore runs at y = BORE.
const BORE=.072,AR={cap:20,muz:[0,BORE,-.735],ej:[.024,.078,-.045],trav:.070,spot:[0,.040,-.315],pull:[0,.103,.070],feed:[0,-.045,-.085],top:[0,0,-.085],scopeY:.1475,eye:.092,rec:[3.4,4.4,1.3]};
const RIF_IN_HAND=mT(-.030,.036,-.052),GM={};
// what you can bring. n: how many
const TOOLS={flash:{name:'Flashbang',n:2,tip:'Pull the pin with your other hand, then throw. It nearly blinds the sniper.'},kit:{name:'Medkit',n:1,tip:'Hold it, pull the lid open with your other hand, and take out what you need.'},roll:{name:'Bandage',n:2,tip:'Wrap it round and round the wound.'},morph:{name:'Morphine',n:1,tip:'Bring the bottle to a mouth. Stops the pain. More than two doses is too much.'},adr:{name:'Adrenaline shot',n:1,tip:'Press it on a thigh and pull the trigger. Gets a downed player up.'}},TK=Object.keys(TOOLS);
// what lies in an open medkit, and where
const KITS=[['roll',2,[-.088,-.030]],['tq',1,[-.030,-.030]],['splint',1,[.036,0]],['clot',1,[.096,-.030]]],KITNAME={roll:'Bandage',tq:'Tourniquet',splint:'Splint',clot:'Clotting bottle'};
const ITEMK=['','flash','kit','roll','morph','adr','tq','splint','clot','mag','pinned'];
function buildGear(){const M=()=>new Mesh,bl=[.040,.041,.045],an=[.058,.060,.066],po=[.030,.031,.034],st=[.16,.165,.18],dk=[.012,.012,.014],brass=[.62,.42,.15],rx=mX(-Math.PI/2),tube=(m,z,y,prof,k,mt=0,n=16,x=0)=>m.put(mm(mT(x,y,z),rx),M().lathe(prof,n,k,mt)),MS1=mT(0,0,0);
  // ---- the rifle: flat-top upper, long free-floated guard, 20 inch barrel, bare flash hider, fixed stock
  {const b=M();
   // lower receiver with its magazine well, trigger guard and buffer housing
   b.ext([[.066,.046],[.070,.052],[.078,.040],[.076,.024],[.056,.014],[.034,.006],[-.044,.004],[-.050,-.006],[-.054,-.034],[-.118,-.042],[-.123,-.010],[-.122,.028],[-.146,.034],[-.150,.046]],.0135,.003,an,14).ext([[-.050,.002],[-.056,.002],[-.056,-.038],[-.122,-.046],[-.125,-.040],[-.125,.004]],.0155,.0025,an,14);
   b.ext([[-.046,.006],[-.053,.004],[-.052,-.022],[-.044,-.031],[-.010,-.031],[-.002,-.022],[-.006,-.018],[-.014,-.026],[-.041,-.026],[-.047,-.019]],.0055,.0012,an,14);
   // pistol grip, ribbed, with a hollow foot
   b.ext([[.032,.010],[.047,-.010],[.050,-.030],[.062,-.082],[.066,-.098],[.030,-.102],[.018,-.074],[.012,-.052],[.004,-.044],[.004,-.034],[-.004,-.014],[-.008,.006]],.0140,.0042,po,7);for(let i=0;i<7;i++)b.ext([[.050+i*.0021,-.034-i*.0085],[.020+i*.0012,-.036-i*.0085],[.020+i*.0012,-.0385-i*.0085],[.050+i*.0021,-.0365-i*.0085]],.0149,.0004,dk,7);
   // upper receiver: round over the bolt, flat rail on top, forward assist, brass deflector
   b.ext([[.068,.047],[.072,.060],[.070,.084],[.060,.0925],[-.150,.0925],[-.156,.084],[-.156,.052],[-.150,.047]],.0150,.0062,an,14).ext([[.064,.0905],[.064,.0985],[-.150,.0985],[-.150,.0905]],.0092,.0012,an,14);for(let i=0;i<20;i++)b.box(-.0105,.0985,.058-i*.0104-.0052,.0105,.1035,.058-i*.0104,an,14);
   b.box(.0150,.062,-.084,.0157,.086,-.022,dk).ext([[-.012,.060],[-.020,.060],[-.020,.084],[-.004,.088],[.004,.076]],.0046,.002,an,14,0,.0168);b.put(mm(mT(.0165,.074,.026),mZ(-Math.PI/2),mX(-.30)),M().lathe([[.0068,-.004],[.0068,.010],[.0052,.013],[0,.013]],12,st,14));
   for(const[z,y,r]of[[.054,.036,.0034],[-.108,.036,.0034],[-.020,.022,.0026],[.004,.022,.0026]])for(const s of[-1,1])b.put(mm(mT(s*.0136,y,z),mZ(-s*Math.PI/2)),M().lathe([[r,0],[r,.0012],[r*.6,.0014],[r*.5,.0004],[0,.0004]],10,st,15));
   b.ext([[.020,.026],[.024,.020],[-.004,.018],[-.006,.024]],.0022,.0006,st,14,0,-.0158).ext([[-.062,.030],[-.066,.018],[-.080,.018],[-.082,.034]],.0018,.0006,st,14,0,-.0152).box(.0140,.012,-.060,.0172,.020,-.050,st,14);
   // free-floated guard: eight sides, long slots, full rail on top
   tube(b,-.155,BORE,[[.0175,0],[.0205,.002],[.0205,.018],[.0195,.020]],st,14,18);b.put(mm(mT(0,BORE,-.170),rx),M().loft([[0,.0195,.0205],[.004,.0212,.0222],[.352,.0212,.0222],[.358,.0198,.0208]],.0105,bl,14));for(let i=0;i<8;i++){const z=-.196-i*.0415;for(const s of[-1,1]){b.box(s*.0206,.067,z-.030,s*.0216,.077,z,dk).put(mm(mT(0,BORE,0),mZ(s*Math.PI/4),mT(0,-.0,0)),M().box(-.0045,-.0222,z-.030,.0045,-.0212,z,dk))}b.box(-.0048,.0494,z-.030,.0048,.0502,z,dk)}for(let i=0;i<32;i++)b.box(-.0105,.0935,-.176-i*.0108-.0054,.0105,.1015,-.176-i*.0108,bl,14);b.box(-.0092,.0905,-.524,.0092,.0955,-.172,bl,14);
   // barrel, crown and a bare three-pronged flash hider. No suppressor
   tube(b,-.50,BORE,[[.0092,0],[.0088,.10],[.0084,.170],[.0100,.172],[.0100,.178],[.0112,.180],[.0112,.226],[.0104,.234],[.0062,.235],[.0040,.234],[.0040,.20]],st,14,18);for(let i=0;i<5;i++)b.put(mm(mT(0,BORE,0),mZ(i*TAU/5)),M().box(-.0017,.0106,-.722,.0017,.0116,-.690,dk));
   // buffer tube and a fixed marksman's stock with a cheek piece and a rubber pad
   tube(b,.172,.070,[[.0150,-.02],[.0150,.104]],st,14);b.ext([[.088,.088],[.120,.0905],[.300,.0905],[.310,.082],[.312,-.052],[.300,-.060],[.262,-.052],[.196,-.004],[.150,.020],[.104,.044],[.090,.052]],.0165,.0055,po,7).ext([[.146,.090],[.158,.108],[.262,.108],[.274,.090]],.0130,.0055,bl,7).ext([[.308,.084],[.328,.080],[.330,-.052],[.312,-.058]],.0180,.004,dk,7).ext([[.196,.040],[.250,.026],[.252,-.006],[.214,.012]],.0171,.0008,dk).box(-.0172,.060,.140,.0172,.068,.156,st,14);
   GM.rifle=b.done();
   GM.trig=M().ext([[-.022,.006],[-.028,.006],[-.031,-.008],[-.029,-.019],[-.0255,-.0185],[-.0265,-.008]],.0032,.0009,st,14).done();
   // charging handle and the bolt you see through the port
   GM.bolt=M().box(-.0065,.0905,.056,.0065,.0975,.078,an,14).ext([[.068,.0900],[.079,.0900],[.079,.0985],[.071,.0985]],.0235,.0015,an,14).box(.0151,.064,-.082,.0159,.084,-.030,[.46,.47,.50],15);for(const s of[-1,1])GM.bolt.box(s*.0205,.0885,.066,s*.0250,.1000,.0775,st,14);GM.bolt.done();
   GM.mag=M().ext([[-.060,.030],[-.112,.030],[-.114,-.030],[-.122,-.078],[-.132,-.112],[-.080,-.124],[-.071,-.082],[-.063,-.030]],.0108,.002,[.10,.105,.115],14).ext([[-.078,-.121],[-.134,-.109],[-.137,-.117],[-.080,-.130]],.0128,.0015,po).lathe([[0,0],[.0040,.001],[.0040,.012],[.002,.019],[0,.020]],8,brass,15,0,[0,.030,-.09]);for(const s of[-1,1])for(let i=0;i<3;i++)GM.mag.ext([[-.070-i*.013,.020],[-.073-i*.013,.020],[-.078-i*.014,-.095],[-.075-i*.014,-.095]],.0004,.0001,dk,0,0,s*.0110);GM.mag.done();
   // the scope: 34 mm tube, two rings on one mount, three turrets, a power ring with a throw lever
   const s=M(),Y=AR.scopeY;tube(s,.072,Y,[[.0185,0],[.0205,.002],[.0205,.030],[.0212,.032],[.0212,.052],[.0190,.056],[.0170,.066],[.0150,.074],[.0150,.112],[.0168,.116],[.0168,.158],[.0150,.162],[.0150,.212],[.0168,.226],[.0270,.262],[.0280,.266],[.0280,.318],[.0262,.320],[.0262,.300],[.0255,.268]],[.026,.026,.028],14,26);
   tube(s,.0400,Y,[[.0224,0],[.0224,.014]],[.045,.045,.048],7,26);s.box(-.0025,Y+.021,.030,.0025,Y+.038,.037,bl,14);
   for(const[a,r,h]of[[0,.0155,.024],[-Math.PI/2,.0140,.018],[Math.PI/2,.0140,.018]]){s.put(mm(mT(0,Y,-.065),mZ(a),mT(0,.0155,0)),M().lathe([[.011,0],[.011,.004],[r,.005],[r,h],[r-.0015,h+.0015],[0,h+.0015]],20,bl,14));for(let i=0;i<20;i++)s.put(mm(mT(0,Y,-.065),mZ(a),mT(0,.0155,0),mY(i*TAU/20)),M().box(-.0009,.010,r-.0002,.0009,h-.001,r+.0009,dk))}
   for(const z of[-.022,-.118]){tube(s,z,Y,[[.0152,0],[.0195,.0005],[.0195,.0195],[.0152,.020]],bl,14,22);s.box(-.0125,.103,z-.020,.0125,Y-.014,z,bl,14).box(-.0210,Y-.004,z-.0165,.0210,Y+.004,z-.0035,bl,14)}s.box(-.0145,.0995,-.146,.0145,.1095,-.014,bl,14);
   // glass at the front: a dark coat with a hint of violet
   s.put(mm(mT(0,Y,-.232),rx),M().lathe([[.0258,.000],[.018,.0025],[0,.0035]],22,[.10,.035,.12],15));GM.scope=s.done();
   GM.shell=M().put(mm(mX(Math.PI/2)),M().lathe([[0,-.022],[.0046,-.022],[.0046,-.0205],[.0040,-.020],[.0046,-.019],[.0044,.012],[.0030,.016],[.0030,.022],[.0024,.022],[.0024,.004]],10,brass,15)).done();
   GM.bullet=M().lathe([[0,-.004],[.0029,-.004],[.0029,.004],[.0012,.012],[0,.0145]],8,[.62,.34,.18],15).done()}
  // ---- flashbang: a steel can with holes, a lever and a ring. y is up
  {const m=M().lathe([[0,-.058],[.019,-.058],[.0205,-.055],[.0205,.040],[.019,.043],[.012,.044],[.011,.056],[0,.056]],16,[.17,.18,.16],14).lathe([[.0209,-.020],[.0209,.004]],16,[.62,.60,.52]);for(let i=0;i<6;i++)for(const y of[-.040,.024]){const a=i*TAU/6;m.put(mm(mY(a),mT(0,y,.0204),mX(Math.PI/2)),M().lathe([[.0044,0],[0,.0004]],8,dk))}m.box(-.006,.054,-.014,.006,.062,.012,st,14).ext([[-.014,.060],[-.024,.052],[-.0265,.000],[-.0245,.000],[-.0215,.048],[-.013,.055]],.005,.0008,st,14);MS.flash=m.done();MS.pin=M().box(-.012,.057,-.0012,.016,.0594,.0012,st,15).put(mm(mT(.026,.058,0),mX(Math.PI/2)),M().surf(14,5,(u,v)=>{const p=u*TAU,q=v*TAU;return[Math.cos(p)*(.0105+Math.cos(q)*.0012),Math.sin(q)*.0012,Math.sin(p)*(.0105+Math.cos(q)*.0012)]},st,15)).done()}
  // ---- medkit: a hard red box. The base lies on y = 0, the lid turns on its back edge
  {const rd=[.34,.024,.020],wh=[.72,.71,.67],m=M().box(-.135,0,-.085,.135,.006,.085,rd,7);for(const s of[-1,1])m.box(-.135,.006,s*.079,.135,.052,s*.085,rd,7).box(s*.129,.006,-.079,s*.135,.052,.079,rd,7);m.box(-.129,.006,-.079,.129,.009,.079,[.10,.10,.11],10);for(const x of[-.060,.006,.066])m.box(x-.002,.009,-.079,x+.002,.040,.079,[.16,.16,.17],7);m.box(-.03,.018,.085,.03,.032,.093,st,14);MS.kit=m.done();
   const l=M().box(-.137,0,0,.137,.022,.174,rd,7).box(-.030,.022,.079,.030,.0232,.095,wh).box(-.008,.022,.057,.008,.0232,.117,wh).box(-.045,-.012,.170,.045,.012,.178,st,14).box(-.050,.022,.020,-.040,.040,.032,dk,7).box(.040,.022,.020,.050,.040,.032,dk,7).box(-.050,.038,.018,.050,.048,.034,dk,7);MS.lid=l.done()}
  // ---- morphine: a brown bottle with a paper label. Adrenaline: a yellow pen with a blue cap
  MS.morph=M().lathe([[0,-.046],[.0205,-.046],[.022,-.042],[.022,.016],[.012,.029],[.012,.036]],16,[.26,.095,.030],15).lathe([[.0225,-.034],[.0225,.008]],16,[.76,.72,.60],10).lathe([[.0138,.032],[.0142,.034],[.0142,.050],[.0125,.052],[0,.052]],16,[.70,.70,.68],7).box(-.012,-.018,-.0232,.012,-.011,-.0222,[.45,.03,.03]).done();
  MS.adr=M().lathe([[0,-.076],[.0055,-.076],[.0095,-.070],[.0100,-.040]],14,[.85,.34,.04],7).lathe([[.0112,-.040],[.0118,-.038],[.0118,.052],[.0105,.056]],14,[.78,.60,.07]).lathe([[.0126,.052],[.0126,.078],[.0110,.082],[0,.082]],14,[.05,.12,.42],7).box(-.0045,-.022,-.0125,.0045,.034,-.0112,[.80,.79,.74]).done();
  // the same small items the old game used, at the sizes the kit needs
  MS.clot=MS.vial;
  MS.poc=M().loft([[-.056,.036,.026],[-.050,.041,.031],[.012,.043,.034],[.020,.043,.034]],.008,[.075,.078,.055],10).box(-.044,.006,-.035,.044,.016,.035,[.11,.11,.08],10).done();
  MS.vest=null;MAGIN=mI(mm(mT(0,0,0)))}
let MAGIN=null;
// how an item sits in a fist. y of the item points out of the thumb side
const inFist=n=>{const s=n==='left'?1:-1;return mm(mT(s*.026,0,-.062),mX(-.5))},kitHold=n=>mm(mT(n==='left'?.030:-.030,0,-.070),mX(-.35),mT(0,-.014,-.105)),magHold=n=>mm(mT((n==='left'?.026:-.026),.010,.0),mT(0,.050,-.0));
function drawItem(k,M,o={}){if(k==='flash'||k==='pinned'){draw(MS.flash,M);if(k==='flash')draw(MS.pin,M)}else if(k==='mag')draw(GM.mag,M);else if(k==='kit')drawKit(M,o.open||0,o.c);else if(k==='roll')draw(MS.roll,mm(M,mX(Math.PI/2)));else if(MS[k])draw(MS[k],M)}
// open: 0 shut, 1 lid all the way back. c: how many of each thing are left
function drawKit(M,open,c0){draw(MS.kit,M);draw(MS.lid,mm(M,mT(0,.052,-.087),mX(-open*1.95)));if(open<.05||!c0)return;KITS.forEach(([k,n,[x,z]],i)=>{for(let j=0;j<Math.min(n,c0[i]|0);j++)draw(k==='roll'?MS.roll:MS[k],mm(M,mT(x,.034,k==='roll'?-.040+j*.075:0),k==='roll'?mZ(Math.PI/2):k==='splint'?mm(mX(Math.PI/2),mS(1,.72,1)):k==='tq'?mm(mX(Math.PI/2),mS(.85,1,.85)):mm(mX(Math.PI/2),mS(.9,.9,.9))))})}
function drawRifle(M,g){draw(GM.rifle,M);draw(GM.scope,M);draw(GM.bolt,m2(M,mT(0,0,(g.slide||0)*AR.trav)));draw(GM.trig,m2(M,mT(0,0,(g.trig||0)*.004)));if(g.mag)draw(GM.mag,M)}

// ---------- flight of a 5.56 bullet: 55 grains, 20 inch barrel, standard G1 drag ----------
const BAL={v:988,bc:.243,g:9.81};
const G1=[[4230,1.477404177730177e-4,1.9565],[3680,1.920339268755614e-4,1.925],[3450,2.894751026819746e-4,1.875],[3295,4.349905111115636e-4,1.825],[3130,6.520421871892662e-4,1.775],[2960,9.748073694078696e-4,1.725],[2830,1.453721560187286e-3,1.675],[2680,2.162887202930376e-3,1.625],[2460,3.209559783129881e-3,1.575],[2225,3.904368218691249e-3,1.55],[2015,3.222942271262336e-3,1.575],[1890,2.203329542297809e-3,1.625],[1810,1.511001028891904e-3,1.675],[1730,8.609957592468259e-4,1.75],[1595,4.086146797305117e-4,1.85],[1520,1.954473210037398e-4,1.95],[1420,5.431896266462351e-5,2.125],[0,8.847742581674416e-6,2.375]];
// how fast it slows down, in m/s each second
function airDrag(v){const f=v*3.28084;for(const[lim,A,m]of G1)if(f>lim)return A*f**m/BAL.bc*.3048;return 0}
// one step along the curve
function flyStep(b,dt){const s=len(b.v),k=airDrag(s)/s,a=[-b.v[0]*k,-b.v[1]*k-BAL.g,-b.v[2]*k],v2=add(b.v,mul(a,dt));b.p=add(b.p,mul(add(b.v,v2),dt/2));b.v=v2}
// how far below the line of the bore a level shot is after r meters, and how long it took
function dropAt(r){const b={p:[0,0,0],v:[0,0,-BAL.v]};let t=0;while(-b.p[2]<r&&t<3){flyStep(b,.002);t+=.002}return{drop:-b.p[1],t,v:len(b.v)}}
// the angle between scope and barrel that makes them meet at r meters
const zeroAngle=r=>(dropAt(r).drop+(AR.scopeY-BORE))/r;
