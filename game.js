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
 {const bodies=new THREE.InstancedMesh(new THREE.BoxGeometry(3.6,3.1,3.2),M(0xfff2dd),9);
  const roofs=new THREE.InstancedMesh(new THREE.ConeGeometry(2.9,1.9,4),M(DISTRICTS[i].roof),9);
  const doors=new THREE.InstancedMesh(new THREE.BoxGeometry(1,2.15,.12),M(DISTRICTS[i].accent),9);
  const mm=new THREE.Matrix4(),e=new THREE.Euler(),qq2=new THREE.Quaternion(),ss=new THREE.Vector3(1,1,1);
  const housePts=[];
  // detail: 1 instanced box mesh/district — windows, chimneys, awnings, plinths, lamp poles (instance colour)
  const detail=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffffff}),9*12+6);
  let di=0;const dcol=new THREE.Color();
  const put=(x,y,z,ry,sx,sy,sz,hex,rx=0)=>{qq2.setFromEuler(e.set(rx,ry,0));
   mm.compose(new THREE.Vector3(x,y,z),qq2,new THREE.Vector3(sx,sy,sz));detail.setMatrixAt(di,mm);
   detail.setColorAt(di,dcol.set(hex));di++;};
  const tints=[0xfff6e6,0xffe0c2,0xf3e6ff,0xdff2ff];const roofTints=[DISTRICTS[i].roof,DISTRICTS[i].accent,0xfff2dd];
  for(let h=0;h<9;h++){const ha=h/9*Math.PI*2+i,hr=10+(h%3)*6;
   const hx=Math.cos(ha)*hr,hz=Math.sin(ha)*hr;housePts.push(new THREE.Vector3(hx,0,hz));
   const hs=1+((h*7+i*3)%5)*.08; // house scale 1.00-1.32, door 2.15-2.84 tall > player
   qq2.setFromEuler(e.set(0,-ha,0));
   mm.compose(new THREE.Vector3(hx,1.55*hs,hz),qq2,new THREE.Vector3(hs,hs,hs));bodies.setMatrixAt(h,mm);
   bodies.setColorAt(h,dcol.set(tints[(h+i)%4]));
   qq2.setFromEuler(e.set(0,-ha+Math.PI/4,0));
   mm.compose(new THREE.Vector3(hx,4.05*hs,hz),qq2,new THREE.Vector3(hs,hs*(0.85+((h+i)%3)*.22),hs));roofs.setMatrixAt(h,mm);roofs.setColorAt(h,dcol.set(roofTints[(h*2+i)%3]));
   qq2.setFromEuler(e.set(0,-ha,0));
   const fwd=new THREE.Vector3(Math.sin(-ha),0,Math.cos(-ha));
   const hp=housePts[h];hp.ha=ha;hp.hs=hs;hp.fwd=fwd.clone();hp.id=i*9+h;hp.d=i;
   const side=new THREE.Vector3(fwd.z,0,-fwd.x);
   // door leaf sits proud of the wall face (no coplanar clipping), framed by
   // posts + lintel + step so the entrance reads from gameplay distance
   mm.compose(new THREE.Vector3(hx+fwd.x*1.69*hs,1.07*hs,hz+fwd.z*1.69*hs),qq2,new THREE.Vector3(hs,hs,hs));doors.setMatrixAt(h,mm);
   for(const so of[-.59,.59])put(hx+(fwd.x*1.72+side.x*so)*hs,1.16*hs,hz+(fwd.z*1.72+side.z*so)*hs,-ha,.17*hs,2.34*hs,.2,0x6b4423);
   put(hx+fwd.x*1.72*hs,2.36*hs,hz+fwd.z*1.72*hs,-ha,1.36*hs,.2*hs,.2,0x6b4423);
   put(hx+fwd.x*2.02*hs,.09,hz+fwd.z*2.02*hs,-ha,1.55*hs,.18,.72,0x9a8a7a);
   // glowing windows flanking the door, chimney, striped awning, stone plinth
   // (offsets use the SAME local depth on x and z — mismatched 1.63/1.53 sank
   // windows into the wall at diagonal house angles)
   for(const so of[-1.05,1.05])put(hx+(fwd.x*1.64+side.x*so)*hs,2.05*hs,hz+(fwd.z*1.64+side.z*so)*hs,-ha,.62*hs,.78*hs,.1,0xffd97a);
   for(const so of[-1.05,1.05])put(hx+(-fwd.x*1.64+side.x*so)*hs,2.05*hs,hz+(-fwd.z*1.64+side.z*so)*hs,-ha,.62*hs,.78*hs,.1,0xffc65c);
   put(hx+side.x*1.84*hs,2.05*hs,hz+side.z*1.84*hs,-ha+Math.PI/2,.62*hs,.78*hs,.1,0xfff0b3);
   put(hx+side.x*.95*hs,4.4*hs,hz+side.z*.95*hs,-ha,.5,.95,.5,0x8a6a55);
   put(hx+fwd.x*1.98*hs,2.58*hs,hz+fwd.z*1.98*hs,-ha,1.5*hs,.1,.7, h%2?DISTRICTS[i].accent:0xfff2dd,-.5);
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
 const treePts=[];
 const lmPts=[0,1,2,3].map(l=>{const la=l/4*Math.PI*2+.5;return{x:Math.cos(la)*19,z:Math.sin(la)*19};});
 const seamDirs=[1,-1].map(k=>{const na=(i+k)/6*Math.PI*2;
  const nx=Math.cos(na)*66-home.x,nz=Math.sin(na)*66-home.z,nl=Math.hypot(nx,nz);
  return{x:nx/nl*(R-3),z:nz/nl*(R-3)};});
 let seed=12345+i*999;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 for(let t=0;t<16;t++){let best=null,bestScore=-1;
  for(let att=0;att<70;att++){const ta=rnd()*Math.PI*2,tr=8.5+rnd()*16;
   const x=Math.cos(ta)*tr,z=Math.sin(ta)*tr;
   let md=Math.hypot(x,z)-8.5; // keep plaza clear
   for(const hp of g.userData.housePts)md=Math.min(md,Math.hypot(x-hp.x,z-hp.z)-4.6);
   for(const lp of lmPts)md=Math.min(md,Math.hypot(x-lp.x,z-lp.z)-5);
   for(const sp of seamDirs)md=Math.min(md,Math.hypot(x-sp.x,z-sp.z)-4.2);
   for(const tp of treePts)md=Math.min(md,Math.hypot(x-tp.x,z-tp.z)-3.4);
   if(md>bestScore){bestScore=md;best={x,z};}if(md>0)break;}
  const{x,z}=best,sc=.8+((t*13)%10)/14;const tp=new THREE.Vector3(x,0,z);tp.sc=sc;treePts.push(tp);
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
function clearLocal(d,x,z,pad){ // spawn helper: reachable, not inside obstacles
 for(const hp of d.houses)if(Math.hypot(x-hp.x,z-hp.z)<2.05*hp.hs+pad)return false;
 for(const lm of d.landmarks)if(Math.hypot(x-lm.local.x,z-lm.local.z)<2.7+pad)return false;
 for(const tp of d.trees)if(Math.hypot(x-tp.x,z-tp.z)<1.05+pad)return false;
 return Math.hypot(x,z)<R-2;}
function spawnLocal(d,seedBase,pad=1.2){let seed=seedBase;
 const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 for(let att=0;att<80;att++){const a=rnd()*Math.PI*2,r=4+rnd()*19;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(clearLocal(d,x,z,pad))return new THREE.Vector3(x,0,z);}
 return new THREE.Vector3(0,0,5);}
// finds: 90 shards instanced per district
const finds=[];
for(let i=0;i<6;i++){const im=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.55),
 new THREE.MeshStandardMaterial({color:0xffe45e,emissive:0xffbb00,emissiveIntensity:1.1}),15);
 const pts=[];for(let f=0;f<15;f++){const p=spawnLocal(districts[i],777+i*131+f*17,1.1);p.y=1.1;pts.push(p);}
 districts[i].group.add(im);finds.push({im,pts,taken:new Set()});}
// errand beacon
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.35,26,12,1,true),
 new THREE.MeshBasicMaterial({color:0x7bf1a8,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,depthTest:false}));beacon.renderOrder=20;
beacon.position.y=13;scene.add(beacon);
const beaconRing=new THREE.Mesh(new THREE.TorusGeometry(2,.14,6,26),
 new THREE.MeshBasicMaterial({color:0xffe45e,transparent:true,opacity:.95,depthTest:false}));beaconRing.renderOrder=21;
beaconRing.rotation.x=Math.PI/2;scene.add(beaconRing);
const errandPts=[];for(let e=0;e<36;e++){const d=e%6;
 errandPts.push({d,local:spawnLocal(districts[d],4242+e*97,1.6)});}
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
// ---- house interior: one furnished room every house door leads into ----
// Dollhouse style (front wall low/open) so the camera can see in. All furniture
// is instanced (4 draws total) and the group is hidden while outdoors.
const HOME_Y=-140,interior=new THREE.Group();interior.position.y=HOME_Y;interior.visible=false;scene.add(interior);
const IB=[],IC=[],IS=[],IK=[],accentIdx=[],blockers=[],spots=[];
const ibox=(x,y,z,sx,sy,sz,c,ry=0,acc=false)=>{if(acc)accentIdx.push(IB.length);IB.push([x,y,z,sx,sy,sz,c,ry]);};
const icyl=(x,y,z,r,h,c,rx=0,rz=0)=>IC.push([x,y,z,r,h,c,rx,rz]);
const isph=(x,y,z,r,c,sy=1)=>IS.push([x,y,z,r,c,sy]);
const ikon=(x,y,z,r,h,c,rx=0)=>IK.push([x,y,z,r,h,c,rx]);
const block=(x,z,hx,hz)=>blockers.push([x,z,hx,hz]);
{const W=0xf3e2c8,WOOD=0x8a5a38,DARK=0x6b4423,CREAM=0xfff2dd;
 // floor + plank stripes, walls (front low), beams, windows, art, clock
 ibox(0,-.62,2,90,.5,90,0x3d2456); // plot: fills the portrait void around the cottage
 ibox(0,-.34,9.5,3,.14,8,0xc98a5a); // path from the door
 ibox(0,-.16,0,14.4,.32,11.4,0x9a6a44);
 for(let x=-6;x<=6;x+=2)ibox(x,.012,0,.09,.025,11.2,0x7a5233);
 ibox(0,2.1,-5.6,14.4,4.2,.3,W);ibox(-7.05,2.1,0,.3,4.2,11.4,W);ibox(7.05,2.1,0,.3,4.2,11.4,W);
 ibox(-4.25,.55,5.6,5.5,1.1,.3,W);ibox(4.25,.55,5.6,5.5,1.1,.3,W); // low front wall
 ibox(0,.55,-5.42,14,1.1,.08,0xc98a5a);ibox(-6.88,.55,0,.08,1.1,11,0xc98a5a);ibox(6.88,.55,0,.08,1.1,11,0xc98a5a);
 ibox(0,4.32,-4.4,14,.3,.38,DARK); // one back beam only — mid beams block the dollhouse camera
 // door frame at the edges of the 3m opening (posts inside the opening used to
 // block the spawn + camera); leaf opened flat against the front wall so the
 // entry path and the dollhouse camera stay clear of clipping geometry
 ibox(-1.44,1.5,5.55,.18,3,.3,DARK);ibox(1.44,1.5,5.55,.18,3,.3,DARK);ibox(0,3.06,5.55,3.06,.24,.3,DARK);
 ibox(2.05,1.35,5.36,.95,2.7,.1,0xff8c42,0,true);isph(1.68,1.35,5.26,.07,0xffd166); // open door, flat to wall
 for(const wx of[-4.6,4.6]){ibox(wx,2.55,-5.43,1.8,1.8,.07,0xffd97a);
  ibox(wx,2.55,-5.38,.09,1.8,.06,DARK);ibox(wx,2.55,-5.38,1.8,.09,.06,DARK);
  ibox(wx-1.05,2.5,-5.36,.34,2.1,.1,0xff8c42,0,true);ibox(wx+1.05,2.5,-5.36,.34,2.1,.1,0xff8c42,0,true);
  ibox(wx,1.58,-5.3,2.1,.12,.28,CREAM);icyl(wx-.5,1.78,-5.3,.16,.24,0xc95a3a);isph(wx-.5,2.05,-5.3,.24,0x2e9e57);}
 for(const sx of[-6.88,6.88]){ibox(sx,2.55,-1.5,.07,1.6,1.6,0xffe4a8);
  ibox(sx*.995,2.55,-1.5,.06,1.6,.09,DARK);ibox(sx*.995,2.55,-1.5,.06,.09,1.6,DARK);}
 ibox(2.35,3.1,-5.42,1.0,1.15,.08,DARK);ibox(2.35,3.1,-5.37,.82,.97,.06,0x4fc3e8);isph(2.35,3.3,-5.32,.18,0xffd166);
  icyl(-1.35,3.35,-5.4,.42,.09,CREAM,Math.PI/2);ibox(-1.35,3.45,-5.34,.05,.3,.04,0x221133);ibox(-1.22,3.35,-5.34,.26,.05,.04,0x221133);
 // fireplace (centre back) + mantel decor
 ibox(0,1.15,-5.18,2.7,2.3,.72,0x8a5a48);ibox(0,.82,-4.8,1.55,1.5,.14,0x24141c);
 ibox(0,2.42,-5.08,3.05,.22,.98,DARK);ibox(0,.07,-4.42,3.1,.14,1.05,0x9a8a7a);block(0,-5.05,1.55,.62);
 for(const lx of[-.35,0,.35])icyl(lx,.32,-4.72,.13,.95,DARK,0,Math.PI/2);
 icyl(-1.15,2.72,-5.05,.14,.38,0x4fc3e8);isph(-1.15,3.05,-5.05,.2,0xff6b81);
 for(const cx of[.95,1.25]){icyl(cx,2.68,-5.05,.06,.3,CREAM);isph(cx,2.9,-5.05,.07,0xffd166);}
 ibox(0,3.35,-5.42,1.5,1.05,.08,DARK);ibox(0,3.35,-5.37,1.3,.86,.06,0x7b2d8b);isph(0,3.4,-5.32,.22,0xffd166);
 spots.push({x:0,z:-3.85,label:'🔥 Warm by the fire',kind:'fire'});
 // living room: rug, sofa, coffee table, armchairs, lamp, chandelier
 ibox(0,.035,-.9,4.8,.05,3.9,0xff8c42,0,true);ibox(0,.06,-.9,4,.05,3.1,CREAM);ibox(0,.085,-.9,1.5,.04,1.5,0x7b2d8b,Math.PI/4);
 ibox(0,.52,1.05,3.5,.72,1.2,0x7b2d8b);ibox(0,1.28,1.58,3.5,1.15,.36,0x6a2578);
 ibox(-1.68,.92,1.1,.42,1.15,1.25,0x6a2578);ibox(1.68,.92,1.1,.42,1.15,1.25,0x6a2578);
 for(let i=0;i<3;i++)ibox(-1.05+i*1.05,.95,.95,.95,.3,.95,[0xff5964,0xffd166,0x4fc3e8][i]);
 ibox(-1.35,1.25,1.3,.5,.55,.22,0xff8c42,.3,true);ibox(1.35,1.25,1.3,.5,.55,.22,CREAM,-.3);
 block(0,1.15,1.95,.8);
 ibox(0,.46,-.8,1.95,.14,1,WOOD);
 for(const dx of[-.85,.85])for(const dz of[-1.18,-.42])ibox(dx,.2,dz,.13,.4,.13,DARK);
 ibox(-.45,.6,-.8,.62,.09,.45,0x2a6fb5,.25);ibox(-.45,.66,-.8,.52,.04,.36,CREAM,.25);
 icyl(.55,.62,-.72,.13,.2,0xff5964);isph(.55,.74,-.72,.1,0x6b4423,.5);block(0,-.8,1.05,.58); // coffee table
 for(const s of[-1,1]){const ax=s*2.75,ry=-s*.55;
  ibox(ax,.5,-.55,1.15,.68,1.05,0x2a8a7a,ry);ibox(ax-s*.18,1.18,-.12,1.15,1.05,.32,0x237a6a,ry);
  ibox(ax+s*.5,.85,-.6,.3,.95,1.05,0x237a6a,ry);ibox(ax,.88,-.62,.8,.26,.8,0xffd166,ry);block(ax,-.55,.85,.75);}
 icyl(-3.15,.85,1.75,.07,1.7,DARK);icyl(-3.15,.05,1.75,.3,.1,DARK);ikon(-3.15,1.95,1.75,.46,.6,0xffe4a8);
 icyl(3.15,.42,1.8,.42,.08,WOOD);icyl(3.15,.2,1.8,.07,.42,DARK);ibox(3.15,.56,1.8,.5,.08,.38,0xff6b81,-.2);
 block(-3.15,1.75,.34,.34);block(3.15,1.8,.48,.48); // floor lamp + side table
 icyl(0,4.02,-.9,.045,.55,DARK); // chandelier raised: hung in the camera's face before
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;isph(Math.cos(a)*.62,3.78,-.9+Math.sin(a)*.62,.13,0xffe4a8);}
 isph(0,3.88,-.9,.2,0xffd166);
 // bedroom (NW): bed, nightstand+lamp, wardrobe, dresser, slippers
 ibox(-5.25,.34,-3.05,2.15,.52,3.7,WOOD);ibox(-5.25,1.15,-4.88,2.15,1.7,.22,DARK);
 ibox(-5.25,.72,-3.05,1.95,.34,3.45,CREAM);ibox(-5.25,.86,-2.45,2,.2,2.25,0xff8c42,0,true);
 ibox(-5.25,.88,-4.25,1.35,.26,.75,0xffffff);ibox(-5.25,.93,-1.55,2.02,.14,.55,0x7b2d8b);
 block(-5.25,-3.05,1.2,1.95);
 ibox(-3.65,.45,-4.65,.85,.9,.7,WOOD);ibox(-3.65,.62,-4.28,.6,.1,.05,DARK);isph(-3.65,.62,-4.22,.06,0xffd166);
 icyl(-3.8,1.12,-4.7,.05,.45,DARK);ikon(-3.8,1.48,-4.7,.3,.42,0xffe4a8);ibox(-3.4,.96,-4.5,.42,.08,.32,0xff5964,.3);block(-3.65,-4.65,.5,.45); // nightstand
 ibox(-6.45,1.55,-.35,1.05,3.1,2.3,WOOD);ibox(-5.9,1.55,-.92,.06,2.7,.04,DARK);ibox(-5.9,1.55,.22,.06,2.7,.04,DARK);
 isph(-5.88,1.5,-.62,.07,0xffd166);isph(-5.88,1.5,-.08,.07,0xffd166);block(-6.45,-.35,.62,1.25);
 ibox(-4.35,.04,-.75,2.4,.05,1.5,0x4fc3e8);ibox(-4.55,.1,-1.05,.34,.14,.62,0xff5964,.2);ibox(-4.1,.1,-1.05,.34,.14,.62,0xff5964,-.15);
 spots.push({x:-3.85,z:-3.05,label:'🛏 Rest in the bed',kind:'bed'});
 // sewing studio (SW): desk+machine, fabric bolts, mannequin, chair, yarn
 ibox(-5.1,.82,3.55,2.5,.14,1.15,WOOD);
 for(const dx of[-6.15,-4.05])for(const dz of[3.1,4])ibox(dx,.4,dz,.14,.8,.14,DARK);
 block(-5.1,3.55,1.35,.68);
 ibox(-5.35,.98,3.55,.95,.16,.5,0xe8f4ff);ibox(-5.72,1.28,3.55,.24,.62,.42,0xd8e8f8);
 ibox(-5.3,1.52,3.55,.95,.26,.42,0xe8f4ff);icyl(-4.92,1.18,3.55,.025,.42,0x9ab8d8);
 icyl(-5.72,1.72,3.55,.09,.24,0xff5964);ibox(-4.95,.93,3.95,1.05,.05,.62,0xffd166,.18);
 isph(-4.45,.98,3.25,.17,0xff5964);icyl(-6,1,3.9,.15,.3,0x4fc3e8);
 for(let i=0;i<4;i++)isph(-6.05+i*.24,1.2,3.9,.09,[0xffd166,0xff6b81,0x7bf1a8,0x4fc3e8][i]);
 ibox(-5.1,.5,2.45,.85,.12,.8,WOOD);ibox(-5.1,1.05,2.12,.85,1,.13,WOOD);
 for(const dx of[-5.42,-4.78])ibox(dx,.25,2.45,.11,.5,.11,DARK);block(-5.1,2.45,.5,.48); // sewing chair
 ibox(-6.72,1.5,1.55,.4,.1,2.2,WOOD);ibox(-6.72,2.25,1.55,.4,.1,2.2,WOOD);
 const boltCols=[0xff5964,0xffd166,0x4fc3e8,0x7bf1a8,0xff6b81,0xa98aef];
 boltCols.forEach((c,i)=>{icyl(-6.68,1.72,.75+i*.34,.15,.5,c,0,0);
  icyl(-6.68,2.47,2.35-i*.34,.15,.5,boltCols[(i+3)%6],0,0);});block(-6.72,1.55,.34,1.18); // fabric shelves
 icyl(-3.55,.75,4.35,.06,1.5,DARK);icyl(-3.55,.05,4.35,.34,.1,DARK);
 isph(-3.55,1.98,4.35,.33,0xffd9b3,1.3);ikon(-3.55,1.18,4.35,.5,1.05,0xff8c42,Math.PI);
 block(-3.55,4.35,.5,.5);
 isph(-4.2,.22,4.75,.24,0xff6b81);isph(-3.85,.2,4.9,.2,0x4fc3e8);ibox(-4,.06,4.45,.7,.04,.07,0xff6b81,.6);
 spots.push({x:-5.1,z:2.35,label:'🧵 Sew at the machine',kind:'sew'});
 // kitchen (NE): fridge, counters, stove, sink, shelves, fruit
 ibox(3.35,1.25,-4.95,1.15,2.5,1.05,0xd8e8f8);ibox(3.35,1.72,-4.4,1,.05,.05,DARK);isph(3.78,1.45,-4.38,.06,DARK);
 block(3.35,-4.95,.68,.62);
 ibox(5.5,.55,-5,2.85,1.1,.95,0x4a7a8a);ibox(5.5,1.14,-5,3,.1,1.05,CREAM);
 ibox(6.55,.55,-3.15,.95,1.1,2.75,0x4a7a8a);ibox(6.55,1.14,-3.15,1.05,.1,2.85,CREAM);
 for(let i=0;i<3;i++){ibox(4.55+i*.95,.55,-4.5,.78,.85,.05,0x3d6a7a);isph(4.55+i*.95,.82,-4.45,.05,0xffd166);}
 block(5.5,-5,1.55,.6);block(6.55,-3.15,.6,1.5);
 ibox(6.55,1.2,-3.9,.8,.06,1.05,0x221133);
 for(const dx of[6.32,6.78])for(const dz of[-4.18,-3.62])icyl(dx,1.26,dz,.16,.05,0x554466);
 ibox(6.03,.62,-3.9,.05,.75,.85,0x334155);ibox(6,1.02,-3.9,.06,.08,.7,0x9ab8d8);
 icyl(6.55,1.42,-4.18,.24,.34,0xc95a3a);icyl(6.55,1.63,-4.18,.26,.07,DARK);
 isph(6.32,1.42,-3.62,.19,0x9ab8d8,.85);icyl(6.12,1.5,-3.62,.05,.3,DARK,0,.9);
 ibox(5.15,1.16,-5,1.15,.07,.68,0x334155);icyl(5.15,1.42,-5.32,.05,.5,0x9ab8d8);icyl(5.15,1.66,-5.14,.045,.42,0x9ab8d8,Math.PI/2);
 ibox(5.5,2.35,-5.38,2.7,.1,.5,WOOD);
 for(let i=0;i<5;i++)icyl(4.45+i*.52,2.58,-5.38,.15,.36,boltCols[i]);
 icyl(4.55,1.3,-4.95,.34,.16,0xc98a5a);
 for(let i=0;i<5;i++)isph(4.38+(i%3)*.2,1.46,-5.05+Math.floor(i/3)*.22,.12,[0xff5964,0xff8c42,0xffd166,0x7bf1a8,0xff5964][i]);
 ibox(6.55,1.24,-2.35,.6,.06,.85,0xc98a5a);isph(6.55,1.36,-2.35,.16,0xffd166,.7);
 spots.push({x:5.3,z:-3.95,label:'🍎 Grab a snack',kind:'snack'});
 // dining (SE): table, chairs, plates, pendant, rug
 ibox(5,.035,2.35,3.6,.05,3,0x2a8a7a);ibox(5,.06,2.35,3,.05,2.4,CREAM);
 ibox(5,.82,2.35,2.7,.14,1.65,WOOD);
 for(const dx of[3.85,6.15])for(const dz of[1.7,3])ibox(dx,.4,dz,.15,.8,.15,DARK);
 block(5,2.35,1.45,.95);
 for(const cx of[4.25,5.75])for(const s of[-1,1]){const cz=2.35+s*1.28;
  ibox(cx,.5,cz,.78,.11,.72,WOOD);ibox(cx,1.02,cz+s*.34,.78,1.05,.12,WOOD);
  ibox(cx,.58,cz,.62,.09,.55,0xff8c42,0,true);block(cx,cz,.46,.44);} // dining chairs
 for(const px of[4.25,5.75])for(const pz of[1.95,2.75]){icyl(px,.93,pz,.27,.05,0xffffff);icyl(px+.42,.97,pz,.09,.14,0x4fc3e8);}
 icyl(5,1.08,2.35,.15,.36,0x7b2d8b);
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;isph(5+Math.cos(a)*.24,1.42,2.35+Math.sin(a)*.24,.14,boltCols[i]);}
 icyl(5,3.7,2.35,.04,1.1,DARK);ikon(5,3.05,2.35,.55,.62,0xffd166,Math.PI);
 spots.push({x:5,z:1.05,label:'🍽 Sit at the table',kind:'dine'});
 // bookshelf (back wall) + globe + plant
 ibox(-3.25,1.5,-5.32,.14,3,.5,DARK);ibox(-1.85,1.5,-5.32,.14,3,.5,DARK);
 for(let s=0;s<4;s++)ibox(-2.55,.28+s*.78,-5.32,1.5,.1,.52,WOOD);
 ibox(-2.55,3.05,-5.32,1.55,.12,.55,DARK);block(-2.55,-5.3,.85,.4);
 for(let s=0;s<3;s++)for(let i=0;i<7;i++){const bh=.48+((i*7+s*3)%4)*.07;
  ibox(-3.02+i*.155,.33+s*.78+bh/2,-5.32,.12,bh,.36,boltCols[(i+s*2)%6],i===6?.16:0);}
 isph(-2.55,3.42,-5.32,.3,0x4fc3e8);icyl(-2.55,3.14,-5.32,.06,.18,DARK);
 spots.push({x:-2.55,z:-4.35,label:'📚 Read the shelf',kind:'books'});
 // entry: coat rack, shoe bench, cat bed + cat, plants, toy blocks
 icyl(2.25,.95,4.75,.07,1.9,DARK);icyl(2.25,.05,4.75,.32,.1,DARK);
 for(let i=0;i<4;i++){const a=i/4*Math.PI*2;ibox(2.25+Math.cos(a)*.3,1.78,4.75+Math.sin(a)*.3,.55,.07,.07,WOOD,-a);}
 ikon(2.62,1.62,4.75,.3,.45,0xffd166);ibox(1.95,1.25,4.55,.34,.95,.12,0xff8c42,.2,true);
 ibox(-2.45,.42,4.95,1.7,.14,.62,WOOD);
 for(const dx of[-3.15,-1.75])ibox(dx,.2,4.95,.13,.4,.5,DARK);
 for(let i=0;i<3;i++){ibox(-2.95+i*.52,.12,4.55,.3,.16,.55,boltCols[i],.15);ibox(-2.68+i*.52,.12,4.55,.3,.16,.55,boltCols[i],-.1);}
 block(2.25,4.75,.4,.4);block(-2.45,4.95,.92,.42); // coat rack + shoe bench
 // cat bed clear of the entry path/spawn (was 1.6m from spawn: instant USE prompt)
 icyl(-2.55,.14,3.75,.55,.26,0xff6b81);isph(-2.55,.34,3.75,.38,0xffa040,.62);isph(-2.22,.44,3.57,.24,0xffa040);
 ikon(-2.32,.68,3.51,.1,.2,0xffa040);ikon(-2.12,.68,3.63,.1,.2,0xffa040);
 block(-2.55,3.75,.62,.62);
 spots.push({x:-2.55,z:2.85,label:'🐱 Pet the cat',kind:'cat'});
 for(const[px,pz]of[[-6.35,4.85],[6.4,4.85],[-6.4,-4.85]]){
  icyl(px,.32,pz,.38,.62,0xc95a3a);icyl(px,.85,pz,.06,.5,DARK);
  isph(px,1.35,pz,.52,0x2e9e57);isph(px-.38,1.12,pz+.15,.36,0x57c96e);isph(px+.38,1.18,pz-.12,.4,0x3fae5f);
  block(px,pz,.55,.55);}
 for(let i=0;i<4;i++)ibox(-3.35+i*.42,.2,2.85,.38,.38,.38,boltCols[i],i*.35); // toy blocks off the entry path
 // build instanced meshes (4 draws)
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
 const boxes=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M(0xffffff,.92),IB.length);
 IB.forEach((b,i)=>{q.setFromEuler(e.set(0,b[7],0));
  m.compose(new THREE.Vector3(b[0],b[1],b[2]),q,new THREE.Vector3(b[3],b[4],b[5]));
  boxes.setMatrixAt(i,m);boxes.setColorAt(i,col.set(b[6]));});
 interior.add(boxes);interior.userData.boxes=boxes;
 const cyls=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,9),M(0xffffff,.9),IC.length);
 IC.forEach((c,i)=>{q.setFromEuler(e.set(c[6],0,c[7]));
  m.compose(new THREE.Vector3(c[0],c[1],c[2]),q,new THREE.Vector3(c[3],c[4],c[3]));
  cyls.setMatrixAt(i,m);cyls.setColorAt(i,col.set(c[5]));});
 interior.add(cyls);
 const sphs=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,7),M(0xffffff,.88),IS.length);
 IS.forEach((s,i)=>{q.identity();
  m.compose(new THREE.Vector3(s[0],s[1],s[2]),q,new THREE.Vector3(s[3],s[3]*s[5],s[3]));
  sphs.setMatrixAt(i,m);sphs.setColorAt(i,col.set(s[4]));});
 interior.add(sphs);
 const kons=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,9),M(0xffffff,.9),IK.length);
 IK.forEach((k,i)=>{q.setFromEuler(e.set(k[6],0,0));
  m.compose(new THREE.Vector3(k[0],k[1],k[2]),q,new THREE.Vector3(k[3],k[4],k[3]));
  kons.setMatrixAt(i,m);kons.setColorAt(i,col.set(k[5]));});
 interior.add(kons);
 const lamp=new THREE.PointLight(0xffc98a,55,22,1.6);lamp.position.set(0,3.6,.4);interior.add(lamp);
 const fire=new THREE.PointLight(0xff8c42,26,11,1.7);fire.position.set(0,1.1,-4.1);interior.add(fire);
 interior.userData.fire=fire;
}
// animated fireplace flames (1 instanced draw, only visible indoors)
const flames=new THREE.InstancedMesh(new THREE.ConeGeometry(.4,1.25,7),
 new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.92}),3);
flames.position.set(0,HOME_Y,-4.72);flames.visible=false;scene.add(flames);
// player: little tailor with needle spear + cape
const player=new THREE.Group();scene.add(player);
{const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,.8,3,8),M(0xff5964));body.position.y=1.05;player.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.48,11,9),M(0xffd9b3));head.position.y=2.15;player.add(head);
 const hat=new THREE.Mesh(new THREE.ConeGeometry(.62,1.1,8),M(0xffd166));hat.position.y=2.85;player.add(hat);
 for(const dx of[-.18,.18]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),M(0x221133));eye.position.set(dx,2.22,.43);player.add(eye);}
 const cape=new THREE.Mesh(new THREE.ConeGeometry(.95,1.9,8,1,true),new THREE.MeshStandardMaterial({color:0x7b2d8b,side:THREE.DoubleSide,flatShading:true}));
 cape.position.set(0,1.25,-.35);cape.rotation.x=.35;player.add(cape);player.userData.cape=cape;
 const scarf=new THREE.Mesh(new THREE.TorusGeometry(.42,.17,7,14),M(0xffd166));scarf.position.y=1.82;scarf.rotation.x=Math.PI/2;player.add(scarf);
 const needle=new THREE.Mesh(new THREE.CylinderGeometry(.05,.02,3.4,6),M(0xe8f4ff,.3));needle.position.set(.85,1.7,.2);needle.rotation.z=.5;player.add(needle);player.userData.needle=needle;
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.75,12),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.03;player.add(shadow);player.userData.shadow=shadow;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.08,6,22),
  new THREE.MeshBasicMaterial({color:0xffd166,transparent:true,opacity:.9,depthTest:false}));
 ring.rotation.x=Math.PI/2;ring.position.y=.07;ring.renderOrder=15;player.add(ring);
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
// audio: stronger phone-speaker mix — louder melody/bass/SFX, compressor as
// limiter so peaks stay clean. 3+ layers, procedural, no files (CC0 by construction).
let AC=null,master=null,analyser=null,muted=false,bgmTimer=0,noteCount=0,chordIdx=0,bgmBars=0;
const MASTER_GAIN=1.45;
const CHORDS=[[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66],[164.81,196,246.94],[146.83,174.61,220],[196,261.63,329.63],[174.61,220,293.66],[164.81,220,261.63]];
const MELODY=[[0,2,4,2],[5,4,2,1],[2,4,5,4],[3,2,1,0],[1,3,5,3],[4,5,4,2],[2,1,3,5],[5,3,2,0]];
const SCALE=[440,523.25,587.33,659.25,783.99,880];
function ensureAudio(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return;}
 try{AC=new(window.AudioContext||webkitAudioContext)();
  master=AC.createGain();master.gain.value=muted?0:MASTER_GAIN;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-15;comp.knee.value=18;
  comp.ratio.value=8;comp.attack.value=.004;comp.release.value=.22;
  analyser=AC.createAnalyser();analyser.fftSize=2048;
  master.connect(comp);comp.connect(analyser);analyser.connect(AC.destination);
  if(AC.state==='suspended')AC.resume().catch(()=>{});
  // ambient wind: filtered noise, slow LFO
  const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*.5;
  const src=AC.createBufferSource();src.buffer=buf;src.loop=true;
  const filt=AC.createBiquadFilter();filt.type='lowpass';filt.frequency.value=420;
  const wg=AC.createGain();wg.gain.value=.085;
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.09;lg.gain.value=.04;
  lfo.connect(lg).connect(wg.gain);src.connect(filt).connect(wg).connect(master);src.start();lfo.start();
 }catch(e){}}
function tone(f,dur=.4,type='triangle',vol=.12,when=0){if(!AC)return;const t=AC.currentTime+when;
 const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);
 g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05);noteCount++;}
function beep(f,d=.12,type='sine',v=.16){ensureAudio();tone(f*(0.97+Math.random()*.06),d,type,Math.min(.34,v*1.55));}
function bgmStep(){if(!AC||muted)return;const bar=chordIdx%8,ch=CHORDS[bar],lift=1+S.seams*.03;
 ch.forEach(f=>tone(f*lift,3.6,'sine',.078)); // warm pad, brightens per seam
 MELODY[bar].forEach((n,i)=>{tone(SCALE[n]*lift,.95,'triangle',.165,i*.72);
  tone(SCALE[n]*2*lift,.55,'sine',.045,i*.72+.03);}); // melody + bright harmonic for phone speakers
 tone(ch[0]/2,3.4,'sine',.14);tone(ch[0],1.7,'triangle',.055,.85);tone(ch[0]/2,1.7,'sine',.1,1.7);
 if(S.seams>=2)ch.forEach((f,i)=>tone(f*2,1.4,'sine',.036,.4+i*.8)); // harmony layer unlocks
 if(S.seams>=4)for(let i=0;i<6;i++)tone(SCALE[(bar+i)%6]*2,.5,'triangle',.058,i*.48); // arp layer
 if(S.time<45)tone(110,3.2,'sine',.1); // urgency heartbeat layer
 chordIdx++;bgmBars++;}
$('muteBtn').onclick=()=>{ensureAudio();muted=!muted;$('muteBtn').textContent=muted?'SOUND OFF':'SOUND ON';
 if(master)master.gain.value=muted?0:MASTER_GAIN;if(!muted)beep(880,.15,'triangle',.18);};
// phones suspend WebAudio on tab switch / lock — resume on return or any tap
addEventListener('pointerdown',()=>{if(AC&&AC.state==='suspended'&&!muted)AC.resume().catch(()=>{});});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state==='suspended'&&!muted)AC.resume().catch(()=>{});});
function audioLevel(){if(!analyser)return{level:0,peak:0};const buf=new Float32Array(analyser.fftSize);
 analyser.getFloatTimeDomainData(buf);let sum=0,peak=0;
 for(const v of buf){sum+=v*v;peak=Math.max(peak,Math.abs(v));}
 return{level:+Math.sqrt(sum/buf.length).toFixed(4),peak:+peak.toFixed(4)};}
// state
const S={mode:'menu',time:240,seams:0,finds:0,errands:0,errandIdx:0,vy:0,grounded:true,zip:null,lastDistrict:0,shake:0,hitstop:0,squash:0,stepAcc:0,collectNeed:0,dialog:null,choices:0,bonus:0,goldenThread:false,inside:null,houseBonus:new Set(),best:+(localStorage.getItem('seamline_best')||0)};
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
 if(e.code==='KeyM'){setHelp(false);setMap(!mapOpen);}
 if(e.code==='KeyH'){setMap(false);setHelp(!helpOpen);}
 if(e.code==='Escape'&&(mapOpen||helpOpen)){setMap(false);setHelp(false);}
 else if(e.code==='KeyP'||e.code==='Escape'){paused=!paused;banner(paused?'PAUSED':'RESUMED');}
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
// ---- guide + map (petunjuk main) ----
let mapOpen=false,helpOpen=false,guideStep=-1,guideStart=null,mapTimer=0;
const GUIDE=[
 '<b>Petunjuk 1/4 · Bergerak</b><br>Geser joystick / WASD. Ikuti panah hijau + beacon cahaya.',
 '<b>Petunjuk 2/4 · Errand</b><br>Datangi beacon tujuan, lalu pilih jawaban dialog. Errand memberi +waktu.',
 '<b>Petunjuk 3/4 · Jahit seam</b><br>Ke jarum emas bercahaya (lihat 🗺 MAP), tekan E / SEW.',
 '<b>Petunjuk 4/4 · Jelajah</b><br>E/ZIP di plaza naik zip-rail · E/ENTER masuk rumah · MAP kapan saja.'];
function setGuide(step){guideStep=step;const g=$('guide');
 if(step<0||step>=GUIDE.length){g.style.display='none';return;}
 g.innerHTML=GUIDE[step];g.style.display='block';}
function updateGuide(){if(S.mode!=='play'||guideStep<0)return;
 if(guideStep===0&&guideStart&&Math.hypot(P.x-guideStart.x,P.z-guideStart.z)>6)setGuide(1);
 else if(guideStep===1&&S.errands>0)setGuide(2);
 else if(guideStep===2&&S.seams>0)setGuide(3);
 else if(guideStep===3&&(S.inside||S.zip||S.errands>2))setGuide(-1);}
function drawMap(){const cv=$('mapCanvas');if(!cv)return;const x=cv.getContext('2d');
 const W=cv.width,H=cv.height,cx=W/2,cy=H/2,scale=(W/2-34)/112;
 const mx=wx=>cx+wx*scale,mz=wz=>cy+wz*scale;
 x.clearRect(0,0,W,H);
 const bg=x.createRadialGradient(cx,cy,40,cx,cy,W/2);bg.addColorStop(0,'#3a2160');bg.addColorStop(1,'#1c0f36');
 x.fillStyle=bg;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(255,209,102,.16)';x.lineWidth=2;
 for(const r of[38,72,104]){x.beginPath();x.arc(cx,cy,r*scale,0,7);x.stroke();}
 x.fillStyle='#ffe8c2';x.font='900 24px Verdana';x.textAlign='center';x.fillText('N ↑',cx,32);
 // sewn bridges first, under districts
 for(const s of seams){const a=districts[s.a].center,b=districts[s.b].center;
  x.strokeStyle=s.sewn?'#ffd166':'rgba(255,209,102,.34)';x.lineWidth=s.sewn?9:4;
  x.setLineDash(s.sewn?[]:[10,9]);x.beginPath();x.moveTo(mx(a.x),mz(a.z));x.lineTo(mx(b.x),mz(b.z));x.stroke();}
 x.setLineDash([]);
 districts.forEach((d,i)=>{const px=mx(d.center.x),py=mz(d.center.z),r=R*scale;
  x.beginPath();x.arc(px,py,r,0,7);
  x.fillStyle='#'+new THREE.Color(DISTRICTS[i].ground).getHexString();x.fill();
  x.lineWidth=5;x.strokeStyle='#'+new THREE.Color(DISTRICTS[i].accent).getHexString();x.stroke();
  x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(px,py,5,0,7);x.fill(); // plaza
  x.fillStyle='rgba(38,16,58,.88)';x.font='900 19px Verdana';x.textAlign='center';
  const words=d.name.split(' ');x.fillText(words[0],px,py-4);x.fillText(words.slice(1).join(' '),px,py+19);});
 // unsewn seam needles
 for(const s of seams){if(s.sewn)continue;const p=seamAnchorPos(s),px=mx(p.x),py=mz(p.z);
  x.fillStyle='#ffd166';x.strokeStyle='#7b2d8b';x.lineWidth=3;
  x.beginPath();x.arc(px,py,13,0,7);x.fill();x.stroke();
  x.fillStyle='#3d0c4a';x.font='900 17px Verdana';x.textAlign='center';x.fillText('🪡',px,py+6);}
 // errand target (pulsing)
 if(S.mode==='play'&&!S.inside){const ew=errandWorld(),px=mx(ew.x),py=mz(ew.z);
  const pulse=15+Math.sin(performance.now()*.006)*4;
  x.strokeStyle='#7bf1a8';x.lineWidth=6;x.beginPath();x.arc(px,py,pulse,0,7);x.stroke();
  x.fillStyle='#7bf1a8';x.beginPath();x.arc(px,py,7,0,7);x.fill();
  x.fillStyle='#eaffef';x.font='900 17px Verdana';x.fillText('TUJUAN',Math.max(52,Math.min(W-52,px)),py-pulse-8);}
 // player arrow
 if(!S.inside){const px=mx(P.x),py=mz(P.z),ang=Math.atan2(Math.cos(heading),Math.sin(heading));
  x.save();x.translate(px,py);x.rotate(ang);
  x.fillStyle='#ffffff';x.strokeStyle='#3d0c4a';x.lineWidth=4;
  x.beginPath();x.moveTo(22,0);x.lineTo(-14,-13);x.lineTo(-7,0);x.lineTo(-14,13);x.closePath();x.fill();x.stroke();x.restore();
  x.fillStyle='#fff';x.font='900 17px Verdana';x.textAlign='center';x.fillText('KAMU',Math.max(42,Math.min(W-42,px)),py+34);}
 else{x.fillStyle='#fff';x.font='900 22px Verdana';x.textAlign='center';x.fillText('🏠 Kamu di dalam rumah',cx,H-24);}}
function setMap(open){mapOpen=open;$('mapOverlay').classList.toggle('open',open);
 if(open){drawMap();beep(740,.12,'triangle',.14);}}
function setHelp(open){helpOpen=open;$('helpOverlay').classList.toggle('open',open);
 if(open)beep(660,.12,'triangle',.14);}
$('mapBtn').onclick=()=>{ensureAudio();setHelp(false);setMap(!mapOpen);};
$('helpBtn').onclick=()=>{ensureAudio();setMap(false);setHelp(!helpOpen);};
$('closeMapBtn').onclick=()=>setMap(false);
$('closeHelpBtn').onclick=()=>setHelp(false);
$('mapOverlay').addEventListener('pointerdown',e=>{if(e.target.id==='mapOverlay')setMap(false);});
$('helpOverlay').addEventListener('pointerdown',e=>{if(e.target.id==='helpOverlay')setHelp(false);});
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
function nearestDoor(){let best=null,bd=1e9;
 for(const d of districts)for(const hp of d.houses){
  const doorX=d.center.x+hp.x+hp.fwd.x*1.69*hp.hs,doorZ=d.center.z+hp.z+hp.fwd.z*1.69*hp.hs;
  const rx=P.x-(d.center.x+hp.x),rz=P.z-(d.center.z+hp.z);
  const sideX=hp.fwd.z,sideZ=-hp.fwd.x;
  const lx=rx*sideX+rz*sideZ,lz=rx*hp.fwd.x+rz*hp.fwd.z; // house-local: lz>0 = in front of door
  const dd=Math.hypot(P.x-doorX,P.z-doorZ);
  // front cone only: no ENTER prompt through a side/back wall (old front>.4
  // triggered around corners); lateral tolerance matches the framed doorway
  if(lz>1.15*hp.hs&&Math.abs(lx)<1.45&&dd<3.1&&dd<bd){bd=dd;best={d,hp,doorX,doorZ,lx,lz};}}
 return{door:best,dist:bd};}
// oriented-box house collision: the old circle (r=2.05hs+.42) held the player
// ~0.9m off the door and blocked empty corners; OBB follows the real walls
function collideHouse(pos,cx,cz,hp,pad){const rx=pos.x-cx,rz=pos.z-cz;
 const sideX=hp.fwd.z,sideZ=-hp.fwd.x;
 let lx=rx*sideX+rz*sideZ,lz=rx*hp.fwd.x+rz*hp.fwd.z;
 const hx=1.8*hp.hs+pad,hz=1.72*hp.hs+pad;
 if(Math.abs(lx)>=hx||Math.abs(lz)>=hz)return false;
 const px=hx-Math.abs(lx),pz=hz-Math.abs(lz);
 if(px<pz)lx=(lx>=0?1:-1)*hx;else lz=(lz>=0?1:-1)*hz;
 pos.x=cx+lx*sideX+lz*hp.fwd.x;pos.z=cz+lx*sideZ+lz*hp.fwd.z;return true;}
// fixed dollhouse camera: always south of the room looking north, slight pan
// with the player. The old heading-chasing camera rotated the room, swung
// inside walls/furniture and disoriented movement on portrait phones.
function interiorFov(){return innerWidth/innerHeight<.8?70:58;}
function interiorCamPos(){const portrait=innerWidth/innerHeight<.8;
 return new THREE.Vector3(Math.max(-2.6,Math.min(2.6,P.x*.38)),
  HOME_Y+(portrait?15:10.6),portrait?14:11.2);}
function enterHouse(hit){const{d,hp}=hit;
 S.inside={houseId:hp.id,district:d.name,
  returnPos:new THREE.Vector3(d.center.x+hp.x+hp.fwd.x*3.55,0,d.center.z+hp.z+hp.fwd.z*3.55),
  returnHeading:Math.atan2(hp.fwd.x,hp.fwd.z)};
 const boxes=interior.userData.boxes,col=new THREE.Color(d.accent);
 accentIdx.forEach(i=>boxes.setColorAt(i,col));
 if(boxes.instanceColor)boxes.instanceColor.needsUpdate=true;
 interior.visible=true;flames.visible=true;
 beacon.visible=false;beaconRing.visible=false; // depthTest-off beacon must not shine through the cottage
 player.userData.needle.visible=false; // 3.4m spear clips furniture/walls indoors
 document.body.classList.add('inside'); // hides the guide panel over the room
 P.set(0,HOME_Y,2.95);heading=Math.PI;camYaw=Math.PI;inputYaw=null;S.vy=0;S.grounded=true;
 camera.position.copy(interiorCamPos());camera.fov=interiorFov();camera.updateProjectionMatrix();
 $('district').textContent='🏠 '+d.name+' cottage';
 banner('WELCOME HOME 🏠');beep(587,.16,'triangle',.16);setTimeout(()=>beep(880,.2,'triangle',.14),120);
 objective('🏠 Di dalam cottage · timer pause · E/USE di perabot, jalan ke pintu bawah untuk EXIT');}
function exitHouse(){if(!S.inside)return;const r=S.inside.returnPos;
 P.copy(r);heading=S.inside.returnHeading;camYaw=heading;inputYaw=null;S.vy=0;S.grounded=true;
 S.inside=null;interior.visible=false;flames.visible=false;
 beacon.visible=true;beaconRing.visible=true;player.userData.needle.visible=true;
 document.body.classList.remove('inside');
 camera.position.set(P.x-Math.sin(camYaw)*13.5,8.2,P.z-Math.cos(camYaw)*13.5);
 camera.fov=58;camera.updateProjectionMatrix();
 $('district').textContent=districts[S.lastDistrict].name;
 banner('BACK OUTSIDE');beep(880,.14,'triangle',.14);objective(errandText());}
function nearestSpot(){let best=null,bd=1e9;
 for(const s of spots){const dd=Math.hypot(P.x-s.x,P.z-s.z);if(dd<bd){bd=dd;best=s;}}
 return{spot:best,dist:bd};}
function houseInteract(kind){const key=S.inside.houseId+':'+kind,first=!S.houseBonus.has(key);
 const give=(secs,msg)=>{if(first){S.houseBonus.add(key);S.time+=secs;banner(msg+' +'+secs+'s');}
  else banner(msg);beep(988,.18,'triangle',.16);burst(P.clone().setY(HOME_Y+2),0xffd166,24,6,5);updateHUD();};
 if(kind==='fire')give(15,'Warm by the fire 🔥');
 else if(kind==='bed')give(20,'Rested and ready 🛏');
 else if(kind==='snack')give(5,'Yummy snack 🍎');
 else if(kind==='sew'){S.goldenThread=true;banner('Golden thread crafted 🧵 next SEW +5s');
  beep(1175,.16,'triangle',.16);burst(P.clone().setY(HOME_Y+1.6),0xffe45e,30,6,5);}
 else if(kind==='books'){banner('“Every seam pulls us closer.” 📚');beep(740,.14,'sine',.12);}
 else if(kind==='cat'){banner('Purr purr… 🐱');beep(196,.3,'sine',.14);burst(P.clone().setY(HOME_Y+1),0xff6b81,18,4,4);}
 else{banner('A quiet meal 🍽');beep(659,.14,'triangle',.12);}}
// ONE source of truth for prompt text, touch-button label and what E does.
// (Before: prompt said ENTER while act() sewed first, and indoors the button
// still read SEW/ZIP with no action behind it.)
function currentAction(){
 if(S.inside){
  if(P.z>4.45&&Math.abs(P.x)<1.35)return{kind:'exit',btn:'EXIT',
   prompt:'🚪 E / EXIT — keluar cottage (timer jalan lagi)'};
  const{spot,dist}=nearestSpot();
  if(spot&&dist<2.35)return{kind:'use',btn:'USE',spot,
   prompt:'✋ E / USE — '+spot.label};
  return{kind:'none',btn:'···',
   prompt:'🏠 Di dalam cottage · timer pause · E/USE di perabot · pintu di bawah untuk EXIT'};}
 const{seam,dist:seamDist}=nearestSeam();
 const{door,dist:doorDist}=nearestDoor();
 const seamReady=seam&&seamDist<7,doorReady=door&&doorDist<3.1;
 // sew errand wins at a needle; otherwise the doorway you are facing wins
 if(seamReady&&(errandType()==='sew'||!doorReady))return{kind:'sew',btn:'SEW',seam,
  prompt:'🧵 E / SEW — jahit '+districts[seam.a].name+' ↔ '+districts[seam.b].name+' selamanya!'};
 if(doorReady)return{kind:'enter',btn:'ENTER',door,
  prompt:'🏠 E / ENTER — masuk cottage '+door.d.name};
 if(seamReady)return{kind:'sew',btn:'SEW',seam,
  prompt:'🧵 E / SEW — jahit '+districts[seam.a].name+' ↔ '+districts[seam.b].name+' selamanya!'};
 let cur=0,cd=1e9;districts.forEach((d,i)=>{const dd=Math.hypot(P.x-d.center.x,P.z-d.center.z);if(dd<cd){cd=dd;cur=i;}});
 if(cd<7.5)return{kind:'zip',btn:'ZIP',cur,
  prompt:'🪡 E / ZIP — naik zip-rail ke '+districts[(cur+1)%6].name};
 return{kind:'zipHint',btn:'SEW/ZIP',cur,prompt:null};}
function act(){if(S.mode!=='play'||S.zip)return;
 const a=currentAction();
 if(a.kind==='exit'){exitHouse();return;}
 if(a.kind==='use'){houseInteract(a.spot.kind);return;}
 if(a.kind==='enter'){enterHouse(a.door);return;}
 if(a.kind==='sew'){if(errandType()==='sew'){S.pendingSeam=a.seam;openDialog();}else sew(a.seam);return;}
 if(a.kind==='zip'){const nxt=(a.cur+1)%6;
  S.zip={from:P.clone().setY(15),to:districts[nxt].center.clone().setY(15),t:0,dest:nxt};
  S.zipDest=nxt;beep(880,.25,'sawtooth',.08);objective('Zip-rail to '+districts[nxt].name+'!');return;}
 if(a.kind==='zipHint'){let cd=1e9;districts.forEach(d=>{cd=Math.min(cd,Math.hypot(P.x-d.center.x,P.z-d.center.z));});
  if(cd<R){objective('🪡 Zip-rail berangkat dari plaza distrik — ikuti beacon ke tengah, lalu E/ZIP.');
   beep(330,.12,'sine',.1);}}}
function errandType(){return ERRAND_TYPES[S.errandIdx%6];}
function errandWorld(){const t=errandType(),e=errandPts[S.errandIdx%36];
 if(t==='talk')return npcs[e.d*3].pos.clone();
 if(t==='visit'){const lm=districts[e.d].landmarks[S.errandIdx%4];return districts[e.d].center.clone().add(lm.local);}
 if(t==='sew'){const{seam}=nearestSeam();if(seam)return seamAnchorPos(seam);}
 if(t==='zip'){let cur=0,cd=1e9;districts.forEach((d,i)=>{const dd=Math.hypot(P.x-d.center.x,P.z-d.center.z);if(dd<cd){cd=dd;cur=i;}});
  return districts[cur].center.clone();} // beacon = plaza where E launches the rail
 if(t==='collect'){let best=null,bd=1e9;
  finds.forEach((f,di)=>f.pts.forEach((p,fi)=>{if(f.taken.has(fi))return;
   const w=districts[di].center.clone().add(p),dd=Math.hypot(P.x-w.x,P.z-w.z);
   if(dd<bd){bd=dd;best=w;}}));
  if(best)return best;}
 return districts[e.d].center.clone().add(e.local);}
function errandText(){const t=errandType(),e=errandPts[S.errandIdx%36],dn=districts[e.d].name;
 if(t==='deliver')return ERRAND_LABEL.deliver+' the parcel to the green beacon in '+dn+' (+10s)';
 if(t==='talk')return ERRAND_LABEL.talk+' to '+NPC_NAMES[e.d]+' in '+dn+' (+10s)';
 if(t==='visit')return ERRAND_LABEL.visit+' '+districts[e.d].landmarks[S.errandIdx%4].name+' (+10s)';
 if(t==='collect')return ERRAND_LABEL.collect+' 3 shards anywhere ('+S.collectNeed+'/3) (+12s)';
 if(t==='zip')return ERRAND_LABEL.zip+' — go to a district plaza beacon, press E to ride the rail (+12s)';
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
function start(){ensureAudio();bgmTimer=0;S.mode='play';S.time=240;S.seams=0;S.finds=0;S.errands=0;S.errandIdx=0;S.vy=0;S.zip=null;S.collectNeed=0;S.lastDistrict=0;S.dialog=null;S.pendingSeam=null;bgmBars=0;chordIdx=0;S.choices=0;S.bonus=0;S.goldenThread=false;S.inside=null;S.houseBonus.clear();S._prompt=false;interior.visible=false;flames.visible=false;beacon.visible=true;beaconRing.visible=true;player.userData.needle.visible=true;document.body.classList.remove('inside');$('actBtn').textContent='SEW/ZIP';$('actBtn').classList.remove('noact');$('dialog').style.display='none';document.body.classList.remove('dialog-open');player.userData.parcel.visible=true;
 districts.forEach(d=>{d.center.copy(d.home);d.target.copy(d.home);d.group.position.copy(d.home);});
 seams.forEach(s=>{s.sewn=false;s.bridge.visible=false;s.anim=0;s.anchor.visible=true;});
 finds.forEach(f=>f.taken.clear());
 P.set(districts[0].center.x+16,0,districts[0].center.z);
 heading=Math.atan2(districts[1].center.x-P.x,districts[1].center.z-P.z);
 camYaw=heading;inputYaw=null;joyVec={x:0,y:0};
 $('menu').style.display='none';$('endCard').style.display='none';setMap(false);setHelp(false);
 guideStart={x:P.x,z:P.z};setGuide(0);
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
  for(const hp of districts[n.d].houses)collideHouse(n.pos,c.x+hp.x,c.z+hp.z,hp,.35);
  qq.setFromAxisAngle(new THREE.Vector3(0,1,0),-t);
  const ns=new THREE.Vector3(.86,.86,.86);
  m4.compose(new THREE.Vector3(n.pos.x,n.pos.y+.86,n.pos.z),qq,ns);npcBodies.setMatrixAt(ni,m4);
  m4.compose(new THREE.Vector3(n.pos.x,n.pos.y+1.76,n.pos.z),qq,ns);npcHeads.setMatrixAt(ni,m4);
  m4.compose(new THREE.Vector3(n.pos.x,n.pos.y+2.36,n.pos.z),qq,ns);npcHats.setMatrixAt(ni,m4);});
 npcBodies.instanceMatrix.needsUpdate=npcHeads.instanceMatrix.needsUpdate=npcHats.instanceMatrix.needsUpdate=true;
 // errand beacon
 const ew=errandWorld();beacon.position.set(ew.x,13,ew.z);beacon.rotation.y+=dt;
 beacon.material.color.set({deliver:0x7bf1a8,talk:0x4fc3e8,visit:0xffd166,collect:0xffe45e,zip:0xff8c42,sew:0xff5964}[errandType()]);
 beacon.visible=!S.inside; // never shine through the cottage
 beaconRing.position.set(ew.x,.35+Math.sin(elapsed*3.2)*.22,ew.z);
 const brs=1+Math.sin(elapsed*3.2)*.16;beaconRing.scale.set(brs,brs,1);
 beaconRing.material.color.copy(beacon.material.color);beaconRing.visible=!S.inside;
 if(mapOpen){mapTimer-=rawDt;if(mapTimer<=0){drawMap();mapTimer=.12;}} // live player/target pulse
 updateGuide();
 if(S.mode==='play'&&!paused&&!S.dialog&&!mapOpen&&!helpOpen){
  if(!S.inside){S.time-=dt;if(S.time<=0){S.time=0;endGame(false);}}updateHUD(); // timer pauses indoors
  const et=errandType();
  {const ang=Math.atan2(ew.x-P.x,ew.z-P.z)-camYaw,dist=Math.round(Math.hypot(ew.x-P.x,ew.z-P.z));
   const el=$('compass'),ar=$('compassArrow');
   if(el)el.textContent=S.inside?'home':dist+'m';
   // rotate ONLY the arrow (never the distance text); -90deg so ahead = up
   if(ar){ar.textContent=S.inside?'🏠':et==='collect'?'✨':'➤';
    ar.style.transform='rotate('+(-90-ang*57.3)+'deg)';}}
  if(!S.inside&&(et==='deliver'||et==='talk'||et==='visit')&&!S.dialog&&Math.hypot(P.x-ew.x,P.z-ew.z)<3.4&&P.y<3)openDialog();
  if(S.zip){S.zip.t+=dt/2.2;const t=Math.min(1,S.zip.t);
   P.lerpVectors(S.zip.from,S.zip.to,t);P.y=15-Math.sin(t*Math.PI)*2;
   if(t>=1){P.set(districts[S.zipDest].center.x,0,districts[S.zipDest].center.z);S.zip=null;S.lastDistrict=S.zipDest??S.lastDistrict;burst(P.clone().setY(2),0xffe45e,24,6,5);objective('Landed! '+errandText());if(errandType()==='zip')openDialog();}}
  else{
   let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyVec.x;
   let mz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joyVec.y;
   const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
   const sprint=!S.inside&&(keys.ShiftLeft||keys.ShiftRight)?1.55:1,speed=(S.inside?7:13)*sprint;
   // Screen-space mapping in the LOCKED input frame: forward=(sin,cos),
   // screen-right=(-cos,sin). (Old code flipped the mx sign, so joystick/D
   // right moved the player to screen-LEFT — the playtest confusion.)
   const refYaw=inputYaw??camYaw,sin=Math.sin(refYaw),cos=Math.cos(refYaw);
   const wx=-mx*cos-mz*sin,wz=mx*sin-mz*cos;
   if(ml>.08){const want=Math.atan2(wx,wz);
    heading+=(((want-heading+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*8);
    P.x+=wx*speed*dt;P.z+=wz*speed*dt;
    if(S.grounded){S.stepAcc+=speed*dt;if(S.stepAcc>3.4){S.stepAcc=0;beep(180+Math.random()*60,.06,'sine',.035);
     burst(P.clone().setY(P.y+.3),0xffffff,3,1.6,1.2);}}}
   if(S.inside){ // exit-choice resolver: nearest way out that stays in the
    // room and out of other furniture (min-axis push oscillated between the
    // overlapping coffee-table/sofa zones and clamped back into coat rack)
    for(let pass=0;pass<3;pass++){let moved=false;
     for(const b of blockers){const ex=b[2]+.42,ez=b[3]+.42;
      if(Math.abs(P.x-b[0])>=ex||Math.abs(P.z-b[1])>=ez)continue;
      const cands=[[b[0]-ex,P.z],[b[0]+ex,P.z],[P.x,b[1]-ez],[P.x,b[1]+ez]]
       .filter(c=>c[0]>=-6.45&&c[0]<=6.45&&c[1]>=-4.95&&c[1]<=5.05)
       .map(c=>({c,score:Math.hypot(c[0]-P.x,c[1]-P.z)+
         (blockers.some(o=>o!==b&&Math.abs(c[0]-o[0])<o[2]+.40&&Math.abs(c[1]-o[1])<o[3]+.40)?10:0)}))
       .sort((a,b2)=>a.score-b2.score);
      if(cands.length){P.x=cands[0].c[0];P.z=cands[0].c[1];moved=true;}}
     if(!moved)break;}
    P.x=Math.max(-6.45,Math.min(6.45,P.x));P.z=Math.max(-4.95,Math.min(5.05,P.z));}
   else if(P.y<2.6)for(const d of districts){if(Math.hypot(P.x-d.center.x,P.z-d.center.z)>R+4)continue;
    for(const hp of d.houses)collideHouse(P,d.center.x+hp.x,d.center.z+hp.z,hp,.42);
    for(const lm of d.landmarks){const hx=d.center.x+lm.local.x,hz=d.center.z+lm.local.z,dx=P.x-hx,dz=P.z-hz,dd=Math.hypot(dx,dz);
     if(dd<2.7){const ux=dd>.01?dx/dd:1,uz=dd>.01?dz/dd:0;P.x=hx+ux*2.7;P.z=hz+uz*2.7;}}
    for(const tp of d.trees){const hx=d.center.x+tp.x,hz=d.center.z+tp.z,dx=P.x-hx,dz=P.z-hz,dd=Math.hypot(dx,dz);
     if(dd<1.05){const ux=dd>.01?dx/dd:1,uz=dd>.01?dz/dd:0;P.x=hx+ux*1.05;P.z=hz+uz*1.05;}}}
   const gy=S.inside?HOME_Y:groundY(P.x,P.z);
   if(keys.Space&&S.grounded&&!S.inside){S.vy=10.5;S.grounded=false;beep(440,.1,'sine',.1);}
   if(!S.grounded||P.y>gy){const glide=keys.Space&&S.vy<0;
    S.vy-= (glide?6:26)*dt;if(glide)S.vy=Math.max(S.vy,-3.2);
    P.y+=S.vy*dt;
    if(gy>-100&&P.y<=gy){P.y=gy;S.vy=0;S.grounded=true;S.squash=1;burst(P.clone().setY(.4),0xffe8c2,10,3,2);beep(140,.09,'sine',.07);}
    if(!S.inside&&P.y<-18){const d=districts[S.lastDistrict];P.set(d.center.x,0,d.center.z);S.vy=0;S.grounded=true;
     objective('The clouds caught you — back in '+d.name+'.');beep(330,.2,'sine',.14);}}
   else{S.grounded=true;P.y=gy;}
   // district label + landmark toast
   let cur=S.lastDistrict,cd=1e9;districts.forEach((d,i)=>{const dd=Math.hypot(P.x-d.center.x,P.z-d.center.z);if(dd<cd){cd=dd;cur=i;}});
   if(!S.inside&&cd<R&&cur!==S.lastDistrict){S.lastDistrict=cur;$('district').textContent=districts[cur].name;banner(districts[cur].name);}
   const ca=currentAction();
   if(ca.prompt){objective(ca.prompt);S._prompt=true;}
   else if(S._prompt){S._prompt=false;objective(errandText());}
   const ab=$('actBtn');
   if(ab.textContent!==ca.btn)ab.textContent=ca.btn;
   ab.classList.toggle('noact',ca.kind==='none');
  }
  player.rotation.y=heading;
  const moving=(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||Math.hypot(joyVec.x,joyVec.y)>.2)&&S.grounded;
  S.squash=Math.max(0,S.squash-dt*5);
  player.scale.set(.86+S.squash*.13,.86-S.squash*.22+(moving?Math.abs(Math.sin(elapsed*11))*.04:Math.sin(elapsed*2.2)*.015),.86+S.squash*.13); // ~2.9 tall incl. hat, fits 2.15+ doors
  player.rotation.z=moving?Math.sin(elapsed*11)*.06:0;
  player.userData.cape.rotation.x=.35+((keys.Space&&!S.grounded)?-.9:Math.sin(elapsed*4)*.08);
 }
 if(S.inside){for(let i=0;i<3;i++){const sc=.75+Math.sin(elapsed*11+i*2.1)*.28;
   qq.identity();m4.compose(new THREE.Vector3((i-1)*.34,.78+sc*.28,0),qq,new THREE.Vector3(sc,sc*(1.15+Math.sin(elapsed*13+i)*.2),sc));
   flames.setMatrixAt(i,m4);}flames.instanceMatrix.needsUpdate=true;
  interior.userData.fire.intensity=24+Math.sin(elapsed*12)*5+Math.sin(elapsed*29)*3;}
 // camera follow / menu orbit
 if(S.mode==='menu'){const t=elapsed*.07;camera.position.set(Math.cos(t)*95,42,Math.sin(t)*95);camera.lookAt(0,2,0);}
 else if(S.inside){camYaw=Math.PI; // fixed south dollhouse view, no heading chase
  camera.position.lerp(interiorCamPos(),1-Math.pow(.0005,dt));
  const tf=interiorFov();
  if(Math.abs(camera.fov-tf)>.1){camera.fov+=(tf-camera.fov)*dt*5;camera.updateProjectionMatrix();}
  camera.lookAt(P.x*.34,HOME_Y+.55,-.7);}
 else{camYaw+=(((heading-camYaw+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*1.1); // gentle follow, no whip-around
  const back=new THREE.Vector3(P.x-Math.sin(camYaw)*13.5,P.y+8.2,P.z-Math.cos(camYaw)*13.5);
  {let cutT=1;const sx=back.x-P.x,sz=back.z-P.z,len2=sx*sx+sz*sz;
   for(const d of districts){if(Math.hypot(P.x-d.center.x,P.z-d.center.z)>R+16)continue;
    const obs=[...d.houses.map(hp=>({x:d.center.x+hp.x,z:d.center.z+hp.z,r:2.35*hp.hs})),
               ...d.trees.map(tp=>({x:d.center.x+tp.x,z:d.center.z+tp.z,r:1.7*(tp.sc||1)})),
               ...d.landmarks.map(l=>({x:d.center.x+l.local.x,z:d.center.z+l.local.z,r:3.1}))];
    for(const o of obs){const t=Math.max(0,Math.min(1,((o.x-P.x)*sx+(o.z-P.z)*sz)/len2));
     if(t<.12||t>.97)continue;
     const cx=P.x+sx*t,cz=P.z+sz*t;
     if(Math.hypot(o.x-cx,o.z-cz)<o.r)cutT=Math.min(cutT,Math.max(.34,t-.14));}}
   if(cutT<1){back.x=P.x+sx*cutT;back.z=P.z+sz*cutT;back.y=P.y+8.2+(1-cutT)*7;}} // pull in + rise: player never hidden behind a house/tree
  camera.position.lerp(back,1-Math.pow(.001,dt));
  S.shake=Math.max(0,S.shake-dt*1.6);
  if(S.shake>0)camera.position.y+=(Math.random()-.5)*S.shake;
  const targetFov=(keys.ShiftLeft||keys.ShiftRight||S.zip)?66:58;
  if(Math.abs(camera.fov-targetFov)>.1){camera.fov+=(targetFov-camera.fov)*dt*5;camera.updateProjectionMatrix();}
  camera.lookAt(P.x+Math.sin(camYaw)*6,P.y+2.2,P.z+Math.cos(camYaw)*6);}
 renderer.render(scene,camera);
}
tick();
window.__game={S,P,seams,districts,start,sew,act,groundY,renderer,scene,camera,beacon,beaconRing,finds,errandPts,clearLocal,player,HOME_Y,interior,spots,nearestDoor,nearestSpot,enterHouse,exitHouse,currentAction,collideHouse,blockers,interiorCamPos,interiorFov,errandType,errandText,completeErrand,openDialog,chooseDialog,burst,perf:()=>({prScale,frameEMA:Math.round(frameEMA)}),audio:()=>({started:!!AC,state:AC?AC.state:'none',notes:noteCount,muted,masterGain:master?master.gain.value:0,bars:bgmBars,chord:chordIdx%8,layers:2+(S.seams>=2?1:0)+(S.seams>=4?1:0)+(S.time<45?1:0),...audioLevel()}),
 guide:()=>({step:guideStep,visible:$('guide').style.display!=='none',text:$('guide').textContent}),
 map:()=>({open:mapOpen,helpOpen,canvasW:$('mapCanvas').width,canvasH:$('mapCanvas').height}),drawMap,setMap,setHelp,
 controls:()=>({camYaw,heading,inputYaw,joyVec:{...joyVec}}),
 counts:{districts:6,landmarks:24,errands:36,finds:90,traversal:3,houses:54,furniture:IB.length+IC.length+IS.length+IK.length}};
