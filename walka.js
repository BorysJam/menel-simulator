'use strict';
// ---------- walka: kombosy, kopnięcia, uniki, odbicia, wściekłość i ciosy specjalne; bić można każdego ----------
/* a ruch, hit chwila trafienia (s), d czas ciosu, dmg, st kondycja, z zasięg, k szerokość (cos), p odrzut, re reakcja, dz dźwięk, pow powala, brk łamie gardę */
const CIOS={
 lewy:{n:'Lewy prosty',a:'prostyL',hit:.09,d:.27,dmg:7,st:6,z:1.85,k:.55,p:1.1,re:'hitP',dz:['cios1','cios3'],arm:'L'},
 prawy:{n:'Prawy prosty',a:'prostyP',hit:.13,d:.32,dmg:9,st:7,z:1.9,k:.55,p:1.4,re:'hitL',dz:['cios2','cios3'],arm:'R'},
 sierp:{n:'Sierpowy',a:'sierpL',hit:.19,d:.38,dmg:12,st:8,z:1.75,k:.4,p:2,re:'hitP',dz:['cios2'],arm:'L'},
 sierpP:{n:'Prawy sierp',a:'sierpP',hit:.2,d:.4,dmg:13,st:8,z:1.75,k:.4,p:2,re:'hitL',dz:['cios2'],arm:'R'},
 podbr:{n:'Winda do góry',a:'podbr',hit:.26,d:.5,dmg:20,st:12,z:1.7,k:.5,p:2.4,re:'hitG',dz:['mocny'],pow:.55,arm:'R',big:1},
 mocny:{n:'Cep z Łubianki',a:'mocny',hit:.32,d:.56,dmg:21,st:15,z:1.95,k:.5,p:3,re:'hitL',dz:['mocny'],brk:1,arm:'R',big:1},
 lisc:{n:'Liść zza winkla',a:'sierpP',hit:.2,d:.38,dmg:6,st:5,z:1.8,k:.4,p:1,re:'hitL',dz:['plask'],nas:4,wk:14,arm:'R'},
 niski:{n:'Pod kolano',a:'kopN',hit:.2,d:.4,dmg:10,st:8,z:1.95,k:.5,p:.8,re:'hitB',dz:['kop'],wol:2.2},
 kop:{n:'Wypad z baru',a:'kopF',hit:.24,d:.5,dmg:15,st:11,z:2.15,k:.6,p:7.5,re:'hitB',dz:['kop'],brk:1,wall:1},
 kolano:{n:'Kolanko z rosołem',a:'kolano',hit:.2,d:.42,dmg:18,st:10,z:1.55,k:.5,p:1.2,re:'hitB',dz:['kop','mocny']},
 glowka:{n:'Baranek od Zenka',a:'glowka',hit:.22,d:.46,dmg:23,st:12,z:1.5,k:.6,p:2.8,re:'hitG',dz:['mocny'],pow:.4,self:2,big:1},
 obrot:{n:'Karuzela z festynu',a:'obrot',hit:.38,d:.72,dmg:26,st:18,z:2.3,k:-.35,p:6,re:'hitL',dz:['mocny'],pow:.75,all:1,wall:1,big:1},
 zbara:{n:'Z bara w bar',a:'zbara',hit:.17,d:.46,dmg:16,st:12,z:1.9,k:.4,p:6.5,re:'hitB',dz:['kop'],pow:.35,wall:1,lun:5},
 latajacy:{n:'Lot nad kioskiem',a:'latajacy',hit:.3,d:.68,dmg:24,st:16,z:2.4,k:.4,p:8,re:'hitB',dz:['mocny'],pow:.85,wall:1,lun:5.5,big:1},
 pchnij:{n:'Kolejka jest tam',a:'pchnij',hit:.17,d:.4,dmg:4,st:6,z:1.8,k:.4,p:8,re:'hitG',dz:['blok'],wall:1}};
// L = cios, H = mocny, K = kopniak; każda gałąź prowadzi do innego zakończenia
const KOMBO={L:'lewy',LL:'prawy',LLL:'sierp',LLLL:'podbr',LLH:'podbr',LLK:'kolano',LLLH:'glowka',LLLK:'obrot',LH:'mocny',LHL:'lisc',LHH:'glowka',LHK:'kop',LK:'niski',LKL:'sierpP',LKH:'podbr',LKK:'kop',H:'mocny',HL:'lisc',HLL:'sierpP',HH:'podbr',HHK:'obrot',HK:'kop',K:'kop',KK:'niski',KKK:'obrot',KL:'sierpP',KLL:'lewy',KLH:'glowka',KH:'mocny'};
const OCENA=['Żenada','Ujdzie','Nieźle','Kino','GALA W REMIZIE'];
const SPEC={zul:{n:'Młynek reklamówką',a:'mlynek',d:1.15},lump:{n:'Cielsko',a:'cielsko',d:1},szczoch:{n:'Chmura znad rowu',a:'chmura',d:1.1}};
/* styl przeciwnika: zestaw ataków; czerw = nie do zablokowania, trzeba zejść z drogi */
const WROG={
 ulicznik:{w:[['prostyP',9,.44],['sierpL',11,.5],['prostyL',7,.36],['mocny',17,.8,1]],sp:2.3},
 kopacz:{w:[['kopN',9,.42],['kopF',14,.6],['prostyL',7,.34],['obrot',19,.85,1]],sp:2.5},
 bydlak:{w:[['mocny',18,.8,1],['sierpP',13,.56],['cielsko',20,.95,1],['pchnij',6,.4]],sp:1.9},
 baba:{w:[['torebka',9,.5],['torebka',7,.38],['pchnij',5,.36],['torebka',16,.85,1]],sp:2},
 noz:{w:[['prostyP',10,.4],['prostyP',12,.52],['kopF',9,.5],['mocny',20,.85,1]],sp:2.6},
 glina:{w:[['pchnij',8,.4],['prostyP',10,.44],['kopN',9,.46],['mocny',16,.8,1]],sp:2.5}};
function walkaInit(G,H,L){
 const{$,P,K,RM,scene,opt}=H,{S,getF,endFight,say,pos,dP,pow,near,rng,hudF,face,startFight}=L,T=()=>H.T(),WK={ts:1};
 // ---- znaki ostrzegawcze nad głową
 const znak=(t,c)=>{const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.fillStyle=c;x.beginPath();x.moveTo(32,3);x.lineTo(61,32);x.lineTo(32,61);x.lineTo(3,32);x.fill();x.fillStyle='#1a1024';x.font='900 44px Overpass,sans-serif';x.textAlign='center';x.fillText(t,32,48);const tx=new THREE.CanvasTexture(k);tx.colorSpace=THREE.SRGBColorSpace;return new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,toneMapped:false})};
 const ZM=[znak('!','#ffd21c'),znak('!','#ff3b2e')],ZN=[0,1,2,3].map(()=>{const s=new THREE.Sprite(ZM[0]);s.scale.setScalar(.3);s.visible=false;s.renderOrder=9;scene.add(s);return s});
 // ---- licznik kombosów na ekranie
 const nap=(t,k)=>{const b=$('cb');if(!b)return;b.hidden=false;b.className=k||'';b.innerHTML=t;b.style.animation='none';void b.offsetWidth;b.style.animation='';WK.cbT=1.5};
 const styl=F=>Math.min(4,(F.styl||0)/26|0);
 const dodajStyl=(F,k,v)=>{F.hist=F.hist||[];const rep=F.hist.slice(-4).filter(x=>x===k).length;F.styl=Math.min(129,(F.styl||0)+v*[1,.55,.25,.1,.05][rep]);F.hist.push(k);F.smax=Math.max(F.smax||0,styl(F))};
 WK.tempo=dt=>{const F=getF();if(WK.cbT>0&&(WK.cbT-=dt)<=0){const b=$('cb');if(b)b.hidden=true}if(RM)return 1;if(WK.stop>0){WK.stop-=dt;return .04}if(WK.slow>0){WK.slow-=dt;return .32}return 1};
 const zatrzymaj=t=>{WK.stop=Math.max(WK.stop||0,t)};
 // ---- trafienie w przeciwnika
 WK.hurt=(e,d,by,c)=>{const F=getF();if(!F||e.hp<=0)return;c=c||CIOS.prawy;const n=e.n,p=by?pos(by):P,dx=pos(n).x-p.x,dz=pos(n).z-p.z,l=Math.hypot(dx,dz)||1,me=!by,y=1.32*(n.g.scale.y||1);
  let bl=n.g.block&&!c.brk&&Math.random()<.75;if(e.kd>0)d*=.5;
  if(bl){d*=.2;DZ.play('blok',{at:[pos(n).x,pos(n).z],v:.8});n.g.act={k:'odbij',t:0};FX.add({x:pos(n).x-dx/l*.3,y,z:pos(n).z-dz/l*.3,r:.25,rr:1,l:.1,k:2,c:[1.2,1.4,2],a:.7})}
  else{n.g.act={k:e.kd>0?'hitB':c.re||'hitL',t:0};e.a='stag';e.t=(c.big?.62:.36);DZ.play(c.dz||'cios1',{at:[pos(n).x,pos(n).z],v:1});if(Math.random()<.4)DZ.play(n.look&&n.look.f?'jekF':['jek1','jek2','jek3'],{at:[pos(n).x,pos(n).z],v:.6,d:.04});const hy=c.re==='hitB'?1.02:1.5;FX.cios(pos(n).x-dx/l*.22,hy*(n.g.scale.y||1),pos(n).z-dz/l*.22,c.big||c.p>5);const pu=(c.p||1.5)*1.15;n.kx=dx/l*pu;n.kz=dz/l*pu;if(c.wall)e.sc={t:.55,x:dx/l,z:dz/l};if(c.wol)e.wol=c.wol}
  e.hp-=d;
  if(me){F.wk=Math.min(100,(F.wk||0)+(bl?2:d*.62)+(c.wk||0));if(c.nas)S().st.nas+=c.nas;if(!bl){F.n=(F.nT>T()?F.n:0)+1;F.nT=T()+2.1;if(!c.vis)dodajStyl(F,c.n,c.big?17:9);life.shk=Math.max(life.shk||0,c.big?.55:.26);zatrzymaj(c.big?.095:.045);const st=styl(F);nap(`<b>${F.n>1?'×'+F.n:''}</b><span>${c.n}</span>${F.n>2?`<i>${OCENA[st]}</i>`:''}`,'s'+st)}if(c.self)F.hp=Math.max(1,F.hp-c.self)}
  if(!bl&&e.hp>0&&c.pow&&Math.random()<c.pow&&!(e.kd>0)){e.kd=1.5+Math.random()*.6;n.g.down=1;n.g.block=0;DZ.play('upadek',{at:[pos(n).x,pos(n).z],v:.8,d:.22});FX.kurz(pos(n).x+dx/l*.5,pos(n).z+dz/l*.5,7)}
  if(e.hp<=0){n.g.down=1;n.g.guard=0;n.g.block=0;DZ.play('upadek',{at:[pos(n).x,pos(n).z],v:1,d:.2});FX.kurz(pos(n).x+dx/l*.6,pos(n).z+dz/l*.6,10);if(me&&!RM){WK.slow=F.e.every(q=>q.hp<=0)?.75:.3}if(!F.e.every(q=>q.hp<=0))say(n,'Dobra… dobra, mam dość.')}else if(Math.random()<.14)say(n,n.wies?BITY[n.look&&n.look.f?'f':'m']:FTAUNT);hudF()};
 // ---- cios gracza: L cios, H mocny, K kopniak
 const biegnie=()=>P.v>3.6;
 WK.cios=t=>{const F=getF(),s=S();if(!s||s.det&&!F||P.vl||P.jazda||H.held())return;if(!F){WK.wolny(t);return}if(P.block||F.dg)return;if(F.cd>.16){if(F.cd<.42)F.buf=t;return}F.buf=null;
  let sek=F.sekT>T()?F.sek+t:t,k=KOMBO[sek];if(!k){sek=t;k=KOMBO[t]}if((P.y||0)>.15)k='latajacy',sek='';else if(biegnie()&&sek.length===1)k=t==='K'?'latajacy':'zbara',sek='';
  const c=CIOS[k];if(F.st<c.st*.6){if(!(F.zm>T())){F.zm=T()+2.5;DZ.play('ulga',{v:.7});UI.toast('Brak tchu. Odsuń się na chwilę','warn')}return}
  F.sek=sek;F.cd=c.d*(s.cls==='zul'?.94:1);F.sekT=T()+c.d+.62;F.st-=c.st;wyprowadz(c,F)};
 const wyprowadz=(c,F)=>{const me=H.me();me.act={k:c.a,t:0};if(c.arm)life.arm={k:c.arm,t:0,big:c.big};else life.arm={k:'N',t:0};DZ.play(c.big||c.p>5?'swist2':'swist1',{v:.55});if(c.a==='latajacy'){P.vy=2.7;P.y=Math.max(P.y||0,.02)}
  const e=cel(F,3.4);if(e){const d=dP(e.n),dx=(pos(e.n).x-P.x)/(d||1),dz=(pos(e.n).z-P.z)/(d||1);P.yaw+=ang(Math.atan2(-dx,-dz)-P.yaw)*(F.lk>T()-.4?.25:.85);const g=Math.max(0,d-1.12);P.lx=dx*Math.min(c.lun||4.2,g*7);P.lz=dz*Math.min(c.lun||4.2,g*7);P.lt=.16}
  F.pd={t:c.hit,c}};
 const ang=d=>((d+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;
 const cel=(F,r,kd)=>{let b=null,bs=1e9;for(const e of F.e){if(e.hp<=0)continue;const d=dP(e.n);if(d>r)continue;const a=Math.abs(ang(Math.atan2(P.x-pos(e.n).x,P.z-pos(e.n).z)-P.yaw)),s=d+a*1.1+(e.kd>0?1.5:0);if(s<bs){bs=s;b=e}}return b};
 const trafWrogow=(c,m=1)=>{const F=getF();let hit=0;const l=F.e.filter(e=>{if(e.hp<=0)return false;const d=dP(e.n),q=(-Math.sin(P.yaw)*(pos(e.n).x-P.x)-Math.cos(P.yaw)*(pos(e.n).z-P.z))/(d||1);return d<c.z&&q>c.k}).sort((a,b)=>dP(a.n)-dP(b.n));for(const e of c.all?l:l.slice(0,1)){const bon=F.bon>T()?1.6:1;F.bon=0;WK.hurt(e,c.dmg*(.88+Math.random()*.24)*pow()*m*bon*(bon>1?1:1),null,c);hit++}return hit};
 // ---- unik, blok, odbicie
 WK.unik=()=>{const F=getF();if(!F||F.dg||F.st<12)return false;const x=(K.d?1:0)-(K.a?1:0)+H.joy.x,z=(K.s?1:0)-(K.w?1:0)+H.joy.y,s=Math.sin(P.yaw),c=Math.cos(P.yaw);let dx=x*c+z*s,dz=-x*s+z*c;const l=Math.hypot(dx,dz);if(l<.2){dx=s;dz=c}else{dx/=l;dz/=l}F.dg={t:.42};F.st-=12;F.pd=null;F.cd=.2;P.lx=dx*6.6;P.lz=dz*6.6;P.lt=.26;H.me().act={k:x>.4?'unikP':x<-.4?'unikL':'unikT',t:0};P.tilt=RM?0:-x*.08;DZ.play('swist1',{v:.4,r:.8});FX.kurz(P.x,P.z,3);
  const e=F.e.find(e=>e.a==='wind'&&e.t<.26&&e.hp>0&&dP(e.n)<2.6);if(e){WK.slow=RM?0:.55;F.bon=T()+1.6;F.wk=Math.min(100,(F.wk||0)+18);dodajStyl(F,'unik',22);nap('<b>UNIK</b><span>Następny cios mocniejszy</span>','s3')}return true};
 WK.special=()=>{const F=getF(),s=S();if(!F||(F.wk||0)<100||F.dg)return false;const q=SPEC[s.cls];F.wk=0;F.cd=q.d;F.sp={k:s.cls,t:0,i:0};H.me().act={k:q.a,t:0};life.arm={k:'R',t:0,big:1};nap(`<b>${q.n}</b><span>Cios specjalny</span>`,'s4');dodajStyl(F,'spec',34);DZ.play('swist2',{r:.7,v:.8});if(s.cls==='szczoch')DZ.play('bek',{v:.9,r:.8});else DZ.play(['jek2'],{v:.8,r:.8});if(q.a==='mlynek')siatka(1);return true};
 let bag=null;const siatka=on=>{if(on&&!bag){bag=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshStandardMaterial({color:0xe8e4d8,roughness:.5}));m.scale.set(1,1.3,.8);m.position.y=-.45;const u=new THREE.Mesh(new THREE.CylinderGeometry(.012,.05,.32,6),m.material);u.position.y=-.2;bag.add(m,u);H.me().J.hR.add(bag)}if(!on&&bag){bag.parent&&bag.parent.remove(bag);bag=null}};
 const specTick=(F,dt)=>{const q=F.sp,o=q.t;q.t+=dt;const at=t=>o<t&&q.t>=t,all=(z,c,m)=>F.e.forEach(e=>e.hp>0&&dP(e.n)<z&&WK.hurt(e,c.dmg*pow()*(m||1),null,c));
  if(q.k==='zul'){for(const t of[.32,.58,.84])if(at(t)){DZ.play('swist2',{v:.7});all(2.7,{n:'Młynek reklamówką',dmg:13,p:t>.8?8:2.2,re:'hitL',dz:['mocny','szklo1'],pow:t>.8?.9:0,brk:1,big:1,wall:t>.8,vis:1})}if(q.t>1.15){siatka(0);F.sp=null}}
  else if(q.k==='lump'){if(q.t>.15&&q.t<.75){const e=cel(F,7),d=e?dP(e.n):9;P.lx=-Math.sin(P.yaw)*6.5;P.lz=-Math.cos(P.yaw)*6.5;P.lt=d>.9?.1:0;if(e&&q.t<.4)P.yaw+=ang(Math.atan2(P.x-pos(e.n).x,P.z-pos(e.n).z)-P.yaw)*.3;if(Math.random()<dt*24)FX.kurz(P.x,P.z,2);F.e.forEach(e=>{if(e.hp>0&&!e.cl&&dP(e.n)<1.45){e.cl=1;WK.hurt(e,34*pow(),null,{n:'Cielsko',p:9,re:'hitB',dz:['mocny'],pow:1,brk:1,big:1,wall:1,vis:1})}})}if(q.t>1){F.sp=null;F.e.forEach(e=>e.cl=0)}}
  else{if(q.t>.4&&q.t<1&&Math.random()<dt*40)FX.many(3,{x:P.x,y:1.1,z:P.z,s:2.2,r:.35,rr:.9,l:1.6,k:0,c:[.45,.6,.18],a:.4,dr:.2});if(at(.5))F.e.forEach(e=>{if(e.hp>0&&dP(e.n)<4.4){WK.hurt(e,16*pow(),null,{n:'Chmura znad rowu',p:2,re:'hitB',dz:['kaszel1'],brk:1,vis:1});e.a='stag';e.t=2.6;say(e.n,rng(['Ja pierdolę… co to jest?!','Oczy! Moje oczy!','Kto tu umarł?!']))}});if(q.t>1.1)F.sp=null}};
 // ---- cios przeciwnika dochodzi do celu
 const oberwij=(e,q)=>{const F=getF(),s=S(),n=e.n,d=dP(n),red=q[3];if(d>(q[0]==='cielsko'?1.9:2.0))return DZ.play('swist1',{v:.35,at:[pos(n).x,pos(n).z]});if(F.dg&&F.dg.t>.06||F.sp&&F.sp.k!=='szczoch')return;
  const a=Math.abs(ang(Math.atan2(P.x-pos(n).x,P.z-pos(n).z)-P.yaw)),bl=P.block&&F.st>4&&a<1.5&&!red;let dm=q[1]*(.85+Math.random()*.3)*(1+Math.min(10,s.lvl)*.03)*(F.e.length>1?.72:1)*(F.noz?1.4:1)*.86*(G.has('ochraniacz')?.85:1);
  if(bl&&T()-(F.blT||-9)<.24){e.a='stag';e.t=1.05;n.g.act={k:'hitG',t:0};F.st=Math.min(100,F.st+14);F.wk=Math.min(100,(F.wk||0)+22);F.bon=T()+1.4;WK.slow=RM?0:.32;DZ.play('blok',{v:1});DZ.play('plask',{v:.5});FX.cios(P.x-Math.sin(P.yaw)*.5,1.4,P.z-Math.cos(P.yaw)*.5,1);dodajStyl(F,'odb',24);nap('<b>ODBICIE</b><span>Leje się teraz ty</span>','s3');return}
  if(bl){dm*=.16;F.st-=15;DZ.play('blok',{v:.9});H.me().act={k:'odbij',t:0};life.shk=Math.max(life.shk||0,.3)}else{DZ.play(q[0]==='torebka'?['plask','cios2']:red?'mocny':['cios1','cios2'],{v:1});DZ.play(['jek1','jek3'],{v:.5,d:.05});H.me().act={k:q[0].startsWith('kop')?'hitB':Math.random()<.5?'hitL':'hitP',t:0};life.shk=red?1.1:.75;F.pd=null;F.sek='';F.n=0;F.styl=Math.max(0,(F.styl||0)-22);F.cd=Math.max(F.cd,red?.42:.24);$('rd').style.opacity=.75;setTimeout(()=>$('rd').style.opacity=0,130);const l=d||1;P.lx=(P.x-pos(n).x)/l*(red?5:2.4);P.lz=(P.z-pos(n).z)/l*(red?5:2.4);P.lt=.14;FX.cios(P.x-(P.x-pos(n).x)/l*.3,1.4,P.z-(P.z-pos(n).z)/l*.3,red);F.wk=Math.min(100,(F.wk||0)+dm*.7);if(red&&held0())H.drop&&H.drop()}
  F.hp-=dm;if(F.hp<=0)endFight('lose')};const held0=()=>H.held();
 // ---- pętla bójki
 let blk=false;
 WK.tick=dt=>{const F=getF();ucTick(dt);ZN.forEach(z=>z.visible=false);if(!F){blk=false;return}const s=S();F.t+=dt;F.cd-=dt;if(P.block&&!blk)F.blT=T();blk=P.block;
  if(F.dg&&(F.dg.t-=dt)<=0)F.dg=null;if(F.sp)specTick(F,dt);if(!getF())return;
  if(F.pd&&(F.pd.t-=dt)<0){const c=F.pd.c;F.pd=null;if(!trafWrogow(c)&&c.big)F.cd+=.12}if(F.buf&&F.cd<=.1){const b=F.buf;F.buf=null;F.cd=0;WK.cios(b)}
  F.styl=Math.max(0,(F.styl||0)-dt*3.2);if(F.e.every(e=>e.hp<=0)){F.w=(F.w||0)+dt;if(F.w>1.1)return endFight('win')}F.st=Math.min(100,F.st+dt*(P.block?7:F.cd>0?6:24));if(P.block)F.st-=dt*3;H.me().block=P.block&&!H.me().act;
  // kamera pilnuje najbliższego przeciwnika, dopóki gracz sam nie rusza widokiem
  const c0=cel(F,9);if(c0&&!(F.lk>T()-.7)&&!F.sp){const d=dP(c0.n);P.yaw+=ang(Math.atan2(P.x-pos(c0.n).x,P.z-pos(c0.n).z)-P.yaw)*Math.min(1,dt*(d<1?1.5:4));P.pit+=((P.third?-.13:-.06)-P.pit)*Math.min(1,dt*2.5)}
  let act=F.e.filter(e=>e.a==='wind').length,far=1e9,zi=0;const cap=F.e.length>2?2:1;
  for(const e of F.e){if(!getF())return;const n=e.n,d=dP(n),W0=WROG[e.styl||'ulicznik'];far=Math.min(far,e.hp>0?d:1e9);
   if(e.sc){e.sc.t-=dt;if(W.occ(pos(n).x+e.sc.x*.42,pos(n).z+e.sc.z*.42)[0]>0&&Math.hypot(n.kx||0,n.kz||0)>1){e.sc=null;n.kx=n.kz=0;DZ.play('mocny',{at:[pos(n).x,pos(n).z],r:.8});FX.kurz(pos(n).x,pos(n).z,8);life.shk=.7;zatrzymaj(.08);dodajStyl(F,'mur',20);nap('<b>O MUR</b><span>Architektura też bije</span>','s3');e.hp-=11;e.a='stag';e.t=1;if(e.hp<=0){n.g.down=1;n.g.guard=0}}else if(e.sc.t<0)e.sc=null}
   if(e.hp<=0){H.step(n,dt,0,1);animate(n.g,dt,0,T());continue}
   if(e.kd>0){e.kd-=dt;H.step(n,dt,0,1);animate(n.g,dt,0,T());if(e.kd<=0){n.g.down=0;e.a='stag';e.t=.7}continue}
   e.t-=dt;e.wol=Math.max(0,(e.wol||0)-dt);let v=0;n.g.block=0;if(e.a!=='stag')face(n,P.x,P.z,dt*1.3);
   if(e.a==='go'){const w=act>=cap,R=w?2.5:1.32;if(e.or==null||(e.ot-=dt)<0){e.or=Math.random()<.5?1:-1;e.ot=1+Math.random()*2}const a=Math.atan2(pos(n).x-P.x,pos(n).z-P.z)+(d<3.4?e.or*(w?.75:.18):0);n.path=Math.abs(d-R)>.18||w?[[P.x+Math.sin(a)*R,P.z+Math.cos(a)*R]]:null;v=H.step(n,dt,n.path?(d>5?3.9:W0.sp)*(e.wol>0?.5:1):0,1);
    if(d<1.75&&e.t<0&&!w){const q=e.q=W0.w[Math.random()<.24?3:Math.random()*3|0];e.a='wind';e.t=q[2]*(F.e.length>1?1.1:1);const R=RUCH[q[0]],hk=R.f.length>2?R.f[1][0]:R.f[0][0];e.po=(hk-R.f[0][0])*R.d*.8;n.g.act={k:q[0],t:0,w:e.t};act++;if(q[3])DZ.play('swist2',{r:.6,v:.4,at:[pos(n).x,pos(n).z]})}
    else if(d<2.1&&F.pd&&!e.bz&&Math.random()<(e.styl==='glina'?.4:.26))e.blk=.45;e.bz=!!F.pd;if((e.blk=(e.blk||0)-dt)>0)n.g.block=1}
   else if(e.a==='wind'){v=H.step(n,dt,0,1);const z=ZN[zi++];if(z){z.visible=true;z.material=ZM[e.q[3]?1:0];const u=.26+.1*Math.max(0,1-e.t*2);z.scale.setScalar(u);z.position.set(pos(n).x,2.12*(n.g.scale.y||1),pos(n).z)}if(e.t<0){e.a='bije';e.t=e.po;if(e.q[0]==='cielsko'||e.q[0]==='kopF'||e.q[0]==='mocny'){const l=d||1;n.kx=(P.x-pos(n).x)/l*3.4;n.kz=(P.z-pos(n).z)/l*3.4}}}
   else if(e.a==='bije'){v=H.step(n,dt,0,1);if(e.t<0){e.a='rec';e.t=.45+Math.random()*.55;oberwij(e,e.q);if(!getF())return}}
   else{v=H.step(n,dt,0,1);if(e.t<0){e.a='go';e.t=.2+Math.random()*.75}}animate(n.g,dt,v,T())}
  if(far>19&&F.e.some(e=>e.hp>0))return endFight('flee');hudF()};
 // ---- zaczepka: cios poza bójką trafia pierwszego z brzegu
 WK.wolny=t=>{const s=S();if(H.modal()||P.in&&s.det||WK.cdW>T()||s.st.ener<4||P.jazda||P.vl)return;const c=CIOS[t==='K'?'kop':t==='H'?'mocny':(WK.lp=!WK.lp)?'lewy':'prawy'];WK.cdW=T()+c.d+.05;H.me().act={k:c.a,t:0};life.arm=c.arm?{k:c.arm,t:0,big:c.big}:{k:'N',t:0};DZ.play('swist1',{v:.5});s.st.ener-=.5;WK.pw={t:c.hit,c}};
 const wolnyTick=dt=>{const q=WK.pw;if(!q||(q.t-=dt)>0)return;WK.pw=null;if(getF())return;let b=null,bd=q.c.z;for(const n of G.all()){if(n.g.down||n.uc||n.id==='krasnal')continue;const d=dP(n),k=(-Math.sin(P.yaw)*(pos(n).x-P.x)-Math.cos(P.yaw)*(pos(n).z-P.z))/(d||1);if(d<bd&&k>.6){b=n;bd=d}}if(b){WK.napad(b,q.c);return}
  const x=P.x-Math.sin(P.yaw)*.75,z=P.z-Math.cos(P.yaw)*.75;if(W.occ(x,z)[0]>0){DZ.play(q.c.re==='hitB'?'kop':'cios1',{v:.6});FX.kurz(x,z,4);life.shk=.3;S().st.zdr-=.6;if(Math.random()<.35)UI.toast(rng(['Mur wygrał. Jak zwykle.','Ściana nawet nie drgnęła. Kostki tak.','Uderzyłeś w beton. Beton nie wnosi skargi.']),'fist')}};
 /* napaść na mieszkańca: relacje, świadkowie, telefon na policję, ucieczka albo rękawica */
 const starsza=n=>n.look&&n.look.f&&(n.look.hat==='kerchief'||n.id==='halina');
 WK.styl=n=>n.cop?'glina':n.id==='kosa'?'noz':n.look&&n.look.f?'baba':n.gang?rng(['ulicznik','kopacz','bydlak']):(n.look&&n.look.fat>.7)?'bydlak':rng(['ulicznik','ulicznik','kopacz']);
 WK.napad=(n,c)=>{const s=S();if(n.cop){DZ.play(c.dz);POL.assault();return}if(n.gang||n.id==='kosa'){if(n.id==='kosa'&&nowi.kosaBij)nowi.kosaBij();else startFight(n.mates||[n]);const F=getF();if(F){F.gang=n.gang;const e=F.e.find(e=>e.n===n);e&&WK.hurt(e,c.dmg*pow(),null,c)}return}
  if(life.fol===n)G.unfollow();n.wies=1;s.wr=s.wr||{};s.wr[n.id]=s.day+2;s.f.bil=(s.f.bil||0)+1;G.rel(n.id,-30);G.rep(-5);life.hit=6;POL.report('pobicie');if(s.f.bil===1)G.toast('Uderzyłeś mieszkańca. Ludzie to widzieli i będą pamiętać','siren');
  near(18,q=>q!==n&&!q.cop&&!q.foe&&!q.uc&&q!==life.fol).forEach((q,i)=>{G.rel(q.id,-4);if(i<3)setTimeout(()=>q.on&&say(q,SWIADEK),500+i*900);if(i<4&&Math.random()<.55)WK.ucieka(q,9)});
  const bab=starsza(n),bije=n.id==='pawel'?.35:bab?.7:n.look&&n.look.f?.4:.8;
  if(Math.random()<bije){const M=[n],h=near(12,q=>q!==n&&!q.cop&&!q.foe&&!q.uc&&q!==life.fol&&!(q.look&&q.look.f)&&(s.rel[q.id]||0)<25)[0];if(h&&!bab&&Math.random()<.35){h.wies=1;h.uc=0;M.push(h);setTimeout(()=>say(h,'Zostaw go! Zaraz ci tak przypierdolę, że ci się adres zmieni!'),700)}startFight(M,M.length===1);const F=getF();if(F){F.wies=n;WK.hurt(F.e[0],c.dmg*pow(),null,c)}}
  else{DZ.play(c.dz);FX.cios(pos(n).x,1.4,pos(n).z);n.g.act={k:c.re,t:0};const l=dP(n)||1;n.kx=(pos(n).x-P.x)/l*c.p;n.kz=(pos(n).z-P.z)/l*c.p;DZ.play(n.look&&n.look.f?'jekF':'jek1',{at:[pos(n).x,pos(n).z],v:.7});say(n,n.id==='pawel'?'Nadstawię drugi policzek. Ale z odległości stu metrów.':UCIECZKA);WK.ucieka(n,16)}};
 // uciekający: wypisani z rozkładu dnia, po chwili wracają do swoich spraw
 const uc=[];WK.ucieka=(n,t)=>{if(n.uc||n.id==='bozena'&&n.pl==='sprzedawca'&&Math.random()<2){return}n.uc=1;n.ut=t;n.path=null;uc.push(n)};
 const ucTick=dt=>{wolnyTick(dt);for(let i=uc.length-1;i>=0;i--){const n=uc[i];n.ut-=dt;if(n.ut<0||!n.on||n.foe){n.uc=0;n.path=null;if(n.sch)n.pl='—';n.st=n.st==null?n.st:(n.sch||n.vill&&!n.wk)?n.st:0;uc.splice(i,1);continue}const d=dP(n);if(!n.path||!n.path.length){const c=W.N.filter(q=>q.e.length&&Math.hypot(q.x-P.x,q.z-P.z)>d+14&&Math.hypot(q.x-pos(n).x,q.z-pos(n).z)<70);const q=c.length?rng(c):W.N[0];n.path=W.path(pos(n).x,pos(n).z,q.x,q.z)}const v=H.step(n,dt,starsza(n)?2.6:4.3);animate(n.g,dt,v,T())}};
 WK.reset=()=>{uc.forEach(n=>n.uc=0);uc.length=0;WK.pw=null;WK.stop=WK.slow=0;siatka(0);const b=$('cb');if(b)b.hidden=true};
 WK.poddaj=()=>siatka(0);WK.ocena=F=>OCENA[F.smax||0];WK.ang=ang;return WK}
const SWIADEK=['Ludzie! On go bije!','Policja! Niech ktoś zadzwoni!','Zostaw człowieka, bandyto!','Wszystko widziałam. I nagrałam.'.replace('Wszystko widziałam. I nagrałam.','Wszystko widać z okna, bandyto!'),'Jezus Maria, w biały dzień!','Ja go znam! To ten spod sklepu!'];
const UCIECZKA=['Ratunku! Biją!','Pojebało cię?! Dzwonię po policję!','Nie po twarzy! Ja z tej twarzy żyję!','O matko, ludzie, on oszalał!'];
const BITY={m:['Za co, człowieku?!','Teraz to przegiąłeś, chuju.','Ja mam chory kręgosłup, a ty masz przejebane!','Dawaj, dawaj! Na weselu dostawałem mocniej!'],f:['Ty łachudro! Torebką cię nauczę!','Mój mąż ci nogi z dupy powyrywa!','Kobietę bijesz?! To masz!','W tej torebce są trzy słoiki, synku!']};
