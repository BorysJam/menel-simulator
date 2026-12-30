'use strict';
// ---------- latarnie: smuga liczona wzdłuż promienia, poświata wokół oprawy i plama na jezdni ----------
const LAMPA=(()=>{
 const O={},KOL='vec3(1.,.62,.27)';let mv,mh,mp,imv,imh,imp;
 O.build=(st,lamps,h)=>{const n=lamps.length,q=new THREE.Matrix4(),e=new THREE.Quaternion(),V=(x,y,z)=>new THREE.Vector3(x,y,z),L=lamps.map(p=>{const t=h(p[0],p[2]);return[p[0],p[1]+t,p[2],p[1]]});
  // smuga: stożek rysowany od środka, natężenie sumowane krokami od kamery do ścianki
  const g=new THREE.ConeGeometry(.98,1,28,1,false);g.translate(0,-.5,0);
  mv=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,uniforms:{k:{value:0},t:{value:0},mg:{value:0}},
   vertexShader:'varying vec3 w,l;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=p.xyz;l=instanceMatrix[3].xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`uniform float k,t,mg;varying vec3 w,l;float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37.,17.)*i.z;vec4 a=fract(sin(vec4(dot(u,vec2(12.98,78.23)),dot(u+vec2(1.,0.),vec2(12.98,78.23)),dot(u+vec2(0.,1.),vec2(12.98,78.23)),dot(u+vec2(1.,1.),vec2(12.98,78.23))))*4375.85);u+=vec2(37.,17.);vec4 b=fract(sin(vec4(dot(u,vec2(12.98,78.23)),dot(u+vec2(1.,0.),vec2(12.98,78.23)),dot(u+vec2(0.,1.),vec2(12.98,78.23)),dot(u+vec2(1.,1.),vec2(12.98,78.23))))*4375.85);vec4 c=mix(a,b,f.z);return mix(mix(c.x,c.y,f.x),mix(c.z,c.w,f.x),f.y);}
void main(){vec3 r=w-cameraPosition;float e=length(r);r/=e;float s0=max(.3,e-15.),ds=(e-s0)/14.,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),o=0.;
for(int i=0;i<14;i++){vec3 d=cameraPosition+r*(s0+ds*(float(i)+j))-l;float q=dot(d,d),c=-d.y/sqrt(q+1e-4);if(c<.6)continue;float a=smoothstep(.66,.985,c);o+=a*a*smoothstep(0.,8.,s0+ds*(float(i)+j))/(q*.55+.55)*(1.-mg*.75+mg*1.5*n3((d+l)*.55+vec3(t*.35,-t*.12,t*.2)));}
o*=ds*k;o*=smoothstep(.2,2.5,e);gl_FragColor=vec4(${KOL}*o*(1.+.35*o),1.);}`});
  imv=new THREE.InstancedMesh(g,mv,n);L.forEach((p,i)=>{const H=p[3]-.1;imv.setMatrixAt(i,q.compose(V(p[0],p[1]-.02,p[2]),e,V(H,H,H)))});imv.renderOrder=5;
  // poświata: tarcza zwrócona do kamery, z jasnym rdzeniem
  mh=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},s:{value:1}},vertexShader:'uniform float s;varying vec2 u;varying float z;void main(){vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float d=length(p.xyz);u=position.xy;z=d;p.xyz*=max(.2,(d-.5)/d);p.xy+=position.xy*s*(1.05+d*.021);gl_Position=projectionMatrix*p;}',
   fragmentShader:`uniform float k;varying vec2 u;varying float z;void main(){float r=length(u);if(r>1.)discard;float a=atan(u.y,u.x),f=(1.-r)*(1.-r);float c=exp(-r*r*260.)*3.2+exp(-r*13.)*.9+f*f*.12+exp(-r*7.)*pow(abs(cos(a*3.+.5)),36.)*.16;gl_FragColor=vec4(mix(${KOL},vec3(1.,.9,.72),exp(-r*r*120.))*c*k*smoothstep(260.,60.,z),1.);}`});
  imh=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),mh,n);L.forEach((p,i)=>imh.setMatrixAt(i,q.makeTranslation(p[0],p[1]-.05,p[2])));imh.renderOrder=6;
  // plama na ziemi pod lampami, na które nie starcza prawdziwych świateł
  mp=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{k:{value:0},a:{value:[0,1,2,3].map(()=>new THREE.Vector3(9e3,9e3,0))}},vertexShader:'varying vec2 u;varying vec3 c;varying float z;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);u=position.xz;c=instanceMatrix[3].xyz;z=distance(p.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`uniform float k;uniform vec3 a[4];varying vec2 u;varying vec3 c;varying float z;void main(){float r=length(u);if(r>1.)discard;float w=1.;for(int i=0;i<4;i++)if(distance(a[i].xy,c.xz)<.6)w=min(w,1.-a[i].z);float q=r*1.35,f=1./(1.+q*q);f=f*f*smoothstep(1.,.45,r);gl_FragColor=vec4(${KOL}*f*w*k*smoothstep(230.,90.,z),1.);}`});
  const pg=new THREE.PlaneGeometry(2,2);pg.rotateX(-Math.PI/2);imp=new THREE.InstancedMesh(pg,mp,n);L.forEach((p,i)=>{const R=p[3]*1.25;imp.setMatrixAt(i,q.compose(V(p[0],p[1]-p[3]+.045,p[2]),e,V(R,1,R)))});imp.renderOrder=2;
  for(const m of[imv,imh,imp]){m.frustumCulled=false;m.visible=false;st.add(m)}W.stozki=imv;O.im=[imv,imh,imp];W.swLam=O.im};
 O.tick=(ev,wx,wet,T,akt)=>{if(!imv)return;const on=ev>.03;for(const m of O.im)m.visible=on;if(!on)return;const g=wx==='mgla'?1:wx==='ulewa'?.55:wx==='deszcz'?.42:wx==='snieg'?.5:.07+wet*.1;mv.uniforms.k.value=ev*(.12+g*.72);mv.uniforms.mg.value=wx==='mgla'?.9:.45;mv.uniforms.t.value=T;mh.uniforms.k.value=ev*(.75+g*.5);mh.uniforms.s.value=.8+g*.9;mp.uniforms.k.value=ev*.2;const a=mp.uniforms.a.value;for(let i=0;i<4;i++){const q=akt[i];q?a[i].set(q[0],q[1],q[2]):a[i].set(9e3,9e3,0)}};
 return O})();
