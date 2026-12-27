import * as THREE from 'three';
const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
$('app').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x5a3a8a);scene.fog=new THREE.Fog(0x9a6396,110,320);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,500);
scene.add(new THREE.HemisphereLight(0xffe8c2,0x5a3a8a,1.35));
const sun=new THREE.DirectionalLight(0xffb36b,2.1);sun.position.set(-80,58,45);scene.add(sun);
const fill=new THREE.DirectionalLight(0xff9ec4,.45);fill.position.set(70,40,-60);scene.add(fill);
// golden-hour sky dome: indigo zenith -> rose -> amber horizon (shader, 1 draw)
const sky=new THREE.Mesh(new THREE.SphereGeometry(420,16,10),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,depthWrite:false,
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vP;void main(){float h=normalize(vP).y;
  vec3 top=vec3(.16,.11,.42),mid=vec3(.62,.28,.58),hor=vec3(1.,.62,.38),low=vec3(.36,.2,.5);
  vec3 c=h>0.18?mix(mid,top,smoothstep(.18,.75,h)):mix(hor,mid,smoothstep(-.02,.18,h));
  if(h<-.02)c=mix(hor,low,smoothstep(-.02,-.5,h));
  vec3 sd=normalize(vec3(-.62,.3,.35));float g=pow(max(dot(normalize(vP),sd),0.),18.);
  c+=vec3(1.,.55,.25)*g*.85;gl_FragColor=vec4(c,1.);}`}));scene.add(sky);
// sun disc + halo sprite
{const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d');
 const gr=cx.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,244,200,1)');
 gr.addColorStop(.25,'rgba(255,190,110,.95)');gr.addColorStop(.55,'rgba(255,130,80,.35)');gr.addColorStop(1,'rgba(255,110,80,0)');
 cx.fillStyle=gr;cx.fillRect(0,0,128,128);
 const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),fog:false,depthWrite:false,transparent:true}));
 spr.position.set(-235,104,132);spr.scale.set(92,92,1);scene.add(spr);}
const sea=new THREE.Mesh(new THREE.CircleGeometry(340,28),new THREE.MeshStandardMaterial({color:0x4a357e,roughness:.65,metalness:.1,emissive:0x2a1a4a,emissiveIntensity:.5}));
sea.rotation.x=-Math.PI/2;sea.position.y=-26;scene.add(sea);
{const cl=new THREE.InstancedMesh(new THREE.SphereGeometry(6,7,5),new THREE.MeshStandardMaterial({color:0xffe4d6,roughness:1,flatShading:true,transparent:true,opacity:.92,emissive:0xffb37a,emissiveIntensity:.28}),36);
 const cm=new THREE.Matrix4(),cq=new THREE.Quaternion();
 for(let i=0;i<36;i++){const a=i*2.399,r=90+(i*37)%130;
  cm.compose(new THREE.Vector3(Math.cos(a)*r,-20+(i%5)*3,Math.sin(a)*r),cq,new THREE.Vector3(1.6,.45,1));cl.setMatrixAt(i,cm);}scene.add(cl);
 const sg=new THREE.BufferGeometry(),sp=[];for(let i=0;i<500;i++){const a=Math.random()*6.28,e=Math.random()*1.2;
  sp.push(Math.cos(a)*390*Math.cos(e),Math.sin(e)*390,Math.sin(a)*390*Math.cos(e));}
 sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xfff3d6,size:1.25,fog:false,transparent:true,opacity:.75})));}
// distant floating islets silhouettes (1 instanced draw)
{const isl=new THREE.InstancedMesh(new THREE.ConeGeometry(9,16,7),new THREE.MeshStandardMaterial({color:0x6a4a8a,roughness:1,flatShading:true,emissive:0x3a2456,emissiveIntensity:.6}),14);
 const cm=new THREE.Matrix4(),cq=new THREE.Quaternion(),ce=new THREE.Euler();
 for(let i=0;i<14;i++){const a=i*2.399+.7,r=185+(i*41)%90,sc=.55+(i%5)*.28;
  cq.setFromEuler(ce.set(Math.PI,0,0));
  cm.compose(new THREE.Vector3(Math.cos(a)*r,-16+(i%5)*4,Math.sin(a)*r),cq,new THREE.Vector3(sc,sc,sc));isl.setMatrixAt(i,cm);}scene.add(isl);}
// drifting golden fireflies / pollen (1 draw, animated in tick)
const FF=240,ffGeo=new THREE.BufferGeometry(),ffPos=new Float32Array(FF*3),ffSeed=[];
for(let i=0;i<FF;i++){const a=Math.random()*6.28,r=18+Math.random()*95;
 ffSeed.push({x:Math.cos(a)*r,y:1+Math.random()*9,z:Math.sin(a)*r,ph:Math.random()*6.28,sp:.4+Math.random()*.8});}
ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
const fireflies=new THREE.Points(ffGeo,new THREE.PointsMaterial({color:0xffd97a,size:.55,transparent:true,opacity:.9,depthWrite:false}));
fireflies.frustumCulled=false;scene.add(fireflies);
const M=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true});
const DISTRICTS=[
 {name:'Ember Fields',ground:0x86d65c,accent:0xff8c42,roof:0xe0522e,leaf:0x2e9e57,leaf2:0x57c96e},
 {name:'Frost Loom',ground:0xcdf0f7,accent:0x4fc3e8,roof:0x2a6fb5,leaf:0x2a8fb5,leaf2:0x7fd8e8},
 {name:'Violet Steppe',ground:0xa98aef,accent:0xffd166,roof:0x6a35b5,leaf:0x5e8a4a,leaf2:0x8ab85e},
 {name:'Coral Strand',ground:0xf7dc9e,accent:0xff6b81,roof:0xe86a4a,leaf:0x2fae72,leaf2:0x5ed69a},
 {name:'Pine Hollow',ground:0x4cb56e,accent:0xffe45e,roof:0x7a4a26,leaf:0x1f7a44,leaf2:0x3fae5f},
 {name:'Dusk Quarry',ground:0xd69c66,accent:0x7bf1a8,roof:0x9a4430,leaf:0x7a8a3a,leaf2:0xa8b85e}];
const LM=['Needle Tower','Button Arch','Thimble Dome','Spool Spire'];
const R=27,districts=[];
for(let i=0;i<6;i++){
 const a=i/6*Math.PI*2,home=new THREE.Vector3(Math.cos(a)*66,0,Math.sin(a)*66);
 const g=new THREE.Group();g.position.copy(home);scene.add(g);
 const gc=document.createElement('canvas');gc.width=gc.height=512;const gx=gc.getContext('2d');
 const base='#'+new THREE.Color(DISTRICTS[i].ground).getHexString();
 gx.fillStyle=base;gx.fillRect(0,0,512,512);
 // soft meadow patches (no polka dots)
 for(let n=0;n<70;n++){const px=(n*167+i*61)%512,py=(n*251+i*37)%512,pr=26+(n%7)*13;
  const rg=gx.createRadialGradient(px,py,2,px,py,pr);
  rg.addColorStop(0,n%2?'rgba(255,255,220,.16)':'rgba(20,60,30,.15)');rg.addColorStop(1,'rgba(0,0,0,0)');
  gx.fillStyle=rg;gx.beginPath();gx.arc(px,py,pr,0,7);gx.fill();}
 for(let n=0;n<2600;n++){gx.fillStyle=n%3?'rgba(255,255,255,.10)':'rgba(0,0,0,.10)';
  gx.fillRect((n*73+i*19)%512,(n*131+i*7)%512,2,2);} // fine grain
 // warm plaza + stitched ring paths (cap UV is a centred circle)
 gx.fillStyle='rgba(255,226,178,.85)';gx.beginPath();gx.arc(256,256,58,0,7);gx.fill();
 gx.strokeStyle='rgba(255,209,102,.9)';gx.lineWidth=5;gx.setLineDash([14,10]);
 gx.beginPath();gx.arc(256,256,58,0,7);gx.stroke();
 gx.strokeStyle='rgba(255,240,200,.55)';gx.lineWidth=13;gx.setLineDash([]);
 gx.beginPath();gx.arc(256,256,150,0,7);gx.stroke();
 gx.strokeStyle='rgba(255,209,102,.75)';gx.lineWidth=4;gx.setLineDash([12,9]);
 gx.beginPath();gx.arc(256,256,150,0,7);gx.stroke();
 gx.beginPath();gx.arc(256,256,232,0,7);gx.stroke();
 gx.strokeStyle='rgba(255,240,200,.4)';gx.lineWidth=10;gx.setLineDash([]);
 for(let k=0;k<6;k++){const pa=k/6*Math.PI*2+i;gx.beginPath();gx.moveTo(256,256);
  gx.lineTo(256+Math.cos(pa)*250,256+Math.sin(pa)*250);gx.stroke();}
 const gtex=new THREE.CanvasTexture(gc);gtex.colorSpace=THREE.SRGBColorSpace;gtex.anisotropy=4;
 const top=new THREE.Mesh(new THREE.CylinderGeometry(R,R-4,5,22),
  new THREE.MeshStandardMaterial({map:gtex,roughness:1,flatShading:true}));top.position.y=-2.5;g.add(top);
 const under=new THREE.Mesh(new THREE.ConeGeometry(R-4,22,22),new THREE.MeshStandardMaterial({color:0x8a5a48,roughness:1,flatShading:true,emissive:0x3a1f2a,emissiveIntensity:.45}));under.rotation.x=Math.PI;under.position.y=-16;g.add(under);
 // houses instanced (3 draw calls/district)
 {const bodies=new THREE.InstancedMesh(new THREE.BoxGeometry(3.4,2.6,3),M(0xfff2dd),9);
  const roofs=new THREE.InstancedMesh(new THREE.ConeGeometry(2.9,1.9,4),M(DISTRICTS[i].roof),9);
  const doors=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,1.6,.12),M(DISTRICTS[i].accent),9);
  const mm=new THREE.Matrix4(),e=new THREE.Euler(),qq2=new THREE.Quaternion(),ss=new THREE.Vector3(1,1,1);
  const housePts=[];
  // detail: 1 instanced box mesh/district — windows, chimneys, awnings, plinths, lamp poles (instance colour)
  const detail=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffffff}),9*8+6);
  let di=0;const dcol=new THREE.Color();
  const put=(x,y,z,ry,sx,sy,sz,hex,rx=0)=>{qq2.setFromEuler(e.set(rx,ry,0));
   mm.compose(new THREE.Vector3(x,y,z),qq2,new THREE.Vector3(sx,sy,sz));detail.setMatrixAt(di,mm);
   detail.setColorAt(di,dcol.set(hex));di++;};
  const tints=[0xfff6e6,0xffe0c2,0xf3e6ff,0xdff2ff];const roofTints=[DISTRICTS[i].roof,DISTRICTS[i].accent,0xfff2dd];
  for(let h=0;h<9;h++){const ha=h/9*Math.PI*2+i,hr=10+(h%3)*6;
   const hx=Math.cos(ha)*hr,hz=Math.sin(ha)*hr;housePts.push(new THREE.Vector3(hx,0,hz));
   const hs=.9+((h*7+i*3)%5)*.09; // house size variation
   qq2.setFromEuler(e.set(0,-ha,0));
   mm.compose(new THREE.Vector3(hx,1.3*hs,hz),qq2,new THREE.Vector3(hs,hs,hs));bodies.setMatrixAt(h,mm);
   bodies.setColorAt(h,dcol.set(tints[(h+i)%4]));
   qq2.setFromEuler(e.set(0,-ha+Math.PI/4,0));
   mm.compose(new THREE.Vector3(hx,3.55*hs,hz),qq2,new THREE.Vector3(hs,hs*(0.85+((h+i)%3)*.22),hs));roofs.setMatrixAt(h,mm);roofs.setColorAt(h,dcol.set(roofTints[(h*2+i)%3]));
   qq2.setFromEuler(e.set(0,-ha,0));
   const fwd=new THREE.Vector3(Math.sin(-ha),0,Math.cos(-ha));
   const side=new THREE.Vector3(fwd.z,0,-fwd.x);
   mm.compose(new THREE.Vector3(hx+fwd.x*1.56*hs,.8*hs,hz+fwd.z*1.56*hs),qq2,new THREE.Vector3(hs,hs,hs));doors.setMatrixAt(h,mm);
   // glowing windows flanking the door, chimney, striped awning, stone plinth
   for(const so of[-1.05,1.05])put(hx+(fwd.x*1.53+side.x*so)*hs,1.75*hs,hz+(fwd.z*1.53+side.z*so)*hs,-ha,.62*hs,.78*hs,.1,0xffd97a);
   for(const so of[-1.05,1.05])put(hx+(-fwd.x*1.53+side.x*so)*hs,1.75*hs,hz+(-fwd.z*1.53+side.z*so)*hs,-ha,.62*hs,.78*hs,.1,0xffc65c);
   put(hx+side.x*1.73*hs,1.75*hs,hz+side.z*1.73*hs,-ha+Math.PI/2,.62*hs,.78*hs,.1,0xfff0b3);
   put(hx+side.x*.95*hs,3.9*hs,hz+side.z*.95*hs,-ha,.5,.95,.5,0x8a6a55);
   put(hx+fwd.x*1.85*hs,1.85*hs,hz+fwd.z*1.85*hs,-ha,1.5*hs,.1,.85, h%2?DISTRICTS[i].accent:0xfff2dd,-.5);
   put(hx,.16,hz,-ha,3.9*hs,.32,3.5*hs,0x9a8a7a);}
  for(let l=0;l<6;l++){const la=l/6*Math.PI*2+.4; // plaza lamp poles (orbs ride the flower instanced mesh)
   put(Math.cos(la)*7.5,1.5,Math.sin(la)*7.5,0,.16,3,.16,0x3a2a4a);}
  g.add(bodies,roofs,doors,detail);g.userData.housePts=housePts;}
 // trees
 const trunkG=new THREE.CylinderGeometry(.22,.3,1.6,5),leafG=new THREE.ConeGeometry(1.5,3.6,7);
 const trunks=new THREE.InstancedMesh(trunkG,M(0x6b4423),16),leaves=new THREE.InstancedMesh(leafG,M(DISTRICTS[i].leaf),16);
 const leaves2=new THREE.InstancedMesh(new THREE.ConeGeometry(1.02,2.5,7),M(DISTRICTS[i].leaf2),16);
 const blobs=new THREE.InstancedMesh(new THREE.CircleGeometry(1,10),
  new THREE.MeshBasicMaterial({color:0x2a1440,transparent:true,opacity:.28,depthWrite:false}),25);
 {const bm=new THREE.Matrix4(),bq=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
  g.userData.housePts.forEach((hp,h)=>{bm.compose(new THREE.Vector3(hp.x+.7,.04,hp.z+.5),bq,new THREE.Vector3(3.1,2.7,1));blobs.setMatrixAt(h,bm);});
  g.userData.blobM=bm;g.userData.blobQ=bq;}
 g.add(blobs);
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(1,1,1);
 const treePts=[];for(let t=0;t<16;t++){const ta=t*2.399+i*1.7,tr=6+((t*7)%19);
  const x=Math.cos(ta)*tr,z=Math.sin(ta)*tr,sc=.8+((t*13)%10)/14;treePts.push(new THREE.Vector3(x,0,z));
  m4.compose(new THREE.Vector3(x,.8*sc,z),q,new THREE.Vector3(sc,sc,sc));trunks.setMatrixAt(t,m4);
  m4.compose(new THREE.Vector3(x,(1.6+1.8)*sc,z),q,new THREE.Vector3(sc,sc,sc));leaves.setMatrixAt(t,m4);
  m4.compose(new THREE.Vector3(x,(1.6+3.4)*sc,z),q,new THREE.Vector3(sc,sc,sc));leaves2.setMatrixAt(t,m4);
  g.userData.blobM.compose(new THREE.Vector3(x+.55,.045,z+.4),g.userData.blobQ,new THREE.Vector3(1.9*sc,1.6*sc,1));
  blobs.setMatrixAt(9+t,g.userData.blobM);}
 g.add(trunks,leaves,leaves2);
 {const fl=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.32),new THREE.MeshStandardMaterial({color:DISTRICTS[i].accent,emissive:DISTRICTS[i].accent,emissiveIntensity:.65,flatShading:true}),42);
  for(let f=0;f<42;f++){if(f<36){const fa=f*2.399+i*3,fr=3+((f*17)%23);
    m4.compose(new THREE.Vector3(Math.cos(fa)*fr,.35,Math.sin(fa)*fr),q,s);}
   else{const la=(f-36)/6*Math.PI*2+.4; // lamp orb atop plaza pole
    m4.compose(new THREE.Vector3(Math.cos(la)*7.5,3.25,Math.sin(la)*7.5),q,new THREE.Vector3(1.5,1.5,1.5));}
   fl.setMatrixAt(f,m4);}g.add(fl);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(R-.6,.28,5,30),M(DISTRICTS[i].accent));
  ring.rotation.x=Math.PI/2;ring.position.y=.12;g.add(ring);}
 // 4 landmarks: tower/arch/dome/spire at quadrants
 const landmarks=[];
 for(let l=0;l<4;l++){const la=l/4*Math.PI*2+.5,lr=19,lx=Math.cos(la)*lr,lz=Math.sin(la)*lr;
  const lm=new THREE.Group();lm.position.set(lx,0,lz);
  if(l===0){const t=new THREE.Mesh(new THREE.CylinderGeometry(1.6,2.2,13,7),M(0xfff2dd));t.position.y=6.5;lm.add(t);
   const tip=new THREE.Mesh(new THREE.ConeGeometry(2.4,3.4,7),M(DISTRICTS[i].accent));tip.position.y=14.7;lm.add(tip);
   const orb=new THREE.Mesh(new THREE.SphereGeometry(.9,9,7),new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xffaa00,emissiveIntensity:1.4}));orb.position.y=17;lm.add(orb);}
  else if(l===1){for(const dx of[-2.2,2.2]){const p=new THREE.Mesh(new THREE.BoxGeometry(1.2,7,1.2),M(DISTRICTS[i].roof));p.position.set(dx,3.5,0);lm.add(p);}
   const beam=new THREE.Mesh(new THREE.BoxGeometry(6.4,1.4,1.6),M(DISTRICTS[i].accent));beam.position.y=7.4;lm.add(beam);}
  else if(l===2){const d=new THREE.Mesh(new THREE.SphereGeometry(3.6,11,7,0,Math.PI*2,0,Math.PI/2),M(DISTRICTS[i].accent));lm.add(d);
   const knob=new THREE.Mesh(new THREE.SphereGeometry(.8,8,6),M(0xffd166));knob.position.y=4;lm.add(knob);}
  else{const sp=new THREE.Mesh(new THREE.ConeGeometry(2.2,11,6),M(DISTRICTS[i].roof));sp.position.y=5.5;lm.add(sp);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,.32,6,16),M(0xffd166));ring.position.y=8;ring.rotation.x=Math.PI/2;lm.add(ring);}
  g.add(lm);landmarks.push({name:LM[l]+' of '+DISTRICTS[i].name,local:new THREE.Vector3(lx,0,lz)});}
 districts.push({group:g,home,center:home.clone(),target:home.clone(),landmarks,houses:g.userData.housePts,trees:treePts,name:DISTRICTS[i].name,accent:DISTRICTS[i].accent});
}
// seams between ring neighbours
const seams=[];
for(let i=0;i<6;i++){const a=districts[i],b=districts[(i+1)%6];
 const anchor=new THREE.Group();scene.add(anchor);
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.35,.45,4.4,6),M(0xfff2dd));post.position.y=2.2;anchor.add(post);
 const needle=new THREE.Mesh(new THREE.TorusGeometry(1.5,.22,6,18),new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xffaa00,emissiveIntensity:1.6}));
 needle.position.y=5.4;anchor.add(needle);
 const beamMat=new THREE.MeshBasicMaterial({color:0xffd166,transparent:true,opacity:.85});
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,1,6),beamMat);scene.add(beam);
 const bridge=new THREE.InstancedMesh(new THREE.BoxGeometry(3.4,.35,2.2),M(0xffc65c),14);
 bridge.visible=false;scene.add(bridge);
 seams.push({a:i,b:(i+1)%6,anchor,needle,beam,bridge,sewn:false,anim:0});}
// finds: 90 shards instanced per district
const finds=[];
for(let i=0;i<6;i++){const im=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.55),
 new THREE.MeshStandardMaterial({color:0xffe45e,emissive:0xffbb00,emissiveIntensity:1.1}),15);
 const pts=[];for(let f=0;f<15;f++){const fa=f*2.399+i,fr=4+((f*11)%21);
  pts.push(new THREE.Vector3(Math.cos(fa)*fr,1.1,Math.sin(fa)*fr));}
 districts[i].group.add(im);finds.push({im,pts,taken:new Set()});}
// errand beacon
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.35,26,12,1,true),
 new THREE.MeshBasicMaterial({color:0x7bf1a8,transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false}));
beacon.position.y=13;scene.add(beacon);
const beaconRing=new THREE.Mesh(new THREE.TorusGeometry(2,.14,6,26),
 new THREE.MeshBasicMaterial({color:0xffe45e,transparent:true,opacity:.95}));
beaconRing.rotation.x=Math.PI/2;scene.add(beaconRing);
const errandPts=[];for(let e=0;e<36;e++){const d=e%6,ea=e*1.93,er=6+((e*7)%18);
 errandPts.push({d,local:new THREE.Vector3(Math.cos(ea)*er,0,Math.sin(ea)*er)});}
const ERRAND_TYPES=['deliver','talk','visit','collect','zip','sew'];
const ERRAND_LABEL={deliver:'📦 DELIVER',talk:'💬 TALK',visit:'🏛 VISIT',collect:'✨ COLLECT',zip:'🪡 ZIP',sew:'🧵 SEW'};
// particle pool (1 draw): sew sparks, landing dust, collect bursts
const PMAX=192,parts=[];
const partIM=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.16),
 new THREE.MeshBasicMaterial({color:0xffffff}),PMAX);partIM.frustumCulled=false;scene.add(partIM);
for(let i=0;i<PMAX;i++)parts.push({p:new THREE.Vector3(0,-99,0),v:new THREE.Vector3(),life:0});
let partIdx=0;
function burst(pos,color,n=22,speed=6,up=5){for(let i=0;i<n;i++){const pt=parts[partIdx%PMAX];partIdx++;
 pt.p.copy(pos);pt.v.set((Math.random()-.5)*speed,Math.random()*up,(Math.random()-.5)*speed);
 pt.life=.7+Math.random()*.5;partIM.setColorAt((partIdx-1)%PMAX,new THREE.Color(color));}
 if(partIM.instanceColor)partIM.instanceColor.needsUpdate=true;}
// player: little tailor with needle spear + cape
const player=new THREE.Group();scene.add(player);
{const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,.8,3,8),M(0xff5964));body.position.y=1.05;player.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.48,11,9),M(0xffd9b3));head.position.y=2.15;player.add(head);
 const hat=new THREE.Mesh(new THREE.ConeGeometry(.62,1.1,8),M(0xffd166));hat.position.y=2.85;player.add(hat);
 for(const dx of[-.18,.18]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),M(0x221133));eye.position.set(dx,2.22,.43);player.add(eye);}
 const cape=new THREE.Mesh(new THREE.ConeGeometry(.95,1.9,8,1,true),new THREE.MeshStandardMaterial({color:0x7b2d8b,side:THREE.DoubleSide,flatShading:true}));
 cape.position.set(0,1.25,-.35);cape.rotation.x=.35;player.add(cape);player.userData.cape=cape;
 const scarf=new THREE.Mesh(new THREE.TorusGeometry(.42,.17,7,14),M(0xffd166));scarf.position.y=1.82;scarf.rotation.x=Math.PI/2;player.add(scarf);
 const needle=new THREE.Mesh(new THREE.CylinderGeometry(.05,.02,3.4,6),M(0xe8f4ff,.3));needle.position.set(.85,1.7,.2);needle.rotation.z=.5;player.add(needle);
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.75,12),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.03;player.add(shadow);player.userData.shadow=shadow;
 const parcel=new THREE.Mesh(new THREE.BoxGeometry(.8,.6,.8),M(0xc98a5a));parcel.position.set(0,1.15,-.75);parcel.visible=false;player.add(parcel);player.userData.parcel=parcel;
 const ribbon=new THREE.Mesh(new THREE.BoxGeometry(.86,.14,.86),M(0xff5964));ribbon.position.y=.1;parcel.add(ribbon);}
// NPC villagers: 2 instanced draws total, each district has a named quest-giver (index 0)
const NPC_NAMES=['Mira the Mender','Old Fen','Pippa','Captain Corin','Sister Wren','Bram'];
const npcs=[];
const npcBodies=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.48,.7,3,7),M(0xffffff),18);
const npcHeads=new THREE.InstancedMesh(new THREE.SphereGeometry(.42,9,7),M(0xffd9b3),18);
const npcHats=new THREE.InstancedMesh(new THREE.ConeGeometry(.55,.9,7),M(0xffffff),18);
scene.add(npcBodies,npcHeads,npcHats);
{const cols=[0x4fc3e8,0x7bf1a8,0xffd166];
 for(let i=0;i<6;i++)for(let n=0;n<3;n++){npcs.push({d:i,ph:n*2.1+i,rad:8+n*5,sp:.12+n*.05,name:n===0?NPC_NAMES[i]:'villager',pos:new THREE.Vector3()});
  npcBodies.setColorAt(i*3+n,new THREE.Color(cols[n]));npcHats.setColorAt(i*3+n,new THREE.Color(DISTRICTS[i].accent));}}
// zip lines between towers (visual)
const zipMat=new THREE.LineBasicMaterial({color:0xffe9a8,transparent:true,opacity:.92});
const zipLines=[];
for(let i=0;i<6;i++){const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
 const line=new THREE.Line(geo,zipMat);scene.add(line);zipLines.push(line);}
// audio: 3 layers — procedural BGM (pad+pluck pentatonic), wind ambient, varied SFX. No files, CC0 by construction.
let AC=null,master=null,analyser=null,muted=false,bgmTimer=0,noteCount=0,chordIdx=0,bgmBars=0;
const CHORDS=[[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66],[164.81,196,246.94],[146.83,174.61,220],[196,261.63,329.63],[174.61,220,293.66],[164.81,220,261.63]];
const MELODY=[[0,2,4,2],[5,4,2,1],[2,4,5,4],[3,2,1,0],[1,3,5,3],[4,5,4,2],[2,1,3,5],[5,3,2,0]];
const SCALE=[440,523.25,587.33,659.25,783.99,880];
function ensureAudio(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return;}
 try{AC=new(window.AudioContext||webkitAudioContext)();
  master=AC.createGain();master.gain.value=muted?0:1;const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=6;
  analyser=AC.createAnalyser();analyser.fftSize=2048;
  master.connect(comp);comp.connect(analyser);analyser.connect(AC.destination);
  if(AC.state==='suspended')AC.resume().catch(()=>{});
  // ambient wind: filtered noise, slow LFO
  const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*.5;
  const src=AC.createBufferSource();src.buffer=buf;src.loop=true;
  const filt=AC.createBiquadFilter();filt.type='lowpass';filt.frequency.value=420;
  const wg=AC.createGain();wg.gain.value=.045;
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.09;lg.gain.value=.025;
  lfo.connect(lg).connect(wg.gain);src.connect(filt).connect(wg).connect(master);src.start();lfo.start();
 }catch(e){}}
function tone(f,dur=.4,type='triangle',vol=.12,when=0){if(!AC)return;const t=AC.currentTime+when;
 const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);
 g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05);noteCount++;}
function beep(f,d=.12,type='sine',v=.16){ensureAudio();tone(f*(0.97+Math.random()*.06),d,type,v);}
function bgmStep(){if(!AC||muted)return;const bar=chordIdx%8,ch=CHORDS[bar],lift=1+S.seams*.03;
 ch.forEach(f=>tone(f*lift,3.6,'sine',.04)); // warm pad, brightens per seam
 MELODY[bar].forEach((n,i)=>tone(SCALE[n]*lift,.9,'triangle',.07,i*.72)); // 8-bar non-looping melody
 tone(ch[0]/2,3.4,'sine',.07);
 if(S.seams>=2)ch.forEach((f,i)=>tone(f*2,1.4,'sine',.016,.4+i*.8)); // harmony layer unlocks
 if(S.seams>=4)for(let i=0;i<6;i++)tone(SCALE[(bar+i)%6]*2,.5,'triangle',.026,i*.48); // arp layer
 if(S.time<45)tone(110,3.2,'sine',.05); // urgency heartbeat layer
 chordIdx++;bgmBars++;}
$('muteBtn').onclick=()=>{ensureAudio();muted=!muted;$('muteBtn').textContent=muted?'SOUND OFF':'SOUND ON';
 if(master)master.gain.value=muted?0:1;if(!muted)beep(880,.15,'triangle',.18);};
// phones suspend WebAudio on tab switch / lock — resume on return or any tap
addEventListener('pointerdown',()=>{if(AC&&AC.state==='suspended'&&!muted)AC.resume().catch(()=>{});});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state==='suspended'&&!muted)AC.resume().catch(()=>{});});
function audioLevel(){if(!analyser)return{level:0,peak:0};const buf=new Float32Array(analyser.fftSize);
 analyser.getFloatTimeDomainData(buf);let sum=0,peak=0;
 for(const v of buf){sum+=v*v;peak=Math.max(peak,Math.abs(v));}
 return{level:+Math.sqrt(sum/buf.length).toFixed(4),peak:+peak.toFixed(4)};}
// state
const S={mode:'menu',time:240,seams:0,finds:0,errands:0,errandIdx:0,vy:0,grounded:true,zip:null,lastDistrict:0,shake:0,hitstop:0,squash:0,stepAcc:0,collectNeed:0,dialog:null,choices:0,bonus:0,goldenThread:false,best:+(localStorage.getItem('seamline_best')||0)};
const P=player.position;P.set(districts[0].center.x+16,0,districts[0].center.z);
let heading=Math.atan2(districts[1].center.x-P.x,districts[1].center.z-P.z);
// camYaw chases heading slowly; inputYaw locks the movement reference frame for
// the whole press/touch so a held joystick keeps one world direction even while
// the camera is still rotating behind the player (playtest fix 27 Dec).
let camYaw=heading,inputYaw=null;
const MOVE_KEYS=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const keys={};let paused=false;
addEventListener('keydown',e=>{keys[e.code]=true;
 if(MOVE_KEYS.includes(e.code)&&inputYaw===null)inputYaw=camYaw;
 if(e.code==='KeyP'||e.code==='Escape'){paused=!paused;banner(paused?'PAUSED':'RESUMED');}
 if(S.dialog&&(e.code==='Digit1'||e.code==='Digit2'))chooseDialog(+e.code.slice(-1)-1);
 if(e.code==='KeyE'&&!paused&&!S.dialog)act();if(['Space','ArrowUp'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;
 if(MOVE_KEYS.includes(e.code)&&!MOVE_KEYS.some(k=>keys[k])&&Math.hypot(joyVec.x,joyVec.y)<.05)inputYaw=null;});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
let joyVec={x:0,y:0};
{const joy=$('joy'),knob=$('joyKnob');let id=null;
 const set=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy);if(l>40){dx*=40/l;dy*=40/l;}
  knob.style.left=(36+dx)+'px';knob.style.top=(36+dy)+'px';
  // deadzone 0.18 (rescaled) so a resting thumb does not veer the player
  const m=Math.hypot(dx,dy)/40;
  if(m<.18)joyVec={x:0,y:0};
  else{const s=((m-.18)/.82)/m;joyVec={x:dx/40*s,y:dy/40*s};}};
 joy.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;
  try{joy.setPointerCapture(id);}catch(_){}
  inputYaw=camYaw;set(e);}); // lock reference frame for this whole touch
 joy.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e);});
 const end=()=>{id=null;joyVec={x:0,y:0};knob.style.left='36px';knob.style.top='36px';
  if(!MOVE_KEYS.some(k=>keys[k]))inputYaw=null;};
 joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
 $('actBtn').addEventListener('pointerdown',e=>{e.preventDefault();act();});
 $('jumpBtn').addEventListener('pointerdown',e=>{e.preventDefault();keys.Space=true;});
 const jumpEnd=()=>keys.Space=false;
 $('jumpBtn').addEventListener('pointerup',jumpEnd);
 $('jumpBtn').addEventListener('pointercancel',jumpEnd);
 $('jumpBtn').addEventListener('pointerleave',jumpEnd);}
function banner(t){const b=$('banner');b.textContent=t;b.classList.add('show');setTimeout(()=>b.classList.remove('show'),1500);}
function objective(t){$('obj').textContent=t;}
function seamAnchorPos(s){const a=districts[s.a].center,b=districts[s.b].center;
 const dir=b.clone().sub(a).normalize();return a.clone().add(dir.multiplyScalar(R-3));}
function groundY(x,z){for(const d of districts){const dx=x-d.center.x,dz=z-d.center.z;
  if(dx*dx+dz*dz<R*R)return 0;}
 for(const s of seams){if(!s.sewn)continue;const a=districts[s.a].center,b=districts[s.b].center;
  const abx=b.x-a.x,abz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*abx+(z-a.z)*abz)/(abx*abx+abz*abz)));
  const px=a.x+abx*t,pz=a.z+abz*t;if(Math.hypot(x-px,z-pz)<2.6)return 0;}
 return -999;}
function nearestSeam(){let best=null,bd=1e9;for(const s of seams){if(s.sewn)continue;
 const p=seamAnchorPos(s),d=Math.hypot(P.x-p.x,P.z-p.z);if(d<bd){bd=d;best=s;}}return{seam:best,dist:bd};}
function sew(s,extra=0,line=null){if(s.sewn)return;s.sewn=true;s.anim=0.0001;S.seams++;S.time+=30;
 const a=districts[s.a],b=districts[s.b];
 a.target.lerp(b.center,.22);b.target.lerp(a.center,.22);
 s.bridge.visible=true;banner('SEWN! '+a.name+' ↔ '+b.name);beep(523,.2,'triangle',.22);setTimeout(()=>beep(784,.3,'triangle',.22),130);
 S.shake=.55;S.hitstop=.09;burst(seamAnchorPos(s).setY(5),0xffd166,60,10,8);
 objective(S.seams>=6?'All districts sewn — the world is one!':'Seam sewn forever! +30s. Find the next glowing needle.');
 if(errandType()==='sew'&&S.mode==='play')completeErrand(extra,line);
 if(S.seams>=6)endGame(true);updateHUD();}
function act(){if(S.mode!=='play'||S.zip)return;
 const{seam,dist}=nearestSeam();
 if(seam&&dist<7){if(errandType()==='sew'){S.pendingSeam=seam;openDialog();}else sew(seam);return;}
 // zip-rail from current district tower to next
 let cur=0,cd=1e9;districts.forEach((d,i)=>{const dd=Math.hypot(P.x-d.center.x,P.z-d.center.z);if(dd<cd){cd=dd;cur=i;}});
 if(cd<R){const nxt=(cur+1)%6;S.zip={from:P.clone().setY(15),to:districts[nxt].center.clone().setY(15),t:0,dest:nxt};S.zipDest=nxt;
  beep(880,.25,'sawtooth',.08);objective('Zip-rail to '+districts[nxt].name+'!');}}
function errandType(){return ERRAND_TYPES[S.errandIdx%6];}
function errandWorld(){const t=errandType(),e=errandPts[S.errandIdx%36];
 if(t==='talk')return npcs[e.d*3].pos.clone();
 if(t==='visit'){const lm=districts[e.d].landmarks[S.errandIdx%4];return districts[e.d].center.clone().add(lm.local);}
 if(t==='zip'||t==='sew')return districts[(e.d+1)%6].center.clone();
 return districts[e.d].center.clone().add(e.local);}
function errandText(){const t=errandType(),e=errandPts[S.errandIdx%36],dn=districts[e.d].name;
 if(t==='deliver')return ERRAND_LABEL.deliver+' the parcel to the green beacon in '+dn+' (+10s)';
 if(t==='talk')return ERRAND_LABEL.talk+' to '+NPC_NAMES[e.d]+' in '+dn+' (+10s)';
 if(t==='visit')return ERRAND_LABEL.visit+' '+districts[e.d].landmarks[S.errandIdx%4].name+' (+10s)';
 if(t==='collect')return ERRAND_LABEL.collect+' 3 shards anywhere ('+S.collectNeed+'/3) (+12s)';
 if(t==='zip')return ERRAND_LABEL.zip+' — press E in a district, ride the rail (+12s)';
 return ERRAND_LABEL.sew+' a seam with E at a glowing needle (+15s)';}
function completeErrand(extra=0,lineOverride=null){const t=errandType();
 let reward=((t==='collect'||t==='zip')?12:t==='sew'?15:10)+extra;
 if(t==='sew'&&S.goldenThread){reward+=5;S.goldenThread=false;banner('Golden thread! +5s bonus');}
 S.errands++;S.errandIdx++;S.time+=reward;S.collectNeed=0;
 player.userData.parcel.visible=errandType()==='deliver';
 const lines={talk:'“The seams sing again — thank you, tailor!”',deliver:'Parcel delivered!',visit:'Landmark discovered!',collect:'Shards gathered!',zip:'Rail ridden!',sew:'Seam sewn!'};
 banner((lineOverride||lines[t])+' +'+reward+'s');beep(988,.18,'triangle',.18);setTimeout(()=>beep(1318,.22,'triangle',.14),110);
 burst(P.clone().setY(2),0x7bf1a8,26,7,6);objective(errandText());updateHUD();}
const DIALOGS={
 talk:e=>({who:NPC_NAMES[e.d],text:'“Our banner tore on the wind. Will you help, tailor?”',
  opts:[['🧵 Mend the banner (+4s, golden thread)',4,'Banner mended! Golden thread earned — next SEW +5s.',()=>{S.goldenThread=true;}],
        ['❓ Ask about the seams',0,'“Every seam pulls us closer. Sew them all!”',null]]}),
 deliver:e=>({who:'Recipient in '+districts[e.d].name,text:'“That parcel — is it really for me?”',
  opts:[['🤲 Hand it over carefully (+2s)',2,'Delivered with care!',null],
        ['🤸 Toss it with a flourish (+25 score)',0,'Caught it! The crowd cheers.',()=>{S.bonus+=25;}]]}),
 visit:e=>({who:districts[e.d].landmarks[S.errandIdx%4].name,text:'An inscription hums: “Ring, or remember.”',
  opts:[['🔔 Ring the landmark bell (+2s)',2,'The bell sings across the district!',()=>{burst(P.clone().setY(4),0xffd166,40,9,7);}],
        ['✏️ Sketch it in your journal (+25 score)',0,'Sketched! A page of the world kept.',()=>{S.bonus+=25;}]]}),
 collect:e=>({who:'Three shards hum in your palm',text:'Weave them into the seam-light, or keep them as keepsakes?',
  opts:[['✨ Weave the shards (+4s)',4,'Shards woven into light!',()=>{burst(P.clone().setY(2.5),0xffe45e,42,8,7);}],
        ['💎 Pocket them (+25 score)',0,'Keepsakes pocketed!',()=>{S.bonus+=25;}]]}),
 zip:e=>({who:'Rail conductor',text:'“Smooth ride! Land soft, or show off for the platform?”',
  opts:[['🙏 Thank the conductor (+2s)',2,'“Any time, tailor!”',null],
        ['🤸 Stunt landing (+25 score)',0,'Perfect flip! The platform cheers.',()=>{S.bonus+=25;S.squash=1;burst(P.clone().setY(1.5),0xff8c42,36,7,6);}]]}),
 sew:e=>({who:'The glowing needle',text:'One stitch pulls two districts together forever. How will you sew it?',
  opts:[['🧵 Tight stitch (+4s)',4,'Tight stitch — the districts hold fast!',null],
        ['🌟 Golden loose stitch (+25 score)',0,'Golden stitch! It sparkles across the gap.',()=>{S.bonus+=25;}]],
  after:(extra,line)=>{const s=S.pendingSeam;S.pendingSeam=null;if(s)sew(s,extra,line);else completeErrand(extra,line);}})};
function openDialog(){const t=errandType();if(S.dialog||!DIALOGS[t])return;
 const d=DIALOGS[t](errandPts[S.errandIdx%36]);S.dialog=d;
 $('dlgWho').textContent=d.who;$('dlgText').textContent=d.text;
 $('dlgA').textContent='1 · '+d.opts[0][0];$('dlgB').textContent='2 · '+d.opts[1][0];
 $('dialog').style.display='flex';document.body.classList.add('dialog-open');beep(740,.12,'triangle',.14);}
function chooseDialog(i){if(!S.dialog)return;const[,extra,line,fx]=S.dialog.opts[i];
 const after=S.dialog.after;S.dialog=null;$('dialog').style.display='none';document.body.classList.remove('dialog-open');S.choices++;if(fx)fx();if(after)after(extra,line);else completeErrand(extra,line);}
$('dlgA').onclick=()=>chooseDialog(0);$('dlgB').onclick=()=>chooseDialog(1);
function updateHUD(){$('seams').textContent=S.seams;$('time').textContent=Math.max(0,Math.ceil(S.time));
 $('finds').textContent=S.finds;$('errands').textContent=S.errands;}
function start(){ensureAudio();bgmTimer=0;S.mode='play';S.time=240;S.seams=0;S.finds=0;S.errands=0;S.errandIdx=0;S.vy=0;S.zip=null;S.collectNeed=0;S.lastDistrict=0;S.dialog=null;S.pendingSeam=null;bgmBars=0;chordIdx=0;S.choices=0;S.bonus=0;S.goldenThread=false;$('dialog').style.display='none';document.body.classList.remove('dialog-open');player.userData.parcel.visible=true;
 districts.forEach(d=>{d.center.copy(d.home);d.target.copy(d.home);d.group.position.copy(d.home);});
 seams.forEach(s=>{s.sewn=false;s.bridge.visible=false;s.anim=0;s.anchor.visible=true;});
 finds.forEach(f=>f.taken.clear());
 P.set(districts[0].center.x+16,0,districts[0].center.z);
 heading=Math.atan2(districts[1].center.x-P.x,districts[1].center.z-P.z);
 camYaw=heading;inputYaw=null;joyVec={x:0,y:0};
 $('menu').style.display='none';$('endCard').style.display='none';
 objective(errandText()+' · E at glowing needle sews districts!');
 banner('SEW THE WORLD!');beep(659,.2,'triangle',.2);updateHUD();}
function endGame(win){S.mode='end';$('endTitle').textContent=win?'WORLD SEWN! 🧵':'UNRAVELED…';
 $('endStats').textContent=`${S.seams}/6 seams · ${S.errands}/36 errands · ${S.finds}/90 finds · ${Math.max(0,Math.ceil(S.time))}s left`;
 $('endCard').style.display='flex';beep(win?1046:220,.5,'triangle',.22);
 const score=S.seams*100+S.errands*10+S.finds+S.bonus+S.choices*5;if(score>S.best){S.best=score;localStorage.setItem('seamline_best',score);}
 $('endStats').textContent+=' · score '+score+' · best '+S.best;}
$('playBtn').onclick=start;$('againBtn').onclick=start;
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const clock=new THREE.Clock();let elapsed=0;
let prScale=1,frameEMA=16,prTimer=0;const maxPR=Math.min(devicePixelRatio,1.75);
const m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),one=new THREE.Vector3(1,1,1),zero=new THREE.Vector3(0,0,0);
function tick(){requestAnimationFrame(tick);const rawDt=clock.getDelta();let dt=Math.min(rawDt,.05);
 frameEMA=frameEMA*.95+rawDt*1000*.05;prTimer+=rawDt;
 if(prTimer>2){prTimer=0;const want=frameEMA>26?Math.max(.6,prScale-.2):frameEMA<15?Math.min(1,prScale+.1):prScale;
  if(want!==prScale){prScale=want;renderer.setPixelRatio(maxPR*prScale);renderer.setSize(innerWidth,innerHeight);}}
 if(S.hitstop>0){S.hitstop-=dt;dt*=.12;}
 elapsed+=dt;
 if(S.mode==='play'&&AC){bgmTimer-=dt;if(bgmTimer<=0){bgmStep();bgmTimer=3.4;}}
 parts.forEach((pt,i)=>{if(pt.life>0){pt.life-=dt;pt.v.y-=9*dt;pt.p.addScaledVector(pt.v,dt);}
  const sc=Math.max(0,Math.min(1,pt.life));qq.identity();
  m4.compose(pt.p,qq,new THREE.Vector3(sc,sc,sc));partIM.setMatrixAt(i,m4);});
 partIM.instanceMatrix.needsUpdate=true;
 for(let i=0;i<FF;i++){const f=ffSeed[i];
  ffPos[i*3]=f.x+Math.sin(elapsed*f.sp+f.ph)*2.2;
  ffPos[i*3+1]=f.y+Math.sin(elapsed*f.sp*1.4+f.ph*2)*.8;
  ffPos[i*3+2]=f.z+Math.cos(elapsed*f.sp*.8+f.ph)*2.2;}
 ffGeo.attributes.position.needsUpdate=true;
 // districts slide toward targets (permanent geography change)
 for(const d of districts){d.center.lerp(d.target,1-Math.pow(.4,dt));d.group.position.copy(d.center);}
 // seams visuals
 for(const s of seams){const ap=seamAnchorPos(s);s.anchor.position.copy(ap);s.anchor.visible=!s.sewn;
  s.needle.rotation.y+=dt*2;s.needle.position.y=5.4+Math.sin(elapsed*3)*.35;
  const a=districts[s.a].center.clone().setY(5.4),b=districts[s.b].center.clone().setY(5.4);
  const mid=a.clone().add(b).multiplyScalar(.5);s.beam.position.copy(mid);
  s.beam.scale.y=a.distanceTo(b);s.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());
  s.beam.visible=!s.sewn;
  if(s.sewn){const A=districts[s.a].center,B=districts[s.b].center;
   const len=A.distanceTo(B),yaw=Math.atan2(B.x-A.x,B.z-A.z);
   for(let i=0;i<14;i++){const t=i/13;qq.setFromAxisAngle(new THREE.Vector3(0,1,0),yaw);
    m4.compose(new THREE.Vector3(A.x+(B.x-A.x)*t,Math.sin(t*Math.PI)*1.2,A.z+(B.z-A.z)*t),qq,one);
    s.bridge.setMatrixAt(i,m4);}s.bridge.instanceMatrix.needsUpdate=true;}}
 // zip lines tower to tower
 zipLines.forEach((line,i)=>{const a=districts[i].center.clone().setY(16),b=districts[(i+1)%6].center.clone().setY(16);
  line.geometry.setFromPoints([a,b]);});
 // finds spin/collect
 finds.forEach((f,di)=>{f.pts.forEach((p,fi)=>{const taken=f.taken.has(fi);
   qq.setFromAxisAngle(new THREE.Vector3(0,1,0),elapsed*2.4+fi);
   m4.compose(new THREE.Vector3(p.x,p.y+Math.sin(elapsed*3+fi)*.25,p.z),qq,taken?zero:one);f.im.setMatrixAt(fi,m4);
   if(!taken&&S.mode==='play'&&!S.dialog){const w=districts[di].center.clone().add(p);
    if(Math.hypot(P.x-w.x,P.z-w.z)<1.8&&P.y<3){f.taken.add(fi);S.finds++;beep(1175,.1,'sine',.12);
    burst(w.clone().setY(1.6),0xffe45e,14,4,4);
    if(errandType()==='collect'){S.collectNeed++;objective(errandText());if(S.collectNeed>=3)openDialog();}
    updateHUD();}}});
  f.im.instanceMatrix.needsUpdate=true;});
 // NPC wander
 npcs.forEach((n,ni)=>{const t=elapsed*n.sp+n.ph,c=districts[n.d].center;
  n.pos.set(c.x+Math.cos(t)*n.rad,Math.abs(Math.sin(elapsed*5+n.ph))*.14,c.z+Math.sin(t)*n.rad);
  for(const hp of districts[n.d].houses){const hx=c.x+hp.x,hz=c.z+hp.z,dx=n.pos.x-hx,dz=n.pos.z-hz,dd=Math.hypot(dx,dz);
   if(dd<2.9){const ux=dd>.01?dx/dd:1,uz=dd>.01?dz/dd:0;n.pos.x=hx+ux*2.9;n.pos.z=hz+uz*2.9;}}
  qq.setFromAxisAngle(new THREE.Vector3(0,1,0),-t);
  m4.compose(new THREE.Vector3(n.pos.x,n.pos.y+1,n.pos.z),qq,one);npcBodies.setMatrixAt(ni,m4);
  m4.compose(new THREE.Vector3(n.pos.x,n.pos.y+2.05,n.pos.z),qq,one);npcHeads.setMatrixAt(ni,m4);
  m4.compose(new THREE.Vector3(n.pos.x,n.pos.y+2.75,n.pos.z),qq,one);npcHats.setMatrixAt(ni,m4);});
 npcBodies.instanceMatrix.needsUpdate=npcHeads.instanceMatrix.needsUpdate=npcHats.instanceMatrix.needsUpdate=true;
 // errand beacon
 const ew=errandWorld();beacon.position.set(ew.x,13,ew.z);beacon.rotation.y+=dt;
 beacon.material.color.set({deliver:0x7bf1a8,talk:0x4fc3e8,visit:0xffd166,collect:0xffe45e,zip:0xff8c42,sew:0xff5964}[errandType()]);
 beacon.visible=errandType()!=='collect';
 beaconRing.position.set(ew.x,.35+Math.sin(elapsed*3.2)*.22,ew.z);
 const brs=1+Math.sin(elapsed*3.2)*.16;beaconRing.scale.set(brs,brs,1);
 beaconRing.material.color.copy(beacon.material.color);beaconRing.visible=beacon.visible;
 if(S.mode==='play'&&!paused&&!S.dialog){
  S.time-=dt;if(S.time<=0){S.time=0;endGame(false);}updateHUD();
  const et=errandType();
  {const ang=Math.atan2(ew.x-P.x,ew.z-P.z)-camYaw,dist=Math.round(Math.hypot(ew.x-P.x,ew.z-P.z));
   const el=$('compass'),ar=$('compassArrow');
   if(el)el.textContent=dist+'m';
   // rotate ONLY the arrow (never the distance text); -90deg so ahead = up
   if(ar){ar.textContent=et==='collect'?'✨':'➤';
    ar.style.transform='rotate('+(-90-ang*57.3)+'deg)';}}
  if((et==='deliver'||et==='talk'||et==='visit')&&!S.dialog&&Math.hypot(P.x-ew.x,P.z-ew.z)<3.4&&P.y<3)openDialog();
  if(S.zip){S.zip.t+=dt/2.2;const t=Math.min(1,S.zip.t);
   P.lerpVectors(S.zip.from,S.zip.to,t);P.y=15-Math.sin(t*Math.PI)*2;
   if(t>=1){P.y=0;S.zip=null;S.lastDistrict=S.zipDest??S.lastDistrict;burst(P.clone().setY(2),0xffe45e,24,6,5);objective('Landed! '+errandText());if(errandType()==='zip')openDialog();}}
  else{
   let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyVec.x;
   let mz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joyVec.y;
   const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
   const sprint=(keys.ShiftLeft||keys.ShiftRight)?1.55:1,speed=13*sprint;
   // Screen-space mapping in the LOCKED input frame: forward=(sin,cos),
   // screen-right=(-cos,sin). (Old code flipped the mx sign, so joystick/D
   // right moved the player to screen-LEFT — the playtest confusion.)
   const refYaw=inputYaw??camYaw,sin=Math.sin(refYaw),cos=Math.cos(refYaw);
   const wx=-mx*cos-mz*sin,wz=mx*sin-mz*cos;
   if(ml>.08){const want=Math.atan2(wx,wz);
    heading+=(((want-heading+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*8);
    P.x+=wx*speed*dt;P.z+=wz*speed*dt;
    if(S.grounded){S.stepAcc+=speed*dt;if(S.stepAcc>3.4){S.stepAcc=0;beep(180+Math.random()*60,.06,'sine',.035);
     burst(P.clone().setY(.3),0xffffff,3,1.6,1.2);}}}
   if(P.y<2.6)for(const d of districts){if(Math.hypot(P.x-d.center.x,P.z-d.center.z)>R+4)continue;
    for(const hp of d.houses){const hx=d.center.x+hp.x,hz=d.center.z+hp.z,dx=P.x-hx,dz=P.z-hz,dd=Math.hypot(dx,dz);
     if(dd<2.45){const ux=dd>.01?dx/dd:1,uz=dd>.01?dz/dd:0;P.x=hx+ux*2.45;P.z=hz+uz*2.45;}}
    for(const lm of d.landmarks){const hx=d.center.x+lm.local.x,hz=d.center.z+lm.local.z,dx=P.x-hx,dz=P.z-hz,dd=Math.hypot(dx,dz);
     if(dd<2.7){const ux=dd>.01?dx/dd:1,uz=dd>.01?dz/dd:0;P.x=hx+ux*2.7;P.z=hz+uz*2.7;}}
    for(const tp of d.trees){const hx=d.center.x+tp.x,hz=d.center.z+tp.z,dx=P.x-hx,dz=P.z-hz,dd=Math.hypot(dx,dz);
     if(dd<1.05){const ux=dd>.01?dx/dd:1,uz=dd>.01?dz/dd:0;P.x=hx+ux*1.05;P.z=hz+uz*1.05;}}}
   const gy=groundY(P.x,P.z);
   if(keys.Space&&S.grounded){S.vy=10.5;S.grounded=false;beep(440,.1,'sine',.1);}
   if(!S.grounded||P.y>gy){const glide=keys.Space&&S.vy<0;
    S.vy-= (glide?6:26)*dt;if(glide)S.vy=Math.max(S.vy,-3.2);
    P.y+=S.vy*dt;
    if(gy>-100&&P.y<=gy){P.y=gy;S.vy=0;S.grounded=true;S.squash=1;burst(P.clone().setY(.4),0xffe8c2,10,3,2);beep(140,.09,'sine',.07);}
    if(P.y<-18){const d=districts[S.lastDistrict];P.set(d.center.x,0,d.center.z);S.vy=0;S.grounded=true;
     objective('The clouds caught you — back in '+d.name+'.');beep(330,.2,'sine',.14);}}
   else{S.grounded=true;P.y=gy;}
   // district label + landmark toast
   let cur=S.lastDistrict,cd=1e9;districts.forEach((d,i)=>{const dd=Math.hypot(P.x-d.center.x,P.z-d.center.z);if(dd<cd){cd=dd;cur=i;}});
   if(cd<R&&cur!==S.lastDistrict){S.lastDistrict=cur;$('district').textContent=districts[cur].name;banner(districts[cur].name);}
   const{seam,dist}=nearestSeam();
   if(seam&&dist<7)objective('Press E / SEW — stitch '+districts[seam.a].name+' ↔ '+districts[seam.b].name+' forever!');
  }
  player.rotation.y=heading;
  const moving=(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||Math.hypot(joyVec.x,joyVec.y)>.2)&&S.grounded;
  S.squash=Math.max(0,S.squash-dt*5);
  player.scale.set(1.15+S.squash*.18,1.15-S.squash*.3+(moving?Math.abs(Math.sin(elapsed*11))*.05:Math.sin(elapsed*2.2)*.02),1.15+S.squash*.18);
  player.rotation.z=moving?Math.sin(elapsed*11)*.06:0;
  player.userData.cape.rotation.x=.35+((keys.Space&&!S.grounded)?-.9:Math.sin(elapsed*4)*.08);
 }
 // camera follow / menu orbit
 if(S.mode==='menu'){const t=elapsed*.07;camera.position.set(Math.cos(t)*95,42,Math.sin(t)*95);camera.lookAt(0,2,0);}
 else{camYaw+=(((heading-camYaw+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*1.1); // gentle follow, no whip-around
  const back=new THREE.Vector3(P.x-Math.sin(camYaw)*13.5,P.y+8.2,P.z-Math.cos(camYaw)*13.5);
  for(const d of districts){if(Math.hypot(back.x-d.center.x,back.z-d.center.z)>R+6)continue;
   for(const o of[...d.houses,...d.trees,...d.landmarks.map(l=>l.local)])
    if(Math.hypot(back.x-(d.center.x+o.x),back.z-(d.center.z+o.z))<3.2)back.y=Math.max(back.y,P.y+13);} // camera lifts over obstacles, never inside them
  camera.position.lerp(back,1-Math.pow(.001,dt));
  S.shake=Math.max(0,S.shake-dt*1.6);
  if(S.shake>0)camera.position.y+=(Math.random()-.5)*S.shake;
  const targetFov=(keys.ShiftLeft||keys.ShiftRight||S.zip)?66:58;
  if(Math.abs(camera.fov-targetFov)>.1){camera.fov+=(targetFov-camera.fov)*dt*5;camera.updateProjectionMatrix();}
  camera.lookAt(P.x+Math.sin(camYaw)*6,P.y+2.2,P.z+Math.cos(camYaw)*6);}
 renderer.render(scene,camera);
}
tick();
window.__game={S,P,seams,districts,start,sew,act,groundY,renderer,scene,errandType,errandText,completeErrand,openDialog,chooseDialog,burst,perf:()=>({prScale,frameEMA:Math.round(frameEMA)}),audio:()=>({started:!!AC,state:AC?AC.state:'none',notes:noteCount,muted,bars:bgmBars,chord:chordIdx%8,layers:2+(S.seams>=2?1:0)+(S.seams>=4?1:0)+(S.time<45?1:0),...audioLevel()}),
 controls:()=>({camYaw,heading,inputYaw,joyVec:{...joyVec}}),
 counts:{districts:6,landmarks:24,errands:36,finds:90,traversal:3}};
