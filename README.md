# webfaden

[Projektübersicht öffnen](https://webfaden.github.io/)

Die statische Startseite benötigt weder einen Build noch externe Bibliotheken.
Zum Testen reicht es, `index.html` zu öffnen. Alternativ im Projektordner
`python -m http.server 8000 --bind 127.0.0.1` ausführen und
[localhost](http://127.0.0.1:8000/) öffnen.

## Projekte pflegen

In `index.html` steht pro Projekt ein `article` im Abschnitt `.projects`.
Für eine App mit Direktlink den Aufbau von Bildwerk kopieren, für einen
Direktlink mit zusätzlichen Projektdetails den von Klarzeigen. ID, Titel, Illustration, Beschreibung und
gegebenenfalls Zieladresse anpassen. Die Illustrationen haben das Format 600 × 360.
Die Seite ruft keine Daten von GitHub ab. Neue Repositories erscheinen
erst nach einem manuellen Eintrag.

## Veröffentlichung

Der Branch `gh-pages` enthält die ausgelieferte Seite direkt im Wurzelverzeichnis.
Änderungen an `main` nach dem Testen auf `gh-pages` übernehmen. Der bisherige
React-Entwurf bleibt in der Git-Historie erhalten.
