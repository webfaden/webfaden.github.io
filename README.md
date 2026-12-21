# webfaden

[Projektübersicht öffnen](https://webfaden.github.io/)

Die statische Startseite benötigt weder einen Build noch externe Bibliotheken.
Um die PWA lokal zu testen, im Projektordner
`python -m http.server 8000 --bind 127.0.0.1` ausführen und
[localhost](http://127.0.0.1:8000/) öffnen.

## Installation und Offline-Nutzung

Falls eine ältere Installation noch Projekte vermissen lässt, die [Übersicht aktualisieren](https://webfaden.github.io/aktualisieren/). Dieser Einstieg kommt direkt aus dem Netz. Nach ausdrücklicher Auswahl kann ein fertig heruntergeladenes Update auch bei geöffneten Fenstern aktiviert werden. Pins bleiben erhalten.

Die Schaltfläche „Installieren“ öffnet den Systemdialog, wenn der Browser ihn
anbietet. Sonst zeigt sie die Schritte für das Browsermenü. Die installierte
App öffnet sich im eigenen Fenster und blendet die Schaltfläche aus.

Nach der ersten erfolgreichen Online-Einrichtung sind die Projektübersicht,
die Illustrationen und die Projektdetails auch offline verfügbar. Die Links
führen auf andere Domains. Die einzelnen Apps verwalten ihre Daten selbst.

## Ein Projekt aufnehmen

1. Einen `article` aus [index.html](index.html) kopieren. Eine dauerhafte, eindeutige ID aus Kleinbuchstaben, Zahlen und Bindestrichen vergeben. Anzeigename, URL, Kategorie, Symbol, Kurztext, Detailtext und Vorschau anpassen. Bei Umbenennung die ID erhalten. Pins sind lokal an diese ID gebunden.
2. In [style.css](style.css) die Farben für Karte, Schnellzugriff und Dialog gemeinsam festlegen. Das Vorschaubild nutzt derzeit eine Illustration. Für Screenshots nur neutrale Beispieldaten verwenden, Bildpfad und Abmessungen anpassen und den Ausschnitt bei 360 und 540 Pixeln prüfen.
3. Eine freigegebene Historie in `releases/<id>.json` ablegen. Die aktuelle Fassung steht zuerst. Beispiele im [Verlauf von Bildwerk](releases/bildwerk.json). Der Titel ist vom Repository-Namen unabhängig.
4. Bei einer öffentlichen Quelle den folgenden Abschnitt beachten.

## Datenformat

```json
{
  "schema": 1,
  "id": "beispiel",
  "releases": [
    {
      "version": "1.0.0",
      "date": "2026-01-15",
      "changes": ["Die erste Ausgabe ist verfügbar."]
    }
  ]
}
```

Der Dienst liefert die vollständige Historie mit stabiler Kennung, eindeutigen Versionsnamen und echten Kalendertagen. Die Liste beginnt mit der neuesten Veröffentlichung, auch am selben Tag. Fehlende frühere Versionen oder Änderungen der Reihenfolge führen zum Rückfall auf die mitgelieferte Fassung.

## Versionsanzeige und Abgleich

Die [eigene Historie](releases.json) und die Dateien in [releases](releases/) bestimmen die Anzeige. Drei schnelle Klicks oder Berührungen auf der kleinen Nummer öffnen die Historie. Per Tastatur genügt Enter oder die Leertaste. Die Infotaste bleibt ein zusätzlicher Einstieg. Escape und Schließen führen zurück. Datum und Nummer stehen bereits im HTML.

- `node tools/sync.mjs` gleicht die öffentlichen Dateien von Bildwerk, Intervalltimer, Klarzeigen und Merkwerk anonym ab. Der [Workflow](.github/workflows/app-versions.yml) ist für Minute 17 und 47 jeder Stunde vorgesehen und lässt sich manuell starten. Er aktualisiert nur veröffentlichte Versionsdaten und die daraus erzeugten Dateien auf `main`. Die Karten laden diese JSON-Dateien beim Aufruf, bei der Rückkehr zur Seite und beim Öffnen der Details über GitHub nach. Damit bleibt die Auslieferung der Seite über `gh-pages` von der Datenpflege getrennt.
- Bei jeder Freigabe den Abgleich direkt ausführen. Für eine neue öffentliche Site die ID in `tools/sync.mjs` ergänzen und im Artikel den gleichen Feedpfad wie bei den übrigen öffentlichen Karten verwenden. Das Werkzeug akzeptiert nur die jeweilige Projektkennung, echte Kalendertage, dreiteilige Nummern und nicht leere Änderungslisten. Ein ungültiger, unvollständiger oder älterer Stand ersetzt keine gültige Historie. Die letzte geprüfte Fassung bleibt auch offline lesbar, soweit der Browser die Speicherung erlaubt.
- Bei Haushalt zählt ausschließlich die verlinkte Produktion. Die Ausgaben 124 und 125 vom selben Tag stehen unter 0.55.0, ihre ursprünglichen Kennungen bleiben im Verlauf erhalten. Nach einer bestätigten Produktivfreigabe `node tools/sync.mjs --haushalt <Pfad-zur-ausgelieferten-releases.json> <bestätigtes-x.y.z>` aufrufen. Der Abgleich übernimmt nur den obersten Eintrag, falls seine Version mit der Freigabe übereinstimmt. Die vorherigen öffentlichen Einträge bleiben erhalten. Testfreigaben bleiben außerhalb des Verzeichnisses.
- Für Schnipsel nach der erfolgreichen privaten Veröffentlichung `node tools/sync.mjs --schnipsel <Pfad-zur-lokalen-releases.json>` ausführen und die erzeugten Dateien prüfen und übertragen. Nur die beiden freigegebenen Felder für Version und Datum stehen als `current` im öffentlichen Datensatz. Die Liste bleibt leer. Die Karte trägt `data-private` und die Markierung „Privat“. Weder die Übersicht noch der Workflow fragen den privaten Host ab.
- Die frühere Kennung v1 des Timers ist als 1.0.0 eingeordnet. Klarzeigens Offline-Korrektur vom 16.12.2026 erhielt nachträglich die Nummer 1.5.1. Die früheren lokalen Bildwerk-Ausgaben sind anhand ihrer Entwicklungsstände datiert.

## Prüfung und Auslieferung

Nach Änderungen an ausgelieferten Dateien `node tools/offline.mjs` ausführen und die aktualisierte [sw.js](sw.js) mit übernehmen. Die Dateiliste und die Cache-Kennung entstehen aus den statischen Dateien. Neue Fassungen werden nach erfolgreicher Installation aktiv, sobald alte Fenster geschlossen sind oder die Aktualisierung ausdrücklich bestätigt wurde. Die Offline-Übersicht berührt keine fremden App-Caches.

- `node --test tests/versions.test.mjs` prüft die Trennung von Test, privater Fassung und öffentlicher Historie.
- `node tools/offline.mjs --check` prüft die Aktualität der Offline-Dateien.
- `node tests/ui.mjs` startet einen lokalen Testserver mit temporären Browserprofilen. Voraussetzung ist Playwright Core mit Chromium. Bei externer Installation `PLAYWRIGHT_MODULE` und `BROWSER_EXECUTABLE` setzen.
- `openspec validate project-cards --strict` prüft die [aktive Änderung](openspec/changes/project-cards/proposal.md).

Geprüft am 21.12.2026 unter Windows mit [Node.js 24.24.0](https://nodejs.org/en/blog/release/v24.24.0) aus der 24er-LTS-Linie, [Playwright Core 1.66.1](https://github.com/microsoft/playwright/releases/tag/v1.66.1), [Edge 159.0.4402.72](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-relnote-stable-channel) und [OpenSpec 2.4.1](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.1). Die lokale Prüfung umfasst 320 bis 1280 Pixel, Touchsimulation, Tastatur, parallele Tabs, blockierten Speicher, die Kennzeichnung privater Projekte, externe Versionsdaten, Offline-Neustart sowie fehlgeschlagene und wiederholte Updates. Die gestalterische Abnahme und ein Test auf einem echten Mobilgerät stehen aus.

`main` enthält den Entwicklungsstand. Die Veröffentlichung erfolgt nach Prüfung über den Branch `gh-pages` aus dem Wurzelverzeichnis. Bei einer Rücknahme den letzten guten Stand durch einen neuen Commit wiederherstellen und die Offline-Dateien erneut prüfen.
