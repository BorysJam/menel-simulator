'use strict';
// ---------- alkohole i przelicznik „procenty za złotówkę” ----------
// al: [pojemność ml, moc %]. Promile w grze wynikają z tych samych liczb, więc przelicznik nie kłamie: 1 ml czystego alkoholu = 0,02 promila.
const ALKO=(()=>{
 const T={ // nazwa, opis, ml, %, cena (0 = nie w sprzedaży), skutki, dział: p piwa, w wina, m mocne
 lekkie:['Piwo „Powiatowe Lekkie”','Woda, która słyszała o chmielu',500,3,2.6,{nas:10,prag:14,ener:-2,cie:-4},'p'],
 radler:['Radler „Cytryna i Wstyd”','Dla kierowców, którzy nie prowadzą',500,2,3.4,{nas:12,prag:20,cie:-4},'p'],
 pszen:['Piwo pszeniczne „Krzywy Kłos”','Mętne jak przetarg na chodnik',500,5.2,5.8,{nas:22,prag:10,ener:-6,cie:-4},'p'],
 porter:['Porter „Ciemna Sprawa”','Gęsty. Można kroić',500,9,8.4,{nas:28,glod:10,ener:-10,cie:4},'p'],
 knur:['Piwo „Knur Mocny”','Smakuje jak zakład o dychę',500,8.5,5.2,{nas:20,prag:4,ener:-12,cie:-4},'p'],
 drink:['Drink „Wtorek w Puszce”','Wódka z colą. Proporcje zna tylko puszka',250,7,5.2,{nas:18,prag:8,ener:2},'p'],
 cydr:['Cydr „Spad Wrześniowy”','Jabłka spadły same. Reszta to chemia',500,4.5,5.5,{nas:20,prag:12,ener:-4},'w'],
 jabol:['Wino „Uśmiech Traktorzysty”','Owocowe. Którego owocu, sprawdza sanepid',700,14,9.5,{nas:26,zdr:-6,ener:-16,cie:-4},'w'],
 babel:['Wino musujące „Bąbel Gminny”','Na sylwestra i na rozwody',750,11,17,{nas:42,ener:-8},'w'],
 miod:['Miód pitny „Trzmiel Dziadek”','Król pił. Potem abdykował',500,15,24,{nas:40,zdr:6,cie:14,ener:-8},'w'],
 malpc:['Małpka cytrynowa','Mieści się w rękawie i w przerwie',100,30,7,{nas:16,cie:4,ener:-3},'m'],
 malpw:['Małpka wiśniowa','Syrop dla dorosłych dzieci',100,28,6.9,{nas:16,cie:4,ener:-3},'m'],
 gorzka:['Wódka „Gorzka Prawda”','Ziołowa. Działa na żołądek i na szczerość',200,36,17.5,{nas:34,glod:6,cie:6,ener:-8},'m'],
 siano:['Wódka „Siano Marka”','Ze źdźbłem w środku. Koza próbowała je odzyskać',200,37.5,18,{nas:36,cie:6,ener:-8},'m'],
 gin:['Gin „Jałowy Bieg”','Pachnie choinką w lipcu',200,38,27,{nas:42,ener:-6},'m'],
 rum:['Rum „Kuter z Jeziora”','Morza nie widział, ale słyszał szum',200,40,29,{nas:44,cie:10,ener:-8},'m'],
 tequila:['Tequila „El Sołtys”','Robak w środku ma własny dowód',200,38,34,{nas:46,ener:-6},'m'],
 sliwa:['Śliwowica „Zza Płota”','Śliwki sąsiada, odwaga własna',200,60,36,{nas:50,zdr:-4,cie:14,ener:-14},'m'],
 absynt:['Absynt „Zielona Noc”','Po nim krasnale mówią ci na ty',100,70,28,{nas:46,zdr:-5,ener:-8},'m'],
 spiryt:['Spirytus „Argument 95”','Kończy każdą dyskusję i niektóre znajomości',100,95,16,{nas:24,zdr:-14,cie:10,ener:-16},'m']};
 // trunki, które już były: tylko pojemność i moc
 const S={piwo:[500,5],kapral:[500,7],wisnia:[500,12],bimber:[125,72],wodka:[200,40],nalewka:[200,25],whisky:[200,43],koniak:[200,40],szampan:[750,12]};
 const l1=v=>v.toFixed(1).replace('.',','),l0=v=>String(v).replace('.',','),czysty=k=>{const a=ITEMS[k]&&ITEMS[k].al;return a?a[0]*a[1]/100:0},pro=k=>Math.round(czysty(k)*2)/100;
 const X={T,EF:{},K:[...Object.keys(S),...Object.keys(T)],czysty,pro,l1,l0,dzial:d=>Object.keys(T).filter(k=>T[k][6]===d)};
 for(const k in T){const[n,d,ml,p,c,ef]=T[k];X.EF[k]=ef;ITEMS[k]={n,d:'',o:d,v:Math.max(.5,Math.round(c*4.5)/10),p:c,al:[ml,p],u:s=>{for(const q in ef)s[q]+=ef[q];G_.drink(pro(k))}}}
 for(const k in S)ITEMS[k].al=S[k];ITEMS.bimber.p=11;
 const O={piwo:'Smakuje jak uchwała',kapral:'Wydaje rozkazy od środka',wisnia:'Wiśnia na etykiecie jest rysunkowa',bimber:'Trzymać z dala od ognia i matury',wodka:'Do interesów i do żalu',nalewka:'Zdrowie +10. Święte procenty',whisky:'Nuty dębu, torfu i zebrania wiejskiego',koniak:'Pije się z kieliszka albo z godnością',szampan:'Szczyt. Dalej jest tylko piwnica'};
 for(const k of X.K)ITEMS[k].d=`${O[k]||ITEMS[k].o}. Promile +${String(pro(k)).replace('.',',')}`;
 let G_;X.init=G=>{G_=G;const od=G.drink;G.drink=v=>od(G.pije&&ITEMS[G.pije]&&ITEMS[G.pije].al?pro(G.pije):v)};
 /** Ile ml czystego alkoholu za 1 zł przy danej cenie. */
 X.za=(k,cena)=>cena>0?czysty(k)/cena:0;
 /** Ranking dostępnych trunków: [[klucz, ml/zł], …] od najbardziej opłacalnego. */
 X.rank=(L,pr)=>L.filter(k=>czysty(k)&&pr(k)>0).map(k=>[k,X.za(k,pr(k))]).sort((a,b)=>b[1]-a[1]);
 X.ocena=(v,naj)=>{const q=v/naj;return q>.97?'Lepiej się nie da':q>.7?'Uczciwy interes':q>.45?'Ujdzie, jak się nie liczy':q>.2?'Płacisz za etykietę':'Płacisz za to, żeby ktoś widział'};
 X.krotko=k=>`${l0(ITEMS[k].al[0])} ml, ${l0(ITEMS[k].al[1])}%`;
 return X})();
