# Menel Simulator 3D

Czarna komedia o przetrwaniu w Starej Łubiance (64-932). Gra 3D w przeglądarce, na komputer i telefon.

**Tylko dla dorosłych (18+):** przekleństwa, alkohol, papierosy i głupota w dużych dawkach.

## Jak uruchomić

Kliknij dwa razy plik `index.html`. Gra otworzy się w przeglądarce. Nic nie trzeba instalować ani budować, a internet nie jest potrzebny.

Gdyby przeglądarka blokowała pliki z dysku, uruchom mały serwer w tym folderze:

```
python -m http.server 8000
```

i wejdź na `http://localhost:8000`.

## Jak wrzucić na GitHub Pages

1. Załóż na GitHubie nowe repozytorium, publiczne.
2. Kliknij **uploading an existing file** i przeciągnij tam **zawartość** tego folderu, razem z podfolderami `fonts`, `glosy`, `lib`, `licencje`, `postacie` i `ts`. Plik `index.html` musi leżeć na samej górze repozytorium.
3. Kliknij **Commit changes**.
4. Wejdź w **Settings**, potem **Pages**.
5. W polu **Source** wybierz **Deploy from a branch**, w polu **Branch** wybierz `main` i `/ (root)`, kliknij **Save**.
6. Po kilku minutach gra będzie pod adresem `https://TWOJA-NAZWA.github.io/NAZWA-REPOZYTORIUM/`.

To samo z terminala:

```
git init
git add .
git commit -m "Menel Simulator 3D"
git branch -M main
git remote add origin https://github.com/TWOJA-NAZWA/NAZWA-REPOZYTORIUM.git
git push -u origin main
```

## Co jest w plikach

| Plik | Za co odpowiada |
| --- | --- |
| `index.html` | strona startowa, wczytuje resztę |
| `ui.css`, `ui.js` | wygląd i działanie menu, HUD, sklepu, mapy i ustawień |
| `icons.js`, `itemart.js` | ikony i obrazki 3D przedmiotów |
| `game.js` | silnik: pętla gry, gracz, kamera, światło, pogoda, zapis |
| `gfx.js`, `post.js` | tekstury, niebo, szyld sklepu, efekty obrazu |
| `data.js` | układ ulic i budynków |
| `world.js`, `village.js` | sklep, wieś, domy, płoty, znaki, reklamy |
| `cloth.js`, `people.js` | ubrania, ciała, twarze i ruch postaci |
| `story.js`, `dialog.js` | postacie, przedmioty, zadania i dialogi |
| `fun.js` | żarty, kapsle, pyskówki, osiągnięcia, gazetka |
| `life.js`, `alive.js` | przechodnie, bójki, wspólne roboty, śmietniki, pies |
| `auta.js` | 12 modeli aut i radiowóz, wszystkie zmyślone |
| `okolica.js` | stacja paliw, boisko, plac przed sklepem, ognisko |
| `nowi.js` | Kosa, przyjezdni, babki na rowerach, skakanie przez płoty, łupy, stacja |
| `towar.js` | produkty na półkach i ich etykiety |
| `pijany.js` | efekt upojenia |
| `detale.js` | kościół, pawilon, remiza, obie szkoły, boisko i chata pasera |
| `walka.js` | bójki: kombosy, kopniaki, uniki, odbicia, ciosy specjalne i style przeciwników |
| `jazda.js` | kradzież i prowadzenie aut, paliwo, pościg, pirat drogowy i klepsydra |
| `handel.js` | paser, sklepy U Jadzi, Smaczek i punkt apteczny, wymiana rzecz za rzecz |
| `wybory.js` | rozgałęzione sceny, odłożone skutki i pamięć mieszkańców |
| `prace.js` | dziesięć zawodów, awanse, dożynki, własna firma i skarb |
| `rzeka.js` | rzeka Smródka: woda, brzegi, śmieci, papierzaki |
| `alko.js` | alkohole i przelicznik procentów za złotówkę |
| `docinki.js` | charaktery przechodniów, docinki, pyskówki i pogoń z miotłą |
| `klasyki.js` | znane hasła wplecione w sytuacje, kolekcja klasyków, stos kartonów |
| `style.js` | style walki, postawy, charaktery ludzi i zachowanie świadków |
| `dom18.js` | dom z płaskim dachem przy Polnej: bryła, granitowy płot, ogród |
| `odpaly.js` | losowe odpały mieszkańców: tańce, czapka na wietrze, pociąg, kura i inne |
| `promienie.js` | śledzenie promieni na ekranie: odbicia, światło odbite, smugi słońca, miękkie cienie, sonda otoczenia |
| `ulica.js` | sklep Smaczek z wnętrzem, punkt apteczny i dwa domy z ul. Kościuszkowców |
| `teren.js`, `plac.js` | obniżony plac przed sklepem ze schodami, fasada, reklamy, automat paczkowy i skrzynki na listy |
| `mecz.js` | mecz na boisku: Derby Stara Łubianka, rywale, piłka, sędzia, trener, kibice i tablica wyników |
| `zniszcz.js`, `drobnica.js` | zderzenia pojazdów, łamanie słupów, latarni, znaków i płotów, zgłoszenia na policję |
| `kosciol.js` | wnętrze kościoła i ludzie w środku |
| `tiry.js` | tirowcy na stacji i Shakira z Piły |
| `swiatlo.js` | światło latarni: smugi liczone wzdłuż promienia, poświata i plamy na jezdni |
| `bron.js` | przedmioty do walki wręcz: znajdowanie, wyrywanie z ręki, zużycie |
| `wsparcie.js` | trzy fale wsparcia policji po pobiciu patrolu |
| `uzywki.js`, `fx.js` | picie i palenie, dym, kurz i iskry |
| `dzwiek.js`, `dzwieki.js` | odtwarzanie dźwięków i same próbki |
| `trojka.js`, `postacie/` | Walenty, Fikoł i Baryła: dialogi, profile JSON, nagrania i porównanie głosów |
| `glosy/`, `glosy.js`, `glos_wspolne.js` | nagrane głosy postaci i ich odtwarzanie |
| `police.js` | policja, mandaty i izba wytrzeźwień, zbudowane z TypeScriptu w `ts/police` |

Głosy są nagrane z góry. Jeśli zmienisz zdanie, które mówi postać, zagra ono głosem z przeglądarki albo mamrotaniem, bo nagrania pasują do dokładnego tekstu.

Najłatwiej zacząć od `story.js` i `dialog.js`: tam są teksty, ceny i zadania.

## Policja i izba wytrzeźwień (TypeScript)

| Plik w `ts/police` | Za co odpowiada |
| --- | --- |
| `PoliceConfig.ts` | **wszystkie liczby**: kwoty mandatów, czas w izbie, opłata za pobyt, progi promili |
| `PoliceDialogue.ts` | teksty policji, świadków i obsługi izby |
| `PoliceSystem.ts` | zgłoszenia, radiowóz, ostrzeżenie, mandat, pościg |
| `PoliceOfficerAI.ts` | zachowanie funkcjonariuszy |
| `ArrestSystem.ts` | zatrzymanie i droga do radiowozu |
| `DetoxCenter.ts` | izba: pomieszczenie, współlokatorzy, prycza, zwolnienie |
| `DetentionTimer.ts` | licznik czasu do zwolnienia |

Do samej gry nie musisz nic budować, bo gotowy `police.js` jest w paczce. Po zmianie plików `.ts` zbuduj go od nowa (potrzebny Node.js i internet):

```
cd ts
npm install
npm run build
```

Folderu `ts/node_modules`, który wtedy powstanie, nie wrzucaj na GitHuba.

## Zapis gry

Postęp zapisuje się w przeglądarce, osobno dla każdego adresu. Zapis z innego miejsca się nie przeniesie, a wyczyszczenie danych strony go usuwa.

## Źródła i licencje

- Drogi, budynki i przystanki w `data.js`: © autorzy OpenStreetMap, licencja ODbL (https://www.openstreetmap.org/copyright). Tej informacji nie wolno usuwać z gry.
- three.js: MIT. Ikony Phosphor Icons: MIT.
- Kroje Alfa Slab One, Barlow i Overpass: SIL Open Font License.
- Głosy: Piper, polskie głosy darkman, mc_speech i gosia, trenowane na danych CC0.
- Dźwięki: nagrania CC0 z freesound.org i własna synteza. Autorzy są w `licencje/dzwieki.txt`.
- Pełne teksty licencji są w folderze `licencje`.

Postacie, sklep „Szatan”, marki i używki są zmyślone.
