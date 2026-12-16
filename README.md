# webfaden

[Projektübersicht öffnen](https://webfaden.github.io/)

Die statische Startseite benötigt weder einen Build noch externe Bibliotheken.
Um die PWA lokal zu testen, im Projektordner
`python -m http.server 8000 --bind 127.0.0.1` ausführen und
[localhost](http://127.0.0.1:8000/) öffnen.

## Installation und Offline-Nutzung

Die Schaltfläche „Installieren“ öffnet den Systemdialog, wenn der Browser ihn
anbietet. Sonst zeigt sie die Schritte für das Browsermenü. Die installierte
App öffnet sich im eigenen Fenster und blendet die Schaltfläche aus.

Nach der ersten erfolgreichen Online-Einrichtung sind die Projektübersicht,
die Illustrationen und die Projektdetails auch offline verfügbar. Die Links
führen auf andere Domains. Die einzelnen Apps verwalten ihre Daten selbst.

`manifest.webmanifest` legt App-Name, Icons und Startadresse fest.
`sw.js` speichert nur die dort aufgeführten Dateien. Online werden aktuelle
Dateien abgerufen und für den nächsten Offline-Start zwischengespeichert.
Bei einer neuen Datei auch die Liste `files` in `sw.js` ergänzen und die
Cache-Version erhöhen. Zum Testen nach der ersten Aktivierung des Service
Workers den Browser offline schalten und die Startseite neu laden.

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
