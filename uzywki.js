'use strict';
// ---------- picie i palenie: gesty z obu kamer, dym, żar, piana i dźwięki zgrane z ruchem ----------
function uzywkiInit(G,H){
 const{P,RM,scene}=H,U={},S=()=>G.S,T=()=>H.T(),PUSZ={piwo:'gminne',kapral:'kapral'};let fp=null,pr=null;const V=new THREE.Vector3();
 // walec środkiem w zerze, z wysokością w userData
 const srodek=m=>{m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),g=new THREE.Group(),c=b.getCenter(new THREE.Vector3());m.position.sub(c);g.add(m);g.h=b.max.y-b.min.y;g.traverse(q=>{q.frustumCulled=false;q.castShadow=false});return g};
 const flaszka=()=>{const m=H.mesh('butelka'),g=new THREE.Group();m.rotation.set(0,0,Math.PI/2);g.add(m);return srodek(g)};
 const papieros=()=>{const g=new THREE.Group(),M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,emissiveIntensity:e?1:0,roughness:.8}),cy=(r,h,z,m)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),m);q.rotation.x=Math.PI/2;q.position.z=z;q.frustumCulled=false;g.add(q);return q};cy(.0042,.056,-.052,M(0xf2efe6));cy(.0043,.024,-.012,M(0xc98a4a));g.zar=cy(.0043,.006,-.083,M(0x3a2a22,0xff5a14));g.zar.material.emissiveIntensity=0;return g};
 const zapal=()=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.024,.062,.012),new THREE.MeshStandardMaterial({color:0xc8321e,roughness:.35})),t=new THREE.Mesh(new THREE.BoxGeometry(.02,.014,.011),new THREE.MeshStandardMaterial({color:0xb8bcc2,metalness:.9,roughness:.3}));t.position.y=.038;g.add(b,t);const f=new THREE.Mesh(new THREE.SphereGeometry(.007,10,10),new THREE.MeshBasicMaterial({color:0xffc860,transparent:true,opacity:.92,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));f.scale.set(1,2.6,1);f.position.y=.064;f.visible=false;const f2=new THREE.Mesh(f.geometry,new THREE.MeshBasicMaterial({color:0x3f78ff,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}));f2.scale.set(.8,1,.8);f2.position.y=.05;f2.visible=false;g.add(f,f2);g.fl=[f,f2];g.traverse(q=>q.frustumCulled=false);return g};
 U.arms=(g,arms)=>{fp=g;pr={cg:papieros(),lt:zapal(),cn:{}};pr.cg.visible=pr.lt.visible=false;fp.add(pr.cg,pr.lt);arms.bt.visible=arms.cg.visible=false;const l=new THREE.PointLight(0xffa040,0,1.4,2);l.visible=false;pr.L=l};
 const nacz=k=>{const q=PUSZ[k]||'fl';if(!pr.cn[q]){const m=q==='fl'?flaszka():srodek(TOWAR.mesh(q));m.visible=false;fp.add(m);pr.cn[q]=m}return pr.cn[q]};
 let A=null;U.get=()=>A;
 const zdarz=(o,t,f)=>{if(o.pt<t&&o.t>=t)f()};
 U.pij=k=>{A={k:'pij',it:k||'piwo',t:0,pt:-1,D:3.3};H.me().act=null};U.pal=()=>{A={k:'pal',t:0,pt:-1,D:4.9}};
 U.stop=()=>{A=null;if(pr){pr.cg.visible=pr.lt.visible=false;for(const k in pr.cn)pr.cn[k].visible=false}};
 const usta=(d=.16)=>{const c=Math.cos(P.pit);return P.third?(()=>{const m=H.me();m.J.hd.getWorldPosition(V);return[V.x+Math.sin(m.rotation.y)*.13,V.y+.02,V.z+Math.cos(m.rotation.y)*.13]})():[P.x-Math.sin(P.yaw)*c*d,1.6+(P.y||0)+Math.sin(P.pit)*d,P.z-Math.cos(P.yaw)*c*d]},kier=()=>P.third?[Math.sin(H.me().rotation.y),Math.cos(H.me().rotation.y)]:[-Math.sin(P.yaw),-Math.cos(P.yaw)];
 // przedmiot w dłoni widocznej postaci (kamera zza pleców i rozmówcy)
 const wReku=(g,m,x,y,z,rx)=>{if(m.parent!==g.J.hR)g.J.hR.add(m);m.position.set(x,y,z);m.rotation.set(rx,0,0)};let mc=null,mk='';
 const meProp=()=>{const g=H.me(),want=A?A.k==='pal'?'cg':PUSZ[A.it]||'fl':'';if(want!==mk||mc&&mc.o!==g){if(mc&&mc.parent)mc.parent.remove(mc);mc=null;mk=want;if(want){mc=want==='cg'?papieros():want==='fl'?flaszka():srodek(TOWAR.mesh(want));mc.o=g;g.J.hR.add(mc)}}if(mc){if(mk==='cg'){mc.position.set(.012,-.075,.05);mc.rotation.set(.5,Math.PI,0);mc.zar.material.emissiveIntensity=A.zar||0}else{mc.position.set(0,-.075,.045);mc.rotation.set(1.5,0,0)}}};
 U.tick=dt=>{ludzie(dt);if(!A){if(mc)meProp();return}const o=A;o.pt=o.t;o.t+=dt;meProp();const me=H.me();
  if(o.k==='pij'){const pu=!!PUSZ[o.it];zdarz(o,.12,()=>{if(pu)DZ.play('puszka',{v:.9,j:0});else DZ.play('swist1',{v:.2})});zdarz(o,.5,()=>{const u=usta(.3),k=kier();if(pu)FX.piana(u[0],u[1]-.22,u[2],k)});zdarz(o,.5,()=>me.act={k:'pij',t:0});
   zdarz(o,1.12,()=>DZ.play('lyk1',{v:1}));zdarz(o,1.62,()=>DZ.play('lyk2',{v:.9}));zdarz(o,2.02,()=>DZ.play('lyk'+(3+Math.random()*2|0),{v:.9}));zdarz(o,2.5,()=>DZ.play('ulga',{v:.75}));zdarz(o,3,()=>{if(Math.random()<.45)DZ.play('bek',{v:.6})})}
  else{zdarz(o,.05,()=>me.act={k:'pal',t:0});zdarz(o,.35,()=>DZ.play('zapalniczka',{v:.9,j:0}));zdarz(o,1.75,()=>DZ.play('zaciag',{v:.95,j:0}));zdarz(o,2.95,()=>DZ.play('wydech',{v:.8,j:0}));o.zar=o.t<1?0:o.t>1.75&&o.t<2.75?5+Math.sin(o.t*30)*1.2:1.5;
   if(o.t>1&&Math.random()<dt*9){const p=P.third&&mc?mc.zar.getWorldPosition(V):pr&&pr.cg.visible?pr.cg.zar.getWorldPosition(V):null;if(p)FX.dym(p.x,p.y+.01,p.z,{s:.02,v:[0,.22,0],r:.012,rr:.07,l:2.2,a:.32})}
   if(o.t>2.95&&o.t<3.95&&Math.random()<dt*26){const u=usta(.2),k=kier();FX.dym(u[0],u[1]-.03,u[2],{s:.12,v:[k[0]*1.25,.12,k[1]*1.25],r:.04,rr:.28,l:2.2,a:.15,dr:.16})}
   zdarz(o,4.1,()=>{if(Math.random()<.35)DZ.kaszel(0)})}
  if(o.t>=o.D){A=null;meProp()}};
 // ręce i przedmioty w widoku z oczu; zwraca układ ramienia albo null
 const E3=new THREE.Euler(),V3=new THREE.Vector3(),dlon=(x,y,z,rx,ry,rz)=>{V3.set(0,0,-.1).applyEuler(E3.set(rx,ry,rz));return[x-V3.x,y-V3.y,z-V3.z,rx,ry,rz]};
 const ss=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
 U.poza=n=>{if(!A||!pr)return null;const t=A.t;
  if(A.k==='pij'){const m=nacz(A.it),up=ss(.62,1.02,t)*(1-ss(2.3,2.75,t)),lo=ss(0,.3,t)*(1-ss(2.9,3.3,t)),til=-.15+up*(1.15+.75*ss(1.1,2.2,t)),h=m.h/2;if(n==='R'){m.visible=lo>.03&&!P.third;const by=Math.cos(til),bz=Math.sin(til),M=[.004,-.105+.012*Math.sin(t*9)*up,-.15],Q=[M[0],M[1]-by*h,M[2]-bz*h],R=[.085,-.2,-.42],p=R.map((v,i)=>v+(Q[i]-v)*up);p[1]-=(1-lo)*.35;m.position.set(...p);m.rotation.set(til,0,-.12*(1-up));const r=PUSZ[A.it]?.033:.036;return dlon(p[0]+r+.02,p[1]-.012-up*.02,p[2]+.032+up*.01,.35+up*.35,.5+up*.2,-.1+up*.25)}
   const op=ss(.02,.16,t)*(1-ss(.5,.72,t));return dlon(.03-.16*(1-op),-.175-.6*(1-op),-.4,.5,-.75,.2)}
  const c=pr.cg,l=pr.lt,mo=ss(.05,.32,t)*(1-ss(2.7,3,t)),lo=ss(0,.25,t)*(1-ss(4.4,4.9,t)),zp=ss(.18,.4,t)*(1-ss(1.35,1.6,t)),fi=t>.62&&t<1.4;
  if(n==='R'){c.visible=lo>.03&&!P.third;c.zar.material.emissiveIntensity=A.zar||0;const Q=[.012,-.082,-.17],R=[.12,-.17,-.36],p=R.map((v,i)=>v+(Q[i]-v)*mo);p[1]-=(1-lo)*.3;c.position.set(...p);c.rotation.set(.16-.5*(1-mo),-.12-.9*(1-mo),0);return dlon(p[0]+.045,p[1]-.062,p[2]-.07,.55+.1*mo,.85,-.3)}
  l.visible=zp>.03&&!P.third;l.position.set(.0,-.165-(1-zp)*.3,-.268);l.rotation.set(-.1,.5,0);l.fl.forEach((f,i)=>{f.visible=fi;f.scale.y=(i?1:2.6)*(.85+Math.random()*.35);f.rotation.z=Math.sin(T()*23)*.12});return dlon(-.045-.12*(1-zp),-.185-(1-zp)*.35,-.268,.5,-.7,.3)};
 U.chowa=()=>{if(pr&&!A){pr.cg.visible=pr.lt.visible=false;for(const k in pr.cn)pr.cn[k].visible=false}};
 // mieszkańcy: papieros w dłoni przy pozie palenia, dym, odgłosy w zasięgu słuchu
 const ludzie=dt=>{for(const n of G.all()){const g=n.g,d=Math.hypot(g.position.x-P.x,g.position.z-P.z);const pal=(g.pose==='smoke'||g.act&&g.act.k==='smoke')&&d<26&&!g.down;if(pal){if(!n.cgr){n.cgr=papieros();n.cgr.position.set(.012,-.075,.05);n.cgr.rotation.set(.5,Math.PI,0);g.J.hR.add(n.cgr)}n.cgr.visible=true;const q=Math.sin(T()*.5+(g.id0||0)),z=q>.55;n.cgr.zar.material.emissiveIntensity=z?5:1.4;if(d<18&&Math.random()<dt*3.5){n.cgr.zar.getWorldPosition(V);FX.dym(V.x,V.y+.01,V.z,{s:.02,v:[0,.24,0],r:.014,rr:.09,l:2.2,a:.3})}if(n.zq&&!z)n.zw=1.1;n.zq=z;if(n.zw>0){n.zw-=dt;if(d<18&&Math.random()<dt*28){g.J.hd.getWorldPosition(V);const a=g.rotation.y;FX.dym(V.x+Math.sin(a)*.15,V.y+.01,V.z+Math.cos(a)*.15,{s:.1,v:[Math.sin(a)*.8,.12,Math.cos(a)*.8],r:.05,rr:.3,l:2.1,a:.34,dr:.2})}if(n.zw<=0&&d<14&&Math.random()<.22)DZ.kaszel(n.look&&n.look.f,[g.position.x,g.position.z])}}else if(n.cgr)n.cgr.visible=false;
   if(g.act&&(g.act.k==='lyk'||g.act.k==='drink')&&!n.lyS){n.lyS=1;if(d<10){DZ.play('lyk1',{at:[g.position.x,g.position.z],v:.6,max:12,d:.4});DZ.play('ulga',{at:[g.position.x,g.position.z],v:.4,max:12,d:1.5})}}if(!g.act)n.lyS=0}};
 return U}
