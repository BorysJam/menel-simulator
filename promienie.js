'use strict';
// ---------- śledzenie promieni: odbicia, światło odbite od ścian, smugi słońca, miękkie cienie ----------
// Wszystko liczy zwykły shader na tym, co widać na ekranie, w mapach cienia i w sondzie otoczenia. Nie wymaga karty RTX.
const PROM={on:0,lv:0,
 // ---- podmiana cieni w three.js: im dalej od przedmiotu, tym cień bardziej miękki ----
 chunks(q){if(!q||PROM.on)return;PROM.on=1;const C=THREE.ShaderChunk,A=q>1?12:8,F=q>1?22:14;
  const s=C.shadowmap_pars_fragment,i=s.indexOf('float getShadow('),j=s.indexOf('vec2 cubeToUV');
  C.shadowmap_pars_fragment=s.slice(0,i)+`
vec2 pcGz=vec2(0.);
float smD(sampler2D m,vec2 u){return unpackRGBAToDepth(textureLod(m,u,0.));}
vec2 vogel(int i,float n,float a){float r=sqrt((float(i)+.5)/n),t=float(i)*2.399963+a;return vec2(cos(t),sin(t))*r;}
float getShadow(sampler2D sm,vec2 size,float bias,float rad,vec4 sc){
 sc.xyz/=sc.w;
 if(sc.x<0.||sc.x>1.||sc.y<0.||sc.y>1.||sc.z>1.)return 1.;
 sc.z+=bias;float an=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),tx=1./size.x,s=0.;
 if(rad<=0.){float r=max(1.,-rad)*tx;for(int i=0;i<8;i++)s+=step(sc.z,smD(sm,sc.xy+vogel(i,8.,an)*r));return s*.125;}
 vec2 gz=pcGz;
 float mx=rad*.085,b=0.,nb=0.;{float z=smD(sm,sc.xy);if(z<sc.z){b=z*2.;nb=2.;}}
 for(int i=0;i<${A};i++){vec2 o=vogel(i,${A}.,an)*mx;float z=smD(sm,sc.xy+o);if(z<sc.z+min(dot(o,gz),0.)){b+=z;nb+=1.;}}
 if(nb<.5)return 1.;
 float r=clamp((sc.z-b/nb)*rad,1.25*tx,mx);
 for(int i=0;i<${F};i++){vec2 o=vogel(i,${F}.,an)*r;s+=step(sc.z+min(dot(o,gz),0.),smD(sm,sc.xy+o));}
 return s/${F}.;}
`+s.slice(j);
  C.lights_fragment_begin=C.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )',`#if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS == 2 ) && defined( RE_Direct )
 {DirectionalLight dl=directionalLights[0];getDirectionalLightInfo(dl,directLight);
 {vec3 dx=dFdx(vDirectionalShadowCoord[0].xyz),dy=dFdy(vDirectionalShadowCoord[0].xyz);float det=dx.x*dy.y-dx.y*dy.x;pcGz=abs(det)>1e-13?clamp(vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/det,-1.4,1.4):vec2(0.);}
 if(receiveShadow){vec2 q=abs(vDirectionalShadowCoord[0].xy-.5);float w=smoothstep(.42,.49,max(q.x,q.y)),s=1.;
  if(w<1.)s=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
  if(w>0.)s=mix(s,getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]),w);
  directLight.color*=s;}
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`);
  // gładkość powierzchni zapisana w kanale alfa obrazu HDR; na ekranie i w ikonach (TONE_MAPPING) nic się nie zmienia
  C.dithering_fragment+=`
#if defined( OPAQUE ) && defined( STANDARD ) && ! defined( TONE_MAPPING )
gl_FragColor.a=clamp(roughnessFactor*1.25,.03,1.);
#endif`},
 // ---- przebiegi na ekranie ----
 make(R,q,k){const{mat,draw,rt,B,LZ,HF,tg}=k,n=q>1?30:18,g=q>1?14:9,vo=q>1?16:9,V2=()=>new THREE.Vector2(),M4=()=>new THREE.Matrix4();
  const PP=LZ+`uniform sampler2D d;uniform vec2 tn,px;uniform float fr;vec3 P(vec2 u){float z=lz(textureLod(d,u,0.).x);return vec3((u*2.-1.)*tn*z,-z);}
float ig(float o){return fract(52.9829*fract(dot(gl_FragCoord.xy+5.588*o,vec2(.06711,.00584))));}
vec3 NN(vec3 p){vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,e=p-P(v-vec2(0.,px.y));return normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));}
vec2 U(vec3 q){return q.xy/(-q.z*tn)*.5+.5;}`;
  const ssr=mat(PP+`uniform sampler2D t,b0,b1,b2;uniform mat4 cw;uniform float rip,T,kb;
void main(){gl_FragColor=vec4(0.);float dd=textureLod(d,v,0.).x,s=1.-textureLod(t,v,0.).a;if(dd>.99999||s<.05)return;vec3 p=P(v);if(p.z<-110.)return;
vec3 n=NN(p),V=normalize(p),wn=mat3(cw)*n;if(dot(n,V)>0.)return;
if(wn.y>.93){vec3 w=(cw*vec4(p,1.)).xyz;vec2 r=vec2(sin(w.x*6.1+T*1.7+sin(w.z*4.3)),sin(w.z*7.3-T*1.4+sin(w.x*5.1)))+.7*vec2(sin(w.z*23.+T*5.+w.x*17.),sin(w.x*27.-T*4.6-w.z*13.));n=normalize(n+transpose(mat3(cw))*vec3(r.x,0.,r.y)*rip);}
float j=ig(fr),j2=fract(j*7.31+.41),ro=1.-s;n=normalize(n+(vec3(j,j2,fract(j*3.7+j2))-.5)*ro*.16);
float nv=max(dot(n,-V),0.),F=.05+.17*s*s+.78*pow(max(0.,1.-nv),3.6),W=F*s*mix(.6,1.,s);W=min(W*kb,.92);if(W<.012)return;
vec3 r=reflect(V,n),o=p+n*(.015-p.z*.003);float L=70.;if(r.z>0.)L=min(L,(-o.z-.13)/r.z);if(L<.05)return;vec3 e=o+r*L;vec2 u0=U(o),u1=U(e),du=u1-u0;
float cl=1.;if(du.x>0.)cl=min(cl,(1.-u0.x)/du.x);else if(du.x<0.)cl=min(cl,-u0.x/du.x);if(du.y>0.)cl=min(cl,(1.-u0.y)/du.y);else if(du.y<0.)cl=min(cl,-u0.y/du.y);cl=clamp(cl,0.,1.);
float k0=-1./o.z,k1=-1./e.z,pt=0.,pz=-o.z,ht=-1.;
for(int i=0;i<${n};i++){float a=(float(i)+j)/${n}.,q=cl*a*sqrt(a),z=1./mix(k0,k1,q),sz=lz(textureLod(d,u0+du*q,0.).x),g=z-sz;
 if(g>0.&&g<max(.22+z*.012,abs(z-pz)*1.6)){float lo=pt,hi=q;for(int m=0;m<5;m++){float c=(lo+hi)*.5,zz=1./mix(k0,k1,c);if(zz>lz(textureLod(d,u0+du*c,0.).x))hi=c;else lo=c;}ht=hi;break;}pt=q;pz=z;}
if(ht<0.)return;vec2 u=u0+du*ht;float hd=textureLod(d,u,0.).x;if(hd>.99999)return;float hz=1./mix(k0,k1,ht);if(abs(hz-lz(hd))>.5+hz*.03)return;
float len=abs(hz+o.z)+length(u-u0)*hz*2.*tn.x,br=clamp(ro*ro*len*22./max(hz,1.)+ro*1.4,0.,3.);
vec3 c=br<1.?mix(textureLod(t,u,0.).rgb,textureLod(b0,u,0.).rgb,br):br<2.?mix(textureLod(b0,u,0.).rgb,textureLod(b1,u,0.).rgb,br-1.):mix(textureLod(b1,u,0.).rgb,textureLod(b2,u,0.).rgb,br-2.);
vec2 eg=smoothstep(vec2(0.),vec2(.09,.07),u)*smoothstep(vec2(0.),vec2(.09,.07),1.-u);float cf=eg.x*eg.y*smoothstep(110.,70.,-p.z)*smoothstep(1.,.8,ht/max(cl,.001)*step(.999,cl));
gl_FragColor=vec4(min(c,vec3(9.)),1.)*W*cf;}`,{t:rt.texture,d:rt.depthTexture,b0:B[0].texture,b1:B[1].texture,b2:B[2].texture,tn:V2(),px:V2(),nf:V2(),cw:M4(),fr:0,rip:.01,T:0,kb:1});
  const gi=mat(PP+`uniform sampler2D c,s0,s1;uniform mat4 m0,m1;uniform vec3 sd;uniform float vk,gk;
#include <packing>
float lit(vec3 q){vec3 a=(m0*vec4(q,1.)).xyz;if(all(lessThan(abs(a.xy-.5),vec2(.49))))return step(a.z-.0015,unpackRGBAToDepth(textureLod(s0,a.xy,0.)));a=(m1*vec4(q,1.)).xyz;if(all(lessThan(abs(a.xy-.5),vec2(.49))))return step(a.z-.004,unpackRGBAToDepth(textureLod(s1,a.xy,0.)));return 1.;}
void main(){float dd=textureLod(d,v,0.).x,j=ig(fr);vec3 p=P(v),o=vec3(0.);float vv=0.;
if(gk>0.&&dd<.99999&&p.z>-70.){vec3 n=NN(p);float an=j*6.2832,R=3.2;vec2 rd=min(vec2(R)/(tn*-p.z)*.5,vec2(.24));
 for(int i=0;i<${g};i++){float f=(float(i)+fract(j*5.3))/${g}.,t=an+float(i)*2.399963;vec2 u=v+vec2(cos(t),sin(t))*rd*(f*.94+.06);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 w=P(u)-p;float l=length(w)+1e-3;if(l>R*2.2)continue;o+=min(textureLod(c,u,0.).rgb,vec3(5.))*max(0.,dot(w,n)/l-.05)*(1./(1.+l*l*.35));}
 o*=3.1/${g}.*smoothstep(70.,45.,-p.z);}
if(vk>0.){float L=min(length(p),75.);vec3 r=normalize(p);for(int i=0;i<${vo};i++){float f=(float(i)+j)/${vo}.;vv+=lit(r*L*f);}float ct=max(dot(r,sd),0.),ph=.18+.55*pow(ct,3.)+1.1*pow(ct,14.);vv*=ph*(1.-exp(-L*.028))/${vo}.;}
gl_FragColor=vec4(o,vv);}`,{c:B[1].texture,d:rt.depthTexture,s0:null,s1:null,m0:M4(),m1:M4(),sd:new THREE.Vector3(),vk:0,gk:1,tn:V2(),px:V2(),nf:V2(),fr:0});
  // uśrednianie w czasie: poprzednia klatka przeniesiona na nowe miejsce i przycięta do sąsiadów
  const tmp=mat(LZ+`uniform sampler2D d,c,h;uniform vec2 tn,qx;uniform mat4 pm;uniform float k,w;
void main(){vec4 a=textureLod(c,v,0.),m=a,m2=a*a;for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 o=sign(floor(vec2(cos(t),sin(t))*1.42+.5));vec4 b=textureLod(c,v+o*qx*w,0.);m+=b;m2+=b*b;}m/=9.;vec4 sg=sqrt(max(m2/9.-m*m,0.))*1.4+.002;
float z=min(lz(textureLod(d,v,0.).x),400.);vec4 q=pm*vec4((v*2.-1.)*tn*z,-z,1.);vec2 u=q.xy/q.w*.5+.5;float ok=k*step(0.,u.x)*step(0.,u.y)*step(u.x,1.)*step(u.y,1.)*step(0.,q.w);
gl_FragColor=mix(mix(a,m,.35),clamp(textureLod(h,clamp(u,0.,1.),0.),m-sg,m+sg),ok);}`,{d:rt.depthTexture,c:null,h:null,tn:V2(),qx:V2(),nf:V2(),pm:M4(),k:.88,w:1});
  const blr=mat(LZ+`uniform sampler2D d,c;uniform vec2 px;void main(){float z=lz(textureLod(d,v,0.).x),w=0.;vec4 s=vec4(0.);for(int i=-2;i<3;i++)for(int j=-2;j<3;j++){vec2 u=v+px*vec2(float(i),float(j))*1.7;float k=exp(-abs(lz(textureLod(d,u,0.).x)-z)*5./max(1.,z*.2)-float(i*i+j*j)*.13);s+=textureLod(c,u,0.)*k;w+=k;}gl_FragColor=s/w;}`,{d:rt.depthTexture,c:null,px:V2(),nf:V2()});
  const mix=mat(LZ+`uniform sampler2D t,d,g,r;uniform vec2 px;uniform vec3 sc;uniform float gk;
void main(){vec4 c=textureLod(t,v,0.);float dd=textureLod(d,v,0.).x,z=lz(dd),w=1e-4;vec4 G=vec4(0.),S=vec4(0.);for(int i=0;i<4;i++){vec2 u=v+px*(i==0?vec2(-1.,-1.):i==1?vec2(1.,-1.):i==2?vec2(-1.,1.):vec2(1.,1.));float k=exp(-abs(lz(textureLod(d,u,0.).x)-z)*8./max(1.,z*.2))+1e-3;G+=textureLod(g,u,0.)*k;S+=textureLod(r,u,0.)*k;w+=k;}G/=w;S/=w;S*=step(.05,1.-c.a);
float l=dot(c.rgb,vec3(.2126,.7152,.0722));vec3 al=c.rgb/(max(c.r,max(c.g,c.b))+.1);al=clamp(mix(vec3(dot(al,vec3(.333))),al,.6),0.,1.);
if(dd<.99999)c.rgb+=G.rgb*al*gk/(1.+l*3.5);c.rgb=c.rgb*(1.-min(S.a,1.))+S.rgb;c.rgb+=sc*G.a;gl_FragColor=vec4(c.rgb,1.);}`,{t:rt.texture,d:rt.depthTexture,g:null,r:null,px:V2(),nf:V2(),sc:new THREE.Vector3(),gk:1});
  const T=[0,1,2,3,4,5,6].map(()=>tg(HF)),out=tg(HF),blk=new THREE.DataTexture(new Uint8Array(4),1,1);blk.needsUpdate=true;let W=0,H=0,i=0,has=0,f=0;const pv=M4(),cur=M4(),v=new THREE.Vector3();
  return{out,rs(){has=0},size(w,h){W=w;H=h;has=0;out.setSize(w,h);T.forEach(b=>b.setSize(Math.max(2,w>>1),Math.max(2,h>>1)))},
   run(cam,th,nf,L,sun,far,TT){f=(f+1)%64;const lv=PROM.lv,all=[ssr,gi,tmp,blr,mix];for(const m of all){m.uniforms.nf.value.set(...nf);if(m.uniforms.tn)m.uniforms.tn.value.set(th*cam.aspect,th)}
    for(const m of[ssr,gi,mix])m.uniforms.px.value.set(1/W,1/H);blr.uniforms.px.value.set(2/W,2/H);tmp.uniforms.qx.value.set(2/W,2/H);
    ssr.uniforms.fr.value=gi.uniforms.fr.value=f;ssr.uniforms.T.value=TT%600;ssr.uniforms.kb.value=1.1+.75*(L.nt||0);ssr.uniforms.rip.value=.004+.02*(L.r||0);ssr.uniforms.cw.value.copy(cam.matrixWorld);
    const g=gi.uniforms;g.gk.value=lv>1?1:0;const sh=sun&&sun.shadow.map&&far&&far.shadow.map&&L.v>.001;g.vk.value=sh?1:0;g.s0.value=sh?sun.shadow.map.texture:blk;g.s1.value=sh?far.shadow.map.texture:blk;if(sh){g.m0.value.multiplyMatrices(sun.shadow.matrix,cam.matrixWorld);g.m1.value.multiplyMatrices(far.shadow.matrix,cam.matrixWorld)}g.sd.value.copy(L.d).transformDirection(cam.matrixWorldInverse);
    cur.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const t=tmp.uniforms;t.pm.value.multiplyMatrices(pv,cam.matrixWorld);t.k.value=has?.88:0;const a=i,b=1-i;i=b;
    draw(ssr,T[4]);t.w.value=1;t.c.value=T[4].texture;t.h.value=T[a].texture;draw(tmp,T[b]);
    draw(gi,T[4]);t.w.value=2;t.c.value=T[4].texture;t.h.value=T[2+a].texture;draw(tmp,T[2+b]);
    blr.uniforms.c.value=T[2+b].texture;draw(blr,T[5]);const m=mix.uniforms;m.g.value=T[5].texture;m.r.value=T[b].texture;m.gk.value=L.k??1;m.sc.value.set(L.c.r,L.c.g,L.c.b).multiplyScalar(sh?L.v:0);draw(mix,out);pv.copy(cur);has=1;return out}}},
 // ---- sonda: prawdziwe otoczenie w szybach, lakierze aut i kałużach poza kadrem ----
 probe(R,scene,pm,q){const rt=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:false}),cc=new THREE.CubeCamera(.35,1500,rt);cc.coordinateSystem=R.coordinateSystem;cc.updateCoordinateSystem();let f=-1,env=null,at=[1e9,0],tm=-1e9,ls=0,fr=0,kx=null;const seen=new Set();
  const put=()=>scene.traverse(o=>{const m=o.material;if(m)for(const a of Array.isArray(m)?m:[m])if(a.isMeshStandardMaterial&&a.roughness<=.42&&!seen.has(a)){seen.add(a);a.envMap=env.texture;a.needsUpdate=true}});
  return{off(){if(!seen.size)return;seen.forEach(m=>{m.envMap=null;m.needsUpdate=true});seen.clear();f=-1;tm=-1e9;kx=null},tick(T,x,y,z,key,hide){fr++;if(f<0){if(env&&fr%90===0)put();const mv=Math.hypot(x-at[0],z-at[1]);if(!(key!==kx||(mv>(q>1?11:18)&&T-tm>3)||T-tm>14))return;f=0;at=[x,z];tm=T;kx=key;cc.position.set(x,y,z);cc.updateMatrixWorld(true)}
   if(fr%2)return;const vs=hide.filter(o=>o&&o.visible);vs.forEach(o=>o.visible=false);const old=R.getRenderTarget();const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt,f);R.render(scene,cc.children[f]);R.setRenderTarget(old);R.shadowMap.autoUpdate=au;vs.forEach(o=>o.visible=true);
   if(++f>5){f=-1;env=pm.fromCubemap(rt.texture,env);put()}}}}};
