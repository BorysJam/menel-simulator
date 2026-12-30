'use strict';
// ---------- trzy miejsca z ulicy Kościuszkowców odwzorowane z widoku ulicy: sklep z punktem aptecznym, szary dom naprzeciwko, beżowy dom z czarnym dachem ----------
// Układ każdej bryły: u wzdłuż frontu (od lewej, patrząc z jezdni), w w głąb działki.
const KS=(()=>{
 const uk=(O,e)=>{const l=Math.hypot(...e),E=[e[0]/l,e[1]/l],V=[E[1],-E[0]];return{O,e:E,v:V,A:Math.atan2(E[1],E[0]),P:(u,w)=>[O[0]+E[0]*u+V[0]*w,O[1]+E[1]*u+V[1]*w]}};
 const FS=uk([-80-.868*23.9-.496*9.9,70+.496*23.9-.868*9.9],[.868,-.496]),FA=uk([-80-.868*33.9-.496*10.6,70+.496*33.9-.868*10.6],[.868,-.496]);
 const F19=uk([0,32],[-12,7]),F29=uk([-115.67,99.3],[-8.66,5]);
 const pol=(F,l)=>l.map(q=>F.P(...q)),dz=[pol(F19,[[-1.5,-4],[33,-4],[33,1.6],[26,2],[26,24],[-1.5,24]]),pol(F29,[[-26,-4],[18.5,-4],[18.5,24],[-26,24]])];
 const O={FS,FA,F19,F29,w:(x,z)=>dz.some(p=>inPoly(p,x,z)),SEED:{235:[635059318,77],204:[968282573,79],257:[986420860,105]}};
 // rodzaj (0 drzewo liściaste, 2 jabłonka, 3 sosna, 4 świerk, 5 krzak), u, w, wielkość
 O.drzewa=[[F29,0,-9,5.5,1.35],[F29,0,-3.6,15,1.05],[F29,2,-15,7,.8],[F29,2,-19,9.5,.75],[F29,2,-11.5,12,.7],[F29,0,15.6,14.5,.95],[F29,5,13.2,14,1.1],
  [F19,4,20.5,14.5,.5],[F19,4,23.4,9.5,.42],[F19,4,16.8,16.5,.62],[F19,0,24.4,14.6,.55],[F19,5,18.4,9.6,1],[F19,5,21.6,6.4,.9],[F19,5,24.6,5.4,.8],[F19,2,20.8,10.4,.5],[F19,0,-2.6,7.5,.85],[F19,3,-.4,-1.15,.42],[F19,3,.45,-.8,.37]].map(([F,k,u,w,s])=>[k,...F.P(u,w),s]);
 const skip={4:1,224:1,225:1,235:1};O.bruk=(x,z)=>{const t=(F,u0,u1,w0,w1)=>{const X=x-F.O[0],Z=z-F.O[1],u=X*F.e[0]+Z*F.e[1],w=X*F.v[0]+Z*F.v[1];return u>u0&&u<u1&&w>w0&&w<w1};return t(FS,-10.4,11,-6.5,.3)||t(F19,16,18,-3.3,3.5)||t(F19,19.4,25.2,-3.3,11)||t(F29,-2.4,4.3,-2.8,4.8)||t(F29,-2.4,0,-1,17)};O.moj=h=>!h.k.startsWith('dt')&&skip[h.i]&&(h.i!==4||h.poly);

 // ---- wspólne klocki ----
 let C,B,D,put,st,win,M;const BR=[1.2,.76,.6],CZ=hex('#a04e34'),GRAF=hex('#3a3c41'),BEZ=hex('#cdb795'),wh=hex('#e9e6de');
 const M_=()=>new THREE.Matrix4(),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const kl=F=>{const{P,A}=F,box=(m,u,y,w,su,h,sw,c,ao)=>{const q=P(u,w);B.box(m,q[0],y,q[1],su,h,sw,A,c,ao)},p3=(u,y,w)=>{const q=P(u,w);return[q[0],y,q[1]]};
  return{P,A,box,p3,
   sc:(m,a,b,y0,y1,c,ao=.76)=>{const p=P(...a),q=P(...b);B.quad(m,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],c,null,ao)},
   geo:(m,g,u,y,w,c,ry=0,s=[1,1,1])=>{const q=P(u,w);put(m,g,M4(q[0],y,q[1],0,-A+ry,0,...s),c)},
   /* bryła z wycięciami: kształt w metrach (x=u, y=wysokość), wypchnięta na zewnątrz */
   plyta:(m,s,w,d,c,seg=14)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:seg}),uv=g.attributes.uv,po=g.attributes.position;for(let i=0;i<po.count;i++)if(Math.abs(g.attributes.normal.getZ(i))>.5)uv.setXY(i,po.getX(i),po.getY(i));const q=P(0,w);put(m,g,M_().makeBasis(V3(F.e[0],0,F.e[1]),V3(0,1,0),V3(-F.v[0],0,-F.v[1])).setPosition(q[0],0,q[1]),c)},
   /* dach dwuspadowy, kalenica wzdłuż u */
   dach:(u0,u1,w0,w1,y,pit,ov,m,c,gm,gc,ovs=ov,obr=[.3,.17,.13])=>{const t=Math.tan(pit),mid=(w0+w1)/2,yr=y+(w1-w0)/2*t,ye=y-ov*t,a=u0-ovs,b=u1+ovs,L=b-a,sl=Math.hypot(mid-w0+ov,yr-ye),uv=[0,0,L,0,L,sl,0,sl];B.quad(m,p3(a,ye,w0-ov),p3(b,ye,w0-ov),p3(b,yr,mid),p3(a,yr,mid),c,uv);B.quad(m,p3(b,ye,w1+ov),p3(a,ye,w1+ov),p3(a,yr,mid),p3(b,yr,mid),c,uv);
    if(gm){B.tri(gm,p3(u1,y,w0),p3(u1,y,w1),p3(u1,yr,mid),gc);B.tri(gm,p3(u0,y,w1),p3(u0,y,w0),p3(u0,yr,mid),gc)}
    /* podbitka, wiatrownice, rynny, gąsiory */
    const pod=.1;B.quad('wood',p3(b,ye-pod,w0-ov),p3(a,ye-pod,w0-ov),p3(a,yr-pod,mid),p3(b,yr-pod,mid),obr);B.quad('wood',p3(a,ye-pod,w1+ov),p3(b,ye-pod,w1+ov),p3(b,yr-pod,mid),p3(a,yr-pod,mid),obr);
    for(const[U,s]of[[a,-1],[b,1]])for(const[W0,z]of[[w0-ov,1],[w1+ov,-1]]){const A0=p3(U+s*.01,ye-.16,W0),B0=p3(U+s*.01,yr-.16,mid),C0=p3(U+s*.01,yr+.05,mid),D0=p3(U+s*.01,ye+.05,W0);s*z>0?B.quad('wood',A0,B0,C0,D0,obr):B.quad('wood',B0,A0,D0,C0,obr)}
    box('tile',(a+b)/2,yr-.05,mid,L,.13,.24,c.map(v=>v*.85));for(const W0 of[w0-ov-.05,w1+ov+.05])box('steel',(a+b)/2,ye-.1,W0,L,.12,.13,obr.map(v=>v*1.1));return{yr,mid,ye,y:w=>y+(Math.min(w-w0,w1-w))*t}},
   slup:(m,u,w,s,h,c,cap)=>{box(m,u,0,w,s,h,s,c);if(cap)box('concrete',u,h,w,s+.1,.07,s+.1,cap)},
   seg:(a,b,t)=>addSeg(...P(...a),...P(...b),t),rect:(u,w,su,sw)=>{const q=P(u,w);addRect(q[0],q[1],su,sw,A)},
   zie:(m,l,c,y=.024,s=1)=>{const q=l.map(a=>P(...a));D.quad(m,...q.map(a=>[a[0],y,a[1]]),c,l.map(a=>[a[0]/s,a[1]/s]).flat())},
   okno:(a,b,t,y,w,h,wc,lit)=>win(P(...a),P(...b),t,y,w,h,lit??hash(t*7,y*3+a[0])<.4,wc),
   rura:(u,w,H,c=[.24,.17,.15])=>{box('steel',u,.1,w,.085,H-.1,.085,c)},
   tab:(t,w,h,bg,fg,u,y,wO,o)=>{const m=typeof t==='function'?t():sign(t,w,h,bg,fg,o),q=P(u,wO);m.position.set(q[0],y,q[1]);m.rotation.y=-A;st.add(m);return m}}};
 const init=c=>{C=c;({B,D,put,st,win,M}=c)};
 const obraz=(W0,H0,w,h,f,o={})=>{const c=document.createElement('canvas');c.width=W0;c.height=H0;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.45,...o}))};

 // ================= szary dom z dobudówką, naprzeciw apteki =================
 O.dom29=(h,c)=>{init(c);const F=F29,K=kl(F),{box,sc,p3,P,okno}=K,ty=hex('#b3b0a6'),ci=hex('#9f9c93'),ja=hex('#c4c1b6'),H=3.75,G=12,dk=hex('#8e3426');
  // bryła główna u 2.5–10, szczytem do ulicy; jaśniejszy pas nad ziemią i gzyms cokołu
  for(const[a,b]of[[[2.5,0],[10,0]],[[10,0],[10,G]],[[10,G],[2.5,G]],[[2.5,G],[2.5,0]]]){sc('plaster',a,b,0,H,ty);K.seg(a,b)}
  box('plaster',6.25,0,-.04,7.56,.42,.1,ja);box('plaster',6.25,.42,-.035,7.54,.62,.09,ci);box('concrete',6.25,1.04,-.05,7.6,.05,.14,ci);for(const u of[10.03])box('plaster',u,0,G/2,.08,1.05,G,ci);
  const R=uk(P(10,0),F.v),r=kl(R),d=r.dach(0,G,0,7.5,H,.93,.35,'tile',dk,'plaster',ty,.38,[.23,.11,.09]);
  // łaty i zacieki na niedokończonym tynku
  for(let i=0;i<14;i++)box('plaster',2.9+hash(i,3)*6.6,1.2+hash(i,5)*2,-.004,.5+hash(i,7)*1.1,.3+hash(i,9)*.7,.02,(i%2?ty:ja).map(v=>v*(.94+hash(i,2)*.08)));for(let i=0;i<5;i++)box('plaster',4.4+i*.85,4.1+hash(i,4)*1.8,-.004,.7,.6,.02,ty.map(v=>v*(.95+hash(i,8)*.08)));
  // okna w szczycie: dwa na parterze, jedno na piętrze, świetlik pod kalenicą
  const f=[[2.5,0],[10,0]],rm=ty.map(v=>v*.86);okno(...f,2.45,1.75,1.55,1.35,rm);okno(...f,5.75,1.8,.95,1.25,rm);okno(...f,3.75,4.75,1.35,1.2,rm);okno(...f,3.75,7.1,.4,.42,rm);for(const[u,w]of[[4.95,1.55],[8.25,.95],[6.25,1.35]])box('white',u,u===6.25?4.67:u<6?1.67:1.72,-.12,w+.2,.05,.24,[.92,.92,.9]);
  const g=[[10,0],[10,G]];okno(...g,3.2,1.8,1.1,1.2,rm);okno(...g,7.2,1.8,1.1,1.2,rm);okno([10,G],[2.5,G],3.5,1.8,1.3,1.2,rm);okno([10,G],[2.5,G],3.75,4.75,1.2,1.2,rm);
  K.rura(2.55,-.08,H-.2);K.rura(10.08,.12,H-.2);
  // komin z czerwonej cegły
  box('brick',6.6,H+3.6,8.6,.62,2.6,.62,[1,.72,.62]);box('concrete',6.6,H+6.2,8.6,.78,.09,.78,[.7,.68,.66]);
  // dobudówka z płaskim dachem, na nim balkon
  const hd=3.3;sc('plaster',[0,G],[0,4.6],0,hd,ty);sc('plaster',[2.5,G],[0,G],0,hd,ty);K.seg([0,G],[0,4.6]);K.seg([2.5,G],[0,G]);box('plaster',-.03,0,8.3,.08,.85,7.4,ci);okno([0,G],[0,4.6],1.7,1.45,1.15,1.15,rm);okno([0,G],[0,4.6],4.1,1.45,1.35,1.15,rm);
  box('concrete',1.05,hd,8.2,2.7,.16,8,[.36,.31,.29]);box('steel',-.36,hd-.02,8.2,.12,.14,8.1,[.24,.13,.11]);
  // wnęka wejściowa: kremowe ściany, brązowe drzwi, stopnie
  sc('plaster',[0,4.6],[.35,4.6],0,hd,ty);sc('plaster',[0,6],[2.5,6],.75,hd,hex('#e4d6a8'));box('plaster',.17,0,5.3,.34,hd,1.4,ty);box('plaster',.355,.75,5.3,.03,hd-.8,1.36,hex('#e4d6a8'));box('plaster',2.48,.75,5.3,.03,hd-.8,1.36,hex('#e4d6a8'));box('concrete',1.42,0,5.3,2.2,.75,1.5,[.72,.7,.66]);box('plaster',1.42,hd-.55,4.65,2.2,.5,.12,ty);
  box('wood',1.25,.75,5.95,1,2.05,.08,hex('#5b2c1e'));box('glassd',1.25,1.55,5.9,.34,.95,.03,[.25,.22,.2]);box('steel',1.62,1.7,5.88,.05,.2,.05,[1,.9,.6]);box('paint',2.1,2.6,5.93,.16,.24,.1,[.85,.84,.8]);
  for(let i=0;i<4;i++)box('concrete',1.35,0,4.42-i*.3,2,.6-i*.15,.32,[.8,.78,.74].map(v=>v*(.92+hash(i,6)*.1)));K.rect(1.42,5.2,2.2,1.9);K.rect(1.35,3.95,2,1.1);
  // balustrada tarasu
  const pr=(a,b)=>{const p=P(...a),q=P(...b);panel(B,'f_bars',p[0],p[1],q[0],q[1],hd+.16,hd+1.1,[.12,.12,.13],Math.hypot(a[0]-b[0],a[1]-b[1])/2.6);panel(B,'f_bars',q[0],q[1],p[0],p[1],hd+.16,hd+1.1,[.12,.12,.13],Math.hypot(a[0]-b[0],a[1]-b[1])/2.6)};pr([-.1,G],[-.1,4.4]);pr([-.1,4.4],[2.4,4.4]);
  // lukarna z brązową blachą w szczycie i drzwiami na taras
  {const w0=6.2,w1=9,uf=2.35,y0=hd+.1,y1=6.05,ub=6.2;box('plaster',(uf+ub)/2,y0,(w0+w1)/2,ub-uf,y1-y0,w1-w0,ty);const L=uk(P(uf,w1),[-F.v[0],-F.v[1]]),l=kl(L);// front lukarny patrzy w lewo (−u)
   const Ls=uk(L.P(0,0),L.v),ls=kl(Ls);void ls;const t=.72,m=(w1-w0)/2,yr=y1+m*t,ov=.32;const q=(a,y,b)=>l.p3(a,y,b);B.tri('metal',q(0,y1,-.02),q(w1-w0,y1,-.02),q(m,yr,-.02),hex('#5d463c'));for(let i=0;i<9;i++){const u=.3+i*.275,hh=(m-Math.abs(u-m))*t;l.box('metal',u,y1,-.035,.03,hh,.03,hex('#46342c'))}
   const e=y1-ov*t,bk=4.2,sl=Math.hypot(m+ov,yr-e),uv=[0,0,bk,0,bk,sl,0,sl];B.quad('tile',q(-ov,e,bk),q(-ov,e,-.4),q(m,yr+.05,-.4),q(m,yr+.05,bk),dk,uv);B.quad('tile',q(w1-w0+ov,e,-.4),q(w1-w0+ov,e,bk),q(m,yr+.05,bk),q(m,yr+.05,-.4),dk,uv);
   for(const s of[-1,1]){const a=q(s<0?-ov:w1-w0+ov,e-.12,-.41),b=q(m,yr-.1,-.41),c2=q(m,yr+.1,-.41),d2=q(s<0?-ov:w1-w0+ov,e+.08,-.41);s<0?B.quad('wood',a,b,c2,d2,[.23,.11,.09]):B.quad('wood',b,a,d2,c2,[.23,.11,.09])}
   win(L.P(0,0),L.P(w1-w0,0),m,hd+.35,1.15,1.95,false,rm)}
  // flaga na drzewcu przy rogu
  {const a=P(2.75,-.05),b=P(1.95,-1.05),pt=t=>[a[0]+(b[0]-a[0])*t,3+t*.75,a[1]+(b[1]-a[1])*t];D18.pret('steel',pt(0),pt(1),.03,'#c9ccd0');for(const[k,c]of[[0,'#f4f4f2'],[1,'#d4213d']]){const g=[pt(.35),pt(1)],y=-k*.3;for(const s of[0,1]){const q=[[g[0][0],g[0][1]+y-.3,g[0][2]],[g[1][0],g[1][1]+y-.36,g[1][2]],[g[1][0],g[1][1]+y-.02,g[1][2]],[g[0][0],g[0][1]+y,g[0][2]]];s?B.quad('cloth',...q,hex(c)):B.quad('cloth',q[1],q[0],q[3],q[2],hex(c))}}}
  h.door=P(1.35,2.6);h.dA=F.A;h.dN=[-F.v[0],-F.v[1]];h.fe=null;h.o={};h.H_=H};
 const plot29=()=>{const K=kl(F29),{box,P,slup}=K;
  // podjazd z czerwonawej kostki z szarym pasem, trawnik przed domem, betonowe ślady do bramy
  K.zie('paving',[[-2.2,-2.6],[4.2,-2.6],[2.4,.4],[-2.2,.4]],[1.05,.78,.68]);K.zie('paving',[[-2.2,.4],[2.4,.4],[2.4,4.6],[-2.2,4.6]],[1.05,.78,.68]);K.zie('paving',[[-2.2,4.6],[-.1,4.6],[-.1,17],[-2.2,17]],[1.05,.78,.68]);K.zie('paving',[[-2.05,-2.6],[-1.75,-2.6],[-1.75,17],[-2.05,17]],[.62,.62,.64],.03);K.zie('paving',[[3.7,-2.6],[4.1,-2.6],[2.5,.2],[2.15,.2]],[.62,.62,.64],.03);
  for(const u of[11.15,12.55])for(let i=0;i<6;i++)box('concrete',u,.0,-3+i*.55,.5,.045,.5,[.72,.71,.68]);box('concrete',14.45,0,-1.55,1.15,.06,3.1,[.78,.76,.72]);box('concrete',16.6,0,-1.7,2.3,.05,2.6,[.72,.7,.66]);
  // wysoki żywopłot na zielonym płocie z czarną folią u dołu, tabliczka ulicy
  const zy=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/1.5),al=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<n;i++){const t=(i+.5)/n,u=a[0]+(b[0]-a[0])*t,w=a[1]+(b[1]-a[1])*t,q=P(u,w),an=F29.A-al*0;const lz=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]);B.box('hedge',q[0],.42,q[1],lz?L/n+.04:.95,1.35+hash(i,a[0])*.09,lz?.95:L/n+.04,an,[1.05,1.15,.8].map(v=>v*(.92+hash(i,4)*.14)));for(let j=0;j<(C.Q?5:2);j++){const s=P(u+(hash(i,j)-.5)*1.4*(lz?1:.5),w+(hash(j,i)-.5)*(lz?.6:1.4));put('hedge',new THREE.IcosahedronGeometry(.26+hash(i,j+3)*.16,1),M4(s[0],1.72+hash(i,j+5)*.1,s[1],0,i+j,0,1.3,.6,1.3),'#c8d890')}}K.seg(a,b,'plot')};
  zy([-2.95,-.2],[-25,-.2]);zy([-2.95,.6],[-2.95,13]);
  for(let i=0;i<=9;i++){const u=-2.5-i*2.5;box('steel',u,0,-.72,.07,1.6,.07,hex('#1f5a3a'));if(i<9){const a=P(u,-.52),b=P(u-2.5,-.52);panel(B,'f_mesh',b[0],b[1],a[0],a[1],.4,1.45,[.16,.36,.24],8,4);box('paint',u-1.25,.02,-.8,2.46,.4,.03,[.05,.05,.055]);for(let j=0;j<3;j++)if(hash(i,j+9)<.7)box('stone',u-.4-j*.75,.42,-.72,.3+hash(i,j)*.2,.11,.2,[1.1,1,.85])}}
  K.tab(()=>obraz(256,64,.95,.24,x=>{x.fillStyle='#152a6a';x.fillRect(0,0,256,64);x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(5,5,246,54);x.fillStyle='#fff';x.font='800 33px Overpass,Arial';x.textAlign='center';x.fillText('Kościuszkowców',128,44,232)}),.95,.24,0,0,-3.35,1.3,-.86);
  // rozwarta brama z siatki w rdzawej ramie, zielone słupki
  const sk=(a,b)=>{const p=P(...a),q=P(...b),ru=[.34,.17,.13],r=[p[0],q[0]];void r;for(const y of[.12,.5,1.3])D18.pret('metal',[p[0],y,p[1]],[q[0],y,q[1]],.045,'#5a3128');for(const z of[p,q])D18.pret('metal',[z[0],.1,z[1]],[z[0],1.32,z[1]],.045,'#5a3128');D18.pret('metal',[p[0],.5,p[1]],[q[0],1.3,q[1]],.035,'#5a3128');D18.pret('metal',[p[0],1.3,p[1]],[q[0],.5,q[1]],.035,'#5a3128');panel(B,'f_mesh',p[0],p[1],q[0],q[1],.5,1.3,[.36,.26,.22],5,3);panel(B,'metal',p[0],p[1],q[0],q[1],.12,.5,ru);panel(B,'metal',q[0],q[1],p[0],p[1],.12,.5,ru);K.seg(a,b,'plot')};
  sk([.75,.35],[2.05,-.1]);sk([2.05,-.1],[2.45,-.1]);for(const[u,w]of[[2.02,-.12],[2.44,-.3]])box('steel',u,0,w,.08,1.62,.08,hex('#3d5a40'));sk([-2.35,-.1],[-2.35,2]);
  // po prawej: tynkowane słupki, brązowa brama i furtka, blaszane przęsła
  const bz=hex('#c9ab88');for(const u of[10.45,13.55,15.35])slup('plaster',u,.25,.55,1.62,bz,[.75,.7,.64]);const bl=(u0,u1,rib)=>{const L=u1-u0;box('metal',(u0+u1)/2,.1,.25,L,1.42,.05,[.3,.2,.17]);if(rib)for(let i=0;i<L/.24;i++)box('metal',u0+.12+i*.24,.1,.21,.11,1.45,.04,[.27,.17,.15]);K.seg([u0,.25],[u1,.25],'plot')};bl(10.72,12);bl(12.02,13.28);bl(13.82,15.08);bl(15.62,18.4,1);box('steel',14.9,.85,.2,.1,.05,.06,[1,1,1]);
  // garaż z pustaków w głębi i niebieskie auto
  {const u=14.8,w=18.5;box('silic',u,0,w,4.2,2.8,5.5,[.86,.84,.8]);box('concrete',u,2.8,w,4.6,.14,5.9,[.45,.45,.45]);box('wood',u-.5,.02,w-2.78,2.5,2.15,.06,[.38,.25,.2]);K.rect(u,w,4.2,5.5);const q=P(14.2,12.4),g=car(0x2a4f9a,'kompakt'),a=F29.A+Math.PI/2;st.add(bakeCar(g,q[0],q[1],a));addRect(q[0],q[1],g.L,g.W,a)}
  const kw=[[11,4,.3],[10.7,6,.35],[11,8,.28]];kw.forEach(([u,w,r],i)=>{const q=P(u,w);put('hedge',new THREE.IcosahedronGeometry(r*1.5,1),M4(q[0],r,q[1],0,i),'#a8cc80');for(let j=0;j<6;j++)put('flow',new THREE.SphereGeometry(.09,6,5),M4(q[0]+Math.cos(j)*r*1.2,r*1.7,q[1]+Math.sin(j)*r*1.2),['#e0402a','#f0d040','#ffffff'][i])})};

 // ================= beżowy dom z czarną dachówką =================
 O.dom19=(h,c)=>{init(c);const F=F19,K=kl(F),{box,sc,P,okno,rura}=K,L=13.9,G=10.5,H=3.15,bn=hex('#3e2119');
  const kr=[[[0,0],[L,0]],[[L,0],[L,G]],[[L,G],[0,G]],[[0,G],[0,0]]];for(const[a,b]of kr){sc('plaster',a,b,0,H,BEZ);K.seg(a,b)}
  box('granit',L/2,0,-.03,L+.06,.56,.1,[.92,.88,.84]);box('granit',L+.03,0,G/2,.1,.5,G,[.92,.88,.84]);box('granit',-.03,0,G/2,.1,.5,G,[.92,.88,.84]);box('concrete',L/2,.55,-.05,L+.08,.03,.12,BEZ.map(v=>v*.8));
  const d=K.dach(0,L,0,G,H,.76,.62,'tile',GRAF,'plaster',BEZ,.55,[.17,.09,.07]);for(let i=0;i<17;i++)box('wood',.2+i*.84,H-.56,-.26,.1,.14,.5,bn);
  // trzy okna od ulicy: brązowe ramy i kasety rolet; środkowe z roletą w dół
  const ok=(u,w,y,hh,rol,br)=>{okno([0,0],[L,0],u,y,w,hh,br?bn:[.9,.88,.84],br?false:hash(u,2)<.5);for(const s of[-1,1])box('wood',u+s*(w/2+.1),y-.06,-.07,.12,hh+.3,.12,bn);box('wood',u,y-.1,-.1,w+.32,.08,.18,bn);box('wood',u,y+hh,-.12,w+.36,.26,.24,bn);if(rol){box('paint',u,y+hh*(1-rol),-.06,w,hh*rol,.05,[.33,.33,.35]);for(let i=0;i<hh*rol/.07;i++)box('paint',u,y+hh*(1-rol)+i*.07,-.09,w,.045,.02,[.38,.38,.4])}if(br)for(const s of[-1,0,1])box('wood',u+s*w*.47,y,-.045,s?.12:.16,hh,.05,hex('#4a2418'))};
  ok(2.9,1.8,1.3,1.35,.12,1);ok(6.95,1.25,1.3,1.35,.86);ok(10.65,1.85,1.32,1.32,.1);
  box('paint',13.15,2.72,-.02,.42,.2,.05,[.2,.14,.12]);rura(13.82,-.09,H-.2,[.17,.12,.1]);rura(.08,-.09,H-.2,[.17,.12,.1]);
  // szczyt od zachodu gładki, jedno okno w głębi; pas białej łaty od wschodu
  okno([L,0],[L,G],8.6,1.35,.85,1.15,bn);box('paint',L+.12,H+.35,5.9,.28,.35,.35,[.82,.82,.8]);okno([0,G],[0,0],7.6,1.35,1,1.15,bn);box('plaster',-.02,.5,1.3,.05,H-.6,2.5,hex('#dcd8cc'));okno([L,G],[0,G],6.2,1.2,1.4,1.3,bn);
  box('plaster',9.4,H+2.6,6.4,.72,2.7,.72,wh);box('concrete',9.4,H+5.3,6.4,.86,.09,.86,[.6,.58,.56]);
  // dwie niskie dobudówki od ogrodu
  for(const[a,b,w]of[[-.5,3,15.8],[4.7,7.7,12.95]]){const m=(a+b)/2,q=(G+w)/2;box('plaster',m,0,q,b-a,2.55,w-G,BEZ.map(v=>v*.94));K.rect(m,q,b-a,w-G);const p=K.p3;B.quad('tile',p(a-.25,2.55,w+.3),p(a-.25,3.15,G-.1),p(b+.25,3.15,G-.1),p(b+.25,2.55,w+.3),GRAF);B.quad('tile',p(b+.25,2.55,w+.3),p(b+.25,3.15,G-.1),p(a-.25,3.15,G-.1),p(a-.25,2.55,w+.3),GRAF)}
  box('wood',9.6,.15,G+.03,1,2.1,.08,bn);box('concrete',9.6,0,G+.6,1.7,.15,1.1,[.78,.76,.72]);
  h.door=P(17.1,2.6);h.dA=F.A;h.dN=[-F.v[0],-F.v[1]];h.fe=null;h.o={};h.H_=H};
 const plot19=()=>{const K=kl(F19),{box,P,slup}=K,ru=hex('#a8472c'),de=(i,j)=>[.78,.62,.5].map(v=>v*(.78+hash(i,j)*.36));
  // niski płot z desek na betonowym krawężniku, rdzawe słupki
  if(!M.zloty){M.zloty=M.hedge.clone();const t=M.hedge.map&&M.hedge.map.image;M.zloty=patch(new THREE.MeshStandardMaterial({vertexColors:true,color:new THREE.Color(5.4,3,.95),map:M.hedge.map,normalMap:M.hedge.normalMap,roughness:.9}),{});void t}const pl=(a,b,n,h0=.98)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),bok=Math.abs(b[1]-a[1])>Math.abs(b[0]-a[0]);for(let i=0;i<=n;i++)box('wood',a[0]+(b[0]-a[0])*i/n,.02,a[1]+(b[1]-a[1])*i/n,.15,h0+.14,.15,ru);for(let i=0;i<n;i++){const t=(i+.5)/n,u=a[0]+(b[0]-a[0])*t,w=a[1]+(b[1]-a[1])*t,l=L/n-.1;for(let j=0;j<5;j++)box('wood',u+(bok?0:0),.17+j*.165,w,bok?.04:l,.125,bok?l:.04,de(i*3+a[0],j));box('concrete',u,0,w,bok?.2:l+.12,.14,bok?l+.12:.2,[.62,.6,.57])}K.seg(a,b,'plot')};
  pl([-1.1,-1.95],[15.7,-1.95],7);pl([15.7,-1.95],[15.7,.1],1);pl([-1.1,-1.95],[-1.1,1.1],1);
  // rozłożysty złoty jałowiec
  for(let i=0;i<(C.Q?170:60);i++){const a=i*2.4,r=Math.sqrt(hash(i,1)),u=5.9+Math.cos(a)*r*3,w=-.85+Math.sin(a)*r*.72,y=.5+(1-r)*.85+hash(i,3)*.2,q=P(u,w);put('zloty',new THREE.IcosahedronGeometry(.27,1),M4(q[0],y+hash(i,7)*.12,q[1],hash(i,4)*1.2-.6,a,.45*Math.cos(a),1.3+hash(i,5)*.8,.42,.6),['#ffffff','#f4f0c0','#d8e8b0','#fff4c8'][i%4])}K.rect(5.9,-.85,5,1.1);
  {const q=P(0,-.9);addSeg(q[0]-.4,q[1],q[0]+.4,q[1],'plot')}
  // ogrodzenie z beżowych słupów i desek: furtka, brama przesuwna, dalej przęsła do sąsiada
  const wz=.75,mu=(u0,u1,h0,c=BEZ)=>{box('plaster',(u0+u1)/2,0,wz,u1-u0,h0,.24,c);box('concrete',(u0+u1)/2,h0,wz,u1-u0+.08,.05,.32,c.map(v=>v*.85));K.seg([u0,wz],[u1,wz],'plot')},ds=(u0,u1,y0,y1,w=wz)=>{const n=Math.round((y1-y0)/.17);for(let j=0;j<n;j++)box('wood',(u0+u1)/2,y0+j*.17,w,u1-u0,.135,.04,[.62,.55,.5].map(v=>v*(.8+hash(j,u0)*.35)));K.seg([u0,wz],[u1,wz],'plot')};
  mu(14,14.4,1.55);ds(14.4,16,.62,1.45);mu(14.4,16,.55);mu(16,16.35,1.6);
  ds(16.4,17.6,.12,1.5,1.35);W.gates.push(P(17,wz));mu(17.65,20.1,1.55);
  for(const u of[20.15,24.4])box('wood',u,.05,wz+.2,.1,1.45,.1,bn2);ds(20.1,24.45,.14,1.4,wz+.2);mu(24.5,24.9,1.5);for(let i=0;i<4;i++){const a=24.9+i*1.95;ds(a,a+1.6,.62,1.35);mu(a,a+1.6,.55);mu(a+1.6,a+1.95,1.5)}
  // ścieżka z czerwonej kostki z jasnym otokiem, żwirowy wjazd, trawnik
  K.zie('paving',[[16.2,-3.2],[17.8,-3.2],[17.8,3.4],[16.2,3.4]],[.98,.62,.54]);for(const u of[16.45,17.55])K.zie('paving',[[u-.09,-2.9],[u+.09,-2.9],[u+.09,3.2],[u-.09,3.2]],[1.15,1.12,1.05],.03);K.zie('paving',[[16.36,-2.95],[17.64,-2.95],[17.64,-2.77],[16.36,-2.77]],[1.15,1.12,1.05],.031);
  K.zie('gravel',[[19.6,-3.2],[25,-3.2],[25,.9],[19.6,.9]],[1,.95,.88]);K.zie('gravel',[[20.1,.9],[24.5,.9],[24.5,11],[20.1,11]],[1,.95,.88]);
  // kule: drzewko na pniu i trzy przy ścieżce, krzewy w ogrodzie
  const ku=(u,w,r,y,c='#7fae5c')=>{const q=P(u,w);put('hedge',new THREE.IcosahedronGeometry(r,3),M4(q[0],y,q[1],0,u),c)};{const q=P(15.35,-2.9);put('bark',new THREE.CylinderGeometry(.04,.05,.6,7),M4(q[0],.3,q[1]),'#7a6656');ku(15.2,-2.9,.46,.92);ku(15.6,-2.85,.4,.88)}ku(18.35,-2.3,.4,.36);ku(18.4,-1.5,.38,.34);ku(18.35,-.75,.36,.33);
  for(let i=0;i<16;i++){const u=18.6+hash(i,21)*6.6,w=4+hash(i,22)*11;if(u>19.8&&u<24.7&&w<11.4)continue;ku(u,w,.28+hash(i,23)*.4,.3,['#8fb45c','#e8d860','#6c9a58','#b05a4a'][i%4])}for(let i=0;i<7;i++){const q=P(15+i*1.45,18.5);thuja(put,q[0],q[1],2.6+hash(i,3)*1.1,.62,1+i%3)}for(const[u,w,H]of[[15.2,6,2.4],[25.4,8.5,3.6],[25.3,12,3],[19.2,13.6,2.2]]){const q=P(u,w);thuja(put,q[0],q[1],H,.6,1)}
  for(let i=0;i<9;i++){const u=15+i*.42,q=P(u,4.2+Math.sin(i)*.3);put('flow',new THREE.SphereGeometry(.12+hash(i,3)*.06,7,5),M4(q[0],.22,q[1]),['#e84a5a','#ffffff','#f0c040'][i%3])}};
 const bn2=hex('#3e2119');
 O.plot=c=>{init(c);plot29();plot19()};

 // ================= sklep „Smaczek” z wnętrzem i punkt apteczny =================
 let drz=null,dseg=null,swi=null,szy=null,otw=0;
 O.sklep=(c,bin)=>{init(c);const K=kl(FS),{box,sc,p3,P}=K,L=7.1,G=7.3,H=2.95,Q=C.Q;
  const S=new THREE.Shape();S.moveTo(0,0);S.lineTo(L,0);S.lineTo(L,H);S.lineTo(0,H);S.lineTo(0,0);const dU=[2.82,4.32],OK=[[1.75,.64],[5.42,.68]];
  const otwor=(u,r)=>{const o=new THREE.Path();o.moveTo(u-r,.62);o.lineTo(u+r,.62);o.lineTo(u+r,1.95);o.absellipse(u,1.95,r,.48,0,Math.PI,false);o.lineTo(u-r,.62);return o},drzO=()=>{const o=new THREE.Path();o.moveTo(dU[0],0);o.lineTo(dU[1],0);o.lineTo(dU[1],2.3);o.lineTo(dU[0],2.3);o.lineTo(dU[0],0);return o};
  S.holes.push(...OK.map(q=>otwor(...q)),drzO());K.plyta('brick',S,.26,.26,'#ffd0b4',Q?16:8);K.plyta('white',S,.3,.04,'#e9e4d6',Q?16:8);
  // białe pasy z ceglanymi zębami, jasne kostki pod oknami, łuki z rolki
  const zab=(u0,u1,l,r)=>{box('plaster',(u0+u1)/2,0,-.015,u1-u0,H-.35,.05,wh);for(let i=0,y=.05;y<H-.5;y+=.3,i++){if(i%2)continue;if(l)box('brick',u0+.06,y,-.03,.16,.29,.05,BR);if(r)box('brick',u1-.06,y,-.03,.16,.29,.05,BR)}};
  zab(.02,.52,0,1);zab(2.5,2.68,0,0);zab(4.42,4.6,0,0);zab(6.5,7.08,1,0);for(const[u]of OK)for(let i=0;i<5;i++)box('plaster',u-.56+i*.28,.14,-.012,.14,.13,.04,wh);
  for(const[u,r]of OK){const n=Q?17:9;for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,q=P(u+Math.cos(a)*(r+.11),0);put('brick',new THREE.BoxGeometry(.13,.24,.09),M_().makeTranslation(q[0],1.95+Math.sin(a)*(.48+.11),q[1]).multiply(M_().makeRotationY(-K.A)).multiply(M_().makeRotationZ(a-Math.PI/2)),'#ffb090')}for(const s of[-1,1])box('brick',u+s*(r+.1),.62,-.03,.18,1.34,.06,BR);box('concrete',u,.55,-.08,2*r+.3,.07,.22,[.9,.87,.8]);
   // rama i szyba w łuku
   for(const s of[-1,1])box('white',u+s*(r-.03),.62,.14,.06,1.33,.08,[.93,.93,.92]);box('white',u,.62,.14,2*r,.06,.08,[.93,.93,.92]);box('white',u,1.91,.14,2*r,.06,.08,[.93,.93,.92]);const ar=new THREE.Shape();ar.absellipse(0,0,r,.48,0,Math.PI,false);const ah=new THREE.Path();ah.absellipse(0,.05,r-.06,.38,0,Math.PI,false);ar.holes.push(ah);{const g=new THREE.ExtrudeGeometry(ar,{depth:.08,bevelEnabled:false,curveSegments:16}),q=P(u,.18);put('white',g,M_().makeBasis(V3(FS.e[0],0,FS.e[1]),V3(0,1,0),V3(-FS.v[0],0,-FS.v[1])).setPosition(q[0],1.95,q[1]),'#eeeeea')}
   const gs=new THREE.Shape();gs.moveTo(-r,.62);gs.lineTo(r,.62);gs.lineTo(r,1.95);gs.absellipse(0,1.95,r,.48,0,Math.PI,false);const gl=new THREE.Mesh(new THREE.ShapeGeometry(gs,14),M.glass),q=P(u,.15);gl.position.set(q[0],0,q[1]);gl.rotation.y=-K.A;st.add(gl)}
  // naklejki na szybach: chleb w koszu na desce oraz pas z deską i napisem (nazwa zmyślona)
  const deska=(x,y,W0,H0)=>{for(let i=0;i<5;i++){x.fillStyle=['#b08a5c','#a57e50','#bb9666','#9c764a','#ad8657'][i];x.fillRect(0,y+i*H0/5,W0,H0/5+1);x.strokeStyle='#7a5a3680';x.lineWidth=2;for(let j=0;j<4;j++){x.beginPath();x.moveTo(j*W0/4,y+i*H0/5+8);x.bezierCurveTo(j*W0/4+60,y+i*H0/5+2,j*W0/4+90,y+i*H0/5+18,j*W0/4+150,y+i*H0/5+9);x.stroke()}}},boch=(x,X,Y,w,h,a)=>{x.save();x.translate(X,Y);x.rotate(a);const g=x.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#e8b060');g.addColorStop(1,'#a8622a');x.fillStyle=g;x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fill();x.strokeStyle='#f6dca0';x.lineWidth=6;for(let i=-1;i<2;i++){x.beginPath();x.moveTo(i*w*.45-10,-h*.6);x.lineTo(i*w*.45+10,h*.35);x.stroke()}x.restore()};
  K.tab(()=>obraz(512,512,1.16,1.22,x=>{const g=x.createLinearGradient(0,0,0,400);g.addColorStop(0,'#5c6b70');g.addColorStop(1,'#93a4a4');x.fillStyle=g;x.fillRect(0,0,512,512);deska(x,372,512,140);x.fillStyle='#f3ead2';x.textAlign='center';x.font='400 96px "Alfa Slab One",Georgia,serif';x.fillText('Smaczek',256,112,440);x.font='700 38px Barlow,Overpass,sans-serif';x.fillText('spożywczo-przemysłowy',256,168,460);boch(x,190,300,84,36,-.35);boch(x,300,282,92,38,.2);boch(x,350,330,70,32,-.1);x.fillStyle='#8a5a30';x.beginPath();x.moveTo(110,330);x.lineTo(402,330);x.lineTo(366,420);x.lineTo(146,420);x.fill();x.strokeStyle='#6a4220';x.lineWidth=5;for(let i=0;i<9;i++){x.beginPath();x.moveTo(124+i*33,334);x.lineTo(152+i*26,418);x.stroke()}for(let i=0;i<3;i++){x.beginPath();x.moveTo(120+i*8,350+i*24);x.lineTo(392-i*8,350+i*24);x.stroke()}boch(x,430,430,40,18,.3)},{side:2}),0,0,0,0,OK[0][0],1.28,.11);
  K.tab(()=>obraz(512,150,1.24,.36,x=>{deska(x,0,512,150);x.fillStyle='#fff6e0';x.textAlign='center';x.font='800 34px Overpass,sans-serif';x.fillText('pieczywo • nabiał • wędliny',256,64,480);x.fillText('warzywa • delikatesy',256,112,480)},{side:2}),0,0,0,0,OK[1][0],.87,.11);
  // ścianki, podłoga, sufit, belka nad wejściem i lampka
  const kre=[.86,.83,.74];for(const[a,b]of[[[L,0],[L,G]],[[L,G],[0,G]],[[0,G],[0,0]]])sc('plaster',a,b,0,H,wh);box('white',.03,0,G/2,.05,2.72,G,kre);box('white',L-.03,0,G/2,.05,2.72,G,kre);box('white',L/2,0,G-.03,L,2.72,.05,kre);box('floor',L/2,-.03,G/2+.1,L-.06,.085,G-.2,[.95,.86,.76]);box('concrete',(dU[0]+dU[1])/2,0,-.35,1.9,.045,.9,[.72,.7,.68]);box('white',L/2,2.7,G/2+.14,L-.06,.05,G-.3,[.84,.84,.82]);
  box('white',dU[0]+.03,0,.14,.07,2.3,.12,[.93,.93,.92]);box('white',dU[1]-.03,0,.14,.07,2.3,.12,[.93,.93,.92]);box('white',(dU[0]+dU[1])/2,2.22,.14,1.5,.09,.12,[.93,.93,.92]);box('white',3.86,0,.14,.07,2.24,.1,[.93,.93,.92]);box('white',4.07,.02,.14,.36,.1,.07,[.93,.93,.92]);box('white',4.07,1,.14,.36,.07,.07,[.93,.93,.92]);{const g=new THREE.Mesh(new THREE.PlaneGeometry(.36,2.1),M.glass),q=P(4.07,.14);g.position.set(q[0],1.12,q[1]);g.rotation.y=-K.A;st.add(g)}
  box('steel',3.57,2.5,-.06,.16,.22,.12,[.2,.2,.22]);
  // skrzydło drzwi na zawiasie po lewej
  {const g=new THREE.Group(),f=new THREE.MeshStandardMaterial({color:0xf0f0ee,roughness:.35});for(const[x,y,w,hh]of[[.49,.02,.98,.2],[.49,2.1,.98,.1],[.05,.02,.1,2.18],[.93,.02,.1,2.18],[.49,1,.98,.07]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,.055),f);m.position.set(x,y+hh/2,0);m.castShadow=true;g.add(m)}const s=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.95),M.glass);s.position.set(.49,1.15,0);g.add(s);const n=obraz(256,256,.42,.42,x=>{x.fillStyle='#20262a';x.fillRect(0,0,256,256);x.fillStyle='#fff';x.textAlign='center';x.font='700 32px Barlow,sans-serif';x.fillText('Zapraszamy',128,54);x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(128,146,72,0,7);x.stroke();x.font='800 26px Overpass';x.fillText('pn–sob',128,134);x.fillText('6–17',128,168)},{side:2});n.position.set(.49,1.55,-.035);n.rotation.y=0;n.position.z=.035;g.add(n);const k=new THREE.Mesh(new THREE.BoxGeometry(.03,.16,.13),new THREE.MeshStandardMaterial({color:0x9aa0a4,metalness:.7,roughness:.3}));k.position.set(.9,1.08,0);g.add(k);const q=P(dU[0]+.06,.14);g.position.set(q[0],.03,q[1]);g.rotation.y=-K.A;st.add(g);drz=g}
  // dach: niżej wysunięty okap sklepu, dalej połać apteki
  const y0=2.98,pt=.5;K.dach(0,L,0,G,y0,pt,.6,'tile',CZ,'plaster',wh,.05,[.3,.17,.13]);
  // girlanda lampek jak sople
  {const l=[];for(let i=0;i<(Q?110:50);i++){const u=.05+i*7/(Q?110:50),n=1+Math.floor(hash(i,3)*(Q?5:2));for(let j=0;j<n;j++){const q=P(u,-.62);l.push({g:new THREE.BoxGeometry(.018,.03,.018),c:0xffffff,m:M4(q[0],2.52-j*.075,q[1])})}}const m=new THREE.Mesh(mergeGeo(l),new THREE.MeshStandardMaterial({color:0xfdf6e0,emissive:0xffe2a0,emissiveIntensity:0,roughness:.5}));st.add(m);W.signs.push(m)}
  // szara szafka, zielony kubeł, niski stojak na rowery
  for(const o of[-.27,.27]){box('steel',.9+o,.12,-.62,.53,1.02,.5,[.7,.72,.73]);box('steel',.9+o-(o>0?.17:-.17),.6,-.88,.03,.14,.03,[.3,.3,.32])}box('steel',.9,1.14,-.62,1.14,.04,.56,[.78,.8,.8]);for(const o of[-.48,.48])box('steel',.9+o,0,-.62,.05,.12,.4,[.4,.4,.42]);K.rect(.9,-.62,1.1,.5);{const q=P(-.05,-.75);bin(B,q[0],q[1],K.A,'#2f7a3a');addRect(q[0],q[1],.5,.55,K.A)}
  for(const w of[-.5,-.95])box('steel',5.55,.03,w,1.9,.035,.035,[.62,.64,.66]);for(let i=0;i<9;i++){const q=P(4.7+i*.21,-.72);put('steel',new THREE.TorusGeometry(.2,.011,5,12,Math.PI),M_().makeTranslation(q[0],.05,q[1]).multiply(M_().makeRotationY(-K.A+Math.PI/2)),'#9aa0a4')}
  // ===== wnętrze =====
  const szk=new THREE.MeshStandardMaterial({color:0xe8f2f4,roughness:.05,transparent:true,opacity:.09,envMapIntensity:1,depthWrite:false,side:2});
  const rg=(u,w,l,ry,hh,n,strony=[1],kol=[.86,.85,.82])=>{const F=uk(P(u,w),ry?FS.v:FS.e),k=kl(F);k.box('white',0,0,0,l,hh,.05,kol);for(const s of strony)for(let r=0;r<n;r++)k.box('white',0,.12+r*(hh-.18)/n,s*-.19,l,.03,.34,kol);k.rect(0,strony.length>1?0:-strony[0]*.17,l,strony.length>1?.8:.42);return{F,l,hh,n,strony}},TW=[],CEN=[];
  const tow=(R,Z,g=.13)=>{for(const s of R.strony)for(let r=0;r<R.n;r++){const y=.155+r*(R.hh-.18)/R.n,m=Math.floor((R.l-.1)/g);for(let i=0;i<m;i++){const gr=i/3|0;let k=Z[(gr*5+r*3+(s>0?0:4))%Z.length];if(TOWAR.h(k)>(R.hh-.18)/R.n-.04)k=Z[0];const w=TOWAR.w(k);if(w>g&&i%2||hash(i+r*31,s+R.l*3)<.06)continue;const a=-R.l/2+.1+i*g+(w>g?g/2:0);for(const dd of Q?[.27,.15]:[.27]){const q=R.F.P(a,-s*dd);TW.push({g:TOWAR.geo(k,1),c:0xffffff,m:M4(q[0],y,q[1],0,-R.F.A+(s>0?0:Math.PI)+(hash(i,r)-.5)*.2)})}if(i%3===1){const q=R.F.P(a,-s*.365);CEN.push([q[0],y-.024,q[1],-R.F.A+(s>0?0:Math.PI)])}}}};
  // regał przy lewej ścianie (front w stronę +u), gondola pośrodku, lodówka z tyłu, półka za ladą
  tow(rg(.1,3.9,5.2,1,2.05,5,[1]),['mleko','maka','cukier','ryz','swider','kawa','herbata','platki','olej','ketchup','majonez','musztarda','kukurydza','groszek']);
  tow(rg(2.35,4,2.5,1,1.42,4,[1,-1]),['czeko','wafle','ciastka','paluszki','chipsy','turbo','pasztet','paprykarz','bigos','papier','mydlo','piana','proszek']);
  tow(rg(6.98,3.9,3.4,1,2.1,5,[-1],[.62,.46,.3]),['kawa','herbata','czeko','miod','gorzka','kierow','malpc','malpw','sliwa','siano']);
  {const u0=1,u1=5.4,m=(u0+u1)/2,l=u1-u0;box('white',m,0,G-.1,l,2.1,.08,[.88,.9,.92]);box('white',m,0,G-.42,l,.2,.7,[.3,.32,.35]);box('white',m,1.95,G-.42,l,.16,.7,[.88,.9,.92]);for(const u of[u0,2.47,3.93,u1])box('white',u,0,G-.42,.05,2.1,.7,[.72,.74,.76]);for(let r=0;r<4;r++){box('steel',m,.24+r*.43,G-.4,l,.02,.55,[.8,.83,.86]);const Z=[['cola','woda','sok'],['oranzada','mleko','woda'],['gminne','lekkie','radler'],['kapral','cydr','pszen']][r];for(let i=0;i<Math.floor((l-.1)/.11);i++){const k=Z[Math.floor(i/(l/.11/3))]||Z[2];if(hash(i,r+40)<.05)continue;const q=P(u0+.1+i*.11,G-.6);TW.push({g:TOWAR.geo(k,1),c:0xffffff,m:M4(q[0],.262+r*.43,q[1],0,-K.A,0,1,Math.min(1,.4/TOWAR.h(k)))})}}const g=new THREE.Mesh(new THREE.PlaneGeometry(l,1.72),szk),q=P(m,G-.76);g.position.set(q[0],1.08,q[1]);g.rotation.y=-K.A;st.add(g);K.rect(m,G-.42,l,.72);K.tab('Z LODÓWKI, NIE Z GWDY',2.4,.13,'#1f4a7a','#ffffff',m,2.03,G-.78)}
  // lada z witryną: wędliny, ser, pierogi; kasa i waga
  {const uL=5.15;box('wood',uL,0,3.9,.7,.86,3.2,hex('#b89468'));box('white',uL,.86,3.9,.8,.05,3.3,[.34,.35,.38]);for(let i=0;i<8;i++)box('wood',uL-.36,.04,2.45+i*.41,.02,.78,.36,hex('#a07c50'));K.rect(uL,3.9,.74,3.25);
   const vt=(w,l)=>{box('white',uL,.91,w,.62,.03,l,[.95,.95,.94]);for(const s of[-1,1])for(const o of[-.29,.29])box('steel',uL+o,.91,w+s*l/2,.02,.36,.02,[.8,.82,.84]);const f=uk(P(uL-.3,w),FS.v),a=new THREE.Mesh(new THREE.PlaneGeometry(l,.36),szk);a.position.set(f.O[0],1.1,f.O[1]);a.rotation.y=-f.A+Math.PI;st.add(a);const t=new THREE.Mesh(new THREE.PlaneGeometry(.62,l),szk),q=P(uL,w);t.rotation.order='YXZ';t.rotation.set(-Math.PI/2,-K.A,0);t.position.set(q[0],1.28,q[1]);st.add(t)};vt(4.35,1.9);
   const w0=[['#b8483a',.055,.34],['#d88a74',.07,.3],['#8a3426',.05,.36],['#e0a08a',.075,.26]];for(let i=0;i<8;i++){const t=w0[i%4],q=P(uL-.05+(i%2)*.12,3.55+i*.12);put('cloth',new THREE.CapsuleGeometry(t[1],t[2],4,9),M_().makeTranslation(q[0],.95+t[1],q[1]).multiply(M_().makeRotationY(-K.A)).multiply(M_().makeRotationZ(1.57)),t[0])}for(let i=0;i<3;i++){const q=P(uL,4.65+i*.24);put('paint',new THREE.CylinderGeometry(.11,.11,.09,18,1,false,.4,5.6),M4(q[0],.99,q[1],0,i),['#f2cf5a','#f6e0a0','#e8b840'][i])}for(let i=0;i<14;i++){const q=P(uL-.14+(i%3)*.12,5.02+(i/3|0)*.06);put('cloth',new THREE.SphereGeometry(.05,8,6),M4(q[0],.955,q[1],0,i,0,1,.45,.62),'#f4e8cc')}
   box('paint',uL+.05,.91,2.75,.36,.12,.42,[.16,.17,.19]);box('paint',uL+.16,1.03,2.75,.04,.26,.34,[.1,.1,.12]);box('steel',uL,.91,3.2,.3,.08,.3,[.85,.86,.87]);box('steel',uL,.99,3.2,.34,.02,.34,[1,1,1]);box('paint',uL-.05,.91,2.4,.2,.18,.14,hex('#c8321e'))}
  // pieczywo w koszach pod prawym oknem i warzywa pod lewym
  for(const[u,n]of[[5.42,0],[1.75,1]])for(let i=0;i<3;i++){const x=u-.42+i*.42;box('wood',x,.02,.62,.4,.42+n*.05,.42,[.85,.66,.46]);box('wood',x,.44+n*.05,.62,.41,.09,.43,[.7,.5,.32]);for(let j=0;j<(n?9:5);j++){const q=P(x-.12+(j%3)*.12,.5+(j/3|0)*.1);put(n?'paint':'cloth',new THREE.SphereGeometry(n?.055:.075,8,6),M4(q[0],.55+n*.03,q[1],0,j*2,0,n?1:1.4,n?1:.75,1),n?['#c8321e','#e0902a','#5a9a3a'][i]:['#c88a48','#b87434','#d8a460'][(i+j)%3])}}K.rect(5.42,.62,1.3,.44);K.rect(1.75,.62,1.3,.44);
  // tablica ogłoszeń, zegar, kalendarz
  K.tab(['DZIŚ','pierogi 14,00','drożdżówka 3,20'],.72,.5,'#1f3a2c','#f2ead2',2.35,1.95,4,{}).visible=false;{const F=uk(P(L-.07,6.1),[-FS.v[0],-FS.v[1]]);void F}{const m=sign(['DZIŚ','pierogi 14,00','drożdżówka 3,20'],.95,.6,'#1f3a2c','#f2ead2',{}),q=P(6.9,5.95);m.position.set(q[0],1.75,q[1]);m.rotation.y=-K.A-Math.PI/2;st.add(m);const n=sign(['NA ZESZYT','NIE DAJĘ.','NAWET TOBIE.'],.6,.42,'#fdf6d8','#b3221c',{}),q2=P(6.9,1.75);n.position.set(q2[0],1.7,q2[1]);n.rotation.y=-K.A-Math.PI/2;st.add(n)}
  {const m=new THREE.Mesh(mergeGeo(TW),TOWAR.mat);m.receiveShadow=true;st.add(m);const cn=document.createElement('canvas');cn.width=96;cn.height=48;const x=cn.getContext('2d');x.fillStyle='#fffbe6';x.fillRect(0,0,96,48);x.fillStyle='#b3221c';x.font='800 32px Overpass';x.textAlign='center';x.fillText('3,49',48,36);const t=new THREE.CanvasTexture(cn);t.colorSpace=THREE.SRGBColorSpace;const c2=new THREE.Mesh(mergeGeo(CEN.map(a=>({g:new THREE.PlaneGeometry(.08,.04),c:0xffffff,m:M4(a[0],a[1],a[2],0,a[3])}))),new THREE.MeshStandardMaterial({map:t,roughness:.6}));st.add(c2)}
  const lm=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff2dc,emissiveIntensity:1.6});for(const[u,w]of[[1.4,3.6],[3.8,3.6]]){const m=new THREE.Mesh(new THREE.BoxGeometry(.24,.05,2.2),lm),q=P(u,w);m.position.set(q[0],2.66,q[1]);m.rotation.y=-K.A;st.add(m)}szy=lm;swi=p3(3.5,2.25,3.7);
  // kolizje: ściany, drzwi, skrzydło stałe
  K.seg([0,.13],[dU[0],.13]);K.seg([3.86,.13],[L,.13]);K.seg([L,.1],[L,G]);K.seg([L,G],[0,G]);K.seg([0,G],[0,.1]);dseg=K.seg([dU[0],.13],[3.86,.13],'door');
  W.places.smaczek=P(3.35,-1.5);W.places.smaczekIn=P(3.9,2.6);W.places.smaczekN=P(6.1,3.35);W.smaA=Math.atan2(-FS.e[0],-FS.e[1]);W.doors.push(P(3.35,0));(W.inn=W.inn||[]).push((x,z)=>{const X=x-FS.O[0],Z=z-FS.O[1],u=X*FS.e[0]+Z*FS.e[1],w=X*FS.v[0]+Z*FS.v[1];return u>0&&u<L&&w>.1&&w<G});

  // ===== punkt apteczny: ta sama połać dachu, biały tynk, płotek z ceglanymi słupkami =====
  {const k=kl(FA),l=10,g=7.4,q=k.box;for(const[a,b]of[[[0,0],[l,0]],[[l,g],[0,g]],[[0,g],[0,0]]]){k.sc('plaster',a,b,0,H,wh);k.seg(a,b)}k.dach(0,l,-.1,g-.1,2.98,pt,.45,'tile',CZ,'plaster',wh,.12,[.3,.17,.13]);q('concrete',l/2,0,-.03,l,.32,.07,[.62,.6,.58]);
   for(const u of[1.4,3.4,5.6]){k.okno([0,0],[l,0],u,.95,1,1.2,[.88,.88,.86]);q('white',u,2.15,-.1,1.2,.24,.2,[.8,.8,.78])}k.okno([0,0],[l,0],9.25,.95,.9,1.2,[.88,.88,.86]);q('white',9.25,2.15,-.1,1.1,.24,.2,[.8,.8,.78]);k.okno([0,g],[0,0],3.7,.95,1.2,1.25,[.88,.88,.86]);
   q('glassd',7.4,.12,-.02,.95,1.9,.05,[.05,.06,.07]);for(const s of[-.52,.52])q('white',7.4+s,.1,-.05,.09,1.95,.12,[.92,.92,.9]);q('white',7.4,2,-.05,1.13,.09,.12,[.92,.92,.9]);{const a=uk(k.P(7.9,-.02),[-FA.v[0]*.94+FA.e[0]*.3,-FA.v[1]*.94+FA.e[1]*.3]),b=kl(a);b.box('white',.46,.12,0,.92,1.88,.06,[.93,.93,.92]);b.box('glassd',.46,1.05,0,.6,.9,.075,[.35,.4,.42])}q('concrete',7.4,0,-.4,1.6,.1,.75,[.74,.72,.7]);
   k.tab(['PUNKT APTECZNY','Stara Łubianka'],1.9,.44,'#1c4a9c','#ffffff',7.2,2.34,-.12);{const m=k.tab('✚',.42,.42,'#f4f8f4','#1f9a4a',8.42,2.32,-.12,{glow:1});if(!W.signs.includes(m))W.signs.push(m)}
   for(const u of[3.2,7.9]){const y=w=>2.98+(w+.1)*Math.tan(pt),a=1.35,b=2.35,U=.42;B.quad('steel',k.p3(u-U-.07,y(a)+.05,a-.07),k.p3(u+U+.07,y(a)+.05,a-.07),k.p3(u+U+.07,y(b)+.09,b+.07),k.p3(u-U-.07,y(b)+.09,b+.07),[.28,.28,.3]);B.quad('glassd',k.p3(u-U,y(a)+.09,a),k.p3(u+U,y(a)+.09,a),k.p3(u+U,y(b)+.13,b),k.p3(u-U,y(b)+.13,b),[.62,.7,.78])}
   k.rura(9.9,-.06,2.8);k.rura(.1,-.06,2.8);
   const wz=-1.25;for(const u of[.2,3.1,6.1,8.7,9.75]){k.slup('brick',u,wz,.42,1.12,BR,[.86,.62,.5])}for(const[a,b]of[[.2,3.1],[3.1,6.1],[8.7,9.75]]){const x=k.P(a+.2,wz),y=k.P(b-.2,wz);panel(B,'f_iron',x[0],x[1],y[0],y[1],.1,1.12,[1,1,1],(b-a)/2.6);k.seg([a,wz],[b,wz],'plot');q('concrete',(a+b)/2,0,wz,b-a-.4,.1,.2,[.7,.68,.66])}k.seg([6,wz],[6.25,wz],'plot');
   W.places.apteka=k.P(7.4,-1.05)}
  // tył apteki: niższe zaplecze pod papą
  {const t=uk(FA.P(0,7.4),FS.e),k=kl(t);k.box('plaster',5,0,4.8,9.6,2.7,9.6,wh.map(v=>v*.92));k.box('concrete',5,2.7,4.8,9.9,.14,9.9,[.42,.42,.43]);k.rect(5,4.8,9.6,9.6);k.okno([9.8,9.6],[.2,9.6],3,1,1.2,1.2,[.88,.88,.86]);k.okno([.2,9.6],[.2,0],5,1,1.2,1.2,[.88,.88,.86])}
  // chodnik z kostki przed całym pawilonem
  const w=-6.75;K.zie('paving',[[-10,w],[10.6,w],[10.6,.02],[-10,.02]],[.92,.9,.88],.021);
 };
 // tabliczka firmowa na własnych nogach, na placu
 O.tablica=(c,x,z,a)=>{init(c);const F=uk([x,z],[Math.cos(a),Math.sin(a)]),k=kl(F);for(const u of[-.85,.85])k.box('steel',u,0,0,.06,2.05,.06,[.6,.62,.64]);k.box('white',0,.98,.03,1.9,1.02,.04,[.85,.85,.84]);k.tab(()=>obraz(768,400,1.86,.97,x=>{x.fillStyle='#f3ecd6';x.fillRect(0,0,768,400);x.strokeStyle='#7a1f1a';x.lineWidth=14;x.strokeRect(14,14,740,372);x.fillStyle='#7a1f1a';x.textAlign='center';x.font='700 52px Barlow,Overpass,sans-serif';x.fillText('FIRMA',384,92);x.font='400 82px "Alfa Slab One",Georgia,serif';x.fillText('RODZINA ZA KASĘ',384,196,690);x.font='800 58px Overpass,sans-serif';x.fillText('SP. Z O.O.',384,278);x.font='600 31px Barlow,sans-serif';x.fillStyle='#4a3a2a';x.fillText('wujek od ręki, teściowa na zamówienie',384,344,680)}),0,0,0,0,0,1.5,-.0);k.rect(0,0,1.8,.2)};
 O.tick=(dt,P,h,day)=>{if(!drz)return;const q=FS.P(3.3,0),d=Math.hypot(P.x-q[0],P.z-q[1]),cz=h>=6&&h<17&&day%7!==6,iX=P.x-FS.O[0],iZ=P.z-FS.O[1],u=iX*FS.e[0]+iZ*FS.e[1],w=iX*FS.v[0]+iZ*FS.v[1],wsr=u>0&&u<7.1&&w>.1&&w<7.3,o=d<2.6&&(cz||wsr)||wsr&&d<3.4?1:0;otw+=(o-otw)*Math.min(1,dt*5);drz.rotation.y=-FS.A+otw*1.75;dseg.off=otw>.35;szy.emissiveIntensity=cz||wsr?1.6:.05;O.otwarte=cz;
  // jedno światło na dwa wnętrza: paser i sklep są daleko od siebie
  const pl=W.pasL;if(pl){if(!pl.dom)pl.dom=[pl.position.toArray(),pl.intensity,pl.distance,pl.color.getHex()];const b=d<55;if(b!==pl.tu){pl.tu=b;b?(pl.position.set(...swi),pl.color.set(0xfff0d8),pl.distance=11):(pl.position.set(...pl.dom[0]),pl.color.setHex(pl.dom[3]),pl.distance=pl.dom[2])}pl.intensity=b?(cz||wsr?7:0):pl.dom[1]}};
 return O})();
