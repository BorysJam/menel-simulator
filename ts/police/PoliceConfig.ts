/* Wszystkie liczby, którymi stroi się policję, mandaty i izbę. Czasy w sekundach prawdziwej gry, kwoty w złotych. */
type Reason = 'bojka' | 'sika' | 'pije' | 'pijany' | 'dziwny' | 'awantura' | 'glupi' | 'rutyna' | 'obelga' | 'halas' | 'ignor' | 'ucieczka' | 'napasc' | 'towar' | 'rekord' | 'prosba' | 'kradziez' | 'pobicie' | 'rozboj' | 'auto' | 'jazda' | 'potracenie' | 'zniszczenie';
/** Sprawy, przy których nie ma pouczenia: od razu na dołek. */
const CIEZKIE: Reason[] = ['rozboj', 'auto', 'potracenie'];

const POLICE_CFG = {
  /** Skarga sąsiadów: gdy zbierze się 100 punktów, ktoś dzwoni po radiowóz. */
  complaint: { fight: 100, kradziez: 62, sika: 45, glupi: 34, halas: 40, awantura: 55, pobicie: 100, rozboj: 140, auto: 100, jazda: 60, potracenie: 130, zniszczenie: 90, drunkPerSec: 2.4, drunkFrom: 1.8, decayPerSec: 1.6, witnessRange: 20 },
  /** Ile trwa telefon i ile jedzie radiowóz, zanim wyłoni się na drodze. */
  callTime: 4.5, dispatch: [7, 14] as [number, number],
  /** Rutynowy patrol: co ile minut świata gry. */
  patrolEvery: [330, 630] as [number, number], patrolStay: [70, 100] as [number, number],
  carStart: 150, carSpeed: 13.5,
  /** Ile sekund po rozmowie policjanci jeszcze patrzą ci na ręce. */
  watch: 26,
  /** Punkty eskalacji: 1 = ostrzeżenie, 2 = mandat, 3 = zatrzymanie. */
  arrestLevel: 3,
  detoxPromile: 2.4,
  fines: { bojka: 300, sika: 100, pije: 100, pijany: 100, dziwny: 100, awantura: 200, glupi: 50, rutyna: 50, obelga: 500, halas: 500, ignor: 200, ucieczka: 300, napasc: 500, towar: 300, rekord: 100, prosba: 0, kradziez: 400, pobicie: 500, rozboj: 900, auto: 1000, jazda: 600, potracenie: 800, zniszczenie: 700 } as Record<Reason, number>,
  /** Odmowa przyjęcia mandatu: sprawa idzie do sądu i kosztuje więcej, ale płaci się później. */
  courtFactor: 1.3,
  fightTime: 15,
  detention: {
    seconds: [90, 180] as [number, number],
    worldHours: [7, 11] as [number, number],
    rate: { stand: 1, sit: 2, sleep: 5 },
    noisePenalty: 8, noiseMax: 24,
    fee: 120, feeRepeat: 30, feeMax: 300,
    rep: -4, promileAfter: 0.15,
    chatEvery: [20, 34] as [number, number]
  }
};
const REASON_TEXT: Record<Reason, string> = {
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
const polRnd = (a: number, b: number): number => a + Math.random() * (b - a);
const polRnd2 = (r: [number, number]): number => polRnd(r[0], r[1]);
