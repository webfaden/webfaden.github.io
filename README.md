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

## Ein Projekt aufnehmen

1. Einen `article` aus [index.html](index.html) kopieren. Eine dauerhafte, eindeutige ID aus Kleinbuchstaben, Zahlen und Bindestrichen vergeben. Anzeigename, URL, Kategorie, Symbol, Kurztext, Detailtext und Vorschau anpassen. Bei Umbenennung die ID erhalten. Pins sind lokal an diese ID gebunden.
2. In [style.css](style.css) die Farben für Karte, Schnellzugriff und Dialog gemeinsam festlegen. Das Vorschaubild nutzt derzeit eine Illustration. Für Screenshots nur neutrale Beispieldaten verwenden, Bildpfad und Abmessungen anpassen und den Ausschnitt bei 360 und 540 Pixeln prüfen.
3. Eine freigegebene Historie in `releases/<id>.json` ablegen. Die aktuelle Fassung steht zuerst. Beispiele im [Verlauf von Bildwerk](releases/bildwerk.json). Der Titel ist vom Repository-Namen unabhängig.
4. Bei einem öffentlichen Feed zusätzlich `data-feed="https://example.org/releases.json"` am Artikel setzen. Der Server muss lesende anonyme CORS-Anfragen von der Übersicht erlauben. Bei jedem Öffnen der Infoansicht lädt sie die aktuellen Daten ohne Cookies nach. Fällt der Abruf aus, bleibt die mitgelieferte Historie lesbar. Keine privaten Zugangsdaten einbetten.
5. Ohne CORS die freigegebene Datei beim Release im selben Format aktualisieren und die Übersicht neu ausliefern. Auch bei einer direkten Quelle den Offline-Stand regelmäßig erneuern.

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

Bei älteren Projekten stammen die Einträge aus freigegebenen Versionsnotizen, veröffentlichten Paketen und Bereitstellungsdaten. Ohne belegte Nummer oder Veröffentlichungstag ist das entsprechende Feld dort ausnahmsweise `null`. Der Haushaltsverlauf folgt der korrigierten historischen Zählung. Teststände erscheinen nur, wenn sie tatsächlich auf der öffentlichen Adresse liefen.

Für Merkwerk bei jeder Freigabe die öffentliche `releases.json` der App unverändert nach [releases/merkwerk.json](releases/merkwerk.json) übernehmen. Die Übersicht verwendet diesen Stand auch offline.

Bei privaten Projekten nur die ausdrücklich freigegebenen Angaben aufnehmen. Wie bei Schnipsel den Artikel mit `data-private` und den Link mit dem sichtbaren Hinweis „Privat“ kennzeichnen. Die Übersicht übernimmt den Hinweis auch beim Anpinnen. Die lokale JSON-Datei enthält dann eine leere Liste `releases`. Der Offline-Generator weist Versionseinträge und `data-feed` bei solchen Karten zurück. Die Zugriffskontrolle liegt beim Zielprojekt.

## Prüfung und Auslieferung

Nach Änderungen an ausgelieferten Dateien `node tools/offline.mjs` ausführen und die aktualisierte [sw.js](sw.js) mit übernehmen. Die Dateiliste und die Cache-Kennung entstehen aus den statischen Dateien. Neue Fassungen werden erst nach erfolgreicher Installation und dem Schließen alter Fenster aktiv. Die Offline-Übersicht berührt keine fremden App-Caches.

- `node tools/offline.mjs --check` prüft die Aktualität der Offline-Dateien.
- `node tests/ui.mjs` startet einen lokalen Testserver mit temporären Browserprofilen. Voraussetzung ist Playwright Core mit Chromium. Bei externer Installation `PLAYWRIGHT_MODULE` und `BROWSER_EXECUTABLE` setzen.
- `openspec validate project-cards --strict` prüft die [aktive Änderung](openspec/changes/project-cards/proposal.md).

Geprüft am 21.12.2026 unter Windows mit [Node.js 24.24.0](https://nodejs.org/en/blog/release/v24.24.0) aus der 24er-LTS-Linie, [Playwright Core 1.66.1](https://github.com/microsoft/playwright/releases/tag/v1.66.1), [Edge 159.0.4402.72](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-relnote-stable-channel) und [OpenSpec 2.4.1](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.1). Die lokale Prüfung umfasst 320 bis 1280 Pixel, Touchsimulation, Tastatur, parallele Tabs, blockierten Speicher, die Kennzeichnung privater Projekte, externe Versionsdaten, Offline-Neustart sowie fehlgeschlagene und wiederholte Updates. Die gestalterische Abnahme und ein Test auf einem echten Mobilgerät stehen aus.

`main` enthält den Entwicklungsstand. Die Veröffentlichung erfolgt nach Prüfung über den Branch `gh-pages` aus dem Wurzelverzeichnis. Bei einer Rücknahme den letzten guten Stand durch einen neuen Commit wiederherstellen und die Offline-Dateien erneut prüfen.
