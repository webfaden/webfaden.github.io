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
- **THEN** sieht sie Beschreibung, Versionen, Veröffentlichungsdaten und Änderungen innerhalb der Übersicht

#### Scenario: Aktualisierung nicht verfügbar
- **WHEN** die entfernte Historie fehlt oder ungültig ist
- **THEN** bleibt die mitgelieferte Historie verfügbar und das Projekt erreichbar

#### Scenario: Nummer am Titel
- **WHEN** eine Person die Übersicht aufruft
- **THEN** zeigt jede Karte die aktuelle dreiteilige Versionsnummer und das Veröffentlichungsdatum des verlinkten Stands

#### Scenario: Versionsnummer bedienen
- **WHEN** die Nummer dreimal schnell angeklickt oder angetippt oder per Tastatur aktiviert wird
- **THEN** öffnet sich die Historie als Dialog und der Kartenziel-Link bleibt geschlossen

#### Scenario: Privat markierte Anwendung
- **WHEN** eine private App in der Übersicht steht
- **THEN** erscheinen nur freigegebene Metadaten ohne Abruf der privaten Historie
