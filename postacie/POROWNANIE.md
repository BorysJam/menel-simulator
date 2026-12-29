# Trzy oryginalne postacie: porównanie głosów

Wszystkie trzy głosy są syntetyczne (Piper, dane CC0) i przerobione według plików `voice_profile.json` oraz `emotions.json`. Żaden nie powstał z nagrań prawdziwej osoby i żaden nie ma nikogo przypominać.

| | Walenty | Fikoł | Baryła |
| --- | --- | --- | --- |
| Wysokość Hz (mediana) | 124,03 | 173,07 | 94,2 |
| Zakres intonacji (półtony) | 12,89 | 17,74 | 17,3 |
| Tempo (sylaby/s mowy) | 5,85 | 6,79 | 5,26 |
| Udział pauz | 0,42 | 0,27 | 0,25 |
| Dynamika dB | 12,61 | 12,34 | 13,74 |
| Jasność widma Hz | 2058,37 | 1346,75 | 1224,84 |
| Średnia długość s | 4,52 | 3,16 | 4,86 |
| Zgodność rozpoznanego tekstu (Whisper small) | 96% | 88% | 92% |

## Czym się różnią

- **Walenty** robi najdłuższe pauzy: cisza zajmuje ponad 40% nagrania. Krótkie zdania, powtórzenia, podniesiony ton przy rozkazach.
- **Fikoł** ma najwyższy głos, najszybsze tempo i duże skoki intonacji. Przez pośpiech bywa najmniej wyraźny.
- **Baryła** ma najniższy głos z chrypą, najwolniejszą wymowę i nieco większe skoki głośności niż pozostali. Przeciąga i mocno akcentuje.

## Co sprawdzono, a czego nie

Wysokość, tempo, pauzy i dynamikę zmierzono programem, a wyraźność sprawdziło automatyczne rozpoznawanie mowy. Naturalności i emocji nikt jeszcze nie ocenił na słuch, więc to zostaje dla ciebie.

## Pliki

- `nagrania/<postać>_01…10_<emocja>.mp3`: po 10 zdań testowych
- `nagrania/<postać>_wszystkie.mp3`: te same zdania po kolei
- `nagrania/dialog_1…4_wszyscy_troje.mp3`: wspólne rozmowy całej trójki
- `<postać>/voice_profile.json`, `personality.json`, `speech_style.json`, `emotions.json`, `dialogi.json`

Po zmianie treści w `zrob.py` uruchom `python zrob.py`. Odtworzy pliki JSON i `trojka.js`.
