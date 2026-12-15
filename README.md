# Urlop

Wymiar urlopu wypoczynkowego według Kodeksu pracy, dni na żądanie i długie weekendy na najbliższe lata. Liczy w przeglądarce. Nic nie jest wysyłane na serwer.

**Wersja live:** [piolunson.github.io/2026-12-15-urlop](https://piolunson.github.io/2026-12-15-urlop/)

## Jak działa

- Staż pracy i okres nauki (art. 155) decydują, czy pula to 20 czy 26 dni. Okresów nauki nie sumuje się.
- Etat i niepełny rok dają urlop proporcjonalny. Niepełny dzień jest zaokrąglany w górę, jeden raz.
- Zaległy urlop schodzi pierwszy. Dni na żądanie (do 4) są częścią puli, nie dodatkiem.
- Lista mostów przy świętach ustawowych: ile dni wolnego dostajesz za 1–4 dni urlopu. Wynik można wrzucić do kalendarza.
- Zakres dat pomija soboty, niedziele i święta. Plan zostaje w `localStorage`.

To uproszczenie art. 154–155³ i 167². Nie liczy urlopu godzinowego, opiekuńczego, okolicznościowego ani bezpłatnego i nie zastępuje kadr.

## API

Brak. Święta ruchome liczy lokalny algorytm Wielkanocy. Aplikacja działa offline po wczytaniu plików.

## Pliki

Czysty HTML, CSS i JS, bez budowania i bez kluczy.

## Licencja

MIT
