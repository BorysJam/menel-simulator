'use strict';
// ---------- upojenie: podwójny obraz, smugi, falowanie, zwolnienia czasu, ciężkie powieki, przytłumiony dźwięk ----------
const DRUNK={v:0,slow:1,cap:0,capT:14,blink:0,blT:9,hik:12,roll:0,foc:0,seen:0};
DRUNK.tick=(dt,H)=>{const{S,P,opt,RM,modal,beep}=H,s=S(),D=DRUNK,pow=opt.dr??1,p=s?Math.max(0,(s.pro||0)-.25):0,tg=s&&!s.det?Math.min(1,p/2.35)*pow:s?Math.min(.35,p/4)*pow:0;D.v+=(tg-D.v)*Math.min(1,dt*(tg>D.v?.55:.9));if(D.v<.004)D.v=0;const v=D.v;
 // zwolnienia: co kilkanaście sekund świat na chwilę gęstnieje
 if(v>.32&&!modal()&&!RM){D.capT-=dt;if(D.capT<0){D.cap=1.6+v*1.8;D.capT=11+Math.random()*(20-v*9);H.G.toast&&!D.seen&&(D.seen=1,H.G.toast('Świat zwalnia. To nie świat, to piwo','beer'))}}D.cap=Math.max(0,D.cap-dt);const q=D.cap>0&&!modal()&&!H.life.F()?1:0;D.k=(D.k||0)+(q-(D.k||0))*Math.min(1,dt*2.6);D.slow=1-.55*D.k*Math.min(1,v*1.5);
 // oko nie łapie ostrości
 D.t=(D.t||0)+dt;D.foc=Math.max(0,Math.sin(D.t*.41)*Math.sin(D.t*.173+1.3))*v+D.k*.5*v;D.hitT=Math.max(0,(D.hitT||0)-dt*.5);
 // powieki i czkawka
 const e=document.getElementById('lid');if(v>.55&&!modal()){D.blT-=dt;if(D.blT<0){D.blT=5+Math.random()*9/v*.7;D.blink=.5+v*.45}}D.blink=Math.max(0,D.blink-dt);if(e){const o=v>.5&&!RM?Math.min(1,D.blink*2.6)*Math.min(1,v*1.2)+Math.max(0,v-.72)*.5:0;if(Math.abs((D.lo||0)-o)>.01||o===0&&D.lo){D.lo=o;e.style.setProperty('--l',o.toFixed(3))}}
 if(v>.28&&!modal()){D.hik-=dt;if(D.hik<0){D.hik=9+Math.random()*20;beep(300,.09,.16,'triangle',0,620);beep(170,.05,.1,'triangle',.09,120);if(!RM){P.dip=(P.dip||0)+.05;H.life.shk=Math.max(H.life.shk||0,.18)}}}
 // dźwięk jak spod wody
 const f=H.filter();if(f){const hz=v>.12?Math.max(520,9500*Math.pow(1-v*.72,2.4)*(1-.6*D.k)):21000;if(Math.abs((D.hz||0)-hz)>60){D.hz=hz;f.frequency.setTargetAtTime(hz,f.context.currentTime,.25)}}
 return D.slow};
// nogi: poprawka prędkości, którą dostaje gracz
DRUNK.walk=(T,sp)=>{const v=DRUNK.v;if(v<.12)return[0,0];const k=(v-.1)*Math.min(1,sp/2);return[(Math.sin(T*.83)+Math.sin(T*1.37+1.1)*.7)*k*1.15,Math.sin(T*.61+2)*k*.35]};
// kamera: kołysanie z opóźnieniem
DRUNK.cam=(cam,T,RM,mv)=>{const v=DRUNK.v;if(v<.02)return;if(RM)return;const a=v*(1+.35*mv);cam.rotation.z+=Math.sin(T*.62)*a*.085+Math.sin(T*1.31)*a*.03;cam.rotation.x+=Math.sin(T*.47+1)*a*.045;cam.rotation.y+=Math.sin(T*.39)*a*.06;cam.position.y+=Math.sin(T*.9)*v*.035-DRUNK.k*.05*v;const x=Math.sin(T*.55)*v*.09;cam.position.x+=Math.cos(cam.rotation.y)*x;cam.position.z-=Math.sin(cam.rotation.y)*x};
/* shader: wspólny dla pełnego obrazu i trybu oszczędnego */
DRUNK.glsl=`uniform float dr,dT,dF,dK;uniform sampler2D dP;uniform float dA;
vec3 tx(sampler2D s,vec2 u){vec3 c=texture2D(s,u).rgb;return c.r>=0.&&c.g>=0.&&c.b>=0.&&c.r<9e3&&c.g<9e3&&c.b<9e3?min(c,vec3(26.)):vec3(1.4);}
vec3 drk(sampler2D t,vec2 v){vec2 c=v-.5;float r=dot(c,c);vec2 w=v+vec2(sin(v.y*7.+dT*1.25)*.0062+sin(v.y*17.-dT*.9)*.0022,cos(v.x*6.+dT*1.05)*.0058)*dr;w=.5+(w-.5)*(1.-.035*dr*(1.+.6*sin(dT*.7)));
 vec2 o=vec2(cos(dT*.43),.35*sin(dT*.61))*(.004+.021*(.55+.45*sin(dT*.37)))*dr*(1.+dK*.8);float ca=(.0016+.012*r)*dr;vec3 s=vec3(0.);float n=0.;
 for(int i=0;i<9;i++){float f=float(i)/8.;vec2 z=(w-.5)*(1.-f*(.03+.085*r*4.)*(.1*dr+.5*dr*dr+dF*.8+dK*.5))+.5;vec3 q=vec3(tx(t,z+c*ca+o).r,tx(t,z+o).g,tx(t,z-c*ca+o).b);vec3 p=vec3(tx(t,z+c*ca-o).r,tx(t,z-o).g,tx(t,z-c*ca-o).b);float k=1.-f*.55;s+=mix(q,p,.42+.08*sin(dT*.5))*k;n+=k;}s/=n;
 if(dF>.05){vec3 b=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;b+=tx(t,w+vec2(cos(a),sin(a))*.0085*dF*vec2(.6,1.));}s=mix(s,b/8.,min(.75,dF));}
 vec3 pv=tx(dP,v+c*.004*dr);if(!(pv.r+pv.g+pv.b>=0.))pv=s;s=mix(s,pv,dA);s*=1.-r*dr*(.95+.35*sin(dT*1.6));float l=dot(s,vec3(.3,.59,.11));s=mix(s,max(mix(vec3(l),s,1.22),vec3(0.))*vec3(1.05,1.,.93),dr*.6);if(!(s.r>=0.)||!(s.g>=0.)||!(s.b>=0.)||s.r+s.g+s.b>400.)s=vec3(0.02);return s;}`;
DRUNK.uni=()=>({dr:{value:0},dT:{value:0},dF:{value:0},dK:{value:0},dP:{value:null},dA:{value:0}});
DRUNK.set=(u,T,RM,prev,has)=>{const v=DRUNK.v;u.dr.value=RM?v*.25:v;u.dT.value=RM?1.5:T;u.dF.value=RM?0:DRUNK.foc;u.dK.value=RM?0:DRUNK.k||0;u.dP.value=prev;u.dA.value=has?Math.min(.8,(RM?.0:.34+.4*DRUNK.k)*Math.min(1,v*1.7)):0};
/* tryb oszczędny (telefon bez pełnego obrazu): jeden dodatkowy przebieg, tylko gdy jest po co */
function makeLite(R){const gl=R.getContext();if(!R.capabilities.isWebGL2||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;const HF={type:THREE.HalfFloatType,generateMipmaps:false},rt=new THREE.WebGLRenderTarget(4,4,{...HF,samples:2}),H=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{...HF,depthBuffer:false})),sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),g=new THREE.PlaneGeometry(2,2),vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',m=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;'+DRUNK.glsl+'void main(){gl_FragColor=vec4(drk(t,v),1.);}',uniforms:{t:{value:null},...DRUNK.uni()},depthTest:false,depthWrite:false,toneMapped:false}),f=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',uniforms:{t:{value:null}},depthTest:false,depthWrite:false}),q=new THREE.Mesh(g,m);q.frustumCulled=false;sc.add(q);let i=0,W=0,h=0,has=0;
 return{render(S,cam,T,RM){const s=R.getDrawingBufferSize(new THREE.Vector2());if(s.x!==W||s.y!==h){W=s.x;h=s.y;rt.setSize(W,h);H.forEach(b=>b.setSize(W>>1,h>>1));has=0}R.setRenderTarget(rt);R.render(S,cam);const a=R.shadowMap.enabled;R.shadowMap.enabled=false;const u=m.uniforms;u.t.value=rt.texture;DRUNK.set(u,T,RM,H[i].texture,has);
  /* najpierw półrozdzielcza pamięć smugi, potem obraz w pełnej rozdzielczości */
  q.material=m;R.setRenderTarget(H[1-i]);R.render(sc,oc);if(!f.ful){f.ful=new THREE.WebGLRenderTarget(4,4,{...HF,depthBuffer:false})}if(f.ful.width!==W||f.ful.height!==h)f.ful.setSize(W,h);R.setRenderTarget(f.ful);R.render(sc,oc);q.material=f;f.uniforms.t.value=f.ful.texture;R.setRenderTarget(null);R.render(sc,oc);R.shadowMap.enabled=a;i=1-i;has=1},off(){has=0}}}
