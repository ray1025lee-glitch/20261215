// 載入老師提供的本機 three.js，不依賴外部 CDN。
import * as THREE from 'three';
const scene=new THREE.Scene(); scene.background=new THREE.Color(0xa8d9ef); scene.fog=new THREE.Fog(0xa8d9ef,40,85);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x657b50,2)); const sun=new THREE.DirectionalLight(0xfff1cf,2); sun.position.set(-15,25,12); sun.castShadow=true; Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30}); sun.shadow.mapSize.set(1024,1024); scene.add(sun);
// 共用方塊與圓柱建模函式。
function box(w,h,d,c,x,y,z,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cylinder(rt,rb,h,c,x,y,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,10),new THREE.MeshStandardMaterial({color:c}));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m;}
// 草地、道路、行人道及斑馬線。
box(40,.3,40,0x78ad65,0,-.15,0);
// 十字道路與中心線。
box(40,.04,6,0x414d59,0,.02,0);box(6,.04,40,0x414d59,0,.021,0);
for(let i=-18;i<20;i+=4){if(Math.abs(i)>3){box(2,.02,.12,0xffe7a0,i,.05,0);box(.12,.02,2,0xffe7a0,0,.05,i);}}
const obstacles=[];function block(x,z,w,d){obstacles.push({x,z,w,d});}
// 使用 CanvasTexture 製作真正可閱讀的中文店面招牌。
function sign(text,x,y,z,color='#17334c',w=5){const c=document.createElement('canvas');c.width=768;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,768,192);ctx.strokeStyle='#f7cf69';ctx.lineWidth=12;ctx.strokeRect(8,8,752,176);ctx.fillStyle=text.startsWith('GAME')?'#ff65cb':'white';ctx.font='bold 82px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,96);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);scene.add(m);}
// 一般房屋：牆、屋頂、窗戶、門與碰撞範圍。
// 四角錐屋頂與球形頭、圓柱四肢共用幾何。
function mesh(g,c,x,y,z,parent=scene){const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c}));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
function roof(x,z,w,c){const m=mesh(new THREE.ConeGeometry(w,2,4),c,x,6,z);m.rotation.y=Math.PI/4;}
function house(x,z,c,name){box(7,5,6,c,x,2.5,z);roof(x,z,5.3,0x794d48);for(const dx of [-2,2]){box(1.3,1.3,.12,0x294d68,x+dx,3.2,z+3.06);box(.08,1.3,.14,0xffffff,x+dx,3.2,z+3.1);}box(1.3,2.3,.12,0x79563e,x,1.15,z+3.07);sign(name,x,4.5,z+3.15,'#43586a',3.5);block(x,z,7,6);}
house(-12,-8,0xe8bc82,'咖啡屋');house(12,-8,0xb7c9e0,'書店');house(-12,12,0xe6a69a,'住宅');
// 電玩店使用分段牆面，中央保留真實門洞；門片以左側鉸鏈為旋轉中心。
box(8,.15,7,0x666e82,0,.075,-8);box(8,5,.3,0x392052,0,2.5,-11.5);for(const x of [-3.85,3.85])box(.3,5,7,0x392052,x,2.5,-8);for(const x of [-2.55,2.55])box(2.9,5,.3,0x392052,x,2.5,-4.5);box(2.2,2,.3,0x392052,0,4,-4.5);roof(0,-8,5.9,0x29153e);sign('GAME 電玩店',0,5.65,-4.05,'#301544',7);for(const x of [-2.55,2.55]){box(1.8,1.8,.08,0x65c8df,x,2,-4.3);box(1.9,.15,.13,0xf5d16b,x,1.05,-4.25);}
const hinge=new THREE.Group();hinge.position.set(-1.1,0,-4.31);scene.add(hinge);box(2.2,3,.16,0x563c88,1.1,1.5,0,hinge);box(1.65,1.35,.18,0x92d9eb,1.1,2,0,hinge);box(.14,.3,.25,0xffd66b,1.9,1.2,.08,hinge);block(0,-8,8,7);
// 樹木與街燈；樹幹也具有碰撞。
for(const [x,z] of [[-18,-12],[18,-12],[-18,12],[18,12],[-6,13],[6,13],[-7,-14],[7,-14]]){cylinder(.19,.28,2.3,0x795339,x,1.15,z);const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5,1),new THREE.MeshStandardMaterial({color:0x398650}));m.position.set(x,3,z);m.castShadow=true;scene.add(m);block(x,z,.65,.65);}
for(const x of [-18,-6,6,18]){cylinder(.08,.12,3.5,0x36485a,x,1.75,7.8);box(.65,.25,.65,0xffe6a0,x,3.5,7.8);}
// 主角的手腳以關節群組製作，方便走路時交替擺動。
const hero=new THREE.Group();scene.add(hero);hero.position.set(0,0,5);hero.rotation.y=Math.PI;box(.65,.75,.4,0x2678b8,0,1.15,0,hero);mesh(new THREE.SphereGeometry(.3,16,12),0xffd3a0,0,1.85,0,hero);mesh(new THREE.CylinderGeometry(.29,.32,.19,16),0xc92d38,0,2.13,0,hero);box(.55,.06,.35,0xc92d38,0,2.06,.24,hero);for(const x of [-.13,.13])box(.07,.08,.025,0x26313c,x,1.9,.26,hero);
function limb(x,y,h,c){const g=new THREE.Group();g.position.set(x,y,0);hero.add(g);mesh(new THREE.CylinderGeometry(.11,.11,h,12),c,0,-h/2,0,g);return g;}
const arms=[limb(-.46,1.48,.65,0xffc58f),limb(.46,1.48,.65,0xffc58f)],legs=[limb(-.19,.8,.8,0x303e56),limb(.19,.8,.8,0x303e56)];
// 鍵盤及手機指標事件，放開或切換視窗時清除輸入。
const keys=new Set(),touchKeys=new Map();const hint=document.querySelector('#hint'),open=document.querySelector('#open'),frame=document.querySelector('#game'),result=document.querySelector('#result');let mode='town',phase=0,score=0,walkTime=0;
const normalize=k=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[k]||k.toLowerCase());
addEventListener('keydown',e=>{const k=normalize(e.key);if(['w','a','s','d','e'].includes(k)){e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat)enter();}});addEventListener('keyup',e=>keys.delete(normalize(e.key)));addEventListener('blur',()=>{keys.clear();touchKeys.clear();});
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.set(e.pointerId,b.dataset.key);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>touchKeys.delete(e.pointerId));}open.onclick=enter;
function held(k){return keys.has(k)||[...touchKeys.values()].includes(k);}
// 碰撞檢查：主角半徑與建築矩形、街區邊界。
function valid(x,z){return Math.abs(x)<19.5&&Math.abs(z)<19.5&&!obstacles.some(o=>Math.abs(x-o.x)<o.w/2+.38&&Math.abs(z-o.z)<o.d/2+.38);}
function near(){return Math.hypot(hero.position.x,hero.position.z+4.31)<=2&&hero.position.z>=-4.12;}
function enter(){if(mode!=='town'||!near())return;mode='enter';phase=0;keys.clear();touchKeys.clear();result.hidden=true;}
// 接收原本 p5.js 遊戲的完成訊息；只接受目前 iframe 的有效分數。
addEventListener('message',e=>{if(mode!=='game'||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='game-cleared'||!Number.isInteger(e.data.score)||e.data.score<0||e.data.score>3)return;score=e.data.score;frame.hidden=true;frame.removeAttribute('src');window.focus();mode='exit';phase=0;hero.position.set(0,0,-5.6);hero.rotation.y=0;hinge.rotation.y=Math.PI/2;keys.clear();touchKeys.clear();});
function approach(x,z,s,dt){const dx=x-hero.position.x,dz=z-hero.position.z,l=Math.hypot(dx,dz);if(l<.035)return true;const step=Math.min(l,s*dt);hero.position.x+=dx/l*step;hero.position.z+=dz/l*step;hero.rotation.y=Math.atan2(dx,dz);return false;}
// 主迴圈：一般移動、開門入店、遊戲返回及跑出店門的狀態機。
const clock=new THREE.Clock();const target=new THREE.Vector3();camera.position.set(0,5,11);
function tick(){requestAnimationFrame(tick);const dt=Math.min(clock.getDelta(),.05);let moving=false;
if(mode==='town'){let x=Number(held('d'))-Number(held('a')),z=Number(held('s'))-Number(held('w'));if(x||z){const l=Math.hypot(x,z);x/=l;z/=l;const p=hero.position;let nx=p.x+x*4.5*dt,nz=p.z+z*4.5*dt;const ox=p.x,oz=p.z;if(valid(nx,p.z))p.x=nx;if(valid(p.x,nz))p.z=nz;moving=p.x!==ox||p.z!==oz;hero.rotation.y=Math.atan2(x,z);}}
else if(mode==='enter'){if(phase===0){moving=!approach(0,-3.7,3,dt);if(!moving)phase=1;}else if(phase===1){hinge.rotation.y=Math.min(Math.PI/2,hinge.rotation.y+dt*2.5);if(hinge.rotation.y>=Math.PI/2)phase=2;}else{moving=!approach(0,-5.6,3,dt);if(!moving){mode='fade';phase=0;document.querySelector('#fade').classList.add('black');}}}
// 黑幕完成後載入遊戲，返回後跑步、跳躍及關門。
else if(mode==='fade'){phase+=dt;if(phase>.45){mode='game';frame.addEventListener('load',()=>frame.contentWindow.focus(),{once:true});frame.src='./game/index.html';frame.hidden=false;document.querySelector('#fade').classList.remove('black');}}
else if(mode==='exit'){if(phase===0){moving=!approach(0,-1.8,6,dt);if(!moving){phase=1;result.textContent=`闖關完成！得分 ${score} / 3`;result.hidden=false;}}else if(phase<2){phase=Math.min(2,phase+dt*1.6);hero.position.y=Math.sin((phase-1)*Math.PI)*.9;}else{hero.position.y=0;hinge.rotation.y=Math.max(0,hinge.rotation.y-dt*2.5);if(hinge.rotation.y===0)mode='town';}}

// 手腳動畫與第三人稱跟隨鏡頭；固定世界方向的操作較適合初學者。
walkTime+=dt*(mode==='exit'?15:10);const swing=moving?Math.sin(walkTime)*.65:0;arms[0].rotation.x=swing;arms[1].rotation.x=-swing;legs[0].rotation.x=-swing;legs[1].rotation.x=swing;
if(mode==='exit'&&phase>=1&&phase<2){arms[0].rotation.x=Math.PI;arms[1].rotation.x=Math.PI;}
const p=hero.position;const angle=hero.rotation.y;target.set(p.x-Math.sin(angle)*6,p.y+4.5,p.z-Math.cos(angle)*6); // 避免鏡頭進入房屋，必要時提高視角
if(!valid(target.x,target.z)){target.set(p.x,p.y+8,p.z+5);if(!valid(target.x,target.z))target.set(p.x,p.y+10,p.z);}
camera.position.lerp(target,1-Math.exp(-5*dt));camera.lookAt(p.x,1.2,p.z);hint.hidden=mode!=='town'||!near();open.disabled=hint.hidden;renderer.render(scene,camera);}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});tick();
