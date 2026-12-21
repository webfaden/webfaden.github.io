## ADDED Requirements

### Requirement: Projektzugriff
Die Übersicht MUST jedes nutzbare Projekt als eigene Karte mit getrenntem Start-, Info- und Pin-Bereich anbieten.

#### Scenario: Anwendung starten
- **WHEN** eine Person eine Karte oder einen angepinnten Link öffnet
- **THEN** bleibt die Übersicht im ursprünglichen Fenster und die App öffnet separat

#### Scenario: Wiederkehrende Besucherin
- **WHEN** eine Person zwei Projekte anpinnt und die Übersicht im gleichen Browserprofil neu öffnet
- **THEN** sind beide Projekte oben erreichbar und lassen sich wieder lösen

### Requirement: Versionshistorie
Die Übersicht MUST Projektinformationen mit belegten Veröffentlichungen anzeigen.

#### Scenario: Informationen aufrufen
- **WHEN** eine Person die Info-Schaltfläche verwendet
- **THEN** sieht sie Beschreibung, monatlich gruppierte Versionen und ihre Änderungen innerhalb der Übersicht

#### Scenario: Aktualisierung nicht verfügbar
- **WHEN** die entfernte Historie fehlt oder ungültig ist
- **THEN** bleibt die mitgelieferte Historie verfügbar und das Projekt erreichbar

#### Scenario: Nummer am Titel
- **WHEN** eine Person die Übersicht aufruft
- **THEN** zeigt jede Karte die aktuelle dreiteilige Versionsnummer und den Veröffentlichungsmonat des verlinkten Stands

#### Scenario: Versionsnummer bedienen
- **WHEN** die Nummer dreimal schnell angeklickt oder angetippt oder per Tastatur aktiviert wird
- **THEN** öffnet sich die Historie als Dialog und der Kartenziel-Link bleibt geschlossen

#### Scenario: Privat markierte Anwendung
- **WHEN** eine private App in der Übersicht steht
- **THEN** erscheinen nur freigegebene Metadaten ohne Abruf der privaten Historie

#### Scenario: Historie der Übersicht und der öffentlichen Projekte
- **WHEN** eine Person die Version der Übersicht oder einer öffentlichen App aktiviert
- **THEN** erscheinen die Versionen unter je einer Monatsüberschrift und enthalten auch in den Quelldaten keine Veröffentlichungstage

### Requirement: Aktualisierung bei geöffneten Fenstern
Die Übersicht MUST ein vollständiges Update bei geöffneten Fenstern übernehmen und laufende Eingaben erhalten.

#### Scenario: Wechsel mit zwei offenen Fenstern
- **WHEN** ein Update vollständig geprüft ist und in einem Fenster gesucht wird
- **THEN** lädt das unbenutzte Fenster die neue Fassung und die aktive Suche bleibt mit einer Möglichkeit zum Aktualisieren erhalten

#### Scenario: Fehlerhafte Auslieferung
- **WHEN** eine Datei nicht zur neuen Fassung passt
- **THEN** bleibt der vorige Stand auch offline mit Pins verfügbar und ein erneuter Versuch ist möglich
