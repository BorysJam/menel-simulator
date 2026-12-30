/* Izba wytrzeźwień: osobna lokacja z salą, korytarzem, obsługą i współlokatorami. Czas płynie tu szybciej, gdy się siedzi albo śpi. */
interface Topic { id: string; q: string; a: string; r?: [string, string][] }
interface Resident { id: string; n: string; ro: string; look: object; pose: 'sit' | 'lie'; hi: string[]; amb: string[]; ask: [string, [string, string][]][]; top: Topic[]; g?: any; [k: string]: any }

const RESIDENTS: Resident[] = [
  { id: 'rysiek', n: 'Rysiek', ro: 'stały bywalec, prycza numer jeden', pose: 'sit',
    look: { coat: '#6a7a5a', top: 'sweter', pants: '#4a4a52', bot: 'mat', hs: 'short', hair: '#9a948a', beard: '#8f897e', stub: 1, red: 0.8, fat: 0.4, age: 0.85, skin: '#cb8f74', sho: 'klap', print: 0 },
    hi: ['O, nowy. Rysiek jestem. Materac przy oknie jest lepszy, ale ciągnie od godności.', 'Siadaj. Tu się nie stoi, tu się dojrzewa.', 'Znowu my. Powinni nam dać wspólny adres.'],
    amb: ['Ten koc pamięta mnie młodego.', 'Za ścianą dziś dyżur ma Iwona. To dobrze, ona robi mocną herbatę i słabe awantury.', 'Cicho, bo zaraz będzie Zdzisek z latarką.'],
    ask: [['Ty, powiedz mi szczerze. Jaki dzisiaj jest dzień?', [['Wtorek.', 'Wtorek! Czyli przegapiłem poniedziałek. Nareszcie ktoś mi zrobił przysługę.'], ['A kiedy cię przywieźli?', 'W niedzielę. Albo to był taki sen o niedzieli. Śpiewali, więc raczej niedziela.']]], ['Za co cię wzięli? Tylko nie mów, że za niewinność, bo ta prycza jest już zajęta.', [['Pyskowałem policji.', 'O, klasyka. Ja raz pyskowałem do parkomatu, bo miał czapkę. To znaczy ktoś mu założył.'], ['Zaśpiewałem.', 'A co? „Sokoły”? To ci powinni dopłacić. Mało kto zna drugą zwrotkę.']]]],
    top: [{ id: 'r1', q: 'Często tu bywasz?', a: 'Mam tu szczoteczkę. Nie chwalę się, tylko odpowiadam.', r: [['Nie szkoda życia?', 'Szkoda. Ale jak siedzę tu, to przynajmniej nie szkoda butów. Wiesz co, w sumie dobre pytanie. Nie lubię go.'], ['Karmią dobrze?', 'Herbata, chleb i spojrzenie. Najlepszy jest chleb.']] }, { id: 'r2', q: 'Jak szybciej wyjść?', a: 'Spać. Leżysz, zamykasz oczy i robi się rano. To jedyna sztuczka, jaką znam, ale działa od trzydziestu lat.' }, { id: 'r3', q: 'Co to za napis na ścianie?', a: '„Tu był Rysiek”? Nie wiem, kto to pisał. Charakter pisma ładny, przyznasz.' }, { id: 'r4', q: 'Masz jakąś rodzinę?', a: 'Córkę w Poznaniu. Dzwoni w niedziele, więc w niedziele staram się mieć głos. Dziś mamy co?', r: [['Zadzwoń do niej.', 'Zadzwonię. Jak wyjdę, to pierwsze zadzwonię, a dopiero potem pójdę pod sklep. No, dobra. Tylko zadzwonię.']] }] },
  { id: 'krystian', n: 'Krystian', ro: 'świadek z wesela', pose: 'sit',
    look: { coat: '#23283a', top: 'marynarka', in: '#eceae2', inT: 'koszula', print: 0, dirt: 2, pants: '#23283a', bot: 'mat', hs: 'short', hair: '#4a3322', skin: '#e0b498', sho: 'but', shoe: '#17151a', age: 0.2, wear: 0.4 },
    hi: ['Która godzina? Ja mam obrączki. MAM OBRĄCZKI. O Boże, oni tam stoją w kościele.', 'Cześć. Czy ja mam na sobie welon? Dobrze. To znaczy, że go oddałem.'],
    amb: ['On mnie zabije. Ona mnie zabije. Fotograf mnie zabije, bo zapłacony od godziny.', 'Sto lat, sto lat… nie, już nie. Przepraszam.', 'Czy ktoś widział taką małą poduszeczkę z kokardką?'],
    ask: [['Jak ty byś to powiedział przyjacielowi? „Słuchaj, stary, obrączki są, tylko są w Pile”.', [['Prawdę, i to szybko.', 'Prawdę… „Stary, upiłem się ze wzruszenia i zasnąłem w cudzym traktorze”. To nawet ładnie brzmi.'], ['Powiedz, że to był test miłości.', 'Test miłości! Genialne. Ona mnie i tak zabije, ale będzie się przy tym zastanawiać.']]]],
    top: [{ id: 'k1', q: 'Co się właściwie stało?', a: 'Kawalerski. Ktoś powiedział „po jednym na odwagę”. Okazało się, że bardzo się bałem.', r: [['A gdzie reszta?', 'Dwóch na dworcu w Krzyżu, jeden pojechał z zespołem. Pan młody jest trzeźwy, on w ogóle nie pije. On tylko patrzył.']] }, { id: 'k2', q: 'Pokaż te obrączki.', a: 'W depozycie są. W kopercie. Pani Iwona napisała na niej „dwa kółka, złote, facet płacze”.' }, { id: 'k3', q: 'Będziesz jeszcze pił?', a: 'Nigdy w życiu. Dobra, na weselu symbolicznie. Dobra, wiem, jak to brzmi. Będę pił kompot i nosił go jak trofeum.' }] },
  { id: 'profesor', n: 'Profesor Zygmunt', ro: 'emerytowany fizyk z liceum', pose: 'sit',
    look: { coat: '#7a6a4a', top: 'kardigan', in: '#d8d4c6', inT: 'koszula', ick: '#8a7a9a', print: 0, pants: '#5a4e3a', bot: 'sztruks', hs: 'bald', hair: '#d4d0c8', glass: 1, tache: '#c9c4ba', skin: '#dcae96', age: 0.95, h: 0.96, sho: 'but' },
    hi: ['Dzień dobry. Proszę siadać, zajęcia już trwają. Temat: równia pochyła, na przykładzie własnym.', 'Witam kolegę. Pan z ławki czy z wykładu?'],
    amb: ['Wszystko dąży do stanu najniższej energii. Spójrzcie na Ryśka.', 'Gdyby ta jarzeniówka mrugała szybciej, byłaby światłem ciągłym. Jak my wszyscy, z daleka.', 'Nieoznaczoność polega na tym, że znam swoje położenie, ale nie wiem, jak szybko tu trafiłem.'],
    ask: [['Zagadka dla pana. Co jest cięższe: kilogram pierza czy kilogram kapsli?', [['Tyle samo.', 'Brawo. Rysiek od trzech lat twierdzi, że kapsle, „bo się trudniej sprzedaje”. I wie pan, w pewnym sensie ma rację.'], ['Kapsle, bo dźwięczą.', 'Odpowiedź błędna, ale piękna. Czwórka z minusem.']]]],
    top: [{ id: 'p1', q: 'Co pan tu robi, profesorze?', a: 'Obchodziłem imieniny Newtona. Samotnie. Wie pan, żona zawsze mówiła, że jabłko pada niedaleko, a ja spadłem aż tu.', r: [['Tęskni pan za nią.', 'Codziennie od osiemnastej. Wtedy jadaliśmy kolację. Dziękuję, że pan zapytał, tu zwykle pytają o papierosa.'], ['Za szkołą pan tęskni?', 'Za dzwonkiem. Dzwonek zawsze obiecywał, że coś się skończy.']] }, { id: 'p2', q: 'Wytłumaczy mi pan kaca?', a: 'Kac to jest druga zasada dynamiki. Im większa masa wczoraj, tym mniejsze przyspieszenie dzisiaj.' }, { id: 'p3', q: 'Da się szybciej wytrzeźwieć?', a: 'Nie. Kawa, prysznic, ogórki, to wszystko legendy. Działa tylko czas. Ale sen sprawia, że nie trzeba na niego patrzeć.' }] },
  { id: 'elvis', n: 'Elvis z Ujścia', ro: 'wokal, klawisze, wesela i pogrzeby', pose: 'sit',
    look: { coat: '#e2ddd0', top: 'skora', in: '#a8322a', inT: 'koszula', print: 0, op: 0.55, pants: '#e2ddd0', bot: 'mat', hs: 'short', hair: '#17120f', skin: '#dba98a', sho: 'but', shoe: '#e2ddd0', fat: 0.55, age: 0.5, red: 0.5 },
    hi: ['Dobry wieczór, Piła! …A, to pan. Dobry wieczór panu. Akustyka świetna, publiczność leżąca.', 'Miło cię widzieć, maleńki. Autografy po wypisie.'],
    amb: ['Raz, raz, próba koca.', 'Aj laf ju, bejbi… nie, za wysoko. Ściana nie wyrabia.', 'W Ujściu to mnie na rękach nosili. Do taksówki.'],
    ask: [['Mam dylemat artystyczny. Na bis lepiej coś szybkiego czy coś, żeby płakali?', [['Żeby płakali.', 'Wiedziałem. Człowiek z sercem. Zagram o matce i o rozwodzie, w tej kolejności.'], ['Lepiej cisza.', 'Cisza! Awangarda. W Ujściu jeszcze nie są na to gotowi, ale tutaj to jest jedyny utwór, za który klaszczą.']]]],
    top: [{ id: 'e1', q: 'Naprawdę jesteś Elvis?', a: 'Naprawdę to ja jestem Mirek, ale do Mirka nikt nie rzuca biustonoszem. Do Elvisa raz rzucono. W Chodzieży. Teściowa.', r: [['I co zrobiłeś?', 'Zagrałem dalej w bemolu. Profesjonalizm.']] }, { id: 'e2', q: 'Zaśpiewasz coś?', a: '(Ściszonym głosem) Nie mogę, Zdzisek zabrał mi pół tonacji za ostatni raz. Ale mogę pomruczeć. Mmm. To był refren.' }, { id: 'e3', q: 'Za co siedzisz?', a: 'Za bis. Szósty. Na cudzym balkonie.' }] },
  { id: 'heniek', n: 'Heniek', ro: 'śpi od wczoraj', pose: 'lie',
    look: { coat: '#4f6a8a', top: 'polar', pants: '#3f4c62', bot: 'jeans', hs: 'bald', hair: '#5a4a3a', stub: 1, red: 0.7, fat: 1, skin: '#d29a7e', age: 0.6, sho: 'klap', print: 0 },
    hi: ['Chrrr… jeszcze jeden wagon… chrrr…', 'Chrrr… proszę bilety do kontroli…', 'Mmm… mamo, ja nie idę dzisiaj…'],
    amb: ['Chrrr…', 'Chrrr… odjazd… chrrr…', 'Chrrr… drzwi się zamykają…', 'Chrrr… opóźnienie może ulec zmianie…'],
    ask: [], top: [{ id: 'h1', q: '(Szturchnij go delikatnie)', a: 'Stacja końcowa? Nie? To chrrr…' }, { id: 'h2', q: '(Zapytaj, dokąd jedzie)', a: 'Piła Główna… przez Krzyż… wagon barowy z tyłu… chrrr… nieczynny…' }, { id: 'h3', q: '(Przykryj go kocem)', a: 'Mmm. Dziękuję, Halinko. (Uśmiecha się przez sen. Nie masz pojęcia, kim jest Halinka, ale chyba dobrze trafiła).' }] },
  { id: 'waldek', n: 'Waldek', ro: 'gospodarz spod Szydłowa', pose: 'sit',
    look: { coat: '#a83f32', top: 'flanela', in: '#5f6a58', print: 0, op: 0.35, pants: '#4a4a3a', bot: 'robo', hs: 'short', hair: '#6a5236', stub: 1, red: 0.9, fat: 0.7, skin: '#c98a6c', age: 0.55, sho: 'gum', shoe: '#1f2a1c', wear: 0.9 },
    hi: ['Panie, która godzina? Bo ja mam krowy o piątej. One nie wiedzą, że ja tu jestem.', 'Dzień dobry. Pan nie był czasem na dożynkach? Bo ja byłem. Podobno.'],
    amb: ['Mućka to się teraz denerwuje. Ja to czuję w łokciu.', 'Ciepło tu macie. U mnie to tylko w oborze tak ciepło.', 'Jakby kto pytał, to ja żadnego kombajnu na rynku nie parkowałem.'],
    ask: [['Zna się pan na cielakach? Bo jeden mi od wtorku patrzy, jakby coś wiedział.', [['Może pan mu coś obiecał?', 'O kurczę. Marchew. Obiecałem mu marchew. Dziękuję, będę spał spokojnie.'], ['Wszystkie tak patrzą.', 'Nie, nie. Pozostałe patrzą, jakby nie wiedziały. Ten wie.']]]],
    top: [{ id: 'w1', q: 'Kto teraz doi krowy?', a: 'Szwagier. I tego się boję najbardziej. On do krowy mówi „proszę pani”.', r: [['To kulturalnie.', 'Kulturalnie, tylko że ona potem ode mnie też wymaga.']] }, { id: 'w2', q: 'Jak pan tu trafił?', a: 'Traktorem do połowy. Drugą połowę opowiadali mi policjanci. Brzmiało, jakbym się dobrze bawił.' }, { id: 'w3', q: 'Co z tym kombajnem?', a: 'Jakim kombajnem? Czerwonym? Z przyczepką? Nic nie wiem.' }] }
];
const STAFF = [
  { id: 'zdzislaw', n: 'Pan Zdzisław', ro: 'opiekun zmiany', look: { coat: '#c9d6d2', top: 'polar', in: '#e8e8e2', pants: '#3a4a5a', bot: 'mat', hs: 'bald', hair: '#a8a298', tache: '#a8a298', fat: 0.8, age: 0.8, glass: 1, skin: '#dcae92', sho: 'klap', wear: 0, print: 0 } },
  { id: 'iwona', n: 'Pani Iwona', ro: 'pielęgniarka', look: { f: 1, coat: '#e6ebe8', top: 'kardigan', in: '#7ab0b8', print: 0, pants: '#e2e6e4', bot: 'mat', hs: 'bun', hair: '#7a4a2a', skin: '#e4b89c', h: 0.95, fat: 0.4, sho: 'klap', wear: 0 } }
];

/** Wypis krok po kroku: drzwi sali, korytarz, rejestracja, wyjście i bus. */
interface ReleaseState { ph: 'drzwi' | 'korytarz' | 'lada' | 'wyjscie' | 'bus'; t: number; talk: number; path: number[][]; s: number; v: number; bob: number; esc: number[][]; fast: number; signed: number; from: number[]; off: () => void }

class DetoxCenter {
  built = false; inside = false; timer: DetentionTimer | null = null; rest: 'none' | 'sit' | 'sleep' = 'none';
  private root: any; private door: any; private doorSeg: { off?: boolean }[] = []; private open = 0; private people: Npc[] = []; private staff: Npc[] = [];
  private t = 0; private chatT = 0; private ambT = 0; private saveT = 0; private patrolT = 0; private dreamT = 0; private visitor: Npc | null = null; private led: any; private tube: any; private out: ReleaseState | null = null; private exit: any; private exitOpen = 0; private lamp = 1; private talkN: Npc | null = null;
  /** Środek układu lokalnego: daleko poza mapą wsi. */
  static readonly O = [1500, 1500];
  private static readonly BEDS = [[0.62, 1.25], [2.05, 1.25], [0.62, 3.7], [5.6, 1.25]];
  constructor(private e: Engine, private sys: PoliceSystem) {}
  private get d(): DetentionState { return this.e.G.S.det; }
  private X(x: number): number { return DetoxCenter.O[0] + x; }
  private Z(z: number): number { return DetoxCenter.O[1] + z; }

  // ---------- budowa pomieszczenia ----------
  private build(): void {
    this.built = true;
    const root = this.root = new THREE.Group(); root.position.set(DetoxCenter.O[0], 0, DetoxCenter.O[1]); this.e.scene.add(root);
    const tex = (w: number, h: number, f: (x: CanvasRenderingContext2D, w: number, h: number) => void, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d') as CanvasRenderingContext2D, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
    const mat = (o: object) => new THREE.MeshStandardMaterial({ roughness: 0.8, envMapIntensity: 0.22, ...o });
    const R = (s: number) => { let z = s; return () => (z = z * 16807 % 2147483647) / 2147483647; };
    // ściana: olejna lamperia do półtora metra, wyżej emulsja; 2,8 m wysokości i 2,8 m szerokości na kafel
    const wallTex = tex(1024, 1024, (x, w, h) => {
      const r = R(77), Y = h * (1 - 1.5 / 2.8);
      x.fillStyle = '#dcd8c8'; x.fillRect(0, 0, w, Y); x.fillStyle = '#8fa08a'; x.fillRect(0, Y, w, h - Y);
      for (let i = 0; i < 900; i++) { const y = r() * h, a = r(); x.fillStyle = a < 0.5 ? 'rgba(60,55,40,.035)' : 'rgba(255,255,250,.04)'; x.beginPath(); x.ellipse(r() * w, y, 8 + r() * 70, 6 + r() * 34, 0, 0, 7); x.fill(); }
      for (let i = 0; i < 26; i++) { const X = r() * w, y = Y + r() * (h - Y); x.strokeStyle = 'rgba(40,46,38,.28)'; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + (r() - 0.5) * 60, y + (r() - 0.5) * 20, X + (r() - 0.5) * 150, y + (r() - 0.5) * 30); x.stroke(); }
      for (let i = 0; i < 20; i++) { const X = r() * w, y = Y + (0.2 + r() * 0.75) * (h - Y); x.fillStyle = '#d6cfba'; x.beginPath(); for (let k = 0; k < 7; k++) { const a = k * 0.9, q = 3 + r() * 11; x[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, y + Math.sin(a) * q * 0.7); } x.fill(); }
      const g = x.createLinearGradient(0, h - 130, 0, h); g.addColorStop(0, 'rgba(50,44,30,0)'); g.addColorStop(1, 'rgba(50,44,30,.4)'); x.fillStyle = g; x.fillRect(0, h - 130, w, 130);
      x.fillStyle = 'rgba(40,40,30,.4)'; x.fillRect(0, Y - 3, w, 5);
      const g2 = x.createLinearGradient(0, 0, 0, 120); g2.addColorStop(0, 'rgba(60,54,40,.3)'); g2.addColorStop(1, 'rgba(60,54,40,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, 120);
    });
    const floorTex = tex(1024, 1024, (x, w) => { const r = R(31); x.fillStyle = '#8d877a'; x.fillRect(0, 0, w, w); for (let i = 0; i < 16000; i++) { x.fillStyle = ['#b9b2a2', '#6a645a', '#a08a72', '#d8d2c4', '#54504a'][r() * 5 | 0]; const q = 1 + r() * 4.5; x.globalAlpha = 0.65; x.beginPath(); x.ellipse(r() * w, r() * w, q, q * (0.5 + r() * 0.5), r() * 3, 0, 7); x.fill(); } x.globalAlpha = 1; x.strokeStyle = 'rgba(50,46,40,.65)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, w); x.moveTo(0, i * w / 4); x.lineTo(w, i * w / 4); x.stroke(); } for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(30,26,20,.05)'; x.beginPath(); x.ellipse(r() * w, r() * w, 20 + r() * 110, 14 + r() * 70, r() * 3, 0, 7); x.fill(); } });
    const wall = (w: number, h: number, y0 = 0) => { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 2.8, (y0 + u.getY(i) * h) / 2.8); return g; };
    const mWall = mat({ map: wallTex, roughness: 0.62 }), mCeil = mat({ color: 0xd9d6ca, roughness: 0.95, emissive: 0xc8cabb, emissiveIntensity: 0.13 }), mSteel = mat({ color: 0xb4b8b8, roughness: 0.38, metalness: 0.35, envMapIntensity: 0.35 }), mVC = mat({ vertexColors: true, roughness: 0.7 });
    const add = (g: any, m: any, x: number, y: number, z: number, ry = 0, rx = 0, sh = true) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); q.receiveShadow = true; q.castShadow = sh; root.add(q); return q; };
    /** Kawałek ściany zwrócony w stronę ry, z grubością od tyłu. */
    const W1 = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, face: number) => { const w = Math.hypot(x1 - x0, z1 - z0); add(wall(w, y1 - y0, y0), mWall, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, face); };
    const S = 0, N = Math.PI, E = Math.PI / 2, Wt = -Math.PI / 2, H = 2.8, A = 6.2, B = 4.8;
    // sala: ściana z oknem (z=0), boczne, frontowa z drzwiami i szybą na korytarz
    W1(0, 0, 2.55, 0, 0, H, S); W1(3.95, 0, A, 0, 0, H, S); W1(2.55, 0, 3.95, 0, 0, 1.5, S); W1(2.55, 0, 3.95, 0, 2.25, H, S);
    W1(0, 0, 0, B, 0, H, E); W1(A, 0, A, B, 0, H, Wt);
    for (const [z, f] of [[B, N], [B + 0.16, S]] as [number, number][]) { W1(0, z, 1.0, z, 0, H, f); W1(1.0, z, 3.0, z, 0, 1.0, f); W1(1.0, z, 3.0, z, 1.95, H, f); W1(3.0, z, 3.9, z, 0, H, f); W1(3.9, z, 4.8, z, 2.06, H, f); W1(4.8, z, A, z, 0, H, f); }
    // korytarz
    const cz = B + 0.16, C0 = -4, C1 = 12, CB = cz + 2.1; W1(C0, cz, 0, cz, 0, H, S); W1(A, cz, C1, cz, 0, H, S); W1(C0, CB, 8.2, CB, 0, H, N); W1(10.4, CB, C1, CB, 0, H, N); W1(8.2, CB, 10.4, CB, 2.25, H, N); const AB = CB + 1.9; W1(8.2, AB, 10.4, AB, 0, H, N); W1(8.2, CB, 8.2, AB, 0, H, E); W1(10.4, CB, 10.4, AB, 0, H, Wt); W1(C0, cz, C0, CB, 0, H, E); W1(C1, cz, C1, 5.46, 0, H, Wt); W1(C1, 6.56, C1, CB, 0, H, Wt); W1(C1, 5.46, C1, 6.56, 2.12, H, Wt);
    const fg = (w: number, d: number) => { const g = new THREE.PlaneGeometry(w, d), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 2.4, u.getY(i) * d / 2.4); return g; };
    const mFl = mat({ map: floorTex, roughness: 0.42, envMapIntensity: 0.35 }); add(fg(A, B), mFl, A / 2, 0, B / 2, 0, -Math.PI / 2); add(fg(C1 - C0, CB - B), mFl, (C0 + C1) / 2, 0, (B + CB) / 2, 0, -Math.PI / 2);
    add(fg(2.2, 1.9), mFl, 9.3, 0, CB + 0.95, 0, -Math.PI / 2); add(new THREE.BoxGeometry(2.4, 0.12, 2), mCeil, 9.3, H + 0.06, CB + 0.95); add(new THREE.BoxGeometry(A + 0.4, 0.12, B + 0.2), mCeil, A / 2, H + 0.06, B / 2); add(new THREE.BoxGeometry(C1 - C0, 0.12, 2.5), mCeil, (C0 + C1) / 2, H + 0.06, cz + 1.05);
    // bryła na zewnątrz, żeby słońce wpadało tylko oknem
    for (const [x, y, z, w, h, d] of [[-0.15, 1.4, B / 2, 0.2, 2.9, B + 0.4], [A + 0.15, 1.4, B / 2, 0.2, 2.9, B + 0.4], [1.27, 1.4, -0.15, 2.55, 2.9, 0.2], [5.08, 1.4, -0.15, 2.25, 2.9, 0.2], [3.25, 0.75, -0.15, 1.4, 1.5, 0.2], [3.25, 2.53, -0.15, 1.4, 0.55, 0.2]]) add(new THREE.BoxGeometry(w, h, d), mCeil, x, y, z);
    // drobiazgi zbierane w jedną siatkę
    const L: any[] = [], b = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, ry = 0, rx = 0) => L.push({ g: new THREE.BoxGeometry(w, h, d), c, m: M4(x, y, z, rx, ry) }), cy = (r: number, h: number, x: number, y: number, z: number, c: string, rx = 0, rz = 0, r2 = r) => L.push({ g: new THREE.CylinderGeometry(r, r2, h, 14), c, m: M4(x, y, z, rx, 0, rz) });
    const T: any[] = [], tb = (r: number, h: number, x: number, y: number, z: number, rx = 0, rz = 0, r2 = r) => T.push({ g: new THREE.CylinderGeometry(r, r2, h, 14), c: '#ffffff', m: M4(x, y, z, rx, 0, rz) });
    // okno: rama, parapet, krata
    for (const x of [2.58, 3.25, 3.92]) b(0.06, 0.75, 0.05, x, 1.875, -0.12, '#e9e7df'); for (const y of [1.53, 2.22]) b(1.4, 0.06, 0.05, 3.25, y, -0.12, '#e9e7df'); b(1.5, 0.035, 0.24, 3.25, 1.485, 0.04, '#c8c4b8');
    for (let i = 0; i < 9; i++) tb(0.009, 0.78, 2.62 + i * 0.157, 1.875, -0.03); for (const y of [1.7, 2.05]) tb(0.009, 1.4, 3.25, y, -0.03, 0, Math.PI / 2);
    // kaloryfer
    for (let i = 0; i < 12; i++) { b(0.05, 0.52, 0.09, 2.78 + i * 0.085, 0.42, 0.11, '#d8d4c6'); } tb(0.012, 1.3, 2.7, 0.75, 0.07); tb(0.012, 1.1, 3.25, 0.12, 0.07, 0, Math.PI / 2);
    // prycze: stalowa rama, materac, koc w kratę szpitalną, poduszka
    const blanket = ['#7a8a5c', '#6a7890', '#8a6a5a', '#7a7a80'];
    DetoxCenter.BEDS.forEach(([x, z], i) => {
      for (const sx of [-0.4, 0.4]) { for (const sz of [-0.92, 0.92]) tb(0.018, sz < 0 ? 0.8 : 0.62, x + sx, sz < 0 ? 0.4 : 0.31, z + sz); tb(0.016, 1.84, x + sx, 0.3, z, Math.PI / 2); }
      for (const [y, sz] of [[0.79, -0.92], [0.58, -0.92], [0.6, 0.92], [0.42, 0.92]]) tb(0.014, 0.8, x, y, z + sz, 0, Math.PI / 2);
      b(0.8, 0.03, 1.82, x, 0.31, z, '#6a6e70'); L.push({ g: new THREE.BoxGeometry(0.78, 0.13, 1.82, 1, 1, 1), c: '#b9b39c', m: M4(x, 0.385, z) }); b(0.8, 0.02, 1.84, x, 0.33, z, '#8d8670');
      L.push({ g: new THREE.SphereGeometry(0.5, 18, 12), c: '#dedacb', m: M4(x, 0.485, z - 0.7, 0, 0, 0, 0.6, 0.13, 0.36) });
      if (i !== 0) { b(0.82, 0.03, 0.5, x, 0.465, z + 0.62, blanket[i]); b(0.82, 0.012, 0.05, x, 0.482, z + 0.44, '#d8d2bc'); b(0.82, 0.012, 0.05, x, 0.482, z + 0.76, '#d8d2bc'); } else { b(0.6, 0.075, 0.36, x, 0.49, z + 0.68, blanket[0]); b(0.602, 0.02, 0.362, x, 0.49, z + 0.68, '#d8d2bc'); }
    });
    // kącik sanitarny za murkiem: stalowa toaleta i umywalka
    add(wall(1.2, 1.25), mWall, 5.6, 0.625, 3.3, N); add(wall(1.2, 1.25), mWall, 5.6, 0.625, 3.42, S); b(1.24, 0.05, 0.17, 5.6, 1.27, 3.36, '#c4bfae'); b(0.03, 1.25, 0.12, 4.99, 0.625, 3.36, '#8fa08a');
    T.push({ g: new THREE.CylinderGeometry(0.2, 0.13, 0.4, 24), c: '#ffffff', m: M4(5.68, 0.2, 4.2, 0, 0, 0, 1, 1, 1.15) }, { g: new THREE.TorusGeometry(0.17, 0.03, 10, 28), c: '#ffffff', m: M4(5.68, 0.41, 4.2, Math.PI / 2, 0, 0, 1, 1.15, 1) }, { g: new THREE.BoxGeometry(0.36, 0.5, 0.16), c: '#ffffff', m: M4(6.1, 0.62, 4.2, 0, Math.PI / 2) }); cy(0.15, 0.02, 5.68, 0.33, 4.2, '#22282a'); cy(0.05, 0.1, 5.2, 0.75, 4.62, '#f0eee6', 0, Math.PI / 2);
    T.push({ g: new THREE.SphereGeometry(0.2, 24, 12, 0, 6.3, 1.57, 1.57), c: '#ffffff', m: M4(5.98, 0.86, 2.85, 0, 0, 0, 1, 0.7, 1.1) }, { g: new THREE.TorusGeometry(0.2, 0.014, 8, 28), c: '#ffffff', m: M4(5.98, 0.86, 2.85, Math.PI / 2, 0, 0, 1, 1.1, 1) }); tb(0.012, 0.2, 6.12, 0.96, 2.85); tb(0.012, 0.14, 6.06, 1.05, 2.85, 0, Math.PI / 2); T.push({ g: new THREE.PlaneGeometry(0.4, 0.5), c: '#ffffff', m: M4(6.19, 1.5, 2.85, 0, -Math.PI / 2) });
    // drzwi: stalowa blacha, wizjer z szybką, zamek, ościeżnica
    const dr = this.door = new THREE.Group(); dr.position.set(4.8, 0, B + 0.08); root.add(dr); const dL: any[] = [], db = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => dL.push({ g: new THREE.BoxGeometry(w, h, d), c, m: M4(x, y, z) });
    db(0.88, 1.35, 0.055, -0.45, 0.68, 0, '#6d8078'); db(0.88, 0.33, 0.055, -0.45, 1.87, 0, '#6d8078'); db(0.27, 0.36, 0.055, -0.145, 1.53, 0, '#6d8078'); db(0.27, 0.36, 0.055, -0.755, 1.53, 0, '#6d8078');
    for (const z of [-0.032, 0.032]) { for (const y of [0.32, 0.95]) db(0.72, 0.03, 0.012, -0.45, y, z, '#5b6c65'); db(0.4, 0.03, 0.02, -0.45, 1.35, z, '#4c5a55'); db(0.4, 0.03, 0.02, -0.45, 1.71, z, '#4c5a55'); db(0.1, 0.24, 0.02, -0.8, 1.02, z, '#a8adb0'); db(0.14, 0.022, 0.03, -0.75, 1.08, z * 1.7, '#d4d8da'); db(0.028, 0.045, 0.012, -0.8, 0.96, z * 1.5, '#1a1c1e'); db(0.24, 0.05, 0.04, -0.76, 1.24, z * 1.3, '#8d9396'); }
    const dm = new THREE.Mesh(mergeGeo(dL), mat({ vertexColors: true, roughness: 0.45, metalness: 0.25, envMapIntensity: 0.4 })); dm.castShadow = dm.receiveShadow = true; dr.add(dm);
    const glass = new THREE.MeshStandardMaterial({ color: 0xbfd0cc, roughness: 0.12, transparent: true, opacity: 0.16, envMapIntensity: 0.5, side: 2 }), wire = tex(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.strokeStyle = 'rgba(70,78,76,.75)'; x.lineWidth = 2.2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 256); x.moveTo(0, i * 32); x.lineTo(256, i * 32); x.stroke(); } }, 8, 4), mWire = mat({ map: wire, transparent: true, side: 2 });
    const v = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), glass); v.position.set(-0.45, 1.53, 0); dr.add(v);
    add(new THREE.PlaneGeometry(2, 0.95), glass, 2, 1.475, B + 0.08, 0, 0, false); add(new THREE.PlaneGeometry(2, 0.95), mWire, 2, 1.475, B + 0.085, 0, 0, false);
    for (const x of [1.0, 2.0, 3.0]) b(0.05, 0.95, 0.18, x, 1.475, B + 0.08, '#7d8c84'); for (const y of [1.0, 1.95]) b(2.05, 0.05, 0.2, 2, y, B + 0.08, '#7d8c84'); for (const x of [3.87, 4.83]) b(0.06, 2.1, 0.22, x, 1.05, B + 0.08, '#5b6c65'); b(1.02, 0.06, 0.22, 4.35, 2.09, B + 0.08, '#5b6c65');
    // kamera w rogu
    b(0.05, 0.05, 0.14, 0.1, 2.62, 0.1, '#d8d8d2', 0.78); L.push({ g: new THREE.BoxGeometry(0.09, 0.085, 0.2), c: '#e4e4de', m: M4(0.2, 2.56, 0.2, 0.5, 0.78) }, { g: new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), c: '#101214', m: M4(0.28, 2.51, 0.28, 2.07, 0.78, 0) }); this.led = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff2010, emissiveIntensity: 6 })); this.led.position.set(0.24, 2.6, 0.27); root.add(this.led);
    // jarzeniówki
    this.tube = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf0fff6, emissiveIntensity: 3.2 }); const t2 = this.tube.clone(); for (const [x, z, m] of [[3.1, 2.3, this.tube], [-1.5, cz + 1, t2], [4.3, cz + 1, t2], [9.6, cz + 1, t2]] as any[]) { b(1.3, 0.05, 0.2, x, 2.77, z, '#eeeee8'); for (const q of [-0.05, 0.05]) { const u = add(new THREE.CylinderGeometry(0.014, 0.014, 1.2, 10), m, x, 2.735, z + q, 0, 0, false); u.rotation.set(0, 0, Math.PI / 2); } }
    // korytarz: ławka, drzwi sąsiednie, dyżurka, gabloty, zegar
    for (const [x, z, s] of [[-2.2, cz + 0.02, 1], [7.6, cz + 0.02, 1], [-1.4, CB - 0.02, -1], [3.6, CB - 0.02, -1]]) { b(0.92, 2.06, 0.04, x, 1.03, z, s > 0 ? '#6d8078' : '#b9a47e'); b(1.02, 0.06, 0.06, x, 2.09, z, '#5b6c65'); b(0.12, 0.03, 0.05, x + 0.34, 1.05, z + s * 0.03, '#c9ced0'); if (s > 0) b(0.4, 0.3, 0.05, x, 1.55, z, '#26302e'); }
    b(1.7, 0.05, 0.4, 0.9, 0.46, CB - 0.28, '#9a7a4e'); b(1.7, 0.28, 0.04, 0.9, 0.78, CB - 0.09, '#9a7a4e'); for (const x of [0.2, 1.6]) { tb(0.018, 0.45, x, 0.225, CB - 0.42); tb(0.018, 0.9, x, 0.45, CB - 0.1); }
    // rejestracja we wnęce: lada równo ze ścianą, korytarz zostaje wolny na całej szerokości
    b(2.16, 1.0, 0.42, 9.3, 0.5, CB + 0.05, '#a98d62'); b(2.18, 0.045, 0.56, 9.3, 1.02, CB + 0.03, '#ddd6c2'); b(2.16, 0.09, 0.44, 9.3, 0.045, CB + 0.05, '#5d5140'); for (let i = 0; i < 4; i++) b(0.46, 0.72, 0.02, 8.52 + i * 0.52, 0.54, CB - 0.165, '#b99c70');
    for (const x of [8.24, 10.36]) b(0.07, 2.25, 0.2, x, 1.125, CB, '#5b6c65'); b(2.2, 0.07, 0.2, 9.3, 2.24, CB, '#5b6c65');
    b(0.5, 0.32, 0.035, 10.02, 1.33, CB + 0.14, '#23262a', 0.35); b(0.06, 0.14, 0.05, 10.02, 1.11, CB + 0.16, '#2c2f33'); b(0.24, 0.02, 0.16, 10.0, 1.055, CB + 0.18, '#2c2f33', 0.35);
    b(0.23, 0.008, 0.32, 9.25, 1.047, CB - 0.05, '#f6f3e8', 0.08); cy(0.006, 0.14, 9.42, 1.055, CB - 0.06, '#1f3f8f', Math.PI / 2, 0.5); b(0.07, 0.05, 0.05, 9.66, 1.068, CB + 0.02, '#7a2a24'); cy(0.018, 0.07, 9.66, 1.12, CB + 0.02, '#2a2a2c'); cy(0.045, 0.03, 9.86, 1.06, CB - 0.1, '#c9a23a'); cy(0.01, 0.02, 9.86, 1.085, CB - 0.1, '#e8d9a0');
    // koszyk z rzeczami: pasek, sznurowadła, klucze
    b(0.42, 0.012, 0.3, 8.72, 1.05, CB, '#3f6f8f'); for (const q of [-1, 1]) { b(0.42, 0.12, 0.012, 8.72, 1.105, CB + q * 0.15, '#4d82a6'); b(0.012, 0.12, 0.3, 8.72 + q * 0.21, 1.105, CB, '#4d82a6'); } L.push({ g: new THREE.TorusGeometry(0.075, 0.016, 8, 22), c: '#4a2f1c', m: M4(8.64, 1.075, CB + 0.02, Math.PI / 2) }, { g: new THREE.TorusGeometry(0.05, 0.005, 6, 18), c: '#e8e4d8', m: M4(8.82, 1.07, CB - 0.05, Math.PI / 2) }, { g: new THREE.TorusGeometry(0.035, 0.005, 6, 16), c: '#e8e4d8', m: M4(8.84, 1.075, CB + 0.05, 1.3) });
    // zaplecze: regał z segregatorami i szafki depozytowe
    b(1.0, 0.03, 0.3, 8.78, 1.25, AB - 0.17, '#c9b58c'); b(1.0, 0.03, 0.3, 8.78, 1.68, AB - 0.17, '#c9b58c'); for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) b(0.07, 0.31, 0.24, 8.35 + i * 0.085, 1.425 + k * 0.43, AB - 0.17, ['#3a5a7a', '#7a3a32', '#3f6a4a', '#8a7a4a', '#4a4a52'][(i * 3 + k * 2) % 5]);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { b(0.235, 0.27, 0.3, 9.48 + i * 0.245, 0.55 + k * 0.28, AB - 0.16, '#8d9a96'); b(0.215, 0.25, 0.012, 9.48 + i * 0.245, 0.55 + k * 0.28, AB - 0.316, '#a9b6b1'); b(0.02, 0.035, 0.012, 9.55 + i * 0.245, 0.54 + k * 0.28, AB - 0.326, '#3a4042'); } cy(0.13, 0.03, 9.3, 2.35, AB - 0.02, '#f2f0e6', Math.PI / 2); b(0.012, 0.08, 0.01, 9.3, 2.38, AB - 0.04, '#1a1c1e'); b(0.055, 0.012, 0.01, 9.325, 2.35, AB - 0.04, '#1a1c1e');
    // żółta linia prowadząca do wyjścia
    b(7.6, 0.004, 0.07, 8.1, 0.003, 5.32, '#e0b423'); b(0.18, 0.5, 0.18, -3.6, 1.0, CB - 0.12, '#b8281e');
    const sg = (t: string | string[], w: number, h: number, bg: string, fgc: string, x: number, y: number, z: number, ry: number, o = {}) => { const m = sign(t, w, h, bg, fgc, o); m.material.envMapIntensity = 0.25; m.position.set(x, y, z); m.rotation.y = ry; root.add(m); };
    sg(['REGULAMIN SALI', '1. Leżymy.', '2. Nie śpiewamy.', '3. Bis też nie.', '4. Kaloryfer nie jest telefonem.'], 0.62, 0.8, '#f4f1e2', '#23303a', A - 0.02, 1.72, 1.9, Wt); sg('SALA 2', 0.34, 0.13, '#2f4a5a', '#fff', 3.72, 1.8, cz + 0.02, S); sg(['IZBA WYTRZEŹWIEŃ', 'Piła'], 1.5, 0.42, '#2f4a5a', '#fff', 5.6, 2.35, CB - 0.02, N, { big: 1 }); sg(['PROSZĘ NIE PUKAĆ', 'I TAK SŁYSZYMY'], 0.6, 0.22, '#fff6c8', '#3a2a1a', 6.6, 1.6, cz + 0.02, S); sg('WYJŚCIE', 0.6, 0.2, '#1f7a4a', '#fff', C1 - 0.03, 2.35, cz + 1.05, Wt, { glow: 1 });
    sg(['TU BYŁ RYSIEK', 'i tu też'], 0.42, 0.2, '#94a58f', '#4a5548', 0.012, 1.12, 2.55, E);
    sg('REJESTRACJA I DEPOZYT', 1.7, 0.26, '#2f4a5a', '#fff', 9.3, 2.5, CB - 0.02, N); sg(['WYPISY', 'od świtu do skutku'], 0.4, 0.22, '#fff6c8', '#3a2a1a', 10.6, 1.62, CB - 0.02, N);
    for (const z of [5.44, 6.58]) b(0.2, 2.12, 0.06, C1, 1.06, z, '#5b6c65'); b(0.2, 0.06, 1.2, C1, 2.13, 6.01, '#5b6c65'); b(0.5, 0.012, 1.0, C1 - 0.42, 0.006, 6.01, '#3d3a34');
    this.buildOutside(add, mat, tex, sg);
    const detail = new THREE.Mesh(mergeGeo(L), mVC); detail.castShadow = detail.receiveShadow = true; root.add(detail); const steel = new THREE.Mesh(mergeGeo(T), mSteel); steel.castShadow = steel.receiveShadow = true; root.add(steel);
    // widok za oknem: podwórko, mur, garaże, blok
    const yard = mat({ color: 0x77756c, envMapIntensity: 0.8 }); add(new THREE.PlaneGeometry(90, 60), yard, 3, -0.02, -31, 0, -Math.PI / 2, false);
    const block = tex(1024, 512, (x) => { x.fillStyle = '#c9bfa6'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#d89a5a'; x.fillRect(0, 0, 90, 512); x.fillRect(480, 0, 60, 512); for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { x.fillStyle = (i * 7 + j * 5) % 6 === 0 ? '#ffd890' : '#4a5560'; x.fillRect(24 + i * 84, 30 + j * 98, 44, 52); x.strokeStyle = '#efece2'; x.lineWidth = 5; x.strokeRect(24 + i * 84, 30 + j * 98, 44, 52); } }); add(new THREE.BoxGeometry(40, 15, 10), [yard, yard, yard, yard, mat({ map: block, envMapIntensity: 0.9 }), yard], 0, 7.4, -38, 0, 0, false);
    add(new THREE.BoxGeometry(50, 2.3, 0.2), mat({ color: 0xa8a296, envMapIntensity: 0.9 }), 3, 1.1, -13, 0, 0, false); for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(3, 2.5, 4), mat({ color: [0x6a7a6a, 0x8a5a4a, 0x5a6a7a][i], envMapIntensity: 0.9 }), -2 + i * 3.2, 1.25, -10, 0, 0, false);
    // kolizje
    const X = (x: number) => this.X(x), Z = (z: number) => this.Z(z), seg = (a: number, c: number, d: number, f: number) => addSeg(X(a), Z(c), X(d), Z(f)), rect = (x: number, z: number, w: number, d: number) => { const a = w / 2, c = d / 2; seg(x - a, z - c, x + a, z - c); seg(x + a, z - c, x + a, z + c); seg(x + a, z + c, x - a, z + c); seg(x - a, z + c, x - a, z - c); };
    seg(0, 0, A, 0); seg(A, 0, A, B); seg(0, 0, 0, B); seg(0, B, 3.9, B); seg(4.8, B, A, B); this.doorSeg = [seg(3.9, B, 4.8, B)]; seg(5, 3.36, A, 3.36); DetoxCenter.BEDS.forEach(([x, z]) => rect(x, z, 0.78, 1.8)); rect(5.75, 4.2, 0.4, 0.45); rect(3.25, 0.12, 1.1, 0.16);
    // ludzie
    const { G } = this.e; const mk = (o: any) => { const n: Npc = G.mk(o.look, { ...o, v: 1.1, vill: 0, det: 1 }); return n; };
    this.people = RESIDENTS.map(mk); this.staff = STAFF.map(mk); this.staff.forEach(n => n.cop = 1);
  }

  /** Drzwi wyjściowe i to, co za nimi: podjazd, płot, ulica i bus do domu. */
  private buildOutside(add: any, mat: any, tex: any, sg: any): void {
    const g = this.exit = new THREE.Group(); g.position.set(12, 0, 6.56); this.root.add(g); const L: any[] = [], b = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => L.push({ g: new THREE.BoxGeometry(w, h, d), c, m: M4(x, y, z) });
    b(0.05, 0.95, 1.08, 0, 0.5, -0.55, '#3f5f56'); for (const z of [-0.07, -1.03]) b(0.05, 1.12, 0.12, 0, 1.53, z, '#3f5f56'); b(0.05, 0.12, 1.08, 0, 2.03, -0.55, '#3f5f56'); for (const x of [-0.05, 0.05]) { b(0.03, 0.05, 0.86, x, 1.02, -0.55, '#c9ced0'); b(0.02, 0.16, 1.0, x * 0.6, 0.12, -0.55, '#a8adb0'); }
    const m = new THREE.Mesh(mergeGeo(L), mat({ vertexColors: true, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.4 })); m.castShadow = m.receiveShadow = true; g.add(m); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.0), new THREE.MeshStandardMaterial({ color: 0xcfe0dc, roughness: 0.15, transparent: true, opacity: 0.22, side: 2 })); gl.position.set(0, 1.48, -0.55); gl.rotation.y = Math.PI / 2; g.add(gl);
    const pave = tex(512, 512, (x: CanvasRenderingContext2D) => { x.fillStyle = '#8f8b82'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const q = 128 + ((i * 37 + j * 71) % 9) * 4; x.fillStyle = `rgb(${q},${q - 3},${q - 10})`; x.fillRect((j * 128 + (i % 2) * 64) % 512 + 2, i * 64 + 2, 124, 60); } }, 9, 9), pl = (w: number, d: number, x: number, y: number, z: number, o: object) => add(new THREE.PlaneGeometry(w, d), mat({ envMapIntensity: 0.8, roughness: 0.95, ...o }), x, y, z, 0, -Math.PI / 2, false), bx = (w: number, h: number, d: number, x: number, y: number, z: number, c: number, o = {}) => add(new THREE.BoxGeometry(w, h, d), mat({ color: c, envMapIntensity: 0.8, ...o }), x, y, z);
    pl(9, 30, 16.6, -0.015, 6, { map: pave }); pl(8, 60, 25.1, -0.05, 6, { color: 0x55565a }); pl(40, 60, 49, -0.03, 6, { color: 0x6f7d4a }); bx(0.16, 0.12, 60, 21.1, -0.03, 6, 0xb5b1a6);
    // daszek nad drzwiami, elewacja, ławka, płot z otwartą bramą
    bx(1.5, 0.08, 1.9, 12.9, 2.42, 6.01, 0x5b6c65); bx(0.2, 3.4, 8, 12.16, 1.7, 1.4, 0xc9bfa6); bx(0.2, 3.4, 8, 12.16, 1.7, 10.62, 0xc9bfa6); bx(0.2, 1.1, 1.24, 12.16, 2.75, 6.01, 0xc9bfa6);
    for (let k = -4; k < 7; k++) { if (k === 1 || k === 2) continue; bx(0.08, 1.35, 0.08, 20.3, 0.67, k * 2 + 1.6, 0x5a6a62); bx(0.03, 0.05, 2, 20.3, 1.2, k * 2 + 2.6, 0x5a6a62); bx(0.03, 0.05, 2, 20.3, 0.3, k * 2 + 2.6, 0x5a6a62); for (let i = 1; i < 10; i++) bx(0.02, 1.0, 0.02, 20.3, 0.72, k * 2 + 1.6 + i * 0.2, 0x5a6a62); }
    bx(0.45, 0.06, 1.7, 13.2, 0.45, 9.2, 0x9a7a4e); for (const z of [8.5, 9.9]) bx(0.4, 0.45, 0.06, 13.2, 0.22, z, 0x4a4f4c);
    sg(['IZBA WYTRZEŹWIEŃ W PILE', 'zapraszamy, ale nie nalegamy'], 1.7, 0.42, '#2f4a5a', '#fff', 20.2, 1.75, 1.7, -Math.PI / 2);
    const block = tex(1024, 512, (x: CanvasRenderingContext2D) => { x.fillStyle = '#cfc4a8'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#7fa0a8'; x.fillRect(0, 0, 1024, 40); for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { x.fillStyle = (i * 5 + j * 3) % 7 === 0 ? '#ffd890' : '#46525e'; x.fillRect(24 + i * 84, 56 + j * 92, 44, 50); x.strokeStyle = '#efece2'; x.lineWidth = 5; x.strokeRect(24 + i * 84, 56 + j * 92, 44, 50); } }); const w = mat({ color: 0xbdb29a, envMapIntensity: 0.9 }); add(new THREE.BoxGeometry(10, 15, 44), [w, mat({ map: block, envMapIntensity: 0.9 }), w, w, w, w], 47, 7.4, 2, 0, 0, false);
    for (const [z, h] of [[-6, 5], [-1, 6], [14, 5.5], [19, 6.5]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, h * 0.5, 8), mat({ color: 0x5e4d40 })); t.position.set(33, h * 0.25, z); this.root.add(t); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.3, 2), mat({ color: 0x4f6b34, roughness: 1, envMapIntensity: 0.7 })); c.position.set(33, h * 0.68, z); c.scale.y = 1.2; c.castShadow = true; this.root.add(c); }
    const bus = car(0xe8e4d6, 'busos'); bus.position.set(23, -0.05, 6.4); bus.rotation.y = Math.PI / 2; this.root.add(bus); sg('STARA ŁUBIANKA', 1.3, 0.24, '#14181c', '#ffb82e', 21.95, 1.78, 6.6, -Math.PI / 2, { glow: 1 });
    bx(0.06, 2.6, 0.06, 20.75, 1.3, 9.2, 0x9aa0a0); sg(['PKS', 'kiedyś przyjedzie'], 0.62, 0.42, '#1f5fa8', '#fff', 20.7, 2.4, 9.2, -Math.PI / 2);
  }

  // ---------- przyjęcie i powrót po odświeżeniu ----------
  /** Zakłada kartę pobytu. Od tej chwili stan jest w zapisie gry. */
  book(reason: Reason): void {
    const s = this.e.G.S, r = this.sys.rec;
    s.det = DetentionTimer.create(reason, s.pro || 0, Math.max(1, r.arrests));
    s.det.who = RESIDENTS.map(p => p.id).filter(i => i !== 'heniek').sort(() => Math.random() - 0.5).slice(0, 2).concat(Math.random() < 0.7 ? ['heniek'] : []);
  }
  transport(): void {
    const { G } = this.e, k = ['ziolo', 'kometa', 'krasnale', 'torba'].filter(i => G.has(i)), s = G.S;
    this.e.G.fade(this.d.nr > 1 ? 'Piła. Znajoma brama, znajomy korytarz, znajome „o, to znowu pan”.' : 'Droga do Piły. Las, światła, radio gra coś wesołego. Tylko ty nie śpiewasz.', () => {
      k.forEach(x => G.take(x, s.inv[x])); if (k.includes('torba') && s.q.przemyt) { delete s.q.przemyt; G.rel('slawek', -15); }
      if (k.length) setTimeout(() => G.toast('Kontrabanda została w depozycie. Na zawsze', 'box'), 2600);
      s.trp = null; this.enter(true);
    });
  }
  resume(): void { this.enter(false); }
  private enter(fresh: boolean): void {
    if (!this.built) this.build();
    const { G, P } = this.e, s = G.S;
    this.sys.state = 'off'; this.sys.car.visible = false; this.inside = true; fun.bub.forEach((b: any) => { b.t = 0; }); this.timer = new DetentionTimer(this.d); this.rest = 'none'; if (this.out) this.out.off(); this.out = null; this.open = 0; this.exitOpen = 0; this.t = 0; this.doorSeg.forEach(q => q.off = false);
    P.cell = 1; P.x = this.X(3.4); P.z = this.Z(3.5); P.yaw = 0.35; P.pit = -0.05; P.y = 0; P.third = false; this.e.me().visible = false; document.body.classList.remove('cin', 'arr'); document.body.classList.add('det'); this.root.visible = true;
    s.pol.cd = s.t; this.chatT = polRnd2(POLICE_CFG.detention.chatEvery); this.ambT = 5; this.patrolT = 12; this.saveT = 3;
    let b = 1; this.people.forEach(n => {
      const on = this.d.who.includes(n.id); this.show(n, on); if (!on) return;
      const B = DetoxCenter.BEDS[b++]; n.bed = B; n.home = 1; n.path = null; this.settle(n);
    });
    this.staff.forEach((n, i) => { this.show(n, true); n.g.position.set(this.X(i ? 9.25 : 4.4), 0, this.Z(i ? 7.72 : 5.7)); n.g.pose = i ? 'phone' : 'idle'; n.g.rotation.y = Math.PI; n.go = null; });
    this.e.env(); this.e.save(1); UI.detBegin();
    if (fresh) setTimeout(() => {
      if (!this.inside || !this.d) return;
      const n = this.staff[0], tx = PoliceDialogue.pick(this.d.nr > 1 ? 'staffAgain' : 'staffIn'); this.e.setTalk(n); G.voice(n, tx);
      G.dlg(n, tx, [{ t: 'Ile to potrwa?', f: () => { G.close(); this.sayTime(n); } }, { t: 'Dobranoc państwu.', ic: 'bed', f: G.close }]);
    }, 1900); else G.toast('Wróciłeś tam, gdzie skończyłeś. Zostało ' + this.timer.text, 'clock');
  }
  private sayTime(n: Npc): void { const { G } = this.e, t = PoliceDialogue.pick('staffTime', (this.timer as DetentionTimer).text); this.e.setTalk(n); G.voice(n, t); G.dlg(n, t, [{ t: 'Rozumiem.', f: G.close }, { t: 'Dostanę coś do picia?', ic: 'prag', f: () => { G.S.st.prag += 25; const w = PoliceDialogue.pick('staffWater'); G.voice(n, w); G.dlg(n, w, [{ t: 'Dziękuję.', f: G.close }]); } }]); }
  private show(n: Npc, on: boolean): void { n.on = on; n.g.visible = on; const ex: Npc[] = this.e.G.ex, i = ex.indexOf(n); if (on && i < 0) ex.push(n); if (!on && i >= 0) ex.splice(i, 1); }
  private settle(n: Npc): void {
    const [x, z] = n.bed; n.home = 1; n.path = null; n.vx = n.vz = 0; n.pose = n.g.pose = n.sp || (n.pose === 'lie' ? 'lie' : 'sit'); n.sp = n.pose;
    if (n.pose === 'lie') { n.g.position.set(this.X(x), 0.36, this.Z(z - 0.05)); n.g.rotation.y = 0; } else { const s = x > 3 ? -1 : 1; n.g.position.set(this.X(x + s * 0.2), 0, this.Z(z + 0.25)); n.g.rotation.y = s * Math.PI / 2; }
  }
  /** Sprząta po izbie, gdy gra zaczyna się poza nią. */
  leave(): void { if (this.out) this.out.off(); this.out = null; this.inside = false; this.timer = null; this.e.P.cell = 0; document.body.classList.remove('det'); if (this.built) { this.people.concat(this.staff).forEach(n => this.show(n, false)); this.root.visible = false; } UI.detEnd(); }

  // ---------- pobyt ----------
  update(dt: number): void {
    const { G } = this.e, s = G.S, tm = this.timer as DetentionTimer, m = this.e.modal();
    this.t += dt; this.led.material.emissiveIntensity = this.t % 1.6 < 0.8 ? 6 : 0.3;
    this.lamp = Math.random() < dt * 0.12 ? 0.25 : Math.min(1, this.lamp + dt * 6); this.tube.emissiveIntensity = 3.2 * this.lamp;
    this.door.rotation.y = -this.open * 1.75; this.exit.rotation.y = -this.exitOpen * 1.7;
    this.staffTick(dt, m); this.peopleTick(dt, m);
    if (this.out) { this.releaseTick(dt); return; }
    if (m) return;
    if (this.rest !== 'none' && this.e.input() > 0.35) this.stand();
    tm.rate = POLICE_CFG.detention.rate[this.rest === 'sleep' ? 'sleep' : this.rest === 'sit' ? 'sit' : 'stand'];
    const h = tm.update(dt);
    if (h > 0) {
      this.e.tick(h, 1, { in: 1, sleep: this.rest === 'sleep' ? 1 : 0 }); s.t += h * 60; if (s.fuc) s.fuc.end += h * 60; this.e.newday();
      s.pro = Math.min(s.pro || 0, tm.promile); if (this.rest === 'sleep') s.st.ener = Math.min(100, s.st.ener + h * 11); s.kac = Math.max(s.kac || 0, 2);
      for (const [k, v] of [['glod', 22], ['prag', 25], ['zdr', 25], ['cie', 60], ['nas', 12], ['ener', 15]] as [string, number][]) s.st[k] = Math.max(v, s.st[k]); this.e.clamp();
    }
    if (this.rest === 'sleep' && (this.dreamT -= dt) < 0) { this.dreamT = polRnd(6, 9); G.toast(PoliceDialogue.pick('dream'), 'moon'); }
    if ((this.saveT -= dt) < 0) { this.saveT = 3; this.e.save(1); }
    UI.det(tm.text, tm.progress, tm.rate, this.rest);
    if (tm.finished) this.release();
  }
  private staffTick(dt: number, m: number): void {
    const [z, i] = this.staff; if (this.out) { this.escort(dt, z, i); return; }
    // Zdzisław chodzi korytarzem i zagląda przez szybę
    let v = 0; this.patrolT -= dt; if (!z.go && this.patrolT < 0) { z.go = [polRnd(-3, 8.4), polRnd(5.5, 6.3)]; if (Math.random() < 0.45) z.go = [2.1, 5.35]; }
    if (z.go && !(m && this.talkN === z)) { const p = z.g.position, dx = this.X(z.go[0]) - p.x, dz = this.Z(z.go[1]) - p.z, d = Math.hypot(dx, dz); if (d < 0.15) { const win = z.go[0] === 2.1; z.go = null; this.patrolT = polRnd(5, 13); if (win && !m) { z.watch = 4; fun.say(z, PoliceDialogue.pick('staffLook')); } } else { v = 0.95; p.x += dx / d * v * dt; p.z += dz / d * v * dt; this.e.turn(z.g, Math.atan2(dx, dz), dt * 5); } }
    if (!v) { z.g.pose = 'pockets'; this.e.turn(z.g, z.watch > 0 || m && this.talkN === z ? Math.atan2(this.e.P.x - z.g.position.x, this.e.P.z - z.g.position.z) : Math.PI, dt * 4); z.watch = (z.watch || 0) - dt; }
    animate(z.g, dt, v, this.e.T()); animate(i.g, dt, 0, this.e.T());
  }
  private peopleTick(dt: number, m: number): void {
    const { G, P } = this.e, T = this.e.T(), on = this.people.filter(n => n.on);
    on.forEach(n => {
      const p = n.g.position, d = Math.hypot(p.x - P.x, p.z - P.z); let v = 0;
      if (n === this.visitor) { // ktoś wstaje i podchodzi pogadać
        if (!m) { n.path = d > 1.15 ? [[P.x, P.z]] : null; v = this.e.step(n, dt, d > 1.15 ? 1.05 : 0, 1); if (d < 1.45) { n.path = null; this.visitor = null; n.back = 1; this.approach(n); } else if ((n.vt = (n.vt || 0) + dt) > 9) { this.visitor = null; n.back = 1; } }
        n.g.pose = 'idle'; n.pose = 'idle';
      } else if (n.back && !m) { const tx = this.X(n.bed[0] + (n.bed[0] > 3 ? -0.62 : 0.62)), tz = this.Z(n.bed[1] + 0.25), q = Math.hypot(tx - p.x, tz - p.z); n.path = [[tx, tz]]; v = this.e.step(n, dt, 1, 1); n.bt = (n.bt || 0) + dt; if (q < 0.35 || n.bt > 8) { n.back = 0; n.bt = 0; this.settle(n); } }
      if (!n.home && d < 3 && !v) this.e.turn(n.g, Math.atan2(P.x - p.x, P.z - p.z), dt * 5);
      if (n.home && n.pose === 'sit') { let a = Math.atan2(P.x - p.x, P.z - p.z) - n.g.rotation.y; a = ((a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; n.g.look = Math.abs(a) < 1.3 && d < 4 ? a : null; }
      n.g.sleep = n.pose === 'lie' ? 1 : 0; animate(n.g, dt, v, T); if (n.pose === 'lie') n.g.position.y = 0.36 + Math.sin(T * 1.3) * 0.004;
    });
    if (m || this.out) return;
    if ((this.ambT -= dt) < 0) { this.ambT = polRnd(7, 14); const n = on[Math.random() * on.length | 0]; if (n && n !== this.visitor) fun.say(n, n.amb[Math.random() * n.amb.length | 0]); }
    if (this.rest !== 'sleep' && (this.chatT -= dt) < 0) { this.chatT = polRnd2(POLICE_CFG.detention.chatEvery); const l = on.filter(n => n.home && n.ask.length); const n = l[Math.random() * l.length | 0]; if (n) { this.visitor = n; n.home = 0; n.vt = 0; const x = n.bed[0]; n.g.position.set(this.X(x + (x > 3 ? -0.62 : 0.62)), 0, this.Z(n.bed[1] + 0.25)); G.crowd('hi', 0); fun.say(n, 'Ej, mogę o coś zapytać?'); } }
  }
  private speak(n: Npc, text: string, o: DlgOption[]): void { this.talkN = n; this.e.setTalk(n); this.e.G.voice(n, text); this.e.G.dlg(n, text, o); }
  /** Współlokator sam zaczyna rozmowę. */
  private approach(n: Npc): void {
    const { G } = this.e, q = n.ask[(n.qi = ((n.qi ?? -1) + 1)) % n.ask.length], S = G.S;
    this.speak(n, q[0], q[1].map(([t, a]: [string, string]) => ({ t, f: () => { S.st.nas += 5; G.xp(5); this.speak(n, a, [{ t: 'No widzisz.', f: G.close }, { t: 'Pogadajmy jeszcze.', ic: 'chat', f: () => this.talk(n) }]); } })).concat([{ t: 'Nie teraz, głowa mi pęka.', f: G.close }]));
  }
  talk(n: Npc, text?: string): void {
    const { G } = this.e, d = this.d, S = G.S, sleep = n.sp === 'lie';
    const free: Topic[] = n.top.filter((t: Topic) => !d.asked.includes(t.id)).slice(0, 3);
    const o: DlgOption[] = free.map(t => ({ t: t.q, f: () => { d.asked.push(t.id); S.st.nas += 4; G.xp(4); const back = { t: sleep ? 'Dobranoc, Heniek.' : 'Pogadajmy o czymś innym.', ic: 'chat', f: () => sleep ? G.close() : this.talk(n, 'Pytaj. I tak nigdzie się nie wybieram.') }; this.speak(n, t.a, [...(t.r || []).map(([q, a]) => ({ t: q, f: () => { S.st.nas += 4; this.speak(n, a, [back, { t: 'Idę się przejść. Trzy metry w tę i z powrotem.', f: G.close }]); } })), back]); } }));
    if (!sleep) { if (G.has('fajka')) o.push({ t: 'Mam fajkę w depozycie. Jak wyjdziemy, to się podzielę.', ic: 'cig', f: () => { S.st.nas += 5; this.speak(n, 'Złoty człowiek. Zapamiętam. To znaczy postaram się, bo z pamięcią mam tu różnie.', [{ t: 'Umowa.', f: G.close }]); } }); o.push({ t: 'Zagramy w marynarza o czas?', ic: 'dice', f: () => this.marynarz(n) }); }
    o.push({ t: sleep ? 'Niech śpi.' : 'Dobra, odpoczywaj.', f: G.close });
    this.speak(n, text || n.hi[(n.hc = (n.hc ?? -1) + 1) % n.hi.length], o);
  }
  /** Marynarz: wygrany nakręca zegar opowieścią, przegrany oddaje poduszkę. */
  private marynarz(n: Npc): void {
    const { G } = this.e, d = this.d; if (d.asked.includes('mar_' + n.id)) { this.speak(n, 'Jeden raz wystarczy, bo Zdzisek mówi, że to hazard. Palcami, ale hazard.', [{ t: 'Szkoda.', f: G.close }]); return; }
    this.speak(n, 'Raz, dwa, trzy i pokazujemy palce. Zgadujesz: parzyste czy nieparzyste?', [0, 1].map(k => ({ t: k ? 'Nieparzyste.' : 'Parzyste.', p: 0.5, f: () => {
      d.asked.push('mar_' + n.id); const a = 1 + Math.random() * 5 | 0, b = 1 + Math.random() * 5 | 0, w = (a + b) % 2 === k;
      if (w) { d.left = Math.max(5, d.left - 12); G.S.st.nas += 8; } else G.S.st.nas -= 2;
      this.speak(n, w ? `Ja ${a}, ty ${b}, razem ${a + b}. Wygrałeś. Opowiem ci za to, jak uciekł mi autobus, i zobaczysz, jak ten czas zleci.` : `Ja ${a}, ty ${b}, razem ${a + b}. Przegrałeś. Oddajesz mi poduszkę na kwadrans. Dobra, żartuję, ona gryzie.`, [{ t: w ? 'Słucham.' : 'Rewanż u ciebie w domu.', f: () => { G.close(); if (w) G.toast('Dobra historia. Zleciało 12 sekund', 'clock'); } }]);
    } })));
  }

  // ---------- co można zrobić w sali ----------
  targets(tr: (x: number, z: number, r: number, l: string, a: () => void, w?: number) => void): void {
    if (this.out || !this.inside) return;
    const { G } = this.e, X = (x: number) => this.X(x), Z = (z: number) => this.Z(z), [bx, bz] = DetoxCenter.BEDS[0], S = G.S;
    if (this.rest !== 'none') return;
    tr(X(bx + 0.45), Z(bz), 1.6, 'Twoja prycza', () => G.dlg({ n: 'Prycza', ro: 'materac, koc i dużo czasu' }, 'Koc drapie, ale jest ciepły. Kto leży, temu szybciej schodzi.', [{ t: 'Połóż się i śpij (czas leci pięć razy szybciej).', ic: 'bed', f: () => { G.close(); this.lie('sleep'); } }, { t: 'Usiądź (czas leci dwa razy szybciej).', ic: 'use', f: () => { G.close(); this.lie('sit'); } }, { t: 'Postoję jeszcze.', f: G.close }]), -0.1);
    this.people.filter(n => n.on && n !== this.visitor).forEach(n => tr(n.g.position.x, n.g.position.z, 1.9, 'Zagadaj: ' + n.n, () => this.talk(n), 0.15));
    tr(X(4.35), Z(4.6), 1.5, 'Zapukaj w drzwi', () => { const n = this.staff[0]; for (let i = 0; i < 3; i++) this.e.puff(140, 0.12, 0.5); this.e.beep(120, 0.2, 0.1, 'triangle'); n.go = null; n.g.position.set(X(4.35), 0, Z(5.45)); n.watch = 5; this.speak(n, PoliceDialogue.pick('staffDoor'), [{ t: 'Ile jeszcze?', ic: 'clock', f: () => { G.close(); this.sayTime(n); } }, { t: 'Wypuśćcie mnie, kurwa, ja mam gołębie do nakarmienia!', ic: 'mic', f: () => { const p = (this.timer as DetentionTimer).penalty(POLICE_CFG.detention.noisePenalty); S.st.nas += 3; this.speak(n, p ? 'Hałas. Dopisuję kilka minut. Gołębie poczekają, one mają czas i skrzydła.' : 'Już nie mam gdzie dopisywać, kartka się skończyła. Proszę się położyć.', [{ t: 'Dobra, dobra.', f: G.close }]); } }, { t: 'Nic, sprawdzałem akustykę.', f: G.close }]); });
    tr(X(5.98), Z(2.85), 1.2, 'Napij się z kranu', () => { S.st.prag += 45; this.e.puff(2200, 0.5, 0.15); G.toast('Zimna, metaliczna, najlepsza od wczoraj', 'prag'); this.e.clamp(); });
    tr(X(5.68), Z(4.2), 1.2, 'Skorzystaj z toalety', () => { S.st.nas += 4; S.st.hig += 6; this.e.puff(700, 1.1, 0.3); G.toast(PoliceDialogue.pick('toilet'), 'toilet'); this.e.clamp(); });
    tr(X(3.25), Z(0.2), 1.3, 'Wyjrzyj przez okno', () => { S.st.nas += 2; G.toast(PoliceDialogue.pick('window'), 'view'); });
    tr(X(0.2), Z(2.55), 1.2, 'Przeczytaj, co jest na ścianie', () => G.toast(PoliceDialogue.pick('wall'), 'news'), 0.2);
    tr(X(0.35), Z(0.25), 1.2, 'Pomachaj do kamery', () => { S.st.nas += 2; G.toast(PoliceDialogue.pick('camera'), 'video'); }, 0.45);
  }
  private lie(k: 'sit' | 'sleep'): void { this.rest = k; this.dreamT = 2.5; const P = this.e.P; P.vx = P.vz = 0; if (k === 'sit') { P.yaw = -1.75; P.pit = -0.06; } else if (this.visitor) { this.visitor.back = 1; this.visitor = null; } UI.eyes(k === 'sleep'); this.e.puff(300, 0.2, 0.25); this.e.G.toast('Rusz się, żeby wstać', 'info'); }
  private stand(): void { this.rest = 'none'; UI.eyes(false); const P = this.e.P, [x, z] = DetoxCenter.BEDS[0]; P.x = this.X(x + 0.75); P.z = this.Z(z + 0.3); }
  camera(dt: number, cam: any): boolean {
    if (!this.inside || this.rest === 'none' && !this.out) return false;
    const P = this.e.P, k = this.e.RM ? 1 : Math.min(1, dt * 3), [x, z] = DetoxCenter.BEDS[0], T = this.e.T();
    if (this.out) { const o = this.out, q = this.e.RM ? 1 : Math.min(1, dt * 14), y = 1.64 + (this.e.RM ? 0 : Math.sin(o.bob * 7.2) * 0.013 * Math.min(1, o.v)); cam.position.x += (P.x - cam.position.x) * q; cam.position.z += (P.z - cam.position.z) * q; cam.position.y += (y - cam.position.y) * Math.min(1, dt * 5); if (Math.hypot(cam.position.x - P.x, cam.position.z - P.z) > 3) cam.position.set(P.x, y, P.z); if (Math.abs(cam.fov - 66) > 0.1) { cam.fov += (66 - cam.fov) * k; cam.updateProjectionMatrix(); } cam.rotation.set(P.pit, P.yaw, 0); this.e.me().visible = false; return true; }
    const to = this.rest === 'sit' ? [this.X(x + 0.2), 1.12, this.Z(z + 0.2)] : [this.X(x), 0.68 + Math.sin(T * 1.2) * 0.006, this.Z(z - 0.62)];
    cam.position.x += (to[0] - cam.position.x) * k; cam.position.y += (to[1] - cam.position.y) * k; cam.position.z += (to[2] - cam.position.z) * k;
    if (Math.hypot(cam.position.x - to[0], cam.position.z - to[2]) > 6) cam.position.set(to[0], to[1], to[2]);
    if (this.rest === 'sleep') { P.yaw += (Math.PI + 0.35 - P.yaw) * k * 0.6; P.pit += (0.5 - P.pit) * k * 0.6; }
    if (Math.abs(cam.fov - 68) > 0.1) { cam.fov += (68 - cam.fov) * k; cam.updateProjectionMatrix(); } cam.rotation.set(P.pit, P.yaw, 0); this.e.me().visible = false; return true;
  }
  /** Światła: jarzeniówka w sali, druga na korytarzu. Używa świateł, które silnik już ma. */
  light(pl: any[]): void {
    if (!this.inside) return; const k = this.lamp, set = (i: number, x: number, z: number, v: number) => { if (pl[i]) { pl[i].position.set(this.X(x), 2.5, this.Z(z)); pl[i].color.set(0xe8f6ee); pl[i].intensity = v; } };
    set(0, 3.1, 2.3, 13 * k * (this.rest === 'sleep' ? 0.45 : 1)); set(1, 4.3, 6, this.out ? 8 : 11); set(2, 9.3, 6.35, 6.5); if (!pl[2] && this.out && this.e.P.x > this.X(6)) set(0, 9.3, 6.35, 7);
  }

  // ---------- zwolnienie ----------
  /** 0 w środku, 1 na zewnątrz: silnik rozjaśnia światło otoczenia za drzwiami. */
  get outdoors(): number { return this.inside && this.out ? Math.max(0, Math.min(1, (this.e.P.x - this.X(10.6)) / 2.2)) : 0; }
  /** Droga przez salę między pryczami: przeszukiwanie siatki co 20 cm, potem skracanie prostymi. */
  private route(x0: number, z0: number, x1: number, z1: number): number[][] {
    const q = 0.2, W0 = 32, H0 = 25, free = (x: number, z: number) => { const c = collide(this.X(x), this.Z(z), 0.2); return Math.hypot(c[0] - this.X(x), c[1] - this.Z(z)) < 0.03; }, id = (i: number, k: number) => k * W0 + i, from = new Map<number, number>();
    const si = Math.round(x0 / q), sk = Math.round(z0 / q), ei = Math.round(x1 / q), ek = Math.round(z1 / q), Q = [[si, sk]]; from.set(id(si, sk), -1); let ok = false;
    while (Q.length) { const [i, k] = Q.shift() as number[]; if (i === ei && k === ek) { ok = true; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = i + a, m = k + b; if (n < 1 || m < 1 || n >= W0 || m >= H0 || from.has(id(n, m)) || !free(n * q, m * q)) continue; from.set(id(n, m), id(i, k)); Q.push([n, m]); } }
    if (!ok) return [[x0, z0], [x1, z1]];
    const all: number[][] = []; for (let c = id(ei, ek); c >= 0; c = from.get(c) as number) all.unshift([c % W0 * q, Math.floor(c / W0) * q]); all[0] = [x0, z0];
    const see = (a: number[], b: number[]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.1); for (let i = 1; i < n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
    const out = [all[0]]; let i = 0; while (i < all.length - 1) { let j = all.length - 1; while (j > i + 1 && !see(all[i], all[j])) j--; out.push(all[j]); i = j; } return out;
  }
  private static len(p: number[][]): number { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; }
  private static at(p: number[][], s: number): number[] { s = Math.max(0, s); for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= l && l > 0) return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * s / l, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * s / l]; s -= l; } return p[p.length - 1]; }
  /** Pozycja na trasie ze ściętymi zakrętami. */
  private static soft(p: number[][], s: number, r: number): number[] { let x = 0, z = 0; for (let k = -3; k <= 3; k++) { const q = this.at(p, s + k * r); x += q[0]; z += q[1]; } return [x / 7, z / 7]; }
  private look(x: number, z: number, y: number, dt: number, k = 3): void {
    const P = this.e.P, dx = this.X(x) - P.x, dz = this.Z(z) - P.z; let q = Math.atan2(-dx, -dz) - P.yaw; q = ((q + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; const w = 1 - Math.exp(-dt * k); P.yaw += q * w; P.pit += (Math.atan2(y - 1.64, Math.max(0.4, Math.hypot(dx, dz))) - P.pit) * w;
  }
  private release(): void {
    const { G, P } = this.e, n = this.staff[0]; if (this.out) return;
    if (this.rest !== 'none') this.stand(); if (this.visitor) { this.settle(this.visitor); this.visitor = null; }
    const key = (e: Event) => { const o = this.out, k = (e as KeyboardEvent).code; if (o && !o.talk && (e.type === 'pointerdown' || k === 'Space' || k === 'Enter' || k === 'KeyE')) o.fast = 1; };
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', key);
    this.out = { ph: 'drzwi', t: 0, talk: 0, path: [], s: 0, v: 0, bob: 0, esc: [], fast: 0, signed: 0, from: [P.x - DetoxCenter.O[0], P.z - DetoxCenter.O[1]], off: () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', key); } };
    UI.det('00:00', 1, 1, 'none'); this.open = 0; this.exitOpen = 0; n.go = null; n.g.position.set(this.X(4.35), 0, this.Z(5.5)); n.g.rotation.y = Math.PI; n.g.pose = 'idle'; this.e.setModal(1); P.vx = P.vz = 0;
    G.close(); this.e.setModal(1); for (let i = 0; i < 3; i++) this.e.beep(1500 - i * 260, 0.05, 0.09, 'square', i * 0.13); this.e.puff(500, 0.25, 0.4); fun.say(n, 'Pobudka. Pan z pryczy pierwszej, zapraszam.');
  }
  /** Rozmowa w trakcie wypisu; zamknięcie jej w dowolny sposób popycha wypis dalej. */
  private ask(n: Npc, text: string, o: DlgOption[]): void { const r = this.out as ReleaseState; r.talk = 1; r.t = 0; n.g.pose = 'talk'; this.speak(n, text, o.map(q => ({ ...q, f: () => { q.f(); } }))); }
  private go(ph: ReleaseState['ph'], path: number[][]): void { const o = this.out as ReleaseState; this.e.G.close(); this.e.setModal(1); o.ph = ph; o.t = 0; o.talk = 0; o.s = 0; o.v = 0; o.fast = 0; o.path = path; }
  private caption(t: string, n?: Npc): void { const c = document.getElementById('cin') as HTMLElement; c.textContent = t ? '„' + this.e.G.cz(t) + '”' : ''; if (t && n) this.e.G.voice(n, t); }
  /** Idzie po trasie: rusza i staje płynnie, patrzy półtora metra przed siebie. Zwraca prawdę u celu. */
  private follow(dt: number, eye?: number[]): boolean {
    const o = this.out as ReleaseState, P = this.e.P, L = DetoxCenter.len(o.path), left = L - o.s, max = 1.3 * (o.fast ? 2.3 : 1);
    o.v = Math.min(o.v + dt * 1.9, max, Math.sqrt(Math.max(0.0004, 2 * 1.7 * left)) + 0.05); const b0 = Math.floor(o.bob * 7.2 / Math.PI / 2 + 0.25); o.s = Math.min(L, o.s + o.v * dt); o.bob += dt * Math.max(0.3, o.v / 1.3); if (Math.floor(o.bob * 7.2 / Math.PI / 2 + 0.25) !== b0 && o.v > 0.35) this.e.snd.step(1);
    const p = DetoxCenter.soft(o.path, o.s, Math.min(0.13, o.s / 3, left / 3)); P.x = this.X(p[0]); P.z = this.Z(p[1]);
    if (eye && left < 1.4) this.look(eye[0], eye[1], eye[2], dt, 2.6); else { const a = DetoxCenter.at(o.path, o.s + 1.5); if (Math.hypot(a[0] - p[0], a[1] - p[1]) > 0.25) this.look(a[0], a[1], 1.5, dt, 3.2); }
    return left < 0.03;
  }
  /** Opiekun: czeka w progu, potem prowadzi dwa kroki przed tobą, a na końcu otwiera drzwi na zewnątrz. */
  private escort(dt: number, z: Npc, iw: Npc): void {
    const o = this.out as ReleaseState, p = z.g.position, P = this.e.P, x = p.x - DetoxCenter.O[0], q = z.g.position.z - DetoxCenter.O[1]; let v = 0;
    if (!o.talk || o.ph === 'lada') while (o.esc.length && Math.hypot(o.esc[0][0] - x, o.esc[0][1] - q) < 0.12) o.esc.shift();
    const d = Math.hypot(p.x - P.x, p.z - P.z);
    if (o.esc.length && (d < 2.7 || o.ph === 'wyjscie' || o.ph === 'lada')) { const [ax, az] = o.esc[0], dx = ax - x, dz = az - q, l = Math.hypot(dx, dz) || 1; v = Math.min(1.5 * (o.fast ? 2.3 : 1), 0.4 + l * 2); p.x += dx / l * Math.min(l, v * dt); p.z += dz / l * Math.min(l, v * dt); z.g.pose = 'idle'; this.e.turn(z.g, Math.atan2(dx, dz), dt * 6); }
    else { this.e.turn(z.g, Math.atan2(P.x - p.x, P.z - p.z), dt * 5); if (!o.talk) z.g.pose = 'idle'; }
    animate(z.g, dt, v, this.e.T()); if (o.ph === 'lada' || o.ph === 'wyjscie') this.e.turn(iw.g, Math.atan2(P.x - iw.g.position.x, P.z - iw.g.position.z), dt * 3); if (o.ph === 'korytarz' && iw.g.pose === 'phone' && P.x > this.X(6.5)) iw.g.pose = 'idle'; animate(iw.g, dt, 0, this.e.T());
  }
  private releaseTick(dt: number): void {
    const o = this.out as ReleaseState, { G } = this.e, [z, iw] = this.staff, dl = document.getElementById('dl') as HTMLElement; o.t += dt; if (!o.talk || dl.hidden) this.e.setModal(1);
    const lost = o.talk > 0 && dl.hidden && o.t > 0.6, zp = [z.g.position.x - DetoxCenter.O[0], z.g.position.z - DetoxCenter.O[1]];
    if (o.ph === 'drzwi') {
      const e = Math.min(1, Math.max(0, (this.open * 0.9 + dt * 0.75) / 0.9)); if (o.t > 0.35 || this.open > 0) this.open = e; this.look(zp[0] + (o.talk && innerWidth > innerHeight ? -0.5 : 0), zp[1], 1.55, dt, 2.4);
      const go = () => { o.esc = [[4.9, 5.75], [6.6, 5.62], [8.1, 5.4], [10.75, 5.4]]; this.go('korytarz', this.route(o.from[0], o.from[1], 4.4, 3.8).concat([[4.35, 4.7], [4.4, 5.55], [5.2, 6.02], [7.2, 6.05], [9.25, 6.12]])); document.body.classList.add('cin'); this.caption(PoliceDialogue.pick('staffGo'), z); };
      if (!o.talk && o.t > 1.7) this.ask(z, PoliceDialogue.pick('staffOut'), [{ t: 'Dziękuję. Było prawie jak w sanatorium.', f: () => { G.rel(z.id, 1); go(); } }, { t: 'Do widzenia. To znaczy, oby nie.', f: go }]); else if (lost) go();
    } else if (o.ph === 'korytarz') {
      this.open = 1; if (this.follow(dt, [9.25, 7.72, 1.5])) { o.ph = 'lada'; o.t = 0; o.v = 0; document.body.classList.remove('cin'); this.caption(''); }
    } else if (o.ph === 'lada') {
      this.open = Math.max(0, this.open - dt * 0.6); this.look(o.talk === 1 && innerWidth > innerHeight ? 8.62 : 9.25, 7.72, o.signed ? 1.5 : 1.42, dt, 3);
      const out = () => { o.signed = 2; z.g.pose = 'idle'; o.esc = [[11.35, 5.24]]; this.go('wyjscie', [[9.25, 6.12], [10.3, 6.05], [11.4, 6.01], [13.2, 6.01], [15.2, 6.25], [17.4, 6.5]]); document.body.classList.add('cin'); this.caption(PoliceDialogue.pick('staffBye'), Math.random() < 0.5 ? z : iw); };
      const sign = () => { G.close(); this.e.setModal(1); o.talk = 2; o.t = 0; o.signed = 1; const S = G.S, d = this.d, it = Object.values(S.inv || {}).reduce((a: number, b: any) => a + (+b || 0), 0) as number; UI.wypis({ who: CLS[S.cls].n, why: d.reason, hours: d.hours, p0: d.pro0, p1: Math.min(d.pro0, POLICE_CFG.detention.promileAfter), fee: d.fee, nr: d.nr, items: it, hour: this.e.hour() }, () => { if (this.out !== o || o.ph !== 'lada' || o.signed !== 1) return; this.ask(iw, PoliceDialogue.pick('staffDone'), [{ t: 'Dziękuję pani. Miłego dyżuru.', f: () => { G.rel(iw.id, 2); out(); } }, { t: 'Do widzenia.', f: out }]); }); };
      if (!o.talk && !o.signed && o.t > 0.7) { iw.g.pose = 'talk'; this.ask(iw, PoliceDialogue.pick('staffDesk'), [{ t: 'Poproszę moje rzeczy.', ic: 'box', f: sign }, { t: 'Gdzie podpisać?', f: sign }]); } else if (lost) o.signed ? out() : sign();
    } else if (o.ph === 'wyjscie') {
      this.exitOpen = Math.min(1, this.exitOpen + dt * (o.t > 0.5 ? 0.9 : 0)); if (o.t > 0.5 && o.t - dt <= 0.5) { this.e.beep(880, 0.35, 0.05, 'square'); this.e.puff(420, 0.3, 0.35); }
      if (o.t < 0.8 && !o.fast) { this.look(11.6, 5.9, 1.5, dt, 2.2); return; }
      if (this.follow(dt, [23, 6.4, 1.3])) { o.ph = 'bus'; o.t = 0; this.caption(''); this.e.puff(160, 0.5, 0.35); this.e.beep(330, 0.18, 0.07, 'square'); this.e.beep(330, 0.18, 0.07, 'square', 0.28); }
      if (this.outdoors >= 1 && o.s > 4.4) this.exitOpen = Math.max(0, this.exitOpen - dt * 1.9);
    } else { this.look(23, 6.4, 1.3, dt, 2.4); if (o.t > (o.fast ? 0.2 : 1.5)) this.home(); }
  }
  private home(): void {
    const { G, P } = this.e, s = G.S, d = this.d, c = POLICE_CFG.detention; if (this.out) this.out.off(); this.out = null; this.inside = false; this.e.setModal(1);
    G.fade('Bus do Starej Łubianki. Kierowca kiwa głową. On też tam kiedyś był.', () => {
      s.t += 45; this.e.newday(); s.pro = Math.min(s.pro || 0, c.promileAfter); s.kac = 4; s.st.ener = Math.min(s.st.ener, 70); s.st.glod = Math.min(s.st.glod, 38); s.st.nas = Math.max(5, s.st.nas - 6); G.rep(c.rep * (d.reason === 'napasc' ? 2 : 1));
      delete s.det; this.leave(); document.body.classList.remove('cin'); (document.getElementById('cin') as HTMLElement).textContent = '';
      const q = W.places.przed, near = ['przystanek', 'przystanek2'].map(k => W.places[k]).filter(v => v && Math.hypot(v[0] - q[0], v[1] - q[1]) < 90).sort((a, b) => Math.hypot(a[0] - q[0], a[1] - q[1]) - Math.hypot(b[0] - q[0], b[1] - q[1])), h = near[0] || [q[0], q[1] + 4]; P.x = h[0]; P.z = h[1]; P.yaw = Math.atan2(-(q[0] - h[0]), -(q[1] - h[1])); P.pit = 0; { const c0 = collide(P.x, P.z, 0.4); P.x = c0[0]; P.z = c0[1]; } P.vx = P.vz = 0; s.polT = s.t + 240; this.sys.rec.cd = s.t + 60; this.e.env();
      this.sys.pay(d.fee, 'Pobyt w izbie'); G.log(d.reason === 'napasc' ? 'Mieszkaniec dna stoczył walkę z państwem. Państwo wygrało na punkty' : 'Znany mieszkaniec dna wrócił z sanatorium w Pile. Tak to nazywa'); this.e.save();
      setTimeout(() => { const n = G.all().filter((n: Npc) => !n.cop && Math.hypot(n.g.position.x - P.x, n.g.position.z - P.z) < 12)[0]; if (n) fun.say(n, ['O, wrócił! I jak, dobre śniadanie?', 'Pozdrowiłeś Ryśka?', 'No, wyglądasz lepiej niż przed wyjazdem. Serio.'][Math.random() * 3 | 0]); }, 2600);
    });
  }
}
