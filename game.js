import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
const $=id=>document.getElementById(id);
const app=$('app'),cv=$('c'),glc=$('gl'),g=cv.getContext('2d'),ov=$('ov'),go=$('go'),sc=$('sc'),rv=$('rv'),supB=$('sup'),cards=$('cards'),fsB=$('fs');
const coarse=matchMedia('(pointer:coarse)').matches;
let ovl=null,ROT=false,SL=0,SR=0,ST=0,SB=0,W=0,H=0,D=1,now=0,tipT=0,onRs=null;
const K=.72,WH=74,LW=2.2;
function rs(){const pw=innerWidth,ph=innerHeight,cs=getComputedStyle($('sa')),it=parseFloat(cs.paddingTop)||0,ir=parseFloat(cs.paddingRight)||0,ib=parseFloat(cs.paddingBottom)||0,il=parseFloat(cs.paddingLeft)||0;
 ROT=coarse&&ph>pw;
 if(ROT){W=ph;H=pw;app.style.transform=`translateX(${pw}px) rotate(90deg)`;SL=it;SR=ib;ST=ir;SB=il}else{W=pw;H=ph;app.style.transform='none';SL=il;SR=ir;ST=it;SB=ib}
 app.style.width=W+'px';app.style.height=H+'px';for(const [k,v] of [['--sl',SL],['--sr',SR],['--st',ST],['--sb',SB]])app.style.setProperty(k,v+'px');
 D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';cv.style.height=H+'px';
 const vig=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.75);vig.addColorStop(0,'rgba(2,8,20,0)');vig.addColorStop(1,'rgba(2,8,20,.5)');
 const warm=g.createLinearGradient(0,0,W*.6,H*.6);warm.addColorStop(0,'rgba(255,214,150,.12)');warm.addColorStop(1,'rgba(255,214,150,0)');
 ovl=mkC(W,H);const ox=ovl.getContext('2d');for(const gg of[warm,vig]){ox.fillStyle=gg;ox.fillRect(0,0,W,H)}if(onRs)onRs()}
addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,250));if(window.visualViewport)visualViewport.addEventListener('resize',rs);document.addEventListener('fullscreenchange',rs);document.addEventListener('webkitfullscreenchange',rs);rs();
const LP=e=>ROT?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const S=2600,TAU=Math.PI*2,O='#160e1c';
const ad=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const inR=(x,y,r)=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h;
const rnd=(a,b)=>a+Math.random()*(b-a);
function mkC(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
function rrp(c,x,y,w,h,r){if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function P_(c,fill,path){c.beginPath();path();c.fillStyle=fill;c.fill();c.stroke()}

/* ---------- Carte ---------- */
const walls=[],bushes=[],trees=[],ponds=[],houses=[],rooms=[],seen=new Set();
function mir(list,tag,x,y,w,h,mk){for(const [a,b] of [[x,y],[S-x-w,y],[x,S-y-h],[S-x-w,S-y-h]]){const k=tag+a+','+b;if(seen.has(k))continue;seen.add(k);list.push(mk(a,b))}}
[[860,620,240,60],[620,860,60,240],[1240,380,120,60],[380,1240,60,120],[1000,1000,90,90]].forEach(([x,y,w,h])=>mir(walls,'w',x,y,w,h,(a,b)=>({x:a,y:b,w,h})));
[[150,1150,170,300],[1150,150,300,170],[560,560,190,190],[900,170,200,140],[170,900,140,200],[880,720,200,140],[720,880,140,200],[1100,540,140,120],[540,1100,120,140]].forEach(([x,y,w,h])=>mir(bushes,'b',x,y,w,h,(a,b)=>({x:a,y:b,w,h,rus:0})));
[[250,250],[1060,470],[470,1060],[1120,900],[900,1120],[1300,1000],[1000,1300]].forEach(([x,y])=>mir(trees,'t',x,y,0,0,(a,b)=>({x:a,y:b,r:36})));
mir(ponds,'p',760,475,0,0,(a,b)=>({x:a,y:b,rx:95,ry:62}));ponds.push({x:1300,y:1300,rx:210,ry:150});
mir(houses,'h',360,380,240,170,(a,b)=>({x:a,y:b,w:240,h:170}));
const RW=620,RH=420;
houses.forEach((h,i)=>{h.dx=h.x+h.w/2;h.ph=rnd(0,TAU);const r={x:S+800+i*2200,y:600,w:RW,h:RH,house:h,furn:[]};r.dx=r.x+RW/2;h.room=r;rooms.push(r);
 const F=(k,x,y,w,hh)=>r.furn.push({k,x:r.x+x,y:r.y+y,w,h:hh});
 F('fire',235,0,150,40);F('shelf',40,0,140,34);F('shelf',440,0,140,34);F('bed',490,90,100,170);F('table',220,210,120,70);F('chair',184,228,30,30);F('chair',346,228,30,30);F('barrel',36,300,44,44);F('barrel',90,338,44,44);F('crate',36,206,52,52)});
const spawns=[];[[170,170],[1300,150],[150,1300]].forEach(([x,y])=>mir(spawns,'s',x,y,0,0,(a,b)=>[a,b]));
function roomAt(x,y){for(const r of rooms)if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return r;return null}
function solid(x,y){if(x<0||y<0)return true;if(x>S){const r=roomAt(x,y);if(!r)return true;for(const f of r.furn)if(inR(x,y,f))return true;return false}if(y>S)return true;
 for(const r of walls)if(inR(x,y,r))return true;for(const h of houses)if(inR(x,y,h))return true;for(const t of trees)if((x-t.x)**2+(y-t.y)**2<t.r*t.r)return true;return false}
const inWater=(x,y)=>x<=S&&ponds.some(p=>((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<1);
function los(a,b){const d=dist(a,b),n=Math.ceil(d/20);for(let i=1;i<n;i++){const t=i/n;if(solid(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false}return true}
const bushAt=e=>e.room?null:bushes.find(r=>inR(e.x,e.y,r));
const hidden=e=>!!bushAt(e);
const sees=(v,t)=>(v.room||null)===(t.room||null)&&(!hidden(t)||dist(v,t)<150||t.shotT<.6);

/* ---------- Classes ---------- */
const CL={
 ninja:{hp:4200,sp:250,rl:1.0,n:'Kenji',role:'Assassin',txt:'Sabre au corps à corps. Ulti : dash visé, prêt toutes les 20 s.',sup:'DASH'},
 sniper:{hp:2600,sp:215,rl:1.5,n:'Aiko',role:'Tireur d’élite',txt:'Plus la balle voyage, plus elle tape. Ulti : balle empoisonnée (3 touches).',sup:'POISON'},
 mage:{hp:3200,sp:220,rl:1.3,n:'Mirak',role:'Mage',txt:'Orbes à mi-distance. Ulti : loup-garou 20 s (5 touches).',sup:'LOUP'},
 minion:{hp:1100,sp:100,rl:1}
};

/* ---------- Rendu 3D : base ---------- */
const renderer=new THREE.WebGLRenderer({canvas:glc,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new THREE.Scene();const BG=0x0b1912;scene.background=new THREE.Color(BG);scene.fog=new THREE.Fog(BG,1700,3400);
const camera=new THREE.PerspectiveCamera(34,1,10,6000);
const hemi=new THREE.HemisphereLight(0xd8ecff,0x40301c,1.25);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d0,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const c=sun.shadow.camera;c.left=-1050;c.right=1050;c.top=1050;c.bottom=-1050;c.near=10;c.far=3000}sun.shadow.bias=-.0005;sun.shadow.normalBias=1.2;scene.add(sun,sun.target);
const fireL=new THREE.PointLight(0xff8a3a,0,900,1.2);fireL.castShadow=false;scene.add(fireL);
const SUNOFF=new THREE.Vector3(-520,900,420);
const tx=(c,rep,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
const toonG=(()=>{const c=mkC(4,1),x=c.getContext('2d');['#787878','#a8a8a8','#dcdcdc','#ffffff'].forEach((col,i)=>{x.fillStyle=col;x.fillRect(i,0,1,1)});const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return t})();
const M=(col,o={})=>{o=Object.assign({},o);const r=o.r!==undefined?o.r:.7;delete o.r;return new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:r,metalness:0},o))};
const MS=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o));
const OUTM=new THREE.MeshBasicMaterial({color:0x0e0812,side:THREE.BackSide});
const dotTex=(()=>{const c=mkC(64,64),x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const starTex=(()=>{const c=mkC(128,128),x=c.getContext('2d');x.translate(64,64);const gr=x.createRadialGradient(0,0,0,0,0,60);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16,r=i%2?18:62;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();return new THREE.CanvasTexture(c)})();
function cobbleCanvas(){const c=mkC(512,512),x=c.getContext('2d'),u=512/400;x.scale(u,u);x.fillStyle='#3b3426';x.fillRect(0,0,400,400);
 for(let ty=0;ty<4;ty++)for(let tx_=0;tx_<4;tx_++){const dk=(tx_+ty)%2;x.save();x.beginPath();x.rect(tx_*100,ty*100,100,100);x.clip();x.fillStyle=dk?'#2c271c':'#383124';x.fillRect(tx_*100,ty*100,100,100);
  for(let row=0;row<4;row++){const off=row%2?12.5:0;for(let col=-1;col<5;col++){const px=tx_*100+col*25+off+rnd(-1.5,1.5),py=ty*100+row*25+rnd(-1.5,1.5),w=rnd(19,22.5),h=rnd(19,22.5),moss=Math.random()<.12,b=dk?rnd(120,142):rnd(140,162);
   const gr=x.createRadialGradient(px+8,py+7,1,px+12,py+12,17),c1=moss?`rgb(${b*.75|0},${b*.95|0},${b*.6|0})`:`rgb(${b+12|0},${b+4|0},${b-14|0})`,c2=moss?`rgb(${b*.45|0},${b*.6|0},${b*.35|0})`:`rgb(${b*.62|0},${b*.58|0},${b*.5|0})`;
   gr.addColorStop(0,'#f1e6cf');gr.addColorStop(.28,c1);gr.addColorStop(1,c2);x.fillStyle=gr;x.beginPath();rrp(x,px+2,py+2,w,h,7);x.fill();x.strokeStyle='rgba(20,15,8,.35)';x.lineWidth=1;x.stroke();
   if(Math.random()<.25){x.strokeStyle='rgba(30,20,10,.35)';x.beginPath();x.moveTo(px+rnd(5,15),py+rnd(4,8));x.lineTo(px+rnd(8,18),py+rnd(12,20));x.stroke()}}}
  x.strokeStyle='#4f7a34';x.lineWidth=1.2;x.lineCap='round';x.beginPath();for(let i=0;i<14;i++){const gx=tx_*100+rnd(0,100),gy=ty*100+Math.round(rnd(0,4))*25+1;x.moveTo(gx,gy+1);x.lineTo(gx+rnd(-2,2),gy-rnd(3,6))}x.stroke();
  x.restore();x.strokeStyle='rgba(10,8,4,.5)';x.lineWidth=2;x.strokeRect(tx_*100+1,ty*100+1,98,98)}return c}
function noiseCanvas(){const c=mkC(256,256),x=c.getContext('2d');for(let i=0;i<170;i++){const px=rnd(0,256),py=rnd(0,256),r=rnd(6,26),k=Math.random(),gr=x.createRadialGradient(px,py,0,px,py,r);
 const col=k<.45?'50,90,35':k<.75?'35,24,12':'255,235,190';gr.addColorStop(0,`rgba(${col},${k<.75?.5:.18})`);gr.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gr;x.fillRect(px-r,py-r,r*2,r*2)}return c}
function stoneCanvas(top){const c=mkC(256,128),x=c.getContext('2d');x.fillStyle='#2e2a2c';x.fillRect(0,0,256,128);
 for(let r=0;r<4;r++)for(let xx=r%2?-24:0;xx<256;xx+=rnd(40,56)){const w=rnd(38,54),gr=x.createLinearGradient(0,r*32,0,r*32+32);gr.addColorStop(0,top?'#d8d0c0':'#aaa294');gr.addColorStop(.5,top?'#b5ad9e':'#837b6e');gr.addColorStop(1,top?'#8d8577':'#544e46');x.fillStyle=gr;x.beginPath();rrp(x,xx+2,r*32+2,w-3,28,4);x.fill();
  if(Math.random()<.3){x.strokeStyle='rgba(20,15,15,.5)';x.lineWidth=1;x.beginPath();x.moveTo(xx+rnd(5,w-5),r*32+4);x.lineTo(xx+rnd(5,w-5),r*32+28);x.stroke()}
  if(Math.random()<.22){x.fillStyle='rgba(90,140,60,.6)';x.beginPath();x.ellipse(xx+rnd(5,w-5),r*32+rnd(2,8),rnd(5,12),rnd(2,4),0,0,TAU);x.fill()}}return c}
function woodCanvas(dark){const c=mkC(256,256),x=c.getContext('2d');x.fillStyle='#1c1008';x.fillRect(0,0,256,256);
 for(let y=0;y<256;y+=32){let xx=-rnd(0,80);while(xx<256){const l=rnd(90,170),b=Math.random();const gr=x.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,`hsl(${26+b*6},${38+b*12}%,${(dark?30:40)+b*8}%)`);gr.addColorStop(1,`hsl(24,${40+b*8}%,${(dark?18:25)+b*5}%)`);x.fillStyle=gr;x.fillRect(xx+1,y+1,l-2,30);
  x.strokeStyle='rgba(40,20,5,.35)';x.lineWidth=1;x.beginPath();for(let k=0;k<3;k++){const gy=y+rnd(4,28);x.moveTo(xx+2,gy);x.quadraticCurveTo(xx+l/2,gy+rnd(-3,3),xx+l-2,gy)}x.stroke();x.fillStyle='rgba(15,8,3,.7)';x.fillRect(xx+5,y+15,3,3);x.fillRect(xx+l-8,y+15,3,3);xx+=l}}return c}
function barkCanvas(){const c=mkC(64,128),x=c.getContext('2d'),gr=x.createLinearGradient(0,0,64,0);gr.addColorStop(0,'#6e4626');gr.addColorStop(.5,'#5a381c');gr.addColorStop(1,'#3a2210');x.fillStyle=gr;x.fillRect(0,0,64,128);x.strokeStyle='rgba(20,10,4,.55)';x.lineWidth=2;for(let i=0;i<14;i++){const bx=rnd(0,64);x.beginPath();x.moveTo(bx,0);x.bezierCurveTo(bx+rnd(-6,6),40,bx+rnd(-6,6),90,bx+rnd(-4,4),128);x.stroke()}return c}
function plasterCanvas(front){const W_=512,H_=240,c=mkC(W_,H_),x=c.getContext('2d'),e=mkC(W_,H_),ex=e.getContext('2d');ex.fillStyle='#000';ex.fillRect(0,0,W_,H_);
 const gr=x.createLinearGradient(0,0,0,H_);gr.addColorStop(0,'#e9dcbf');gr.addColorStop(1,'#bba67f');x.fillStyle=gr;x.fillRect(0,0,W_,H_);
 for(let i=0;i<260;i++){x.fillStyle=Math.random()<.55?`rgba(120,95,60,${rnd(.05,.14)})`:`rgba(255,252,240,${rnd(.08,.2)})`;x.beginPath();x.ellipse(rnd(0,W_),rnd(0,H_),rnd(3,14),rnd(1,5),rnd(0,3),0,TAU);x.fill()}
 for(let xx=0;xx<W_;){const ww=rnd(30,48);const sg=x.createLinearGradient(0,H_-40,0,H_);sg.addColorStop(0,'#b3ab9c');sg.addColorStop(1,'#57514a');x.fillStyle=sg;x.beginPath();rrp(x,xx+2,H_-38,ww-3,36,6);x.fill();x.strokeStyle='rgba(20,15,10,.55)';x.lineWidth=2;x.stroke();xx+=ww}
 const beam=(x1,y1,x2,y2,wd)=>{x.lineCap='round';x.strokeStyle='#1f130b';x.lineWidth=wd+4;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.strokeStyle='#5a3620';x.lineWidth=wd;x.stroke();x.strokeStyle='rgba(255,215,160,.25)';x.lineWidth=2;x.beginPath();x.moveTo(x1-2,y1-1);x.lineTo(x2-2,y2-1);x.stroke()};
 const top=8,mid=H_*.47,bot=H_-40;for(const bx of[8,136,376,504])beam(bx,top,bx,bot,13);beam(0,top,W_,top,13);beam(0,bot,W_,bot,11);beam(0,mid,136,mid,11);beam(376,mid,W_,mid,11);beam(136,mid,8,bot,10);beam(376,mid,504,bot,10);
 if(front){for(const wx of[36,404]){const wy=34,ww=72,wh=62;const wg=x.createRadialGradient(wx+ww/2,wy+wh/2,4,wx+ww/2,wy+wh/2,50);wg.addColorStop(0,'#fff3c4');wg.addColorStop(.5,'#ffb347');wg.addColorStop(1,'#8a4a10');x.fillStyle=wg;x.fillRect(wx,wy,ww,wh);
   ex.fillStyle=wg;ex.fillRect(wx,wy,ww,wh);
   x.strokeStyle='#2b1a0e';x.lineWidth=6;x.strokeRect(wx,wy,ww,wh);x.lineWidth=4;x.beginPath();x.moveTo(wx+ww/2,wy);x.lineTo(wx+ww/2,wy+wh);x.moveTo(wx,wy+wh/2);x.lineTo(wx+ww,wy+wh/2);x.stroke();ex.strokeStyle='#000';ex.lineWidth=4;ex.beginPath();ex.moveTo(wx+ww/2,wy);ex.lineTo(wx+ww/2,wy+wh);ex.moveTo(wx,wy+wh/2);ex.lineTo(wx+ww,wy+wh/2);ex.stroke();
   for(const sd of[-1,1]){const sx_=sd<0?wx-26:wx+ww+2;const sg=x.createLinearGradient(sx_,0,sx_+24,0);sg.addColorStop(0,'#2f6b4a');sg.addColorStop(1,'#1a3f2b');x.fillStyle=sg;x.fillRect(sx_,wy-2,24,wh+4);x.strokeStyle='#0f2418';x.lineWidth=2;x.strokeRect(sx_,wy-2,24,wh+4)}
   x.fillStyle='#5a3620';x.fillRect(wx-8,wy+wh+2,ww+16,14);for(let k=0;k<9;k++){x.fillStyle='#2f7a35';x.beginPath();x.arc(wx+k*9+2,wy+wh+2,7,0,TAU);x.fill();x.fillStyle=['#ff6b8b','#ffd166','#f8f9fa','#c77dff'][k%4];x.beginPath();x.arc(wx+k*9+3,wy+wh-1,4,0,TAU);x.fill()}}
  const dx0=W_/2-48,dw=96,dh=150;x.strokeStyle='#6f685e';x.lineWidth=14;x.beginPath();x.moveTo(dx0,H_);x.lineTo(dx0,H_-dh+40);x.quadraticCurveTo(W_/2,H_-dh-20,dx0+dw,H_-dh+40);x.lineTo(dx0+dw,H_);x.stroke();
  const dg=x.createLinearGradient(dx0,0,dx0+dw,0);dg.addColorStop(0,'#7a4a26');dg.addColorStop(.5,'#5c361b');dg.addColorStop(1,'#3a210f');x.fillStyle=dg;x.beginPath();x.moveTo(dx0+4,H_);x.lineTo(dx0+4,H_-dh+40);x.quadraticCurveTo(W_/2,H_-dh-12,dx0+dw-4,H_-dh+40);x.lineTo(dx0+dw-4,H_);x.closePath();x.fill();
  x.strokeStyle='rgba(20,10,4,.7)';x.lineWidth=3;x.beginPath();for(let k=1;k<5;k++){x.moveTo(dx0+4+k*17.6,H_-dh);x.lineTo(dx0+4+k*17.6,H_)}x.stroke();x.fillStyle='#2b2b30';x.fillRect(dx0+4,H_-dh+48,dw-8,9);x.fillRect(dx0+4,H_-46,dw-8,9);
  x.strokeStyle='#c8aa6e';x.lineWidth=4;x.beginPath();x.arc(dx0+dw-24,H_-74,8,0,TAU);x.stroke();
  x.fillStyle='#2a2a30';x.fillRect(W_/2+70,mid-26,18,30);x.fillStyle='#ffd27a';x.fillRect(W_/2+73,mid-22,12,22);ex.fillStyle='#ffc060';ex.fillRect(W_/2+73,mid-22,12,22)}
 return[c,e]}
function roofCanvas(){const c=mkC(256,256),x=c.getContext('2d');x.fillStyle='#5e2416';x.fillRect(0,0,256,256);const rows=8,rh=256/rows;
 for(let r=0;r<rows;r++){const y0=r*rh,off=r%2?16:0;for(let xx=-32+off;xx<288;xx+=32){const l=rnd(-8,8),tg=x.createLinearGradient(0,y0,0,y0+rh+6);tg.addColorStop(0,`hsl(${12+l*.4},55%,${46+l}%)`);tg.addColorStop(1,`hsl(10,60%,${24}%)`);x.fillStyle=tg;x.beginPath();x.moveTo(xx,y0);x.lineTo(xx+32,y0);x.lineTo(xx+32,y0+rh);x.quadraticCurveTo(xx+16,y0+rh+8,xx,y0+rh);x.closePath();x.fill();x.strokeStyle='rgba(40,10,5,.6)';x.lineWidth=1.5;x.stroke()}}
 for(let i=0;i<14;i++){x.fillStyle='rgba(90,140,60,.45)';x.beginPath();x.ellipse(rnd(0,256),rnd(0,256),rnd(6,16),rnd(2,5),0,0,TAU);x.fill()}return c}
function faceCanvas(cls){const c=mkC(128,128),x=c.getContext('2d');x.lineCap='round';x.lineJoin='round';
 const iris={ninja:'#5b7cff',sniper:'#2d8a5f',mage:'#a855f7'}[cls];
 for(const s of[-1,1]){const ex=64+s*24,ey=62;x.fillStyle='#fbf7f2';x.beginPath();x.moveTo(ex-15,ey+2);x.quadraticCurveTo(ex,ey-17,ex+15,ey-1);x.quadraticCurveTo(ex,ey+13,ex-15,ey+2);x.fill();
  const gr=x.createLinearGradient(0,ey-12,0,ey+12);gr.addColorStop(0,'#08080c');gr.addColorStop(1,iris);x.fillStyle=gr;x.beginPath();x.ellipse(ex,ey-1,8.5,11.5,0,0,TAU);x.fill();x.fillStyle='#000';x.beginPath();x.arc(ex,ey-1,4,0,TAU);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(ex+3.5,ey-6,3.4,0,TAU);x.fill();x.beginPath();x.arc(ex-3,ey+5,1.6,0,TAU);x.fill();
  x.strokeStyle='#160e1c';x.lineWidth=5;x.beginPath();x.moveTo(ex-17,ey+3);x.quadraticCurveTo(ex,ey-19,ex+17,ey-3);x.stroke();
  x.lineWidth=4;x.beginPath();if(cls==='ninja'){x.moveTo(ex-13,ey-26+s*4);x.lineTo(ex+13,ey-26-s*4)}else{x.moveTo(ex-12,ey-24);x.quadraticCurveTo(ex,ey-28,ex+12,ey-24)}x.stroke()}
 if(cls!=='ninja'){x.strokeStyle='rgba(150,70,50,.75)';x.lineWidth=2.5;x.beginPath();x.moveTo(64,80);x.lineTo(66,88);x.stroke();x.strokeStyle='rgba(110,35,35,.9)';x.lineWidth=3;x.beginPath();x.moveTo(56,100);x.quadraticCurveTo(64,104,72,100);x.stroke();
  x.fillStyle='rgba(235,110,110,.3)';x.beginPath();x.ellipse(36,86,9,4.5,0,0,TAU);x.fill();x.beginPath();x.ellipse(92,86,9,4.5,0,0,TAU);x.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
/* ---------- Monde 3D ---------- */
{const cT=tx(cobbleCanvas(),[S/400,S/400]);const gm=new THREE.Mesh(new THREE.PlaneGeometry(S,S).rotateX(-Math.PI/2),MS({map:cT,bumpMap:cT,bumpScale:6,roughness:.88}));gm.position.set(S/2,0,S/2);gm.receiveShadow=true;scene.add(gm);
 const nm=new THREE.Mesh(new THREE.PlaneGeometry(S,S).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tx(noiseCanvas()),transparent:true,depthWrite:false,opacity:.85}));nm.position.set(S/2,.4,S/2);scene.add(nm);
 const bc=mkC(256,256),bx=bc.getContext('2d');bx.fillStyle='#16301a';bx.fillRect(0,0,256,256);for(let i=0;i<500;i++){bx.fillStyle=`rgba(${rnd(20,60)|0},${rnd(60,110)|0},${rnd(20,50)|0},.6)`;bx.beginPath();bx.ellipse(rnd(0,256),rnd(0,256),rnd(2,8),rnd(1,3),rnd(0,3),0,TAU);bx.fill()}
 const bm=new THREE.Mesh(new THREE.PlaneGeometry(S+1400,S+1400).rotateX(-Math.PI/2),MS({map:tx(bc,[30,30])}));bm.position.set(S/2,-.6,S/2);bm.receiveShadow=true;scene.add(bm);
 const edge=new THREE.Mesh(new THREE.BoxGeometry(S+40,30,20),MS({map:tx(stoneCanvas(true),[30,1])}));for(const [x,z,ry] of[[S/2,-10,0],[S/2,S+10,0],[-10,S/2,Math.PI/2],[S+10,S/2,Math.PI/2]]){const m=edge.clone();m.position.set(x,15,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;scene.add(m)}}
const stoneSide=tx(stoneCanvas(false)),stoneTop=tx(stoneCanvas(true));
for(const r of walls){const mats=[0,1,2,3,4,5].map(i=>{const t=(i===2?stoneTop:stoneSide).clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;const L=i<2?r.h:r.w;t.repeat.set(Math.max(1,L/110),i===2?Math.max(1,r.h/55):1);return MS({map:t,bumpMap:t,bumpScale:5})});
 const m=new THREE.Mesh(new THREE.BoxGeometry(r.w,WH,r.h),mats);m.position.set(r.x+r.w/2,WH/2,r.y+r.h/2);m.castShadow=m.receiveShadow=true;scene.add(m)}
function quadGeo(a,b,c,d){const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g_.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g_.computeVertexNormals();return g_}
function triGeo(a,b,c){const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c],3));g_.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));g_.computeVertexNormals();return g_}
const HB=118,HR=84;
const [pfC,pfE]=plasterCanvas(true),[psC]=plasterCanvas(false);const pfT=tx(pfC),pfE_=tx(pfE),psT=tx(psC),roofT=tx(roofCanvas(),[5,2]);const rmB={bumpMap:roofT,bumpScale:5};
for(const h of houses){const G=new THREE.Group();G.position.set(h.x+h.w/2,0,h.y+h.h/2);scene.add(G);h.g=G;h.mats=[];
 const side=MS({map:psT,bumpMap:psT,bumpScale:2}),front=MS({map:pfT,bumpMap:pfT,bumpScale:2,emissive:0xffa040,emissiveMap:pfE_,emissiveIntensity:1.4}),top=MS({color:0x3a2a1c});const bmats=[side,side,top,top,front,side];h.mats.push(side,front);
 const body=new THREE.Mesh(new THREE.BoxGeometry(h.w,HB,h.h),bmats);body.position.y=HB/2;body.castShadow=body.receiveShadow=true;G.add(body);
 const rm=MS(Object.assign({map:roofT,side:THREE.DoubleSide,roughness:.75},rmB));h.mats.push(rm);const hw=h.w/2+14,ez=h.h/2+16;
 const f1=new THREE.Mesh(quadGeo([-hw,HB-4,ez],[hw,HB-4,ez],[hw,HB+HR,0],[-hw,HB+HR,0]),rm),f2=new THREE.Mesh(quadGeo([hw,HB-4,-ez],[-hw,HB-4,-ez],[-hw,HB+HR,0],[hw,HB+HR,0]),rm);for(const m of[f1,f2]){m.castShadow=m.receiveShadow=true;G.add(m)}
 const gm2=MS({map:psT});h.mats.push(gm2);const t1=new THREE.Mesh(triGeo([-h.w/2,HB,h.h/2],[-h.w/2,HB+HR-8,0],[-h.w/2,HB,-h.h/2]),gm2),t2=new THREE.Mesh(triGeo([h.w/2,HB,-h.h/2],[h.w/2,HB+HR-8,0],[h.w/2,HB,h.h/2]),gm2);G.add(t1,t2);
 const ch=new THREE.Mesh(new THREE.BoxGeometry(26,64,26),MS({map:stoneSide}));ch.position.set(66,HB+HR-6,-22);ch.castShadow=true;G.add(ch);h.mats.push(ch.material);
 const lg=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xffc070,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.9}));lg.scale.set(46,46,1);lg.position.set(40,HB*.53,h.h/2+4);G.add(lg);h.glow=lg;
 const step=new THREE.Mesh(new THREE.BoxGeometry(70,5,22),MS({color:0x8a837a}));step.position.set(0,2.5,h.h/2+11);step.receiveShadow=true;G.add(step);
 for(const m of h.mats)m.transparent=false}
const leafCols=[0x1f6a45,0x2b7d4f,0x174f35,0x3a8f5a],trunkM=(()=>{const t=tx(barkCanvas());return M(0x8a5a36,{map:t,bumpMap:t,bumpScale:6,r:.95})})();
for(const t of trees){const G=new THREE.Group();G.position.set(t.x,0,t.y);scene.add(G);t.g=G;
 const tr=new THREE.Mesh(new THREE.CylinderGeometry(9,15,100,9),trunkM);tr.position.y=50;tr.castShadow=true;G.add(tr);const ro=new THREE.Mesh(new THREE.ConeGeometry(24,16,9),trunkM);ro.position.y=6;G.add(ro);
 const geos=[];const add=(x,y,z,r)=>{const g_=new THREE.IcosahedronGeometry(r,1);const col=new THREE.Color(leafCols[Math.random()*4|0]).offsetHSL(0,0,rnd(-.04,.05));const n=g_.attributes.position.count,cols=new Float32Array(n*3);for(let i=0;i<n;i++){const yy=g_.attributes.position.getY(i)/r;const k=.8+yy*.25;cols[i*3]=col.r*k;cols[i*3+1]=col.g*k;cols[i*3+2]=col.b*k}g_.setAttribute('color',new THREE.BufferAttribute(cols,3));g_.translate(x,y,z);geos.push(g_)};
 add(0,150,0,52);for(let i=0;i<8;i++){const a=i*TAU/8+rnd(0,.4),rr=rnd(46,58);add(Math.cos(a)*rr,rnd(118,150),Math.sin(a)*rr,rnd(30,40))}for(let i=0;i<4;i++){const a=rnd(0,TAU);add(Math.cos(a)*24,rnd(175,195),Math.sin(a)*24,rnd(28,36))}
 const cm=M(0xffffff,{vertexColors:true});t.mat=cm;const mg=mergeGeometries(geos);mg.computeVertexNormals();const can=new THREE.Mesh(mg,cm);can.castShadow=true;can.receiveShadow=true;G.add(can);t.can=can;t.ph=rnd(0,TAU)}
{const n=170,cg=new THREE.IcosahedronGeometry(1,1),tg=new THREE.CylinderGeometry(.6,1,1,6).translate(0,.5,0),ci=new THREE.InstancedMesh(cg,M(0xffffff,{r:.9}),n*2),ti=new THREE.InstancedMesh(tg,M(0x4a2e18,{r:1}),n),d=new THREE.Object3D(),col=new THREE.Color();let k=0;
 for(let i=0;i<n;i++){const side=i%4,t=Math.random()*(S+600)-300,off=rnd(70,520);let x,z;if(side===0){x=t;z=-off}else if(side===1){x=t;z=S+off}else if(side===2){x=-off;z=t}else{x=S+off;z=t}const h=rnd(70,130),r=rnd(55,85);
  d.position.set(x,0,z);d.rotation.set(0,0,0);d.scale.set(r*.18,h,r*.18);d.updateMatrix();ti.setMatrixAt(i,d.matrix);
  for(let j=0;j<2;j++){d.position.set(x+rnd(-20,20),h+r*(.55+j*.5),z+rnd(-20,20));d.scale.set(r*(1-j*.25),r*(.85-j*.2),r*(1-j*.25));d.rotation.set(rnd(0,3),rnd(0,3),0);d.updateMatrix();ci.setMatrixAt(k,d.matrix);ci.setColorAt(k,col.setHex([0x1b4d33,0x235c3b,0x163f2a][Math.random()*3|0]));k++}}
 ci.castShadow=ti.castShadow=true;scene.add(ci,ti)}
{const blobs=[],flw=[];for(const b of bushes){for(let yy=14;yy<=b.h-14;yy+=22)for(let xx=14;xx<=b.w-14;xx+=22){const e=Math.min(xx,b.w-xx,yy,b.h-yy),r=rnd(16,22);blobs.push([b.x+xx+rnd(-5,5),Math.min(26,e*.6)+r*.55,b.y+yy+rnd(-5,5),r]);if(Math.random()<.3)flw.push([b.x+xx+rnd(-8,8),Math.min(26,e*.6)+r*1.35,b.y+yy+rnd(-8,8)])}}
 const bg_=new THREE.IcosahedronGeometry(1,1);bg_.computeVertexNormals();const im=new THREE.InstancedMesh(bg_,M(0xffffff),blobs.length),d=new THREE.Object3D(),col=new THREE.Color();
 blobs.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.scale.set(p[3],p[3]*.85,p[3]);d.rotation.set(rnd(0,3),rnd(0,3),0);d.updateMatrix();im.setMatrixAt(i,d.matrix);col.setHex([0x2b6e31,0x357d38,0x23602a,0x3f8c3c][i%4]).offsetHSL(0,0,rnd(-.03,.04));im.setColorAt(i,col)});im.castShadow=im.receiveShadow=true;scene.add(im);
 const fm=new THREE.InstancedMesh(new THREE.SphereGeometry(2.6,6,5),M(0xffffff,{emissive:0x331020}),flw.length);flw.forEach((p,i)=>{d.position.set(...p);d.scale.setScalar(1);d.rotation.set(0,0,0);d.updateMatrix();fm.setMatrixAt(i,d.matrix);fm.setColorAt(i,col.setHex(Math.random()<.5?0xffd6ec:0xff8fc0))});scene.add(fm)}
const grassMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uT:{value:0}},vertexShader:`uniform float uT;varying float vH;varying vec3 vC;attribute vec3 aCol;void main(){vec3 p=position;float h=p.y;p.x*=1.0-h*.85;vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.0);float sw=sin(uT*1.8+wp.x*.02+wp.z*.013)*.5+sin(uT*.7+wp.x*.004)*.3;wp.x+=sw*h*h*6.0;wp.z+=sw*h*h*2.0;vH=h;vC=aCol;gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`varying float vH;varying vec3 vC;void main(){vec3 c=mix(vC*.35,vC*1.15,vH);gl_FragColor=vec4(c,1.0);
#include <colorspace_fragment>
}`});
{const bl=[],okAt=(x,y)=>!solid(x,y)&&!inWater(x,y)&&!bushes.some(r=>inR(x,y,r));const tuft=(x,y,n,h0,h1,col)=>{for(let i=0;i<n;i++)bl.push([x+rnd(-8,8),y+rnd(-8,8),rnd(h0,h1),rnd(0,TAU),col])};
 for(let i=0;i<320;i++){const x=rnd(40,S-40),y=rnd(40,S-40);if(okAt(x,y))tuft(x,y,Math.round(rnd(4,7)),9,19,Math.random()<.5?[.32,.62,.2]:[.42,.66,.22])}
 for(const t of trees)for(let i=0;i<2;i++){const a=rnd(0,TAU),r=rnd(40,70),x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;if(okAt(x,y))tuft(x,y,6,12,24,[.3,.58,.2])}
 for(const p of ponds)for(let i=0;i<p.rx/7;i++){const a=rnd(0,TAU),k=rnd(.98,1.15),x=p.x+Math.cos(a)*p.rx*k,y=p.y+Math.sin(a)*p.ry*k;if(!solid(x,y))tuft(x,y,4,24,42,[.45,.55,.22])}
 const geo=new THREE.PlaneGeometry(2.6,1,1,3).translate(0,.5,0);const cols=new Float32Array(bl.length*3);bl.forEach((b,i)=>{cols[i*3]=b[4][0];cols[i*3+1]=b[4][1];cols[i*3+2]=b[4][2]});geo.setAttribute('aCol',new THREE.InstancedBufferAttribute(cols,3));
 const im=new THREE.InstancedMesh(geo,grassMat,bl.length),d=new THREE.Object3D();bl.forEach((b,i)=>{d.position.set(b[0],0,b[1]);d.rotation.set(0,b[3],rnd(-.25,.25));d.scale.set(1,b[2],1);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.frustumCulled=false;scene.add(im);
 const fl=[],pb=[];for(let i=0;i<260;i++){const x=rnd(40,S-40),y=rnd(40,S-40);if(!okAt(x,y))continue;(Math.random()<.65?fl:pb).push([x,y])}
 const d2=new THREE.Object3D(),c2=new THREE.Color(),fm=new THREE.InstancedMesh(new THREE.SphereGeometry(3,6,5),M(0xffffff),fl.length);fl.forEach((p,i)=>{d2.position.set(p[0],7,p[1]);d2.scale.set(1,.6,1);d2.updateMatrix();fm.setMatrixAt(i,d2.matrix);fm.setColorAt(i,c2.setHex([0xfff1fb,0xffd6ec,0xc9b6ff,0xfff3b0][i%4]))});scene.add(fm);
 const st=new THREE.InstancedMesh(new THREE.CylinderGeometry(.6,.6,7,4),M(0x2a6b2e),fl.length);fl.forEach((p,i)=>{d2.position.set(p[0],3.5,p[1]);d2.scale.set(1,1,1);d2.updateMatrix();st.setMatrixAt(i,d2.matrix)});scene.add(st);
 const pm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),MS({color:0x8a8278}),pb.length);pb.forEach((p,i)=>{d2.position.set(p[0],1.5,p[1]);d2.scale.set(rnd(4,8),rnd(2,4),rnd(3,6));d2.rotation.set(0,rnd(0,3),0);d2.updateMatrix();pm.setMatrixAt(i,d2.matrix)});pm.castShadow=true;scene.add(pm)}
const waterMat=new THREE.ShaderMaterial({transparent:true,uniforms:{uT:{value:0}},vertexShader:`varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`uniform float uT;varying vec2 vP;void main(){float r=length(vP);vec3 deep=vec3(.015,.09,.12),sh=vec3(.08,.32,.36);vec3 c=mix(deep,sh,smoothstep(.2,1.,r));float w=sin(vP.x*13.+uT*1.3)*sin(vP.y*15.-uT*1.1)+sin((vP.x+vP.y)*9.+uT*.8)*.5;c+=vec3(.55,.75,.8)*smoothstep(.95,1.4,w)*.45;
 float sk=smoothstep(.3,-.6,vP.x+vP.y);c+=vec3(.15,.2,.25)*sk*.6;float foam=smoothstep(.92,.99,r)*(.75+.25*sin(uT*2.));c=mix(c,vec3(.85,.95,1.),foam*.7);gl_FragColor=vec4(c,.92);
#include <colorspace_fragment>
}`});
for(const p of ponds){const mud=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),MS({color:0x3a2c1c}));mud.scale.set(p.rx+34,1,p.ry+34);mud.position.set(p.x,.7,p.y);mud.receiveShadow=true;scene.add(mud);
 const sand=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),MS({color:0xb8a27a}));sand.scale.set(p.rx+12,1,p.ry+12);sand.position.set(p.x,1,p.y);sand.receiveShadow=true;scene.add(sand);
 const w=new THREE.Mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),waterMat);w.scale.set(p.rx,1,p.ry);w.position.set(p.x,2.2,p.y);scene.add(w);
 const n=Math.round(p.rx/6),sm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),MS({color:0x9a948a}),n),d=new THREE.Object3D();for(let i=0;i<n;i++){const a=rnd(0,TAU),k=1+rnd(.04,.16);d.position.set(p.x+Math.cos(a)*p.rx*k,2,p.y+Math.sin(a)*p.ry*k);d.scale.set(rnd(4,9),rnd(3,6),rnd(4,8));d.rotation.y=rnd(0,3);d.updateMatrix();sm.setMatrixAt(i,d.matrix)}sm.castShadow=true;scene.add(sm);
 for(let i=0;i<Math.round(p.rx/30);i++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*.72,ll=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.6,16,1,false,.3,TAU-.3),M(0x4f9a3a));const s=rnd(9,15);ll.scale.set(s,1,s);ll.position.set(p.x+Math.cos(a)*p.rx*r,2.8,p.y+Math.sin(a)*p.ry*r);ll.rotation.y=rnd(0,TAU);scene.add(ll);if(Math.random()<.45){const fl=new THREE.Mesh(new THREE.SphereGeometry(3.5,8,6),M(0xffc6e2,{emissive:0x401020}));fl.position.copy(ll.position).y+=2.5;scene.add(fl)}}}
/* intérieurs */
const woodT=tx(woodCanvas(false),[RW/170,RH/170]),woodD=tx(woodCanvas(true),[1,1]);
const furnBuild={
 table(G,f){const wm=M(0xa86a38,{map:woodD});const t=new THREE.Mesh(new THREE.BoxGeometry(f.w,6,f.h),wm);t.position.y=33;G.add(t);for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){const l=new THREE.Mesh(new THREE.BoxGeometry(5,30,5),M(0x4a2a12));l.position.set(a*(f.w/2-6),15,b*(f.h/2-6));G.add(l)}
  const pl=new THREE.Mesh(new THREE.CylinderGeometry(10,10,1.5,16),M(0xe9e4d8));pl.position.set(-30,36.5,0);G.add(pl);const cd=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,12,8),M(0xf2ead8));cd.position.set(30,42,-8);G.add(cd);const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xffc060,blending:THREE.AdditiveBlending,depthWrite:false}));fl.scale.set(16,22,1);fl.position.set(30,52,-8);G.add(fl);f.fl=fl},
 chair(G,f){const wm=M(0x8a5a2e);const s=new THREE.Mesh(new THREE.BoxGeometry(f.w,4,f.h),wm);s.position.y=20;G.add(s);const b=new THREE.Mesh(new THREE.BoxGeometry(f.w,26,4),wm);b.position.set(0,33,-f.h/2+2);G.add(b);for(const [a,c] of[[-1,-1],[1,-1],[-1,1],[1,1]]){const l=new THREE.Mesh(new THREE.BoxGeometry(3,20,3),M(0x4a2a12));l.position.set(a*(f.w/2-3),10,c*(f.h/2-3));G.add(l)}},
 bed(G,f){const fr=new THREE.Mesh(new THREE.BoxGeometry(f.w,18,f.h),M(0x5a3418));fr.position.y=9;G.add(fr);const ma=new THREE.Mesh(new THREE.BoxGeometry(f.w-6,8,f.h-6),M(0xece6dc));ma.position.y=21;G.add(ma);
  const bl=new THREE.Mesh(new THREE.BoxGeometry(f.w-2,9,f.h*.62),M(0x9c2f34));bl.position.set(0,23,f.h*.18);G.add(bl);const pi=new THREE.Mesh(new THREE.BoxGeometry(f.w-24,7,24),M(0xfaf6ef));pi.position.set(0,27,-f.h/2+18);G.add(pi);const hb=new THREE.Mesh(new THREE.BoxGeometry(f.w+4,50,6),M(0x6e4220,{map:woodD}));hb.position.set(0,25,-f.h/2);G.add(hb)},
 barrel(G,f){const b=new THREE.Mesh(new THREE.CylinderGeometry(f.w/2*.92,f.w/2*.92,50,14),M(0x9a6a3a,{map:woodD}));b.position.y=25;G.add(b);for(const y of[10,40]){const r=new THREE.Mesh(new THREE.TorusGeometry(f.w/2*.95,1.6,6,18),M(0x2b2b30));r.rotation.x=Math.PI/2;r.position.y=y;G.add(r)}const lid=new THREE.Mesh(new THREE.CylinderGeometry(f.w/2*.85,f.w/2*.85,1,14),M(0xb9824a));lid.position.y=50.5;G.add(lid)},
 crate(G,f){const b=new THREE.Mesh(new THREE.BoxGeometry(f.w,48,f.h),M(0xb98a4e,{map:woodD}));b.position.y=24;G.add(b)},
 shelf(G,f){const fr=new THREE.Mesh(new THREE.BoxGeometry(f.w,118,f.h),M(0x3a2210));fr.position.y=59;G.add(fr);const cols=[0x7b2cbf,0x2a9d8f,0xe76f51,0xe9c46a,0x3a86ff,0x8d99ae,0x9b2226];
  for(let s=0;s<3;s++){const y=14+s*36;const pl=new THREE.Mesh(new THREE.BoxGeometry(f.w-4,3,f.h+2),M(0x6e4220));pl.position.set(0,y,2);G.add(pl);let xx=-f.w/2+6;while(xx<f.w/2-12){const bw=rnd(5,9),bh=rnd(16,26);const bk=new THREE.Mesh(Math.random()<.7?new THREE.BoxGeometry(bw,bh,14):new THREE.CylinderGeometry(bw*.6,bw*.6,bh*.8,8),M(cols[Math.random()*cols.length|0]));bk.position.set(xx+bw/2,y+1.5+bh/2,f.h/2-6);G.add(bk);xx+=bw+1}}},
 fire(G,f){const st=new THREE.Mesh(new THREE.BoxGeometry(f.w,130,f.h),MS({map:stoneSide}));st.position.y=65;G.add(st);const op=new THREE.Mesh(new THREE.BoxGeometry(76,52,6),new THREE.MeshBasicMaterial({color:0x0d0604}));op.position.set(0,26,f.h/2+.5);G.add(op);
  const ma=new THREE.Mesh(new THREE.BoxGeometry(f.w+16,8,f.h+10),M(0x5a3620));ma.position.y=74;G.add(ma);const fg=new THREE.Group();fg.position.set(0,2,f.h/2+4);G.add(fg);f.fire=[];
  for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(8-i,30-i*4,8,1,true),new THREE.MeshBasicMaterial({color:[0xff5a14,0xff8c28,0xffbe46,0xfff0a0][i],transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));c.position.set(rnd(-10,10),15,rnd(-2,2));fg.add(c);f.fire.push(c)}}
};
for(const r of rooms){const G=new THREE.Group();G.position.set(r.x,0,r.y);scene.add(G);r.g=G;
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(RW,RH).rotateX(-Math.PI/2),MS({map:woodT,bumpMap:woodT,bumpScale:3,roughness:.6}));fl.position.set(RW/2,.5,RH/2);fl.receiveShadow=true;G.add(fl);
 const rug=new THREE.Mesh(new THREE.PlaneGeometry(320,190).rotateX(-Math.PI/2),M(0x7a2228));rug.position.set(RW/2,1,245);rug.receiveShadow=true;G.add(rug);const rb=new THREE.Mesh(new THREE.PlaneGeometry(300,170).rotateX(-Math.PI/2),M(0xa33a3a));rb.position.set(RW/2,1.2,245);G.add(rb);
 const wm=MS({map:psT});const bw=new THREE.Mesh(new THREE.BoxGeometry(RW+32,140,16),wm);bw.position.set(RW/2,70,-8);bw.receiveShadow=true;G.add(bw);
 for(const sx_ of[-8,RW+8]){const sw=new THREE.Mesh(new THREE.BoxGeometry(16,140,RH+16),wm);sw.position.set(sx_,70,RH/2);sw.receiveShadow=true;sw.castShadow=true;G.add(sw)}
 for(const sx_ of[(RW/2-40)/2,RW-(RW/2-40)/2]){const fw=new THREE.Mesh(new THREE.BoxGeometry(RW/2-40,24,14),MS({map:stoneSide}));fw.position.set(sx_,12,RH+7);G.add(fw)}
 const dl=new THREE.Mesh(new THREE.PlaneGeometry(80,60).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));dl.position.set(RW/2,1.5,RH-20);G.add(dl);
 for(const f of r.furn){const fg=new THREE.Group();fg.position.set(f.x-r.x+f.w/2,0,f.y-r.y+f.h/2);G.add(fg);furnBuild[f.k](fg,f);fg.traverse(o=>{if(o.isMesh&&o.material.type!=='MeshBasicMaterial'){o.castShadow=true;o.receiveShadow=true}})}}
/* ---------- Personnages 3D ---------- */
const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,4,10).translate(0,-l/2-r*.3,0);
function P3(geo,col,parent,pos,o={}){const mat=col&&col.isMaterial?col:M(col,o.m||{});const m=new THREE.Mesh(geo,mat);m.castShadow=true;if(pos)m.position.set(pos[0],pos[1],pos[2]);if(o.rot)m.rotation.set(o.rot[0],o.rot[1],o.rot[2]);if(o.sc)m.scale.set(o.sc[0],o.sc[1],o.sc[2]);parent.add(m);if(o.ol!==0){const q=new THREE.Mesh(geo,OUTM);q.scale.setScalar(1+((o.ol||1.07)-1)*.5);q.castShadow=false;m.add(q)}return m}
const CFG={
 ninja:{skin:0xf2cfb1,top:0x26345e,pants:0x1d2647,shoe:0x121218,sleeve:0x26345e,hair:0x18182a},
 sniper:{skin:0xf4d4b8,top:0x1f8174,pants:0x4a3424,shoe:0x2e1c10,sleeve:0x1f8174,hair:0xe0ad4a},
 mage:{skin:0xf4d4b8,top:0x5a2382,pants:0x3a1758,shoe:0x2a1238,sleeve:0x5a2382,hair:0xe6e0f5},
 wolf:{skin:0x5b6886,top:0x566381,pants:0x4a5672,shoe:0x2a3247,sleeve:0x566381,hair:0x434e69}
};
function weapon3(cls,G){
 if(cls==='ninja'){P3(new THREE.CylinderGeometry(1.4,1.4,14,6),0x8e1421,G,[0,0,0]);P3(new THREE.CylinderGeometry(4,4,1.4,10),0xc8aa6e,G,[0,-7.5,0],{m:{emissive:0x302008}});
  const bl=new THREE.BoxGeometry(1.2,46,3.6).translate(0,-31,0);P3(bl,new THREE.MeshStandardMaterial({color:0xe8f0ff,metalness:.9,roughness:.18,emissive:0x203040}),G,[0,0,0],{ol:1.04})}
 else if(cls==='sniper'){P3(new THREE.BoxGeometry(4,16,6).translate(0,7,0),0x7b4a22,G,[0,0,0]);P3(new THREE.CylinderGeometry(1.6,1.6,58,8).translate(0,-27,0),new THREE.MeshStandardMaterial({color:0x3a3d4a,metalness:.8,roughness:.3}),G,[0,0,1.5]);
  P3(new THREE.CylinderGeometry(2.2,2.2,18,10).translate(0,-10,0),0x1a1b22,G,[0,0,6]);P3(new THREE.CircleGeometry(2,12),new THREE.MeshBasicMaterial({color:0x7bdff2}),G,[0,-19.2,6],{rot:[Math.PI/2,0,0],ol:0})}
 else if(cls==='mage'){P3(new THREE.CylinderGeometry(1.5,1.8,74,7).translate(0,6,0),0x6b4220,G,[0,0,0]);P3(new THREE.TorusGeometry(4,1,6,12),0xc8aa6e,G,[0,40,0],{m:{emissive:0x302008}});
  const cr=P3(new THREE.OctahedronGeometry(6,0),new THREE.MeshStandardMaterial({color:0x4cc9f0,emissive:0x2a90ff,emissiveIntensity:1.6,metalness:.2,roughness:.2}),G,[0,49,0],{ol:1.1});G.userData.cr=cr;
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0x6fd0ff,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));gl.scale.set(34,34,1);gl.position.y=49;G.add(gl);G.userData.gl=gl}
}
function claws(G){for(let i=-1;i<=1;i++)P3(new THREE.ConeGeometry(1.1,10,5).translate(0,-5,0),0xf0ece4,G,[i*2.2,-1,1.5],{rot:[.4,0,0],ol:1.1})}
function buildHuman(cls){const C=CFG[cls],R={root:new THREE.Group(),cls},W_=cls==='wolf';const body=new THREE.Group();R.root.add(body);R.body=body;
 const hip=new THREE.Group();hip.position.y=33;body.add(hip);R.hip=hip;R.legs=[];
 for(const s of[-1,1]){const th=new THREE.Group();th.position.set(s*4.8,0,0);hip.add(th);P3(cap(W_?4.2:3.4,11),C.pants,th);const kn=new THREE.Group();kn.position.y=-16;th.add(kn);P3(cap(W_?3.6:2.9,11),C.pants,kn);P3(new THREE.BoxGeometry(W_?7:5.8,3.8,W_?11:10),C.shoe,kn,[0,-16.2,2],{m:{r:.45}});if(!W_)P3(new THREE.CylinderGeometry(3.4,3.2,7,10),C.shoe,kn,[0,-12.5,0],{m:{r:.45}});R.legs.push({th,kn})}
 const sp=new THREE.Group();hip.add(sp);R.spine=sp;
 const tor=P3(new THREE.CylinderGeometry(W_?11:8.6,W_?8:6.8,W_?24:22,12).translate(0,W_?12:11,0),C.top,sp,[0,0,0],{sc:[1,1,.74]});
 P3(new THREE.CylinderGeometry(7.2,7.6,5,12),cls==='ninja'?0xb8202d:cls==='sniper'?0x3f2612:cls==='mage'?0xc8aa6e:0x46536e,sp,[0,2.5,0],{sc:[1,1,.78],m:cls==='mage'?{emissive:0x201000}:{}});
 P3(new THREE.CylinderGeometry(2.8,3,5,8),C.skin,sp,[0,24.5,0],{ol:0});
 const hd=new THREE.Group();hd.position.y=26;sp.add(hd);R.head=hd;
 R.arms=[];for(const s of[-1,1]){const sh=new THREE.Group();sh.position.set(s*(W_?12:10),W_?21:20,0);sp.add(sh);P3(cap(W_?3.6:2.6,10),C.sleeve,sh);const el=new THREE.Group();el.position.y=-13.5;sh.add(el);P3(cap(W_?3.3:2.4,10),C.sleeve,el);
  P3(new THREE.SphereGeometry(W_?3.4:2.8,12,10),cls==='ninja'?0x1a1a24:cls==='sniper'?0x3f2612:C.skin,el,[0,-13.6,0],{m:{r:.5}});if(!W_)P3(new THREE.CylinderGeometry(3,2.7,4,10),cls==='mage'?0xc8aa6e:cls==='ninja'?0xd9d2c0:0x3f2612,el,[0,-11,0],{ol:1.04});const wg=new THREE.Group();wg.position.y=-14;el.add(wg);if(W_)claws(wg);R.arms.push({sh,el,wg})}
 R.wg=R.arms[0].wg;if(!W_)weapon3(cls,R.wg);if(cls==='ninja'||W_){R.tipA=new THREE.Object3D();R.tipB=new THREE.Object3D();R.tipA.position.y=W_?-2:-14;R.tipB.position.y=W_?-16:-58;R.wg.add(R.tipA,R.tipB)}
 EXTRA[cls](R,C,hd,sp,hip);
 R.mats=[];R.root.traverse(o=>{if(o.isMesh&&o.material!==OUTM&&!R.mats.includes(o.material))R.mats.push(o.material)});R.root.traverse(o=>{if(o.isSprite)o.castShadow=false});
 return R}
const EXTRA={
 ninja(R,C,hd,sp){for(const s of[-1,1])P3(new THREE.SphereGeometry(5.5,12,8,0,TAU,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x2e3a5a,metalness:.6,roughness:.35}),sp,[s*10,21,0],{sc:[1,.7,1]});P3(new THREE.BoxGeometry(3,6,8),0x2b2b33,sp,[-7.5,4,-3],{m:{r:.5}});
 P3(new THREE.SphereGeometry(9.6,22,16),C.skin,hd,[0,9.5,0]);
  P3(new THREE.SphereGeometry(10,20,12,0,TAU,Math.PI*.55,Math.PI*.42),0x2b3a68,hd,[0,9.5,0],{ol:1.03});
  P3(new THREE.TorusGeometry(10,1.6,6,24),0xb8202d,hd,[0,14,0],{rot:[Math.PI/2,0,0],ol:1.05});P3(new THREE.BoxGeometry(7,3.6,1.5),new THREE.MeshStandardMaterial({color:0xdde4ee,metalness:.8,roughness:.25}),hd,[0,14,10.2],{ol:1.1});
  for(let i=0;i<11;i++){const a=i/11*Math.PI*1.6-Math.PI*.3,e=rnd(.15,.9);P3(new THREE.ConeGeometry(3.6,13,5),C.hair,hd,[Math.sin(a)*6,17+Math.cos(e)*3,-Math.cos(a)*6+1],{rot:[-Math.cos(a)*e*1.2,0,Math.sin(a)*e*1.2]})}
  P3(new THREE.SphereGeometry(9.9,16,10,0,TAU,0,Math.PI*.42),C.hair,hd,[0,10.5,-.6],{ol:1.03});
  R.face=P3(new THREE.PlaneGeometry(14,14),new THREE.MeshStandardMaterial({roughness:.6,map:faceCanvas('ninja'),transparent:true,depthWrite:false}),hd,[0,10.5,9.6],{ol:0});
  R.scarf=[];let par=sp;for(let i=0;i<4;i++){const g_=new THREE.Group();g_.position.set(i?0:-3,i?0:22,i?-7:-5);par.add(g_);P3(new THREE.BoxGeometry(5-i*.6,2,8).translate(0,0,-4),0xb8202d,g_);R.scarf.push(g_);par=g_}
  P3(new THREE.TorusGeometry(4.2,2,6,14),0xb8202d,sp,[0,22.5,0],{rot:[Math.PI/2,0,0]})},
 sniper(R,C,hd,sp,hip){for(const s of[-1,1])P3(new THREE.BoxGeometry(4,5,3),0x4a2e16,hip,[s*7,-1,3],{m:{r:.5}});P3(new THREE.TorusGeometry(7,2.2,6,14,Math.PI),0x16584f,sp,[0,22,0],{rot:[-Math.PI/2+.3,0,0]});
 P3(new THREE.SphereGeometry(9.6,22,16),C.skin,hd,[0,9.5,0]);P3(new THREE.SphereGeometry(10.2,20,12,0,TAU,0,Math.PI*.5),C.hair,hd,[0,9.8,-.4],{ol:1.03});
  P3(new THREE.SphereGeometry(10.1,16,8,-Math.PI*.35,Math.PI*.7,Math.PI*.18,Math.PI*.2),C.hair,hd,[0,10,.2],{ol:1.02});
  const pt=new THREE.Group();pt.position.set(0,16,-8);hd.add(pt);P3(new THREE.ConeGeometry(4,22,8).translate(0,-11,0),C.hair,pt,[0,0,0],{rot:[Math.PI*.15,0,0]});R.pony=pt;
  P3(new THREE.TorusGeometry(10.3,1,6,24),0x25252f,hd,[0,15,0],{rot:[Math.PI/2+.25,0,0],ol:0});for(const s of[-1,1])P3(new THREE.CylinderGeometry(3,3,2.6,12),new THREE.MeshStandardMaterial({color:0x3aa0ff,emissive:0x0a3a6a,metalness:.6,roughness:.15}),hd,[s*4,17.2,8.2],{rot:[Math.PI/2+.5,0,0]});
  R.face=P3(new THREE.PlaneGeometry(14,14),new THREE.MeshStandardMaterial({roughness:.6,map:faceCanvas('sniper'),transparent:true,depthWrite:false}),hd,[0,9.8,9.6],{ol:0});
  const sk=P3(new THREE.CylinderGeometry(8,11.5,18,12,1,true).translate(0,-9,0),new THREE.MeshStandardMaterial({roughness:.82,color:0x1b6e64,side:THREE.DoubleSide}),hip,[0,2,0],{sc:[1,1,.8]});R.skirt=sk;
  P3(new THREE.BoxGeometry(2.6,24,1.4),0x3f2612,sp,[0,13,6.6],{rot:[0,0,.75],ol:0})},
 mage(R,C,hd,sp,hip){for(const a of R.arms)P3(new THREE.ConeGeometry(5,10,10,1,true).translate(0,-5,0),new THREE.MeshStandardMaterial({color:0x5a2382,roughness:.8,side:THREE.DoubleSide}),a.el,[0,-4,0]);for(let i=0;i<5;i++)P3(new THREE.BoxGeometry(3,rnd(14,22),2),C.hair,hd,[-8+i*4,0,-7.5],{rot:[.15,0,rnd(-.1,.1)],ol:1.04});
 P3(new THREE.SphereGeometry(9.6,22,16),C.skin,hd,[0,9.5,0]);P3(new THREE.SphereGeometry(10.2,20,12,0,TAU,0,Math.PI*.52),C.hair,hd,[0,9.8,-.4],{ol:1.03});
  P3(new THREE.BoxGeometry(18,22,5),C.hair,hd,[0,-1,-6.5],{ol:1.04});
  R.face=P3(new THREE.PlaneGeometry(14,14),new THREE.MeshStandardMaterial({roughness:.6,map:faceCanvas('mage'),transparent:true,depthWrite:false}),hd,[0,9.6,9.6],{ol:0});
  P3(new THREE.CylinderGeometry(16,16,1.6,24),0x3e1660,hd,[0,16.5,0]);const hat=new THREE.Group();hat.position.y=17;hd.add(hat);R.hat=hat;P3(new THREE.ConeGeometry(9.5,30,14).translate(0,15,0),0x5a2382,hat,[0,0,0],{rot:[-.25,0,0]});
  P3(new THREE.CylinderGeometry(9.8,9.8,3.2,16),0xc8aa6e,hd,[0,18.6,0],{m:{emissive:0x302008}});
  const st=P3(new THREE.OctahedronGeometry(2.6,0),new THREE.MeshStandardMaterial({color:0xffe9a8,emissive:0xffc040,emissiveIntensity:1.5}),hat,[0,12,5.5],{ol:0});
  const rb=P3(new THREE.CylinderGeometry(7.5,14,34,14,1,true).translate(0,-17,0),new THREE.MeshStandardMaterial({roughness:.82,color:0x4e1d74,side:THREE.DoubleSide}),hip,[0,2,0],{sc:[1,1,.85]});R.skirt=rb;
  P3(new THREE.TorusGeometry(13.6,.9,6,24),0xc8aa6e,rb,[0,-31,0],{rot:[Math.PI/2,0,0],ol:0})},
 wolf(R,C,hd,sp,hip){const fur=0x566381;
  P3(new THREE.DodecahedronGeometry(13,1),0x434e69,sp,[0,24,-3],{sc:[1.1,.9,1]});
  P3(new THREE.SphereGeometry(10,18,14),fur,hd,[0,9,2]);P3(new THREE.ConeGeometry(5.4,13,10).translate(0,6.5,0),0xc9d2e6,hd,[0,6.5,10],{rot:[Math.PI/2,0,0]});P3(new THREE.SphereGeometry(2.2,8,6),0x0a0a10,hd,[0,6.6,23]);
  for(const s of[-1,1]){P3(new THREE.ConeGeometry(4,13,6).translate(0,6.5,0),0x434e69,hd,[s*6,16,-1],{rot:[0,0,-s*.35]});const e=P3(new THREE.SphereGeometry(1.9,8,6),new THREE.MeshBasicMaterial({color:0xff2a20}),hd,[s*3.6,11.5,8.6],{ol:0});
   const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xff3020,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));gl.scale.set(11,11,1);gl.position.copy(e.position);hd.add(gl)}
  for(const s of[-1,1])P3(new THREE.ConeGeometry(1,4,4),0xffffff,hd,[s*2.4,2.6,15],{rot:[Math.PI,0,0],ol:0});
  R.tail=[];let par=hip;for(let i=0;i<4;i++){const g_=new THREE.Group();g_.position.set(0,i?0:-2,i?-7:-6);par.add(g_);P3(new THREE.SphereGeometry(4.6-i*.7,8,6).translate(0,0,-3.5),fur,g_,[0,0,0],{sc:[1,1,1.6]});R.tail.push(g_);par=g_}
  for(const a of R.arms)a.wg.rotation.x=.3}
};
function buildMinion(){const R={root:new THREE.Group(),cls:'minion'};const b=new THREE.Group();R.root.add(b);R.body=b;
 P3(new THREE.ConeGeometry(14,40,12,1,true).translate(0,20,0),new THREE.MeshStandardMaterial({roughness:.82,color:0x3a2d4c,side:THREE.DoubleSide}),b,[0,0,0]);
 P3(new THREE.SphereGeometry(10,14,12),0x3a2d4c,b,[0,40,0]);P3(new THREE.SphereGeometry(7.4,14,10),new THREE.MeshBasicMaterial({color:0x07040b}),b,[0,39,4],{ol:0});
 for(const s of[-1,1]){P3(new THREE.SphereGeometry(1.8,8,6),new THREE.MeshBasicMaterial({color:0xffd23a}),b,[s*3,40,10.4],{ol:0});const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xffa020,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));gl.scale.set(10,10,1);gl.position.set(s*3,40,11);b.add(gl)}
 const arm=new THREE.Group();arm.position.set(-9,26,4);b.add(arm);R.arm=arm;P3(new THREE.ConeGeometry(1.8,16,5).translate(0,8,0),new THREE.MeshStandardMaterial({color:0xd0d4e0,metalness:.7,roughness:.3}),arm,[0,0,0],{rot:[Math.PI/2,0,0]});
 R.mats=[];R.root.traverse(o=>{if(o.isMesh&&o.material!==OUTM&&!R.mats.includes(o.material))R.mats.push(o.material)});return R}
const MD={};
const MCFG={ninja:{file:'kenji.json',atk:'slash',sub:{slash:[.55,1.45],hit:[.5,1.1]},idleLoop:'pp',atkWin:.42,atkTS:2.1},
 sniper:{file:'sniper.json',atk:'shoot',sub:{hit:[.3,.9]},idleLoop:'rep',atkWin:.6,atkTS:1}};
async function loadModel(cls){const C=MCFG[cls];try{const res=await fetch(C.file);if(!res.ok)throw new Error(res.status);const jj=await res.json();const bs=atob(jj.glb),u8=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u8[i]=bs.charCodeAt(i);
 const g=await new GLTFLoader().parseAsync(u8.buffer,'');const src=g.scene;src.updateMatrixWorld(true);const bb=new THREE.Box3(),v=new THREE.Vector3();src.traverse(o=>{if(o.isBone)bb.expandByPoint(o.getWorldPosition(v))});
 const h=(bb.max.y-bb.min.y)*1.1,clips={};for(const a of g.animations){const sb=C.sub[a.name];clips[a.name]=sb?THREE.AnimationUtils.subclip(a,a.name+'S',Math.round(sb[0]*30),Math.round(sb[1]*30),30):a}
 src.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;for(const m of [].concat(o.material)){m.roughness=.8;m.metalness=0}}});
 MD[cls]={src,scale:112/h,clips}}catch(err){console.warn('model '+cls,err)}}
function buildReal(cls){const D=MD[cls],C=MCFG[cls],R={root:new THREE.Group(),cls:cls+'M',mcls:cls,real:true};const m=SkeletonUtils.clone(D.src);m.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(x=>x.clone()):o.material.clone()});
 const hold=new THREE.Group();hold.scale.setScalar(D.scale);hold.add(m);R.root.add(hold);R.model=m;R.hold=hold;
 R.mixer=new THREE.AnimationMixer(m);R.act={};for(const k in D.clips)R.act[k]=R.mixer.clipAction(D.clips[k]);if(C.idleLoop==='pp')R.act.idle.setLoop(THREE.LoopPingPong);
 for(const k of[C.atk,'hit','death'])if(R.act[k]){R.act[k].setLoop(k==='shoot'?THREE.LoopRepeat:THREE.LoopOnce);R.act[k].clampWhenFinished=true}R.cur='idle';R.act.idle.play();
 let hand=null;m.traverse(o=>{if(o.isBone&&/RightHand$/.test(o.name))hand=o});const kg=new THREE.Group();
 if(cls==='ninja')kg.rotation.z=Math.PI/2;else kg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(0,-1,0),new THREE.Vector3(1,0,0)));
 (hand||m).add(kg);R.kg=kg;R.hand=hand;weapon3(cls,kg);if(cls==='ninja'){R.tipA=new THREE.Object3D();R.tipB=new THREE.Object3D();R.tipA.position.y=-14;R.tipB.position.y=-58;kg.add(R.tipA,R.tipB)}
 R.mats=[];R.root.traverse(o=>{if(o.isMesh&&o.material!==OUTM)for(const mm of [].concat(o.material))if(!R.mats.includes(mm))R.mats.push(mm)});return R}
async function loadStatic(key,file){try{const res=await fetch(file);if(!res.ok)throw new Error(res.status);const jj=await res.json();const bs=atob(jj.glb),u8=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u8[i]=bs.charCodeAt(i);const g=await new GLTFLoader().parseAsync(u8.buffer,'');MD[key]={src:g.scene}}catch(err){console.warn('model '+key,err)}}
function upgradeHouses(){const D=MD.house;if(!D)return;D.src.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(D.src),sz=bb.getSize(new THREE.Vector3()),sc=280/sz.x;
 for(const h of houses){for(const c of h.g.children)c.visible=false;const m=D.src.clone(true);m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.roughness=.85;o.material.metalness=0;o.castShadow=o.receiveShadow=true}});
  m.scale.setScalar(sc);m.position.set(-(bb.min.x+sz.x/2)*sc,-bb.min.y*sc,-(bb.min.z+sz.z/2)*sc-30);h.g.add(m);h.mats=[];m.traverse(o=>{if(o.isMesh)h.mats.push(o.material)});h._a=undefined;h.real=true}}
const _ws=new THREE.Vector3();
function animModel(R,e,dt){const C=MCFG[R.mcls],root=R.root;root.rotation.set(0,Math.atan2(Math.cos(e.ang),Math.sin(e.ang)),0);root.scale.setScalar(e.spawnT>0?easeBack(Math.max(.05,1-e.spawnT/.45)):1);
 if(!R.kgFix&&R.hand){root.updateMatrixWorld(true);R.hand.getWorldScale(_ws);R.kg.scale.setScalar(1/_ws.x*(root.scale.x||1));R.kgFix=true}
 const mvg=Math.hypot(e.vx||0,e.vy||0)>10;let want;
 if(e.dead)want='death';else if(e.atkT<C.atkWin&&!(R.mcls==='sniper'&&mvg))want=C.atk;else if(e.hurtT<.35&&R.cur!==C.atk)want='hit';else if(mvg||e.dash)want='run';else want='idle';
 if(!R.act[want])want='idle';
 const restart=(want===C.atk&&R.cur===C.atk&&e.atkT<R.lastAtk&&C.atk!=='shoot')||(want==='hit'&&R.cur==='hit'&&e.hurtT<R.lastHurt);
 if(want!==R.cur||restart){const old=R.act[R.cur],nw=R.act[want];nw.reset();nw.setEffectiveWeight(1);nw.play();if(old!==nw){old.fadeOut(.12);nw.fadeIn(want==='shoot'?.06:.1)}R.cur=want}
 R.lastAtk=e.atkT;R.lastHurt=e.hurtT;R.act[C.atk].timeScale=C.atkTS;if(R.act.hit)R.act.hit.timeScale=1.6;R.act.death.timeScale=1.8;R.act.run.timeScale=e.dash?2.2:Math.max(.7,Math.hypot(e.vx||0,e.vy||0)/250)*1.05;
 R.model.rotation.x=e.dash?.35:0;
 if(R.mcls==='sniper'){const rec=e.atkT<.16?(1-e.atkT/.16)**2:0;R.hold.position.z=-rec*5;R.hold.rotation.x=-rec*.08;R.kg.position.set(0,0,0);R.kg.translateY(-rec*5)}
 R.mixer.update(dt)}
const easeBack=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
function animRig(R,e,dt){const mvg=Math.hypot(e.vx||0,e.vy||0)>10,ph=(e.walkT||0)*11,T=e.atkT===undefined?9:e.atkT,p=Math.min(1,T/.24),act=T<.24,hurt=e.hurtT<.16?1-e.hurtT/.16:0;
 const root=R.root;root.rotation.set(0,Math.atan2(Math.cos(e.ang),Math.sin(e.ang)),0);
 const sc=(R.cls==='wolf'?1.6:R.cls==='minion'?1.22:1.38)*(e.spawnT>0?easeBack(Math.max(.05,1-e.spawnT/.45)):1);root.scale.setScalar(sc);
 if(e.dead){const q=Math.min(1,(e.deadT||0)/.5);root.rotation.z=q*1.4;root.position.y=-q*6;root.scale.setScalar(sc*(1-Math.max(0,(e.deadT-.45)/.3)));return}
 if(R.cls==='minion'){R.body.position.y=Math.sin(now*4+e.x*.02)*2.5+3;R.arm.rotation.x=act?-Math.sin(p*Math.PI)*1.2:-.2;R.arm.position.z=4+(act?Math.sin(p*Math.PI)*8:0);R.body.rotation.x=-hurt*.4;return}
 const sw=mvg?Math.sin(ph):0;R.legs[0].th.rotation.x=sw*.75;R.legs[1].th.rotation.x=-sw*.75;
 R.legs[0].kn.rotation.x=mvg?Math.max(0,Math.sin(ph+1.4))*1.2:0;R.legs[1].kn.rotation.x=mvg?Math.max(0,Math.sin(ph+1.4+Math.PI))*1.2:0;
 R.body.position.y=mvg?Math.abs(Math.cos(ph))*1.8:Math.sin(now*2.6+e.x*.01)*.35;
 let lean=mvg?.14:0;if(R.cls==='wolf')lean+=.3;if(e.dash)lean=.6;lean-=hurt*.45;R.spine.rotation.set(lean,0,0);R.hip.rotation.y=mvg?sw*.08:0;
 const A=R.arms,L=A[1],Rt=A[0];L.sh.rotation.set(-sw*.6,0,.12);L.el.rotation.set(-.3,0,0);Rt.sh.rotation.set(sw*.5,0,-.12);Rt.el.rotation.set(-.35,0,0);Rt.wg.rotation.set(0,0,0);
 if(R.cls==='ninja'){Rt.sh.rotation.set(-.55,0,-.25);Rt.el.rotation.set(-.6,0,0);Rt.wg.rotation.set(-.6,0,0);
  if(act){const q=p<.2?-.25*(p/.2):-.25+1.25*(1-(1-(p-.2)/.8)**3);Rt.sh.rotation.set(-1.35,0,-1.25+2.4*q);Rt.el.rotation.set(-.15,0,0);Rt.wg.rotation.set(0,0,0);R.spine.rotation.y=.6-1.2*q;L.sh.rotation.set(-.4,0,.9-q*.6);R.legs[0].th.rotation.x=-.35;R.legs[1].th.rotation.x=.45}
  if(e.dash){Rt.sh.rotation.set(.9,0,-.3);L.sh.rotation.set(.9,0,.3)}
  const w=Math.sin(now*(mvg?15:5));R.scarf.forEach((g_,i)=>{g_.rotation.set((mvg?.5:.25)+w*.2*(i+1)*.5,Math.sin(now*(mvg?13:4)+i)*.25,0)})}
 else if(R.cls==='sniper'){const rec=T<.16?(1-T/.16)**2:0;R.legs[0].th.rotation.x+=mvg?0:-.15;R.legs[1].th.rotation.x+=mvg?0:.2;Rt.sh.rotation.set(-1.45+rec*.55,0,-.05);Rt.el.rotation.set(-.05,0,0);L.sh.rotation.set(-1.3+rec*.5,0,.62);L.el.rotation.set(-.55,0,0);R.spine.rotation.x-=rec*.25;R.body.position.z=-rec*4;
  Rt.wg.rotation.set(0,0,0);R.pony.rotation.set(Math.PI*.15+(mvg?Math.sin(ph*2)*.25:Math.sin(now*2)*.05),0,mvg?Math.sin(ph)*.3:0);R.skirt.rotation.x=mvg?-.12:0}
 else if(R.cls==='mage'){const cst=act?Math.sin(p*Math.PI):0;Rt.sh.rotation.set(-.35-cst*.6,0,-.18);Rt.el.rotation.set(-.95,0,0);Rt.wg.rotation.set(1.3+cst*1.8,0,0);
  const gl=Rt.wg.userData.gl;if(gl){const s=34+Math.sin(now*6)*4+cst*26;gl.scale.set(s,s,1)}const cr=Rt.wg.userData.cr;if(cr)cr.rotation.y+=dt*2;R.skirt.rotation.z=mvg?Math.sin(ph)*.06:0;R.hat.rotation.z=Math.sin(now*1.6)*.05}
 else if(R.cls==='wolf'){Rt.sh.rotation.set(-.8,0,-.25);L.sh.rotation.set(-.8,0,.25);Rt.el.rotation.set(-.7,0,0);L.el.rotation.set(-.7,0,0);
  if(act){const q=Math.sin(p*Math.PI),q2=Math.sin(Math.min(1,p*1.6)*Math.PI);Rt.sh.rotation.set(-1.6,0,-1.1+q*1.9);L.sh.rotation.set(-1.3,0,1.1-q2*1.2);Rt.el.rotation.x=L.el.rotation.x=-.1;R.spine.rotation.x+=q*.25;R.spine.rotation.y=-.4+q*.8}
  if(!mvg)L.sh.rotation.x=Rt.sh.rotation.x;R.tail.forEach((g_,i)=>g_.rotation.set(.25+Math.sin(now*(mvg?12:3)+i*.6)*.18,Math.sin(now*(mvg?10:2.5)+i)*.35,0))}}
/* ---------- État du jeu ---------- */
let shakeT=0,hitStop=0,fade=0,P=null,ents=[],buls=[],fx=[],txt=[],feed=[],state='menu',deaths=0,tLast=0,winner=null,hintT=0,pick='ninja';
const isC=e=>e.cls!=='minion';
const canHit=(a,b)=>a!==b&&!(a.cls==='minion'&&b.cls==='minion');
const spd=e=>(e.wolf>0?330:CL[e.cls].sp)*(e.wet>0?.55:1);
function mk(cls,n,bot){const d=CL[cls];return{cls,n,bot,x:0,y:0,vx:0,vy:0,r:cls==='minion'?18:24,hp:d.hp,max:d.hp,ang:0,ammo:3,rl:0,cd:0,hurtT:9,shotT:9,atkT:9,spawnT:0,wet:0,sup:0,dead:false,rt:0,k:0,wolf:0,dash:null,poison:null,walkT:0,placed:false,room:null,doorCd:0,ai:{wx:S/2,wy:S/2,wt:0,s:1,st:0,rt:0,tg:null}}}
function free(x,y,r){return !inWater(x,y)&&!solid(x,y)&&!solid(x+r,y)&&!solid(x-r,y)&&!solid(x,y+r)&&!solid(x,y-r)}
function randPt(far){for(let i=0;i<80;i++){const x=150+Math.random()*(S-300),y=150+Math.random()*(S-300);if(!free(x,y,30))continue;if(far&&P&&P.placed&&Math.hypot(x-P.x,y-P.y)<far)continue;return[x,y]}return[S/2,200]}
function spawnPt(e){let best=spawns[0],bd=-1;for(const s of spawns){let m=1e9;for(const o of ents)if(o!==e&&!o.dead&&isC(o)&&o.placed)m=Math.min(m,Math.hypot(o.x-s[0],o.y-s[1]));m+=Math.random()*300;if(m>bd){bd=m;best=s}}return best}
function place(e){const p=isC(e)?spawnPt(e):randPt(600);e.x=p[0];e.y=p[1];e.placed=true;e.spawnT=.45}
function init(){if(ents.length)disposeRigs();ents=[];buls=[];fx=[];txt=[];feed=[];deaths=0;winner=null;
 P=mk(pick,CL[pick].n,false);ents.push(P);
 const rc=['ninja','sniper','mage',['ninja','sniper','mage'][Math.random()*3|0]];
 ['Rouko','Vio','Brik','Zap'].forEach((n,i)=>ents.push(mk(rc[i],n,true)));
 for(let i=0;i<8;i++)ents.push(mk('minion','Sbire',true));
 for(const e of ents){place(e);e.ang=Math.atan2(S/2-e.y,S/2-e.x)}
 supB.textContent=CL[pick].sup;hud()}
function start(){init();state='play';ov.style.display='none';hintT=7}
function endGame(){state='end';ov.style.display='grid';const w=winner===P;$('ot').textContent=w?'Victoire':'Défaite';$('od').textContent=w?`10 éliminations, ${deaths} chute${deaths>1?'s':''}. Change de champion ou rejoue !`:`${winner.n} a atteint 10 éliminations. Toi : ${P.k}.`;go.textContent='REJOUER'}
function hud(){sc.textContent=`${P.n} ${P.k}/10`;let b=null;for(const e of ents)if(e.bot&&isC(e)&&(!b||e.k>b.k))b=e;rv.textContent=`${b.n} ${b.k}/10`}
function boom(x,y,c,n,glow){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=60+Math.random()*220;fx.push({x,y,z:20+Math.random()*24,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5,c,gl:glow})}}

/* ---------- Combat ---------- */
function bullet(e,a,k){const sp=k==='snipe'?1400:k==='poison'?1150:760,m=k==='snipe'?950:k==='poison'?1000:620;e.shotT=0;e.atkT=0;e.ang=a;
 buls.push({x:e.x+Math.cos(a)*30,y:e.y+Math.sin(a)*30,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,d:0,m,dm:k==='poison'?500:650,o:e,r:k==='snipe'?15:11,k});
 if(k==='snipe'||k==='poison'){fx.push({k:'imp',x:e.x+Math.cos(a)*72,y:e.y+Math.sin(a)*72,t:.1,c:k==='poison'?'#b9fbc0':'#ffe9a8'});for(let i=0;i<5;i++)fx.push({k:'puff',x:e.x+Math.cos(a)*(60+i*8),y:e.y+Math.sin(a)*(60+i*8),z:32,vx:Math.cos(a)*40+rnd(-20,20),vy:Math.sin(a)*40+rnd(-20,20),t:.7});fx.push({x:e.x,y:e.y,z:34,vx:-Math.sin(a)*90+rnd(-20,20),vy:Math.cos(a)*90,vz:-70,t:.6,c:'#e8b84a'});if(e===P)shakeT=Math.max(shakeT,.12)}
 if(k==='snipe'||k==='poison')fx.push({k:'flash',x:e.x+Math.cos(a)*70,y:e.y+Math.sin(a)*70,t:.08,c:k==='poison'?'#b9fbc0':'#fff1b8'});else fx.push({k:'flash',x:e.x+Math.cos(a)*58,y:e.y+Math.sin(a)*58,t:.12,c:'#a5e9ff'})}
function melee(e,a,rg,arc,dm,k){e.shotT=0;e.atkT=0;e.ang=a;fx.push({k:'slash',x:e.x,y:e.y,a,r:rg,arc,t:.2,c:k==='claw'?'#ff6b6b':k==='punch'?'#cfc6e0':'#cfe6ff'});
 for(const t of ents){if(t.dead||!canHit(e,t))continue;const d=dist(e,t);if(d>rg+t.r)continue;if(d>e.r+t.r&&Math.abs(ad(Math.atan2(t.y-e.y,t.x-e.x),a))>arc)continue;if(!los(e,t))continue;dmg(t,e,dm,k)}}
function attack(e,a){if(e.dead||e.dash||e.cd>0||e.ammo<1)return;
 if(e.wolf>0){melee(e,a,92,1,800,'claw');e.cd=.22}
 else if(e.cls==='ninja'){melee(e,a,122,1.15,700,'slash');e.cd=.3}
 else if(e.cls==='sniper'){bullet(e,a,'snipe');e.cd=.45}
 else if(e.cls==='mage'){bullet(e,a,'orb');e.cd=.35}
 e.ammo--}
function superA(e,a){if(e.dead||e.dash||e.sup<1||e.wolf>0)return;e.sup=0;e.shotT=0;
 if(e.cls==='ninja'){e.ang=a;e.dash={t:.24,a,hit:new Set()};fx.push({k:'wave',x:e.x,y:e.y,t:.35,c:'#9fc4ff',big:1});if(e===P)shakeT=.15}
 else if(e.cls==='sniper')bullet(e,a,'poison');
 else if(e.cls==='mage'){e.wolf=20;e.max=CL.mage.hp+2000;e.hp+=2000;e.r=30;e.ammo=3;boom(e.x,e.y,'#9d4edd',40,1);boom(e.x,e.y,'#cdb4ff',20,1);fx.push({k:'wave',x:e.x,y:e.y,t:.6,c:'#c77dff',big:2});if(e===P)shakeT=.35;fx.push({k:'pillar',x:e.x,y:e.y,t:.6,c:'168,85,247'})}}
function dmg(t,src,dm,k){if(t.dead||t.dash)return;dm=Math.round(dm);t.hp-=dm;t.hurtT=0;
 if(t===P||src===P)txt.push({x:t.x+(Math.random()-.5)*24,y:t.y,z:84,t:.8,s:''+dm,c:t===P?'#ff8a8a':dm>=1000?'#ffd166':'#fff',big:dm>=1000});
 if(k==='poison')t.poison={t:5,src,acc:0};
 if(src&&!src.dead){if(k==='snipe')src.sup=Math.min(1,src.sup+1/3);if(k==='orb'&&!src.wolf)src.sup=Math.min(1,src.sup+.2)}
 fx.push({k:'wave',x:t.x,y:t.y,t:.35,c:k==='poison'?'#80ed99':k==='orb'?'#7fd3ff':k==='claw'?'#ff6b6b':'#fff1c0',big:dm>=1000});if(t===P)shakeT=Math.max(shakeT,.22);else if(src===P){shakeT=Math.max(shakeT,dm>=1000?.2:.1);if(k==='slash'||k==='claw'||k==='dash'||dm>=1000)hitStop=Math.max(hitStop,.05)}
 fx.push({k:'imp',x:t.x,y:t.y,t:.13,c:k==='poison'?'#80ed99':k==='orb'?'#90e0ef':k==='claw'?'#ff8f8f':'#fff3b0',big:dm>=1000});boom(t.x,t.y,t.cls==='minion'?'#9b8bb4':'#ffe8a3',6,1);
 if(t.hp<=0)die(t,src)}
function die(t,src){t.deadT=0;
 t.dead=true;t.hp=0;t.dash=null;t.poison=null;t.wolf=0;t.r=t.cls==='minion'?18:24;t.max=CL[t.cls].hp;t.rt=t.cls==='minion'?5:t===P?3:2.5;boom(t.x,t.y,isC(t)?'#ffd166':'#9d8bb8',isC(t)?30:12,1);
 if(t===P)deaths++;
 if(isC(t)){if(src&&isC(src)){src.k++;feed.push({s:`${src.n} a éliminé ${t.n}`,t:3.5,c:src===P?'#3fd16a':'#e8474f'});if(src.k>=10&&!winner){winner=src;setTimeout(endGame,1000)}}else feed.push({s:`Un sbire a eu ${t.n}`,t:3.5,c:'#a09b8c'})}
 hud()}
function respawn(e){e.deadT=0;e.room=null;e.doorCd=0;place(e);e.hp=e.max=CL[e.cls].hp;e.dead=false;e.ammo=3;e.rl=0;e.hurtT=9;e.vx=e.vy=0;e.wet=0;e.ai.tg=null;if(isC(e))fx.push({k:'pillar',x:e.x,y:e.y,t:.6,c:e===P?'63,209,106':'10,200,185'})}
function pushR(e,r){const cx=Math.max(r.x,Math.min(e.x,r.x+r.w)),cy=Math.max(r.y,Math.min(e.y,r.y+r.h));let ddx=e.x-cx,ddy=e.y-cy,d=Math.hypot(ddx,ddy);if(d<e.r){if(d<.01){ddx=0;ddy=-1;d=1}e.x=cx+ddx/d*e.r;e.y=cy+ddy/d*e.r}}
function move(e,dx,dy,dt,sp){const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}e.vx=dx*sp;e.vy=dy*sp;e.x+=e.vx*dt;e.y+=e.vy*dt;
 if(e.room){const r=e.room;e.x=Math.max(r.x+e.r,Math.min(r.x+r.w-e.r,e.x));e.y=Math.max(r.y+e.r+8,Math.min(r.y+r.h-e.r,e.y));for(const f of r.furn)pushR(e,f);return}
 e.x=Math.max(e.r,Math.min(S-e.r,e.x));e.y=Math.max(e.r,Math.min(S-e.r,e.y));
 for(const r of walls)pushR(e,r);for(const h of houses)pushR(e,h);
 for(const t of trees){const ddx=e.x-t.x,ddy=e.y-t.y,d=Math.hypot(ddx,ddy),m=t.r+e.r;if(d<m&&d>.01){e.x=t.x+ddx/d*m;e.y=t.y+ddy/d*m}}}
function doors(e,dt){if(e.doorCd>0){e.doorCd-=dt;return}
 if(!e.room){for(const h of houses){if(Math.abs(e.x-h.dx)<26&&e.y>=h.y+h.h-1&&e.y<h.y+h.h+e.r+8&&e.vy<-5){const r=h.room;e.room=r;e.x=r.dx;e.y=r.y+r.h-e.r-34;e.doorCd=.6;e.ai.wt=0;e.ai.inT=0;e.ai.stay=rnd(6,12);e.ai.tg=null;e.dash=null;e.wet=0;if(e===P)fade=.35;return}}}
 else{const r=e.room;if(Math.abs(e.x-r.dx)<36&&e.y>r.y+r.h-e.r-6&&e.vy>5){const h=r.house;e.room=null;e.x=h.dx;e.y=h.y+h.h+e.r+22;e.doorCd=.6;e.ai.wt=0;e.ai.tg=null;e.dash=null;if(e===P)fade=.35}}}

/* ---------- IA ---------- */
function findTg(e,maxD){let tg=null,ts=1e9;for(const o of ents){if(o.dead||!canHit(e,o))continue;const d=dist(e,o);if(d>maxD)continue;const w=d*(o===P?.8:o.cls==='minion'?1.7:1);if(w<ts&&sees(e,o)&&los(e,o)){tg=o;ts=w}}return tg}
function wander(e,dt){const A=e.ai;A.wt-=dt;
 if(e.room){const r=e.room;A.inT=(A.inT||0)+dt;if(A.inT>(A.stay||8)){A.wx=r.dx;A.wy=r.y+r.h+60}else if(A.wt<=0||Math.hypot(A.wx-e.x,A.wy-e.y)<40){for(let i=0;i<20;i++){const x=r.x+rnd(40,r.w-40),y=r.y+rnd(50,r.h-40);if(!solid(x,y)){A.wx=x;A.wy=y;break}}A.wt=2+Math.random()*2}}
 else if(A.wt<=0||Math.hypot(A.wx-e.x,A.wy-e.y)<50){const k=Math.random();if(isC(e)&&k<.14){const h=houses[Math.random()*houses.length|0];A.wx=h.dx;A.wy=h.y+h.h-30;A.wt=9}else if(k<.5){const b=bushes[Math.random()*bushes.length|0];A.wx=b.x+b.w/2;A.wy=b.y+b.h/2;A.wt=4+Math.random()*3}else{const p=randPt(0);A.wx=p[0];A.wy=p[1];A.wt=4+Math.random()*3}}
 e.ang=Math.atan2(A.wy-e.y,A.wx-e.x);return[A.wx-e.x,A.wy-e.y]}
function steer(e,dx,dy,dt,sp){const px=e.x,py=e.y;move(e,dx,dy,dt,sp);if(Math.hypot(dx,dy)>.1&&Math.hypot(e.x-px,e.y-py)<sp*dt*.3){e.ai.s*=-1;e.ai.wt=0}}
function ai(e,dt){const A=e.ai;if((A.st-=dt)<=0){A.s=Math.random()<.5?-1:1;A.st=1+Math.random()*1.5}
 const mel=e.wolf>0||e.cls==='ninja',rg=mel?(e.wolf>0?95:122):e.cls==='sniper'?900:600;
 if((A.rt-=dt)<=0){A.rt=.25;A.tg=findTg(e,e.cls==='sniper'?1050:800)}
 const tg=A.tg&&!A.tg.dead?A.tg:null;let dx,dy;if(tg)A.last=tg;else if(A.last&&!A.last.dead&&A.last.room&&!e.room&&Math.random()<dt*.6){const h=A.last.room.house;A.wx=h.dx;A.wy=h.y+h.h-30;A.wt=9;A.last=null}
 if(tg){const d=dist(e,tg)||1,ux=(tg.x-e.x)/d,uy=(tg.y-e.y)/d,[near,far]=mel?[0,40]:e.cls==='sniper'?[480,720]:[300,440];
  let f=0;if(e.hp<e.max*.3&&!mel)f=-1;else if(d>far+tg.r)f=1;else if(d<near)f=-.8;const st=mel?.35:.8;
  dx=ux*f-uy*A.s*st;dy=uy*f+ux*A.s*st;e.ang=Math.atan2(uy,ux);
  if(d<rg+tg.r&&Math.random()<dt*6){let a=e.ang;if(!mel){const t=d/(e.cls==='sniper'?1400:760);a=Math.atan2(tg.y+tg.vy*t*.7-e.y,tg.x+tg.vx*t*.7-e.x)+(Math.random()-.5)*.16}attack(e,a)}
  if(e.sup>=1&&isC(tg)){if(e.cls==='ninja'&&d>140&&d<420)superA(e,e.ang);else if(e.cls==='sniper'&&d<900)superA(e,e.ang);else if(e.cls==='mage'&&d<450)superA(e,0)}
 }else[dx,dy]=wander(e,dt);
 steer(e,dx,dy,dt,spd(e))}
function mai(e,dt){const A=e.ai;if((A.rt-=dt)<=0){A.rt=.4;let tg=null,bd=380;for(const o of ents){if(o.dead||!isC(o))continue;const d=dist(e,o);if(d<bd&&sees(e,o)&&los(e,o)){bd=d;tg=o}}A.tg=tg}
 const tg=A.tg&&!A.tg.dead?A.tg:null;let dx,dy;
 if(tg){const d=dist(e,tg);dx=tg.x-e.x;dy=tg.y-e.y;e.ang=Math.atan2(dy,dx);if(d<e.r+tg.r+6)dx=dy=0;if(d<e.r+tg.r+30&&e.cd<=0){melee(e,e.ang,e.r+30,1.2,220,'punch');e.cd=1.1}}
 else[dx,dy]=wander(e,dt);
 steer(e,dx,dy,dt,100*(e.wet>0?.55:1))}

/* ---------- Commandes ---------- */
const keys={};let mv=null,am=null,sj=null,mouse=null;
const jl=j=>Math.hypot(j.x-j.ox,j.y-j.oy),ja=j=>Math.atan2((j.y-j.oy)/K,j.x-j.ox);
function autoAim(){const rg=P.wolf>0||P.cls==='ninja'?280:P.cls==='sniper'?950:620;let best=null,bd=rg;for(const e of ents){if(e===P||e.dead)continue;const d=dist(P,e);if(d<bd&&sees(P,e)&&los(P,e)){bd=d;best=e}}return best?Math.atan2(best.y-P.y,best.x-P.x):P.ang}
const _ray=new THREE.Raycaster(),_gp=new THREE.Plane(new THREE.Vector3(0,1,0),-25),_mv2=new THREE.Vector2(),_hit=new THREE.Vector3();
const aimMouse=()=>{_mv2.set(mouse.x/W*2-1,-(mouse.y/H)*2+1);_ray.setFromCamera(_mv2,camera);if(!_ray.ray.intersectPlane(_gp,_hit))return P.ang;return Math.atan2(_hit.z-P.y,_hit.x-P.x)};
const pAttack=a=>{if(state==='play'&&!winner)attack(P,a)};
const pSuper=a=>{if(state==='play'&&!winner)superA(P,a)};
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='Space'){pSuper(mouse?aimMouse():autoAim());e.preventDefault()}});
addEventListener('keyup',e=>{keys[e.code]=0});
cv.addEventListener('pointerdown',e=>{if(state!=='play')return;const [x,y]=LP(e);if(e.pointerType==='mouse'){mouse={x,y};pAttack(aimMouse());return}
 const j={id:e.pointerId,ox:x,oy:y,x,y};if(x<W/2){if(!mv)mv=j}else if(!am)am=j});
supB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state!=='play')return;const r=supB.getBoundingClientRect(),[cx,cy]=LP({clientX:r.left+r.width/2,clientY:r.top+r.height/2});sj={id:e.pointerId,ox:cx,oy:cy,x:cx,y:cy}});
addEventListener('pointermove',e=>{const [x,y]=LP(e);if(e.pointerType==='mouse'&&!sj){mouse={x,y};return}for(const j of[mv,am,sj])if(j&&j.id===e.pointerId){j.x=x;j.y=y}});
addEventListener('pointerup',e=>{if(mv&&mv.id===e.pointerId)mv=null;if(am&&am.id===e.pointerId){pAttack(jl(am)>20?ja(am):autoAim());am=null}if(sj&&sj.id===e.pointerId){pSuper(jl(sj)>20?ja(sj):autoAim());sj=null}});
addEventListener('pointercancel',e=>{if(mv&&mv.id===e.pointerId)mv=null;if(am&&am.id===e.pointerId)am=null;if(sj&&sj.id===e.pointerId)sj=null});
const fsReq=()=>{const el=document.documentElement;return el.requestFullscreen||el.webkitRequestFullscreen};
if(!fsReq())fsB.style.display='none';
function fsToggle(){const d=document,el=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement;
 try{if(on){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}const req=fsReq();if(!req)return;
  const r=req.call(el,{navigationUI:'hide'});const ok=()=>{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{});setTimeout(rs,200)};if(r&&r.then)r.then(ok).catch(()=>{tipT=now+3});else ok()}catch(_){tipT=now+3}}
fsB.addEventListener('click',fsToggle);
go.addEventListener('click',()=>{if(coarse&&fsReq()&&!(document.fullscreenElement||document.webkitFullscreenElement)){try{const r=fsReq().call(document.documentElement,{navigationUI:'hide'});if(r&&r.then)r.then(()=>{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{});setTimeout(rs,200)}).catch(()=>{})}catch(_){}}start()});

/* ---------- Mise à jour ---------- */
function upd(dt){
 if(!P.dead&&!P.dash){let dx=0,dy=0;if(keys.KeyW||keys.ArrowUp)dy--;if(keys.KeyS||keys.ArrowDown)dy++;if(keys.KeyA||keys.ArrowLeft)dx--;if(keys.KeyD||keys.ArrowRight)dx++;
  if(mv){dx=(mv.x-mv.ox)/60;dy=(mv.y-mv.oy)/60/K;const l=Math.hypot(dx,dy),m=Math.min(1,jl(mv)/60);if(l>0){dx=dx/l*m;dy=dy/l*m}}
  move(P,dx,dy,dt,spd(P));
  if(am&&jl(am)>20)P.ang=ja(am);else if(sj&&jl(sj)>20)P.ang=ja(sj);else if(mouse)P.ang=aimMouse();else if(Math.hypot(dx,dy)>.1)P.ang=Math.atan2(dy,dx)}
 for(const b of bushes)if(b.rus>0)b.rus-=dt;
 for(const e of ents){
  if(e.dead){e.deadT=(e.deadT||0)+dt;e.rt-=dt;if(e.rt<=0&&!winner)respawn(e);continue}
  if(e.spawnT>0)e.spawnT-=dt;e.atkT+=dt;
  if(e.dash){const q=e.dash;move(e,Math.cos(q.a),Math.sin(q.a),dt,1700);fx.push({k:'ghost',x:e.x,y:e.y,a:q.a,t:.25});
   for(const t of ents){if(t.dead||!canHit(e,t)||q.hit.has(t))continue;if(dist(e,t)<e.r+t.r+16){q.hit.add(t);dmg(t,e,1100,'dash')}}
   if((q.t-=dt)<=0)e.dash=null}
  e.cd-=dt;e.hurtT+=dt;e.shotT+=dt;
  const iw=inWater(e.x,e.y),mvg=Math.hypot(e.vx,e.vy)>10;if(iw)e.wet=2;else if(e.wet>0){e.wet-=dt;if(Math.random()<dt*8)fx.push({x:e.x+rnd(-10,10),y:e.y,z:rnd(20,40),vx:0,vy:0,vz:-60,t:.5,c:'#8fd3ff'})}
  if(iw&&mvg&&Math.random()<dt*10)fx.push({k:'ring',x:e.x,y:e.y,t:.7});
  if(e.wolf>0){e.wolf-=dt;if(e.wolf<=0){e.wolf=0;e.max=CL[e.cls].hp;e.hp=Math.min(e.hp,e.max);e.r=24;boom(e.x,e.y,'#9d4edd',30,1)}}
  if(e.cls==='ninja')e.sup=Math.min(1,e.sup+dt/20);
  if(isC(e)){const rl=e.wolf>0?.55:CL[e.cls].rl;if(e.ammo<3){e.rl+=dt;if(e.rl>=rl){e.rl=0;e.ammo++}}else e.rl=0}
  if(e.poison){const p=e.poison,a=300*dt;e.hp-=a;p.acc+=a;e.hurtT=Math.max(e.hurtT,.2);if(p.acc>=150){p.acc-=150;if(e===P||p.src===P)txt.push({x:e.x,y:e.y,z:84,t:.7,s:'150',c:'#80ed99'})}
   if(Math.random()<.3)fx.push({x:e.x+rnd(-15,15),y:e.y,z:30,vx:0,vy:-20,t:.6,c:'#80ed99',gl:1});
   if((p.t-=dt)<=0)e.poison=null;if(e.hp<=0){die(e,p.src);continue}}
  else if(e.hurtT>3&&e.shotT>3&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.13*dt);
  if(e.bot&&!e.dash)(isC(e)?ai:mai)(e,dt);
  doors(e,dt);
  if(Math.hypot(e.vx,e.vy)>10){e.walkT+=dt;const b=bushAt(e);if(b){b.rus=.3;if(Math.random()<dt*5)fx.push({k:'leaf',x:e.x+rnd(-20,20),y:e.y,z:rnd(30,50),t:1.2,r:rnd(0,TAU),c:'#4f9a45'})}else if(!iw&&Math.random()<dt*4)fx.push({k:'dust',x:e.x-e.vx*.05,y:e.y-e.vy*.05,t:.45})}}
 for(let i=buls.length-1;i>=0;i--){const b=buls[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.d+=Math.hypot(b.vx,b.vy)*dt;let k=b.d>b.m;
  if(b.k!=='snipe'&&Math.random()<.6)fx.push({x:b.x,y:b.y,z:28,vx:rnd(-25,25),vy:rnd(-25,25),t:.4,c:b.k==='poison'?'#80ed99':'#9bdcff',gl:1});
  if(!k&&solid(b.x,b.y)){k=true;boom(b.x,b.y,'#d9c8a8',6)}
  if(!k)for(const e of ents){if(e.dead||!canHit(b.o,e))continue;if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){dmg(e,b.o,b.k==='snipe'?400+1000*Math.min(1,b.d/b.m):b.dm,b.k);k=true;break}}
  if(k)buls.splice(i,1)}
 if(!P.room){for(const h of houses)if(Math.abs(h.x-P.x)<1100&&Math.abs(h.y-P.y)<900&&Math.random()<dt*5)fx.push({k:'smoke',x:h.x+h.w/2+66+rnd(-4,4),y:h.y+h.h/2-22,z:HB+HR+30,t:2.4,r:rnd(5,8)})}else if(Math.random()<dt*6){const r=P.room;fx.push({k:'mote',x:r.x+rnd(40,r.w-40),y:r.y+rnd(40,r.h-20),z:rnd(20,110),t:3,r:rnd(0,TAU)})}
 if(!P.room&&Math.random()<dt*3){const t=trees[Math.random()*trees.length|0];if(Math.abs(t.x-P.x)<900&&Math.abs(t.y-P.y)<700)fx.push({k:'leaf',x:t.x+rnd(-70,70),y:t.y+rnd(-20,40),z:rnd(110,170),t:3,r:rnd(0,TAU),c:Math.random()<.3?'#ffb3d9':'#3f8f55'})}
 hintT-=dt;
 supB.style.setProperty('--p',(P.wolf>0?P.wolf/20:P.sup)*100+'%');supB.classList.toggle('on',P.sup>=1&&!P.wolf);supB.textContent=P.wolf>0?Math.ceil(P.wolf)+' s':CL[P.cls].sup}
function tick(dt){for(let i=fx.length-1;i>=0;i--){const p=fx[i];if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9}if(p.vz){p.z=Math.max(0,p.z+p.vz*dt)}if(p.k==='smoke'){p.z+=30*dt;p.r+=7*dt;p.x+=14*dt}if(p.k==='mote'){p.z+=Math.sin(now+p.r)*6*dt;p.x+=Math.cos(now*.7+p.r)*8*dt}if(p.k==='leaf'){p.z=Math.max(0,p.z-35*dt);p.x+=Math.sin(now*2+p.r)*20*dt;p.r+=dt*2}if(p.k==='puff'){p.z+=25*dt}if((p.t-=dt)<=0)fx.splice(i,1)}
 for(let i=txt.length-1;i>=0;i--){const t=txt[i];t.z+=50*dt;if((t.t-=dt)<=0)txt.splice(i,1)}
 for(let i=feed.length-1;i>=0;i--)if((feed[i].t-=dt)<=0)feed.splice(i,1);if(fade>0)fade-=dt;if(shakeT>0)shakeT-=dt}

/* ---------- Synchronisation 3D + effets ---------- */
function pool(make){const arr=[];let i=0;return{reset(){i=0},get(){if(i>=arr.length){const m=make();arr.push(m);scene.add(m)}const m=arr[i++];m.visible=true;return m},end(){for(let k=i;k<arr.length;k++)arr[k].visible=false}}}
const addM=(col,op=1)=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const ringP=pool(()=>new THREE.Mesh(new THREE.RingGeometry(1,1.25,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false})));
const slashP=pool(()=>new THREE.Mesh(new THREE.RingGeometry(.62,1,32,1,-1,2).rotateX(Math.PI/2),addM(0xffffff)));
const sprP=pool(()=>new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})));
const glowP=pool(()=>new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})));
const pilP=pool(()=>new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,20,1,true).translate(0,.5,0),addM(0xffffff)));
const orbP=pool(()=>new THREE.Mesh(new THREE.SphereGeometry(1,12,10),new THREE.MeshBasicMaterial({color:0xffffff})));
const trP=pool(()=>new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,6).translate(0,-.5,0),addM(0xffe9a8)));
function pts(n,size,blend){const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));g_.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));
 const p=new THREE.Points(g_,new THREE.PointsMaterial({size,map:dotTex,vertexColors:true,transparent:true,depthWrite:false,blending:blend,sizeAttenuation:true}));p.frustumCulled=false;scene.add(p);p.n=n;p.k=0;return p}
const ptA=pts(1400,9,THREE.AdditiveBlending),ptN=pts(900,9,THREE.NormalBlending),ptS=pts(300,40,THREE.NormalBlending);
const _c=new THREE.Color();
function pPush(P_,x,y,z,col,a){if(P_.k>=P_.n)return;const i=P_.k++,pa=P_.geometry.attributes.position.array,ca=P_.geometry.attributes.color.array;pa[i*3]=x;pa[i*3+1]=y;pa[i*3+2]=z;_c.set(col);ca[i*4]=_c.r;ca[i*4+1]=_c.g;ca[i*4+2]=_c.b;ca[i*4+3]=a}
function pEnd(P_){P_.geometry.setDrawRange(0,P_.k);P_.geometry.attributes.position.needsUpdate=true;P_.geometry.attributes.color.needsUpdate=true;P_.k=0}
class Trail{constructor(col,max=16){this.max=max;this.pts=[];const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.BufferAttribute(new Float32Array(max*6),3).setUsage(THREE.DynamicDrawUsage));g_.setAttribute('color',new THREE.BufferAttribute(new Float32Array(max*8),4).setUsage(THREE.DynamicDrawUsage));const idx=[];for(let i=0;i<max-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g_.setIndex(idx);
  this.mesh=new THREE.Mesh(g_,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));this.mesh.frustumCulled=false;this.col=new THREE.Color(col);this.c2=new THREE.Color(0xffffff);scene.add(this.mesh)}
 push(a,b){this.pts.unshift([a.x,a.y,a.z,b.x,b.y,b.z,now]);if(this.pts.length>this.max)this.pts.pop()}
 update(life){this.pts=this.pts.filter(p=>now-p[6]<life);const n=this.pts.length,pa=this.mesh.geometry.attributes.position.array,ca=this.mesh.geometry.attributes.color.array;
  for(let i=0;i<n;i++){const p=this.pts[i],k=1-(now-p[6])/life;pa.set([p[0],p[1],p[2],p[3],p[4],p[5]],i*6);const c=this.col,w=this.c2;ca.set([c.r*k,c.g*k,c.b*k,k*.5,(w.r*.6+c.r*.4)*k,(w.g*.6+c.g*.4)*k,(w.b*.6+c.b*.4)*k,k],i*8)}
  this.mesh.geometry.setDrawRange(0,n>=2?(n-1)*6:0);this.mesh.geometry.attributes.position.needsUpdate=true;this.mesh.geometry.attributes.color.needsUpdate=true}}
const waveP=pool(()=>new THREE.Mesh(new THREE.RingGeometry(.82,1,48).rotateX(-Math.PI/2),addM(0xffffff)));
const oRingP=pool(()=>new THREE.Mesh(new THREE.TorusGeometry(1,.12,6,24),addM(0xffffff)));
const _wa=new THREE.Vector3(),_wb=new THREE.Vector3();
const aimSec=new THREE.Mesh(new THREE.CircleGeometry(1,24,-1.05,2.1).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xf0e6d2,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));
const aimLine=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(.5,0,0).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xf0e6d2,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));
const supLine=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(.5,0,0).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0x0ac8b9,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}));
const supCirc=new THREE.Mesh(new THREE.RingGeometry(70,80,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x0ac8b9,transparent:true,opacity:.5,depthWrite:false}));
scene.add(aimSec,aimLine,supLine,supCirc);
function rigOf(e){if(!e.rigs){e.rigs={};if(e.cls==='minion')e.rigs.m=buildMinion();else{e.rigs.n=MD[e.cls]?buildReal(e.cls):buildHuman(e.cls);if(e.cls==='mage')e.rigs.w=buildHuman('wolf')}for(const k in e.rigs)scene.add(e.rigs[k].root);
  e.ring=new THREE.Mesh(new THREE.RingGeometry(e.r+4,e.r+7,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:e===P?0x3fd16a:e.cls==='minion'?0xa08cc8:0xe8474f,transparent:true,opacity:.9,depthWrite:false}));scene.add(e.ring)}
 return e.cls==='minion'?e.rigs.m:e.wolf>0?e.rigs.w:e.rigs.n}
function disposeRigs(){for(const e of ents)if(e.rigs){for(const k in e.rigs)scene.remove(e.rigs[k].root);scene.remove(e.ring)}}
const _hc=new THREE.Color();
function setLook(R,alpha,em){if(R._a!==alpha){for(const m of R.mats){m.transparent=alpha<1;m.opacity=alpha;m.needsUpdate=true}R._a=alpha}
 if(R._em!==em){for(const m of R.mats)if(m.emissive){if(m.userData.e0===undefined)m.userData.e0=m.emissive.getHex();m.emissive.setHex(em==null?m.userData.e0:em)}R._em=em}}
let camT=new THREE.Vector3(),camInit=false;
function sync3D(dt){grassMat.uniforms.uT.value=now;waterMat.uniforms.uT.value=now;
 for(const t of trees){if(!t.can)continue;t.can.rotation.z=Math.sin(now*.9+t.ph)*.012;t.can.rotation.x=Math.sin(now*.7+t.ph)*.01;const near=!P.room&&!P.dead&&Math.abs(P.x-t.x)<150&&P.y<t.y+20&&P.y>t.y-300;const a=near?.38:1;if(t._a!==a){t.mat.transparent=a<1;t.mat.opacity=a;t.mat.depthWrite=a===1;t.mat.needsUpdate=true;t._a=a}}
 for(const h of houses){const near=!P.room&&!P.dead&&P.x>h.x-70&&P.x<h.x+h.w+70&&P.y<h.y+h.h&&P.y>h.y-(h.real?440:320);const a=near?.35:1;if(h._a!==a){for(const m of h.mats){m.transparent=a<1;m.opacity=a;m.depthWrite=a===1;m.needsUpdate=true}h._a=a}h.glow.material.opacity=.75+Math.sin(now*7+h.ph)*.12}
 for(const r of rooms)for(const f of r.furn){if(f.fire)f.fire.forEach((c,i)=>{const k=1+Math.sin(now*(9+i*3)+i)*.18;c.scale.set(k,1+Math.sin(now*(11+i*2)+i*2)*.25,k)});if(f.fl){const k=1+Math.sin(now*12)*.12;f.fl.scale.set(16*k,22*k,1)}}
 if(P.room){const r=P.room,fp=r.furn.find(f=>f.k==='fire');fireL.position.set(fp.x+fp.w/2,40,fp.y+fp.h+30);fireL.intensity=900*(1+Math.sin(now*8)*.08+Math.sin(now*13)*.05);hemi.intensity=.55;sun.intensity=.6;scene.fog.near=5000;scene.fog.far=7000}else{fireL.intensity=0;hemi.intensity=1.25;sun.intensity=2.6;scene.fog.near=1700;scene.fog.far=3400}
 for(const e of ents){const R=rigOf(e);if(e.rigs)for(const k in e.rigs)if(e.rigs[k]!==R)e.rigs[k].root.visible=false;
  const show=(!e.dead||(e.deadT||0)<(R.real?2.1:.75))&&(e===P||e.dead||sees(P,e))&&((e.room||null)===(P.room||null));R.root.visible=show;e.ring.visible=show&&!e.dead;if(!show)continue;
  const iw=inWater(e.x,e.y);R.root.position.set(e.x,iw?-10:0,e.y);if(R.real)animModel(R,e,dt);else animRig(R,e,dt);if(iw&&!e.dead)R.root.position.y=-10;
  {const T=e.atkT,pp=Math.min(1,T/.24);if(T<.24&&(R.cls==='ninja'||R.cls==='wolf')){const lu=Math.sin(pp*Math.PI)*12;R.root.position.x+=Math.cos(e.ang)*lu;R.root.position.z+=Math.sin(e.ang)*lu}
   if(R.tipA){if(!e.trail)e.trail=new Trail(R.cls==='wolf'?0xff5a5a:0x8fc4ff);if(!e.dead&&(T<(R.real?.42:.26)||e.dash)){R.root.updateMatrixWorld(true);R.tipA.getWorldPosition(_wa);R.tipB.getWorldPosition(_wb);e.trail.push(_wa,_wb)}e.trail.mesh.visible=true;e.trail.update(e.dash?.22:.16)}else if(e.trail)e.trail.mesh.visible=false}
  e.ring.position.set(e.x,iw?2.6:1.2,e.y);e.ring.material.opacity=hidden(e)?.45:.85;
  setLook(R,hidden(e)?.5:1,e.hurtT<.08?0x777777:e.poison?0x1f7a3a:e.dash?0x3050c0:null)}
 waveP.reset();oRingP.reset();ringP.reset();slashP.reset();sprP.reset();glowP.reset();pilP.reset();orbP.reset();trP.reset();
 for(const b of buls){if(b.k==='snipe'){const m=trP.get(),l=Math.hypot(b.vx,b.vy);m.position.set(b.x,30,b.y);m.scale.set(1.6,80,1.6);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(b.vx/l,0,b.vy/l));m.material.color.setHex(0xffe9a8)}
  else{const po=b.k==='poison',o=orbP.get();o.position.set(b.x,30,b.y);o.scale.setScalar(b.r*.6);o.material.color.setHex(po?0xd8ffd8:0xe8fbff);const gs=glowP.get();gs.position.set(b.x,30,b.y);gs.scale.set(b.r*5,b.r*5,1);gs.material.color.setHex(po?0x3ce06e:0x46aaff);gs.material.opacity=1;const rr=oRingP.get();rr.position.set(b.x,30,b.y);rr.scale.setScalar(b.r*1.5);rr.rotation.set(now*9,now*7,0);rr.material.color.setHex(po?0x80ffa0:0xa0e0ff);rr.material.opacity=.8;const r2=oRingP.get();r2.position.set(b.x,30,b.y);r2.scale.setScalar(b.r*1.2);r2.rotation.set(-now*8,0,now*10);r2.material.color.setHex(po?0x3ce06e:0x5aa8ff);r2.material.opacity=.7}}
 for(const p of fx){
  if(p.k===undefined){pPush(p.gl?ptA:ptN,p.x,p.z||20,p.y,p.c,Math.min(1,p.t*2))}
  else if(p.k==='dust')pPush(ptN,p.x,4,p.y,'#c8bea0',p.t*.9);
  else if(p.k==='leaf')pPush(ptN,p.x,p.z,p.y,p.c,Math.min(1,p.t));
  else if(p.k==='mote')pPush(ptA,p.x,p.z,p.y,'#ffcf80',(Math.sin(now*2+p.r)+1)*.35*Math.min(1,p.t));
  else if(p.k==='smoke')pPush(ptS,p.x,p.z,p.y,'#bdb8b2',Math.min(1,p.t/2.4)*.45);
  else if(p.k==='wave'){const m=waveP.get(),life=p.big===2?.6:.35,q=1-p.t/life;m.position.set(p.x,3,p.y);m.scale.setScalar((p.big===2?40:p.big?24:14)+q*(p.big===2?200:p.big?110:70));m.material.color.set(p.c);m.material.opacity=(p.t/life)*.85}
  else if(p.k==='puff')pPush(ptS,p.x,p.z,p.y,'#d8d2c8',p.t*.5);
  else if(p.k==='ring'){const m=ringP.get(),q=1-p.t/.7;m.position.set(p.x,2.8,p.y);m.scale.setScalar(20+q*40);m.material.color.setHex(0xe6faff);m.material.opacity=p.t}
  else if(p.k==='slash'){const m=slashP.get();m.position.set(p.x,28,p.y);m.rotation.y=-p.a;m.scale.setScalar(p.r*.95);m.material.color.set(p.c);m.material.opacity=p.t/.2*.9;
   const g2=slashP.get();g2.position.set(p.x,34,p.y);g2.rotation.y=-p.a;g2.scale.setScalar(p.r*.75);g2.material.color.setHex(0xffffff);g2.material.opacity=p.t/.2*.6}
  else if(p.k==='imp'){const s=sprP.get(),R_=(p.big?70:46)*(1.2-p.t*2);s.position.set(p.x,40,p.y);s.scale.set(R_,R_,1);s.material.color.set(p.c);s.material.opacity=Math.min(1,p.t*8)}
  else if(p.k==='flash'){const s=glowP.get();s.position.set(p.x,30,p.y);s.scale.set(46,46,1);s.material.color.set(p.c);s.material.opacity=1}
  else if(p.k==='ghost'){const s=glowP.get();s.position.set(p.x,30,p.y);s.scale.set(40,60,1);s.material.color.setHex(0x3a5bbf);s.material.opacity=p.t*2.4}
  else if(p.k==='pillar'){const m=pilP.get(),a=p.t/.6;m.position.set(p.x,0,p.y);m.scale.set(30*a+4,220,30*a+4);m.material.color.setRGB(...p.c.split(',').map(v=>v/255));m.material.opacity=a*.55}}
 waveP.end();oRingP.end();ringP.end();slashP.end();sprP.end();glowP.end();pilP.end();orbP.end();trP.end();pEnd(ptA);pEnd(ptN);pEnd(ptS);
 aimSec.visible=aimLine.visible=supLine.visible=supCirc.visible=false;
 if(!P.dead&&state==='play'){const mel=P.wolf>0||P.cls==='ninja';
  if(am&&jl(am)>20){if(mel){aimSec.visible=true;aimSec.position.set(P.x,2,P.y);aimSec.rotation.y=-P.ang;aimSec.scale.setScalar(P.wolf>0?95:122)}else{aimLine.visible=true;aimLine.position.set(P.x,2,P.y);aimLine.rotation.y=-P.ang;aimLine.scale.set(P.cls==='sniper'?950:620,1,P.cls==='sniper'?30:24)}}
  if(sj&&jl(sj)>20&&P.sup>=1){if(P.cls==='mage'){supCirc.visible=true;supCirc.position.set(P.x,2,P.y)}else{supLine.visible=true;supLine.position.set(P.x,2.2,P.y);supLine.rotation.y=-P.ang;supLine.scale.set(P.cls==='ninja'?410:1000,1,P.cls==='ninja'?52:24)}}}
 let tx_,tz_;if(P.room){tx_=P.room.x+P.room.w/2;tz_=P.room.y+P.room.h/2+10}else{tx_=P.x;tz_=P.y}
 const aspect=W/H,dist_=(aspect>1.4?860:aspect>1?1000:1350)*(P.room?.72:1);const goal=new THREE.Vector3(tx_,0,tz_);if(!camInit||fade>.2){camT.copy(goal);camInit=true}else camT.lerp(goal,Math.min(1,dt*6));
 const sh_=shakeT>0?shakeT*shakeT*90:0;camera.position.set(camT.x+rnd(-sh_,sh_),dist_*.72+rnd(-sh_,sh_),camT.z+dist_*.69);camera.lookAt(camT.x,20,camT.z-70);
 sun.position.copy(camT).add(SUNOFF);sun.target.position.copy(camT)}
const _v=new THREE.Vector3();function proj(x,y,z){_v.set(x,y,z).project(camera);return[(_v.x+1)/2*W,(1-_v.y)/2*H,_v.z<1&&_v.z>-1]}
/* ---------- Interface 2D par-dessus la 3D ---------- */
const TOPH={ninja:150,sniper:150,mage:166,wolf:168,minion:82};
function label(s,x,y,size,col,font){g.font=font||size+"px 'Lilita One',sans-serif";g.textAlign='center';g.lineWidth=Math.max(3,size/5);g.lineJoin='round';g.strokeStyle='#05030a';g.fillStyle=col;g.strokeText(s,x,y);g.fillText(s,x,y)}
function bar2(e){const cls=e.wolf>0?'wolf':e.cls,[x,y,ok]=proj(e.x,TOPH[cls],e.y);if(!ok)return;const mn=e.cls==='minion',w=mn?44:74,h=mn?6:9,top=y;
 g.fillStyle='#010a13';g.beginPath();rrp(g,x-w/2-3,top-3,w+6,h+6+(e===P?6:0),2);g.fill();g.strokeStyle=e===P?'#c8aa6e':'#3c3c41';g.lineWidth=1.5;g.stroke();
 const fr=Math.max(0,e.hp)/e.max,gr=g.createLinearGradient(0,top,0,top+h);if(e===P){gr.addColorStop(0,'#5ef08a');gr.addColorStop(1,'#1d7a3a')}else if(mn){gr.addColorStop(0,'#c7b2ec');gr.addColorStop(1,'#5f4a85')}else{gr.addColorStop(0,'#ff6670');gr.addColorStop(1,'#8f1820')}
 g.fillStyle=gr;g.fillRect(x-w/2,top,w*fr,h);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x-w/2,top,w*fr,2);
 if(!mn){g.fillStyle='rgba(1,10,19,.75)';for(let v=1000;v<e.max;v+=1000){const xx=x-w/2+w*v/e.max;g.fillRect(xx-.6,top,1.2,v%5000?h*.55:h)}}
 if(e===P){const rl=P.wolf>0?.55:CL[P.cls].rl;for(let i=0;i<3;i++){const f=Math.max(0,Math.min(1,P.ammo+P.rl/rl-i)),sw=(w-4)/3;g.fillStyle='#1e2328';g.fillRect(x-w/2+i*(sw+2),top+h+1.5,sw,4);g.fillStyle=f>=1?'#f0b232':'#7a5a20';g.fillRect(x-w/2+i*(sw+2),top+h+1.5,sw*f,4)}}
 if(!mn)label(e.n+(e.k?'  '+e.k:''),x,top-8,13,e===P?'#f0e6d2':'#e8c9c9',"900 13px Cinzel,serif")}
function drawOverlay(){g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);if(!P)return;
 for(const e of ents){if(e.dead)continue;if(e!==P&&!sees(P,e))continue;if((e.room||null)!==(P.room||null))continue;bar2(e)}
 for(const t of txt){const [x,y,ok]=proj(t.x,t.z,t.y);if(!ok)continue;g.globalAlpha=Math.min(1,t.t*2);label(t.s,x,y,(t.big?28:20),t.c)}g.globalAlpha=1;
 if(!P.dead){if(!P.room){for(const h of houses)if(Math.hypot(P.x-h.dx,P.y-(h.y+h.h))<130){const [x,y]=proj(h.dx,HB*.85,h.y+h.h+10);label('Entrer',x,y,15,'#f0e6d2',"900 15px Cinzel,serif")}}else{const r=P.room,[x,y]=proj(r.dx,6,r.y+r.h+12);label('Sortie',x,y,14,Math.hypot(P.x-r.dx,P.y-(r.y+r.h))<130?'#f0e6d2':'rgba(240,230,210,.6)',"900 14px Cinzel,serif")}}
 g.drawImage(ovl,0,0,W,H);
 if(P.dash){g.strokeStyle='rgba(220,235,255,.55)';g.lineWidth=2;g.beginPath();for(let i=0;i<26;i++){const a=i*TAU/26+now*3,r1=Math.max(W,H)*.32,r2=Math.max(W,H)*.75;g.moveTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1);g.lineTo(W/2+Math.cos(a)*r2,H/2+Math.sin(a)*r2)}g.stroke()}
 if(P.poison){g.fillStyle='rgba(40,180,80,.12)';g.fillRect(0,0,W,H)}
 for(const j of[mv,am]){if(!j)continue;g.strokeStyle='rgba(200,170,110,.6)';g.lineWidth=2;g.fillStyle='rgba(1,10,19,.35)';g.beginPath();g.arc(j.ox,j.oy,60,0,TAU);g.fill();g.stroke();let dx=j.x-j.ox,dy=j.y-j.oy;const l=Math.hypot(dx,dy);if(l>60){dx*=60/l;dy*=60/l}g.fillStyle=j===am?'rgba(240,178,50,.9)':'rgba(240,230,210,.85)';g.beginPath();g.arc(j.ox+dx,j.oy+dy,26,0,TAU);g.fill()}
 g.font="700 13px Nunito,sans-serif";g.textAlign='left';feed.slice(-4).forEach((f,i)=>{const y=ST+76+i*23,w=g.measureText(f.s).width+20,lx=10+SL;g.fillStyle='rgba(1,10,19,.78)';g.fillRect(lx,y-15,w,21);g.fillStyle=f.c;g.fillRect(lx,y-15,3,21);g.fillStyle='#f0e6d2';g.fillText(f.s,lx+10,y)});
 const mm=104,mx=W-mm-10-SR,my=8+ST,k=mm/S;g.fillStyle='#010a13';g.fillRect(mx-4,my-4,mm+8,mm+8);g.strokeStyle='#785a28';g.lineWidth=2;g.strokeRect(mx-3,my-3,mm+6,mm+6);g.fillStyle='#3d4a2e';g.fillRect(mx,my,mm,mm);
 g.fillStyle='#2c5e2a';for(const b of bushes)g.fillRect(mx+b.x*k,my+b.y*k,b.w*k,b.h*k);g.fillStyle='#3fa7b5';for(const p of ponds){g.beginPath();g.ellipse(mx+p.x*k,my+p.y*k,p.rx*k,p.ry*k,0,0,TAU);g.fill()}g.fillStyle='#173b22';for(const t of trees){g.beginPath();g.arc(mx+t.x*k,my+t.y*k,3,0,TAU);g.fill()}
 g.fillStyle='#9a9284';for(const r of walls)g.fillRect(mx+r.x*k,my+r.y*k,Math.max(2,r.w*k),Math.max(2,r.h*k));g.fillStyle='#a0462c';for(const h of houses)g.fillRect(mx+h.x*k,my+h.y*k,h.w*k,h.h*k);
 for(const e of ents){if(e.dead||e===P||!isC(e)||P.room||!sees(P,e)||dist(P,e)>900)continue;g.fillStyle='#e8474f';g.beginPath();g.arc(mx+e.x*k,my+e.y*k,3,0,TAU);g.fill()}
 if(!P.dead){const px=P.room?P.room.house.dx:P.x,py=P.room?P.room.house.y+P.room.house.h/2:P.y;g.fillStyle='#3fd16a';g.strokeStyle='#010a13';g.lineWidth=2;g.beginPath();g.arc(mx+px*k,my+py*k,4,0,TAU);g.fill();g.stroke();if(P.room)label('Dans la maison',mx+mm/2,my+mm+18,12,'#c8aa6e',"900 12px Cinzel,serif")}
 if(state==='play'&&hintT>0&&coarse){g.globalAlpha=Math.min(1,hintT);label('Bouger',W*.22,H-36-SB,17,'#f0e6d2');label('Viser · attaquer',W*.62,H-36-SB,17,'#f0e6d2');g.globalAlpha=1}
 if(tipT>now)label('Plein écran non disponible ici',W/2,H*.3,18,'#c8aa6e');
 if(fade>0){g.fillStyle=`rgba(0,0,0,${Math.min(1,fade/.35)})`;g.fillRect(0,0,W,H)}
 if(state==='play'&&P.dead&&!winner)label('Réapparition dans '+Math.ceil(P.rt),W/2,H/2,30,'#f0e6d2',"900 30px Cinzel,serif")}
function portraits(){const r2=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r2.setSize(160,160);r2.outputColorSpace=THREE.SRGBColorSpace;r2.toneMapping=THREE.ACESFilmicToneMapping;
 const s2=new THREE.Scene();s2.add(new THREE.HemisphereLight(0xffffff,0x554433,1.7));const dl=new THREE.DirectionalLight(0xfff0d8,2.4);dl.position.set(-60,140,120);s2.add(dl);const cm=new THREE.PerspectiveCamera(28,1,1,2000);const out={};
 for(const c of['ninja','sniper','mage']){const R=MD[c]?buildReal(c):buildHuman(c);s2.add(R.root);const fe={x:0,y:0,vx:0,vy:0,walkT:0,atkT:9,hurtT:9,spawnT:0,deadT:0,ang:Math.PI/2-.45};if(R.real){animModel(R,fe,0);R.mixer.setTime(.5)}else animRig(R,fe,0);const top=c==='mage'?175:145;cm.position.set(0,top*.6,top*1.75);cm.lookAt(0,top*.47,0);r2.render(s2,cm);out[c]=r2.domElement.toDataURL();s2.remove(R.root)}
 r2.dispose();if(r2.forceContextLoss)r2.forceContextLoss();return out}
onRs=()=>{renderer.setSize(W,H,false);glc.style.width=W+'px';glc.style.height=H+'px';camera.aspect=W/H;camera.updateProjectionMatrix()};onRs();
function loop(t){const dt=Math.min(.033,(t-tLast)/1000||0);tLast=t;now=t/1000;if(hitStop>0)hitStop-=dt;else if(state==='play')upd(dt);tick(dt);if(P){sync3D(dt);renderer.render(scene,camera)}drawOverlay();requestAnimationFrame(loop)}
/* ---------- Écran de choix ---------- */
await Promise.all([loadModel('ninja'),loadModel('sniper'),loadStatic('house','house.json')]);upgradeHouses();const PORT=portraits();
cards.innerHTML=['ninja','sniper','mage'].map(c=>`<button class="pick${c===pick?' sel':''}" data-c="${c}"><img src="${PORT[c]}" alt="" width="80" height="80"><div><b>${CL[c].n}</b><i>${CL[c].role}</i><span>${CL[c].txt}</span></div></button>`).join('');
cards.querySelectorAll('.pick').forEach(b=>b.addEventListener('click',()=>{pick=b.dataset.c;cards.querySelectorAll('.pick').forEach(o=>o.classList.toggle('sel',o===b))}));
init();$('load').style.display='none';requestAnimationFrame(loop);
