window.createImageBitmap=undefined;
const $=i=>document.getElementById(i);
if(!GPU)$('v').textContent='WebGL ishlamayapti: brauzerda "hardware acceleration" ni yoqing.';
const rd=new T.WebGLRenderer({antialias:FIRST>0,powerPreference:'high-performance'});rd.outputEncoding=T.sRGBEncoding;document.body.appendChild(rd.domElement);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.5,600),SKY=0xa9c8e8;sc.background=new T.Color(SKY);sc.fog=new T.Fog(SKY,150,500);
function size(){ratio=Math.max(minRatio(),Math.min(ratio,maxRatio()));rd.setPixelRatio(ratio);rd.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/Math.max(1,innerHeight);cam.updateProjectionMatrix()}ratio=maxRatio();size();addEventListener('resize',size);gpuT.init();
rd.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();say('Videokarta qayta ishga tushmoqda…',5,3)});rd.domElement.addEventListener('webglcontextrestored',()=>{gpuT.reset();gpuT.init();post.free();applyTier(tier?tier-1:0);Q.cap=tier});
const hemi=new T.HemisphereLight(0xfff0ee,0x665560,.9);sc.add(hemi);const sun=new T.DirectionalLight(0xffd0a0,.9);sun.position.set(-1,1,.5);sc.add(sun);
const cube=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
{const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(50,16,8),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=y>0.?mix(vec3(.9,.55,.45),vec3(.2,.35,.65),y):vec3(.07);c+=smoothstep(.1,0.,abs(y-.35))*.6;gl_FragColor=vec4(c,1.);}'})));new T.CubeCamera(1,100,cube).update(rd,es)}
async function load(id){let t=$(id)?$(id).textContent:'';if(!t){if(!(window.M&&M[id]))await addScript(id+'.js');t=M[id];delete M[id]}const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);if($(id))$(id).textContent='';return new Promise((ok,no)=>new T.GLTFLoader().parse(a.buffer,'',g=>ok(g.scene),no))}
const road=[],car=new T.Group(),body=new T.Group(),wheels=[];car.add(body);sc.add(car);
const START={x:-46,z:-2,h:Math.PI/2},pos=V(0,0,0),vel=V(0,0,0);let aux={},camA=null,camK=0;let hd=START.h,score=0,combo=0,time=0,steer=0,yaw=0,drifting=false,hold=0,mode=0,frozen=false,best=0;
try{best=+localStorage.getItem('best')||0}catch(e){}
function placeCar(x,z,h){hd=h;pos.set(x,0,z);vel.set(0,0,0);combo=time=yaw=roll=thr=steer=ang=axp=ayp=flick=kt=dir=prev=sink=sinkY=0;gear=1;aux={};camA=null;drifting=false;body.rotation.set(0,0,0);susReset();camP.set(x-Math.sin(h)*8,3,z-Math.cos(h)*8)}
function newLap(){lapBad=false;rec=[];ghostT=0;lapLen=0;lapFar=false}
function reset(){nos=1;nosOn=false;placeCar(START.x,START.z,START.h);Object.assign(safe,{x:START.x,z:START.z,h:START.h,t:0});heat=.45;wear=0;frozen=false;repair();newLap()}
const camP=V(0,3,0);let lapBad=false;
// xarita: minimap va to'qnashuv uchun
let S=4,X0=-160,Z0=-205,mask=document.createElement('canvas');mask.width=320*S;mask.height=220*S;const mg=mask.getContext('2d',{willReadFrequently:true});let px;
function bake(){const B=new T.Box3();road.forEach(m=>B.expandByObject(m));X0=B.min.x-10;Z0=B.min.z-10;const w=B.max.x-X0+10,h=B.max.z-Z0+10;S=Math.min(4,2000/Math.max(w,h));mask.width=w*S;mask.height=h*S;mg.fillStyle=mg.strokeStyle='#fff';mg.lineWidth=2;const v=V(0,0,0);for(const m of road){const P=m.geometry.attributes.position,I=m.geometry.index;
for(let i=0;i<I.count;i+=3){mg.beginPath();for(let j=0;j<3;j++){v.fromBufferAttribute(P,I.getX(i+j)).applyMatrix4(m.matrixWorld);mg[j?'lineTo':'moveTo']((v.x-X0)*S,(v.z-Z0)*S)}mg.closePath();mg.fill();mg.stroke()}}
px=mg.getImageData(0,0,mask.width,mask.height).data}
const onRoad=(x,z)=>{const i=Math.floor((x-X0)*S),j=Math.floor((z-Z0)*S);return i>=0&&j>=0&&i<mask.width&&j<mask.height&&px[(j*mask.width+i)*4+3]>100};
const mm=$('m');mm.width=mm.height=220;const mc=mm.getContext('2d');
const smc=document.createElement('canvas');smc.width=smc.height=32;{const g=smc.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff9');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,32,32)}
const st=new T.CanvasTexture(smc),puffs=[];let pi=0;for(let i=0;i<36;i++){const s=new T.Sprite(new T.SpriteMaterial({map:st,transparent:true,depthWrite:false}));s.visible=false;s.life=0;sc.add(s);puffs.push(s)}
const blob=new T.Mesh(new T.PlaneGeometry(2.8,5.6),new T.MeshBasicMaterial({map:st,color:0,transparent:true,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.06;car.add(blob);
const skid=new T.InstancedMesh(new T.PlaneGeometry(.3,1),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.45,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),800),o=new T.Object3D();let si=0;skid.count=0;skid.frustumCulled=false;sc.add(skid);
const still=g=>{g.updateMatrixWorld(true);g.traverse(m=>{m.matrixAutoUpdate=false})};
load('track').then(async t=>{
t.traverse(m=>{if(!m.isMesh)return;const o=m.material;m.userData.mat=o.name;m.material=new T.MeshBasicMaterial({map:o.map,color:o.color,side:T.DoubleSide,alphaTest:o.transparent||o.alphaTest?.3:0});if(/^(Drift_Track_Albedo|Kerb)$/.test(o.name))road.push(m)});sc.add(t);still(t);t.userData.water=findWater(t);sc.add(dropPts);
await setCar(cid);
built[0]=t;t.userData.road=road.slice();t.userData.start={...START};applyTier(gmode?gmode-1:FIRST);await setLevel(0);$('go').disabled=false;$('go').textContent='BOSHLASH';requestAnimationFrame(loop)}).catch(e=>{$('go').textContent='Yuklanmadi, sahifani yangilang';$('v').textContent='Model yuklanmadi: '+e.message;console.error(e)});
const CARS=[['bomex','Supra MK IV',0],['gr','GR Supra HKS',0],['targa','Supra A80 Targa',-Math.PI/2],['evo','Lancer Evo IX',0],['s14','Silvia S14',0],['gtr','Skyline GT-R R34',0],['amg','Mercedes-AMG GT3',0],['lambo','Lamborghini Aventador',0],['m4','BMW M4 CSL',0],['porsche','Porsche 992 GT3 R',0],['race01','Race Car 01',0]];
let cid='bomex',carJob=0;try{cid=localStorage.getItem('car')||cid}catch(e){}if(!CARS.some(c=>c[0]==cid))cid='bomex';
let shown='';
async function setCar(k,keepLook){const job=++carJob;$('cn').textContent='Yuklanmoqda…';let g;try{g=await getCar(k)}catch(e){console.error(e);if(job==carJob)$('cn').textContent='Mashina yuklanmadi, qayta bosing';return}if(job!=carJob)return;
cid=k;if(!keepLook)look=styleOf(k);try{localStorage.setItem('car',k)}catch(e){}body.clear();const c=g.clone();lookTrash.forEach(x=>x.dispose());lookTrash=[];dress(c,styleOf(k),lookTrash,myTag());plusLook();c.traverse(m=>{if(m.isMesh)m.receiveShadow=true});body.add(c);garUI();showCar();wheels.length=0;wheels.push(...carWheels(c));
$('cn').textContent=CARS.find(x=>x[0]==k)[1]+' ('+SPEC[k].n+')';document.querySelectorAll('#gar button').forEach((b,j)=>b.classList.toggle('sel',CARS[j][0]==k))}
for(const[k,n]of CARS){const b=document.createElement('button');b.className='b lv';b.textContent=n;b.style.setProperty('--i','url(img/'+k+'.webp)');b.dataset.c=k;b.onclick=()=>carOpen(k)?setCar(k):carLock(k);$('gar').appendChild(b)}
const sun2=new T.DirectionalLight(0xfff2dd,.8);sun2.castShadow=true;sun2.shadow.mapSize.set(1024,1024);Object.assign(sun2.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sc.add(sun2,sun2.target);
head.position.set(0,.75,1.8);head.target.position.set(0,-.4,20);car.add(head,head.target);
const catcher=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.4}));catcher.rotation.x=-Math.PI/2;catcher.position.y=.07;catcher.receiveShadow=true;sc.add(catcher);rd.shadowMap.enabled=true;
sc.add(grass,flakes,birds,flies,hills);
const wheel3d=new T.Mesh(new T.TorusGeometry(.13,.018,8,24),new T.MeshBasicMaterial({color:0x111111}));wheel3d.position.set(-.38,.88,.3);wheel3d.visible=false;car.add(wheel3d);
const LV=[{n:'Drift Tracks',d:'Qisqa, texnik',sky:0xa9c8e8},
{n:'Sakura yo’li',d:'Uzun halqa, ~3 km',sky:0xf2b8b0,g:0x4d7a3a,t:0xff9ec4,r:[300,420,250,380,200,330,440,270,390,230,360,210]},
{n:'Tungi shahar',d:'Juda uzun, ~4 km',sky:0x0b1030,g:0x2b3350,t:0x31e0ff,r:[520,380,560,300,480,590,340,500,280,450,600,360,540,320]},
{n:'O’rmon halqasi',d:'Ho’l yo’l, tuman, ~3 km',sky:0xaebfb8,g:0x24391c,t:0x3f6b2a,f:1,r:[340,360,220,200,390,420,300,180,260,400,330,240]},
{n:'Shahar',d:'Katta, tekis shahar',sky:0x9fb4cc,g:0x56604f,city:1},
{n:'Drift Ring',d:'Haqiqiy 3D poyga halqasi',sky:0xc9a47a,off:1},
{n:'Mashq maydoni',d:'Donut va sakkiz uchun ochiq maydon',sky:0xb7cfe6,pad:1},
{n:'Qishki yo’l',d:'Qor va muz, juda sirpanchiq',sky:0xb9cadc,g:0xbccad8,t:0xffffff,sn:1,r:[300,350,270,330,240,310,370,290,220,300,360,260]},
{n:'Tog’ yo’li',d:'Serpantin: pastga qarab drift, ~3 km',sky:0xb9cbe0,g:0x4a6b38,t:0x5f8a40,mt:1,f:1,p:[[-150,240],[0,250],[150,238],[208,200],[150,160],[0,166],[-150,156],[-208,118],[-150,80],[0,74],[150,80],[208,40],[150,0],[0,6],[-150,-4],[-208,-42],[-150,-80],[0,-78],[150,-86],[250,-92],[300,-20],[302,80],[296,190],[250,290],[150,330],[0,338],[-120,332],[-205,300],[-212,256]]}];
// salon kamerasi: past yoki chap rulli mashinalar uchun ko'z joyi
const EYE={amg:[.38,.95,-.35],lambo:[.36,.84,.1],m4:[.36,1.05,-.2],porsche:[.36,.9,-.05],race01:[.34,.87,.1]};
let lvl=0,net=null;const others=new Map(),built=[];
const sky=new T.Mesh(new T.SphereGeometry(550,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{c:{value:new T.Color()},k:{value:0},t:{value:0},nt:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 c;uniform float k,t,nt;varying vec3 d;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(d);float h=max(n.y,0.),s=max(dot(n,normalize(vec3(-.5,.3,.8))),0.);vec3 o=mix(c,c*vec3(.3,.45,.8),sqrt(h));
o+=vec3(1.,.6,.3)*(pow(s,300.)+pow(s,12.)*.22)*(1.-nt);
if(k>.5&&n.y>.02){vec2 p=n.xz/(n.y+.12)*1.4+t*.012;float a=ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*8.7)*.08;a=smoothstep(.48,.78,a)*smoothstep(.02,.22,n.y);
o=mix(o,mix(vec3(1.,.93,.88),c*.8,.35)*(1.-.85*nt),a*.75);}
if(nt>.5&&h>.05){vec2 q=n.xz/(n.y+.3)*90.;float r=h2(floor(q));o+=step(.992,r)*smoothstep(.45,.0,length(fract(q)-.5))*.9;}
gl_FragColor=vec4(o,1.);}`}));sky.visible=false;sky.renderOrder=1;sc.add(sky);
const ringC=L=>new T.CatmullRomCurve3(L.p?L.p.map(([x,z])=>V(x,0,z)):L.r.map((r,i)=>V(Math.cos(i/L.r.length*6.283)*r,0,Math.sin(i/L.r.length*6.283)*r)),true);
function make(L){const g=new T.Group(),C=ringC(L),M=L.mt?1400:700;C.arcLengthDivisions=600;
const strip=(a,b,y,col)=>{const p=[],c=[],ix=[];for(let i=0;i<=M;i++){const u=i%M/M,q=C.getPointAt(u),t=C.getTangentAt(u),k=new T.Color(col(i)).convertSRGBToLinear();const cn=L.mt&&b-a>5?7:2;for(let e=0;e<cn;e++){const w=a+(b-a)*e/(cn-1);p.push(q.x-t.z*w,y,q.z+t.x*w);c.push(k.r,k.g,k.b);if(i<M&&e<cn-1){const v=i*cn+e;ix.push(v,v+1,v+cn,v+1,v+cn+1,v+cn)}}}
const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(c,3));G.setIndex(ix);const m=new T.Mesh(G,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));g.add(m);return m};
const k=i=>i%4<2?0xd8303a:0xeeeeee;g.userData.road=[strip(-9,9,0,()=>L.sn?0x6c7d90:0x3b3d46),strip(-10.5,-9,.01,k),strip(9,10.5,.01,k)];if(L.f){strip(-.45,-.2,.02,()=>0xe0b020);strip(.2,.45,.02,()=>0xe0b020);}else strip(-.2,.2,.02,i=>i%6<3?0xffd23f:L.sn?0x6c7d90:0x3b3d46);
const floor=new T.Mesh(new T.PlaneGeometry(1600,1600,L.mt?200:1,L.mt?200:1),new T.MeshBasicMaterial({color:new T.Color(L.g).convertSRGBToLinear()}));floor.rotation.x=-Math.PI/2;floor.position.y=L.mt?-.2:-.06;g.add(floor);if(L.mt)g.traverse(m=>{m.frustumCulled=false});
const q=C.getPointAt(0),t=C.getTangentAt(0);g.userData.start={x:q.x,z:q.z,h:Math.atan2(t.x,t.z)};return g}
function addScript(src){return new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();no(Error(src))};document.head.appendChild(e)})}
let want=0;const jobs={};
function loadMap(i){const L=LV[i],id=L.glb||'city';return jobs[i]||(jobs[i]=(async()=>{if(id=='city'){if(!window.CITY)await addScript('city.js');(window.M=window.M||{}).city=window.CITY}const g=await load(id);
const r=[];g.traverse(m=>{if(!m.isMesh)return;const o=m.material;m.userData.mat=o.name;m.material=new T.MeshBasicMaterial({map:o.map,color:o.color,side:T.DoubleSide,alphaTest:o.transparent||o.alphaTest?.3:0});if(L.glb?/asphalt/i.test(o.name):/Lane|Middle|Asphalt|Crossing|Arrow/.test(o.name))r.push(m)});
if(L.glb)for(const m of r)Object.assign(m.material,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});sc.add(g);still(g);let start={x:-13.4,z:22.7,h:2.698};
if(L.glb){const P=r[0].geometry.attributes.position,I=r[0].geometry.index,a=V(0,0,0),b=V(0,0,0),c=V(0,0,0);let best=0;for(let k=0;k<I.count;k+=3){[a,b,c].forEach((v,j)=>v.fromBufferAttribute(P,I.getX(k+j)).applyMatrix4(r[0].matrixWorld));for(const[u,v]of[[a,b],[b,c],[c,a]]){const l=Math.hypot(v.x-u.x,v.z-u.z);if(l>best&&l<60){best=l;start={x:(a.x+b.x+c.x)/3,z:(a.z+b.z+c.z)/3,h:Math.atan2(v.x-u.x,v.z-u.z)}}}}}
g.userData={road:r,start,water:findWater(g)};g.visible=false;built[i]=g})().catch(e=>{delete jobs[i];throw e}))}
// startda eng uzun ochiq yo'l tomonga qaratish
function aim(){let best=-1,h=START.h;for(let a=0;a<6.28;a+=.035){let d=0;const s=Math.sin(a),c=Math.cos(a);while(d<400&&onRoad(START.x+s*d+c*1.5,START.z+c*d-s*1.5)&&onRoad(START.x+s*d-c*1.5,START.z+c*d+s*1.5))d+=1;if(d>best){best=d;h=a}}START.h=h}
async function setLevel(i){if(LV[i].off)i=0;want=i;if((LV[i].city||LV[i].glb)&&!built[i]){$('go').disabled=true;$('go').textContent='Map yuklanmoqda…';try{await loadMap(i)}catch(e){console.error(e);$('ns').textContent='Map yuklanmadi, qayta bosing.';return}finally{$('go').disabled=false;$('go').textContent='BOSHLASH'}if(want!=i)return}
lvl=i;built.forEach(g=>g&&(g.visible=false));const L=LV[i];if(!built[i]){built[i]=L.pad?makePad():make(L);sc.add(built[i]);still(built[i])}built[i].visible=true;
road.length=0;road.push(...built[i].userData.road);Object.assign(START,built[i].userData.start);sc.background.set(L.sky);sc.fog.color.set(L.sky);bake();if((L.city||L.glb)&&!built[i].userData.aimed){built[i].userData.aimed=1;aim();built[i].userData.start={...START}}buildScenery(i);buildWorld(i);clearStart(i);worldTick();skid.count=si=0;score=0;$('ns').textContent='';reset();applyTier(tier);Q.clear();
document.querySelectorAll('#lv .lv').forEach((b,j)=>b.classList.toggle('sel',j==i))}
LV.forEach((L,i)=>{const b=document.createElement('button');b.className='b lv'+(i?'':' sel');if(L.off)b.style.display='none';b.innerHTML='<i data-lucide="map"></i> <b>'+L.n+'</b><br><small>'+L.d+'</small>';b.style.setProperty('--i','linear-gradient(#0000 40%,#000b),url(img/map'+i+'.webp)');b.onclick=()=>{if(built[0])setLevel(i)};$('lv').appendChild(b)});
document.querySelectorAll('#gq button').forEach((b,i)=>b.onclick=()=>setGfxMode(i));try{gmode=Math.min(3,Math.max(0,+localStorage.getItem('gfx')||0))}catch(e){}
$('rnd').onclick=()=>{$('rid').value=Math.random().toString(36).slice(2,8);if(!window.claude&&!APP&&location.protocol.startsWith('http'))$('ip').value=location.host;if(APP&&!$('ip').value.trim()){$('rooms').textContent='Server topilmadi. Kompyuterda yoki Termux da npm start qiling, manzilini yozing (masalan 192.168.1.5:3000).';lanSeen='';return}$('go').click()};
const ready=window.claude?claude.use('room').catch(()=>null):Promise.resolve(null);
const clean=t=>String(t||'').replace(/[^a-z0-9]/g,'').slice(0,12),nm=t=>String(t||'').slice(0,14)||'O’yinchi';
try{$('nick').value=localStorage.getItem('nick')||''}catch(e){}
let lobby=null,join=0,retry=0;
ready.then(r=>{lobby=r;if(!r){if(window.claude)$('rooms').textContent='Multiplayer bu ko’rinishda ishlamaydi. Akkauntga kirib, sahifani oching.';else if(!APP&&!location.protocol.startsWith('http'))$('rooms').textContent='Multiplayer uchun serverni ishga tushiring: npm start';return}
r.onPeers(ch=>{const m=new Map();for(const p of ch.peers){const d=p.presence||{},id=clean(d.g);if(p.sameTab||!id)continue;const x=m.get(id)||{n:0,l:LV[d.l]?d.l:0,who:nm(d.n)};x.n++;m.set(id,x)}
const box=$('rooms');box.textContent=m.size?'':'Hozircha yo’q. Xona yaratish ni bosing.';
for(const[id,x]of m){const b=document.createElement('button');b.className='b';b.textContent=x.who+' · '+LV[x.l].n+' · '+x.n+' kishi';b.onclick=async()=>{$('rid').value=id;if(built[0]){await setLevel(x.l);$('go').click()}};box.appendChild(b)}},()=>{$('rooms').textContent='Xonalar ro’yxati ulanmadi.'})});
function remove(k){const g=others.get(k);if(g){sc.remove(g);others.delete(k);g.userData.trash.forEach(x=>x.dispose())}}
function drop(){join++;raceQuit();gmQuit();clearTimeout(retry);if(net)net.leave().catch(()=>{});net=null;[...others.keys()].forEach(remove);$('sb').textContent='';if(lobby)lobby.presence({g:null}).catch(()=>{})}
function makeCar(k,name,model,u,num){let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))%360;const col=new T.Color().setHSL(h/360,.85,.5),g=new T.Group(),trash=g.userData.trash=[],bm=new T.MeshLambertMaterial({color:col}),box=new T.Mesh(new T.BoxGeometry(2,1,4.4),bm);trash.push(bm,box.geometry);box.position.y=.7;g.add(box);g.userData.k=model;
friendCar(model).then(p=>{const c=dress(p.clone(),u,trash,{n:name,nu:tagNu(num)});g.remove(box);g.add(c);g.userData.wheels=carWheels(c)}).catch(()=>{});
const cv=document.createElement('canvas');cv.width=256;cv.height=48;const x=cv.getContext('2d');x.fillStyle='#000a';x.fillRect(0,0,256,48);x.fillStyle='#fff';x.font='bold 28px system-ui';x.textAlign='center';x.fillText(name,128,34);
const tx=new T.CanvasTexture(cv),t=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false}));trash.push(tx,t.material);t.scale.set(4,.75,1);t.position.y=2.6;g.add(t);return g}
function peers(ch){for(const p of ch.left)remove(p.peer);
for(const p of ch.peers){const d=p.presence;if(p.sameTab||!d||!Array.isArray(d.p)||d.p.length!=3||!d.p.every(Number.isFinite))continue;let g=others.get(p.peer);const mk=SPEC[d.k]?d.k:'bomex',u=okStyle(d.u);if(g&&(g.userData.k!=mk||g.userData.u!=u.join()||g.userData.n!=nm(d.n)||g.userData.nu!=tagNu(d.nu))){remove(p.peer);g=null}
if(!g){if(others.size>=7)continue;g=makeCar(p.peer,nm(d.n),mk,u,d.nu);g.userData.nu=tagNu(d.nu);g.userData.u=u.join();g.position.set(d.p[0],0,d.p[1]);g.rotation.y=d.p[2];others.set(p.peer,g);sc.add(g)}
Object.assign(g.userData,{to:d.p,n:nm(d.n),s:(+d.s||0)+(+d.c||0),b:!!d.b,y:Math.max(-3,Math.min(9,+d.y||0))});g.visible=d.l===lvl}}
function board(){if(!net)return;if(gm){$('sb').textContent=gmText();return}const a=[{n:nm($('nick').value)+' (siz)',s:score+Math.round(combo)},...[...others.values()].map(g=>g.userData)].sort((x,y)=>y.s-x.s);
$('sb').textContent='Xona: '+$('rid').value+'\n'+a.map((x,i)=>i+1+'. '+x.n+'  '+x.s).join('\n')}
$('go').onclick=async()=>{if($('go').disabled)return;const id=clean($('rid').value.toLowerCase());$('rid').value=id;try{localStorage.setItem('nick',$('nick').value)}catch(e){}
drop();const me=join;if(id&&lobby){const p=lobby.peers().find(p=>!p.sameTab&&p.presence&&p.presence.g===id),l=p&&p.presence.l;if(LV[l]&&l!==lvl)await setLevel(l);if(me!=join)return}$('st').hidden=true;$('p').hidden=true;clearKeys();score=0;done={};reset();$('go').blur();$('ns').textContent='';if(id)connect(id,me,true)};
async function connect(id,me,first){$('sb').textContent=first?'Xonaga ulanmoqda…':'Aloqa uzildi, qayta ulanmoqda…';const ip=$('ip').value.trim(),again=()=>{if(me!=join)return;net=null;raceQuit();gmQuit();[...others.keys()].forEach(remove);$('sb').textContent='Aloqa uzildi, qayta ulanmoqda…';retry=setTimeout(()=>connect(id,me,false),2500)};
try{const r=ip?wsRoom(wsUrl(ip)):await ready;if(!r)throw Error('server yo’q');const n=await r.join('drift-'+id);if(me!=join){n.leave();return}
if(first&&n.level!=null&&n.level!==lvl){$('sb').textContent='Map yuklanmoqda…';await setLevel(n.level);if(me!=join){n.leave();return}}
net=n;if(n.onRace){n.onRace(raceMsg);n.onX(xMsg)}if(first){pos.x+=(Math.random()-.5)*6;pos.z+=(Math.random()-.5)*6}net.onPeers(peers,again);if(!ip)r.presence({g:id,l:lvl,n:$('nick').value.slice(0,14)}).catch(()=>{});board()}catch(e){if(me!=join)return;if(first)$('sb').textContent=/to’la/.test(e.message)?e.message:'Multiplayer ulanmadi: server manzilini tekshiring';else again()}}
document.addEventListener('change',e=>e.target.blur());$('home').onclick=()=>{drop();clearKeys();frozen=false;$('p').hidden=true;$('st').hidden=false};
document.querySelectorAll('nav [data-t]').forEach((b,i,a)=>b.onclick=()=>{gtab=i;look=styleOf(cid);garUI();if(built[0])showCar();a.forEach(x=>x.classList.toggle('sel',x==b));document.querySelectorAll('#st section').forEach((x,j)=>x.hidden=i!=j)});
$('ip').value=APP?localStorage.getItem('srv')||'':location.protocol.startsWith('http')&&!window.claude?location.host:'';if(APP)$('ip').addEventListener('change',()=>localStorage.setItem('srv',$('ip').value.trim()));lanTick();
if(window.claude){$('ip').hidden=true;$('ip').parentNode.previousSibling.textContent=''}
if(window.lucide)lucide.createIcons();
function driftStep(s,i,c,dt){const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),sp=Math.hypot(s.u,s.v),beta=sp>2?Math.atan2(s.v,Math.abs(s.u)):0;
const X=s.x||(s.x={}),ez=(v,t,k)=>(v||0)+(t-(v||0))*(1-Math.exp(-k*dt)),A=c.mode==2?0:(c.asst??.6)*(c.mode?1:1.25);
s.thr+=(i.gas-s.thr)*Math.min(1,dt*(i.gas>s.thr?6:5));
// klaviatura: qisqa bosish kichik burilish, ushlab turilsa to'liq; qo'yib yuborilsa ravon qaytadi
if(i.dig){if(i.turn){X.h=X.hd==i.turn?(X.h||0)+dt:0;X.hd=i.turn;const q=(1.6+6*Math.min(1,X.h/.35)+(i.turn*s.in<0?5:0))*dt;s.in+=cl(i.turn-s.in,-q,q)}else{X.h=0;X.hd=0;s.in=ez(s.in,0,6)}}
else s.in+=(i.turn-s.in)*Math.min(1,dt*(i.turn*s.in<0?16:11));
X.hb=ez(X.hb,i.hand?1:0,i.hand?25:7);
const dir=Math.sign(i.turn);if(dir&&s.dir&&dir!=s.dir&&sp>13)s.flick=.4;if(dir)s.dir=dir;s.flick=Math.max(0,s.flick-dt);
if(i.kick&&!s.prev)s.kt=.45;s.prev=i.kick;s.kt=Math.max(0,s.kt-dt);
const lock=c.lock*Math.PI/180,m=cl((Math.abs(beta)-.08)/.25,0,1),sc=1/(1+Math.max(0,sp-12)*.045);
const help=[.9,.65,0][c.mode];X.cs=ez(X.cs,s.u>0?beta*help:0,14);s.d=cl(s.in*lock*cl((sc+(1-sc)*m)*c.sens,0,1)+X.cs,-lock,lock);
const lim=[0,13,23,34,46,60],gm=[1.2,1,.82,.66,.52],K=c.car||{p:1,g:1,m:1,L:2.6,awd:0};let g=0;
if(c.manual)g=s.gear-1;else{while(g<4&&sp*c.final>lim[g+1])g++;s.gear=g+1}
s.rpm=cl(sp*c.final/lim[g+1],.12,1);const tq=c.manual?(s.rpm>.98?.05:.55+.6*Math.sin(Math.PI*cl(s.rpm,.15,.85))):1;
s.heat=cl((s.heat??.45)+((Math.abs(beta)>.2&&sp>8?.09:0)+(i.hand&&sp>5?.1:0)-.035*(s.heat??.45))*dt,0,1.3);
s.wear=cl((s.wear||0)+(Math.abs(beta)>.2&&sp>8?.0015*(1+s.heat):0)*dt,0,.3);
const tire=(s.heat<.35?.9+s.heat*.29:s.heat>.85?1-(s.heat-.85)*.35:1)*(1-s.wear*.4),surf=(c.surf||1)*tire*(1-.0022*Math.min(30,Math.abs(s.ay||0)));
X.lk=(Math.abs(beta)>.3||i.hand&&i.turn)&&sp>8?1.1:Math.max(0,(X.lk||0)-dt);const awd=K.awd*(i.hand||s.kt||s.flick?0:Math.abs(beta)>.15?.35:X.lk&&A&&i.turn?.1:1); // AWD: qo'l tormozi va clutch kick old g'ildirakni ajratadi
const top=58/c.final+(c.nos?11:0);let drive=Math.min(1,c.nr??1)*(s.u>-.5?s.thr*11.5*c.power*K.p/K.m*tq*c.final*gm[g]*cl((top-s.u)/8,0,1)*(s.kt?1.35:1)*(c.nos?1.55:1):s.thr*14);
const load=cl(s.ax*.007,-.08,.08),wf=.5-load,muF=(c.nf??1)*surf*K.g*c.gf*(1+.06*c.bal)*(1+.015*(3-Math.abs(c.camber-3))),muR=(c.nr??1)*surf*K.g*c.gr*(K.gr||1)*(1-.06*c.bal);
// vazn ko'chishi: kuzov kechikib og'adi, shu payt orqa shina bo'shashadi (feint va transition shundan ishlaydi)
const rh=c.rh||0,psi=(c.psi??30)-30,rc=(c.rcam??1)-1,want=cl((s.ay||0)*.05,-1,1);s.roll=(s.roll||0)+(want-(s.roll||0))*Math.min(1,dt*(5+2*c.bal-1.5*rh));
let rear=(1-.12*Math.abs(want-s.roll)*(1+.4*rh)*(c.mode?1:.5))*(1-.006*psi)*(1-.012*rc*rc)*(rh<0&&(c.surf||1)<.7?1+.15*rh:1)*muR*Math.sqrt(1-.62*Math.pow(cl(drive*(1-awd)/12,0,1),2));
rear*=1-(K.awd?.74:.64)*X.hb;rear*=1-.45*Math.min(1,s.kt/.15);rear*=1-(A?.2:.28)*Math.min(1,s.flick/.2);if(c.mode==0&&!i.hand&&!s.kt)rear*=1.06;if(A&&K.awd&&X.lk&&i.turn&&Math.abs(beta)<.35)rear*=.72;rear*=1-.3*s.thr*cl((Math.abs(beta)-.2)/.2,0,1)*Math.abs(s.in);
const sat=a=>{const x=a/.14;return Math.abs(x)<1?x:Math.sign(x)*(1-Math.min(.16,(Math.abs(x)-1)*.05))};
const u=Math.max(Math.abs(s.u),3),sg=s.u<0?-1:1;
const Ff=-muF*24*wf*sat(Math.atan2(s.v+K.L/2*s.w,u)-s.d*sg),Fr=-rear*24*(1-wf)*sat(Math.atan2(s.v-K.L/2*s.w,u));
let ax=drive-Ff*Math.sin(s.d)*.5,ay=Ff*Math.cos(s.d)+Fr,dw=K.L/2*(Ff*Math.cos(s.d)-Fr)/(1.9*K.m*(K.L/2.6)**2)-s.w*(.9+awd*.8);
if(i.brake&&(c.nf??1)+(c.nr??1)>.05){if(s.u>.4)ax-=i.brake*24*(K.b||1);else if(s.u>-12)ax-=i.brake*8}
if(i.hand&&Math.abs(s.u)>.3)ax-=Math.sign(s.u)*6;if(i.brake&&s.u>8)dw*=1+(1-c.bias)*.5;
ax-=s.u*((s.thr?.07:.3)-.001*psi);
// burchak yordamchisi: gaz burchakni kengaytiradi, qo'yilsa torayadi, aylanib ketish oldidan muloyim qaytaradi
if(A&&s.u>-2){const ab=Math.abs(beta),sb=Math.sign(beta),e=cl((ab-.16)/.24,0,1)*cl((sp-6)/4,0,1)*Math.min(1,(c.nf??1)+(c.nr??1)),into=-s.in*sb,tg=cl(.36+.32*s.thr+(into>0?.2:.75)*into,-.25,.95),bd=ay*Math.cos(beta)/Math.max(sp,6)-s.w;
X.tg=e>0?ez(X.tg??ab,tg,2.2):ab;dw+=A*e*((beta-sb*X.tg)*(i.hand?4:13)+bd*(i.hand?2:5.5));
if(ab>.85)dw+=(beta-sb*.85)*A*34+(bd*sb>0?bd*A*5:0);
const mw=2.1+(i.hand?1:0);if(sp>9&&Math.abs(s.w)>mw)dw-=(s.w-Math.sign(s.w)*mw)*A*9}
const k=cl((sp-3)/4,0,1);dw=dw*k+(s.u*Math.tan(s.d)/K.L-s.w)*10*(1-k);ay=ay*k-s.v*8*(1-k);
s.w+=dw*dt;s.ax=ax;s.ay=ay;return{ax,ay,beta}}
const SPEC={bomex:{n:'barqaror',p:1.05,g:1.02,m:1.05,L:2.65,awd:0},gr:{n:'chaqqon',p:1.1,g:1.05,m:1,L:2.47,awd:0},targa:{n:'og’ir, silliq',p:1,g:1,m:1.12,L:2.65,awd:0},evo:{n:'AWD, yopishqoq',p:1,g:1.03,m:1,L:2.62,awd:.5},s14:{n:'yengil, sirpanchiq',p:.92,g:.95,m:.86,L:2.52,awd:0},gtr:{n:'AWD, kuchli',p:1.15,g:1.05,m:1.15,L:2.67,awd:.4},amg:{n:'GT3, barqaror',p:1.2,g:1.06,m:1.12,L:2.63,awd:0},lambo:{n:'V12, AWD',p:1.32,g:1.05,m:1.18,L:2.7,awd:.35},m4:{n:'kuchli, drift uchun',p:1.2,g:1,m:1.1,L:2.75,awd:0},porsche:{n:'orqa motorli, chaqqon',p:1.15,g:1.07,m:1,L:2.51,awd:0},race01:{n:'yengil poyga mashinasi',p:1.22,g:1.07,m:.95,L:2.55,awd:0}};
let acct={},gotMail=[];try{acct=JSON.parse(localStorage.getItem('acct'))||{}}catch(e){}const rich=()=>!!(acct.inf||acct.uncle),money=()=>rich()?'∞':coins;
let heat=.45,wear=0,ayp=0,rpm=0,coins=0,up=0,ghostT=0,rec=[],gbest=null,done={},lapLen=0,lapFar=false,didClip=false;
// ekrandagi xabar: muhimrog'i ustun turadi
function say(t,s,p=1){if(tipT>0&&p<tipP)return;tip=t;tipT=s;tipP=p}
try{const d=JSON.parse(localStorage.getItem('career'))||{};coins=+d.coins||0;up=Math.min(3,+d.up||0);if(Array.isArray(d.got))gotMail=d.got}catch(e){}
const keep=()=>{try{localStorage.setItem('career',JSON.stringify({coins,up,got:gotMail}))}catch(e){}};
const MS=[['1000 ochko to’plang',()=>score>=1000,100],['Bitta kombo 600+',()=>combo>600,150],['CLIP qiling',()=>didClip,80],['Tandem drift',()=>tandem,200],['150 km/soat',()=>vel.length()>41.7,80]];
let tandem=false;
const RN=700,rp=new Float32Array(RN*3).map((_,i)=>i%3==1?Math.random()*12:(Math.random()-.5)*40),rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));
const rain=new T.Points(rg,new T.PointsMaterial({color:0xaac8ff,size:.09,transparent:true,opacity:.7}));rain.frustumCulled=false;rain.visible=false;sc.add(rain);
let lapKey='';
// Drift bosqichlari: kirish usuli, transition va xato tahlili
const ph={on:0,t:0,side:0,link:0,lt:9,off:9,push:0,bog:0};
function spinWhy(){return ph.lt<1?'Keskin otib yubordi: transitionda gazni qo’yib, rulni ertaroq qaytaring':ph.t<1.2?'Kirishda aylandi: qo’l tormozini qisqaroq bosing, darrov teskari rul bering':'Aylanib ketdi: burchak katta, gazni kamaytirib teskari rul bering'}
function coach(dt,sp,beta,spin,off,i){ph.lt+=dt;ph.t+=dt;ph.h=i.hand?.7:(ph.h||0)-dt;const a=Math.abs(beta),sd=Math.sign(beta);
if(drifting&&!spin&&!off){if(ph.off>1.2){ph.t=ph.link=0;ph.side=sd;if(sp>10)say(ph.h>0?'Handbrake kirish':kt?'Clutch kick kirish':flick?'Feint kirish':'Power-over kirish',.9,1)}
else if(sd!=ph.side){ph.side=sd;ph.lt=0;ph.link++;combo+=40*Math.min(5,ph.link);say('TRANSITION ×'+ph.link+' +'+40*Math.min(5,ph.link),1,2)}ph.off=0;hold=1.2}else ph.off+=dt;
ph.push=!off&&sp>17&&a<.07&&Math.abs(steer)>.9&&!i.hand?ph.push+dt:0;if(ph.push>.9){say('Old g’ildirak sirpanyapti: gazni qo’yib vaznni oldinga o’tkazing yoki qo’l tormozini bosing',2.5,1);ph.push=-4}
ph.bog=drifting&&sp<10.5&&i.gas?ph.bog+dt:0;if(ph.bog>.7){say('Tezlik tushyapti: burchakni kichraytiring yoki clutch kick (E) qiling',2.5,1);ph.bog=-4}}
function extras(dt,sp,off){
// tandem va to'qnashuv
tandem=false;for(const g of others.values()){if(!g.visible)continue;const dx=pos.x-g.position.x,dz=pos.z-g.position.z,d=Math.hypot(dx,dz);
if(d<12&&drifting){tandem=true;combo+=sp*dt*8}if(d<2.6&&d>.01&&!sink){const u=g.userData,a=dx/d,b=dz/d;pos.x+=a*(2.6-d);pos.z+=b*(2.6-d);const n=(vel.x-(u.vx||0))*a+(vel.z-(u.vz||0))*b;if(n<0){hitSound(-n);damage(-n,Math.sign(a*Math.cos(hd)-b*Math.sin(hd))||1);vel.x-=1.3*n*a;vel.z-=1.3*n*b;yaw+=Math.max(-1.2,Math.min(1.2,(a*Math.cos(hd)-b*Math.sin(hd))*n*.08))}}}
if(tandem)say('TANDEM!',.2,1);
// ghost
if(lapKey!=lvl+':'+START.x){lapKey=lvl+':'+START.x;newLap();try{gbest=JSON.parse(localStorage.getItem('ghost'+lvl));if(!Array.isArray(gbest)||!gbest.every(p=>Array.isArray(p)&&p.length==3&&p.every(Number.isFinite)))gbest=null}catch(e){gbest=null}}
const far=Math.hypot(pos.x-START.x,pos.z-START.z);lapLen+=sp*dt;if(sp>1||rec.length){ghostT+=dt;while(rec.length<ghostT*10&&rec.length<9000)rec.push([+pos.x.toFixed(1),+pos.z.toFixed(1),+hd.toFixed(2)])}
if(far>60)lapFar=true;if(lapFar&&far<14&&lapLen>300&&Math.cos(hd-START.h)>.3){const fast=ghostT>12&&rec.length<9000&&(!gbest||rec.length<gbest.length);if(fast){gbest=rec;try{localStorage.setItem('ghost'+lvl,JSON.stringify(rec))}catch(e){}}say((fast?'Eng yaxshi aylanish: ':'Aylanish: ')+ghostT.toFixed(1)+' s',3,2);telLap(ghostT);plusLap(ghostT);newLap()}

// missiyalar
MS.forEach((m,j)=>{if(!done[j]&&m[1]()){done[j]=1;earn(m[2],m[2]);buyLabel();say('Missiya bajarildi: '+m[0]+' +'+m[2]+' tanga',3,2)}});
// bordyur silkinishi
rain.visible=$('rain').checked;if(rain.visible){for(let i=0;i<RN*3;i+=3){rp[i+1]-=18*dt;if(rp[i+1]<0){rp[i+1]=12;rp[i]=(Math.random()-.5)*40;rp[i+2]=(Math.random()-.5)*40}}rg.attributes.position.needsUpdate=true;rain.position.set(pos.x,0,pos.z)}
if(n%6==0)$('tel').textContent='Gaz    '+'▮'.repeat(Math.round(thr*8))+'\nTormoz '+'▮'.repeat(Math.round(pad().brake*8))+'\nShina '+Math.round(heat*100)+'° · '+Math.round(100-wear*100)+'%\n'+money()+' tanga · dvigatel '+up+'/3'+(dmg>.01?'\nShikast '+Math.round(dmg*100)+'%':'')+(tandem?'\nTANDEM':'')}
function night(){const nt=dayK=dayNow(),k=1-.7*nt,D=lvl==2?1:nt,dark=D>.5,mix2=(a,b)=>a+(b-a)*D;for(const g of built)if(g)g.traverse(o=>{const m=o.material;if(o.isMesh&&m&&m.color&&!m.isShaderMaterial&&!m.isMeshStandardMaterial){m.userData.c=m.userData.c||m.color.clone();m.color.copy(m.userData.c).multiplyScalar(k)}});
const c=new T.Color(LV[lvl].sky).lerp(new T.Color(0xff9a6a),2.4*nt*(1-nt)).lerp(new T.Color(0x0b1030),nt).getHex(),w=built[lvl]&&built[lvl].userData.water;sc.background.set(c);sc.fog.color.set(c);const u=sky.material.uniforms;u.c.value.set(c);u.nt.value=D;if(w){w.mat.uniforms.c.value.set(c);w.mat.uniforms.dk.value=k}
const kn=tier==2;hemi.intensity=kn?mix2(.62,.55):mix2(.9,.5);sun.intensity=kn?0:mix2(.9,.25);sun2.intensity=kn?mix2(1.55,.5):mix2(.8,.35);sun2.color.set(kn?(LV[lvl].glb?0xffcf98:0xffe3bd):0xfff2dd);if(kn)sun2.color.lerp(new T.Color(0x9fb6ff),D);beam.visible=dark&&!kn;head.visible=dark&&kn;WET.value=$('rain').checked?1:lvl==3?.55:0;sceneryLook(D,c)}
const beam=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),im=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const f=y/127,w=.16+.34*f,d=Math.abs((x-31.5)/64)/w,a=Math.max(0,1-d*d)*Math.pow(1-f,1.6)*Math.min(1,f*12);im.data.set([255,240,205,a*150],(y*64+x)*4)}g.putImageData(im,0,0);const m=new T.Mesh(new T.PlaneGeometry(14,24),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.material.map.flipY=false;m.material.map.needsUpdate=true;m.rotation.x=-Math.PI/2;m.rotation.z=Math.PI;m.position.set(0,.09,14);m.visible=false;const p=new T.Group();p.add(m);car.add(p);return m})();
function buyLabel(){const price=(up+1)*200;$('buy').textContent=up<3?'Dvigatel '+(up+1)+'/3: '+price+' tanga (sizda '+money()+')':'Dvigatel maksimal';$('buy').disabled=up>=3||!rich()&&coins<price}
$('buy').onclick=()=>{ecoBuy('p:eng');buyLabel()};buyLabel();
const shift=d=>{if(cfg.manual)gear=Math.max(1,Math.min(5,gear+d))};
const cfg={mode:1,sens:1};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('tune'))||{})}catch(e){}
document.querySelectorAll('[data-t]').forEach(e=>{const k=e.dataset.t;if(Number.isFinite(cfg[k]))e.value=cfg[k];cfg[k]=+e.value;e.oninput=()=>{cfg[k]=+e.value;save()}});
if(![0,1,2].includes(cfg.mode))cfg.mode=1;if(!(cfg.sens>=.6&&cfg.sens<=1.6))cfg.sens=1;$('man').checked=!!cfg.manual;$('man').onchange=()=>{cfg.manual=$('man').checked;document.body.classList.toggle('man',cfg.manual);save()};document.body.classList.toggle('man',!!cfg.manual);
function save(){try{localStorage.setItem('tune',JSON.stringify({...cfg,nos:undefined}))}catch(e){}}
$('mo').value=cfg.mode;$('mo').onchange=e=>{cfg.mode=+e.target.value;save()};$('sens').oninput=e=>{cfg.sens=+e.target.value;save()};$('sens').value=cfg.sens;
const tmp=V(0,0,0),K={},map={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
const names=['Orqadan','Uzoqdan','Salondan','Tepadan','Erkin'],orb={a:-1.2,e:.35,d:11,off:V(0,0,0)};
function cycle(){mode=(mode+1)%5;frozen=false;car.visible=true}
function menu(){$('p').hidden?openSet():closeSet()}
function clearKeys(){for(const k in K)K[k]=0}
$('bc').onclick=e=>{cycle();e.target.blur()};$('bp').onclick=e=>{menu();e.target.blur()};
// jismoniy tugma bo'yicha: rus, o'zbek kirill yoki boshqa tartibda ham ishlaydi
const code=e=>{const c=e.code||'';const k=/^Key[A-Z]$/.test(c)?c[3].toLowerCase():c=='Space'?' ':c.startsWith('Arrow')?c.toLowerCase():c=='Escape'?'escape':String(e.key||'').toLowerCase();return map[k]||k};
const playing=()=>$('st').hidden&&$('p').hidden,typing=e=>/^(text|number|search)$/.test(e.target.type||'');
addEventListener('keydown',e=>{if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;const k=code(e);if(playing()){K[k]=1;if(k==' '||e.code&&e.code.startsWith('Arrow'))e.preventDefault()}if(e.repeat||!$('st').hidden)return;
if(k=='p'||k=='escape')menu();if(!playing())return;if(k=='c')cycle();if(k=='f'&&mode==4)frozen=!frozen;if(k=='r'){if(race.lock)return;race.on?raceReset():reset()}plusKey(k);if(k=='x')shift(1);if(k=='z')shift(-1)});
addEventListener('keyup',e=>{K[code(e)]=0});addEventListener('blur',clearKeys);document.addEventListener('visibilitychange',()=>{clearKeys();Q.clear();wt=0});
document.querySelectorAll('#k button').forEach(b=>{if(b.dataset.g){b.onpointerdown=()=>shift(+b.dataset.g);return}b.onpointerdown=()=>{K[b.dataset.k]=1;if(navigator.vibrate&&cfg.vib)navigator.vibrate(8)};b.oncontextmenu=e=>e.preventDefault();b.onpointerup=b.onpointerleave=b.onpointercancel=()=>K[b.dataset.k]=0});
const el=rd.domElement,pts=new Map(),zoom=k=>orb.d=Math.max(3,Math.min(150,orb.d*k));
el.onpointerdown=e=>{pts.set(e.pointerId,e);el.setPointerCapture(e.pointerId)};
el.onpointerup=el.onpointercancel=e=>pts.delete(e.pointerId);
el.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p||mode!=4)return;
if(pts.size==1){orb.a-=(e.clientX-p.clientX)*.006;orb.e=Math.max(.03,Math.min(1.5,orb.e+(e.clientY-p.clientY)*.005))}
else{const q=[...pts.values()].find(q=>q.pointerId!=e.pointerId);zoom(Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)/(Math.hypot(e.clientX-q.clientX,e.clientY-q.clientY)||1))}
pts.set(e.pointerId,e)};
el.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9)},{passive:false});
$('q').oninput=e=>{scaleQ=+e.target.value;ratio=maxRatio();size();gfxLabel()};$('fov').oninput=e=>{cam.fov=+e.target.value;cam.updateProjectionMatrix()};
try{const v=localStorage.getItem('snd');$('snd').checked=v!=='0'}catch(e){$('snd').checked=true}$('snd').onchange=()=>{try{localStorage.setItem('snd',$('snd').checked?1:0)}catch(e){}soundOn()};addEventListener('pointerdown',soundOn);addEventListener('keydown',soundOn);
let tsteer=0,gp0=null,gprev=0;function rumble(p,ms){const v=cfg.vib&&gp0&&gp0.vibrationActuator;if(v&&v.playEffect)v.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,p),weakMagnitude:Math.min(1,p*.7)}).catch(()=>{})}
{const w=$('tw'),b=w.firstElementChild,mv=e=>{const r=w.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width*.38)));tsteer=Math.sign(x)*Math.pow(Math.abs(x),1.4);b.style.transform='rotate('+x*120+'deg)'},up=()=>{tsteer=0;b.style.transform=''};w.onpointerdown=e=>{w.setPointerCapture(e.pointerId);mv(e)};w.onpointermove=e=>{if(w.hasPointerCapture(e.pointerId))mv(e)};w.onpointerup=w.onpointercancel=w.onlostpointercapture=up}
function pad(){let g;try{g=[...navigator.getGamepads()].find(x=>x&&x.connected&&x.axes.length&&x.buttons.length>7)}catch(e){}const b=i=>{const v=g&&g.buttons[i]?g.buttons[i].value:0,z=i>5?cfg.adz:0;return v<=z?0:(v-z)/(1-z)},ax=g?g.axes[0]:0,am=Math.max(0,(Math.abs(ax)-cfg.dz)/(1-cfg.dz)),x=Math.sign(ax)*Math.pow(am,cfg.lin),hb=cfg.swh?1:0,cb=1-hb;gp0=g;
const ge=(b(5)>.5?1:0)-(b(4)>.5?1:0);if(ge&&ge!=gprev)shift(cfg.swg?-ge:ge);gprev=ge;
if(race.lock||plusLock())return{gas:0,brake:1,turn:0,hand:true,kick:0};return{gas:Math.max(K.w?1:0,b(7)),brake:Math.max(K.s?1:0,b(6)),turn:(K.a?1:0)-(K.d?1:0)-x-tsteer,dig:!x&&!tsteer,hand:K[' ']||b(hb)>.5,kick:K.e||b(cb)>.5,nitro:K.shift||K.n||b(2)>.5}}
const DUST=[0xb7a37a,0xb59a80,0x5a5f78,0x8f8060,0xb8b0a0,0xe0bd88,0xc4b590,0xf4f8ff,0x8f8060];let offT=0,stuckT=0,roll=0,sent=0,thr=0,ang=0,axp=0,flick=0,kt=0,dir=0,prev=0,gear=1,tip='',tipT=0,tipP=0,last=0,n=0,wt=0,wn=0,cpu=0,fps=60;
sc.add(rmark);$('rb').onclick=e=>{e.target.blur();rsend({k:'ask'})};
let gKey='';const gg=$('gc').getContext('2d');function gauge(sp,m){const gk=[Math.round(rpm*60),Math.round(sp*3.6),gear,Math.round(nos*60),nosOn].join();if(gk!=gKey){gKey=gk;gaugeDraw(sp)}
$('ds').textContent=race.on?'Poyga '+race.t.toFixed(1)+' s · nuqta '+race.cp+'/'+race.path.cps.length:'Masofa '+Math.round(lapLen)+' m · '+ghostT.toFixed(1)+' s'}
function gaugeDraw(sp){const g=gg,r=Math.max(0,Math.min(1,rpm)),W=380,H=300,F='"Barlow Condensed","Roboto Condensed","Arial Narrow",system-ui,sans-serif',M='#ff0a8a';g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H);g.shadowColor='#000a';g.shadowBlur=5;g.lineCap='butt';g.textBaseline='alphabetic';
const v=String(Math.min(999,Math.round(sp*3.6))),num=(x,y,z)=>{g.font='italic 800 '+z+'px '+F;g.textAlign='right';g.fillStyle='#fff';g.fillText(v,x,y);const w=g.measureText(v).width;if(v.length<3){g.fillStyle='#ffffff4d';g.fillText('0'.repeat(3-v.length),x-w,y)}};
const nb=(x,y,w)=>{g.fillStyle='#0008';g.fillRect(x-2,y-2,w+4,12);g.fillStyle=nosOn?'#fff':nos<.08?'#ff5a5a':'#35c8ff';g.fillRect(x,y,w*nos,8);g.fillStyle='#fff';g.textAlign='right';g.font='italic 800 14px '+F;g.fillText('NITRO',x-9,y+9)};
if(cfg.spd==1){nb(80,264,280);num(290,216,136);g.fillStyle='#fff';g.textAlign='left';g.font='italic 700 25px '+F;g.fillText('KM/H',300,214);g.fillStyle='#0009';g.fillRect(14,156,56,62);g.fillStyle='#fff';g.textAlign='center';g.font='italic 800 54px '+F;g.fillText(gear,41,207);
g.fillStyle='#ffffff40';g.fillRect(14,234,346,14);g.fillStyle=M;g.fillRect(14+346*.88,234,346*.12,14);g.fillStyle=r>.88?M:'#fff';g.fillRect(14,234,346*r,14);g.fillStyle='#fff';g.fillRect(12+346*r,228,5,26);return}
const cx=158,cy=150,R=130,a0=2.2,a1=6.52,A=t=>a0+(a1-a0)*t,arc=(a,b,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(cx,cy,R,A(a),A(b));g.stroke()};
for(let q=0;q<8;q++)arc(q/8+.006,(q+1)/8-.006,q==7?10:5,q==7?M:'#ffffffd9');g.textAlign='center';g.font='700 19px '+F;for(let q=0;q<9;q++){const a=A(q/8),c=Math.cos(a),s=Math.sin(a);g.fillStyle=q>6?M:'#fff';g.fillText(q,cx+c*(R-24),cy+s*(R-24)+7)}
const a=A(r),c=Math.cos(a),s=Math.sin(a);g.lineWidth=7;g.strokeStyle=r>.88?M:'#fff';g.beginPath();g.moveTo(cx+c*52,cy+s*52);g.lineTo(cx+c*(R+7),cy+s*(R+7));g.stroke();
g.lineWidth=3;g.strokeStyle='#fff';g.fillStyle='#0007';g.beginPath();g.arc(cx,cy,34,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='800 46px '+F;g.fillText(gear,cx,cy+16);
g.font='italic 700 25px '+F;g.textAlign='right';g.fillText('KM/H',364,186);num(366,280,116);nb(206,287,160)}
const envCam=new T.CubeCamera(.5,600,cube);let face=0;
// Kino: mashina bo'yog'ida atrof aks etadi, har kadrda kubning bitta tomoni yangilanadi
function envTick(){const hide=[car,flakes,grass,birds,flies,rain,catcher,dropPts,skid,...puffs,...others.values()].filter(o=>o.visible);built[lvl].traverse(o=>{if(o.isMesh&&o.visible&&o.material.envMap===cube.texture)hide.push(o)});hide.forEach(o=>o.visible=false);if(face==0)envCam.position.set(pos.x,1.2,pos.z);envCam.updateMatrixWorld();sky.position.copy(envCam.position);
const au=rd.shadowMap.autoUpdate;rd.shadowMap.autoUpdate=false;cube.texture.generateMipmaps=face==5;rd.setRenderTarget(cube,face);rd.render(sc,envCam.children[face]);rd.setRenderTarget(null);rd.shadowMap.autoUpdate=au;hide.forEach(o=>o.visible=true);face=(face+1)%6}
function loop(ms){requestAnimationFrame(loop);const c0=performance.now(),dt=Math.min(Math.max((ms-last)/1000,.001),.1);last=ms;n++;
if(!wt){wt=ms;wn=0;cpu=0}else if(ms-wt>=1000){fps=Math.round(wn*1000/(ms-wt));if(!document.hidden)Q.tick(fps,cpu/Math.max(1,wn));wt=ms;wn=0;cpu=0}wn++;
const paused=!$('p').hidden||!$('st').hidden;
const hold2=!paused&&plusHold(dt),stop=paused||frozen||hold2,i=pad();
const wet=!stop&&waterTick(dt,ms/1000);
const f=V(Math.sin(hd),0,Math.cos(hd)),r=V(f.z,0,-f.x);nitroTick(dt,i,!stop&&!wet);
if(!stop&&!wet){let vf=0,vl=0,beta=0;for(let q=Math.ceil(dt*120),h=dt/q;q>0;q--){const dt=h;vf=vel.dot(f);vl=vel.dot(r);beta=Math.atan2(vl,Math.abs(vf));const sp0=vel.length();
const st={u:vf,v:vl,w:yaw,thr,in:steer,d:ang,ax:axp,flick,kt,dir,prev,gear,heat,wear,ay:ayp,roll,x:aux};cfg.car=carSpec();cfg.manual=$('man').checked;cfg.surf=surfGrip(sp0);cfg.nf=sus.nf;cfg.nr=sus.nr;const a=driftStep(st,i,cfg,dt);
yaw=st.w;thr=st.thr;steer=st.in;ang=st.d;axp=st.ax;flick=st.flick;kt=st.kt;dir=st.dir;prev=st.prev;gear=st.gear;heat=st.heat;wear=st.wear;ayp=st.ay;roll=st.roll;rpm=st.rpm;beta=a.beta;
vel.addScaledVector(f,(a.ax+slope(f))*dt).addScaledVector(r,a.ay*dt);if(!i.gas&&!i.brake&&vel.length()<.5){vel.set(0,0,0);yaw=0}
if(!(Math.abs(yaw)<50&&vel.lengthSq()<1e5)){reset();break}hd+=yaw*dt;drifting=Math.abs(beta)>.2&&vel.length()>8;
const[nx,nz]=wall(pos.x+vel.x*dt,pos.z+vel.z*dt);
pos.x=Math.max(X0-60,Math.min(X0+mask.width/S+60,nx));pos.z=Math.max(Z0-60,Math.min(Z0+mask.height/S+60,nz));vel.multiplyScalar(1-offDrag()*dt);susStep(dt,a.ax,a.ay,sp0);hitSolids();
}
const sp=vel.length(),slip=Math.abs(beta);
const off=!onRoad(pos.x,pos.z),spin=slip>1.75&&sp>5,clip=drifting&&(!onRoad(pos.x+r.x*3.5,pos.z+r.z*3.5)||!onRoad(pos.x-r.x*3.5,pos.z-r.z*3.5));
coach(dt,sp,beta,spin,off,i);
offT=off?offT+dt:0;if((spin||offT>2)&&combo){combo=time=0;say(spin?spinWhy():'Yo’ldan chiqdingiz, kombo tugadi',2,1)}
if(off&&sp>7&&n%5==0&&$('fx').checked&&!sus.air){const s=puffs[pi++%36],w=n%10?.8:-.8;s.position.copy(pos).addScaledVector(f,-1.6).addScaledVector(r,w).y=.3;s.life=.9;s.visible=true;s.material.color.set(DUST[lvl]).multiplyScalar(UL.value)}
if(drifting&&!spin&&!off){time+=dt;combo+=slip*sp*dt*12*(clip?1.6:1);didClip=clip;if(clip)say('CLIP! ×1.6',.3,1)}else if(combo&&!off&&(hold-=dt)<0){{const g=Math.round(combo*Math.min(5,1+(time/2|0)));score+=g;bank(g)}combo=time=0;if(score>best){best=score;try{localStorage.setItem('best',best)}catch(e){}}}
if(Math.hypot(pos.x-stuckP.x,pos.z-stuckP.z)>3){stuckP.x=pos.x;stuckP.z=pos.z;stuckT=0}stuckT=(off||touch>.5)&&!race.on&&!sink&&(i.gas||i.brake)&&sp<4?stuckT+dt:Math.max(0,stuckT-dt);if(stuckT>2){stuckT=0;rescue();say('Tiqilib qoldingiz, yo’lga qaytarildi',1.8,3)}
extras(dt,sp,off);if(n%4==0)$('ang').textContent=gear+'-uzatma · burchak '+Math.round(slip*57)+'°';
if(drifting&&slip>.2&&$('fx').checked){for(const x of[-.8,.8]){o.position.copy(pos).addScaledVector(f,-1.4).addScaledVector(r,x);o.position.y=.05;o.rotation.set(-Math.PI/2,0,Math.atan2(vel.x,vel.z));o.scale.set(1,Math.max(.5,sp*dt*1.3),1);o.updateMatrix();skid.setMatrixAt(si++%800,o.matrix);
if(n%4==0){const s=puffs[pi++%36];s.position.copy(o.position).y=.35;s.life=1;s.visible=true;s.material.color.set(off?DUST[lvl]:smoke())}}skid.count=Math.min(si,800);skid.instanceMatrix.needsUpdate=true}
for(const s of puffs)if(s.visible){s.life-=dt*1.1;s.position.y+=dt;s.scale.setScalar(1+(1-s.life)*3.5);s.material.opacity=Math.max(s.life,0)*.7;s.visible=s.life>0}
for(const w of wheels){w.s.rotation.x+=vf/.34*dt;if(w.front)w.p.rotation.y=ang}
}
tipT-=dt;if(tipT<=0)tipP=0;if($('tip').textContent!=(tipT>0?tip:''))$('tip').textContent=tipT>0?tip:'';car.position.copy(pos);car.position.y=sinkY+Math.max(-.05,sus.y);if(!stop)poseCar(dt);car.rotation.y=hd;
const sp=vel.length(),m=Math.min(5,1+(time/2|0));
if(n%30==0&&$('bm').textContent!=LV[lvl].n)$('bm').textContent=LV[lvl].n;if(n%6==0){$('s').textContent=score+(combo?' +'+Math.round(combo)+' ×'+m:'');$('v').textContent=Math.round(sp*3.6)+' km/soat · '+fps+' FPS · '+TIERS[tier].n+' · rekord '+best;$('c').textContent='Kamera: '+names[mode]+(frozen?' (muzlatilgan)':'');}
const nr=mode==2?.06:.5;if(cam.near!=nr){cam.near=nr;cam.updateProjectionMatrix()}wheel3d.visible=mode==2&&cid!='lambo'&&cid!='m4';wheel3d.rotation.z=steer*2;
if(mode==4){const mv=dt*12,a=orb.a,w=(K.i?1:0)-(K.k?1:0),q=(K.l?1:0)-(K.j?1:0);orb.off.x+=(-Math.cos(a)*w+Math.sin(a)*q)*mv;orb.off.z+=(-Math.sin(a)*w-Math.cos(a)*q)*mv;orb.off.y=Math.max(-.5,orb.off.y+((K.u?1:0)-(K.o?1:0))*mv);
const t=pos.clone().add(orb.off);t.y+=1;cam.position.set(t.x+Math.cos(a)*Math.cos(orb.e)*orb.d,t.y+Math.sin(orb.e)*orb.d,t.z+Math.sin(a)*Math.cos(orb.e)*orb.d);cam.lookAt(t)}
else if(mode==2){car.updateMatrixWorld();const E=EYE[cid]||[-.38,1.1,-.25];wheel3d.position.set(E[0],E[1]-.22,E[2]+.55);cam.position.set(...E).applyMatrix4(car.matrixWorld);cam.lookAt(tmp.set(E[0]*.8,E[1]-.12,8).applyMatrix4(car.matrixWorld))}
else if(mode==3){cam.position.set(pos.x,48,pos.z+12);cam.lookAt(pos)}
else{const wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),q=Math.max(0,Math.min(1,(sp-5)/6)),bt=sp>2&&vel.dot(f)>0?wr(Math.atan2(vel.x,vel.z)-hd):0,at=hd+bt*.62*q;if(camA==null){camA=hd;camK=0}
// burchak alohida silliqlanadi: mashina kadrda titramaydi, kamera harakat yo'nalishiga sekin buriladi
if(!paused){const e=wr(at-camA);camA+=e*(1-Math.exp(-(3.2+Math.abs(e)*2.5)*dt));camK+=(Math.min(1,sp/48)-camK)*(1-Math.exp(-2.5*dt))}
const d=(mode?13:7.5)+camK*1.3,sy=Math.max(0,sus.y);cam.position.set(pos.x-Math.sin(camA)*d,(mode?5.5:2.7)+sy*.6,pos.z-Math.cos(camA)*d);cam.lookAt(pos.x+Math.sin(camA)*1.5,1+sy*.7,pos.z+Math.cos(camA)*1.5)}
plusCam(dt,ms,paused);const wf=+$('fov').value+(mode<2?camK*11:0)+nosK*8;if(Math.abs(cam.fov-wf)>.05){cam.fov=wf;cam.updateProjectionMatrix()}if(sus.shake>.02&&!paused){cam.position.y+=Math.sin(ms*.07)*sus.shake*.16;cam.rotation.z+=Math.sin(ms*.05)*sus.shake*.018}
if(n%2==0){mc.clearRect(0,0,220,220);mc.save();mc.translate(110,110);mc.rotate(hd-Math.PI);const z=1.1;mc.scale(z,z);mc.translate(-pos.x,-pos.z);mc.globalAlpha=.85;mc.drawImage(mask,X0,Z0,mask.width/S,mask.height/S);mc.globalAlpha=1;
if(race.on&&race.path){mc.strokeStyle='#ffd23f';mc.lineWidth=3;mc.beginPath();race.path.path.forEach((p,q)=>{if(q%4==0)mc[q?'lineTo':'moveTo'](p[0],p[1])});mc.stroke()}plusMini(mc);mc.fillStyle='#31e0ff';for(const g of others.values())if(g.visible){mc.beginPath();mc.arc(g.position.x,g.position.z,5,0,7);mc.fill()}mc.restore();
mc.fillStyle='#ff2d78';mc.strokeStyle='#fff';mc.lineWidth=2;mc.beginPath();mc.moveTo(110,98);mc.lineTo(118,120);mc.lineTo(110,115);mc.lineTo(102,120);mc.closePath();mc.fill();mc.stroke()}
if(net&&ms-sent>=50){sent=ms;net.presence({p:[+pos.x.toFixed(1),+pos.z.toFixed(1),+hd.toFixed(2)],y:+(sinkY+Math.max(0,sus.y)).toFixed(2),k:cid,u:styleOf(cid),nu:cfg.num|0,b:nosOn?1:0,l:lvl,s:score,c:Math.round(combo),n:$('nick').value.slice(0,14)}).catch(()=>{})}if(n%30==0)board();
for(const g of others.values())if(g.userData.to){const u=g.userData,[x,z,h]=u.to,e=1-Math.exp(-12*dt),ox=g.position.x,oz=g.position.z;if(Math.hypot(x-ox,z-oz)>40)g.position.set(x,0,z);else{g.position.x+=(x-ox)*e;g.position.z+=(z-oz)*e;const q=1-Math.exp(-6*dt);u.vx=(u.vx||0)+((g.position.x-ox)/dt-(u.vx||0))*q;u.vz=(u.vz||0)+((g.position.z-oz)/dt-(u.vz||0))*q}
g.position.y+=((u.y||0)-g.position.y)*e;const dh=Math.atan2(Math.sin(h-g.rotation.y),Math.cos(h-g.rotation.y));g.rotation.y+=dh*e;if(u.wheels)for(const w of u.wheels)w.s.rotation.x+=(u.vx*Math.sin(h)+u.vz*Math.cos(h))/.34*dt}
if(TIERS[tier].post&&built[lvl]&&n%2==0&&$('st').hidden)envTick();sky.material.uniforms.t.value=ms/1000;
sky.position.copy(cam.position);
natureTick(ms/1000);if($('st').hidden&&n%3==0)cullTick();catcher.position.set(pos.x,.07,pos.z);sunTick();
const mn=!$('st').hidden;document.body.classList.toggle('play',!mn);$('rb').hidden=!(net&&net.raw&&others.size&&!race.on&&!gm);raceTick(paused?0:dt);plusTick(dt,ms,!mn&&!stop,sp,mn);telTick(ms,dt,!mn&&!stop,i);worldTick();if(!mn&&n%3==0)gauge(sp,m);if(!mn&&n%2==0)angBar(sp);if(!paused)drill(dt);
if(drifting&&!paused&&n%12==0)rumble(.18,200);audioTick(!paused&&i.gas||0,sp>2?Math.abs(Math.atan2(vel.x*f.z-vel.z*f.x,Math.abs(vel.dot(f)))):0,sp,!paused&&!document.hidden);if(mn){garageTick(dt,ms/1000);S3=gsc;C3=gcam}else{S3=sc;C3=cam}rd.shadowMap.autoUpdate=!mn;if(mn&&n%20==0)rd.shadowMap.needsUpdate=true;draw(mode==4||paused?0:sp,ms/1000);if(shot)photoSave();cpu+=performance.now()-c0}
