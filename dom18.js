'use strict';
// ---------- dom z płaskim dachem naprzeciw sklepu (narożnik Polnej), odwzorowany z widoku ulicy ----------
/* układ domu: u wzdłuż frontu od narożnika od strony Polnej, w w głąb działki */
const D18={O:[22,29.5],e:[-.862,.507],v:[.507,.862],L:9.86,G:12.78,H:6.1,
 dzialka:[[2,31],[10.6,24.2],[28.6,13.9],[31.4,15.6],[45,39.5],[31,48],[13,49.5],[5.5,40]],
 // gatunek (3 świerk, 4 świerk srebrny, 2 jabłonka, 0 orzech), x, z, wielkość
 drzewa:[[4,7.9,29.3,.66,1.7],[4,9,30.1,.6,1.5],[0,4.4,32.6,.72],[2,24.7,30.6,.5],[2,29.3,31.2,.55],[2,31.7,33.4,.52],[2,33.2,31.2,.5],[4,35.2,30.6,.8,1.1],[4,36.2,32.4,.72,1],[4,34.9,37.6,.85,1.2]]};
D18.P=(u,w)=>[D18.O[0]+D18.e[0]*u+D18.v[0]*w,D18.O[1]+D18.e[1]*u+D18.v[1]*w];
D18.A=Math.atan2(D18.e[1],D18.e[0]);
D18.w=(x,z)=>inPoly(D18.dzialka,x,z);
function dom18(h,C){const{B,put}=C,P=D18.P,A=D18.A,L=D18.L,G=D18.G,H=D18.H,M=C.M,tynk=hex('#dacdb2'),tyn2=hex('#e5dbc2'),br=hex('#2c211c'),brj=hex('#3a2d26'),bl=[.045,.045,.05],ocy=[.55,.6,.6];
 const N=C.Q>0?256:128;
 // granit w nieregularnych warstwach: płot jest z szarych, łamanych bloków
 if(!M.granit)M.granit=std(makeTex(N,(u,v)=>{const rows=5,y=v*rows+(fbm(u+.3,v,4,2)-.5)*.42,Y=(Math.floor(y)%rows+rows)%rows,n=4,x=u*n+hash(Y,3)*3+(fbm(u,v,5,2)-.5)*.35,X=Math.floor(x),id=hash((X%n+n)%n,Y+7),fx=x-X,fy=y-Math.floor(y),j=.06+fbm(u,v,8,2)*.05,e=Math.min(fx/1.0,1-fx,(fy)*.85,(1-fy)*.85),k=Math.min(1,Math.max(0,(e-j*.5)/.1)),g=fbm(u+id,v,14,3),s=vnoise(u*60,v*60,60),c=(.56+id*.22+(g-.5)*.34+(s-.5)*.12)*(.64+.36*k);return[c*1.04,c*.99,c*.91,k*.8+g*.35]},2.2),1.05,{nk:.7});
 const box=(m,u,y,w,su,hh,sw,c,ao)=>{const q=P(u,w);B.box(m,q[0],y,q[1],su,hh,sw,A,c,ao)};
 const M_=new THREE.Matrix4(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),kost=new THREE.BoxGeometry(1,1,1);
 // pręt między dwoma punktami świata
 const pret=D18.pret=(m,a,b,t,c,t2)=>{X.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=X.length();X.divideScalar(l||1);Y.set(0,1,0);if(Math.abs(X.y)>.95)Y.set(1,0,0);Z.crossVectors(X,Y).normalize();Y.crossVectors(Z,X);M_.makeBasis(X.clone().multiplyScalar(l),Y.multiplyScalar(t2||t),Z.multiplyScalar(t)).setPosition((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);put(m,kost,M_,c)};
 const p3=(u,y,w)=>{const q=P(u,w);return[q[0],y,q[1]]};
 // bryła, cokół, attyka schodkowa od strony Polnej, obróbka i rynna
 box('plaster',L/2,.24,5.2,L,H-.24,10.4,tynk);box('plaster',2.92,.24,11.59,5.84,H-.24,2.38,tynk);
 box('plaster',L/2,0,5.2,L-.05,.26,10.35,hex('#b98a66'));box('plaster',2.92,0,11.59,5.79,.26,2.33,hex('#b98a66'));
 box('concrete',L/2,H,5.2,L+.1,.1,10.5,[.36,.37,.38]);box('concrete',2.92,H,11.6,5.9,.1,2.5,[.36,.37,.38]);
 for(const[a,b,y]of[[0,2.6,.22],[2.6,7.8,.46],[7.8,10.4,.24],[10.4,G,.08]]){for(const u of[.13,L-.13]){if(u>5&&b>10.4)continue;box('plaster',u,H,(a+b)/2,.26,y,b-a,tynk);box('steel',u,H+y,(a+b)/2,.34,.05,b-a+.04,ocy)}}
 box('steel',L/2,H-.12,-.1,L+.24,.13,.16,ocy);box('steel',L/2,H+.02,-.04,L+.2,.05,.3,ocy);
 const rura=(u,w)=>{const a=p3(u,.05,w),b=p3(u,H-.1,w);put('steel',new THREE.CylinderGeometry(.055,.055,H-.15,8),M4(a[0],H/2,a[2]),'#a9b0b0');for(const y of[1.2,3.1,4.9]){const q=p3(u,y,w);put('steel',new THREE.CylinderGeometry(.075,.075,.06,8),M4(q[0],y,q[2]),'#7e8686')}};rura(.13,-.1);rura(L+.1,10.2);rura(-.1,G-.2);
 // jaśniejsze pasy na ścianie od Polnej, zacieki, kable, wywietrzniki
 for(const y of[2.86,3.34])box('plaster',-.006,y,3.6,.02,.15,6.9,hex('#efe6cd'));for(const w of[1.5,4.6,6.6])for(let i=0;i<3;i++)box('paint',-.012,H-.35+(w>2.6&&w<7.8?.2:0),w+i*.22,.03,.12,.05,[.12,.11,.1]);
 pret('paint',p3(5.3,3.9,-.02),p3(5.36,.3,-.02),.018,'#5b5348');put('steel',new THREE.CylinderGeometry(.05,.05,.55,8),(()=>{const q=p3(.75,0,-.2);return M4(q[0],.28,q[2])})(),'#9aa0a0');
 // okno: tekstura szyby z firanką w trzech kwaterach, brązowa rama, kaseta z roletą spuszczoną do 40%
 const okno=(sc,s,y,w,hh,n,rol=.4,lit=0)=>{/* sc: 'f' front, 'p' strona Polnej, 't' tył, 'l' lewa */
  const Q=(a,b,o)=>sc==='f'?p3(s+a,y+b,-o):sc==='p'?p3(-o,y+b,s+a):sc==='t'?p3(s+a,y+b,G+o):p3(L+o,y+b,s+a),an=sc==='f'||sc==='t'?A:A+Math.PI/2,bx=(m,a,b,o,W2,H2,D2,c)=>{const q=Q(a,b,o);B.box(m,q[0],q[1],q[2],W2,H2,D2,an,c)};
  const gl=(a0,a1,b0,b1,o,u0)=>{const v0=.12,v1=.9,c=[Q(a0,b0,o),Q(a1,b0,o),Q(a1,b1,o),Q(a0,b1,o)],uv=[u0,v0,u0+.07,v0,u0+.07,v1,u0,v1],q0=Q(0,0,1),qq=Q(0,0,0),ox=q0[0]-qq[0],oz=q0[2]-qq[2],d1=[c[1][0]-c[0][0],c[1][2]-c[0][2]],m=lit?'winA':'winB',k=[.92,.92,.94];/* kolejność wierzchołków tak, żeby szyba patrzyła na zewnątrz */-d1[1]*ox+d1[0]*oz>0?B.quad(m,c[0],c[1],c[2],c[3],k,uv):B.quad(m,c[1],c[0],c[3],c[2],k,uv)};
  const kw=w/n,top=hh*(1-rol);for(let i=0;i<n;i++)gl(-w/2+kw*i+.05,-w/2+kw*(i+1)-.05,.09,top,.035,.03+((i*3+s*2|0)%4)*.25);
  bx('wood',0,0,.05,w+.1,.1,.12,br);for(const q of[-1,1])bx('wood',q*w/2,0,.05,.1,hh,.12,br);for(let i=1;i<n;i++)bx('wood',-w/2+kw*i,.05,.045,.13,top,.07,brj);for(let i=0;i<n;i++)bx('wood',-w/2+kw*(i+.5),top-.06,.045,kw,.09,.06,brj);
  bx('paint',0,-.07,.12,w+.24,.06,.24,bl.map(v=>v*2.2));
  if(rol){bx('paint',0,top,.06,w-.06,hh-top,.05,[.05,.042,.038]);const m=Math.round((hh-top)/.075);for(let i=0;i<m;i++)bx('paint',0,top+i*.075,.095,w-.08,.05,.03,[.085,.07,.062]);bx('paint',0,hh-.12,.12,w+.16,.2,.26,[.06,.05,.045])}};
 for(const u of[2.85,7.35])for(const y of[.95,3.72])okno('f',u,y,2.1,1.7,3,.42,(u>5)===(y<2));
 okno('p',7.8,.95,1.4,1.65,2,.32,1);okno('p',7.8,3.75,1.4,1.65,2,.36);okno('p',11.5,4.3,1.25,1.15,2,.3);okno('p',12.35,.95,.5,1.35,1,.2);
 okno('t',4.6,.95,1.5,1.45,2,.25);okno('t',4.8,3.75,1.4,1.45,2,.3,1);okno('l',6.6,4,.8,1.2,1,.35);okno('l',3,4,.8,1.2,1,.35);
 // tabliczki z numerem i szara puszka po prawej
 {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#e8e8e4';x.fillRect(0,0,64,64);x.fillStyle='#1f3a78';x.fillRect(3,3,58,58);x.fillStyle='#fff';x.font='700 34px Georgia,serif';x.textAlign='center';x.fillText('18',32,39);x.fillRect(12,48,40,3);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;for(const u of[.78,1.18]){const q=p3(u,2.05,-.03),m=new THREE.Mesh(new THREE.PlaneGeometry(.24,.24),new THREE.MeshStandardMaterial({map:t,roughness:.35}));m.position.set(...q);m.rotation.y=Math.atan2(-D18.v[0],-D18.v[1]);C.st.add(m)}}
 box('paint',9.55,1.9,-.04,.14,.2,.08,[.12,.12,.13]);
 // antena
 {const q=P(4.4,5.5);pret('steel',[q[0],H,q[1]],[q[0],H+2.3,q[1]],.035,'#777');for(let i=0;i<5;i++)pret('steel',[q[0]-.35+i*.05,H+1.5+i*.18,q[1]-.2],[q[0]+.35-i*.05,H+1.5+i*.18,q[1]+.2],.016,'#888')}
 // ganek z łukiem i schodami od Polnej
 {const w0=9.5,w1=11.9,D=4.2,hp=3.95,pas=(w,front)=>{const s=new THREE.Shape();
   if(front){s.moveTo(0,0);s.lineTo(D,0);s.lineTo(D,hp);s.lineTo(0,hp);s.lineTo(0,0);const o=new THREE.Path();o.moveTo(1.15,1.55);o.lineTo(3.65,.62);o.lineTo(3.65,2.15);o.absarc(2.4,2.15,1.25,0,Math.PI,false);o.lineTo(1.15,1.55);s.holes.push(o)}
   else{s.moveTo(0,0);s.lineTo(D-.35,0);s.lineTo(D-.35,.25);s.lineTo(.9,1.75);s.lineTo(0,1.75);s.lineTo(0,0)}
   const g=new THREE.ExtrudeGeometry(s,{depth:.24,bevelEnabled:false,curveSegments:C.Q?18:10}),uv=g.attributes.uv,po=g.attributes.position;for(let i=0;i<po.count;i++)if(Math.abs(g.attributes.normal.getZ(i))>.5)uv.setXY(i,po.getX(i),po.getY(i));
   /* x bryły = na zewnątrz od domu (−e), z = w głąb */
   const q=P(0,w);M_.makeBasis(new THREE.Vector3(-D18.e[0],0,-D18.e[1]),new THREE.Vector3(0,1,0),new THREE.Vector3(D18.e[1]*-1*-1,0,-D18.e[0]).multiplyScalar(1)).setPosition(q[0],0,q[1]);put('plaster',g,M_,front?'#dacdb2':'#e5dbc2')};
  pas(w0,1);pas(w1-.24,0);
  box('concrete',-D/2,hp,(w0+w1)/2,D+.35,.16,w1-w0+.35,[.42,.43,.44]);box('steel',-D/2,hp+.12,(w0+w1)/2,D+.45,.05,w1-w0+.45,ocy);
  box('plaster',-D+.17,0,w1-.17,.34,hp,.34,hex('#a86f50'));box('plaster',-D+.17,0,w0+.17,.34,hp,.36,hex('#a86f50'));box('plaster',-.17,0,w1-.17,.34,hp,.34,tyn2);
  const n=11;for(let i=0;i<n;i++)box('concrete',-D+.05+.3*(i+.5),0,(w0+w1)/2,.32,(i+1)*.158,w1-w0-.5,[.78,.76,.72]);box('concrete',-.45,0,(w0+w1)/2,.95,1.74,w1-w0-.5,[.78,.76,.72]);
  box('wood',-.04,1.74,(w0+w1)/2,.08,2.08,1.02,hex('#4a2f22'));box('glassd',-.09,2.7,(w0+w1)/2,.03,.85,.6,[.2,.24,.28]);
  // czarne balustrady: w łuku i od podwórza
  for(const[w,a,b,ya,yb,k]of[[w0+.12,1.2,3.6,1.55,.65,.95],[w1-.12,.95,D-.4,1.8,.32,.95]]){pret('paint',p3(-a,ya+k,w),p3(-b,yb+k,w),.05,'#121214');const m=Math.round((b-a)/.13);for(let i=0;i<=m;i++){const t=i/m,u=-(a+(b-a)*t),y=ya+(yb-ya)*t;pret('paint',p3(u,y-.02,w),p3(u,y+k,w),.022,'#121214')}}
  rura(-.12,w0-.08);const c=P(-D/2,(w0+w1)/2);C.rect(c[0],c[1],D+.1,w1-w0,A);
  box('concrete',-D-.7,0,(w0+w1)/2,1.4,.08,w1-w0+.3,[.8,.78,.74])}
 // drzwi od strony sąsiada, ciemna wnęka
 box('wood',L+.005,.2,8.4,.05,2.1,.95,hex('#3a2820'));box('concrete',L+.45,0,8.4,.9,.16,1.4,[.78,.76,.72]);
 // balkon z tyłu na filarze z łukiem, brązowa balustrada
 {const u0=.15,u1=3.7,d=1.8;box('concrete',(u0+u1)/2,2.92,G+d/2,u1-u0,.18,d,[.7,.68,.64]);box('plaster',u0+.2,0,G+d-.2,.36,2.95,.36,tyn2);box('plaster',u1-.2,0,G+d-.2,.36,2.95,.36,tyn2);box('plaster',(u0+u1)/2,2.55,G+d-.2,u1-u0,.4,.3,tyn2);
  const T=(a,b)=>{pret('wood',p3(a[0],4,a[1]),p3(b[0],4,b[1]),.07,'#6b3b26');pret('wood',p3(a[0],3.2,a[1]),p3(b[0],3.2,b[1]),.05,'#6b3b26');const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.round(l/.14);for(let i=0;i<=m;i++){const t=i/m;pret('wood',p3(a[0]+(b[0]-a[0])*t,3.1,a[1]+(b[1]-a[1])*t),p3(a[0]+(b[0]-a[0])*t,4,a[1]+(b[1]-a[1])*t),.028,'#7a4630')}};T([u0+.05,G],[u0+.05,G+d-.05]);T([u0+.05,G+d-.05],[u1-.05,G+d-.05]);T([u1-.05,G+d-.05],[u1-.05,G]);
  box('wood',1.9,3.1,G+.03,.95,2.1,.07,hex('#4a2f22'));box('glassd',1.9,3.95,G+.08,.6,1.1,.03,[.2,.24,.28]);for(const u of[u0+.2,u1-.2]){const q=P(u,G+d-.2);C.rect(q[0],q[1],.36,.36,A)}}
 // kolizje obrysu
 const ob=[[0,0],[L,0],[L,10.4],[5.84,10.4],[5.84,G],[0,G]].map(q=>P(...q));ob.forEach((a,i)=>C.seg0(...a,...ob[(i+1)%6]));
 {const q=P(L+1,8.4);h.door=q;h.dA=A+Math.PI/2;h.dN=[D18.e[0],D18.e[1]]}h.fe=0;h.o={flat:1};h.H_=H;
}
// płot z granitu i kutych przęseł, furtka, bramy, chodnik z płyt, drewno, tablica i szafki
function plot18(C){const{B,D,put,st}=C,pret=D18.pret,cz='#17181a',gr=[1,1,1];
 const slup=(x,z,a,h=1.32,w=.52)=>{B.box('granit',x,0,z,w,h,w,a,gr);B.box('granit',x,h,z,w+.08,.13,w+.08,a,[.9,.9,.88]);addSeg(x-.2,z,x+.2,z,'plot')};
 const kolo=(x,y,z,r,a,o=4.4,s=0)=>{const g=new THREE.TorusGeometry(r,.013,4,C.Q?14:9,o);g.rotateZ(s);put('paint',g,M4(x,y,z,0,-a,0),cz)};
 // przęsło: łuk w górę między słupkami, groty, zawijasy pośrodku
 const prz=(a,b,mur=1,luk=.34,seg=1)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),A=Math.atan2(dz,dx),y0=mur?.5:.12,yt=t=>1.12+Math.sin(t*Math.PI)**1.5*luk,p=(t,y)=>[a[0]+dx*t,y,a[1]+dz*t];if(seg)addSeg(...a,...b,'plot');
  if(mur)B.box('granit',(a[0]+b[0])/2,0,(a[1]+b[1])/2,L-.3,.42,.36,A,gr);
  const N=C.Q?12:6;for(let i=0;i<N;i++)pret('paint',p(i/N,yt(i/N)),p((i+1)/N,yt((i+1)/N)),.035,cz,.045);pret('paint',p(0,y0+.06),p(1,y0+.06),.03,cz);
  const m=Math.max(5,Math.round(L/(C.Q?.135:.2)));for(let i=1;i<m;i++){const t=i/m,q=p(t,0),y=yt(t);pret('paint',[q[0],y0,q[2]],[q[0],y+.12,q[2]],.018,cz);if(C.Q)put('paint',new THREE.ConeGeometry(.024,.09,4),M4(q[0],y+.16,q[2]),cz)}
  const c=p(.5,0),yc=(y0+yt(.5))/2,ux=dx/L,uz=dz/L;for(const s of[-1,1]){kolo(c[0]+ux*s*.07,yc+.17,c[2]+uz*s*.07,.075,A,4.6,s>0?-1.4:0);kolo(c[0]+ux*s*.07,yc-.17,c[2]+uz*s*.07,.075,A,4.6,s>0?-2.9:1.5);kolo(c[0]+ux*s*L*.27,yc-.04,c[2]+uz*s*L*.27,.055,A,4.6,s)}return A};
 const ciag=(a,b,k,o)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/k)),A=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<n;i++){const q=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],w=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n];slup(...q,A);prz(q,w)}if(o)slup(...b,A)};
 const F=t=>[10.6-.868*t,25.2+.497*t],f0=[28.6,14.9],A=Math.atan2(.497,-.868);
 ciag(f0,F(2.35),2.75,1);                                    // front do furtki
 {const a=F(2.6),b=F(3.8);const e=[a[0]+.43*1.1,a[1]+.9*1.1];prz(a,e,0,.4,0);slup(...F(4.05),A);D18.furtka=[(a[0]+b[0])/2,(a[1]+b[1])/2]}// furtka uchylona do środka
 {const a=F(4.3),m=F(6.6),b=F(8.9);prz(a,m,0,.42);prz(m,b,0,.42);const q=m;B.box('paint',q[0],0,q[1],.09,1.42,.09,A,[.09,.09,.1]);slup(...F(9.15),A)}// brama dwuskrzydłowa
 ciag(f0,[30.8,16.4],2.7);ciag([30.8,16.4],[39.6,31.5],2.75,1);// narożnik i Polna
 {const a=[40,32.2],b=[42.4,36.4],m=[41.2,34.3];prz(a,m,0,.42);prz(m,b,0,.42);for(const q of[a,b])B.box('paint',q[0],0,q[1],.15,1.6,.15,A,[.11,.11,.12]);for(const q of[a,b])put('wood',new THREE.SphereGeometry(.1,8,6),M4(q[0],1.68,q[1]),'#9a5a34')}
 // chodnik z płyt od furtki wzdłuż boku domu
 const pl=(P,w)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/.85),an=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let j=0;j<n;j++){const t=(j+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;B.box('concrete',x,0,z,L/n-.03,.045+hash(i,j)*.02,w,an+(hash(j,i)-.5)*.05,[.74,.72,.67].map(v=>v*(.88+hash(j,i+5)*.18)))}}};
 const s1=D18.P(D18.L+1,.2),s2=D18.P(D18.L+1,12);pl([D18.furtka,s1,s2],.95);
 // dwa pasy płyt od bramy przy Polnej do ganku
 {const a=[41.4,34.4],b=D18.P(-3,14.2);for(const o of[-.75,.75]){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);pl([[a[0]-dz/l*o,a[1]+dx/l*o],[b[0]-dz/l*o,b[1]+dx/l*o]],.6)}pl([D18.P(-5.4,10.7),D18.P(-5.2,14)],1)}
 // stos drewna i szopa z desek w głębi
 {const q=D18.P(10.2,14.6);B.box('logs',q[0],.03,q[1],4.6,1.15,1,D18.A,[1,1,1]);addRect(q[0],q[1],4.6,1,D18.A);for(let i=0;i<(C.Q?34:14);i++){const g=new THREE.CylinderGeometry(.1+hash(i,1)*.07,.11+hash(i,2)*.07,.75,7);const w=D18.P(7.2+hash(i,3)*2.6,12.9+hash(i,4)*1.1);put('bark',g,M4(w[0],.12+hash(i,5)*.4,w[1],1.57,hash(i,6)*6,0),i%3?'#c9a27a':'#8a6a4e')}}
 for(const q of D18.drzewa)if(q[4]){put('concrete',new THREE.CylinderGeometry(.17,.24,q[4]+.8,9),M4(q[1],(q[4]+.6)/2,q[2]),'#5e4d40');addSeg(q[1]-.15,q[2],q[1]+.15,q[2],'pien')}
 // kwiaty w trawie pod frontem
 const kw=new THREE.IcosahedronGeometry(.05,0);for(let i=0;i<(C.Q?90:30);i++){const q=D18.P(hash(i,11)*11-1.5,-.5-hash(i,12)**1.6*6),t=i%9;put('cloth',kw,M4(q[0],.13+hash(i,13)*.12,q[1]),t<6?'#ffd21c':t<8?'#f4f2ea':'#e2574a')}
 // tablica informacyjna (treść zmyślona) i szafki przy narożniku
 {const x=16.2,z=23.6,a=Math.atan2(14.9-25.2,28.6-10.6);for(const o of[-.75,.75])B.box('steel',x+Math.cos(a)*o,0,z+Math.sin(a)*o,.07,2.9,.07,a,[.7,.72,.74]);const m=C.F.poster({w:1.9,h:1.25,t:'TU POWSTAŁA TABLICA',s:'koszt tablicy: 100% inwestycji. termin: był',bg:'#f1f1ee',fg:'#b3202c'});m.position.set(x+Math.sin(a)*.06,2.3,z-Math.cos(a)*.06);m.rotation.y=Math.PI-a;st.add(m);B.box('white',x,1.67,z,1.92,1.27,.05,a,[.8,.8,.8]);addSeg(x-.7,z+.4,x+.7,z-.4,'plot')}
 for(const[x,z,w,h2,d]of[[33.3,18.5,.75,1.45,.4],[34.1,19.8,.45,1,.35],[32.2,16.9,1.15,1.6,.45]]){const a=Math.atan2(31.5-16.4,39.6-30.8);B.box('concrete',x,0,z,w+.06,.12,d+.06,a,[.6,.6,.58]);B.box('white',x,.12,z,w,h2,d,a,[.88,.88,.85]);B.box('white',x,h2+.1,z,w+.1,.07,d+.1,a,[.8,.8,.78]);for(const o of[-.02,w*.24])B.box('paint',x+Math.cos(a)*o+Math.sin(a)*(d/2+.01),.8,z+Math.sin(a)*o-Math.cos(a)*(d/2+.01),.03,.22,.03,a,[.15,.15,.16]);addRect(x,z,w,d,a)}
}
