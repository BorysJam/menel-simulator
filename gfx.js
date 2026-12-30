'use strict';
// ---------- tekstury proceduralne i materiały ----------
const G3={u:{uSnow:{value:0},uWet:{value:0},uT:{value:0},uWind:{value:.3},uGrass:{value:new THREE.Color(1,1,1)}},mats:{}};
const rnd=(s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646})(64932);
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
function vnoise(x,y,p){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),w=a=>((a%p)+p)%p,a=hash(w(X),w(Y)),b=hash(w(X+1),w(Y)),c=hash(w(X),w(Y+1)),d=hash(w(X+1),w(Y+1));return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fbm=(x,y,p,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vnoise(x*p,y*p,p);t+=a;a*=.5;p*=2}return s/t};
function makeTex(n,fn,nk=2){ // fn(u,v)->[r,g,b,h] 0..1, kafelkowalne
  const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),h=new Float32Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=fn(i/n,j/n),k=j*n+i;h[k]=q[3];for(let z=0;z<3;z++)im.data[k*4+z]=Math.max(0,Math.min(255,q[z]*255));im.data[k*4+3]=255}
  x.putImageData(im,0,0);const d=document.createElement('canvas');d.width=d.height=n;const y=d.getContext('2d'),nm=y.createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,dx=(h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n])*nk*n/128,dy=(h[((j+1)%n)*n+i]-h[((j+n-1)%n)*n+i])*nk*n/128,l=Math.hypot(dx,dy,1);nm.data[k*4]=(-dx/l*.5+.5)*255;nm.data[k*4+1]=(dy/l*.5+.5)*255;nm.data[k*4+2]=(1/l*.5+.5)*255;nm.data[k*4+3]=255}
  y.putImageData(nm,0,0);const T=(cv,s)=>{const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(s)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=G3.q>1?16:8;return t};
  return{map:T(c,1),normalMap:T(d)}}
const g3=(r,g,b,k)=>[r*k,g*k,b*k];
// mgła z poświatą słońca: patrząc pod światło powietrze jaśnieje i się ociepla
{const C=THREE.ShaderChunk;C.fog_pars_vertex=`#ifdef USE_FOG
varying float vFogDepth;varying vec3 vFV;
#endif`;C.fog_vertex=`#ifdef USE_FOG
vFogDepth=-mvPosition.z;vFV=mvPosition.xyz;
#endif`;C.fog_pars_fragment=C.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vFV;');C.fog_fragment=`#ifdef USE_FOG
{float ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);vec3 fc=fogColor;
#if defined( STANDARD ) && NUM_DIR_LIGHTS > 0
float fs=max(dot(normalize(vFV),directionalLights[0].direction),0.);fc=min(mix(fc,fc*.72+directionalLights[0].color*.13,pow(fs,6.)*.8),vec3(1.6));ff=clamp(ff+smoothstep(20.,240.,vFogDepth)*pow(fs,5.)*.09*min(1.,directionalLights[0].color.r*.3),0.,1.);
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);}
#endif`}
const SWIATLO={lisc:k=>`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{vec3 vv=normalize(vViewPosition);float tr=pow(max(dot(-vv,directionalLights[0].direction),0.),3.)*.9+.1;reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(1.05,1.15,.5)*tr*${k.toFixed(2)};reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.95,1.1,.4)*max(-dot(normal,directionalLights[0].direction),0.)*${(k*.42).toFixed(3)};}
#endif
#if NUM_HEMI_LIGHTS > 0
reflectedLight.indirectDiffuse+=diffuseColor.rgb*hemisphereLights[0].skyColor*vec3(.95,1.,.8)*${(k*.9).toFixed(3)};
#endif`,
 rant:k=>`#include <lights_fragment_end>
{vec3 vv=normalize(vViewPosition);float fr=pow(max(0.,1.-max(dot(normal,vv),0.)),3.5);
#if NUM_HEMI_LIGHTS > 0
reflectedLight.indirectDiffuse+=(diffuseColor.rgb*.6+.05)*hemisphereLights[0].skyColor*fr*${k.toFixed(2)};
#endif
#if NUM_DIR_LIGHTS > 0
reflectedLight.directDiffuse+=(diffuseColor.rgb*.7+.04)*directionalLights[0].color*fr*max(dot(-vv,directionalLights[0].direction)*.6+.4,0.)*max(dot(normal,directionalLights[0].direction)+.35,0.)*${(k*.22).toFixed(3)};
#endif
}`,
 skora:`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{float nl=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.95,.3,.16)*directionalLights[0].color*smoothstep(-.45,.1,nl)*smoothstep(.6,.05,nl)*.07;}
#endif`};
function patch(m,o={}){const sn=o.snow??1,sway=o.sway||0;m.onBeforeCompile=s=>{Object.assign(s.uniforms,G3.u,o.uni||{});
  s.vertexShader='varying vec3 vWN;varying vec3 vWP;uniform float uT;uniform float uWind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(sway?`vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float sw=max(position.y-${(o.swayFrom||0).toFixed(2)},0.)*${sway.toFixed(3)}*(.35+uWind*1.6);transformed.x+=sin(uT*1.7+ip.x*.31+position.y*.6+position.z)*sw;transformed.z+=cos(uT*1.3+ip.z*.27+position.x)*sw*.7;`:''))
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wn=mat3(instanceMatrix)*wn;
#endif
vWN=normalize(mat3(modelMatrix)*wn);`).replace('#include <project_vertex>',`#include <project_vertex>
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vWP=(modelMatrix*wq).xyz;`);
  s.fragmentShader=`varying vec3 vWN;varying vec3 vWP;uniform float uSnow;uniform float uWet;uniform vec3 uGrass;${o.decl||''}
float nh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+vec2(1,1)),f.x),f.y);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
${o.frag||''}
float mv=nz(vWP.xz*.13+vWP.y*.21)*.6+nz(vWP.xz*.9+vWP.y*.7)*.4;diffuseColor.rgb*=.82+mv*.34;`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float up=smoothstep(.3,.75,vWN.y);float pud=${o.puddle?'smoothstep(.56,.7,nz(vWP.xz*.32)*.7+nz(vWP.xz*1.4)*.3)':'0.'};
diffuseColor.rgb*=1.-uWet*.38*up;roughnessFactor=mix(roughnessFactor,roughnessFactor*.55,uWet*up);${o.puddle?'float film=smoothstep(.45,.95,uWet)*up;roughnessFactor=mix(roughnessFactor,.26+.12*nz(vWP.xz*2.3),film*.85);':''}roughnessFactor=mix(roughnessFactor,.04,pud*smoothstep(.12,.45,uWet)*up);
float sn=clamp(up*${sn.toFixed(2)}*uSnow*1.6-(1.-mv)*.55*(1.-uSnow*.5),0.,1.);${o.tracks?'sn*=.35+.5*nz(vWP.xz*1.7);':''}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.95),sn);roughnessFactor=mix(roughnessFactor,.75,sn);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
${o.puddle?'normal=normalize(mix(normal,normalize(vNormal),max(min(1.,uWet*2.5)*pud*up,film*.6)));':''}`);
  if(o.lisc||o.rant)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',o.lisc?SWIATLO.lisc(o.lisc):SWIATLO.rant(o.rant))};
  m.customProgramCacheKey=()=>JSON.stringify([o.lisc,o.rant,sn,sway,o.swayFrom,o.puddle,o.tracks,(o.frag||'').length]);return m}
function std(tex,scale,o={},p){const q={roughness:.9,metalness:0,vertexColors:true,...o};if(tex){for(const k in tex){const t=tex[k].clone();t.repeat.set(1/scale,1/scale);t.needsUpdate=true;q[k]=t}q.normalScale=new THREE.Vector2(o.nk||1,o.nk||1);delete q.nk}return patch(new THREE.MeshStandardMaterial(q),p)}

function buildMats(q){
 const N=q?512:256,M=G3.mats;
 const asp=makeTex(N,(u,v)=>{const a=fbm(u,v,4),g=hash(Math.floor(u*N),Math.floor(v*N)),s=fbm(u,v,64,2),cr=Math.abs(fbm(u+.3,v,5,5)-.5)<.0022?.72:1;return[...g3(.6,.595,.585,(.8+a*.26+(g-.5)*.2+(s-.5)*.22)*cr),g*.3+s*.4+(cr<1?-.35:0)]},.8);
 const pav=makeTex(N,(u,v)=>{const R=10,row=Math.floor(v*R),uu=(u*5+(row%2)*.5),cu=uu-Math.floor(uu),cv=v*R-row,e=Math.min(cu*2,(1-cu)*2,cv,1-cv),id=hash((Math.floor(uu)%5+5)%5,row),j=e<.07,k=.8+id*.3+(fbm(u,v,30,2)-.5)*.4;const red=id>.93;return j?[.2,.19,.17,0]:[...g3(red?.52:.5,red?.36:.49,red?.31:.47,k),.7+Math.min(1,e*5)*.3]},2.2);
 const gra=makeTex(N,(u,v)=>{const a=fbm(u,v,5),b=fbm(u,v,40,3),g=hash(Math.floor(u*N),Math.floor(v*N)*3);return[.23+a*.12+b*.1+(g-.5)*.12,.3+a*.1+b*.14+(g-.5)*.14,.1+a*.06+(g-.5)*.06,b*.7+g*.5]},1.4);
 const dir=makeTex(N,(u,v)=>{const a=fbm(u,v,6),b=fbm(u,v,36,3),g=hash(Math.floor(u*N),Math.floor(v*N)),st=b>.68?.18:0;return[.34+a*.14+(g-.5)*.1+st,.28+a*.11+(g-.5)*.1+st,.2+a*.08+(g-.5)*.08+st,b+st*2]},1.6);
 const grv=makeTex(N,(u,v)=>{const a=fbm(u,v,4),b=fbm(u,v,48,2),g=hash(Math.floor(u*N/2),Math.floor(v*N/2)),k=.62+a*.24+(g-.5)*.2+(b-.5)*.3;return[k,k*.965,k*.9,b*.6+g*.5]},1.2);
 const pla=makeTex(N,(u,v)=>{const a=fbm(u,v,3),g=fbm(u,v,90,2),st=fbm(u,v*.25,24,2);const k=.86+a*.13+(g-.5)*.16-(st>.64?(st-.64)*.5:0);return[k,k,k*.985,g]},.9);
 const bri=makeTex(N,(u,v)=>{const R=16,row=Math.floor(v*R),uu=u*4+(row%2)*.5,cu=uu-Math.floor(uu),cv=v*R-row,j=Math.min(cu*4,(1-cu)*4)<.13||Math.min(cv,1-cv)<.12,id=hash((Math.floor(uu)%4+4)%4,row),n=fbm(u,v,40,2);return j?[.62,.58,.53,.1]:[...g3(.62,.29,.2,.68+id*.42+(n-.5)*.4),.8+n*.2]},2);
 const til=makeTex(N,(u,v)=>{const R=8,row=Math.floor(v*R),cv=v*R-row,cu=u*8-Math.floor(u*8),w=Math.sin(cu*Math.PI),id=hash(Math.floor(u*8),row),n=fbm(u,v,24,2),k=(.55+w*.45)*(.8+cv*.25)*(.82+id*.25)*(.8+n*.35);return[k,k,k,w*.8+cv*.5]},2.4);
 const met=makeTex(N,(u,v)=>{const cu=u*6-Math.floor(u*6),r=cu<.18?1:cu<.24?.6:0,n=fbm(u,v,8),ru=fbm(u,v,14,4);const k=.7+r*.18+n*.15;return ru>.63?[k*.75,k*.5,k*.36,r]:[k,k,k,r]},2);
 const con=makeTex(N,(u,v)=>{const a=fbm(u,v,4),g=fbm(u,v,70,2),s=fbm(u,v*.2,16,3);const k=.56+a*.16+(g-.5)*.12-(s>.6?.035:0);return[k,k*.985,k*.95,g]},.9);
 const woo=makeTex(N,(u,v)=>{const pl=Math.floor(u*6),cu=u*6-pl,n=fbm(u*1,v*.12+pl*.37,40,3),e=cu<.04?.35:1,k=(.6+n*.5+(hash(pl,3)-.5)*.2)*e;return[k*.62,k*.47,k*.33,n*.6*e]},1.5);
 const bar=makeTex(N,(u,v)=>{const n=fbm(u,v*.3,18,4),k=.35+n*.7;return[k*.46,k*.38,k*.31,n]},4);
 const cor=makeTex(256,(u,v)=>{const n=fbm(u,v,20,3),t=(Math.floor(u*128)+Math.floor(v*128))%2*.05;return[.93+n*.07-t,.93+n*.07-t,.93+n*.07-t,n]},1);
 const tl=makeTex(256,(u,v)=>{const a=u*4%1,b=v*4%1,j=Math.min(a,b,1-a,1-b)<.02,n=fbm(u,v,8);return j?[.45,.44,.42,0]:[.74+n*.08,.72+n*.08,.67+n*.08,1]},1);
 const po=q=>({polygonOffset:true,polygonOffsetFactor:-q,polygonOffsetUnits:-q*2});
 M.asphalt=std(asp,4,{color:0xb4b2ae,...po(4)},{puddle:1,snow:.8,tracks:1});M.street=std(asp,3,{color:0xc6c3bc,...po(3)},{puddle:1,snow:.85,tracks:1});M.paving=std(pav,1.05,{nk:.7,...po(2)},{puddle:1,snow:.95,tracks:1});
 M.dirtroad=std(dir,3,{...po(1)},{puddle:1});M.gravel=std(grv,2.6,{color:0xb6b1a8,nk:.8,...po(2)},{puddle:1,snow:.9,tracks:1});M.plaster=std(pla,2.2,{nk:.22});M.brick=std(bri,1.05,{nk:.6});M.tile=std(til,2.4,{side:2});M.metal=std(met,1.5,{roughness:.5,metalness:.35,side:2});
 M.concrete=std(con,2.5,{nk:.35});M.wood=std(woo,1.2);M.white=std(null,1,{roughness:.55});M.paint=std(null,1,{roughness:.35,metalness:.2});M.bark=std(bar,1);M.floor=std(tl,2.4,{roughness:.35},{snow:0});M.inner=std(pla,3,{nk:.12},{snow:0});{const N=G3.q>0?512:256,ct=makeTex(N,(u,v)=>{const w1=fbm(u,v,3,3),w2=fbm(u+.37,v+.11,4,3),a=u*4+v*2+(w1-.5)*3.2,b=u*3-v*4+(w2-.5)*3.4,r1=(.5+.5*Math.cos(a*Math.PI*2))**2*vnoise(u*3,v*3,3),r2=(.5+.5*Math.cos(b*Math.PI*2))**2*vnoise(u*4+.5,v*4,4),we=(Math.sin(u*N*.785*2)*Math.sin(v*N*.785*2))*.5+.5,f=.84+w1*.2+we*.05-(r1+r2)*.07;return[f,f,f,(r1+r2)*.17+w1*.12+we*.02]},1.5);M.coat=std(ct,1,{roughness:.9,nk:.85},{snow:0});M.hairT=makeTex(128,(u,v)=>{const s=vnoise(u*48,v*3,48)*.6+vnoise(u*24,v*2,24)*.4,k=.62+s*.62;return[k,k,k,s*.5]},2)}M.cloth=std(cor,.2,{roughness:.88,nk:.5},{snow:.0});M.steel=std(null,1,{roughness:.3,metalness:.8,color:0xb8bcc0});
 // okna
 const wc=document.createElement('canvas');wc.width=512;wc.height=128;const x=wc.getContext('2d'),ec=document.createElement('canvas');ec.width=512;ec.height=128;const y=ec.getContext('2d');y.fillRect(0,0,512,128);
 for(let i=0;i<4;i++){const o=i*128;x.fillStyle='#f1efea';x.fillRect(o,0,128,128);const g=x.createLinearGradient(o,0,o+60,128);g.addColorStop(0,'#3a4650');g.addColorStop(1,'#1c2228');for(const[a,w]of[[9,52],[67,52]]){x.fillStyle=g;x.fillRect(o+a,9,w,110);const c=['#e9e5dc','#d8cdb8','#c9d2d6','#efeae0'][i];x.fillStyle=c;x.globalAlpha=.75;if(i!==2){for(let k=0;k<6;k++)x.fillRect(o+a+(a<20?0:w-22)+k*3.8,9,2.6,110)}else x.fillRect(o+a,9,w,34);x.globalAlpha=1;if(i===1&&a>20){x.fillStyle='#4f7a3c';x.beginPath();x.arc(o+a+22,100,13,0,7);x.fill();x.fillStyle='#a8593a';x.fillRect(o+a+14,104,17,15)}y.fillStyle='#ffd89a';y.fillRect(o+a,9,w,110);y.fillStyle='#c98f4a';y.fillRect(o+a+(a<20?0:w-22),9,22,110)}}
 const T=(c,s)=>{const t=new THREE.CanvasTexture(c);if(s)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=G3.q>1?16:8;return t};
 const w=()=>patch(new THREE.MeshStandardMaterial({map:T(wc,1),emissiveMap:T(ec,1),emissive:0xffffff,emissiveIntensity:0,roughness:.12,metalness:.15,envMapIntensity:1.4}),{snow:0});M.winA=w();M.winB=w();
 M.glass=new THREE.MeshPhysicalMaterial({color:0xcfe0e4,transparent:true,opacity:.22,roughness:.03,metalness:0,envMapIntensity:1.6,depthWrite:false,side:2});
 M.grassTex=gra;M.dirtTex=dir;return M}

function sign(txt,w,h,bg,fg,o={}){const c=document.createElement('canvas'),k=Math.min(220,1024/w);c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);if(o.border){x.strokeStyle=fg;x.lineWidth=c.height*.04;x.strokeRect(c.height*.05,c.height*.05,c.width-c.height*.1,c.height*.9)}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';const L=[].concat(txt),lh=c.height/(L.length+.35);L.forEach((t,i)=>{const big=o.big&&i===0?1.25:1;x.font=`${o.wt||800} ${lh*.72*big}px Overpass,Arial,sans-serif`;x.fillText(t,c.width/2,lh*(i+.7),c.width*.92)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=G3.q>1?16:8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.55,emissive:o.glow?0xffffff:0,emissiveMap:o.glow?t:null,emissiveIntensity:0}));m.userData.glow=o.glow;return m}

// ---------- sklep „Szatan”: własny znak (diabeł w kaszkiecie) i pasy ognia ----------
function devil(x,cx,cy,r){x.save();x.translate(cx,cy);x.scale(r/50,r/50);x.lineJoin=x.lineCap='round';const I='#1d0709',P=(f,d,w=4)=>{const p=new Path2D(d);x.fillStyle=f;x.fill(p);if(w){x.strokeStyle=I;x.lineWidth=w;x.stroke(p)}};
 for(const s of[-1,1]){x.save();x.scale(s,1);P('#c0262b','M36 -2Q52 -14 58 -8Q55 8 37 12Z');P('#e9d9b4','M20 -36Q30 -44 27 -62Q46 -52 40 -28Z');x.restore()}// uszy, rogi
 P('#d7333a','M-39 -14Q-43 22 -24 38Q-10 50 0 50Q10 50 24 38Q43 22 39 -14Q34 -34 0 -34Q-34 -34 -39 -14Z');P('#a91f29','M-24 38Q-10 50 0 50Q10 50 24 38Q12 42 0 42Q-12 42 -24 38Z',0);
 for(const s of[-1,1]){x.save();x.scale(s,1);x.fillStyle='#fff1d2';x.beginPath();x.ellipse(15,-3,8.5,7,0,0,7);x.fill();x.fillStyle=I;x.beginPath();x.arc(13,-1,3.8,0,7);x.fill();x.strokeStyle=I;x.lineWidth=5.5;x.beginPath();x.moveTo(5,-9);x.lineTo(25,-15);x.stroke();x.restore()}
 P('#ee5a4c','M-8 6Q0 -4 8 6Q10 16 0 17Q-10 16 -8 6Z',3.5);
 P('#fff1d2','M-14 29Q0 38 14 29Q10 41 0 41Q-10 41 -14 29Z',3);x.fillStyle='#e8b23c';x.fillRect(2,33,6,6);
 for(const s of[-1,1]){x.save();x.scale(s,1);P('#2a1512','M0 19Q14 12 24 22Q32 28 42 18Q41 34 25 34Q8 34 0 24Z',2);x.restore()}// wąs
 P('#4a4f3a','M-45 -20Q-46 -44 -8 -48Q34 -52 46 -28Q48 -20 42 -18Q0 -30 -45 -20Z');P('#343829','M-47 -19Q-14 -32 22 -25Q10 -12 -16 -11Q-38 -11 -47 -19Z');x.fillStyle='#5d6349';x.beginPath();x.arc(2,-48,3.5,0,7);x.fill();x.restore()}
function flames(x,x0,x1,y,h,n){for(const[c,k,o]of[['#8f1a18',1,0],['#e2541f',.72,.5],['#ffb23e',.42,.2]]){x.fillStyle=c;x.beginPath();x.moveTo(x0,y);const w=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*w,t=h*k*(.6+.4*Math.abs(Math.sin(i*2.3+o*9)));x.bezierCurveTo(a+w*.05,y-t*.5,a+w*.62,y-t*.45,a+w*(.42+o*.1),y-t);x.bezierCurveTo(a+w*.95,y-t*.6,a+w*.9,y-t*.2,a+w,y)}x.closePath();x.fill()}}
function szatanWord(x,cx,y,s,mw){x.save();x.textAlign='center';x.textBaseline='alphabetic';x.font=`${s}px "Alfa Slab One",Rockwell,"Arial Black",serif`;for(let i=6;i>0;i--){x.fillStyle=i>3?'#1d0709':'#c2461c';x.fillText('SZATAN',cx+i*s*.009,y+i*s*.011,mw)}x.fillStyle='#fff1d2';x.fillText('SZATAN',cx,y,mw);x.restore()}

// ---------- zbieracz geometrii ----------
class Batch{constructor(ch=130){this.k={};this.ch=ch}
 get(m,x,z){const id=m+'|'+Math.floor(x/this.ch)+'|'+Math.floor(z/this.ch);return this.k[id]||(this.k[id]={m,p:[],n:[],u:[],c:[],i:[]})}
 quad(m,a,b,c,d,col=[1,1,1],uv,ao=1){const g=this.get(m,a[0],a[2]),o=g.p.length/3,U=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],V=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],l=Math.hypot(...n)||1;for(const q of[a,b,c,d]){g.p.push(...q);g.n.push(n[0]/l,n[1]/l,n[2]/l)}const w=Math.hypot(...U),h=Math.hypot(...V);g.u.push(...(uv||[0,0,w,0,w,h,0,h]));for(let k=0;k<4;k++){const f=k<2?ao:1;g.c.push(col[0]*f,col[1]*f,col[2]*f)}g.i.push(o,o+1,o+2,o,o+2,o+3)}
 tri(m,a,b,c,col=[1,1,1]){const g=this.get(m,a[0],a[2]),o=g.p.length/3,U=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],V=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],l=Math.hypot(...n)||1,w=Math.hypot(U[0],U[2]);for(const q of[a,b,c]){g.p.push(...q);g.n.push(n[0]/l,n[1]/l,n[2]/l);g.c.push(...col)}g.u.push(0,0,w,0,w/2,c[1]-a[1]);g.i.push(o,o+1,o+2)}
 box(m,cx,y,cz,w,h,d,ang=0,col=[1,1,1],ao=1){const c=Math.cos(ang),s=Math.sin(ang),P=(x,yy,z)=>[cx+x*c-z*s,yy,cz+x*s+z*c],a=w/2,b=d/2,Y=y+h;
  this.quad(m,P(-a,y,b),P(a,y,b),P(a,Y,b),P(-a,Y,b),col,null,ao);this.quad(m,P(a,y,-b),P(-a,y,-b),P(-a,Y,-b),P(a,Y,-b),col,null,ao);this.quad(m,P(a,y,b),P(a,y,-b),P(a,Y,-b),P(a,Y,b),col,null,ao);this.quad(m,P(-a,y,-b),P(-a,y,b),P(-a,Y,b),P(-a,Y,-b),col,null,ao);this.quad(m,P(-a,Y,b),P(a,Y,b),P(a,Y,-b),P(-a,Y,-b),col);if(y>.05)this.quad(m,P(-a,y,-b),P(a,y,-b),P(a,y,b),P(-a,y,b),col)}
 flush(par,opt={}){const out=[];for(const id in this.k){const g=this.k[id],b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));b.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));b.setIndex(g.i);const m=new THREE.Mesh(b,G3.mats[g.m]);m.castShadow=opt.cast!==false;m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=opt.order||0;par.add(m);out.push(m)}this.k={};return out}}
const hex=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
function mergeGeo(list){ // [{g,c,m4}]
 const p=[],n=[],u=[],c=[],ix=[];const v=new THREE.Vector3();for(const{g,c:col,m}of list){const o=p.length/3,P=g.attributes.position,Nn=g.attributes.normal,U=g.attributes.uv,C=g.attributes.color,nm=m?new THREE.Matrix3().getNormalMatrix(m):null,k=hex(col??0xffffff);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);m&&v.applyMatrix4(m);p.push(v.x,v.y,v.z);v.fromBufferAttribute(Nn,i);nm&&v.applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);u.push(U?U.getX(i):0,U?U.getY(i):0);C?c.push(C.getX(i)*k[0],C.getY(i)*k[1],C.getZ(i)*k[2]):c.push(...k)}if(g.index)for(let i=0;i<g.index.count;i++)ix.push(g.index.getX(i)+o);else for(let i=0;i<P.count;i++)ix.push(i+o)}
 const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));b.setAttribute('color',new THREE.Float32BufferAttribute(c,3));b.setIndex(ix);return b}
const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));

// ---------- niebo ----------
function makeSky(){const u={sun:{value:new THREE.Vector3(0,1,0)},top:{value:new THREE.Color()},hor:{value:new THREE.Color()},glow:{value:new THREE.Color()},cover:{value:.4},t:{value:0},night:{value:0},cl:{value:new THREE.Color(1,1,1)}};
 const m=new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 sun,top,hor,glow,cl;uniform float cover,t,night;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.07+vec2(1.7,9.2);a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.42));float s=max(dot(v,sun),0.);c+=glow*(pow(s,6.)*.35+pow(s,64.)*.6)*(1.-cover*.8);c+=vec3(1.,.93,.8)*smoothstep(.99955,.9998,s)*18.*(1.-cover)*(1.-night);
 if(night>.05){vec2 q=floor(v.xz/(y+.35)*190.);c+=vec3(step(.9965,h(q)))*night*.6*(1.-cover)*smoothstep(0.,.25,y);c+=vec3(.9,.93,1.)*smoothstep(.9993,.9995,s)*night*(1.-cover);}
 if(v.y>0.){vec2 p=v.xz/(v.y+.13)*1.35+t*vec2(.012,.004);float a=f(p),b=f(p+sun.xz*.16);float k=smoothstep(1.-cover*.98-.22,1.12-cover*.72,a+.12);vec3 cc=cl*(.72+.5*clamp((a-b)*3.+.35,0.,1.));cc=mix(cc,cl*.62,cover*.55*a);cc+=glow*pow(s,4.)*.35;c=mix(c,cc,k*smoothstep(0.,.16,v.y)*.96);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const me=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),m);me.frustumCulled=false;me.renderOrder=-10;return{mesh:me,u}}
