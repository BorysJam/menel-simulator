/** Sprawy, przy których nie ma pouczenia: od razu na dołek. */
const CIEZKIE = ['rozboj', 'auto', 'potracenie'];
const POLICE_CFG = {
    /** Skarga sąsiadów: gdy zbierze się 100 punktów, ktoś dzwoni po radiowóz. */
    complaint: { fight: 100, kradziez: 62, sika: 45, glupi: 34, halas: 40, awantura: 55, pobicie: 100, rozboj: 140, auto: 100, jazda: 60, potracenie: 130, zniszczenie: 90, drunkPerSec: 2.4, drunkFrom: 1.8, decayPerSec: 1.6, witnessRange: 20 },
    /** Ile trwa telefon i ile jedzie radiowóz, zanim wyłoni się na drodze. */
    callTime: 4.5, dispatch: [7, 14],
    /** Rutynowy patrol: co ile minut świata gry. */
    patrolEvery: [330, 630], patrolStay: [70, 100],
    carStart: 150, carSpeed: 13.5,
    /** Ile sekund po rozmowie policjanci jeszcze patrzą ci na ręce. */
    watch: 26,
    /** Punkty eskalacji: 1 = ostrzeżenie, 2 = mandat, 3 = zatrzymanie. */
    arrestLevel: 3,
    detoxPromile: 2.4,
    fines: { bojka: 300, sika: 100, pije: 100, pijany: 100, dziwny: 100, awantura: 200, glupi: 50, rutyna: 50, obelga: 500, halas: 500, ignor: 200, ucieczka: 300, napasc: 500, towar: 300, rekord: 100, prosba: 0, kradziez: 400, pobicie: 500, rozboj: 900, auto: 1000, jazda: 600, potracenie: 800, zniszczenie: 700 },
    /** Odmowa przyjęcia mandatu: sprawa idzie do sądu i kosztuje więcej, ale płaci się później. */
    courtFactor: 1.3,
    fightTime: 15,
    detention: {
        seconds: [90, 180],
        worldHours: [7, 11],
        rate: { stand: 1, sit: 2, sleep: 5 },
        noisePenalty: 8, noiseMax: 24,
        fee: 120, feeRepeat: 30, feeMax: 300,
        rep: -4, promileAfter: 0.15,
        chatEvery: [20, 34]
    }
};
const REASON_TEXT = {
    bojka: 'Udział w bójce w miejscu publicznym.', sika: 'Załatwianie potrzeb w miejscu do tego nieprzeznaczonym.',
    pije: 'Spożywanie alkoholu w miejscu publicznym.', pijany: 'Zakłócanie porządku pod wpływem alkoholu.',
    dziwny: 'Nietypowe zachowanie wobec kosza na śmieci.', awantura: 'Rzucanie przedmiotami w obywateli.',
    glupi: 'Nieobyczajny wybryk.', rutyna: 'Brak pokory podczas kontroli.',
    obelga: 'Zakłócanie porządku podczas interwencji.', halas: 'Zakłócanie porządku podczas interwencji.',
    ignor: 'Niestosowanie się do poleceń.', ucieczka: 'Oddalenie się z miejsca interwencji. Biegiem.',
    napasc: 'Naruszenie nietykalności funkcjonariusza.', towar: 'Posiadanie substancji, której kolega „nie zna”.',
    rekord: 'Wynik na alkomacie niezgodny ze zdrowym rozsądkiem.', prosba: 'Na własną prośbę.', kradziez: 'Przywłaszczenie mienia z cudzego podwórka.',
    pobicie: 'Pobicie mieszkańca, który „tylko stał”.', rozboj: 'Rozbój: pobicie i zabranie portfela.', auto: 'Krótkotrwałe użycie cudzego pojazdu. Wcale nie tak krótkotrwałe.',
    jazda: 'Kierowanie pojazdem bez uprawnień i bez wyobraźni.', potracenie: 'Potrącenie pieszego i oddalenie się z miejsca zdarzenia.',
    zniszczenie: 'Zniszczenie mienia pojazdem. Słup, płot albo jedno i drugie.'
};
const polRnd = (a, b) => a + Math.random() * (b - a);
const polRnd2 = (r) => polRnd(r[0], r[1]);
class DetentionTimer {
    constructor(s) {
        this.s = s;
        this.rate = 1;
    }
    static create(reason, promile, nr) {
        const c = POLICE_CFG.detention, total = Math.round(polRnd2(c.seconds));
        return { left: total, total, hours: polRnd2(c.worldHours), reason, pro0: promile, fee: Math.min(c.feeMax, c.fee + c.feeRepeat * (nr - 1)), nr, noise: 0, who: [], asked: [] };
    }
    /** Zwraca, ile godzin świata minęło w tym kroku. */
    update(dt) {
        const d = Math.min(this.s.left, dt * this.rate);
        this.s.left -= d;
        return this.s.hours * d / this.s.total;
    }
    penalty(sec) {
        const p = Math.min(sec, POLICE_CFG.detention.noiseMax - this.s.noise);
        if (p <= 0)
            return 0;
        this.s.noise += p;
        this.s.left += p;
        return p;
    }
    get finished() { return this.s.left <= 0.01; }
    get text() { const s = Math.ceil(this.s.left); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    get progress() { return 1 - this.s.left / Math.max(1, this.s.total + this.s.noise); }
    /** Promile spadają płynnie do wartości końcowej. */
    get promile() { const e = POLICE_CFG.detention.promileAfter; return this.s.pro0 <= e ? this.s.pro0 : e + (this.s.pro0 - e) * Math.pow(1 - this.progress, 1.25); }
}
/* Kwestie policji, świadków, obsługi izby i zatrzymanych. pick() losuje bez powtórek, dopóki pula się nie skończy. */
const LINES = {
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
    /** Losuje z puli bez powtórek. `v` wstawia wartość w miejsce {v}. */
    static pick(key, v) {
        const pool = LINES[key];
        if (!pool)
            return '…';
        let b = this.bag[key];
        if (!b || !b.length) {
            b = pool.map((_, i) => i).sort(() => Math.random() - 0.5);
            if (b.length > 1 && b[b.length - 1] === this.last[key])
                b.unshift(b.pop());
            this.bag[key] = b;
        }
        const i = b.pop();
        this.last[key] = i;
        return v == null ? pool[i] : pool[i].replace('{v}', v);
    }
    static has(key) { return !!LINES[key]; }
    static greet(reason, visits) {
        const k = 'greet' + reason[0].toUpperCase() + reason.slice(1), g = this.pick(this.has(k) ? k : 'greetRutyna');
        return visits > 1 && Math.random() < 0.6 ? this.pick('regular') + g : g;
    }
    static warn(kind) {
        const k = 'warn' + kind[0].toUpperCase() + kind.slice(1);
        return this.pick(this.has(k) && Math.random() < 0.75 ? k : 'warn');
    }
}
PoliceDialogue.bag = {};
PoliceDialogue.last = {};
/* Zachowanie pojedynczego policjanta: wysiadanie, dojście, obserwacja, pościg. Korzysta z istniejącego chodzenia NPC (goTo, step, animate). */
class PoliceOfficerAI {
    constructor(n, idx, e) {
        this.n = n;
        this.idx = idx;
        this.e = e;
        this.sees = false;
        this.dist = 99;
        this.wait = 0;
        this.goal = null;
        this.exitT = 0;
        this.door = 'shut';
    }
    get pos() { return this.n.g.position; }
    toPlayer() { return Math.hypot(this.pos.x - this.e.P.x, this.pos.z - this.e.P.z); }
    show(on) {
        this.n.on = on;
        this.n.g.visible = on;
        const ex = this.e.G.ex, i = ex.indexOf(this.n);
        if (on && i < 0)
            ex.push(this.n);
        if (!on && i >= 0)
            ex.splice(i, 1);
    }
    /** Wysiadanie: policjant siedzi w aucie, drzwi się otwierają, wstaje obok. */
    startExit(seat, out, yaw) {
        this.show(true);
        this.door = 'out';
        this.exitT = 0;
        this.goal = null;
        this.wait = 2;
        this.pos.set(seat[0], 0, seat[1]);
        this.n.g.rotation.y = yaw;
        this.n.g.pose = 'sit';
        this.n.path = null;
        this.n.exit = [seat, out, yaw];
        for (let i = 0; i < 12; i++)
            animate(this.n.g, 0.05, 0, i * 0.05);
    }
    /** Zwraca stopień otwarcia drzwi 0..1. */
    doorTick(dt) {
        if (this.door !== 'out')
            return 0;
        this.exitT += dt;
        const t = this.exitT, [a, b, yaw] = this.n.exit, k = Math.max(0, Math.min(1, (t - 0.55) / 1.0)), q = k * k * (3 - 2 * k);
        this.pos.set(a[0] + (b[0] - a[0]) * q, 0, a[1] + (b[1] - a[1]) * q);
        this.n.g.pose = k > 0.25 ? 'idle' : 'sit';
        this.e.turn(this.n.g, yaw, dt * 4);
        animate(this.n.g, dt, k > 0.2 && k < 1 ? 0.7 : 0, this.e.T());
        if (t > 2.3)
            this.door = 'shut';
        return Math.min(1, t / 0.5) * (t > 1.8 ? Math.max(0, (2.3 - t) / 0.5) : 1);
    }
    look(range, fight) {
        const P = this.e.P, d = this.dist = this.toPlayer();
        let a = Math.atan2(P.x - this.pos.x, P.z - this.pos.z) - this.n.g.rotation.y;
        a = ((a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI;
        this.sees = !P.in && d < range && (Math.abs(a) < 1.25 || d < 4 || fight) && this.e.life.los(this.pos.x, this.pos.z, P.x, P.z);
        this.n.g.look = d < 9 && Math.abs(a) < 1.3 ? a : null;
    }
    face(x, z, dt) { this.e.turn(this.n.g, Math.atan2(x - this.pos.x, z - this.pos.z), dt * 6); }
    /** Idzie albo biegnie do punktu. Zwraca prędkość. */
    goTo(x, z, speed, dt, stop = 0.5, fight = 0) {
        const d = Math.hypot(this.pos.x - x, this.pos.z - z);
        if (d < stop)
            this.n.path = null;
        else
            this.e.G.goTo(this.n, x, z, dt);
        return this.e.step(this.n, dt, d < stop ? 0 : speed, fight);
    }
    /** Idzie obok gracza, po jego lewej (−1) albo prawej (1) stronie. */
    flank(px, pz, yaw, side, dt, gap = 0.62, back = 0.25) {
        const x = px + Math.cos(yaw) * side * gap + Math.sin(yaw) * back, z = pz - Math.sin(yaw) * side * gap + Math.cos(yaw) * back;
        const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), v = Math.min(3.4, d * 3.2), k = d > 0.001 ? Math.min(1, v * dt / d) : 0;
        this.pos.x += dx * k;
        this.pos.z += dz * k;
        const vis = d > 0.12 ? v : 0;
        if (vis > 0.5)
            this.e.turn(this.n.g, Math.atan2(dx, dz), dt * 7);
        else
            this.e.turn(this.n.g, yaw + Math.PI, dt * 6);
        return vis;
    }
    /** Spokojny patrol po placu. */
    patrol(dt) {
        const p = W.places, i = this.idx;
        this.wait -= dt;
        if (this.wait < 0 && !this.goal) {
            this.wait = polRnd(6, 14);
            const l = [[2, 8 + i], [p.przed[0], p.przed[1] + i], [8, 3 + i], [p.tablica[0] + 1, p.tablica[1] - i], [9.6, 10 + i * 0.8], [12, -6 + i], [-1, -12 + i]];
            this.goal = l[Math.random() * l.length | 0];
        }
        let v = 0;
        if (this.goal) {
            v = this.goTo(this.goal[0], this.goal[1], 1.35, dt, 0.7);
            if (!this.n.path || this.wait < 0) {
                this.goal = null;
                this.n.path = null;
            }
        }
        else
            v = this.e.step(this.n, dt, 0);
        if (v < 0.1)
            this.n.g.pose = i ? 'cross' : 'hips';
        return v;
    }
    anim(dt, v) { animate(this.n.g, dt, v, this.e.T()); }
}
class ArrestSystem {
    constructor(e, sys) {
        this.e = e;
        this.sys = sys;
        this.phase = 'idle';
        this.t = 0;
        this.yaw = 0;
        this.walker = null;
        this.cuffs = [];
        this.camA = 0.7;
        this.camP = null;
        this.seat = [0, 0];
        this.reason = 'pijany';
        this.said = 0;
        this.hid = [];
    }
    get active() { return this.phase !== 'idle'; }
    sub(text) { const c = document.getElementById('cin'); c.textContent = text ? '„' + this.e.G.cz(text) + '”' : ''; }
    set(p) { this.phase = p; this.t = 0; }
    start(reason) {
        if (this.active)
            return;
        const { G, P, life } = this.e;
        if (life.fol) {
            fun.say(life.fol, 'Ej, no co wy… Dobra, ja pójdę przodem. To znaczy do domu.');
            G.unfollow();
        }
        G.close();
        this.e.drop();
        this.reason = reason;
        this.yaw = P.yaw;
        this.camP = null;
        this.camA = 0.75;
        this.said = 0;
        P.block = false;
        P.vx = P.vz = P.v = 0;
        this.set('come');
        this.e.setModal(1);
        document.body.classList.add('cin', 'arr');
        this.sub('');
        this.e.me().visible = true;
        this.e.me().pose = 'idle';
        this.e.me().guard = 0;
        this.e.me().block = 0;
        // zapis od razu, żeby odświeżenie strony niczego nie anulowało
        this.sys.detox.book(reason);
        this.e.save(1);
    }
    cuffsOn(on) {
        const me = this.e.me();
        this.cuffs.forEach(c => c.parent && c.parent.remove(c));
        this.cuffs = [];
        if (!on)
            return;
        for (const k of ['fL', 'fR']) {
            const m = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.0075, 8, 20), new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.9, roughness: 0.25 }));
            m.rotation.x = Math.PI / 2;
            m.position.y = -0.245;
            me.J[k].add(m);
            this.cuffs.push(m);
        }
    }
    update(dt) {
        if (!this.active)
            return;
        const { G, P } = this.e, me = this.e.me(), c = this.sys.cops, dl = document.getElementById('dl');
        this.t += dt;
        if (dl.hidden)
            this.e.setModal(1);
        let mv = 0;
        if (this.phase === 'come') {
            const v = c.map(o => o.dist = Math.hypot(o.pos.x - P.x, o.pos.z - P.z)).map((d, i) => d > 2.2 ? c[i].goTo(P.x, P.z, 3, dt, 1.2, 1) : c[i].flank(P.x, P.z, this.yaw, i ? 1 : -1, dt));
            c.forEach((o, i) => o.anim(dt, v[i]));
            if (c.every(o => o.dist < 1.15) || this.t > 5) {
                c.forEach((o, i) => { if (o.dist > 3) {
                    const s = i ? 1 : -1;
                    o.show(true);
                    o.pos.set(P.x + Math.cos(this.yaw) * s * 0.62, 0, P.z - Math.sin(this.yaw) * s * 0.62);
                } });
                this.set('cuff');
            }
        }
        else if (this.phase === 'cuff') {
            me.pose = 'cuffed';
            c.forEach((o, i) => { o.n.g.pose = 'hold'; o.anim(dt, o.flank(P.x, P.z, this.yaw, i ? 1 : -1, dt, 0.52, 0.32)); });
            if (this.t > 0.9 && !this.cuffs.length) {
                this.cuffsOn(true);
                for (let i = 0; i < 4; i++)
                    this.e.beep(2600 - i * 140, 0.03, 0.09, 'square', i * 0.07);
                this.e.puff(3000, 0.06, 0.25);
            }
            if (this.t > 1.9) {
                this.set('talk');
                const key = this.reason === 'napasc' ? 'arrestFight' : this.reason === 'prosba' ? 'arrestAsk' : this.reason === 'ucieczka' ? 'arrestRun' : 'arrest', n = c[0].n, tx = PoliceDialogue.pick(key);
                const go = () => { G.close(); this.set('walk'); this.e.setModal(1); };
                G.voice(n, tx);
                G.dlg(n, tx, [
                    { t: this.reason === 'prosba' ? 'Byle było ciepło.' : 'Dobra. Idę sam, nie trzeba ciągnąć.', f: () => { G.rel(n.id, 2); go(); } },
                    { t: 'Kajdanki trochę cisną. Ma pan rozmiar XL?', f: () => { this.e.G.S.st.nas += 3; go(); } },
                    { t: 'Zadzwońcie do Bożeny, niech schowa moją bułkę!', f: () => { G.rel('bozena', 1); go(); } }
                ]);
            }
        }
        else if (this.phase === 'talk') {
            c.forEach((o, i) => { o.n.g.pose = i ? 'hold' : 'talk'; o.anim(dt, o.flank(P.x, P.z, this.yaw, i ? 1 : -1, dt, 0.6, 0.1)); });
            if (dl.hidden && this.t > 0.6)
                this.set('walk');
        }
        else if (this.phase === 'walk') {
            const d = this.sys.rearDoor(), far = Math.hypot(d[0] - P.x, d[1] - P.z);
            if (!this.walker) {
                this.walker = { id: 'ja', n: 'Ty', g: me, look: {}, on: true, path: null, v: 1.3, cop: 1 };
                G.crowd2('crowdArrest');
            }
            const w = this.walker;
            if (far > 0.55)
                G.goTo(w, d[0], d[1], dt);
            else
                w.path = null;
            const x0 = P.x, z0 = P.z;
            me.position.set(P.x, 0, P.z);
            mv = this.e.step(w, dt, 1.35);
            P.x = me.position.x;
            P.z = me.position.z;
            if (Math.hypot(P.x - x0, P.z - z0) > 0.002) {
                const a = Math.atan2(P.x - x0, P.z - z0) - Math.PI;
                let q = a - this.yaw;
                q = ((q + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI;
                this.yaw += q * Math.min(1, dt * 5);
            }
            c.forEach((o, i) => { const v = o.flank(P.x, P.z, this.yaw, i ? 1 : -1, dt, 0.58, 0.18); o.n.g.pose = 'hold'; o.anim(dt, v); });
            if (this.t > 1.2 && this.said === 0) {
                this.said = 1;
                const s = PoliceDialogue.pick('escort');
                this.sub(s);
                G.voice(c[0].n, s);
            }
            if (this.t > 5.2)
                this.sub('');
            if (far < 0.75)
                this.set('enter');
            else if (this.t > 12)
                return this.finish();
        }
        else if (this.phase === 'enter') {
            if (this.t < dt * 1.5) {
                this.seat = [P.x, P.z];
                this.sub('');
                this.e.puff(300, 0.18, 0.3);
            }
            const s = this.sys.seatPoint(), k = Math.max(0, Math.min(1, (this.t - 0.6) / 1)), q = k * k * (3 - 2 * k);
            this.sys.rear = Math.min(1, this.t / 0.5) * (this.t > 1.9 ? Math.max(0, (2.4 - this.t) / 0.5) : 1);
            P.x = this.seat[0] + (s[0] - this.seat[0]) * q;
            P.z = this.seat[1] + (s[1] - this.seat[1]) * q;
            me.pose = k > 0.3 ? 'sit' : 'cuffed';
            if (k >= 1)
                me.visible = false;
            c.forEach((o, i) => { const d = this.sys.frontDoor(i), v = o.goTo(d[0], d[1], 2.2, dt, 0.7); o.anim(dt, v); if (Math.hypot(o.pos.x - d[0], o.pos.z - d[1]) < 0.95 && this.t > 1.6)
                o.show(false); });
            if (this.t > 2.4 && this.t - dt <= 2.4)
                this.e.puff(180, 0.16, 0.55);
            if (this.t > 2.6 && (c.every(o => !o.n.on) || this.t > 6)) {
                c.forEach(o => o.show(false));
                this.set('drive');
                this.sys.departWith();
            }
        }
        else if (this.phase === 'drive') {
            if (this.t > 3.4)
                return this.finish();
        }
        if (me.visible) {
            me.position.set(P.x, 0, P.z);
            this.e.turn(me, this.yaw + Math.PI, dt * 8);
            animate(me, dt, mv, this.e.T());
        }
    }
    /** Kamera zza ramienia, która krąży wokół sceny i odjeżdża za radiowozem. */
    camera(dt, cam) {
        const P = this.e.P, drive = this.phase === 'drive', car = this.sys.car.position;
        const talk = this.phase === 'talk' && innerWidth > innerHeight, R = this.phase === 'walk' || this.phase === 'enter' ? 3.6 : 2.7;
        if (this.phase !== 'enter' && !drive)
            this.camA += dt * 0.09;
        const a = this.yaw + Math.PI + this.camA;
        let x = P.x + Math.sin(a) * R, z = P.z + Math.cos(a) * R;
        for (let q = 0.5; q <= R; q += 0.25) {
            const X = P.x + Math.sin(a) * q, Z = P.z + Math.cos(a) * q, c = collide(X, Z, 0.2);
            if (Math.hypot(c[0] - X, c[1] - Z) > 0.03) {
                x = P.x + Math.sin(a) * Math.max(1.1, q - 0.3);
                z = P.z + Math.cos(a) * Math.max(1.1, q - 0.3);
                break;
            }
        }
        if (drive && this.camP) {
            x = this.camP[0];
            z = this.camP[2];
        }
        const y = drive ? 1.75 : 1.62, rx = Math.cos(a), rz = -Math.sin(a), s = talk ? 0.95 : 0;
        const T = [x, y, z, drive ? car.x : P.x + rx * s, drive ? 0.7 : 1.12, drive ? car.z : P.z + rz * s];
        if (!this.camP)
            this.camP = [cam.position.x, 1.66, cam.position.z, P.x, 1.2, P.z];
        const k = this.e.RM ? 1 : Math.min(1, dt * 3.4);
        this.camP = this.camP.map((v, i) => v + (T[i] - v) * k);
        cam.position.set(this.camP[0], this.camP[1], this.camP[2]);
        cam.lookAt(this.camP[3], this.camP[4], this.camP[5]);
        // przechodzień, który wlazł w kadr, znika na chwilę
        this.hid.forEach(n => n.g.visible = n.on);
        this.hid = this.e.G.all().filter((n) => n.g.visible && !n.cop && Math.hypot(n.g.position.x - this.camP[0], n.g.position.z - this.camP[2]) < 2.1);
        this.hid.forEach(n => n.g.visible = false);
        const f = innerWidth < innerHeight ? 70 : 52;
        if (Math.abs(cam.fov - f) > 0.1) {
            cam.fov += (f - cam.fov) * k;
            cam.updateProjectionMatrix();
        }
    }
    finish() {
        this.set('idle');
        this.walker = null;
        this.cuffsOn(false);
        this.sub('');
        const me = this.e.me();
        me.visible = false;
        me.pose = 'idle';
        this.hid.forEach(n => n.g.visible = n.on);
        this.hid = [];
        this.sys.cops.forEach(o => o.show(false));
        this.sys.detox.transport();
    }
    reset() { this.phase = 'idle'; this.walker = null; this.cuffsOn(false); document.body.classList.remove('arr'); this.sub(''); }
}
const RESIDENTS = [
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
class DetoxCenter {
    constructor(e, sys) {
        this.e = e;
        this.sys = sys;
        this.built = false;
        this.inside = false;
        this.timer = null;
        this.rest = 'none';
        this.doorSeg = [];
        this.open = 0;
        this.people = [];
        this.staff = [];
        this.t = 0;
        this.chatT = 0;
        this.ambT = 0;
        this.saveT = 0;
        this.patrolT = 0;
        this.dreamT = 0;
        this.visitor = null;
        this.out = null;
        this.exitOpen = 0;
        this.lamp = 1;
        this.talkN = null;
    }
    get d() { return this.e.G.S.det; }
    X(x) { return DetoxCenter.O[0] + x; }
    Z(z) { return DetoxCenter.O[1] + z; }
    // ---------- budowa pomieszczenia ----------
    build() {
        this.built = true;
        const root = this.root = new THREE.Group();
        root.position.set(DetoxCenter.O[0], 0, DetoxCenter.O[1]);
        this.e.scene.add(root);
        const tex = (w, h, f, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
        const mat = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, envMapIntensity: 0.22, ...o });
        const R = (s) => { let z = s; return () => (z = z * 16807 % 2147483647) / 2147483647; };
        // ściana: olejna lamperia do półtora metra, wyżej emulsja; 2,8 m wysokości i 2,8 m szerokości na kafel
        const wallTex = tex(1024, 1024, (x, w, h) => {
            const r = R(77), Y = h * (1 - 1.5 / 2.8);
            x.fillStyle = '#dcd8c8';
            x.fillRect(0, 0, w, Y);
            x.fillStyle = '#8fa08a';
            x.fillRect(0, Y, w, h - Y);
            for (let i = 0; i < 900; i++) {
                const y = r() * h, a = r();
                x.fillStyle = a < 0.5 ? 'rgba(60,55,40,.035)' : 'rgba(255,255,250,.04)';
                x.beginPath();
                x.ellipse(r() * w, y, 8 + r() * 70, 6 + r() * 34, 0, 0, 7);
                x.fill();
            }
            for (let i = 0; i < 26; i++) {
                const X = r() * w, y = Y + r() * (h - Y);
                x.strokeStyle = 'rgba(40,46,38,.28)';
                x.lineWidth = 1 + r() * 2;
                x.beginPath();
                x.moveTo(X, y);
                x.quadraticCurveTo(X + (r() - 0.5) * 60, y + (r() - 0.5) * 20, X + (r() - 0.5) * 150, y + (r() - 0.5) * 30);
                x.stroke();
            }
            for (let i = 0; i < 20; i++) {
                const X = r() * w, y = Y + (0.2 + r() * 0.75) * (h - Y);
                x.fillStyle = '#d6cfba';
                x.beginPath();
                for (let k = 0; k < 7; k++) {
                    const a = k * 0.9, q = 3 + r() * 11;
                    x[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, y + Math.sin(a) * q * 0.7);
                }
                x.fill();
            }
            const g = x.createLinearGradient(0, h - 130, 0, h);
            g.addColorStop(0, 'rgba(50,44,30,0)');
            g.addColorStop(1, 'rgba(50,44,30,.4)');
            x.fillStyle = g;
            x.fillRect(0, h - 130, w, 130);
            x.fillStyle = 'rgba(40,40,30,.4)';
            x.fillRect(0, Y - 3, w, 5);
            const g2 = x.createLinearGradient(0, 0, 0, 120);
            g2.addColorStop(0, 'rgba(60,54,40,.3)');
            g2.addColorStop(1, 'rgba(60,54,40,0)');
            x.fillStyle = g2;
            x.fillRect(0, 0, w, 120);
        });
        const floorTex = tex(1024, 1024, (x, w) => { const r = R(31); x.fillStyle = '#8d877a'; x.fillRect(0, 0, w, w); for (let i = 0; i < 16000; i++) {
            x.fillStyle = ['#b9b2a2', '#6a645a', '#a08a72', '#d8d2c4', '#54504a'][r() * 5 | 0];
            const q = 1 + r() * 4.5;
            x.globalAlpha = 0.65;
            x.beginPath();
            x.ellipse(r() * w, r() * w, q, q * (0.5 + r() * 0.5), r() * 3, 0, 7);
            x.fill();
        } x.globalAlpha = 1; x.strokeStyle = 'rgba(50,46,40,.65)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) {
            x.beginPath();
            x.moveTo(i * w / 4, 0);
            x.lineTo(i * w / 4, w);
            x.moveTo(0, i * w / 4);
            x.lineTo(w, i * w / 4);
            x.stroke();
        } for (let i = 0; i < 40; i++) {
            x.fillStyle = 'rgba(30,26,20,.05)';
            x.beginPath();
            x.ellipse(r() * w, r() * w, 20 + r() * 110, 14 + r() * 70, r() * 3, 0, 7);
            x.fill();
        } });
        const wall = (w, h, y0 = 0) => { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++)
            u.setXY(i, u.getX(i) * w / 2.8, (y0 + u.getY(i) * h) / 2.8); return g; };
        const mWall = mat({ map: wallTex, roughness: 0.62 }), mCeil = mat({ color: 0xd9d6ca, roughness: 0.95, emissive: 0xc8cabb, emissiveIntensity: 0.13 }), mSteel = mat({ color: 0xb4b8b8, roughness: 0.38, metalness: 0.35, envMapIntensity: 0.35 }), mVC = mat({ vertexColors: true, roughness: 0.7 });
        const add = (g, m, x, y, z, ry = 0, rx = 0, sh = true) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0, 'YXZ'); q.receiveShadow = true; q.castShadow = sh; root.add(q); return q; };
        /** Kawałek ściany zwrócony w stronę ry, z grubością od tyłu. */
        const W1 = (x0, z0, x1, z1, y0, y1, face) => { const w = Math.hypot(x1 - x0, z1 - z0); add(wall(w, y1 - y0, y0), mWall, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, face); };
        const S = 0, N = Math.PI, E = Math.PI / 2, Wt = -Math.PI / 2, H = 2.8, A = 6.2, B = 4.8;
        // sala: ściana z oknem (z=0), boczne, frontowa z drzwiami i szybą na korytarz
        W1(0, 0, 2.55, 0, 0, H, S);
        W1(3.95, 0, A, 0, 0, H, S);
        W1(2.55, 0, 3.95, 0, 0, 1.5, S);
        W1(2.55, 0, 3.95, 0, 2.25, H, S);
        W1(0, 0, 0, B, 0, H, E);
        W1(A, 0, A, B, 0, H, Wt);
        for (const [z, f] of [[B, N], [B + 0.16, S]]) {
            W1(0, z, 1.0, z, 0, H, f);
            W1(1.0, z, 3.0, z, 0, 1.0, f);
            W1(1.0, z, 3.0, z, 1.95, H, f);
            W1(3.0, z, 3.9, z, 0, H, f);
            W1(3.9, z, 4.8, z, 2.06, H, f);
            W1(4.8, z, A, z, 0, H, f);
        }
        // korytarz
        const cz = B + 0.16, C0 = -4, C1 = 12, CB = cz + 2.1;
        W1(C0, cz, 0, cz, 0, H, S);
        W1(A, cz, C1, cz, 0, H, S);
        W1(C0, CB, 8.2, CB, 0, H, N);
        W1(10.4, CB, C1, CB, 0, H, N);
        W1(8.2, CB, 10.4, CB, 2.25, H, N);
        const AB = CB + 1.9;
        W1(8.2, AB, 10.4, AB, 0, H, N);
        W1(8.2, CB, 8.2, AB, 0, H, E);
        W1(10.4, CB, 10.4, AB, 0, H, Wt);
        W1(C0, cz, C0, CB, 0, H, E);
        W1(C1, cz, C1, 5.46, 0, H, Wt);
        W1(C1, 6.56, C1, CB, 0, H, Wt);
        W1(C1, 5.46, C1, 6.56, 2.12, H, Wt);
        const fg = (w, d) => { const g = new THREE.PlaneGeometry(w, d), u = g.attributes.uv; for (let i = 0; i < u.count; i++)
            u.setXY(i, u.getX(i) * w / 2.4, u.getY(i) * d / 2.4); return g; };
        const mFl = mat({ map: floorTex, roughness: 0.42, envMapIntensity: 0.35 });
        add(fg(A, B), mFl, A / 2, 0, B / 2, 0, -Math.PI / 2);
        add(fg(C1 - C0, CB - B), mFl, (C0 + C1) / 2, 0, (B + CB) / 2, 0, -Math.PI / 2);
        add(fg(2.2, 1.9), mFl, 9.3, 0, CB + 0.95, 0, -Math.PI / 2);
        add(new THREE.BoxGeometry(2.4, 0.12, 2), mCeil, 9.3, H + 0.06, CB + 0.95);
        add(new THREE.BoxGeometry(A + 0.4, 0.12, B + 0.2), mCeil, A / 2, H + 0.06, B / 2);
        add(new THREE.BoxGeometry(C1 - C0, 0.12, 2.5), mCeil, (C0 + C1) / 2, H + 0.06, cz + 1.05);
        // bryła na zewnątrz, żeby słońce wpadało tylko oknem
        for (const [x, y, z, w, h, d] of [[-0.15, 1.4, B / 2, 0.2, 2.9, B + 0.4], [A + 0.15, 1.4, B / 2, 0.2, 2.9, B + 0.4], [1.27, 1.4, -0.15, 2.55, 2.9, 0.2], [5.08, 1.4, -0.15, 2.25, 2.9, 0.2], [3.25, 0.75, -0.15, 1.4, 1.5, 0.2], [3.25, 2.53, -0.15, 1.4, 0.55, 0.2]])
            add(new THREE.BoxGeometry(w, h, d), mCeil, x, y, z);
        // drobiazgi zbierane w jedną siatkę
        const L = [], b = (w, h, d, x, y, z, c, ry = 0, rx = 0) => L.push({ g: new THREE.BoxGeometry(w, h, d), c, m: M4(x, y, z, rx, ry) }), cy = (r, h, x, y, z, c, rx = 0, rz = 0, r2 = r) => L.push({ g: new THREE.CylinderGeometry(r, r2, h, 14), c, m: M4(x, y, z, rx, 0, rz) });
        const T = [], tb = (r, h, x, y, z, rx = 0, rz = 0, r2 = r) => T.push({ g: new THREE.CylinderGeometry(r, r2, h, 14), c: '#ffffff', m: M4(x, y, z, rx, 0, rz) });
        // okno: rama, parapet, krata
        for (const x of [2.58, 3.25, 3.92])
            b(0.06, 0.75, 0.05, x, 1.875, -0.12, '#e9e7df');
        for (const y of [1.53, 2.22])
            b(1.4, 0.06, 0.05, 3.25, y, -0.12, '#e9e7df');
        b(1.5, 0.035, 0.24, 3.25, 1.485, 0.04, '#c8c4b8');
        for (let i = 0; i < 9; i++)
            tb(0.009, 0.78, 2.62 + i * 0.157, 1.875, -0.03);
        for (const y of [1.7, 2.05])
            tb(0.009, 1.4, 3.25, y, -0.03, 0, Math.PI / 2);
        // kaloryfer
        for (let i = 0; i < 12; i++) {
            b(0.05, 0.52, 0.09, 2.78 + i * 0.085, 0.42, 0.11, '#d8d4c6');
        }
        tb(0.012, 1.3, 2.7, 0.75, 0.07);
        tb(0.012, 1.1, 3.25, 0.12, 0.07, 0, Math.PI / 2);
        // prycze: stalowa rama, materac, koc w kratę szpitalną, poduszka
        const blanket = ['#7a8a5c', '#6a7890', '#8a6a5a', '#7a7a80'];
        DetoxCenter.BEDS.forEach(([x, z], i) => {
            for (const sx of [-0.4, 0.4]) {
                for (const sz of [-0.92, 0.92])
                    tb(0.018, sz < 0 ? 0.8 : 0.62, x + sx, sz < 0 ? 0.4 : 0.31, z + sz);
                tb(0.016, 1.84, x + sx, 0.3, z, Math.PI / 2);
            }
            for (const [y, sz] of [[0.79, -0.92], [0.58, -0.92], [0.6, 0.92], [0.42, 0.92]])
                tb(0.014, 0.8, x, y, z + sz, 0, Math.PI / 2);
            b(0.8, 0.03, 1.82, x, 0.31, z, '#6a6e70');
            L.push({ g: new THREE.BoxGeometry(0.78, 0.13, 1.82, 1, 1, 1), c: '#b9b39c', m: M4(x, 0.385, z) });
            b(0.8, 0.02, 1.84, x, 0.33, z, '#8d8670');
            L.push({ g: new THREE.SphereGeometry(0.5, 18, 12), c: '#dedacb', m: M4(x, 0.485, z - 0.7, 0, 0, 0, 0.6, 0.13, 0.36) });
            if (i !== 0) {
                b(0.82, 0.03, 0.5, x, 0.465, z + 0.62, blanket[i]);
                b(0.82, 0.012, 0.05, x, 0.482, z + 0.44, '#d8d2bc');
                b(0.82, 0.012, 0.05, x, 0.482, z + 0.76, '#d8d2bc');
            }
            else {
                b(0.6, 0.075, 0.36, x, 0.49, z + 0.68, blanket[0]);
                b(0.602, 0.02, 0.362, x, 0.49, z + 0.68, '#d8d2bc');
            }
        });
        // kącik sanitarny za murkiem: stalowa toaleta i umywalka
        add(wall(1.2, 1.25), mWall, 5.6, 0.625, 3.3, N);
        add(wall(1.2, 1.25), mWall, 5.6, 0.625, 3.42, S);
        b(1.24, 0.05, 0.17, 5.6, 1.27, 3.36, '#c4bfae');
        b(0.03, 1.25, 0.12, 4.99, 0.625, 3.36, '#8fa08a');
        T.push({ g: new THREE.CylinderGeometry(0.2, 0.13, 0.4, 24), c: '#ffffff', m: M4(5.68, 0.2, 4.2, 0, 0, 0, 1, 1, 1.15) }, { g: new THREE.TorusGeometry(0.17, 0.03, 10, 28), c: '#ffffff', m: M4(5.68, 0.41, 4.2, Math.PI / 2, 0, 0, 1, 1.15, 1) }, { g: new THREE.BoxGeometry(0.36, 0.5, 0.16), c: '#ffffff', m: M4(6.1, 0.62, 4.2, 0, Math.PI / 2) });
        cy(0.15, 0.02, 5.68, 0.33, 4.2, '#22282a');
        cy(0.05, 0.1, 5.2, 0.75, 4.62, '#f0eee6', 0, Math.PI / 2);
        T.push({ g: new THREE.SphereGeometry(0.2, 24, 12, 0, 6.3, 1.57, 1.57), c: '#ffffff', m: M4(5.98, 0.86, 2.85, 0, 0, 0, 1, 0.7, 1.1) }, { g: new THREE.TorusGeometry(0.2, 0.014, 8, 28), c: '#ffffff', m: M4(5.98, 0.86, 2.85, Math.PI / 2, 0, 0, 1, 1.1, 1) });
        tb(0.012, 0.2, 6.12, 0.96, 2.85);
        tb(0.012, 0.14, 6.06, 1.05, 2.85, 0, Math.PI / 2);
        T.push({ g: new THREE.PlaneGeometry(0.4, 0.5), c: '#ffffff', m: M4(6.19, 1.5, 2.85, 0, -Math.PI / 2) });
        // drzwi: stalowa blacha, wizjer z szybką, zamek, ościeżnica
        const dr = this.door = new THREE.Group();
        dr.position.set(4.8, 0, B + 0.08);
        root.add(dr);
        const dL = [], db = (w, h, d, x, y, z, c) => dL.push({ g: new THREE.BoxGeometry(w, h, d), c, m: M4(x, y, z) });
        db(0.88, 1.35, 0.055, -0.45, 0.68, 0, '#6d8078');
        db(0.88, 0.33, 0.055, -0.45, 1.87, 0, '#6d8078');
        db(0.27, 0.36, 0.055, -0.145, 1.53, 0, '#6d8078');
        db(0.27, 0.36, 0.055, -0.755, 1.53, 0, '#6d8078');
        for (const z of [-0.032, 0.032]) {
            for (const y of [0.32, 0.95])
                db(0.72, 0.03, 0.012, -0.45, y, z, '#5b6c65');
            db(0.4, 0.03, 0.02, -0.45, 1.35, z, '#4c5a55');
            db(0.4, 0.03, 0.02, -0.45, 1.71, z, '#4c5a55');
            db(0.1, 0.24, 0.02, -0.8, 1.02, z, '#a8adb0');
            db(0.14, 0.022, 0.03, -0.75, 1.08, z * 1.7, '#d4d8da');
            db(0.028, 0.045, 0.012, -0.8, 0.96, z * 1.5, '#1a1c1e');
            db(0.24, 0.05, 0.04, -0.76, 1.24, z * 1.3, '#8d9396');
        }
        const dm = new THREE.Mesh(mergeGeo(dL), mat({ vertexColors: true, roughness: 0.45, metalness: 0.25, envMapIntensity: 0.4 }));
        dm.castShadow = dm.receiveShadow = true;
        dr.add(dm);
        const glass = new THREE.MeshStandardMaterial({ color: 0xbfd0cc, roughness: 0.12, transparent: true, opacity: 0.16, envMapIntensity: 0.5, side: 2 }), wire = tex(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.strokeStyle = 'rgba(70,78,76,.75)'; x.lineWidth = 2.2; for (let i = 0; i <= 8; i++) {
            x.beginPath();
            x.moveTo(i * 32, 0);
            x.lineTo(i * 32, 256);
            x.moveTo(0, i * 32);
            x.lineTo(256, i * 32);
            x.stroke();
        } }, 8, 4), mWire = mat({ map: wire, transparent: true, side: 2 });
        const v = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), glass);
        v.position.set(-0.45, 1.53, 0);
        dr.add(v);
        add(new THREE.PlaneGeometry(2, 0.95), glass, 2, 1.475, B + 0.08, 0, 0, false);
        add(new THREE.PlaneGeometry(2, 0.95), mWire, 2, 1.475, B + 0.085, 0, 0, false);
        for (const x of [1.0, 2.0, 3.0])
            b(0.05, 0.95, 0.18, x, 1.475, B + 0.08, '#7d8c84');
        for (const y of [1.0, 1.95])
            b(2.05, 0.05, 0.2, 2, y, B + 0.08, '#7d8c84');
        for (const x of [3.87, 4.83])
            b(0.06, 2.1, 0.22, x, 1.05, B + 0.08, '#5b6c65');
        b(1.02, 0.06, 0.22, 4.35, 2.09, B + 0.08, '#5b6c65');
        // kamera w rogu
        b(0.05, 0.05, 0.14, 0.1, 2.62, 0.1, '#d8d8d2', 0.78);
        L.push({ g: new THREE.BoxGeometry(0.09, 0.085, 0.2), c: '#e4e4de', m: M4(0.2, 2.56, 0.2, 0.5, 0.78) }, { g: new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), c: '#101214', m: M4(0.28, 2.51, 0.28, 2.07, 0.78, 0) });
        this.led = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff2010, emissiveIntensity: 6 }));
        this.led.position.set(0.24, 2.6, 0.27);
        root.add(this.led);
        // jarzeniówki
        this.tube = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf0fff6, emissiveIntensity: 3.2 });
        const t2 = this.tube.clone();
        for (const [x, z, m] of [[3.1, 2.3, this.tube], [-1.5, cz + 1, t2], [4.3, cz + 1, t2], [9.6, cz + 1, t2]]) {
            b(1.3, 0.05, 0.2, x, 2.77, z, '#eeeee8');
            for (const q of [-0.05, 0.05]) {
                const u = add(new THREE.CylinderGeometry(0.014, 0.014, 1.2, 10), m, x, 2.735, z + q, 0, 0, false);
                u.rotation.set(0, 0, Math.PI / 2);
            }
        }
        // korytarz: ławka, drzwi sąsiednie, dyżurka, gabloty, zegar
        for (const [x, z, s] of [[-2.2, cz + 0.02, 1], [7.6, cz + 0.02, 1], [-1.4, CB - 0.02, -1], [3.6, CB - 0.02, -1]]) {
            b(0.92, 2.06, 0.04, x, 1.03, z, s > 0 ? '#6d8078' : '#b9a47e');
            b(1.02, 0.06, 0.06, x, 2.09, z, '#5b6c65');
            b(0.12, 0.03, 0.05, x + 0.34, 1.05, z + s * 0.03, '#c9ced0');
            if (s > 0)
                b(0.4, 0.3, 0.05, x, 1.55, z, '#26302e');
        }
        b(1.7, 0.05, 0.4, 0.9, 0.46, CB - 0.28, '#9a7a4e');
        b(1.7, 0.28, 0.04, 0.9, 0.78, CB - 0.09, '#9a7a4e');
        for (const x of [0.2, 1.6]) {
            tb(0.018, 0.45, x, 0.225, CB - 0.42);
            tb(0.018, 0.9, x, 0.45, CB - 0.1);
        }
        // rejestracja we wnęce: lada równo ze ścianą, korytarz zostaje wolny na całej szerokości
        b(2.16, 1.0, 0.42, 9.3, 0.5, CB + 0.05, '#a98d62');
        b(2.18, 0.045, 0.56, 9.3, 1.02, CB + 0.03, '#ddd6c2');
        b(2.16, 0.09, 0.44, 9.3, 0.045, CB + 0.05, '#5d5140');
        for (let i = 0; i < 4; i++)
            b(0.46, 0.72, 0.02, 8.52 + i * 0.52, 0.54, CB - 0.165, '#b99c70');
        for (const x of [8.24, 10.36])
            b(0.07, 2.25, 0.2, x, 1.125, CB, '#5b6c65');
        b(2.2, 0.07, 0.2, 9.3, 2.24, CB, '#5b6c65');
        b(0.5, 0.32, 0.035, 10.02, 1.33, CB + 0.14, '#23262a', 0.35);
        b(0.06, 0.14, 0.05, 10.02, 1.11, CB + 0.16, '#2c2f33');
        b(0.24, 0.02, 0.16, 10.0, 1.055, CB + 0.18, '#2c2f33', 0.35);
        b(0.23, 0.008, 0.32, 9.25, 1.047, CB - 0.05, '#f6f3e8', 0.08);
        cy(0.006, 0.14, 9.42, 1.055, CB - 0.06, '#1f3f8f', Math.PI / 2, 0.5);
        b(0.07, 0.05, 0.05, 9.66, 1.068, CB + 0.02, '#7a2a24');
        cy(0.018, 0.07, 9.66, 1.12, CB + 0.02, '#2a2a2c');
        cy(0.045, 0.03, 9.86, 1.06, CB - 0.1, '#c9a23a');
        cy(0.01, 0.02, 9.86, 1.085, CB - 0.1, '#e8d9a0');
        // koszyk z rzeczami: pasek, sznurowadła, klucze
        b(0.42, 0.012, 0.3, 8.72, 1.05, CB, '#3f6f8f');
        for (const q of [-1, 1]) {
            b(0.42, 0.12, 0.012, 8.72, 1.105, CB + q * 0.15, '#4d82a6');
            b(0.012, 0.12, 0.3, 8.72 + q * 0.21, 1.105, CB, '#4d82a6');
        }
        L.push({ g: new THREE.TorusGeometry(0.075, 0.016, 8, 22), c: '#4a2f1c', m: M4(8.64, 1.075, CB + 0.02, Math.PI / 2) }, { g: new THREE.TorusGeometry(0.05, 0.005, 6, 18), c: '#e8e4d8', m: M4(8.82, 1.07, CB - 0.05, Math.PI / 2) }, { g: new THREE.TorusGeometry(0.035, 0.005, 6, 16), c: '#e8e4d8', m: M4(8.84, 1.075, CB + 0.05, 1.3) });
        // zaplecze: regał z segregatorami i szafki depozytowe
        b(1.0, 0.03, 0.3, 8.78, 1.25, AB - 0.17, '#c9b58c');
        b(1.0, 0.03, 0.3, 8.78, 1.68, AB - 0.17, '#c9b58c');
        for (let k = 0; k < 2; k++)
            for (let i = 0; i < 11; i++)
                b(0.07, 0.31, 0.24, 8.35 + i * 0.085, 1.425 + k * 0.43, AB - 0.17, ['#3a5a7a', '#7a3a32', '#3f6a4a', '#8a7a4a', '#4a4a52'][(i * 3 + k * 2) % 5]);
        for (let i = 0; i < 4; i++)
            for (let k = 0; k < 6; k++) {
                b(0.235, 0.27, 0.3, 9.48 + i * 0.245, 0.55 + k * 0.28, AB - 0.16, '#8d9a96');
                b(0.215, 0.25, 0.012, 9.48 + i * 0.245, 0.55 + k * 0.28, AB - 0.316, '#a9b6b1');
                b(0.02, 0.035, 0.012, 9.55 + i * 0.245, 0.54 + k * 0.28, AB - 0.326, '#3a4042');
            }
        cy(0.13, 0.03, 9.3, 2.35, AB - 0.02, '#f2f0e6', Math.PI / 2);
        b(0.012, 0.08, 0.01, 9.3, 2.38, AB - 0.04, '#1a1c1e');
        b(0.055, 0.012, 0.01, 9.325, 2.35, AB - 0.04, '#1a1c1e');
        // żółta linia prowadząca do wyjścia
        b(7.6, 0.004, 0.07, 8.1, 0.003, 5.32, '#e0b423');
        b(0.18, 0.5, 0.18, -3.6, 1.0, CB - 0.12, '#b8281e');
        const sg = (t, w, h, bg, fgc, x, y, z, ry, o = {}) => { const m = sign(t, w, h, bg, fgc, o); m.material.envMapIntensity = 0.25; m.position.set(x, y, z); m.rotation.y = ry; root.add(m); };
        sg(['REGULAMIN SALI', '1. Leżymy.', '2. Nie śpiewamy.', '3. Bis też nie.', '4. Kaloryfer nie jest telefonem.'], 0.62, 0.8, '#f4f1e2', '#23303a', A - 0.02, 1.72, 1.9, Wt);
        sg('SALA 2', 0.34, 0.13, '#2f4a5a', '#fff', 3.72, 1.8, cz + 0.02, S);
        sg(['IZBA WYTRZEŹWIEŃ', 'Piła'], 1.5, 0.42, '#2f4a5a', '#fff', 5.6, 2.35, CB - 0.02, N, { big: 1 });
        sg(['PROSZĘ NIE PUKAĆ', 'I TAK SŁYSZYMY'], 0.6, 0.22, '#fff6c8', '#3a2a1a', 6.6, 1.6, cz + 0.02, S);
        sg('WYJŚCIE', 0.6, 0.2, '#1f7a4a', '#fff', C1 - 0.03, 2.35, cz + 1.05, Wt, { glow: 1 });
        sg(['TU BYŁ RYSIEK', 'i tu też'], 0.42, 0.2, '#94a58f', '#4a5548', 0.012, 1.12, 2.55, E);
        sg('REJESTRACJA I DEPOZYT', 1.7, 0.26, '#2f4a5a', '#fff', 9.3, 2.5, CB - 0.02, N);
        sg(['WYPISY', 'od świtu do skutku'], 0.4, 0.22, '#fff6c8', '#3a2a1a', 10.6, 1.62, CB - 0.02, N);
        for (const z of [5.44, 6.58])
            b(0.2, 2.12, 0.06, C1, 1.06, z, '#5b6c65');
        b(0.2, 0.06, 1.2, C1, 2.13, 6.01, '#5b6c65');
        b(0.5, 0.012, 1.0, C1 - 0.42, 0.006, 6.01, '#3d3a34');
        this.buildOutside(add, mat, tex, sg);
        const detail = new THREE.Mesh(mergeGeo(L), mVC);
        detail.castShadow = detail.receiveShadow = true;
        root.add(detail);
        const steel = new THREE.Mesh(mergeGeo(T), mSteel);
        steel.castShadow = steel.receiveShadow = true;
        root.add(steel);
        // widok za oknem: podwórko, mur, garaże, blok
        const yard = mat({ color: 0x77756c, envMapIntensity: 0.8 });
        add(new THREE.PlaneGeometry(90, 60), yard, 3, -0.02, -31, 0, -Math.PI / 2, false);
        const block = tex(1024, 512, (x) => { x.fillStyle = '#c9bfa6'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#d89a5a'; x.fillRect(0, 0, 90, 512); x.fillRect(480, 0, 60, 512); for (let i = 0; i < 12; i++)
            for (let j = 0; j < 5; j++) {
                x.fillStyle = (i * 7 + j * 5) % 6 === 0 ? '#ffd890' : '#4a5560';
                x.fillRect(24 + i * 84, 30 + j * 98, 44, 52);
                x.strokeStyle = '#efece2';
                x.lineWidth = 5;
                x.strokeRect(24 + i * 84, 30 + j * 98, 44, 52);
            } });
        add(new THREE.BoxGeometry(40, 15, 10), [yard, yard, yard, yard, mat({ map: block, envMapIntensity: 0.9 }), yard], 0, 7.4, -38, 0, 0, false);
        add(new THREE.BoxGeometry(50, 2.3, 0.2), mat({ color: 0xa8a296, envMapIntensity: 0.9 }), 3, 1.1, -13, 0, 0, false);
        for (let i = 0; i < 3; i++)
            add(new THREE.BoxGeometry(3, 2.5, 4), mat({ color: [0x6a7a6a, 0x8a5a4a, 0x5a6a7a][i], envMapIntensity: 0.9 }), -2 + i * 3.2, 1.25, -10, 0, 0, false);
        // kolizje
        const X = (x) => this.X(x), Z = (z) => this.Z(z), seg = (a, c, d, f) => addSeg(X(a), Z(c), X(d), Z(f)), rect = (x, z, w, d) => { const a = w / 2, c = d / 2; seg(x - a, z - c, x + a, z - c); seg(x + a, z - c, x + a, z + c); seg(x + a, z + c, x - a, z + c); seg(x - a, z + c, x - a, z - c); };
        seg(0, 0, A, 0);
        seg(A, 0, A, B);
        seg(0, 0, 0, B);
        seg(0, B, 3.9, B);
        seg(4.8, B, A, B);
        this.doorSeg = [seg(3.9, B, 4.8, B)];
        seg(5, 3.36, A, 3.36);
        DetoxCenter.BEDS.forEach(([x, z]) => rect(x, z, 0.78, 1.8));
        rect(5.75, 4.2, 0.4, 0.45);
        rect(3.25, 0.12, 1.1, 0.16);
        // ludzie
        const { G } = this.e;
        const mk = (o) => { const n = G.mk(o.look, { ...o, v: 1.1, vill: 0, det: 1 }); return n; };
        this.people = RESIDENTS.map(mk);
        this.staff = STAFF.map(mk);
        this.staff.forEach(n => n.cop = 1);
    }
    /** Drzwi wyjściowe i to, co za nimi: podjazd, płot, ulica i bus do domu. */
    buildOutside(add, mat, tex, sg) {
        const g = this.exit = new THREE.Group();
        g.position.set(12, 0, 6.56);
        this.root.add(g);
        const L = [], b = (w, h, d, x, y, z, c) => L.push({ g: new THREE.BoxGeometry(w, h, d), c, m: M4(x, y, z) });
        b(0.05, 0.95, 1.08, 0, 0.5, -0.55, '#3f5f56');
        for (const z of [-0.07, -1.03])
            b(0.05, 1.12, 0.12, 0, 1.53, z, '#3f5f56');
        b(0.05, 0.12, 1.08, 0, 2.03, -0.55, '#3f5f56');
        for (const x of [-0.05, 0.05]) {
            b(0.03, 0.05, 0.86, x, 1.02, -0.55, '#c9ced0');
            b(0.02, 0.16, 1.0, x * 0.6, 0.12, -0.55, '#a8adb0');
        }
        const m = new THREE.Mesh(mergeGeo(L), mat({ vertexColors: true, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.4 }));
        m.castShadow = m.receiveShadow = true;
        g.add(m);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.0), new THREE.MeshStandardMaterial({ color: 0xcfe0dc, roughness: 0.15, transparent: true, opacity: 0.22, side: 2 }));
        gl.position.set(0, 1.48, -0.55);
        gl.rotation.y = Math.PI / 2;
        g.add(gl);
        const pave = tex(512, 512, (x) => { x.fillStyle = '#8f8b82'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++)
            for (let j = 0; j < 4; j++) {
                const q = 128 + ((i * 37 + j * 71) % 9) * 4;
                x.fillStyle = `rgb(${q},${q - 3},${q - 10})`;
                x.fillRect((j * 128 + (i % 2) * 64) % 512 + 2, i * 64 + 2, 124, 60);
            } }, 9, 9), pl = (w, d, x, y, z, o) => add(new THREE.PlaneGeometry(w, d), mat({ envMapIntensity: 0.8, roughness: 0.95, ...o }), x, y, z, 0, -Math.PI / 2, false), bx = (w, h, d, x, y, z, c, o = {}) => add(new THREE.BoxGeometry(w, h, d), mat({ color: c, envMapIntensity: 0.8, ...o }), x, y, z);
        pl(9, 30, 16.6, -0.015, 6, { map: pave });
        pl(8, 60, 25.1, -0.05, 6, { color: 0x55565a });
        pl(40, 60, 49, -0.03, 6, { color: 0x6f7d4a });
        bx(0.16, 0.12, 60, 21.1, -0.03, 6, 0xb5b1a6);
        // daszek nad drzwiami, elewacja, ławka, płot z otwartą bramą
        bx(1.5, 0.08, 1.9, 12.9, 2.42, 6.01, 0x5b6c65);
        bx(0.2, 3.4, 8, 12.16, 1.7, 1.4, 0xc9bfa6);
        bx(0.2, 3.4, 8, 12.16, 1.7, 10.62, 0xc9bfa6);
        bx(0.2, 1.1, 1.24, 12.16, 2.75, 6.01, 0xc9bfa6);
        for (let k = -4; k < 7; k++) {
            if (k === 1 || k === 2)
                continue;
            bx(0.08, 1.35, 0.08, 20.3, 0.67, k * 2 + 1.6, 0x5a6a62);
            bx(0.03, 0.05, 2, 20.3, 1.2, k * 2 + 2.6, 0x5a6a62);
            bx(0.03, 0.05, 2, 20.3, 0.3, k * 2 + 2.6, 0x5a6a62);
            for (let i = 1; i < 10; i++)
                bx(0.02, 1.0, 0.02, 20.3, 0.72, k * 2 + 1.6 + i * 0.2, 0x5a6a62);
        }
        bx(0.45, 0.06, 1.7, 13.2, 0.45, 9.2, 0x9a7a4e);
        for (const z of [8.5, 9.9])
            bx(0.4, 0.45, 0.06, 13.2, 0.22, z, 0x4a4f4c);
        sg(['IZBA WYTRZEŹWIEŃ W PILE', 'zapraszamy, ale nie nalegamy'], 1.7, 0.42, '#2f4a5a', '#fff', 20.2, 1.75, 1.7, -Math.PI / 2);
        const block = tex(1024, 512, (x) => { x.fillStyle = '#cfc4a8'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#7fa0a8'; x.fillRect(0, 0, 1024, 40); for (let i = 0; i < 12; i++)
            for (let j = 0; j < 5; j++) {
                x.fillStyle = (i * 5 + j * 3) % 7 === 0 ? '#ffd890' : '#46525e';
                x.fillRect(24 + i * 84, 56 + j * 92, 44, 50);
                x.strokeStyle = '#efece2';
                x.lineWidth = 5;
                x.strokeRect(24 + i * 84, 56 + j * 92, 44, 50);
            } });
        const w = mat({ color: 0xbdb29a, envMapIntensity: 0.9 });
        add(new THREE.BoxGeometry(10, 15, 44), [w, mat({ map: block, envMapIntensity: 0.9 }), w, w, w, w], 47, 7.4, 2, 0, 0, false);
        for (const [z, h] of [[-6, 5], [-1, 6], [14, 5.5], [19, 6.5]]) {
            const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, h * 0.5, 8), mat({ color: 0x5e4d40 }));
            t.position.set(33, h * 0.25, z);
            this.root.add(t);
            const c = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.3, 2), mat({ color: 0x4f6b34, roughness: 1, envMapIntensity: 0.7 }));
            c.position.set(33, h * 0.68, z);
            c.scale.y = 1.2;
            c.castShadow = true;
            this.root.add(c);
        }
        const bus = car(0xe8e4d6, 'busos');
        bus.position.set(23, -0.05, 6.4);
        bus.rotation.y = Math.PI / 2;
        this.root.add(bus);
        sg('STARA ŁUBIANKA', 1.3, 0.24, '#14181c', '#ffb82e', 21.95, 1.78, 6.6, -Math.PI / 2, { glow: 1 });
        bx(0.06, 2.6, 0.06, 20.75, 1.3, 9.2, 0x9aa0a0);
        sg(['PKS', 'kiedyś przyjedzie'], 0.62, 0.42, '#1f5fa8', '#fff', 20.7, 2.4, 9.2, -Math.PI / 2);
    }
    // ---------- przyjęcie i powrót po odświeżeniu ----------
    /** Zakłada kartę pobytu. Od tej chwili stan jest w zapisie gry. */
    book(reason) {
        const s = this.e.G.S, r = this.sys.rec;
        s.det = DetentionTimer.create(reason, s.pro || 0, Math.max(1, r.arrests));
        s.det.who = RESIDENTS.map(p => p.id).filter(i => i !== 'heniek').sort(() => Math.random() - 0.5).slice(0, 2).concat(Math.random() < 0.7 ? ['heniek'] : []);
    }
    transport() {
        const { G } = this.e, k = ['ziolo', 'kometa', 'krasnale', 'torba'].filter(i => G.has(i)), s = G.S;
        this.e.G.fade(this.d.nr > 1 ? 'Piła. Znajoma brama, znajomy korytarz, znajome „o, to znowu pan”.' : 'Droga do Piły. Las, światła, radio gra coś wesołego. Tylko ty nie śpiewasz.', () => {
            k.forEach(x => G.take(x, s.inv[x]));
            if (k.includes('torba') && s.q.przemyt) {
                delete s.q.przemyt;
                G.rel('slawek', -15);
            }
            if (k.length)
                setTimeout(() => G.toast('Kontrabanda została w depozycie. Na zawsze', 'box'), 2600);
            s.trp = null;
            this.enter(true);
        });
    }
    resume() { this.enter(false); }
    enter(fresh) {
        if (!this.built)
            this.build();
        const { G, P } = this.e, s = G.S;
        this.sys.state = 'off';
        this.sys.car.visible = false;
        this.inside = true;
        fun.bub.forEach((b) => { b.t = 0; });
        this.timer = new DetentionTimer(this.d);
        this.rest = 'none';
        if (this.out)
            this.out.off();
        this.out = null;
        this.open = 0;
        this.exitOpen = 0;
        this.t = 0;
        this.doorSeg.forEach(q => q.off = false);
        P.cell = 1;
        P.x = this.X(3.4);
        P.z = this.Z(3.5);
        P.yaw = 0.35;
        P.pit = -0.05;
        P.y = 0;
        P.third = false;
        this.e.me().visible = false;
        document.body.classList.remove('cin', 'arr');
        document.body.classList.add('det');
        this.root.visible = true;
        s.pol.cd = s.t;
        this.chatT = polRnd2(POLICE_CFG.detention.chatEvery);
        this.ambT = 5;
        this.patrolT = 12;
        this.saveT = 3;
        let b = 1;
        this.people.forEach(n => {
            const on = this.d.who.includes(n.id);
            this.show(n, on);
            if (!on)
                return;
            const B = DetoxCenter.BEDS[b++];
            n.bed = B;
            n.home = 1;
            n.path = null;
            this.settle(n);
        });
        this.staff.forEach((n, i) => { this.show(n, true); n.g.position.set(this.X(i ? 9.25 : 4.4), 0, this.Z(i ? 7.72 : 5.7)); n.g.pose = i ? 'phone' : 'idle'; n.g.rotation.y = Math.PI; n.go = null; });
        this.e.env();
        this.e.save(1);
        UI.detBegin();
        if (fresh)
            setTimeout(() => {
                if (!this.inside || !this.d)
                    return;
                const n = this.staff[0], tx = PoliceDialogue.pick(this.d.nr > 1 ? 'staffAgain' : 'staffIn');
                this.e.setTalk(n);
                G.voice(n, tx);
                G.dlg(n, tx, [{ t: 'Ile to potrwa?', f: () => { G.close(); this.sayTime(n); } }, { t: 'Dobranoc państwu.', ic: 'bed', f: G.close }]);
            }, 1900);
        else
            G.toast('Wróciłeś tam, gdzie skończyłeś. Zostało ' + this.timer.text, 'clock');
    }
    sayTime(n) { const { G } = this.e, t = PoliceDialogue.pick('staffTime', this.timer.text); this.e.setTalk(n); G.voice(n, t); G.dlg(n, t, [{ t: 'Rozumiem.', f: G.close }, { t: 'Dostanę coś do picia?', ic: 'prag', f: () => { G.S.st.prag += 25; const w = PoliceDialogue.pick('staffWater'); G.voice(n, w); G.dlg(n, w, [{ t: 'Dziękuję.', f: G.close }]); } }]); }
    show(n, on) { n.on = on; n.g.visible = on; const ex = this.e.G.ex, i = ex.indexOf(n); if (on && i < 0)
        ex.push(n); if (!on && i >= 0)
        ex.splice(i, 1); }
    settle(n) {
        const [x, z] = n.bed;
        n.home = 1;
        n.path = null;
        n.vx = n.vz = 0;
        n.pose = n.g.pose = n.sp || (n.pose === 'lie' ? 'lie' : 'sit');
        n.sp = n.pose;
        if (n.pose === 'lie') {
            n.g.position.set(this.X(x), 0.36, this.Z(z - 0.05));
            n.g.rotation.y = 0;
        }
        else {
            const s = x > 3 ? -1 : 1;
            n.g.position.set(this.X(x + s * 0.2), 0, this.Z(z + 0.25));
            n.g.rotation.y = s * Math.PI / 2;
        }
    }
    /** Sprząta po izbie, gdy gra zaczyna się poza nią. */
    leave() { if (this.out)
        this.out.off(); this.out = null; this.inside = false; this.timer = null; this.e.P.cell = 0; document.body.classList.remove('det'); if (this.built) {
        this.people.concat(this.staff).forEach(n => this.show(n, false));
        this.root.visible = false;
    } UI.detEnd(); }
    // ---------- pobyt ----------
    update(dt) {
        const { G } = this.e, s = G.S, tm = this.timer, m = this.e.modal();
        this.t += dt;
        this.led.material.emissiveIntensity = this.t % 1.6 < 0.8 ? 6 : 0.3;
        this.lamp = Math.random() < dt * 0.12 ? 0.25 : Math.min(1, this.lamp + dt * 6);
        this.tube.emissiveIntensity = 3.2 * this.lamp;
        this.door.rotation.y = -this.open * 1.75;
        this.exit.rotation.y = -this.exitOpen * 1.7;
        this.staffTick(dt, m);
        this.peopleTick(dt, m);
        if (this.out) {
            this.releaseTick(dt);
            return;
        }
        if (m)
            return;
        if (this.rest !== 'none' && this.e.input() > 0.35)
            this.stand();
        tm.rate = POLICE_CFG.detention.rate[this.rest === 'sleep' ? 'sleep' : this.rest === 'sit' ? 'sit' : 'stand'];
        const h = tm.update(dt);
        if (h > 0) {
            this.e.tick(h, 1, { in: 1, sleep: this.rest === 'sleep' ? 1 : 0 });
            s.t += h * 60;
            if (s.fuc)
                s.fuc.end += h * 60;
            this.e.newday();
            s.pro = Math.min(s.pro || 0, tm.promile);
            if (this.rest === 'sleep')
                s.st.ener = Math.min(100, s.st.ener + h * 11);
            s.kac = Math.max(s.kac || 0, 2);
            for (const [k, v] of [['glod', 22], ['prag', 25], ['zdr', 25], ['cie', 60], ['nas', 12], ['ener', 15]])
                s.st[k] = Math.max(v, s.st[k]);
            this.e.clamp();
        }
        if (this.rest === 'sleep' && (this.dreamT -= dt) < 0) {
            this.dreamT = polRnd(6, 9);
            G.toast(PoliceDialogue.pick('dream'), 'moon');
        }
        if ((this.saveT -= dt) < 0) {
            this.saveT = 3;
            this.e.save(1);
        }
        UI.det(tm.text, tm.progress, tm.rate, this.rest);
        if (tm.finished)
            this.release();
    }
    staffTick(dt, m) {
        const [z, i] = this.staff;
        if (this.out) {
            this.escort(dt, z, i);
            return;
        }
        // Zdzisław chodzi korytarzem i zagląda przez szybę
        let v = 0;
        this.patrolT -= dt;
        if (!z.go && this.patrolT < 0) {
            z.go = [polRnd(-3, 8.4), polRnd(5.5, 6.3)];
            if (Math.random() < 0.45)
                z.go = [2.1, 5.35];
        }
        if (z.go && !(m && this.talkN === z)) {
            const p = z.g.position, dx = this.X(z.go[0]) - p.x, dz = this.Z(z.go[1]) - p.z, d = Math.hypot(dx, dz);
            if (d < 0.15) {
                const win = z.go[0] === 2.1;
                z.go = null;
                this.patrolT = polRnd(5, 13);
                if (win && !m) {
                    z.watch = 4;
                    fun.say(z, PoliceDialogue.pick('staffLook'));
                }
            }
            else {
                v = 0.95;
                p.x += dx / d * v * dt;
                p.z += dz / d * v * dt;
                this.e.turn(z.g, Math.atan2(dx, dz), dt * 5);
            }
        }
        if (!v) {
            z.g.pose = 'pockets';
            this.e.turn(z.g, z.watch > 0 || m && this.talkN === z ? Math.atan2(this.e.P.x - z.g.position.x, this.e.P.z - z.g.position.z) : Math.PI, dt * 4);
            z.watch = (z.watch || 0) - dt;
        }
        animate(z.g, dt, v, this.e.T());
        animate(i.g, dt, 0, this.e.T());
    }
    peopleTick(dt, m) {
        const { G, P } = this.e, T = this.e.T(), on = this.people.filter(n => n.on);
        on.forEach(n => {
            const p = n.g.position, d = Math.hypot(p.x - P.x, p.z - P.z);
            let v = 0;
            if (n === this.visitor) { // ktoś wstaje i podchodzi pogadać
                if (!m) {
                    n.path = d > 1.15 ? [[P.x, P.z]] : null;
                    v = this.e.step(n, dt, d > 1.15 ? 1.05 : 0, 1);
                    if (d < 1.45) {
                        n.path = null;
                        this.visitor = null;
                        n.back = 1;
                        this.approach(n);
                    }
                    else if ((n.vt = (n.vt || 0) + dt) > 9) {
                        this.visitor = null;
                        n.back = 1;
                    }
                }
                n.g.pose = 'idle';
                n.pose = 'idle';
            }
            else if (n.back && !m) {
                const tx = this.X(n.bed[0] + (n.bed[0] > 3 ? -0.62 : 0.62)), tz = this.Z(n.bed[1] + 0.25), q = Math.hypot(tx - p.x, tz - p.z);
                n.path = [[tx, tz]];
                v = this.e.step(n, dt, 1, 1);
                n.bt = (n.bt || 0) + dt;
                if (q < 0.35 || n.bt > 8) {
                    n.back = 0;
                    n.bt = 0;
                    this.settle(n);
                }
            }
            if (!n.home && d < 3 && !v)
                this.e.turn(n.g, Math.atan2(P.x - p.x, P.z - p.z), dt * 5);
            if (n.home && n.pose === 'sit') {
                let a = Math.atan2(P.x - p.x, P.z - p.z) - n.g.rotation.y;
                a = ((a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI;
                n.g.look = Math.abs(a) < 1.3 && d < 4 ? a : null;
            }
            n.g.sleep = n.pose === 'lie' ? 1 : 0;
            animate(n.g, dt, v, T);
            if (n.pose === 'lie')
                n.g.position.y = 0.36 + Math.sin(T * 1.3) * 0.004;
        });
        if (m || this.out)
            return;
        if ((this.ambT -= dt) < 0) {
            this.ambT = polRnd(7, 14);
            const n = on[Math.random() * on.length | 0];
            if (n && n !== this.visitor)
                fun.say(n, n.amb[Math.random() * n.amb.length | 0]);
        }
        if (this.rest !== 'sleep' && (this.chatT -= dt) < 0) {
            this.chatT = polRnd2(POLICE_CFG.detention.chatEvery);
            const l = on.filter(n => n.home && n.ask.length);
            const n = l[Math.random() * l.length | 0];
            if (n) {
                this.visitor = n;
                n.home = 0;
                n.vt = 0;
                const x = n.bed[0];
                n.g.position.set(this.X(x + (x > 3 ? -0.62 : 0.62)), 0, this.Z(n.bed[1] + 0.25));
                G.crowd('hi', 0);
                fun.say(n, 'Ej, mogę o coś zapytać?');
            }
        }
    }
    speak(n, text, o) { this.talkN = n; this.e.setTalk(n); this.e.G.voice(n, text); this.e.G.dlg(n, text, o); }
    /** Współlokator sam zaczyna rozmowę. */
    approach(n) {
        const { G } = this.e, q = n.ask[(n.qi = ((n.qi ?? -1) + 1)) % n.ask.length], S = G.S;
        this.speak(n, q[0], q[1].map(([t, a]) => ({ t, f: () => { S.st.nas += 5; G.xp(5); this.speak(n, a, [{ t: 'No widzisz.', f: G.close }, { t: 'Pogadajmy jeszcze.', ic: 'chat', f: () => this.talk(n) }]); } })).concat([{ t: 'Nie teraz, głowa mi pęka.', f: G.close }]));
    }
    talk(n, text) {
        const { G } = this.e, d = this.d, S = G.S, sleep = n.sp === 'lie';
        const free = n.top.filter((t) => !d.asked.includes(t.id)).slice(0, 3);
        const o = free.map(t => ({ t: t.q, f: () => { d.asked.push(t.id); S.st.nas += 4; G.xp(4); const back = { t: sleep ? 'Dobranoc, Heniek.' : 'Pogadajmy o czymś innym.', ic: 'chat', f: () => sleep ? G.close() : this.talk(n, 'Pytaj. I tak nigdzie się nie wybieram.') }; this.speak(n, t.a, [...(t.r || []).map(([q, a]) => ({ t: q, f: () => { S.st.nas += 4; this.speak(n, a, [back, { t: 'Idę się przejść. Trzy metry w tę i z powrotem.', f: G.close }]); } })), back]); } }));
        if (!sleep) {
            if (G.has('fajka'))
                o.push({ t: 'Mam fajkę w depozycie. Jak wyjdziemy, to się podzielę.', ic: 'cig', f: () => { S.st.nas += 5; this.speak(n, 'Złoty człowiek. Zapamiętam. To znaczy postaram się, bo z pamięcią mam tu różnie.', [{ t: 'Umowa.', f: G.close }]); } });
            o.push({ t: 'Zagramy w marynarza o czas?', ic: 'dice', f: () => this.marynarz(n) });
        }
        o.push({ t: sleep ? 'Niech śpi.' : 'Dobra, odpoczywaj.', f: G.close });
        this.speak(n, text || n.hi[(n.hc = (n.hc ?? -1) + 1) % n.hi.length], o);
    }
    /** Marynarz: wygrany nakręca zegar opowieścią, przegrany oddaje poduszkę. */
    marynarz(n) {
        const { G } = this.e, d = this.d;
        if (d.asked.includes('mar_' + n.id)) {
            this.speak(n, 'Jeden raz wystarczy, bo Zdzisek mówi, że to hazard. Palcami, ale hazard.', [{ t: 'Szkoda.', f: G.close }]);
            return;
        }
        this.speak(n, 'Raz, dwa, trzy i pokazujemy palce. Zgadujesz: parzyste czy nieparzyste?', [0, 1].map(k => ({ t: k ? 'Nieparzyste.' : 'Parzyste.', p: 0.5, f: () => {
                d.asked.push('mar_' + n.id);
                const a = 1 + Math.random() * 5 | 0, b = 1 + Math.random() * 5 | 0, w = (a + b) % 2 === k;
                if (w) {
                    d.left = Math.max(5, d.left - 12);
                    G.S.st.nas += 8;
                }
                else
                    G.S.st.nas -= 2;
                this.speak(n, w ? `Ja ${a}, ty ${b}, razem ${a + b}. Wygrałeś. Opowiem ci za to, jak uciekł mi autobus, i zobaczysz, jak ten czas zleci.` : `Ja ${a}, ty ${b}, razem ${a + b}. Przegrałeś. Oddajesz mi poduszkę na kwadrans. Dobra, żartuję, ona gryzie.`, [{ t: w ? 'Słucham.' : 'Rewanż u ciebie w domu.', f: () => { G.close(); if (w)
                            G.toast('Dobra historia. Zleciało 12 sekund', 'clock'); } }]);
            } })));
    }
    // ---------- co można zrobić w sali ----------
    targets(tr) {
        if (this.out || !this.inside)
            return;
        const { G } = this.e, X = (x) => this.X(x), Z = (z) => this.Z(z), [bx, bz] = DetoxCenter.BEDS[0], S = G.S;
        if (this.rest !== 'none')
            return;
        tr(X(bx + 0.45), Z(bz), 1.6, 'Twoja prycza', () => G.dlg({ n: 'Prycza', ro: 'materac, koc i dużo czasu' }, 'Koc drapie, ale jest ciepły. Kto leży, temu szybciej schodzi.', [{ t: 'Połóż się i śpij (czas leci pięć razy szybciej).', ic: 'bed', f: () => { G.close(); this.lie('sleep'); } }, { t: 'Usiądź (czas leci dwa razy szybciej).', ic: 'use', f: () => { G.close(); this.lie('sit'); } }, { t: 'Postoję jeszcze.', f: G.close }]), -0.1);
        this.people.filter(n => n.on && n !== this.visitor).forEach(n => tr(n.g.position.x, n.g.position.z, 1.9, 'Zagadaj: ' + n.n, () => this.talk(n), 0.15));
        tr(X(4.35), Z(4.6), 1.5, 'Zapukaj w drzwi', () => { const n = this.staff[0]; for (let i = 0; i < 3; i++)
            this.e.puff(140, 0.12, 0.5); this.e.beep(120, 0.2, 0.1, 'triangle'); n.go = null; n.g.position.set(X(4.35), 0, Z(5.45)); n.watch = 5; this.speak(n, PoliceDialogue.pick('staffDoor'), [{ t: 'Ile jeszcze?', ic: 'clock', f: () => { G.close(); this.sayTime(n); } }, { t: 'Wypuśćcie mnie, kurwa, ja mam gołębie do nakarmienia!', ic: 'mic', f: () => { const p = this.timer.penalty(POLICE_CFG.detention.noisePenalty); S.st.nas += 3; this.speak(n, p ? 'Hałas. Dopisuję kilka minut. Gołębie poczekają, one mają czas i skrzydła.' : 'Już nie mam gdzie dopisywać, kartka się skończyła. Proszę się położyć.', [{ t: 'Dobra, dobra.', f: G.close }]); } }, { t: 'Nic, sprawdzałem akustykę.', f: G.close }]); });
        tr(X(5.98), Z(2.85), 1.2, 'Napij się z kranu', () => { S.st.prag += 45; this.e.puff(2200, 0.5, 0.15); G.toast('Zimna, metaliczna, najlepsza od wczoraj', 'prag'); this.e.clamp(); });
        tr(X(5.68), Z(4.2), 1.2, 'Skorzystaj z toalety', () => { S.st.nas += 4; S.st.hig += 6; this.e.puff(700, 1.1, 0.3); G.toast(PoliceDialogue.pick('toilet'), 'toilet'); this.e.clamp(); });
        tr(X(3.25), Z(0.2), 1.3, 'Wyjrzyj przez okno', () => { S.st.nas += 2; G.toast(PoliceDialogue.pick('window'), 'view'); });
        tr(X(0.2), Z(2.55), 1.2, 'Przeczytaj, co jest na ścianie', () => G.toast(PoliceDialogue.pick('wall'), 'news'), 0.2);
        tr(X(0.35), Z(0.25), 1.2, 'Pomachaj do kamery', () => { S.st.nas += 2; G.toast(PoliceDialogue.pick('camera'), 'video'); }, 0.45);
    }
    lie(k) { this.rest = k; this.dreamT = 2.5; const P = this.e.P; P.vx = P.vz = 0; if (k === 'sit') {
        P.yaw = -1.75;
        P.pit = -0.06;
    }
    else if (this.visitor) {
        this.visitor.back = 1;
        this.visitor = null;
    } UI.eyes(k === 'sleep'); this.e.puff(300, 0.2, 0.25); this.e.G.toast('Rusz się, żeby wstać', 'info'); }
    stand() { this.rest = 'none'; UI.eyes(false); const P = this.e.P, [x, z] = DetoxCenter.BEDS[0]; P.x = this.X(x + 0.75); P.z = this.Z(z + 0.3); }
    camera(dt, cam) {
        if (!this.inside || this.rest === 'none' && !this.out)
            return false;
        const P = this.e.P, k = this.e.RM ? 1 : Math.min(1, dt * 3), [x, z] = DetoxCenter.BEDS[0], T = this.e.T();
        if (this.out) {
            const o = this.out, q = this.e.RM ? 1 : Math.min(1, dt * 14), y = 1.64 + (this.e.RM ? 0 : Math.sin(o.bob * 7.2) * 0.013 * Math.min(1, o.v));
            cam.position.x += (P.x - cam.position.x) * q;
            cam.position.z += (P.z - cam.position.z) * q;
            cam.position.y += (y - cam.position.y) * Math.min(1, dt * 5);
            if (Math.hypot(cam.position.x - P.x, cam.position.z - P.z) > 3)
                cam.position.set(P.x, y, P.z);
            if (Math.abs(cam.fov - 66) > 0.1) {
                cam.fov += (66 - cam.fov) * k;
                cam.updateProjectionMatrix();
            }
            cam.rotation.set(P.pit, P.yaw, 0);
            this.e.me().visible = false;
            return true;
        }
        const to = this.rest === 'sit' ? [this.X(x + 0.2), 1.12, this.Z(z + 0.2)] : [this.X(x), 0.68 + Math.sin(T * 1.2) * 0.006, this.Z(z - 0.62)];
        cam.position.x += (to[0] - cam.position.x) * k;
        cam.position.y += (to[1] - cam.position.y) * k;
        cam.position.z += (to[2] - cam.position.z) * k;
        if (Math.hypot(cam.position.x - to[0], cam.position.z - to[2]) > 6)
            cam.position.set(to[0], to[1], to[2]);
        if (this.rest === 'sleep') {
            P.yaw += (Math.PI + 0.35 - P.yaw) * k * 0.6;
            P.pit += (0.5 - P.pit) * k * 0.6;
        }
        if (Math.abs(cam.fov - 68) > 0.1) {
            cam.fov += (68 - cam.fov) * k;
            cam.updateProjectionMatrix();
        }
        cam.rotation.set(P.pit, P.yaw, 0);
        this.e.me().visible = false;
        return true;
    }
    /** Światła: jarzeniówka w sali, druga na korytarzu. Używa świateł, które silnik już ma. */
    light(pl) {
        if (!this.inside)
            return;
        const k = this.lamp, set = (i, x, z, v) => { if (pl[i]) {
            pl[i].position.set(this.X(x), 2.5, this.Z(z));
            pl[i].color.set(0xe8f6ee);
            pl[i].intensity = v;
        } };
        set(0, 3.1, 2.3, 13 * k * (this.rest === 'sleep' ? 0.45 : 1));
        set(1, 4.3, 6, this.out ? 8 : 11);
        set(2, 9.3, 6.35, 6.5);
        if (!pl[2] && this.out && this.e.P.x > this.X(6))
            set(0, 9.3, 6.35, 7);
    }
    // ---------- zwolnienie ----------
    /** 0 w środku, 1 na zewnątrz: silnik rozjaśnia światło otoczenia za drzwiami. */
    get outdoors() { return this.inside && this.out ? Math.max(0, Math.min(1, (this.e.P.x - this.X(10.6)) / 2.2)) : 0; }
    /** Droga przez salę między pryczami: przeszukiwanie siatki co 20 cm, potem skracanie prostymi. */
    route(x0, z0, x1, z1) {
        const q = 0.2, W0 = 32, H0 = 25, free = (x, z) => { const c = collide(this.X(x), this.Z(z), 0.2); return Math.hypot(c[0] - this.X(x), c[1] - this.Z(z)) < 0.03; }, id = (i, k) => k * W0 + i, from = new Map();
        const si = Math.round(x0 / q), sk = Math.round(z0 / q), ei = Math.round(x1 / q), ek = Math.round(z1 / q), Q = [[si, sk]];
        from.set(id(si, sk), -1);
        let ok = false;
        while (Q.length) {
            const [i, k] = Q.shift();
            if (i === ei && k === ek) {
                ok = true;
                break;
            }
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
                const n = i + a, m = k + b;
                if (n < 1 || m < 1 || n >= W0 || m >= H0 || from.has(id(n, m)) || !free(n * q, m * q))
                    continue;
                from.set(id(n, m), id(i, k));
                Q.push([n, m]);
            }
        }
        if (!ok)
            return [[x0, z0], [x1, z1]];
        const all = [];
        for (let c = id(ei, ek); c >= 0; c = from.get(c))
            all.unshift([c % W0 * q, Math.floor(c / W0) * q]);
        all[0] = [x0, z0];
        const see = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.1); for (let i = 1; i < n; i++)
            if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n))
                return false; return true; };
        const out = [all[0]];
        let i = 0;
        while (i < all.length - 1) {
            let j = all.length - 1;
            while (j > i + 1 && !see(all[i], all[j]))
                j--;
            out.push(all[j]);
            i = j;
        }
        return out;
    }
    static len(p) { let l = 0; for (let i = 1; i < p.length; i++)
        l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; }
    static at(p, s) { s = Math.max(0, s); for (let i = 1; i < p.length; i++) {
        const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        if (s <= l && l > 0)
            return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * s / l, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * s / l];
        s -= l;
    } return p[p.length - 1]; }
    /** Pozycja na trasie ze ściętymi zakrętami. */
    static soft(p, s, r) { let x = 0, z = 0; for (let k = -3; k <= 3; k++) {
        const q = this.at(p, s + k * r);
        x += q[0];
        z += q[1];
    } return [x / 7, z / 7]; }
    look(x, z, y, dt, k = 3) {
        const P = this.e.P, dx = this.X(x) - P.x, dz = this.Z(z) - P.z;
        let q = Math.atan2(-dx, -dz) - P.yaw;
        q = ((q + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI;
        const w = 1 - Math.exp(-dt * k);
        P.yaw += q * w;
        P.pit += (Math.atan2(y - 1.64, Math.max(0.4, Math.hypot(dx, dz))) - P.pit) * w;
    }
    release() {
        const { G, P } = this.e, n = this.staff[0];
        if (this.out)
            return;
        if (this.rest !== 'none')
            this.stand();
        if (this.visitor) {
            this.settle(this.visitor);
            this.visitor = null;
        }
        const key = (e) => { const o = this.out, k = e.code; if (o && !o.talk && (e.type === 'pointerdown' || k === 'Space' || k === 'Enter' || k === 'KeyE'))
            o.fast = 1; };
        document.addEventListener('keydown', key);
        document.addEventListener('pointerdown', key);
        this.out = { ph: 'drzwi', t: 0, talk: 0, path: [], s: 0, v: 0, bob: 0, esc: [], fast: 0, signed: 0, from: [P.x - DetoxCenter.O[0], P.z - DetoxCenter.O[1]], off: () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', key); } };
        UI.det('00:00', 1, 1, 'none');
        this.open = 0;
        this.exitOpen = 0;
        n.go = null;
        n.g.position.set(this.X(4.35), 0, this.Z(5.5));
        n.g.rotation.y = Math.PI;
        n.g.pose = 'idle';
        this.e.setModal(1);
        P.vx = P.vz = 0;
        G.close();
        this.e.setModal(1);
        for (let i = 0; i < 3; i++)
            this.e.beep(1500 - i * 260, 0.05, 0.09, 'square', i * 0.13);
        this.e.puff(500, 0.25, 0.4);
        fun.say(n, 'Pobudka. Pan z pryczy pierwszej, zapraszam.');
    }
    /** Rozmowa w trakcie wypisu; zamknięcie jej w dowolny sposób popycha wypis dalej. */
    ask(n, text, o) { const r = this.out; r.talk = 1; r.t = 0; n.g.pose = 'talk'; this.speak(n, text, o.map(q => ({ ...q, f: () => { q.f(); } }))); }
    go(ph, path) { const o = this.out; this.e.G.close(); this.e.setModal(1); o.ph = ph; o.t = 0; o.talk = 0; o.s = 0; o.v = 0; o.fast = 0; o.path = path; }
    caption(t, n) { const c = document.getElementById('cin'); c.textContent = t ? '„' + this.e.G.cz(t) + '”' : ''; if (t && n)
        this.e.G.voice(n, t); }
    /** Idzie po trasie: rusza i staje płynnie, patrzy półtora metra przed siebie. Zwraca prawdę u celu. */
    follow(dt, eye) {
        const o = this.out, P = this.e.P, L = DetoxCenter.len(o.path), left = L - o.s, max = 1.3 * (o.fast ? 2.3 : 1);
        o.v = Math.min(o.v + dt * 1.9, max, Math.sqrt(Math.max(0.0004, 2 * 1.7 * left)) + 0.05);
        const b0 = Math.floor(o.bob * 7.2 / Math.PI / 2 + 0.25);
        o.s = Math.min(L, o.s + o.v * dt);
        o.bob += dt * Math.max(0.3, o.v / 1.3);
        if (Math.floor(o.bob * 7.2 / Math.PI / 2 + 0.25) !== b0 && o.v > 0.35)
            this.e.snd.step(1);
        const p = DetoxCenter.soft(o.path, o.s, Math.min(0.13, o.s / 3, left / 3));
        P.x = this.X(p[0]);
        P.z = this.Z(p[1]);
        if (eye && left < 1.4)
            this.look(eye[0], eye[1], eye[2], dt, 2.6);
        else {
            const a = DetoxCenter.at(o.path, o.s + 1.5);
            if (Math.hypot(a[0] - p[0], a[1] - p[1]) > 0.25)
                this.look(a[0], a[1], 1.5, dt, 3.2);
        }
        return left < 0.03;
    }
    /** Opiekun: czeka w progu, potem prowadzi dwa kroki przed tobą, a na końcu otwiera drzwi na zewnątrz. */
    escort(dt, z, iw) {
        const o = this.out, p = z.g.position, P = this.e.P, x = p.x - DetoxCenter.O[0], q = z.g.position.z - DetoxCenter.O[1];
        let v = 0;
        if (!o.talk || o.ph === 'lada')
            while (o.esc.length && Math.hypot(o.esc[0][0] - x, o.esc[0][1] - q) < 0.12)
                o.esc.shift();
        const d = Math.hypot(p.x - P.x, p.z - P.z);
        if (o.esc.length && (d < 2.7 || o.ph === 'wyjscie' || o.ph === 'lada')) {
            const [ax, az] = o.esc[0], dx = ax - x, dz = az - q, l = Math.hypot(dx, dz) || 1;
            v = Math.min(1.5 * (o.fast ? 2.3 : 1), 0.4 + l * 2);
            p.x += dx / l * Math.min(l, v * dt);
            p.z += dz / l * Math.min(l, v * dt);
            z.g.pose = 'idle';
            this.e.turn(z.g, Math.atan2(dx, dz), dt * 6);
        }
        else {
            this.e.turn(z.g, Math.atan2(P.x - p.x, P.z - p.z), dt * 5);
            if (!o.talk)
                z.g.pose = 'idle';
        }
        animate(z.g, dt, v, this.e.T());
        if (o.ph === 'lada' || o.ph === 'wyjscie')
            this.e.turn(iw.g, Math.atan2(P.x - iw.g.position.x, P.z - iw.g.position.z), dt * 3);
        if (o.ph === 'korytarz' && iw.g.pose === 'phone' && P.x > this.X(6.5))
            iw.g.pose = 'idle';
        animate(iw.g, dt, 0, this.e.T());
    }
    releaseTick(dt) {
        const o = this.out, { G } = this.e, [z, iw] = this.staff, dl = document.getElementById('dl');
        o.t += dt;
        if (!o.talk || dl.hidden)
            this.e.setModal(1);
        const lost = o.talk > 0 && dl.hidden && o.t > 0.6, zp = [z.g.position.x - DetoxCenter.O[0], z.g.position.z - DetoxCenter.O[1]];
        if (o.ph === 'drzwi') {
            const e = Math.min(1, Math.max(0, (this.open * 0.9 + dt * 0.75) / 0.9));
            if (o.t > 0.35 || this.open > 0)
                this.open = e;
            this.look(zp[0] + (o.talk && innerWidth > innerHeight ? -0.5 : 0), zp[1], 1.55, dt, 2.4);
            const go = () => { o.esc = [[4.9, 5.75], [6.6, 5.62], [8.1, 5.4], [10.75, 5.4]]; this.go('korytarz', this.route(o.from[0], o.from[1], 4.4, 3.8).concat([[4.35, 4.7], [4.4, 5.55], [5.2, 6.02], [7.2, 6.05], [9.25, 6.12]])); document.body.classList.add('cin'); this.caption(PoliceDialogue.pick('staffGo'), z); };
            if (!o.talk && o.t > 1.7)
                this.ask(z, PoliceDialogue.pick('staffOut'), [{ t: 'Dziękuję. Było prawie jak w sanatorium.', f: () => { G.rel(z.id, 1); go(); } }, { t: 'Do widzenia. To znaczy, oby nie.', f: go }]);
            else if (lost)
                go();
        }
        else if (o.ph === 'korytarz') {
            this.open = 1;
            if (this.follow(dt, [9.25, 7.72, 1.5])) {
                o.ph = 'lada';
                o.t = 0;
                o.v = 0;
                document.body.classList.remove('cin');
                this.caption('');
            }
        }
        else if (o.ph === 'lada') {
            this.open = Math.max(0, this.open - dt * 0.6);
            this.look(o.talk === 1 && innerWidth > innerHeight ? 8.62 : 9.25, 7.72, o.signed ? 1.5 : 1.42, dt, 3);
            const out = () => { o.signed = 2; z.g.pose = 'idle'; o.esc = [[11.35, 5.24]]; this.go('wyjscie', [[9.25, 6.12], [10.3, 6.05], [11.4, 6.01], [13.2, 6.01], [15.2, 6.25], [17.4, 6.5]]); document.body.classList.add('cin'); this.caption(PoliceDialogue.pick('staffBye'), Math.random() < 0.5 ? z : iw); };
            const sign = () => { G.close(); this.e.setModal(1); o.talk = 2; o.t = 0; o.signed = 1; const S = G.S, d = this.d, it = Object.values(S.inv || {}).reduce((a, b) => a + (+b || 0), 0); UI.wypis({ who: CLS[S.cls].n, why: d.reason, hours: d.hours, p0: d.pro0, p1: Math.min(d.pro0, POLICE_CFG.detention.promileAfter), fee: d.fee, nr: d.nr, items: it, hour: this.e.hour() }, () => { if (this.out !== o || o.ph !== 'lada' || o.signed !== 1)
                return; this.ask(iw, PoliceDialogue.pick('staffDone'), [{ t: 'Dziękuję pani. Miłego dyżuru.', f: () => { G.rel(iw.id, 2); out(); } }, { t: 'Do widzenia.', f: out }]); }); };
            if (!o.talk && !o.signed && o.t > 0.7) {
                iw.g.pose = 'talk';
                this.ask(iw, PoliceDialogue.pick('staffDesk'), [{ t: 'Poproszę moje rzeczy.', ic: 'box', f: sign }, { t: 'Gdzie podpisać?', f: sign }]);
            }
            else if (lost)
                o.signed ? out() : sign();
        }
        else if (o.ph === 'wyjscie') {
            this.exitOpen = Math.min(1, this.exitOpen + dt * (o.t > 0.5 ? 0.9 : 0));
            if (o.t > 0.5 && o.t - dt <= 0.5) {
                this.e.beep(880, 0.35, 0.05, 'square');
                this.e.puff(420, 0.3, 0.35);
            }
            if (o.t < 0.8 && !o.fast) {
                this.look(11.6, 5.9, 1.5, dt, 2.2);
                return;
            }
            if (this.follow(dt, [23, 6.4, 1.3])) {
                o.ph = 'bus';
                o.t = 0;
                this.caption('');
                this.e.puff(160, 0.5, 0.35);
                this.e.beep(330, 0.18, 0.07, 'square');
                this.e.beep(330, 0.18, 0.07, 'square', 0.28);
            }
            if (this.outdoors >= 1 && o.s > 4.4)
                this.exitOpen = Math.max(0, this.exitOpen - dt * 1.9);
        }
        else {
            this.look(23, 6.4, 1.3, dt, 2.4);
            if (o.t > (o.fast ? 0.2 : 1.5))
                this.home();
        }
    }
    home() {
        const { G, P } = this.e, s = G.S, d = this.d, c = POLICE_CFG.detention;
        if (this.out)
            this.out.off();
        this.out = null;
        this.inside = false;
        this.e.setModal(1);
        G.fade('Bus do Starej Łubianki. Kierowca kiwa głową. On też tam kiedyś był.', () => {
            s.t += 45;
            this.e.newday();
            s.pro = Math.min(s.pro || 0, c.promileAfter);
            s.kac = 4;
            s.st.ener = Math.min(s.st.ener, 70);
            s.st.glod = Math.min(s.st.glod, 38);
            s.st.nas = Math.max(5, s.st.nas - 6);
            G.rep(c.rep * (d.reason === 'napasc' ? 2 : 1));
            delete s.det;
            this.leave();
            document.body.classList.remove('cin');
            document.getElementById('cin').textContent = '';
            const q = W.places.przed, near = ['przystanek', 'przystanek2'].map(k => W.places[k]).filter(v => v && Math.hypot(v[0] - q[0], v[1] - q[1]) < 90).sort((a, b) => Math.hypot(a[0] - q[0], a[1] - q[1]) - Math.hypot(b[0] - q[0], b[1] - q[1])), h = near[0] || [q[0], q[1] + 4];
            P.x = h[0];
            P.z = h[1];
            P.yaw = Math.atan2(-(q[0] - h[0]), -(q[1] - h[1]));
            P.pit = 0;
            {
                const c0 = collide(P.x, P.z, 0.4);
                P.x = c0[0];
                P.z = c0[1];
            }
            P.vx = P.vz = 0;
            s.polT = s.t + 240;
            this.sys.rec.cd = s.t + 60;
            this.e.env();
            this.sys.pay(d.fee, 'Pobyt w izbie');
            G.log(d.reason === 'napasc' ? 'Mieszkaniec dna stoczył walkę z państwem. Państwo wygrało na punkty' : 'Znany mieszkaniec dna wrócił z sanatorium w Pile. Tak to nazywa');
            this.e.save();
            setTimeout(() => { const n = G.all().filter((n) => !n.cop && Math.hypot(n.g.position.x - P.x, n.g.position.z - P.z) < 12)[0]; if (n)
                fun.say(n, ['O, wrócił! I jak, dobre śniadanie?', 'Pozdrowiłeś Ryśka?', 'No, wyglądasz lepiej niż przed wyjazdem. Serio.'][Math.random() * 3 | 0]); }, 2600);
        });
    }
}
/** Środek układu lokalnego: daleko poza mapą wsi. */
DetoxCenter.O = [1500, 1500];
DetoxCenter.BEDS = [[0.62, 1.25], [2.05, 1.25], [0.62, 3.7], [5.6, 1.25]];
class PoliceSystem {
    constructor(e) {
        this.e = e;
        this.state = 'off';
        this.cars = [];
        this.cops = [];
        this.rear = 0;
        /** Poziom eskalacji bieżącej interwencji: 0 rozmowa, 1 ostrzeżenie, 2 mandat, 3 zatrzymanie. */
        this.level = 0;
        this.heat = 0;
        this.t = 0;
        this.stay = 0;
        this.reason = 'rutyna';
        this.caller = null;
        this.sus = 0;
        this.imm = 0;
        this.unseen = 0;
        this.lure = 0;
        this.route = null;
        this.lamps = [];
        this.doors = [];
        this.siren = 0;
        this.repT = 0;
        this.writing = 0;
        this.onWritten = null;
        this.watched = {};
        this.hi = false;
        this.detox = new DetoxCenter(e, this);
        this.arrest = new ArrestSystem(e, this);
    }
    get S() { return this.e.G.S; }
    get rec() { const s = this.S; return s.pol || (s.pol = { n: 0, fines: 0, arrests: 0, paid: 0, fled: 0, cd: 0 }); }
    // ---------- budowa ----------
    build() {
        this.cars = [AUTA.policja('dyliz'), AUTA.policja('busos')];
        this.cars.forEach(g => { this.e.scene.add(g); g.visible = false; });
        this.pick(0);
        const look = { coat: '#1f2d4d', pants: '#1a2540', hat: 'police', sho: 'but', shoe: '#0c0c0e', duty: 1, back: 'POLICJA' };
        const mk = (id, n, o, i) => new PoliceOfficerAI(this.e.G.mk({ ...look, ...o }, { id, n, ro: 'policja z Piły', cop: 1, v: 1.45 }), i, this.e);
        this.cops = [mk('glina1', 'Sierżant Bączek', { tache: '#5a4636', fat: 0.8, skin: '#dba98c', h: 1.02 }, 0), mk('glina2', 'Posterunkowa Wróbel', { f: 1, hs: 'tail', hair: '#8a4a26', skin: '#e6b89c', h: 0.97 }, 1)];
        // bloczek mandatowy z długopisem
        this.pad = new THREE.Mesh(mergeGeo([{ g: new THREE.BoxGeometry(0.11, 0.008, 0.16), c: '#f4f1e4', m: M4(0, -0.32, 0.05, 0.5) }, { g: new THREE.BoxGeometry(0.115, 0.012, 0.03), c: '#22345e', m: M4(0, -0.285, 0.0, 0.5) }]), G3.mats.cloth);
        this.pad.visible = false;
        this.cops[0].n.g.J.fL.add(this.pad);
    }
    /** Zwykły patrol jeździ kombi, do bójek przyjeżdża bus. */
    pick(i) { if (this.car)
        this.car.visible = false; this.car = this.cars[i]; this.lamps = this.car.lamps; this.doors = this.car.doors; }
    begin() {
        if (!this.car)
            this.build();
        WSP.reset(1);
        this.reset();
        this.heat = 0;
        this.imm = 0;
        this.sus = 0;
        this.watched = {};
        this.S.polT = null;
        if (this.S.det)
            this.detox.resume();
        else
            this.detox.leave();
    }
    reset() {
        this.state = 'off';
        this.level = 0;
        this.car.visible = false;
        this.route = null;
        this.caller = null;
        this.writing = 0;
        this.onWritten = null;
        this.pad.visible = false;
        this.rear = 0;
        this.cops.forEach(c => { c.show(false); c.n.foe = 0; c.n.g.down = 0; c.n.g.guard = 0; c.door = 'shut'; });
        this.arrest.reset();
    }
    // ---------- skargi i telefon ----------
    /** Zgłoszenie z innych części gry: bójka, śpiew, gest, rzut. */
    report(kind, amount) {
        if (this.S.det || this.state === 'pobici' || WSP.on() || WSP.spokoj())
            return;
        const c = POLICE_CFG.complaint, w = amount ?? c[kind === 'bojka' ? 'fight' : kind] ?? 20;
        if (this.present) {
            this.onOffence(kind);
            return;
        }
        if ((this.state === 'dispatch' || this.state === 'arrive') && this.reason === 'rutyna' && this.witness()) {
            this.reason = kind;
            return;
        }
        if (this.state !== 'off' || this.S.t < this.rec.cd)
            return;
        if (!this.witness())
            return;
        this.heat += w;
        this.reason = kind;
        if (this.heat >= 100)
            this.startCall();
    }
    /** Ktoś zadzwonił sam z siebie: nie trzeba już świadka obok gracza. */
    zglos(kind) {
        if (this.S.det)
            return;
        if (this.present) {
            this.onOffence(kind);
            return;
        }
        this.dispatch(kind, 7);
    }
    witness() {
        const r = POLICE_CFG.complaint.witnessRange, P = this.e.P;
        if (P.in)
            return null;
        const l = this.e.G.all().filter((n) => !n.cop && !n.gang && !n.foe && !n.g.down && !n.fol && n.id !== 'krasnal' && n.id !== 'slawek' && Math.hypot(n.g.position.x - P.x, n.g.position.z - P.z) < r);
        return l.sort((a, b) => (this.S.rel[a.id] || 0) - (this.S.rel[b.id] || 0))[0] || null;
    }
    startCall() {
        const n = this.witness();
        this.heat = 0;
        if (!n)
            return;
        if ((this.S.rel[n.id] || 0) >= 45 && Math.random() < 0.7) {
            fun.say(n, PoliceDialogue.pick('witnessWarn'));
            this.rec.cd = this.S.t + 25;
            this.e.G.toast(n.n + ' prosi, żebyś odpuścił', 'chat');
            return;
        }
        this.caller = n;
        this.state = 'call';
        this.t = POLICE_CFG.callTime;
        fun.say(n, PoliceDialogue.pick('witnessCall'), 4.4);
        n.g.pose = 'phone';
        this.e.G.toast(n.n + ' dzwoni na policję', 'siren');
    }
    get present() { return ['patrol', 'approach', 'contact', 'watch', 'chase', 'fight'].includes(this.state); }
    /** Stare wejście: patrol albo zlecenie z fabuły. */
    dispatch(reason = 'rutyna', delay = 0) { if (WSP.spokoj() || WSP.on())
        return; if (this.state === 'off' && !this.S.det) {
        this.reason = reason;
        this.state = 'dispatch';
        this.t = delay;
    } }
    // ---------- radiowóz ----------
    makeRoute() {
        this.pick(['bojka', 'napasc', 'awantura', 'pobicie', 'rozboj'].includes(this.reason) ? 1 : 0);
        const P = this.e.P, K = W.roads.find((r) => r.n === 'Kościuszkowców');
        const near = (p) => { let b = 1e9, i = 0; p.forEach((q, j) => { const d = Math.hypot(q[0] - P.x, q[1] - P.z); if (d < b) {
            b = d;
            i = j;
        } }); return { d: b, i }; };
        const cum = (p) => { let L = 0; return p.map((q, i) => i ? L += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0); };
        let p = K.p, tgt = near(K.p);
        if (tgt.d > 45) { // dalej od głównej: droga przez wieś od jej końca do najbliższej ulicy
            const r = W.roads.filter((r) => r.k === 'u' || r.k === 'a').map((r) => ({ r, n: near(r.p) })).sort((a, b) => a.n.d - b.n.d)[0], q = r.r.p[r.n.i], e0 = K.p[0], e1 = K.p[K.p.length - 1];
            const st = Math.hypot(e0[0] - q[0], e0[1] - q[1]) > Math.hypot(e1[0] - q[0], e1[1] - q[1]) ? e0 : e1, g = [st, ...W.path(st[0], st[1], q[0], q[1]), q], o = [];
            g.forEach((a, i) => { if (!i) {
                o.push(a);
                return;
            } const b = g[i - 1], n = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 5)); for (let k = 1; k <= n; k++)
                o.push([b[0] + (a[0] - b[0]) * k / n, b[1] + (a[1] - b[1]) * k / n]); });
            for (let k = 0; k < 3; k++)
                for (let i = 1; i < o.length - 1; i++)
                    o[i] = [(o[i - 1][0] + o[i][0] * 2 + o[i + 1][0]) / 4, (o[i - 1][1] + o[i][1] * 2 + o[i + 1][1]) / 4];
            p = o;
            tgt = { d: r.n.d, i: o.length - 1 };
        }
        else if (cum(K.p)[tgt.i] < 90) {
            p = [...K.p].reverse();
            tgt = near(p);
        }
        p = offs(p, 1.7);
        const c = cum(p), L = c[c.length - 1];
        let stop = c[tgt.i], b = 1e9;
        for (let s = 0; s < L; s += 2) {
            const q = PoliceSystem.at(p, c, s), d = Math.hypot(q[0] - P.x, q[1] - P.z);
            if (d < b) {
                b = d;
                stop = s;
            }
        }
        stop = Math.max(8, Math.min(L - 3, stop - 3));
        this.route = { p, c, L, s: Math.max(0, stop - POLICE_CFG.carStart), v: POLICE_CFG.carSpeed, stop, stuck: 0 };
    }
    static at(p, c, s) {
        let i = 1;
        while (i < c.length - 1 && c[i] < s)
            i++;
        const t = Math.max(0, Math.min(1, (s - c[i - 1]) / (c[i] - c[i - 1] || 1))), A = p[i - 1], B = p[i];
        return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Math.atan2(B[1] - A[1], B[0] - A[0])];
    }
    carTick(dt, going) {
        const r = this.route;
        if (!r)
            return true;
        const g = this.car, x = g.position.x, z = g.position.z, f = [Math.cos(g.rotation.y), -Math.sin(g.rotation.y)], P = this.e.P;
        let block = false;
        const chk = (px, pz) => { const dx = px - x, dz = pz - z, a = dx * f[0] + dz * f[1], b = Math.abs(-dx * f[1] + dz * f[0]); if (a > 1 && a < 3.4 + r.v * 0.7 && b < 1.25)
            block = true; };
        if (g.visible) {
            if (!this.arrest.active)
                chk(P.x, P.z);
            this.e.G.all().forEach((n) => chk(n.g.position.x, n.g.position.z));
        }
        const rest = going === 'in' ? r.stop - r.s : 99, want = block ? 0 : rest < 26 ? Math.max(1.2, rest * 0.55) : POLICE_CFG.carSpeed;
        r.v += (want - r.v) * Math.min(1, dt * (block ? 5 : 2));
        r.stuck = block ? r.stuck + dt : 0;
        r.s = Math.min(r.L, r.s + r.v * dt);
        const q = PoliceSystem.at(r.p, r.c, r.s);
        g.visible = true;
        g.position.set(q[0], 0.03, q[1]);
        let d = -q[2] - g.rotation.y;
        d = ((d + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI;
        g.rotation.y = Math.abs(d) > 1.6 ? -q[2] : g.rotation.y + d * Math.min(1, dt * 5);
        g.wh.forEach((w) => w.rotation.z -= r.v * dt / 0.32);
        g.tl.emissiveIntensity = want < r.v - 1 ? 3 : 0.8;
        g.hl.emissiveIntensity = 1.6;
        return going === 'in' ? rest < 0.8 || (r.stuck > 7 && rest < 45) : r.s >= r.L - 1;
    }
    carFrame(x, z) { const g = this.car.position, a = -this.car.rotation.y; return [g.x + Math.cos(a) * x - Math.sin(a) * z, g.z + Math.sin(a) * x + Math.cos(a) * z]; }
    rearDoor() { return this.carFrame(-0.75, 1.45); }
    seatPoint() { return this.carFrame(-0.75, 0.45); }
    frontDoor(i) { return this.carFrame(0.2, i ? -1.55 : 1.55); }
    departWith() { this.state = 'depart'; if (this.route)
        this.route.v = 0; }
    doorsTick(front) {
        this.doors.forEach(d => { const k = d.front ? front[d.z > 0 ? 0 : 1] : d.z > 0 ? this.rear : 0, on = k > 0.01; d.pv.visible = d.h.visible = on; d.pv.rotation.y = d.z * -1.15 * k * -1; });
    }
    lightsTick(dt, on) {
        const t = this.e.T() * 5;
        this.lamps.forEach((l, i) => l.material.emissiveIntensity = on && (t + i) % 2 < 1 ? 7 : 0);
        if (!on || this.state !== 'arrive' && this.state !== 'poscig')
            return;
        this.siren -= dt;
        const d = Math.hypot(this.car.position.x - this.e.P.x, this.car.position.z - this.e.P.z);
        if (this.siren < 0) {
            this.siren = 0.62;
            const v = Math.max(0.012, 0.09 * (1 - d / 170));
            this.e.beep(d % 2 < 1 ? 640 : 480, 0.6, v, 'triangle');
            this.hi = !this.hi;
            this.e.beep(this.hi ? 720 : 540, 0.58, v * 0.8, 'sawtooth', 0, this.hi ? 740 : 530);
        }
    }
    // ---------- co widzi policja ----------
    offence() {
        const s = this.S, l = this.e.life, P = this.e.P;
        if (l.F())
            return 'bojka';
        if (l.pee > 0)
            return 'sika';
        if (l.open > 0)
            return 'pije';
        if (l.hit > 0)
            return 'awantura';
        if (l.noise > 0)
            return 'halas';
        if (P.crime > 0)
            return 'glupi';
        if (s.trp)
            return 'dziwny';
        if (s.pro > 1.2)
            return 'pijany';
        return null;
    }
    /** Coś przeskrobane, gdy policja już tu jest. */
    onOffence(kind) {
        if (kind === 'napasc') {
            this.assault();
            return;
        }
        if ((CIEZKIE.includes(kind) || kind === 'pobicie') && ['patrol', 'watch', 'approach'].includes(this.state) && this.cops.some(c => c.n.on && c.dist < 45)) {
            this.reason = kind;
            this.state = 'approach';
            this.t = 0;
            this.lure = 0;
            fun.say(this.cops[0].n, 'Ej! Wszystko widzieliśmy! Stać!');
            return;
        }
        const near = this.cops.some(c => c.n.on && (c.sees || c.dist < 9 || kind === 'bojka' && c.dist < 40));
        if (!near)
            return;
        if (this.state === 'watch' && (this.watched[kind] || 0) < this.e.T()) {
            this.watched[kind] = this.e.T() + 6;
            this.reason = kind;
            this.state = 'approach';
            this.t = 0;
            this.lure = 1;
            fun.say(this.cops[0].n, PoliceDialogue.warn(kind));
        }
    }
    assault() {
        if (this.S.det || this.arrest.active)
            return;
        this.level = 3;
        this.reason = 'napasc';
        if (!this.e.life.F())
            this.fightCops();
    }
    fightCops() {
        this.state = 'fight';
        this.t = 0;
        this.cops.forEach(c => { c.show(true); c.n.path = null; });
        this.e.G.fight(this.cops.map(c => c.n));
        fun.say(this.cops[0].n, PoliceDialogue.pick('copFight'));
        this.e.life.F().cops = 1;
    }
    /** Wywoływane przez system walki, gdy kończy się bójka z policją. */
    afterFight(w) {
        this.cops.forEach(c => { c.n.foe = 0; c.n.g.guard = 0; c.n.g.block = 0; c.n.g.down = 0; c.n.lie = 0; });
        if (WSP.on()) {
            if (WSP.po(w))
                return;
            this.reason = 'napasc';
            this.poddany();
            return;
        }
        if (w === 'win') { // patrol leży i nikogo już nie zatrzyma; przez radio jedzie wsparcie
            this.state = 'pobici';
            this.level = 0;
            this.cops.forEach(c => { c.n.g.down = 1; c.n.path = null; });
            fun.say(this.cops[0].n, 'Centrala… potrzebujemy… kogoś większego…');
            this.e.G.xp(80);
            this.e.G.rep(3);
            this.e.G.toast('Patrol leży. Nikt cię nie aresztuje… na razie', 'fist');
            WSP.start();
            return;
        }
        if (w === 'flee') {
            this.startChase();
            return;
        }
        this.reason = 'napasc';
        this.take('napasc');
    }
    /** Gracz poddał się wsparciu albo z nim przegrał: patrol wstaje i dokańcza robotę. */
    poddany() {
        const P = this.e.P;
        this.cops.forEach((c, i) => { c.n.g.down = 0; c.n.foe = 0; c.n.path = null; c.show(true); if (Math.hypot(c.pos.x - P.x, c.pos.z - P.z) > 9) {
            const q = collide(P.x + (i ? 2.2 : -2), P.z + 1.6, 0.3);
            c.pos.set(q[0], 0, q[1]);
        } });
        WSP.przerwij();
        this.take('napasc');
    }
    /** Po wszystkim pobity patrol podnosi się i wraca do auta. */
    wstaja() { this.cops.forEach(c => { c.n.g.down = 0; }); this.state = 'leave'; this.t = 24; }
    // ---------- główna pętla ----------
    update(dt) {
        const s = this.S;
        if (!s || !this.car)
            return;
        if (JAZDA.policja(dt, this))
            return;
        if (s.det && !this.arrest.active && this.detox.built && this.detox.inside) {
            this.detox.update(dt);
            return;
        }
        if (this.arrest.active) {
            this.arrest.update(dt);
            this.lightsTick(dt, true);
            this.doorsTick([0, 0]);
            if (this.state === 'depart')
                this.carTick(dt, 'out');
            return;
        }
        const m = this.e.modal(), T = this.e.T();
        if (!m && this.state === 'off')
            this.calmWorld(dt);
        if (s.polT == null)
            s.polT = s.t + polRnd(150, 270);
        this.t -= dt;
        if (this.state === 'call') {
            if (this.caller)
                this.caller.g.pose = 'phone';
            if (this.t < 0) {
                if (this.caller)
                    this.caller.g.pose = 'cross';
                this.state = 'dispatch';
                this.t = polRnd2(POLICE_CFG.dispatch);
            }
        }
        else if (this.state === 'dispatch') {
            if (this.t < 0 && !this.e.P.in) {
                this.makeRoute();
                this.state = 'arrive';
                this.siren = 0;
            }
        }
        else if (this.state === 'arrive') {
            if (this.carTick(dt, 'in'))
                this.stepOut();
        }
        else if (this.state === 'leave' || this.state === 'depart') {
            if (this.state === 'leave')
                this.leaveTick(dt);
            else if (this.carTick(dt, 'out'))
                this.reset();
        }
        this.lightsTick(dt, this.state === 'arrive' && this.reason !== 'rutyna' || this.state === 'chase' || this.state === 'fight');
        if (!this.present) {
            this.doorsTick([0, 0]);
            return;
        }
        const door = this.cops.map(c => c.doorTick(dt));
        this.doorsTick(door);
        if (this.state === 'fight') {
            this.fightTick(dt);
            return;
        }
        if (this.cops.some(c => c.door === 'out'))
            return;
        this.officers(dt, m, T);
    }
    calmWorld(dt) {
        const s = this.S, c = POLICE_CFG.complaint;
        this.heat = Math.max(0, this.heat - c.decayPerSec * dt);
        if ((this.repT -= dt) < 0) {
            this.repT = 0.5;
            const o = this.offence();
            if (o === 'pijany' && s.pro > c.drunkFrom)
                this.report('pijany', c.drunkPerSec * 0.5 + c.decayPerSec * 0.5);
        }
        if (s.t > s.polT) {
            s.polT = s.t + polRnd2(POLICE_CFG.patrolEvery);
            this.dispatch('rutyna');
        }
    }
    stepOut() {
        const a = -this.car.rotation.y, n = [-Math.sin(a), Math.cos(a)];
        this.cops.forEach((c, i) => c.startExit(this.carFrame(0.2, i ? -0.42 : 0.42), this.frontDoor(i), Math.atan2(n[0] * (i ? -1 : 1), n[1] * (i ? -1 : 1))));
        this.e.puff(250, 0.14, 0.4);
        this.e.G.crowd2('crowdCops');
        if (this.e.life.fol)
            fun.say(this.e.life.fol, 'Policja. Schowaj butelkę, szybko.');
        this.stay = polRnd2(POLICE_CFG.patrolStay);
        this.level = this.rec.fled ? 1 : 0;
        this.lure = 0;
        this.state = this.reason === 'rutyna' ? 'patrol' : 'approach';
        this.t = 0;
        if (this.state === 'approach')
            this.e.G.toast('Policja przyjechała do ciebie. Poczekaj spokojnie albo uciekaj', 'siren');
    }
    officers(dt, m, T) {
        const { P, G, life } = this.e, c0 = this.cops[0], of = this.offence(), run = this.state === 'chase', F = life.F();
        this.cops.forEach(c => c.look(run ? 34 : of === 'bojka' ? 32 : 17, of === 'bojka'));
        const see = this.cops.some(c => c.sees), v = [0, 0];
        this.pad.visible = this.writing > 0;
        if (this.writing > 0) { // wypisywanie mandatu
            c0.n.g.pose = 'write';
            this.cops[1].n.g.pose = 'cross';
            this.cops.forEach(c => { c.face(P.x, P.z, dt); c.anim(dt, 0); });
            this.writing -= dt;
            UI.busy('Sierżant Bączek wypisuje mandat', 1 - this.writing / 3.4);
            if (Math.random() < dt * 9)
                this.e.puff(5200, 0.03, 0.1, 3);
            if (this.writing <= 0) {
                this.pad.visible = false;
                c0.n.g.pose = 'idle';
                const f = this.onWritten;
                this.onWritten = null;
                f && f();
            }
            return;
        }
        if (m) {
            this.cops.forEach((c, i) => { if (this.state === 'contact') {
                c.face(P.x, P.z, dt);
                c.n.g.pose = i ? 'cross' : 'talk';
            } c.anim(dt, 0); });
            return;
        }
        if (this.state === 'contact') { // rozmowa zamknięta bez decyzji
            this.state = 'watch';
            this.t = POLICE_CFG.watch;
        }
        if (this.state === 'approach') {
            this.lure += dt;
            this.cops.forEach((c, i) => { v[i] = c.goTo(P.x, P.z, F ? 4.2 : i ? 2.2 : 2.7, dt, i ? 2.5 : 1.9, 1); if (c.dist < 3)
                c.face(P.x, P.z, dt); });
            if (c0.dist < 2.3) {
                if (F) {
                    life.stopFight();
                    G.toast('Policja rozdziela walczących', 'siren');
                    if (this.level >= 1 || this.watched.bojka) {
                        this.take('bojka');
                        return;
                    }
                    this.reason = 'bojka';
                }
                if (this.level >= 1 && this.reason !== 'bojka' && this.lure < 60 && this.watched[this.reason])
                    this.escalate(this.reason);
                else
                    this.contact(this.reason);
            }
            else if (c0.dist > 3.2 && c0.dist < 12 && P.run && P.v > 4 && see && !F)
                this.startChase();
            else if (this.lure > 16 && this.lure < 100 && c0.dist > 3 && !P.in && see) {
                this.lure = 100;
                fun.say(c0.n, PoliceDialogue.pick('warnIgnor'));
                this.level = Math.max(1, this.level);
            }
            else if (this.lure > 130 || (this.lure > 45 && this.lure < 100 && !see)) {
                this.state = 'patrol';
                this.stay = 25;
            }
        }
        else if (run) {
            this.t += dt * 2;
            this.unseen = see ? 0 : this.unseen + dt;
            this.S.st.ener -= dt * 0.8;
            this.cops.forEach((c, i) => v[i] = c.goTo(P.x, P.z, this.t < 1.1 ? 0 : 4.75 - i * 0.35, dt, 0.8, 1));
            if (Math.random() < dt * 0.12)
                fun.say(this.cops[Math.random() * 2 | 0].n, PoliceDialogue.pick('chase'));
            if (this.t > 1.3 && this.cops.some(c => c.dist < 1.35)) {
                this.take('ucieczka');
                return;
            }
            if (this.unseen > 5.5 || Math.min(...this.cops.map(c => c.dist)) > 38)
                this.escaped();
        }
        else {
            const w = this.state === 'watch';
            this.cops.forEach((c, i) => {
                if (w && c.dist < 14) {
                    v[i] = c.goTo(P.x, P.z, 1.3, dt, 5.2 + i);
                    c.face(P.x, P.z, dt);
                    if (v[i] < 0.1)
                        c.n.g.pose = i ? 'cross' : 'hips';
                }
                else
                    v[i] = c.patrol(dt);
                if (Math.random() < dt * 0.035 && c.dist < 16)
                    fun.say(c.n, PoliceDialogue.pick(w ? 'watch' : 'patrol'));
            });
            if (see && this.imm < T && of) {
                this.sus += dt * (of === 'bojka' ? 3 : 1);
                if (this.sus > 1.1 && (!w || of !== 'pijany' && of !== 'dziwny')) {
                    this.sus = 0;
                    this.reason = of;
                    this.lure = 0;
                    if (w)
                        this.watched[of] = T + 6;
                    this.state = 'approach';
                    fun.say(c0.n, w ? PoliceDialogue.warn(of) : of === 'bojka' ? 'Rozdzielić się! Natychmiast!' : 'Halo, proszę pana! Chwileczkę!');
                    G.toast('Policja idzie do ciebie', 'siren');
                }
            }
            else
                this.sus = 0;
            this.stay -= dt;
            const key = 'ruty' + this.S.day;
            if (!w && !this.S.f[key] && see && c0.dist < 12 && Math.random() < dt * 0.03) {
                this.S.f[key] = 1;
                this.reason = 'rutyna';
                this.state = 'approach';
                this.lure = 0;
                fun.say(c0.n, 'Dzień dobry! Rutynowa kontrola, momencik.');
            }
            if (w && (this.t < 0 || Math.min(...this.cops.map(c => c.dist)) > 32)) {
                this.level = 0;
                this.state = 'leave';
                this.t = 40;
            }
            if (!w && this.stay < 0) {
                this.state = 'leave';
                this.t = 40;
            }
        }
        this.cops.forEach((c, i) => c.anim(dt, v[i]));
    }
    fightTick(dt) {
        const F = this.e.life.F();
        this.t += dt * 2;
        if (!F) {
            if (this.state === 'fight')
                this.take('napasc');
            return;
        }
        if (this.t > POLICE_CFG.fightTime && !this.e.modal()) { // paralizator: boli i zabiera oddech, ale nie kończy bójki; unik go mija
            this.t = -POLICE_CFG.fightTime * 0.6;
            for (let i = 0; i < 9; i++)
                this.e.beep(90 + (i % 2) * 60, 0.05, 0.16, 'square', i * 0.055);
            if (F.dg)
                this.e.G.toast('Paralizator przeleciał obok. Ładny unik', 'storm');
            else {
                this.e.life.shk = 1.4;
                F.hp = Math.max(1, F.hp - 14);
                F.st = Math.max(0, F.st - 45);
                F.cd = Math.max(F.cd, 0.9);
                this.e.G.toast('Paralizator! Zatrzęsło tobą, ale stoisz', 'storm');
            }
        }
    }
    leaveTick(dt) {
        let left = 0;
        this.cops.forEach((c, i) => {
            if (!c.n.on)
                return;
            c.look(9, false);
            const d = this.frontDoor(i), v = c.goTo(d[0], d[1], 1.6, dt, 0.7);
            c.anim(dt, v);
            if (Math.hypot(c.pos.x - d[0], c.pos.z - d[1]) < 1.1 || (this.t < 0 && c.dist > 12)) {
                c.show(false);
                this.e.puff(180, 0.14, 0.35);
            }
            else
                left++;
        });
        if (!left) {
            this.state = 'depart';
            if (this.route)
                this.route.v = 0;
            this.rec.fled = 0;
        }
    }
    // ---------- rozmowa i eskalacja ----------
    say(text, o) { const n = this.cops[0].n; this.state = 'contact'; this.e.setTalk(n); this.e.G.voice(n, text); this.e.G.dlg(n, text, o); }
    runOpt() { return { t: '(Uciekaj)', ic: 'run', f: () => { this.e.G.close(); this.startChase(); } }; }
    insultOpt(more) { const t = PoliceDialogue.pick(more ? 'insultMore' : 'insult'); return { t, ic: 'mic', f: () => this.escalate('obelga') }; }
    /** Pierwszy kontakt. */
    contact(reason) {
        const { G } = this.e, s = this.S, me = s.cls, r = this.rec;
        r.n++;
        s.f.byl = 1;
        this.reason = reason;
        const smooth = G.chance(0.34 + s.rep / 220 + (s.kol && s.kol.whisky ? 0.1 : 0) - Math.min(0.2, r.fines * 0.04));
        const line = { zul: 'Panie sierżancie, ja tu jestem zabytek. Mnie nie wolno ruszać.', lump: 'Władzo, znam brata pana szwagra. Ten od przyczepki.', szczoch: '(Pokaż kamizelkę) Kontrola wewnętrzna. Proszę panów o dokumenty.' }[me];
        const ok = { zul: 'Zabytek. Wróbel, sprawdź w rejestrze. Nie ma? To wpisz. Proszę stać dalej, tylko ładniej.', lump: 'Ten od przyczepki?! On mi jeszcze wisi hak. Dobra, nie widziałem pana, a pan niech mu przypomni.', szczoch: 'O kurwa. Przepraszam. Wróbel, chowaj kanapkę! Wszystko zgodnie z procedurą, panie… panie kamizelka!' }[me];
        if (CIEZKIE.includes(reason)) {
            this.say(PoliceDialogue.greet(reason, r.n), [
                { t: 'Dobra. Jedźmy. Przynajmniej podwieziecie.', ic: 'siren', f: () => this.take(reason) },
                { t: { auto: 'To nie ja, ono samo ruszyło. Z górki.', potracenie: 'Sam wbiegł! Ja tylko jechałem po chodniku!', rozboj: 'On mi ten portfel dał. Na pamiątkę.' }[reason], p: 0.12 + s.rep / 500, f: () => { if (Math.random() < 0.12 + s.rep / 500) {
                        this.level = 2;
                        this.say('Wie pan co… nie mam dziś siły na tyle papierów. Mandat i nie chcę pana widzieć do niedzieli.', [{ t: 'Pan jest człowiekiem.', f: () => this.fine(reason) }]);
                    }
                    else
                        this.say('Zapisałem to dosłownie. Sędzia lubi się pośmiać. Zapraszam do radiowozu.', [{ t: 'Zapraszam, zapraszam…', f: () => this.take(reason) }, this.runOpt()]); } },
                this.runOpt()
            ]);
            return;
        }
        const pre = r.fled ? 'To pan nam wtedy uciekł. Mam dobrą pamięć i złe kolana. ' : '';
        r.fled = 0;
        this.say(pre + PoliceDialogue.greet(reason, r.n), [
            { t: PoliceDialogue.pick('calmMe'), ic: 'hand', f: () => this.breath() },
            { t: line, p: smooth, f: () => { if (Math.random() < smooth) {
                    G.xp(30);
                    s.st.nas += 12;
                    this.goodbye(ok);
                }
                else
                    this.say('Ładne. Zapiszę w pamiętniku. A teraz dmuchamy.', [{ t: 'Dobra, dmucham.', f: () => this.breath() }, this.insultOpt(false)]); } },
            this.insultOpt(false),
            { t: 'Chyba panu wypadło 50 zł, panie sierżancie…', p: 0.12, f: () => this.bribe() },
            this.runOpt(),
            { t: '(Popchnij sierżanta)', ic: 'fist', f: () => { G.close(); this.assault(); } }
        ]);
    }
    bribe() {
        const { G, zl } = this.e, s = this.S;
        G.ach('lapowka');
        if (s.money < 50) {
            this.say('Pan mnie próbuje przekupić bez pieniędzy? To jest nowość. To jest teatr.', [{ t: 'Sztuka kosztuje. Dmucham.', f: () => this.breath() }, this.insultOpt(false)]);
            return;
        }
        s.money -= 50;
        UI.pop(-50);
        if (Math.random() < 0.12) {
            this.goodbye('To nie moje. Ale zaopiekuję się. Proszę iść, zanim sumienie wróci z przerwy.');
            return;
        }
        s.st.nas -= 6;
        G.rep(-3);
        this.level = Math.max(1, this.level);
        this.say('Wróbel, notuj: obywatel zwrócił znalezione 50 zł na schronisko. Uczciwy z pana człowiek. I głupi. Tego drugiego nie ma w druku, więc wpiszę coś innego.', [{ t: 'To była pomyłka, przepraszam.', f: () => this.fine('glupi', 'fineIntro') }, this.insultOpt(true)]);
        void zl;
    }
    /** Alkomat i to, co z niego wynika. Kto współpracuje, zwykle kończy na pouczeniu. */
    breath() {
        const { G, beep } = this.e, s = this.S, p = s.pro || 0, v = p.toFixed(2).replace('.', ','), why = this.reason;
        if (p > 2.5)
            G.ach('alkomat');
        if (p < 0.05)
            G.ach('czysto');
        G.adv(4);
        beep(700, 0.7, 0.05);
        beep(p > 0.2 ? 420 : 980, 0.3, 0.06, 'triangle', 0.75);
        this.search(() => {
            if (p >= POLICE_CFG.detoxPromile) {
                const o = [{ t: 'Jadę. Przynajmniej będzie ciepło.', ic: 'bed', f: () => this.take('prosba') }];
                if (this.e.life.fol)
                    o.push({ t: 'Kolega mnie odprowadzi. Prawda, kolego?', p: 0.6, f: () => { if (Math.random() < 0.6)
                            this.goodbye('Dobrze. Kolega bierze odpowiedzialność i pana pod rękę. Do domu, prosto.');
                        else
                            this.take('rekord'); } });
                o.push({ t: 'Nigdzie nie jadę, puśćcie mnie, kurwa!', ic: 'mic', f: () => this.escalate('obelga') }, this.runOpt());
                this.say(PoliceDialogue.pick('tooDrunk', v), o);
                return;
            }
            if (p < 0.2 && ['rutyna', 'pijany', 'pije', 'dziwny'].includes(why)) {
                G.rep(2);
                s.st.nas += 8;
                this.goodbye(PoliceDialogue.pick('outcomeSober'));
                return;
            }
            if (['bojka', 'sika', 'kradziez', 'pobicie', 'jazda', 'zniszczenie'].includes(why) || this.level >= 1) {
                this.say(PoliceDialogue.pick('outcomeFine', v), [{ t: 'Trudno. Niech pan pisze.', f: () => this.fine(why === 'rutyna' ? 'pijany' : why) }, this.insultOpt(this.level > 0), this.runOpt()]);
                return;
            }
            this.level = 1;
            this.goodbye(PoliceDialogue.pick('outcomeWarn', v));
        });
    }
    search(next) {
        const { G } = this.e, s = this.S, k = ['ziolo', 'kometa', 'krasnale', 'torba'].filter(i => G.has(i));
        if (!k.length || Math.random() > 0.55) {
            next();
            return;
        }
        this.say(`A co to? ${ITEMS[k[0]].n}. „Na własny użytek”? Każdy użytek jest czyjś.`, [
            { t: 'To kolegi.', f: () => this.take('towar') },
            { t: '(Zjedz dowody i uciekaj)', p: 0.4, f: () => { if (Math.random() < 0.4) {
                    k.forEach(x => x !== 'torba' && G.take(x, s.inv[x]));
                    G.close();
                    this.startChase();
                    fun.say(this.cops[0].n, 'ON TO ZJADŁ! WRÓBEL, ON TO, KURWA, ZJADŁ!');
                }
                else
                    this.take('towar'); } }
        ]);
    }
    /** Każde kolejne wykroczenie w trakcie interwencji podnosi poziom o jeden. */
    escalate(kind) {
        this.level++;
        this.reason = kind;
        this.e.G.rep(-1);
        this.cops.forEach(c => this.e.G.rel(c.n.id, -4));
        if (kind === 'obelga')
            this.e.G.crowd('hi', 8);
        if (this.level >= POLICE_CFG.arrestLevel) {
            this.take(kind);
            return;
        }
        if (this.level === 1) {
            this.say(PoliceDialogue.warn(kind), [
                { t: PoliceDialogue.pick('calmMe2'), ic: 'hand', f: () => { if (this.S.pro > 0.2)
                        this.breath1();
                    else
                        this.goodbye(PoliceDialogue.pick('calmDown')); } },
                this.insultOpt(true), { t: PoliceDialogue.pick('noise'), ic: 'mic', f: () => this.escalate('halas') }, this.runOpt()
            ]);
            return;
        }
        this.fine(kind, 'fineIntro');
    }
    /** Po ostrzeżeniu, ale z przeprosinami: kończy się bez mandatu, jeśli nie ma nic więcej na sumieniu. */
    breath1() { if ((this.S.pro || 0) >= POLICE_CFG.detoxPromile || ['bojka', 'sika', 'awantura'].includes(this.reason))
        this.breath();
    else
        this.goodbye(PoliceDialogue.pick('calmDown')); }
    /** Mandat: rozmowa, wypisywanie w świecie gry, druczek na ekranie i decyzja gracza. */
    fine(kind, intro = 'fineIntro') {
        const { G } = this.e, n = this.cops[0].n;
        this.level = Math.max(2, this.level);
        const go = () => {
            G.close();
            this.state = 'contact';
            this.e.setModal(1);
            this.e.setTalk(n);
            this.writing = 3.4;
            setTimeout(() => this.writing > 0 && fun.say(n, PoliceDialogue.pick('fineWriting'), 2.4), 700);
            this.onWritten = () => this.ticket(kind);
        };
        this.say(PoliceDialogue.pick(intro), [{ t: '(Czekaj, aż wypisze)', ic: 'receipt', f: go }, { t: 'Niech pan od razu weźmie dwa, przyda się na rozpałkę!', ic: 'mic', f: () => { this.level = 3; this.take('obelga'); } }]);
    }
    ticket(kind) {
        const { G, zl } = this.e, r = this.rec, sum = POLICE_CFG.fines[kind], n = this.cops[0].n;
        this.e.setTalk(n);
        this.e.puff(3400, 0.12, 0.2);
        UI.ticket({ sum, why: REASON_TEXT[kind], nr: 'ŁB ' + String(1000 + r.n * 37 + r.fines * 113).padStart(6, '0'), day: this.S.day + 1, hour: this.e.hour() }, [
            { t: `Przyjmuję mandat (${zl(sum)})`, ic: 'coin', f: () => { this.pay(sum, 'Mandat'); r.fines++; G.crowd2('crowdFine'); this.goodbye(PoliceDialogue.pick('fineOk')); } },
            { t: `Odmawiam. Niech sąd zdecyduje (dług ${zl(Math.round(sum * POLICE_CFG.courtFactor))})`, ic: 'scales', f: () => { this.S.debt = (this.S.debt || 0) + Math.round(sum * POLICE_CFG.courtFactor); r.fines++; this.goodbye(PoliceDialogue.pick('fineCourt')); } },
            { t: '(Zjedz mandat)', ic: 'glod', f: () => { this.S.st.glod += 2; this.S.st.nas += 6; this.level = 3; this.say(PoliceDialogue.pick('fineEat'), [{ t: 'Trochę suchy.', f: () => this.take('obelga') }]); } }
        ]);
    }
    /** Zabiera pieniądze, a brakującą część zapisuje jako dług do odpracowania. */
    pay(v, what) {
        const s = this.S, got = Math.min(s.money, v);
        s.money = Math.round((s.money - got) * 100) / 100;
        this.rec.paid += got;
        if (got)
            UI.pop(-got);
        if (got < v) {
            s.debt = (s.debt || 0) + Math.round((v - got) * 100) / 100;
            this.e.G.toast(`${what}: zapłacone ${this.e.zl(got)}, reszta to dług u sołtysa`, 'receipt');
        }
        else
            this.e.G.toast(`${what} ${this.e.zl(v)} zapłacony`, 'receipt');
        this.e.clamp();
    }
    goodbye(text) {
        this.say(text, [{ t: polRnd(0, 1) < 0.5 ? 'Dziękuję, panie władzo. Spokojnej służby.' : 'Tak jest. Już mnie nie ma.', f: () => {
                    this.e.G.close();
                    this.state = 'watch';
                    this.t = POLICE_CFG.watch;
                    this.imm = this.e.T() + 7;
                    this.e.life.open = 0;
                    this.e.P.crime = 0;
                    this.watched = {};
                    this.rec.cd = this.S.t + 90;
                    this.e.save(1);
                } }]);
    }
    // ---------- pościg i zatrzymanie ----------
    startChase() { this.state = 'chase'; this.t = 0; this.unseen = 0; fun.say(this.cops[0].n, PoliceDialogue.pick('chase')); this.e.G.toast('Uciekaj! Zniknij im z oczu na kilka sekund', 'run'); }
    escaped() {
        const { G } = this.e;
        this.level = 0;
        this.rec.fled = 1;
        this.state = 'leave';
        this.t = 40;
        G.ach('ucieczka');
        G.xp(40);
        this.S.st.nas += 16;
        this.S.polT = this.S.t + 200;
        this.rec.cd = this.S.t + 60;
        fun.say(this.cops[0].n, PoliceDialogue.pick('lost'));
        G.log('Policja szukała podejrzanego przez godzinę. Podejrzany pomagał szukać');
        G.toast('Zgubiłeś ich. Zapamiętali twarz', 'run');
    }
    take(reason) {
        if (this.arrest.active)
            return;
        const { G } = this.e;
        G.close();
        if (this.e.life.F())
            this.e.life.stopFight();
        this.level = 3;
        this.state = 'arrest';
        this.cops.forEach(c => { c.n.foe = 0; c.n.g.guard = 0; c.n.g.down = 0; });
        this.e.life.open = 0;
        this.rec.arrests++;
        if (['napasc', 'ucieczka', 'towar', 'bojka', 'pobicie', 'rozboj', 'auto', 'jazda', 'potracenie', 'zniszczenie'].includes(reason))
            this.S.debt = (this.S.debt || 0) + POLICE_CFG.fines[reason];
        this.arrest.start(reason);
    }
    camera(dt, cam) { if (this.arrest.active) {
        this.arrest.camera(dt, cam);
        return true;
    } return this.detox.camera(dt, cam); }
    status() {
        const s = this.S, l = ['', 'ostrzeżenie', 'mandat', 'zatrzymanie'][this.level];
        if (WSP.on())
            return WSP.status();
        return this.state === 'pobici' ? 'Patrol leży' : this.state === 'poscig' ? 'Pościg! Zgub radiowóz' : this.state === 'chase' ? 'Pościg! Zniknij policji z oczu' : this.state === 'fight' ? 'Bijesz się z policją' : this.state === 'call' ? 'Ktoś dzwoni na policję' : this.state === 'dispatch' && this.reason !== 'rutyna' ? 'Radiowóz w drodze' : this.state === 'arrive' ? 'Nadjeżdża radiowóz' : this.state === 'approach' ? 'Policja idzie do ciebie' : this.state === 'watch' ? 'Policja cię obserwuje' + (l ? ': ' + l : '') : this.state === 'patrol' ? 'Policja w okolicy' : s.debt > 0 ? 'Mandaty: ' + this.e.zl(s.debt) : '';
    }
}
/** Jedyny punkt styku z resztą gry. */
let POL = null;
function policeInit(e) { POL = new PoliceSystem(e); return POL; }
