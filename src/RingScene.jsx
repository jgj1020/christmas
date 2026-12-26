import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';
// Preserve the surprise on devices/browsers that cannot create a WebGL context.
function drawFallbackRing(mount){
 const canvas=document.createElement('canvas');
 canvas.width=880;canvas.height=880;canvas.setAttribute('aria-label','Gold ring with a diamond');
 const ctx=canvas.getContext('2d');
 if(!ctx)return ()=>{};
 ctx.scale(2,2);
 const gold=ctx.createLinearGradient(110,135,315,360);
 gold.addColorStop(0,'#fff4b4');gold.addColorStop(.25,'#d99b26');gold.addColorStop(.48,'#fff0a6');gold.addColorStop(.7,'#a76b13');gold.addColorStop(1,'#ffe68c');
 ctx.shadowColor='#edaf3777';ctx.shadowBlur=22;
 ctx.beginPath();ctx.arc(220,254,110,0,Math.PI*2);ctx.strokeStyle=gold;ctx.lineWidth=27;ctx.stroke();
 ctx.shadowBlur=0;
 ctx.beginPath();ctx.arc(220,254,116,0,Math.PI*2);ctx.strokeStyle='#fff2ac';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle=gold;ctx.beginPath();ctx.ellipse(220,142,26,12,0,0,Math.PI*2);ctx.fill();
 const points=[[175,98],[193,72],[247,72],[265,98],[220,151]];
 const facets=[[0,1,2,'#b9e1f7'],[0,2,3,'#f9ffff'],[0,3,4,'#8fbfdc'],[1,2,4,'#d4efff'],[2,3,4,'#f5fcff']];
 ctx.shadowColor='#d6f5ff99';ctx.shadowBlur=18;
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle='#ecfaff';ctx.fill();ctx.shadowBlur=0;
 for(const [a,b,c,color] of facets){ctx.beginPath();ctx.moveTo(...points[a]);ctx.lineTo(...points[b]);ctx.lineTo(...points[c]);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fffbe8';ctx.lineWidth=1;ctx.stroke()}
 for(const [x,y,size] of [[158,82,13],[284,92,11],[103,195,9],[330,321,10],[145,347,7]]){
  ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x+size,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size);ctx.strokeStyle='#fff5cd';ctx.lineWidth=2;ctx.stroke();
 }
 mount.appendChild(canvas);
 return ()=>{if(mount.contains(canvas))mount.removeChild(canvas)};
}
// Dedicated transparent WebGL layer: actual 3D ring geometry where supported.
export default function RingScene({visible}){
 const host=useRef(null);
 useEffect(()=>{
  if(!visible||!host.current)return;
  const mount=host.current;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(0,.15,9.2);camera.lookAt(0,0,0);
  let renderer;
  try{
   const canvas=document.createElement('canvas');
   const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
   if(!context)return drawFallbackRing(mount);
   renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'high-performance'});
  }catch(error){
   console.warn('WebGL unavailable; showing the ring fallback.',error);
   return drawFallbackRing(mount);
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  const resize=()=>{const side=Math.max(1,Math.round(mount.clientWidth||440));renderer.setSize(side,side,false);camera.aspect=1;camera.updateProjectionMatrix()};
  resize();const observer=new ResizeObserver(resize);observer.observe(mount);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.9;
  mount.appendChild(renderer.domElement);
  const group=new THREE.Group();scene.add(group);
  const gold=new THREE.MeshPhysicalMaterial({color:0xf6bd42,metalness:1,roughness:.13,clearcoat:1,clearcoatRoughness:.08});
  const platinum=new THREE.MeshPhysicalMaterial({color:0xffe6a5,metalness:.9,roughness:.12});
  const diamond=new THREE.MeshPhysicalMaterial({color:0xe5f7ff,metalness:0,roughness:.015,transmission:.5,thickness:1.5,ior:2.1,clearcoat:1,flatShading:true});
  // A ring lies in the XY plane. The gemstone is attached at the top, not floating separately.
  const band=new THREE.Mesh(new THREE.TorusGeometry(1.15,.17,24,120),gold);group.add(band);
  const inner=new THREE.Mesh(new THREE.TorusGeometry(1.15,.035,12,120),platinum);inner.position.z=.10;group.add(inner);
  const setting=new THREE.Mesh(new THREE.CylinderGeometry(.26,.24,.18,8),gold);setting.position.set(0,1.19,.12);group.add(setting);
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.48,0),diamond);gem.scale.set(1.05,1.2,.85);gem.position.set(0,1.56,.15);group.add(gem);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.28,.045,10,8),platinum);rim.position.set(0,1.30,.20);group.add(rim);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;const pr=new THREE.Mesh(new THREE.SphereGeometry(.065,10,10),platinum);pr.position.set(Math.cos(a)*.32,1.33+Math.sin(a)*.12,.25);group.add(pr)}
  scene.add(new THREE.AmbientLight(0xffffff,1.4));
  const key=new THREE.PointLight(0xffd28a,85);key.position.set(-3,4,5);scene.add(key);
  const fill=new THREE.PointLight(0x8fcaff,65);fill.position.set(4,1,4);scene.add(fill);
  const back=new THREE.PointLight(0xffffff,60);back.position.set(0,-1,-3);scene.add(back);
  // Small gemstone highlight that sweeps across the diamond as the ring turns.
  const shine=new THREE.PointLight(0xffffff,0,3.4);shine.position.set(-.8,1.7,2.3);scene.add(shine);
  const sparkles=[];
  for(let i=0;i<13;i++){
   const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.035+i%3*.012),new THREE.MeshBasicMaterial({color:i%3===0?0xffe7a2:0xffffff}));
   const a=i*Math.PI*2/13;mesh.position.set(Math.cos(a)*(1.8+i%3*.22),Math.sin(a)*(1.7+i%2*.28),.4);scene.add(mesh);sparkles.push(mesh)
  }
  let frame,disposed=false;const start=performance.now();
  function animate(now){if(disposed)return;frame=requestAnimationFrame(animate);const t=(now-start)/1000;
   const enter=Math.min(1,t/1.15),smooth=1-Math.pow(1-enter,3),overshoot=1+.12*Math.sin(enter*Math.PI)*Math.exp(-t*1.8);
   group.scale.setScalar(Math.max(.001,smooth*overshoot));
   camera.position.z=9.2-(1-Math.exp(-t*2.2))*1.6;
   shine.intensity=4+28*Math.pow(Math.max(0,Math.sin(t*2.25)),16);group.rotation.y=Math.sin(t*.75)*.33;group.rotation.x=-.16+Math.sin(t*.42)*.09;
   group.rotation.z=Math.sin(t*.36)*.08;
   group.position.y=-.65*(1-smooth)+Math.sin(t*1.4)*.06;
   sparkles.forEach((m,i)=>{m.rotation.y=t*2+i;m.position.z=.4+.25*Math.sin(t*1.7+i);m.scale.setScalar((.4+.8*Math.abs(Math.sin(t*2.6+i)))*(0.6+0.4*smooth))});
   renderer.render(scene,camera)
  }
  frame=requestAnimationFrame(animate);
  return()=>{disposed=true;observer.disconnect();cancelAnimationFrame(frame);scene.traverse(obj=>{if(obj.geometry)obj.geometry.dispose();if(obj.material){const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose())}});renderer.dispose();if(mount.contains(renderer.domElement))mount.removeChild(renderer.domElement)}
 },[visible]);
 return <div className={'ring-layer '+(visible?'show':'')} aria-hidden="true"><div className="ring-halo"/><div ref={host} className="ring-3d"/>{visible&&<div className="ring-message">Just for You <span>✦</span></div>}</div>
}
