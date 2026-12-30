/* Kwestie policji, świadków, obsługi izby i zatrzymanych. pick() losuje bez powtórek, dopóki pula się nie skończy. */
const LINES: Record<string, string[]> = {
  // --- świadkowie ---
  witnessCall: ['Halo, policja? Pod Szatanem znowu cyrk. Nie, nie ten z lwami.', 'Dzień dobry, chciałam zgłosić pana. No, tego pana. Państwo wiedzą którego.', 'Halo? Proszę przyjechać. Tak, znowu. Tak, pod sklepem. Tak, ten sam.', 'Policja? U nas na wsi jest awantura. Mała, ale rozwojowa.', 'Halo, dyżurny? Niech pan nie wzdycha, ja jeszcze nic nie powiedziałam.'],
  witnessWarn: ['Miałem już dzwonić, ale cię lubię. Idź stąd, zanim zadzwoni ktoś inny.', 'Słuchaj, ucisz się trochę. Trzymam telefon w ręku i walczę ze sobą.', 'Tym razem nie zadzwonię. Ale idź się przejść, dobrze?'],
  crowdCops: ['No i przyjechali. Mówiłam.', 'O, jest radiowóz. Będzie co opowiadać przy obiedzie.', 'Ja nic nie widziałem. Ale mogę powiedzieć, co by mogło być.', 'Dobrze, że przyjechali. Szkoda, że dopiero teraz.'],
  crowdFine: ['Ile dostał? Pięć stów? To ja za tyle rower kupiłem.', 'No, to po wypłacie.', 'A mówiłam: „dzień dobry” i do domu.', 'Państwo zawsze swoje wyciągnie.'],
  crowdArrest: ['Zabierają go. Ktoś mu powinien okno zamknąć. A, nie ma okna.', 'Trzymaj się tam! Weź górną pryczę!', 'Szkoda chłopa. Jutro wróci i będzie opowiadał.', 'I po co to było? No po co?', 'Pozdrów Ryśka, jak tam siedzi!'],

  // --- przywitania ---
  greetPijany: ['Dobry wieczór. Dostaliśmy zgłoszenie, że ktoś tu tańczy z latarnią. Rozumiem, że to pan prowadził?', 'Dzień dobry, sierżant Bączek. Pan się dobrze czuje? Bo wygląda pan jak ktoś, kto czuje wszystko naraz.', 'Dzień dobry. Spokojnie, proszę się oprzeć. Nie o mnie. O płot.'],
  greetBojka: ['No dobrze. Kto zaczął? Tylko nie „samo się”.', 'Dzień dobry. Widzę, że panowie sobie coś tłumaczyli rękami.', 'Rozdzielone? To teraz na spokojnie: o co poszło tym razem?'],
  greetSika: ['Dzień dobry, sierżant Bączek. Proszę dokończyć i się zapiąć. W tej kolejności.', 'Dzień dobry. Pan wie, że tu ludzie chodzą? W sandałach?'],
  greetPije: ['Dzień dobry. Co my tu mamy w tej butelce? Tylko niech pan nie mówi, że kompot.', 'Dzień dobry. Proszę to odstawić. Nie, nie do środka. Obok.'],
  greetDziwny: ['Dzień dobry. Od pięciu minut patrzę, jak pan rozmawia z koszem. Kto wygrywa?', 'Dzień dobry. Źrenice ma pan jak dwa guziki od palta. Coś braliśmy?'],
  greetAwantura: ['Dzień dobry. Proszę mi wyjaśnić, dlaczego tamta pani ma w siatce cudzą puszkę. Rzuconą.', 'Panie, tu się nie rzuca. Tu się stoi. Umie pan stać?'],
  greetGlupi: ['Dzień dobry. Widziałem, co pan pokazał. Moja mama też to widziała, bo akurat ją podwoziłem.', 'Dzień dobry. To, co pan przed chwilą robił, ma pewnie jakąś nazwę. I paragraf.'],
  greetKradziez: ['Dzień dobry. Zginęły rzeczy z podwórka. Proszę powoli wyjąć ręce z kieszeni. A krasnala postawić na chodniku.', 'Dzień dobry. Pani w oknie opisała sprawcę: „niski, wysoki, śmierdzący”. Pasuje pan do dwóch.'],
  warnKradziez: ['Płot jest po to, żeby po tamtej stronie zostawały rzeczy. Ostrzegam.', 'Jeszcze jedno podwórko i jedziemy na nasze.'],
  greetPobicie: ['Dzień dobry. Leży tam człowiek i pokazuje palcem na pana. Drugą ręką trzyma się za ucho. Co się stało?', 'Dzień dobry. Pobił pan mieszkańca. Mam trzech świadków i jedną panią z lornetką.', 'Panie, tu się ludzi nie bije. Tu się o nich mówi za plecami, jak wszędzie.'],
  greetRozboj: ['Pobicie i portfel. To już nie jest wybryk, to jest rozbój. Ręce proszę tak, żebym je widział.', 'Proszę oddać portfel. I człowieka też proszę podnieść. Pan pojedzie z nami.'],
  greetAuto: ['Dzień dobry. Czy to pańskie auto? Podpowiem: właściciel stoi w kapciach przy bramie i płacze.', 'Prawo jazdy, dowód rejestracyjny, polisa. Nie ma? To może chociaż kluczyki? Też nie. No to mamy komplet.'],
  greetJazda: ['Dzień dobry. Jechał pan jak radio na baterie: raz szybko, raz wcale. Dmuchamy.', 'Pan widział znak? Wszystkie trzy pan widział, bo wszystkie trzy leżą.'],
  greetPotracenie: ['Człowiek leży, auto ma wgniecenie, a pan ma minę. Wszystko mi pasuje. Zapraszam z nami.', 'Potrącenie i ucieczka. Pogotowie mówi, że będzie chodził. Pan przez jakiś czas nie.'],
  greetZniszczenie: ['Dzień dobry. Słup leży, płot leży, pan stoi. Jedyna rzecz w tej wsi, która jeszcze stoi. Proszę to wyjaśnić.', 'Dzień dobry. Dostaliśmy zgłoszenie, że ktoś przestawia latarnie. Na leżąco.', 'Ten płot stał tu od osiemdziesiątego czwartego. Przeżył dwie wichury i jednego sołtysa. Pana nie przeżył.'],
  greetHalas: ['Dzień dobry. Mamy zgłoszenie o hałasie. Dzwoniły trzy osoby i jeden organista.', 'Dzień dobry. Ładnie pan śpiewa. To znaczy głośno.'],
  greetRutyna: ['Dzień dobry, rutynowa kontrola. Proszę się nie denerwować, nam się po prostu nudzi.', 'Dzień dobry. Sierżant Bączek, posterunkowa Wróbel. Chwilkę zajmiemy.'],
  regular: ['Pan znowu pod tym Szatanem? ', 'O, dzień dobry, panie stały kliencie. ', 'Wróbel, nie wyciągaj notesu, tego pana mam na pamięć. ', 'My się już chyba powinniśmy mówić po imieniu. '],

  // --- poziom 1 ---
  warn: ['Proszę się uspokoić.', 'Ostatni raz ostrzegam. Proszę zachowywać się spokojnie.', 'Niech pan nie utrudnia interwencji.', 'Obywatelu, proszę przestać dyskutować i współpracować.', 'Ja mam czas, proszę pana. Do osiemnastej. Ale cierpliwość mam krótszą.', 'Mówię po dobroci. Drugi raz powiem na druku.'],
  warnObelga: ['To było niemiłe. Wróbel, słyszałaś? Wróbel słyszała. Ostrzegam pana.', 'Proszę uważać na słowa. Ja też umiem brzydko, ale mi nie wolno w mundurze.', 'Takie rzeczy to może pan mówić do telewizora. Pierwsze i ostatnie ostrzeżenie.'],
  warnHalas: ['Proszę natychmiast przestać. Psy wyją w trzech wsiach.', 'Ciszej! Pan myśli, że to festyn? Ostrzegam.'],
  warnIgnor: ['Halo! Mówię do pana! Proszę zostać na miejscu.', 'Dokąd to? Jeszcze nie skończyliśmy. Ostrzegam ostatni raz.'],
  warnSika: ['Drugi raz? Przy nas? Ostrzegam pana, a pęcherz niech pan ostrzeże sam.'],
  warnPije: ['Pan otwiera następną. Przy policji. Podziwiam i ostrzegam.', 'Odstawić. To. Teraz.'],
  calmDown: ['No i widzi pan? Da się. Proszę iść do domu, zjeść coś ciepłego i nie wracać tu dzisiaj w tej formie.', 'Dobrze. Na dziś wystarczy. Proszę dopić wodę. Wodę, mówię.', 'I po co były te nerwy. Dobranoc panu, nawet jak jest jedenasta rano.'],
  outcomeSober: ['Zero. Wróbel, dmuchnij, bo może zepsuty. Nie, działa. Proszę pana, gratuluję. Mogę zdjęcie?', 'Trzeźwy. Naprawdę trzeźwy. To dlaczego pan tak wygląda? Przepraszam, wycofuję pytanie.'],
  outcomeWarn: ['{v} promila. Kończymy na dziś, tak? Pouczam pana i proszę, żebym nie musiał wracać.', '{v}. Trochę dużo jak na tę porę. Tym razem pouczenie. Butelkę proszę wylać. Nie w siebie.'],
  outcomeFine: ['{v} promila i to, co widzieliśmy. Bez mandatu się nie obejdzie, przykro mi.', '{v}. Panie, przez pana wypisze mi się długopis. Mandacik.'],
  tooDrunk: ['{v}. Panie, urządzenie poprosiło o drugą próbę, bo nie dowierza. W takim stanie nie mogę pana zostawić na mrozie. Pojedzie pan z nami?', '{v} promila. Z takim wynikiem to się nie wraca do domu, tylko go szuka. Mamy wolne łóżko w Pile. Jedziemy?'],

  // --- poziom 2 ---
  fineIntro: ['Dobrze. Rozmowa nie pomogła, to pomoże druczek.', 'Wróbel, podaj bloczek. Nie ten z listą zakupów. Drugi.', 'No to piszemy. Imię mam, nazwisko mam, powód mam. Wszystko mam przez pana.', 'Pan się prosi, a ja jestem uczynny człowiek. Mandat.'],
  fineWriting: ['„Zakłócał”… przez „u” zamknięte?', 'Długopis zamarzł. Chwila, chuchnę.', 'Data… który dzisiaj? A, dziękuję.'],
  fineOk: ['Dziękuję. Następny krok to już radiowóz, więc bardzo proszę: do domu.', 'Proszę, kopia dla pana. Niech pan powiesi na lodówce. Jak pan kupi lodówkę.', 'Elegancko. I już bez występów, bo naprawdę pana zabierzemy.'],
  fineCourt: ['Ma pan prawo odmówić. Sąd w Pile, parter, proszę wziąć kanapki, bo się czeka.', 'Odmowa, przyjąłem. Sędzia się ucieszy, on lubi pana sprawy.'],
  fineEat: ['Pan zjadł dokument. Wróbel, on zjadł dokument. Z pieczątką.', 'To był druk ścisłego zarachowania! Ja się za to rozliczam!'],

  // --- poziom 3 ---
  arrest: ['Koniec. Jedzie pan z nami. Ręce proszę do tyłu, powoli.', 'Trzeba było iść spać, a nie robić tutaj cyrk. Jedziemy.', 'Dosyć tego dobrego. Zatrzymuję pana. Wróbel, otwórz drzwi, tylko nie bagażnik jak ostatnio.', 'Trzy razy mówiłem. Teraz pan pojedzie i sobie odpocznie, a ja sobie wypiję herbatę.'],
  arrestFight: ['Na policjanta z rękami? Poważnie? Do tyłu ręce. Spokojnie, już po wszystkim.', 'Leży pan? To dobrze. Proszę tak chwilę zostać. Zatrzymuję pana.'],
  arrestAsk: ['Mądra decyzja. Zapraszam. Pasy proszę zapiąć, u nas się dba.', 'No i pięknie. Pan pierwszy w tym miesiącu, co sam poprosił.'],
  arrestRun: ['Mam pana! Chwila… zaraz… tylko złapię oddech. Zatrzymuję… uf… pana.', 'I po co było biec? Obaj wyglądamy teraz jak pomidory. Ręce do tyłu.'],
  escort: ['Uwaga na głowę przy wsiadaniu.', 'Proszę iść prosto. No, w miarę prosto.', 'Pasuje panu tył czy woli pan przy oknie?', 'Tylko mi pan tapicerki nie rusza. Prali w środę.'],
  copFight: ['Zostaw! Na ziemię!', 'Wróbel, z lewej!', 'Panie, ja mam na sobie kamizelkę, pan nie!', 'Uspokój się pan, na litość!'],
  patrol: ['Proszę się rozejść. Albo chociaż rozstawić.', 'Wróbel, zapisz: teren zabezpieczony. „Przed czym?” Zapisz.', 'Kto tu zaparkował tego grata w poprzek chodnika?', 'Cicho dzisiaj. Nie lubię, jak jest cicho.', 'Chce pani drożdżówkę? Bożena odłożyła z serem.'],
  watch: ['Patrzymy na pana. Spokojnie, tylko patrzymy.', 'Ładnie. Oby tak dalej.', 'Ja sobie tu postoję. Pan sobie nie przeszkadza. W niczym.'],
  chase: ['STÓJ! POLICJA! Ja nie mam na to kolan!', 'Stać! Proszę się zatrzymać, obaj tego pożałujemy!', 'Wróbel, ty młodsza jesteś, leć!'],
  lost: ['Zgubiliśmy go. Napiszemy, że oddalił się w kierunku.', 'Mam kolkę. Wróbel, mam kolkę.'],

  // --- co mówi gracz ---
  insult: ['Złodziei łapcie, a nie ludzi pod sklepem straszycie!', 'Idźcie stąd, kurwa, bo mi klimat psujecie!', 'Za moje podatki! Których nie płacę, ale jakbym płacił!', 'Dwóch na jednego, bohaterowie z Piły!', 'A gówno mi zrobicie, ja tu stoję od dwutysięcznego roku!', 'Ty to jesteś sierżant? Chyba od pizzy!'],
  insultMore: ['O, znowu to samo! Zacięła się płyta, panie władzo?', 'Piszcie, piszcie! Ładnie wam to pisanie idzie, jak w drugiej klasie!', 'Mam was w dupie razem z tym waszym autkiem na korbkę!', 'I co, zamkniesz mnie? No zamknij! Chociaż ciepło będzie!', 'Do lustra se mandat wypisz, kurwa!'],
  calmMe: ['Dobry wieczór. Już się uspokajam, przepraszam za kłopot.', 'Spokojnie, panie władzo. Współpracuję.', 'Dzień dobry. Dobrze, dmucham, gdzie trzeba.'],
  calmMe2: ['Dobra. Przesadziłem. Już jestem cicho.', 'Rozumiem. Przepraszam. Koniec występu.', 'Ma pan rację. Głupio wyszło.'],
  noise: ['(Zaśpiewaj hymn. Swój)', '(Udawaj, że jesteś kurą)', '(Zaklaszcz policjantowi po każdym słowie)', '(Tłumacz wszystko na migi)'],

  // --- izba: obsługa ---
  staffIn: ['Dobry wieczór. Sznurowadła, pasek, wszystko z kieszeni do koszyka. Oddamy, jak pan będzie sobą.', 'Zapraszam. Prycza pod ścianą, koc czysty, okno się nie otwiera. Pytania rano.', 'Proszę usiąść, zmierzę ciśnienie. Sto osiemdziesiąt na sto. To pan jest człowiek czy opona?'],
  staffAgain: ['Witamy ponownie. Zna pan już zasady.', 'O, pan do nas. Pańska prycza akurat wolna, nawet wgniecenie zostało.', 'Dzień dobry, dzień dobry. Kartę stałego klienta podbijamy na wyjściu.'],
  staffLook: ['Wszystko dobrze? Nie wymiotujemy, nie śpiewamy, leżymy. Dziękuję.', 'Panowie, ciszej. Pani Iwona liczy leki i się trzeci raz myli.', 'Kto stukał w kaloryfer? Nikt? To proszę powiedzieć nikomu, żeby przestał.', 'Herbata będzie o szóstej. Teraz jest nie szósta.', 'Pan pod oknem, nogi pod koc. Widzę wszystko, mam monitor.'],
  staffDoor: ['Słyszę, słyszę. Nie jest zamknięte przez pomyłkę.', 'Proszę nie walić, to są drzwi z przetargu. One tego nie lubią.', 'Jeszcze raz i dopisuję panu kilka minut. A wie pan, jaki ja mam charakter pisma? Czytelny.', 'Do wyjścia proszę się przygotować psychicznie. Potem fizycznie. W tej kolejności.'],
  staffTime: ['Zostało {v}. Proszę się położyć, wtedy szybciej schodzi. Sprawdzone na pokoleniach.', '{v}. Zegar mamy jeden dla wszystkich, nikogo nie faworyzuje.'],
  staffWater: ['Woda jest w kranie. Piłem, żyję. Kawa jest tylko dla obsługi i dla tych, co nie śpiewają.', 'Proszę, kubek. Plastikowy, bo szklane się u nas nie sprawdziły w dziewięćdziesiątym czwartym.'],
  staffOut: ['No, wygląda pan już jak ktoś, kogo można wypuścić między ludzi. Pasek, sznurowadła, reszta w koszyku.', 'Pobudka. Koniec turnusu. Proszę sprawdzić rzeczy i podpisać tu, gdzie krzyżyk. Nie, nie krzyżykiem.', 'Zero koma nic. Gratuluję, jest pan wolny. Śniadania nie ma, ale za rogiem jest piekarnia.'],
  staffGo: ['Proszę za mną, prosto żółtą linią. Pierwszy raz dziś pójdzie pan prosto.', 'Zapraszam do rejestracji. Pani Iwona już szuka pańskiego koszyka.', 'Idziemy. Spokojnie, tam jest próg. Wszyscy o nim zapominają.'],
  staffDesk: ['Dzień dobry. Mam tu pański depozyt i kartę wypisu. Rzeczy sprawdzamy, kartę podpisujemy, drzwi są po lewej.', 'Proszę podejść. Pasek, sznurowadła, zawartość kieszeni. Wszystko opisane, nawet to, czego opisać się nie dało.', 'O, dużo lepszy kolor. Jeszcze tylko jeden podpis i jest pan wolnym człowiekiem.'],
  staffDone: ['Dziękuję, wszystko się zgadza. Bus do Starej Łubianki stoi przed bramą. Proszę dużo pić. Wody.', 'Komplet. Kolega otworzy panu drzwi. Życzę dobrego dnia i niech mi się pan tu nie śni.', 'I po wszystkim. Gdyby kiedyś chciał pan pogadać o piciu, to numer jest na odwrocie karty. Mówię poważnie.'],
  staffBye: ['I żebyśmy się nie widzieli. Bez urazy, bardzo miło było.', 'Do domu, panie. Zupa, prysznic, łóżko. Dokładnie tak, bez żadnych przystanków pod Szatanem.', 'Proszę o siebie dbać. Mówię to każdemu, ale panu mówię głośniej.'],
  dream: ['Śni ci się, że Bożena skanuje chmurę. Chmura nie ma kodu.', 'Śni ci się butelkomat, który oddaje całe dzieciństwo.', 'Śni ci się, że sołtys wygłasza przemówienie do kostki brukowej. Kostka płacze.', 'Śni ci się pierogarnia. Wszystkie stoliki wolne.', 'Śni ci się, że Prezes, ten gołąb, wypisuje mandaty.', 'Nic ci się nie śni. Dawno tak dobrze nie było.'],
  window: ['Podwórko, śmietnik i kot, który może wyjść, kiedy chce. Kot o tym wie.', 'Za kratą widać kawałek Piły. Akurat ten, którego nie dają na pocztówki.', 'Ktoś na dole pali i patrzy w górę. Machasz. Nie odmachuje, ale widać, że rozważa.'],
  toilet: ['Stal nierdzewna, zimna jak spojrzenie Bożeny. Ale działa.', 'Załatwione. Spłuczka brzmi jak start samolotu, nikt się nawet nie obudził.'],
  camera: ['Kłaniasz się do kamery. Czerwona lampka mruga. Albo to twoja wyobraźnia.', 'Machasz do kamery. Z głośnika: „Widzę. Proszę usiąść”.', 'Robisz do kamery minę numer trzy. Za ścianą ktoś parska herbatą.'],
  wall: ['„TU BYŁ RYSIEK”. Pod spodem: „I TU TEŻ”. I jeszcze niżej: „RYSIEK, IDŹ DO DOMU”.', '„Kaśka, przepraszam. Miałaś rację z tą przyczepką”.', '„Jeśli to czytasz, to leżysz za nisko”.', 'Ktoś liczył dni kreskami. Doszedł do jednej.']
};

class PoliceDialogue {
  private static bag: Record<string, number[]> = {};
  private static last: Record<string, number> = {};
  /** Losuje z puli bez powtórek. `v` wstawia wartość w miejsce {v}. */
  static pick(key: string, v?: string): string {
    const pool = LINES[key];
    if (!pool) return '…';
    let b = this.bag[key];
    if (!b || !b.length) {
      b = pool.map((_, i) => i).sort(() => Math.random() - 0.5);
      if (b.length > 1 && b[b.length - 1] === this.last[key]) b.unshift(b.pop() as number);
      this.bag[key] = b;
    }
    const i = b.pop() as number;
    this.last[key] = i;
    return v == null ? pool[i] : pool[i].replace('{v}', v);
  }
  static has(key: string): boolean { return !!LINES[key]; }
  static greet(reason: Reason, visits: number): string {
    const k = 'greet' + reason[0].toUpperCase() + reason.slice(1), g = this.pick(this.has(k) ? k : 'greetRutyna');
    return visits > 1 && Math.random() < 0.6 ? this.pick('regular') + g : g;
  }
  static warn(kind: Reason): string {
    const k = 'warn' + kind[0].toUpperCase() + kind.slice(1);
    return this.pick(this.has(k) && Math.random() < 0.75 ? k : 'warn');
  }
}
