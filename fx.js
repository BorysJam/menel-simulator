'use strict';
// ---------- cząstki: dym, kurz, iskry, krople, gwiazdki uderzeń ----------
const FX={};
FX.init=(scene,q)=>{
 const N=[160,280,420][q],pos=new Float32Array(N*3),col=new Float32Array(N*3),dat=new Float32Array(N*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('col',new THREE.BufferAttribute(col,3));g.setAttribute('dat',new THREE.BufferAttribute(dat,3));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:`attribute vec3 col,dat;varying vec3 c;varying vec2 d;uniform float h;void main(){c=col;d=dat.yz;vec4 p=vec4(position,1.);if(p.x>-24.&&p.x<12.5&&p.z>-10.&&p.z<14.-p.x*.4)p.y-=.55;p=viewMatrix*p;gl_Position=projectionMatrix*p;float w=-p.z;gl_PointSize=min(dat.z>.5&&dat.z<1.5?h*.016:h*.55,dat.x*h*projectionMatrix[1][1]/max(.05,w));if(dat.z<.5)d.x*=smoothstep(.12,.75,w);}`,
  fragmentShader:`varying vec3 c;varying vec2 d;float n(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n(i),n(i+vec2(1,0)),f.x),mix(n(i+vec2(0,1)),n(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),a;if(d.y<.5){float k=s(q*2.2+c.r*9.+d.x*3.)*.6+s(q*5.+c.g*17.)*.4;a=smoothstep(1.,.1,r+(k-.5)*.7)*d.x;}else if(d.y<1.5){a=smoothstep(1.,.35,r)*d.x;}else{float t=atan(q.y,q.x);a=smoothstep(1.,.0,r*(1.25+.9*cos(t*8.)))*d.x;}
  if(a<.004)discard;gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const P=new THREE.Points(g,m);P.frustumCulled=false;P.renderOrder=6;scene.add(P);const L=Array.from({length:N},()=>({l:0}));let at=0;FX.L=L;FX.m=m;
 // o: x y z, v [vx,vy,vz], rozrzut s, r rozmiar, rr wzrost, l życie, g grawitacja, c kolor, a krycie, k rodzaj 0 dym 1 kropla 2 błysk
 FX.add=o=>{const p=L[at++%N];p.x=o.x;p.y=o.y;p.z=o.z;const s=o.s||0,R=()=>(Math.random()-.5)*2*s;p.vx=(o.v?o.v[0]:0)+R();p.vy=(o.v?o.v[1]:0)+R();p.vz=(o.v?o.v[2]:0)+R();p.r=(o.r||.05)*(.75+Math.random()*.5);p.rr=o.rr||0;p.l=p.L=(o.l||.6)*(.75+Math.random()*.5);p.g=o.g||0;p.dr=o.dr??.4;p.a=o.a??1;p.k=o.k||0;const c=o.c||[1,1,1];p.c=c.map(v=>v*(.92+Math.random()*.16))};
 FX.many=(n,o)=>{n=Math.ceil(n*[.5,.8,1][q]);while(n--)FX.add(o)};
 FX.tick=(dt,h)=>{m.uniforms.h.value=h;let any=0;for(let i=0;i<N;i++){const p=L[i];if(p.l<=0){dat[i*3+1]=0;dat[i*3]=0;continue}any=1;p.l-=dt;const u=Math.max(0,p.l/p.L),f=Math.pow(p.dr,dt);p.vx*=f;p.vz*=f;p.vy=p.vy*(p.g?1:f)-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.02&&p.g){p.y=.02;p.vy*=-.25;p.vx*=.5;p.vz*=.5}p.r+=p.rr*dt;pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;col.set(p.c,i*3);dat[i*3]=p.r;dat[i*3+1]=p.a*(p.k===2?u:p.k===0?Math.min(1,(1-u)*6)*Math.sqrt(u):Math.min(1,u*2));dat[i*3+2]=p.k}P.visible=!!any;if(any){g.attributes.position.needsUpdate=g.attributes.col.needsUpdate=g.attributes.dat.needsUpdate=true}};
 FX.cios=(x,y,z,big)=>{FX.add({x,y,z,r:big?.4:.22,rr:big?2.2:1.3,l:.1,k:2,c:[2.4,2.1,1.5],a:.75});FX.many(big?12:6,{x,y,z,s:big?2.6:1.7,v:[0,1,0],r:.035,l:.45,g:7,k:1,c:[.95,.93,.88],a:.8});if(big)FX.many(3,{x,y,z,s:1.6,v:[0,.8,0],r:.045,l:.5,g:8,k:1,c:[.5,.03,.03],a:.9})};
 FX.kurz=(x,z,n=6,c=[.55,.5,.42])=>FX.many(n,{x,y:.08,z,s:.9,v:[0,.5,0],r:.28,rr:.7,l:.9,k:0,c,a:.42});
 FX.dym=(x,y,z,o={})=>FX.add({x,y,z,s:.05,v:[0,.3,0],r:.05,rr:.22,l:1.8,k:0,c:[.74,.76,.8],a:.3,dr:.35,...o});
 FX.piana=(x,y,z,f)=>FX.many(16,{x,y,z,s:.45,v:[f[0]*.7,1.1,f[1]*.7],r:.012,l:.45,g:6,k:1,c:[1.1,1.05,.9],a:.9});
};
