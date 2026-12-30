'use strict';
// ---------- spadek terenu: plac przed sklepem leży niżej niż ulica, dlatego schodzi się na niego po schodkach ----------
// Cała gra liczy na płasko, a obraz obniża shader: każdy wierzchołek w świecie dostaje tę samą poprawkę wysokości co kamera.
const TER=(()=>{const D=.55,// linie [punkt x, punkt z, normalna do środka x, z, odsunięcie, szerokość zbocza]
 L=[[2,13,-.522,-.853,.35,1.7],[-7.2,17.2,.295,-.955,0,2],[13.4,2.6,-.885,.465,.2,5],[13.4,2.6,-.873,-.489,.2,4],[0,-10.9,0,1,0,2.3],[-24.6,0,1,0,0,4]];
 const h=(x,z)=>{let m=1;for(const[a,b,c,d,o,w]of L){let t=((x-a)*c+(z-b)*d-o)/w;if(t<=0)return 0;if(t<1){t=t*t*(3-2*t);if(t<m)m=t}}return-D*m};
 const f=v=>v.toFixed(3),C=THREE.ShaderChunk;
 C.common+=`
#ifndef TEREN
#define TEREN
float teren(vec2 p){float m=1.;${L.map(([a,b,c,d,o,w])=>`m=min(m,smoothstep(0.,1.,((p.x-(${f(a)}))*(${f(c)})+(p.y-(${f(b)}))*(${f(d)})-(${f(o)}))/${f(w)}));`).join('')}return-${f(D)}*m;}
#endif`;
 // tylko scena gry ma mgłę; mapy cienia mają DEPTH_PACKING. Ikony przedmiotów zostają bez zmian.
 const W=`#if defined(USE_FOG)||defined(DEPTH_PACKING)`;
 C.project_vertex=C.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',`${W}
	mvPosition = modelMatrix * mvPosition; mvPosition.y += teren( mvPosition.xz ); mvPosition = viewMatrix * mvPosition;
#else
	mvPosition = modelViewMatrix * mvPosition;
#endif`);
 C.worldpos_vertex=C.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;',`worldPosition = modelMatrix * worldPosition;
#if defined(USE_FOG)
	worldPosition.y += teren( worldPosition.xz );
#endif`);
 const S=THREE.ShaderLib.sprite;S.vertexShader=S.vertexShader.replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );',`vec4 mvPosition = modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
#ifdef USE_FOG
	mvPosition.y += teren( mvPosition.xz );
#endif
	mvPosition = viewMatrix * mvPosition;`);
 /** Dzieli trójkąty tak, żeby zgięcie na zboczu było gładkie. */
 const tnij=k=>{for(const id in k){const g=k[id],I=g.i,out=[];let zm=0;const P=g.p,mid=(a,b)=>{const n=P.length/3;for(const[A,s]of[[g.p,3],[g.n,3],[g.u,2],[g.c,3]])for(let j=0;j<s;j++)A.push((A[a*s+j]+A[b*s+j])/2);return n};
  const q=(a,b,c,d)=>{if(d<9){let be=.006,e=-1;const v=[a,b,c];for(let i=0;i<3;i++){const A=v[i],B=v[(i+1)%3],x0=P[A*3],z0=P[A*3+2],x1=P[B*3],z1=P[B*3+2],l=Math.hypot(x1-x0,z1-z0);if(l<.35)continue;let r=0;for(const t of l>4?[.15,.3,.5,.7,.85]:[.25,.5,.75])r=Math.max(r,Math.abs(h(x0+(x1-x0)*t,z0+(z1-z0)*t)-h(x0,z0)*(1-t)-h(x1,z1)*t));if(r>.006&&r*l>be){be=r*l;e=i}}if(e<0&&d<6){const X=(P[a*3]+P[b*3]+P[c*3])/3,Z=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3;if(Math.abs(h(X,Z)-(h(P[a*3],P[a*3+2])+h(P[b*3],P[b*3+2])+h(P[c*3],P[c*3+2]))/3)>.02)e=0}if(e>=0){zm=1;const A=v[e],B=v[(e+1)%3],E=v[(e+2)%3],m=mid(A,B);q(A,m,E,d+1);q(m,B,E,d+1);return}}out.push(a,b,c)};
  for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],x0=Math.min(P[a*3],P[b*3],P[c*3]),x1=Math.max(P[a*3],P[b*3],P[c*3]),z0=Math.min(P[a*3+2],P[b*3+2],P[c*3+2]),z1=Math.max(P[a*3+2],P[b*3+2],P[c*3+2]);if(x1<-26||x0>15||z1<-12||z0>19)out.push(a,b,c);else q(a,b,c,0)}
  if(zm)g.i=out}};
 /** Dla rzeczy, które na zboczu mają zostać poziome (stopnie): odejmuje spadek z góry. */
 const poziom=k=>{for(const id in k){const p=k[id].p;for(let i=0;i<p.length;i+=3)p[i+1]-=h(p[i],p[i+2])}};
 const siatka=()=>{const os=(a,b,s)=>{const r=[-700];for(let v=a;v<=b+1e-6;v+=s)r.push(v);r.push(700);return r},X=os(-26,15,.5),Z=os(-12,19,.5),p=[],n=[],u=[],ix=[];for(const z of Z)for(const x of X){p.push(x,0,z);n.push(0,1,0);u.push((x+700)/1400,1-(z+700)/1400)}for(let j=0;j<Z.length-1;j++)for(let i=0;i<X.length-1;i++){const a=j*X.length+i,b=a+X.length;ix.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g};
 return{h,D,tnij,poziom,siatka}})();
