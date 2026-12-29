'use strict';
// ---------- klasyki: krótkie, znane hasła wplecione w sytuacje w grze + kolekcja ----------
// Mówią je zmyślone postacie, zwykłym głosem gry. Bez nazwisk, bez podrabiania czyichkolwiek głosów; wszystko poza samym hasłem jest własne.
const KLASYKI={
 urwal:'Ale urwał! Ale to było dobre!',andrzej:'Andrzeju, nie denerwuj się!',hardkor:'Jestem hardkorem!',jumper:'Paweł, jumper!',zupa:'Krzysiu, jem zupę!',ciemno:'Zaraz będzie ciemno, nic nie widać…',sytuacja:'…taka sytuacja.',sonda:'A komu to potrzebne?',gra:'Będę grał w grę.',szyny:'Szyny były złe i podkład też.',
 avon:'Chcesz coś z Avonu?',dzwonisz:'Ale to ty dzwonisz.',znaki:'Przepraszam za brak polskich znakow.',ktopl:'Siema, kto PL?',buda:'Dobra, bo zaraz zamykam budę.',kartagina:'A Kartagina powinna zostać zniszczona.',styrta:'Pali się styrta!',stary:'Mój stary to fanatyk wędkarstwa…',konwersacje:'Wy w ogóle macie ze sobą jakieś konwersacje?',bombowy:'Zaraz odpalę protokół bombowy.',
 klimat:'Sorry, taki mamy klimat.',stonka:'Zbieram stonkę.',igrzyska:'Boże, igrzyska!',escobar:'San Escobar',kartony:'Kartonowe pudła',jez:'Mięsny jeż',cebula:'Majętności i cebula',ksieciunio:'Księciuniu, daj 2 złote.',pyszne:'Ale to jest pyszne, mmm.',ojciec:'Trzy słowa do ojca prowadzącego…'};
const KLA={ // kwestie wypowiadane w grze
 urwal:['Ale urwał! Ale to było dobre!'],urwal2:['Dobre?! To był mój lakier!','Nagrywałaś? Powiedz, że nagrywałaś!'],
 hardkor2:['Jaki hardkor. Spodnie ci pękły.','Hardkor to jest rachunek za gaz.'],jumper:['Paweł, jumper!'],jumper2:['To nie jest Paweł.','Paweł ma dziś drugą zmianę. Ale ładnie poszło.'],
 styrta:['Pali się styrta!'],styrta2:['To szopa!','Styrta, szopa, jeden dym! Lać wodę!'],szyny:['Szyny były złe i podkład też.'],szyny2:['Jakie szyny? To jest droga gminna!'],
 klimat:['Sorry, taki mamy klimat.'],pyszne:['Ale to jest pyszne, mmm.'],pyszne2:['On to mówi o wszystkim. Wczoraj o szczawiu.'],igrzyska:['Boże, igrzyska!'],igrzyska2:['Jedna piłka, zero bramek, a emocje jak na finale.'],kartony:['Kartony! Zawsze kończy się na kartonach!','Jak w serialu. Brakuje tylko smutnej muzyki.'],
 buda:['Dobra, bo zaraz zamykam budę.'],stonka:['Co ty, kurwa, robisz?']};
const KLS=[ // scenki: [klucz, waga, warunek, [[kto, co], …]]; kto: m, f, x albo id; ten sam znak = ta sama osoba
 ['andrzej',3,s=>s.pro>.8||s.season===1,[['f','Andrzeju, nie denerwuj się!'],['m','Ja się nie denerwuję! Ja głośno ustalam fakty!'],['f','Żyłka ci ustala. Ta na czole.']]],
 ['zupa',3,()=>1,[['m','Halo? Jestem przy sklepie. Tu się auta stuknęły, relacjonuję na bieżąco!'],['m','Granatowe w srebrne. Srebrne w kontener. Kontener w szoku!'],['m','(w słuchawce) Krzysiu, jem zupę!'],['m','Pomidorową? To czekaj na mnie. Koniec relacji.']]],
 ['ciemno',4,(s,h)=>h>16&&h<21,[['f','Nagrywam, nagrywam! Zaraz będzie ciemno, nic nie widać…'],['x','To włącz lampę.'],['f','Z lampą to widać za dużo.']]],
 ['sonda',3,(s,h)=>h>8&&h<19,[['f','Dzień dobry, sonda uliczna. Zalegalizować?'],['m','Broń cię, Panie Boże!'],['f','A dlaczego?'],['m','A komu to potrzebne?'],['f','Chodziło o parking pod remizą.'],['m','A, parking. Parking można.']]],
 ['dzwonisz',3,()=>1,[['x','Halo? Czego chcesz? Nie mam czasu, zajęty jestem, o co ci chodzi?'],['x','…Ale to ty dzwonisz? A, faktycznie. To co ja chciałem?']]],
 ['konwersacje',3,()=>1,[['f','Codziennie was mijam i codziennie cisza. Wy w ogóle macie ze sobą jakieś konwersacje?'],['m','Mamy. W czwartki.'],['m','W ostatni padło słowo „no”.']]],
 ['bombowy',3,()=>1,[['m','Jeszcze raz mi ktoś weźmie wózek bez złotówki, to zaraz odpalę protokół bombowy!'],['x','Czyli co zrobisz?'],['m','Napiszę do sołtysa. Wielkimi literami.']]],
 ['cebula',2,()=>1,[['m','Ja mam majętności! Dwa auta, trzeci garaż! A wy tu za cebulą w promocji!'],['f','A po ile ta cebula?'],['m','Złoty dziewięćdziesiąt. Trzymaj mi miejsce.']]],
 ['avon',3,()=>1,[['f','Chcesz coś z Avonu?'],['f2','Jesteś żałosna i dwulicowa, nara.'],['f','Czyli bez kremu do rąk?'],['f2','…Do rąk to wezmę.']]],
 ['ojciec',3,(s,h)=>s.day%7===6||h<11,[['f','Trzy słowa do ojca prowadzącego…'],['x','Proszę pani, to jest domofon.'],['f','Nie szkodzi. Szczęść Boże i proszę otworzyć.']]],
 ['klimat',5,s=>['deszcz','ulewa','snieg','wiatr'].includes(s.wx),[['x','Od rana leje, wieje i urywa głowę!'],['m','Sorry, taki mamy klimat.'],['x','To proszę go oddać do reklamacji.']]],
 ['kartagina',2,()=>1,[['x','I dlatego uważam, że ławka powinna stać bliżej kiosku.'],['m','Słusznie. A w ogóle to uważam, że Kartagina powinna zostać zniszczona.'],['x','Kartagina to ta z Piły?']]],
 ['stonka',2,s=>s.season!==1,[['m','Co ty, kurwa, robisz?'],['m2','Zbieram stonkę.'],['m','Na parkingu?'],['m2','Na polu już wyzbierana. Rozwijam działalność.']]],
 ['ktopl',2,()=>1,[['m','Siema, kto PL?'],['x','Wszyscy. Jesteś w Starej Łubiance.'],['m','A, sorry. Przyzwyczajenie z serwera.']]]];
const KLT={ // tematy rozmów: kto → [klucz, zagajenie, odpowiedź, [riposta, odpowiedź]]
 zenek:['sytuacja','O czym tak myślisz?','Woda, ziemia, halucynacja, hemoglobina, dwutlenek węgla… Taka sytuacja.',['I co z tego wynika?','Że kiełbasa się pali. Chodź, zanim będzie samym węglem.']],
 dawid:['stary','Co tam u ojca?','Mój stary to fanatyk wędkarstwa. W wannie trzyma robaki, a my się myjemy u sąsiadki.',['Łowi coś chociaż?','W Smródce? Oponę. Wymiarowa była, wypuścił.']],
 stasiek:['kartagina','Co pan sądzi o nowej kostce?','Krzywa. A w ogóle to uważam, że Kartagina powinna zostać zniszczona.',['Jaka Kartagina?','Ta kostka się tak nazywa. „Kartagina, szary melanż”. Kruszy się.']],
 henryk:['klimat','Znowu dziura w drodze.','Sorry, taki mamy klimat. Droga też człowiek, latem pęka, zimą pęka.',['To może załatać?','Można. Ale jak załatamy, to skąd weźmiemy dziurę do wniosku?']],
 rafal:['escobar','Był pan gdzieś na urlopie?','W San Escobar. Pięknie. Ludzie mili, nikt się nie spóźnia, bo nikogo nie ma.',['Gdzie to jest?','Nie wiem. Samolot nie znalazł, ale faktura jest.']],
 marek:['stonka','(Schyl się i grzeb w ziemi)','Co ty, kurwa, robisz?',['Zbieram stonkę.','…W doniczce z pelargonią? Dobra. Ale jak znajdziesz moją obrączkę, to stonka jest twoja, a ona moja.']],
 pawel:['ojciec','Trzy słowa do ojca prowadzącego…','Słucham, słucham. Tylko prowadzącego nie ma, jestem ja i mokry sufit.',['Pożycz. Dychę. Proszę.','(śmieje się) Policzone, trzy. Masz pan zupę po dwunastej, dycha zostaje w dachu.']],
 bozena:['jez','Co to jest to na ladzie, z kolcami?','Mięsny jeż. Mielone, cebula, dwie oliwki na oczy. Stoi i patrzy na klientów.',['On żyje?','Nie. Ale ma lepszy humor niż ja. Jest na półce z konkretami, dziewięć pięćdziesiąt.']],
 darek:['szyny','Co się stało ze zderzakiem?','Szyny były złe i podkład też.',['Przecież jeździsz dostawczakiem.','No właśnie. To jeszcze gorzej o tym świadczy.']],
 jolka:['dzwonisz','Zbyszek mówi, że pani ciągle dzwoni.','Dzwonię? On dzwoni, milczy, a potem pyta, czego chcę! Mówię: „Ale to ty dzwonisz”.',['I co on na to?','Że w takim razie przeprasza i rozłącza się obrażony.']],
 'Kamil':['gra','Jakie plany na weekend?','Będę grał w grę.',['W jaką?','W tę, co chodzisz bezrobotnym po wsi i zbierasz butelki. Strasznie nierealna.']],
 'Listonosz Adam':['znaki','Jest coś dla mnie?','Jest kartka: „Prosze oddac 5 zl. Przepraszam za brak polskich znakow, ale nie mam polskiej klawiatury”.',['Przecież to jest pisane ręcznie.','No właśnie. Też mnie to męczy od rana.']]};
const KL=(()=>{
 const X={sc:null},r1=a=>a[Math.random()*a.length|0],fem=n=>!!(n.look&&n.look.f),K=Object.keys(KLASYKI);let G,H,P,cd=22,kart=[],last='';
 const S=()=>G.S,dP=n=>Math.hypot(n.g.position.x-P.x,n.g.position.z-P.z),wolny=n=>n.on&&n.g.visible&&!n.foe&&!n.cop&&!n.vis&&!n.uc&&!n.job&&!n.g.down&&!n.gang&&n.id!=='krasnal';
 const blisko=(r,f)=>G.all().filter(n=>wolny(n)&&dP(n)<r&&(!f||f(n))).sort((a,b)=>dP(a)-dP(b));
 X.ile=()=>Object.keys(S().kl||{}).length;
 /** Zalicza klasyk do kolekcji. */
 X.mam=k=>{const s=S();s.kl=s.kl||{};if(s.kl[k]||!KLASYKI[k])return false;s.kl[k]=s.day+1;const n=X.ile();G.xp(8);s.st.nas=Math.min(100,s.st.nas+3);UI.toast(`Klasyk ${n} z ${K.length}: „${KLASYKI[k]}”`,'star');if(n===10)G.ach('klasyk');if(n===K.length)G.ach('kanon');return true};
 X.lista=()=>K.map(k=>[KLASYKI[k],(S().kl||{})[k]]);
 const mow=(n,t)=>fun.say(n,t,2.3+t.length*.05),po=(ms,f)=>{const s=S();setTimeout(()=>{if(G.S===s&&s&&!s.det&&G._.mode==='play')f()},ms)};
 /** Reakcja świadków na zdarzenie: pierwszy mówi hasło, drugi dopowiada. */
 X.zd=(k,o={})=>{const s=S();if(!s||s.det)return;X.t=X.t||{};const T=H.T();if((X.t[k]||0)>T)return;const L=blisko(o.r||17,n=>n.id!=='bozena'||o.boz);if(!L.length)return;X.t[k]=T+(o.co||70);const a=o.kto?L.find(o.kto)||L[0]:L[0],b=L.find(n=>n!==a);po(o.w||500,()=>{mow(a,r1(KLA[k]));X.mam(o.id||k);if(b&&KLA[k+'2'])po(2300,()=>mow(b,r1(KLA[k+'2'])))});cd=Math.max(cd,14)};
 /** Gracz sam coś woła. */
 X.ja=(k,t)=>{G.toast(`Ty: „${t}”`,'mega');X.mam(k)};
 // ===== scenki dwóch, trzech osób w pobliżu =====
 const obsada=Q=>{const L=blisko(15,n=>n.id!=='bozena'),o={},uz=[];for(const[w]of Q[3]){if(o[w])continue;const n=L.find(n=>!uz.includes(n)&&(w[0]==='m'?!fem(n):w[0]==='f'?fem(n):true));if(!n)return null;o[w]=n;uz.push(n)}return o};
 X.graj=k=>{const Q=KLS.find(q=>q[0]===k),o=Q&&obsada(Q);if(!o)return false;X.sc={Q,o,i:0,t:.2};Object.values(o).forEach(n=>{if(n.wk){n.st=Math.max(n.st||0,Q[3].length*3.6+2);n.path=null;n.fx=null}});return true};
 const scT=dt=>{const c=X.sc;c.t-=dt;const N=Object.values(c.o);if(N.some(n=>!wolny(n))||life.F()){X.sc=null;return}N.forEach((n,i)=>{const m=N[(i+1)%N.length];if(n.wk){n.st=Math.max(n.st||0,2);n.fx=m!==n?[m.g.position.x,m.g.position.z]:null;n.g.pose=m===n?'phone':'talk'}});if(c.t>0)return;const l=c.Q[3][c.i++];if(!l){X.mam(c.Q[0]);X.sc=null;cd=45+Math.random()*50;return}const n=c.o[l[0]];mow(n,l[1]);c.t=1.5+l[1].length*.052};
 // ===== kartony za sklepem: rozsypują się, gdy w nie wbiec albo wjechać =====
 const stos=()=>{const M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}),geo=(w,h,d)=>mergeGeo([{g:new THREE.BoxGeometry(w,h,d),c:'#b98d5a',m:M4(0,0,0)},{g:new THREE.BoxGeometry(w*.16,h+.004,d+.004),c:'#d8c08a',m:M4(0,0,0)},{g:new THREE.BoxGeometry(.2,.12,d+.006),c:'#8a5f34',m:M4(w*.27,h*.16,0)}]);let b=null;for(let r=9;r<46&&!b;r+=2)for(let i=0;i<20;i++){const a=i*.314+r,x=4+Math.cos(a)*r,z=8+Math.sin(a)*r;let ok=1;for(const[dx,dz]of[[0,0],[1.7,0],[-1.7,0],[0,1.7],[0,-1.7],[1.3,1.3],[-1.3,-1.3]]){const o=W.occ(x+dx,z+dz),c=collide(x+dx,z+dz,.4);if(o[0]||!o[1]||Math.hypot(c[0]-x-dx,c[1]-z-dz)>.02)ok=0}if(!ok||W.roads.some(q=>q.p.some((e,j)=>j&&segD(x,z,q.p[j-1],e)[0]<q.w/2+2.2))||Object.values(W.places).some(p=>Math.hypot(p[0]-x,p[1]-z)<4)||(W.gates||[]).some(p=>Math.hypot(p[0]-x,p[1]-z)<4))continue;b=[x,z];break}if(!b)return;W.places.kartony=b;const g=[geo(.62,.44,.5),geo(.5,.5,.5),geo(.72,.36,.46)];
  for(let l=0;l<4;l++)for(let i=0;i<4-l;i++)for(let j=0;j<(l<2?2:1);j++){const m=new THREE.Mesh(g[(i+j+l)%3],M);m.castShadow=m.receiveShadow=true;const h=[.44,.5,.36][(i+j+l)%3];H.scene.add(m);const k={m,h:h/2,x0:b[0]+(i-(3-l)/2)*.72,y0:l*.47+h/2,z0:b[1]+(j-(l<2?.5:0))*.56,r0:(hash(i+l*4,j)-.5)*.3};kart.push(k)}uloz()};
 const uloz=()=>kart.forEach(k=>{k.x=k.x0;k.y=k.y0;k.z=k.z0;k.v=[0,0,0];k.w=0;k.ru=0;k.m.position.set(k.x,k.y,k.z);k.m.rotation.set(0,k.r0,0)});X.uloz=uloz;
 const karT=dt=>{if(!kart.length)return;const b=W.places.kartony;if(Math.hypot(b[0]-P.x,b[1]-P.z)>34){if(X.rozw&&Math.hypot(b[0]-P.x,b[1]-P.z)>60){X.rozw=0;uloz()}return}const c=JAZDA.auto&&JAZDA.auto(),px=c?c.x:P.x,pz=c?c.z:P.z,R=c?1.9:.55,sp=c?Math.abs(c.v):P.v||0;
  for(const k of kart){const dx=k.x-px,dz=k.z-pz,d=Math.hypot(dx,dz);if(d<R+.3&&sp>1.2&&!(k.cd>0)&&(P.y||0)<1.2){const f=Math.min(7,sp*(c?.75:.7));k.v=[dx/(d||1)*f+(Math.random()-.5)*2,1.4+Math.random()*2.4*(c?1.5:1),dz/(d||1)*f+(Math.random()-.5)*2];k.w=(Math.random()-.5)*9;k.ru=1;k.cd=.5;if(!X.rozw){X.rozw=1;for(const q of kart)if(q!==k&&q.y>.6){q.ru=1;q.v=[(Math.random()-.5)*2.4+dx*.6,.8,(Math.random()-.5)*2.4+dz*.6];q.w=(Math.random()-.5)*6}DZ.play('upadek',{v:.8});H.snd.thud();FX.kurz(b[0],b[1],10,[.7,.58,.42]);X.mam('kartony');X.zd('kartony',{w:900})}else DZ.play('blok',{v:.35})}k.cd=(k.cd||0)-dt;
   if(k.ru){k.v[1]-=9.8*dt;k.x+=k.v[0]*dt;k.y+=k.v[1]*dt;k.z+=k.v[2]*dt;if(k.y<k.h){k.y=k.h;k.v[1]*=-.28;k.v[0]*=.6;k.v[2]*=.6;k.w*=.4;if(Math.abs(k.v[1])<.3&&Math.hypot(k.v[0],k.v[2])<.15){k.ru=0;k.m.rotation.x=Math.round(k.m.rotation.x/1.5708)*1.5708}}k.m.position.set(k.x,k.y,k.z);k.m.rotation.x+=k.w*dt;k.m.rotation.y+=k.w*.4*dt}}};
 let ob=0,wV=0;
 X.tick=dt=>{const s=S();if(!s||s.det)return;karT(dt);if(X.sc)return H.modal()?0:scT(dt);
  // skok przez płot i zwykły skok przy ludziach
  if(P.vl)wV=P.vl.bad?2:1;else if(wV){const zle=wV===2;wV=0;if(!zle&&Math.random()<((s.kl||{}).hardkor?.14:.6)){X.ja('hardkor','Jestem hardkorem!');X.t=X.t||{};const L=blisko(12)[0];if(L)po(1500,()=>mow(L,r1(KLA.hardkor2)))}}
  if((P.y||0)>.25&&!P.vl&&!X.sk){X.sk=1;if(Math.random()<((s.kl||{}).jumper?.1:.5))X.zd('jumper',{r:9,co:120,w:150})}else if(!(P.y>.05))X.sk=0;
  if(life.F()&&!ob){ob=1;if(Math.random()<.5)X.zd('igrzyska',{co:200,w:1200})}else if(!life.F())ob=0;
  const h=G.h();if(P.in&&h>20.4&&h<21&&s.f.klB!==s.day){const n=G.npcs.find(n=>n.id==='bozena');if(n&&n.on){s.f.klB=s.day;mow(n,KLA.buda[0]);X.mam('buda')}}
  cd-=dt;if(cd>0||H.modal()||life.F()||P.jazda||P.in||alive.job||alive.bz||DOC.goni())return;cd=5;const L=KLS.filter(q=>q[0]!==last&&q[2](s,h));let w=0;const wg=q=>q[1]*((s.kl||{})[q[0]]?1:4);L.forEach(q=>w+=wg(q));w*=Math.random();const Q=L.find(q=>(w-=wg(q))<0);if(Q&&X.graj(Q[0]))last=Q[0]};
 X.init=(g,h)=>{G=g;H=h;P=g.P;stos();
  const od=DZ.play;DZ.play=(k,o={})=>{const r=od(k,o);if(k==='stluczka'&&!(o.r>1.3)&&S()&&Math.random()<((S().kl||{}).urwal?.35:.9)){if(!(S().kl||{}).urwal||Math.random()<.6)X.zd('urwal',{co:40,r:26,w:700});else X.zd('szyny',{co:60,r:26,w:700})}return r};
  const ou=G.use;G.use=k=>{const p=S().inv[k]||0;ou(k);if((S().inv[k]||0)<p&&['kielbasa','bigos','obiad','pierogi','paczek','drozdzowka','hotdog','jez','chalka'].includes(k)&&Math.random()<((S().kl||{}).pyszne?.2:.75)){X.ja('pyszne','Ale to jest pyszne, mmm.');const n=blisko(8)[0];if(n)po(1600,()=>mow(n,r1(KLA.pyszne2)))}};
  const ps=PRACE.start;PRACE.start=(id,o)=>{const r=ps(id,o);if(id==='strazak'&&PRACE.get())X.zd('styrta',{r:60,co:20,w:900,kto:n=>n.id==='marek'}),X.mam('styrta');if(id==='ogrod'&&PRACE.get()&&Math.random()<.6)X.zd('stonka',{r:30,w:2500});return r};
  const om=G.more;G.more=(n,o,say,r)=>{om(n,o,say,r);const q=KLT[n.id]||n.vill&&KLT[n.n],s=S();if(!q||s.f['kt'+q[0]]===s.day)return;o.push({t:q[1],ic:'mega',f:()=>{s.f['kt'+q[0]]=s.day;G.adv(4);X.mam(q[0]);G.dlg(n,q[2],[{t:q[3][0],f:()=>{s.st.nas=Math.min(100,s.st.nas+5);G.rel(n.id,4);G.dlg(n,q[3][1],[{t:'Trzymaj się.',f:G.close}])}},{t:'Aha. No dobra.',f:G.close}])}})};
  const nb=nowi.begin;nowi.begin=()=>{X.sc=null;X.t={};cd=20;uloz();X.rozw=0;nb()}};
 return X})();
Object.assign(ITEMS,{jez:{n:'Mięsny jeż',d:'Sytość +55, nastrój +12. Patrzy oliwkami, dopóki go nie zjesz',v:4,p:9.5,u:s=>{s.glod+=55;s.nas+=12;KL.mam('jez')}}});
// prośba o drobne po książęcemu i ripostowanie klasykiem
WHY.ksieciunio=(n,me)=>['Księciuniu, daj dwa złote.'.replace('Księciuniu',GG(n,'Księciuniu','Księżniczko')),.18,2,['(śmieje się) Za „księciunia” dwa złote to i tak tanio.'.replace('księciunia',GG(n,'księciunia','księżniczkę')),'Dawno mnie nikt tak nie tytułował. Proszę, z łaski pańskiej.'],['Książę dziś bez drobnych. Karoca w leasingu.','Dwór zbankrutował. Do widzenia.']];
DOCINKI.rip.push(['Szyny były złe i podkład też.','(parska) Ty nawet do roboty nie dojechałeś, a już masz wymówkę kolejową.'],['Ale to ty dzwonisz.','Ja stoję metr od ciebie i nie mam telefonu! …Dobre. Kupuję to.']);
