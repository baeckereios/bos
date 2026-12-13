/* ================================================================
   BäckereiOS · Satellite — App-Registry
   ================================================================
   CHANGELOG (Kopf, neu seit 21.10.2026)
     2026-12-13 · 07:45 · Tagesinfo, Stufe 3 „gibt's nicht“ (Anweisung KC 13.12. 07:09; Kern-Ja Ulf
       07:06 „Ja natürlich“): neuer Eintrag druckzentrale_tagesinfo (Kachel „Tagesinfo“, Bereich
       Produktion, Kind im Hub druckzentrale, OHNE roles, ohne direkt, ohne Zeile in
       bos_permissions.js — für alle wie der Hub). Sonst unverändert. Siehe
       zeitkontext/_protokolle/SESSION_2026-12-09_PRODUKTE_JE_TAG_AUS_BAU.md Teil D.
     2026-11-19 · 09:28 · Zwei neue Namen (Zusatz KC allgemein 19.11. 09:25; Ulf 09:21/09:25): lager_anfordern
       heißt „Rohstoffe holen“ (vorher „Lager anfordern“ — klang nach Bestellung beim Lieferanten),
       mitbringer heißt „Bleche & Material“ (vorher „Mitbringer“). NUR das Feld name; id, url, haken,
       hub und alles andere unverändert. Die Haken in der Kontenverwaltung und der Druckname
       tragen weiter die alten Wörter (eigene Baustelle, Bau-Doku).
     2026-11-19 · 08:58 · Startbildschirm-Hubs (Anweisung KC allgemein 19.11. 08:16, Go 08:53;
       Ulf 19.11. 08:04–08:15). Neue Felder umzug, ersetzt, abschnitte (am Hub) und abschnitt
       (am Kind), unten bei den Feldern beschrieben; der Launcher liest sie ab v3.12.
       NEU: Hubs mein_dienst („Mein Dienst“), lager („Lager“), konfiguration („Konfiguration“,
       nur admin, vier Abschnitte, ersetzt den aufgelösten Hub produkt_config); Einträge
       zeitkontext_global und zeitkontext_hamster (dieselbe Seite mit ?ansicht=…, nur admin).
       GEÄNDERT: druckzentrale ohne roles (für alle) und mit umzug; hub-Feld neu an wunschtag,
       urlaub_anfrage, mein_konto (mein_dienst), schnelldruck (druckzentrale), lager_zaehlen,
       lager_anfordern, mitbringer (lager), konten_verwaltung, personalakte,
       produkt_config_editor, produkt_config_sync, lager_editor, nfc_qr_zentrale (konfiguration,
       je mit abschnitt). Namen: zeitkontext_editor „Zeitkontext“, produkt_config_editor
       „Produkte bearbeiten“, produkt_config_sync „Produkte Import/Export“, lager_editor
       „Lager einrichten“ (Symbol 🗃️). ENTFERNT: Eintrag produkt_config (aufgelöst).
       Keine id, keine url, kein direkt, keine Rolle eines Kindes geändert.
       bos_permissions.js in derselben Lieferung. Siehe _protokolle/
       SESSION_2026-11-19_STARTBILDSCHIRM_HUBS_BAU.md.
     2026-11-18 · 19:40 · Personalakte Lieferung A (Go KC 18.11. 04:42, Start 19:37): neuer Eintrag
       personalakte (Kachel „Personalakte“, Bereich Verwaltung, roles ['admin'], kein haken,
       kein direkt). Gleich dem admin-Block in bos_permissions.js (sonst fail-open für alle).
       Die Seite selbst verlangt zusätzlich das Admin-Passwort. Sonst unverändert.
     2026-11-18 · 02:24 · Mitbringer, #183 (Go KC 18.11. 01:31): neuer Eintrag mitbringer
       (Kachel „Mitbringer“, Bereich Produktion, OHNE roles und OHNE haken — für alle
       Konten da, kein direkt). Sonst unverändert.
     2026-11-16 · 09:27 · Lager Stufe 3a, #169 (Freigabe KC 16.11. 08:44/08:49): neuer
       Eintrag lager_anfordern (Kachel „Lager anfordern“, Bereich Produktion, nur über
       die Haken lagerAnfordern ODER lagerBestellen, kein roles, kein direkt). Sonst unverändert.
     2026-11-11 · 07:09 · Lager Stufe 2, #120 (Freigabe KC 11.11. 06:43): neuer
       Eintrag lager_zaehlen (Kachel „Lager zählen“, Bereich Produktion, nur
       über den Haken lagerZaehlen, kein roles, kein direkt). Sonst unverändert.
     2026-11-11 · 01:15 · Zusammengeführt (Kontroll-Chat Lager): Lieferung Lager
       Stufe 1 (gebaut auf Paket 01.11., 22:25) mit Stand Paket 10.11., 09:33
       (Eintrag produktionsplaner_bestellungen). Nur beide Einträge behalten.
     2026-11-08 · 15:38 · Produktionsplaner Schritt 1 (Go Kontroll-Chat
       08.11., 14:45, Freigabe §3): neuer Eintrag produktionsplaner_bestellungen
       (Kind-Kachel „Bestellungen“ im Hub produktionsplaner, direkt:
       'anmeldung', Rollen wie die Übersicht). Sonst unverändert.
     2026-11-02 · 01:04 · Lager Stufe 1, #120 (Freigabe KC 01.11. 23:03 /
       02.11. 00:17): neuer Eintrag lager_editor (Kachel „Lager“, Bereich
       Verwaltung, nur Rolle admin, kein direkt — nicht für QR/NFC gedacht).
       bos_permissions.js: lager_editor nur im admin-Block. Sonst unverändert.
     2026-10-27 · 08:12 · Nachrichtenzentrale Stufe 1c, #131 (Bauplan, Go KC
       07:54): Eintrag nachrichtenzentrale bekommt url
       'nachrichtenzentrale/nachrichtenzentrale.html' und status 'live'.
       pinned, zaehler, kein roles, kein direkt bleiben (K-c: über die Tür
       mit ?weiter=, kein QR-Ziel). Sonst unverändert.
     2026-10-26 · 17:18 · Nachrichtenzentrale Stufe 1a, #131 (Bauplan 17:01,
       Go KC 17:07, pinned: Ulf 17:15): neuer Eintrag nachrichtenzentrale
       (Kachel „Nachrichten“, Bereich Allgemein, geplant, ohne roles,
       pinned, zaehler). Neues optionales Feld zaehler (Zahl an der Kachel,
       bos_kachel_zahlen.js) im Kopf dokumentiert. Für die Mechanik „Zahl an
       der Kachel“ wurde der Launcher EINMAL angefasst (launcher.html v3.8);
       ab jetzt gilt wieder: Satellit will eine Zahl → nur das Feld setzen.
       Sonst unverändert.
     2026-10-23 · 23:04 · Maschinenseite Stufe A (Bauplan Go KC 22:22):
       neuer Eintrag maschinenseite (Kachel „Maschinen“, Bereich Produktion,
       fünf Rollen, direkt: 'anmeldung'). Sonst unverändert.
     2026-10-21 · 11:07 · #110 BackStore wie ein App Store
       (Bauplan freigegeben KC 10:27). Neu: BOS_BEREICHE und
       BOS_BEREICH_VON am Dateiende (eine Liste der Bereiche für BackStore,
       Kontenverwaltung und NFC-/QR-Zentrale). Feld beschreibung aus dem
       Kopf entfernt (Texte in der Datenbank). Kein App-Eintrag geändert.
   ----------------------------------------------------------------
   Neuen Satelliten andocken = hier einen Eintrag hinzufügen.
   Der Launcher-Code selbst wird dafür NICHT angefasst.

   Das spiegelt das Mechanik-/Bedeutungs-Schicht-Prinzip aus dem
   Fundament-Dokument: der Launcher weiß nur "hier ist eine Liste
   von Kacheln", nicht was jede einzelne App inhaltlich tut.

   Felder je App:
     id     — eindeutiger, stabiler Schlüssel (wie legacyKey: NIE
              umbenennen, sonst verliert der Nutzer seine lokale
              Sortierung/Anpassungen für diese Kachel)
     name   — Anzeigename auf der Kachel
     icon   — Emoji als Platzhalter fürs Icon (später ggf. Asset)
     color  — Akzentfarbe der Kachel (Hex)
     url    — relativer Pfad zur App-Seite, die im Fenster geöffnet
              wird. null = noch nicht gebaut → Kachel ist sichtbar,
              aber öffnet nur einen Platzhalter ("geplant")
     status — 'live' | 'geplant' | 'system'
     type   — optional. 'hub' = öffnet keine App, sondern eine
              Zwischenseite mit mehreren verwandten Aktionen als
              gleichrangige Kacheln (wie der OpenOffice-Startbildschirm:
              Text/Tabelle/Präsentation nebeneinander). 'system' = Kern-
              Funktion des Launchers selbst (z.B. Einstellungen), kein
              externer Satellit. Fehlt das Feld → normale App-Kachel.
     hub    — optional. Verweist auf die id einer Hub-Kachel. Diese
              Kachel erscheint dann NICHT auf dem Hauptbildschirm,
              sondern nur innerhalb dieses Hubs. Kein Sonderbau pro
              Hub — jede Hub-Kachel sammelt einfach alle Einträge mit
              passendem hub-Wert automatisch ein.
     roles  — welche Rollen (siehe bos_launcher_roles.js) diese
              Kachel sehen dürfen. Fehlt das Feld komplett → für
              ALLE Rollen sichtbar. Rollen-Definitionen selbst
              stehen bewusst NICHT hier, sondern in der eigenen
              Datei — gleiche Trennung wie Stammdaten/Verlauf.
              Bei Hub-Kindern zusätzlich zur eigenen Rolle auch von
              der roles-Angabe der Hub-Kachel selbst abhängig (die
              muss mindestens sichtbar sein, damit man reinkommt).
     pinned — NEU (02.09.2026, siehe BACKSTORE_DOKU.md). optional,
              Standard false. true = Kachel ist immer auf dem Desktop
              vorhanden, unabhängig vom BackStore-Install/Deinstall-
              Zustand (profileData.installed) — aktuell nur beim
              BackStore selbst gesetzt. Betrifft NUR launcher.html/
              renderGrid(), keine Zugriffsprüfung (die läuft weiter
              separat über roles/BOS_ACCESS.can()).
     bereich — NEU (05.09.2026, siehe SESSION_2026-09-05_KONTEN_ROLLEN_
              KARTE_KONZEPT.md). Reine Anzeige-Gruppierung, keine Zugriffs-
              wirkung. Werte: die ids aus BOS_BEREICHE unten ('produktion' |
              'verbrauch' | 'allgemein' | 'verwaltung' | 'vertrieb_filiale').
              SEIT 21.10.2026 (#110, BackStore wie ein App Store): EINE Liste
              und EINE Regel für alle drei Leser — BackStore, Kontenverwaltung
              (Reiter „Zugriffe“/„Rechte“) und NFC-/QR-Zentrale lesen
              BOS_BEREICHE (Reihenfolge, Titel) und BOS_BEREICH_VON(app):
              fehlt das Feld → 'allgemein' (die offenen Werkzeuge), unbekannter
              Wert → sichtbar unter 'sonstiges' statt zu verschwinden. Vorher
              hatten Kontenverwaltung und Zentrale je eine eigene Liste mit
              eigener Reihenfolge, und „ohne bereich“ hieß dort „sonstiges“,
              hier „allgemein“. Neuer bereich: Eintrag in BOS_BEREICHE, sonst
              nichts.
     direkt — NEU (03.10.2026, 14:47, siehe nfc_qr/NFC_QR_ZENTRALE_DOKU.md).
              optional. Sagt, ob die Seite einen QR-Code oder NFC-Chip
              bekommen darf, also ohne Launcher direkt aufrufbar ist.
              Werte: 'anmeldung' = die Seite bindet bos_standalone_login.js
              ein (Scannen, Anmeldetür, zurück zur Seite). 'offen' = keine
              Rollen, keine Datenbank, die Seite läuft allein und ohne
              Anmeldung (Taschenrechner, Schnelldruck, Stempeluhr).
              Fehlt das Feld → nicht direkt aufrufbar; die NFC-/QR-Zentrale
              zeigt die Seite dann ausgegraut mit Grund.
              ZWEI WÄCHTER in test_nfc_qr.js: (1) Feld und Seite müssen
              zusammenpassen. (2) Jede Adresse mit direkt steht in
              bos_code_adressen.json. Wer url oder id einer solchen Seite
              ändert, macht den Test rot — die Adresse darf auf Schildern
              und Chips stehen. Schon gedruckt: alte Adresse stehen lassen
              und weiterleiten. Noch nichts aufgehängt: Datei anpassen.
     haken  — NEU (10.10.2026, Reparaturanfrage). optional. Liste von
              Feldnamen im Konto-Dokument (bos_accounts), z. B.
              ['reparaturLesen', 'reparaturMelden', 'reparaturBearbeiten'].
              Ist das Feld gesetzt, entscheidet bos_access.js NICHT über die
              Rollen-Matrix, sondern darüber, ob das Konto einen dieser Haken
              trägt (Profilfeld kontoHaken). Ein solcher Eintrag braucht
              weder roles noch eine Zeile in bos_permissions.js und fällt
              nie auf offen zurück. Er erscheint deshalb auch nicht im
              Reiter „Zugriffe“ der Kontenverwaltung — die Haken stehen dort
              in den Stammdaten. Die Datenbank-Regel muss dieselben Haken
              prüfen, sonst ist die Kachel ein Schild ohne Schloss.
     zaehler — NEU (26.10.2026, Nachrichtenzentrale Stufe 1a, #131). optional.
              true = der Launcher baut die Kachel mit einem Platz für eine
              Zahl oben rechts am Symbol (<span class="bos-tile__zahl">).
              Die Zahl selbst kommt NIE aus der Registry, sondern von einem
              Modul über die Tafel bos_kachel_zahlen.js
              (BOS_KACHEL_ZAHLEN.setze(id, n); ab Stufe 1c
              bos_nachrichten_zahl.js). Fehlt das Feld oder ist es nicht
              true, zeigt die Kachel nie eine Zahl — auch wenn ein Modul eine
              für diese id meldet (so bemalt kein Modul eine fremde Kachel).
              Nur Kacheln des Hauptbildschirms; Hub-Kinder kennen die Zahl
              (noch) nicht. Betrifft nur launcher.html/buildTileEl(), keine
              Zugriffswirkung.
     umzug  — NEU (19.11.2026, Startbildschirm-Hubs). optional, nur an einem Hub
              (type: 'hub'). true = „Hub neuer Art“. Der Launcher (ab v3.12) tut
              für diesen Hub drei Dinge, ohne dass launcher.html angefasst wird:
              (1) UMZUG: Steht ein Kind, das das Konto sehen darf, noch einzeln
                  auf einem Startbildschirm (profileData.installed), ersetzt der
                  Hub das erste dieser Kinder an SEINER Stelle; die übrigen
                  verschwinden vom Startbildschirm und stehen im Hub. Einmalig,
                  von selbst, beim nächsten Laden.
              (2) LEER: Sieht ein Konto kein einziges Kind, erscheint der Hub
                  bei ihm gar nicht (statt „hier gibt es nichts zu sehen“).
              (3) WAISE: Sieht ein Konto ein Kind, aber den Hub nicht (Ausnahme
                  am Konto für das Kind, Rolle des Hubs fehlt), bleibt das Kind
                  als eigene Kachel auf dem Startbildschirm. Der BackStore
                  bietet eine Waise nicht neu an — dann den Hub am Konto
                  freigeben (Kontenverwaltung, Zugriffe).
              Fehlt das Feld → der Hub verhält sich wie vor dem 19.11.2026
              (alle alten Hubs; verbrauch zieht weiter über die feste Liste
              HUB_UMZUEGE im Launcher um).
              NEUEN HUB BAUEN = hier einen Eintrag mit type: 'hub' und
              umzug: true, an den Kindern hub: '<id>'. Hat der Hub roles,
              gehört dieselbe Zeile in bos_permissions.js (sonst fail-open).
              Ohne roles ist er für alle da, die ein Kind sehen. Beispiel:
                { id: 'mein_dienst', name: 'Mein Dienst', icon: '👤',
                  color: '#c07a10', url: null, status: 'live', type: 'hub',
                  umzug: true, bereich: 'allgemein',
                  roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung'] }
     ersetzt — NEU (19.11.2026). optional, nur an einem Hub mit umzug: true.
              Liste von ids AUFGELÖSTER Hubs, die es in dieser Registry nicht
              mehr gibt. Steht eine davon noch auf einem Startbildschirm, tritt
              dieser Hub an ihre Stelle (gleicher Platz, auch wenn ein Kind
              weiter vorn steht), der tote Eintrag und sein Platz verschwinden. Nur für Konten, die diesen Hub sehen.
              Beispiel: ersetzt: ['produkt_config'] am Hub konfiguration.
              Die alte id NIE neu vergeben.
     abschnitte — NEU (19.11.2026). optional, an jedem Hub möglich. Liste
              { id, titel } in der Reihenfolge, in der das Hub-Fenster die
              Zwischenüberschriften zeigt. Beispiel:
                abschnitte: [ { id: 'personen', titel: 'Personen & Konten' },
                              { id: 'geraete',  titel: 'Geräte' } ]
              Abschnitte ohne sichtbares Kind zeigt der Launcher nicht.
              Innerhalb eines Abschnitts stehen die Kinder in der Reihenfolge
              DIESER DATEI (auf jedem Gerät gleich) — wer die Reihenfolge
              ändern will, stellt die Einträge hier um.
              Fehlt das Feld → Kacheln ohne Überschriften, Reihenfolge des
              Kontos, wie bisher.
     abschnitt — NEU (19.11.2026). optional, am Kind eines Hubs mit
              abschnitte: die id des Abschnitts, unter dem die Kachel steht.
              Fehlt das Feld oder ist der Wert unbekannt → die Kachel steht
              sichtbar unter „Weitere“ am Ende, statt zu verschwinden.
              Reine Anzeige, keine Zugriffswirkung.
     (beschreibung — 21.10.2026, 08:38 bis 21.10.2026 (#110): ENTFERNT.
              Die App-Texte (kurz, lang, Verlauf) stehen in der Datenbank
              (backstore_texte, RK §26) und werden im BackStore gepflegt, nicht
              hier. Das Zugangsblatt liest sie über bos_backstore_texte.js.
              test_nfc_qr.js prüft, dass kein Eintrag das Feld wieder trägt.)
   ================================================================ */

window.BOS_APPS = [
  {
    /* 16.10.2026 (07:54, #38; Freigabe Kontroll-Chat 07:26): keine Kachel
       mehr, öffnet sich aus dem Tray (⚙️ unten rechts in der Taskleiste),
       für jedes Konto; type system. Ohne roles und ohne Zeile in
       bos_permissions.js. launcher.html (renderGrid) und backstore.html
       (Katalog) blenden type 'system' aus, auch wenn die ID noch in einem
       alten profileData.installed steht. launchApp('settings') öffnet das
       Fenster weiter über getMergedApps(). */
    id: 'settings',
    bereich: 'verwaltung',
    name: 'Einstellungen',
    icon: '⚙️',
    color: '#8b5cf6',
    url: null,
    status: 'system',
    type: 'system'
  },
  {
    id: 'freezer',
    bereich: 'produktion',
    name: 'Froster',
    icon: '❄️',
    color: '#4a8fd6',
    url: null,
    status: 'live',
    type: 'hub',
    roles: ['admin', 'backstube', 'konditorei']
  },
  {
    id: 'freezer_inventur',
    bereich: 'produktion',
    name: 'Inventur zählen',
    icon: '🧮',
    color: '#4a8fd6',
    url: 'froster/froster_inventur.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'freezer',
    roles: ['admin', 'backstube', 'konditorei']
  },
  {
    id: 'freezer_produktion',
    bereich: 'produktion',
    name: 'Neue Produktion eintragen',
    icon: '➕',
    color: '#4a8fd6',
    url: 'froster/froster_produktion.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'freezer',
    roles: ['admin', 'backstube', 'konditorei']
    // NEU 05.09.2026: von 'geplant' auf 'live' gesetzt, siehe
    // SESSION_2026-09-03_FROSTER_PRODUKTION_ZIEL_KONZEPT.md §1 und
    // froster_produktion.html-Kopfkommentar. Rollen von nur ['admin']
    // (Platzhalter-Stand) auf dieselben Werte wie 'freezer_inventur'
    // erweitert, da dieselbe Zielgruppe (Backstube/Konditorei) die Seite
    // tatsächlich bedienen soll. Bekannte Rollen-Namen-Drift
    // ('backstube'/'konditorei' vs. echte bos_launcher_roles.js-Werte
    // 'baecker'/'konditor', siehe BOS_ABHAENGIGKEITEN.md §2.2) hier
    // unverändert übernommen wie beim Nachbarn — nicht in dieser Session
    // behoben.
  },
  {
    id: 'freezer_ziele',
    bereich: 'produktion',
    name: 'Ziele',
    icon: '🎯',
    color: '#4a8fd6',
    url: 'froster/ziele.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'freezer',
    roles: ['admin', 'backstube', 'konditorei']
    // NEU 05.09.2026: rein lesende Fortschritts-Ansicht, siehe
    // SESSION_2026-09-05_ZIELE_BUILD.md. Kein Platzhalter-Vorlauf wie
    // bei freezer_produktion — direkt live angelegt, da diese Session
    // sie vollständig baut. Gleiche Rollen-Drift-Anmerkung wie bei den
    // Nachbarn in diesem Hub.
  },
  {
    id: 'teigecke',
    bereich: 'produktion',
    name: 'Teigecke',
    icon: '🥣',
    color: '#8b5a2b',
    url: null,
    status: 'live',
    type: 'hub',
    roles: ['admin', 'backstube', 'produktionsleitung']
    // NEU 03.10.2026, Hub „Teigecke“ (Muster Druckzentrale). Kinder:
    // teigecke_nacht, teigecke_orte, teigecke_rezepte (seit 08.10.2026),
    // teigrechner_teige und teigrechner (seit 16.10.2026, Teigrechner Stufe 1).
    // Siehe SESSION_2026-10-03_TEIGECKE_ORTE_HUB_BAU.md. Rollen = die der
    // bisherigen Einzelkachel „Teigecke Nacht“.
  },
  {
    id: 'teigecke_nacht',
    bereich: 'produktion',
    name: 'BrotTeigRechner',   // bis 16.10.2026 „Teigecke Nacht“ (Ulf 16.10., 16:36). id, url und Adresse bleiben.
    icon: '🛒',
    color: '#8b5a2b',
    url: 'teigecke/teigecke_nacht.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'teigecke',
    roles: ['admin', 'backstube', 'produktionsleitung']
    // NEU 28.09.2026 (10:33), Teigecke Stufe 1 — Wagen & Zuhause, siehe
    // SESSION_2026-09-28_TEIGECKEN_STUFE1_BAU.md. Standalone-Satellit
    // (bos_standalone_login.js), direkt aufrufbar am Gerät in der Teigecke.
    // Rollen hier = Sichtbarkeit der Kachel; bos_permissions.js hat dieselben
    // drei Einträge. Schreiben regelt NICHT die Rolle, sondern die Haken
    // im Konto (Firestore-Regel, RK §10/§11).
    // 03.10.2026: Kind des Hubs „teigecke“ (hub: 'teigecke') — die Kachel
    // steht nicht mehr im Hauptraster, sondern im Hub. Adresse unverändert.
  },
  {
    id: 'teigecke_orte',
    bereich: 'produktion',
    name: 'Orte',
    icon: '🧺',
    color: '#8b5a2b',
    url: 'teigecke/teigecke_orte.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'teigecke',
    roles: ['admin', 'backstube', 'produktionsleitung']
    // NEU 03.10.2026: Orte, Zutaten und Schilder der Teigecke (vorher Reiter
    // „Orte“ der Nachtseite). Standalone-Satellit, direkt aufrufbar, auch
    // über den QR-Code der Schilder (…/teigecke_orte.html?ort=B01).
    // Lesen: jeder mit Konto. Schreiben: Haken teigeckePflege (RK §10/§14).
    // Details: teigecke/TEIGECKE_ORTE_DOKU.md.
  },
  {
    id: 'teigecke_rezepte',
    bereich: 'produktion',
    name: 'Teige & Rezepte',
    icon: '📜',
    color: '#8b5a2b',
    url: 'teigecke/teigecke_rezepte.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'teigecke',
    roles: ['admin', 'backstube', 'produktionsleitung']
    // NEU 08.10.2026 (Teigecke Etappe 2, Schub 2): Teige anlegen und Rezepte
    // über eine Anlege-Strecke eintippen (vorher Teig-Formular der Nachtseite).
    // Rollen = Sichtbarkeit der Kachel, dieselben drei wie die Geschwister.
    // Lesen: jeder mit Konto. Schreiben: Haken teigeckeRezepte (Rezept und
    // Rezeptmengen), teigeckeTeige (Einwaagen), teigeckePflege (neue Zutat);
    // Brote umhängen (Feld ausTeig) nur Rolle admin (RK §16, §18). Die
    // Registry kennt keine Haken: den Stift zeigt die Seite selbst nur mit
    // Haken (Bauplan F13). Details: teigecke/TEIGECKE_REZEPTE_DOKU.md.
  },
  {
    id: 'teigrechner_teige',
    bereich: 'produktion',
    name: 'Teige (Stationen)',
    icon: '🥨',
    color: '#8b5a2b',
    url: 'teigrechner/teigrechner_teige.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'teigecke',
    roles: ['admin', 'backstube', 'produktionsleitung']
    // NEU 16.10.2026 (Teigrechner Stufe 1, #67; Freigabe Kontroll-Chat 16:37, Ulf
    // 16:36: „in den Hub Teigecke“). Teig-Editor für alle weiteren Teige: Reiter
    // je Station, Nacht-Reiter nur lesend. Rollen = die des Hubs. Lesen: jeder mit
    // Konto. Schreiben: Haken weitereTeige (RK §23); Produkte zuordnen (ausTeig)
    // nur Rolle admin (RK §16). Details: teigrechner/TEIGRECHNER_DOKU.md.
  },
  {
    id: 'teigrechner',
    bereich: 'produktion',
    name: 'Teigrechner',
    icon: '⚖️',
    color: '#8b5a2b',
    url: 'teigrechner/teigrechner.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'teigecke',
    roles: ['admin', 'backstube', 'produktionsleitung']
    // NEU 16.10.2026 (Teigrechner Stufe 1, #67): „Ich will x Bleche, was gebe ich
    // in WinBack ein?“ für Rondo, Frühschicht, Brötchenstraße. Speichert nichts.
    // Direkt aufrufbar (QR/NFC an der Station), ?station=rondo öffnet den Reiter.
    // Rollen = die des Hubs Teigecke (Ulf 16:36). Details: teigrechner/TEIGRECHNER_DOKU.md.
  },
  {
    id: 'fahrer',
    bereich: 'vertrieb_filiale',
    name: 'Fahrer-App',
    icon: '🚚',
    color: '#c07a10',
    url: null,
    status: 'geplant',
    roles: ['admin', 'fahrer']
  },
  {
    id: 'verkauf',
    bereich: 'vertrieb_filiale',
    name: 'Filial-Bestellung',
    icon: '🧾',
    color: '#4caf7d',
    url: null,
    status: 'geplant',
    roles: ['admin', 'verkauf']
  },
  {
    id: 'kommissionierung',
    bereich: 'vertrieb_filiale',
    name: 'Kommissionierung',
    icon: '📦',
    color: '#d6584a',
    url: null,
    status: 'geplant',
    roles: ['admin', 'kommissionierung']
  },
  {
    /* NEU 19.11.2026 (Startbildschirm-Hubs; Ulf 19.11. 08:12/08:15): Hub „Konfiguration“ —
       alles, was nur Ulf einstellt, an einem Ort, mit Abschnitten. NUR Rolle admin:
       bos_permissions.js trägt konfiguration nur bei admin, sonst wäre der Hub für jede
       Rolle offen (Wächter: _PRUEF_launcher_werkzeuge/startbildschirm_hubs/test_hub_rechte.js).
       ERSETZT den aufgelösten Hub produkt_config (bis 19.11.2026 „Produkt-Config“, 🗂️): dessen
       zwei Kinder stehen jetzt einzeln hier; wer ihn installiert hatte, bekommt diesen Hub
       an derselben Stelle (Feld ersetzt). Die id produkt_config nie neu vergeben. */
    id: 'konfiguration',
    bereich: 'verwaltung',
    name: 'Konfiguration',
    icon: '🎛️',
    color: '#8b5cf6',
    url: null,
    status: 'live',
    type: 'hub',
    umzug: true,
    ersetzt: ['produkt_config'],
    abschnitte: [
      { id: 'personen', titel: 'Personen & Konten' },
      { id: 'produkte', titel: 'Produkte & Lager' },
      { id: 'tag', titel: 'Tag & Hamster' },
      { id: 'geraete', titel: 'Geräte' }
    ],
    roles: ['admin']
  },
  {
    id: 'produkt_config_editor',
    bereich: 'verwaltung',
    name: 'Produkte bearbeiten',   // bis 19.11.2026 „Bearbeiten“ im Hub Produkt-Config
    icon: '✎',
    color: '#8b5cf6',
    url: 'produkt_config/produkt_config_editor.html',
    status: 'live',
    hub: 'konfiguration',
    abschnitt: 'produkte',
    roles: ['admin']
  },
  {
    id: 'produkt_config_sync',
    bereich: 'verwaltung',
    name: 'Produkte Import/Export',   // bis 19.11.2026 „Import / Export“ im Hub Produkt-Config
    icon: '🔄',
    color: '#8b5cf6',
    url: 'produkt_config/produkt_config_sync.html',
    status: 'live',
    hub: 'konfiguration',
    abschnitt: 'produkte',
    roles: ['admin']
  },
  {
    /* NEU 20.10.2026 (Verbrauch aufräumen, Ulf E26 / U1 / U2 06:20): Hub für
       alles rund um den Verbrauch — Mitschrift (die „alternative Erfassung“,
       Ulf 20.10., 05:56), Backzettel erfassen, Einstellungen, Werkstatt.
       Rollen = Vereinigung der Kinder; die Kinder behalten ihre eigenen
       roles, Kollegen sehen im Hub deshalb nur die Mitschrift. Kinder-Namen
       ohne „Verbrauch“ (steht am Hub); id/url/direkt der Kinder unverändert
       (Schilder, NFC, bos_code_adressen.json). launcher.html zieht installierte
       Kinder einmal in den Hub um (HUB_UMZUEGE). */
    id: 'verbrauch',
    bereich: 'verbrauch',
    name: 'Verbrauch',
    icon: '📊',
    color: '#c07a10',
    url: null,
    status: 'live',
    type: 'hub',
    roles: ['backstube', 'konditorei', 'produktionsleitung', 'admin']
  },
  {
    id: 'verbrauch_einstellungen_editor',
    bereich: 'verbrauch',
    name: 'Einstellungen',
    icon: '🎚️',
    color: '#8b5cf6',
    url: 'verbrauch_einstellungen/verbrauch_einstellungen_editor.html',
    status: 'live',
    hub: 'verbrauch',
    roles: ['admin']
    // 20.10.2026: Name „Verbrauch-Einstellungen“ → „Einstellungen“ (im Hub, U1); Kind von 'verbrauch'.
  },
  {
    id: 'verbrauch_manuell',
    bereich: 'verbrauch',
    name: 'Mitschrift',
    icon: '📝',
    color: '#c07a10',
    url: 'verbrauch/verbrauch_manuell.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'verbrauch',
    roles: ['backstube', 'konditorei', 'produktionsleitung', 'admin']
    // 20.10.2026: Name „Verbrauch (Mitschrift)“ → „Mitschrift“ (U1); Kind von 'verbrauch'.
    // id, url und direkt unverändert — QR/Chip-Adresse bleibt gültig.
  },
  {
    id: 'verbrauch_werkstatt',
    bereich: 'verbrauch',
    name: 'Werkstatt',
    icon: '🛠️',
    color: '#8b5cf6',
    url: 'verbrauch/verbrauch_werkstatt.html',
    status: 'live',
    hub: 'verbrauch',
    roles: ['admin']
    // 20.10.2026: Name „Verbrauch-Werkstatt“ → „Werkstatt“ (U1); Kind von 'verbrauch'.
    // NEU 04.09.2026. Admin-Werkzeug zum Ansehen/Korrigieren/Löschen
    // einzelner bos_events-Dokumente — aktuell nur type: 'verbrauch_manuell',
    // bewusst als Parameter im Code gebaut (Ulf-Entscheidung 04.09.2026: Weg
    // zu 'verbrauch_offiziell' offen halten, ohne ihn jetzt schon zu bauen —
    // dafür gibt es noch keinen laufenden Import). Lila wie die anderen
    // Admin-/System-Werkzeuge (produkt_config_editor, konten_verwaltung).
    // Rollen-Guard hier ist nur Fumbling-Schutz — WICHTIG: bos_permissions.js
    // braucht "verbrauch_werkstatt: true" im admin-Block, sonst fail-open für
    // JEDE Rolle (siehe VERBRAUCH_WERKSTATT_DOKU.md). Bearbeiten/Löschen
    // selbst läuft über adminReauth(Passwort), nicht über den Seiten-PIN.
  },
  {
    id: 'backzettel_erfassung',
    bereich: 'verbrauch',
    name: 'Backzettel erfassen',
    icon: '📸',
    color: '#8b5cf6',
    url: 'backzettel/backzettel_erfassung.html',
    status: 'live',
    hub: 'verbrauch',
    roles: ['admin']
    // 20.10.2026: Kind von 'verbrauch' (Name bleibt).
    // NEU 19.10.2026 (Backzettel-Erfassung Stufe 1): Backzettel fotografieren, per
    // Claude-API auslesen, nachrechnen, in den Backzettel-Topf (verbrauch_offiziell)
    // speichern. Nur Rolle admin (Ulf E1/E13; admin haben backstube02 und
    // systempflege, U4). Matrix-Zeile in bos_permissions.js (admin) Pflicht, sonst
    // fail-open. Schreiben schützt die Regel (RK §4: nur Planung). Kein `direkt`.
    // Details: backzettel/BACKZETTEL_ERFASSUNG_DOKU.md.
  },
  {
    id: 'zeitkontext_editor',
    /* 19.11.2026 (Startbildschirm-Hubs; Ulf 08:15 „aufteilen“): heißt „Zeitkontext“ (vorher
       „Zeitkontext & Hamster“) und zeigt ohne ?ansicht= nur noch den Teil „Schnell (dieses
       Gerät)“. id, url, Rollen und Symbol unverändert — die Kollegen sollen ihre Kachel
       wiedererkennen. Die zwei globalen Teile: zeitkontext_global, zeitkontext_hamster. */
    bereich: 'produktion',
    name: 'Zeitkontext',
    icon: '🐹',
    color: '#8b5cf6',
    url: 'zeitkontext/zeitkontext_editor.html',
    status: 'live',
    roles: ['backstube', 'konditorei', 'produktionsleitung', 'admin']
  },
  {
    /* NEU 19.11.2026: der Teil „Tageskontext (global)“ derselben Seite als eigene Kachel im
       Hub Konfiguration. Die Seite setzt aus ?ansicht=global ihre Kennung auf diese id, BEVOR
       der Wächter prüft. Nur admin (Matrix gleich). BEWUSSTE FOLGE (Ulf, Anweisung §1): die
       Produktionsleitung darf laut Datenbank-Regel weiter global schreiben, hat aber keine
       Kachel mehr dafür. Die Regel bleibt, wie sie ist. Kein direkt. */
    id: 'zeitkontext_global',
    bereich: 'verwaltung',
    name: 'Tageskontext (global)',
    icon: '🌍',
    color: '#8b5cf6',
    url: 'zeitkontext/zeitkontext_editor.html?ansicht=global',
    status: 'live',
    hub: 'konfiguration',
    abschnitt: 'tag',
    roles: ['admin']
  },
  {
    /* NEU 19.11.2026: der Teil „Hamster-Konfiguration“ derselben Seite (?ansicht=hamster).
       Nur admin (Matrix gleich). Die Seite schreibt hier nichts in die Datenbank, sie lädt
       bos_hamster_config.json zum Ersetzen im Repo herunter. Kein direkt. */
    id: 'zeitkontext_hamster',
    bereich: 'verwaltung',
    name: 'Hamster-Konfiguration',
    icon: '🎚️',
    color: '#8b5cf6',
    url: 'zeitkontext/zeitkontext_editor.html?ansicht=hamster',
    status: 'live',
    hub: 'konfiguration',
    abschnitt: 'tag',
    roles: ['admin']
  },
  {
    /* NEU 19.11.2026 (Startbildschirm-Hubs; Ulf 08:12 „eigener Hub Mein Dienst … finde ich
       super“): Wunschtag, Urlaub beantragen, Mein Konto. Rollen wie die drei Kinder
       (Matrix gleich). Bewusst NICHT im SchichtPlaner-Hub. */
    id: 'mein_dienst',
    bereich: 'allgemein',
    name: 'Mein Dienst',
    icon: '👤',
    color: '#c07a10',
    url: null,
    status: 'live',
    type: 'hub',
    umzug: true,
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'wunschtag',
    // NEU 10.09.2026, siehe SESSION_2026-09-10_WUNSCHTAG_MELDER.md und
    // WUNSCHTAG_DOKU.md. Erster eigenständiger Satellit im SchichtPlaner-V2-
    // Aufbau — Melder für unverbindliche Wunschfreie Tage (Konzept-Doku §11/§19).
    // bereich bewusst 'allgemein' statt 'produktion': Personal-Selfservice,
    // keine Produktionszahl — rein kosmetische Gruppierung, jederzeit änderbar.
    bereich: 'allgemein',
    name: 'Wunschtag',
    icon: '🗓️',
    color: '#c07a10',
    url: 'wunschtag/wunschtag.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'mein_dienst',   // seit 19.11.2026
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'urlaub_anfrage',
    // NEU 12.09.2026, siehe SESSION_2026-09-12_URLAUB_ANFRAGE.md. Zweiter
    // eigenständiger Selfservice-Satellit neben Wunschtag — Urlaub ist ein
    // echter arbeitsrechtlicher Vorgang (Ulf), deshalb eigenes Formular mit
    // Zeitraum statt Einzeltag und ausdrücklich wiederholter
    // Unverbindlichkeits-Formulierung, keine Ampel/Zähler wie bei
    // Wunschtag. Getrennter Bereich von schichtplaner_abwesenheiten (das
    // ist der bestätigte Zustand) — Verknüpfung dort über "Übernehmen".
    bereich: 'allgemein',
    name: 'Urlaub beantragen',
    icon: '🏖️',
    color: '#c07a10',
    url: 'urlaub/urlaub_anfrage.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'mein_dienst',   // seit 19.11.2026
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'mein_konto',
    // NEU 12.09.2026, siehe SESSION_2026-09-12_MEIN_KONTO.md. Dritter
    // eigenständiger Selfservice-Satellit — personalisierte Ansicht des
    // Ausgleichskontos (siehe AUSGLEICHSKONTO_DOKU.md), über den
    // bestehenden Konto-Login statt der Hub-Kachel bankkonto.html, die
    // dafür technisch keine Personen-Verknüpfung hat. Ulf: die Zahlen
    // sind "irgendwie vertrauliche Daten... nicht vor den Augen der
    // Kollegen" -- dieser Weg zeigt jeder Person NUR die eigenen.
    bereich: 'allgemein',
    name: 'Mein Konto',
    icon: '💳',
    color: '#c07a10',
    url: 'mein_konto/mein_konto.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'mein_dienst',   // seit 19.11.2026
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'reparaturanfrage',
    // NEU 10.10.2026, Reparaturanfrage Stufe 1. Kaputtes melden, der
    // Hausmeister setzt gesehen/repariert, kurzer Chat darunter.
    // KEIN roles-Feld und KEINE Zeile in bos_permissions.js: die Kachel hängt
    // am Feld haken — trägt das Konto einen dieser Haken, ist sie da, sonst
    // nicht (bos_access.js, nie fail-open). Die Datenbank prüft dieselben
    // Haken (RK §20). Haken setzt Ulf je Person in der Kontenverwaltung.
    // Details: reparaturanfrage/REPARATURANFRAGE_DOKU.md.
    bereich: 'allgemein',
    name: 'Reparaturanfrage',
    icon: '🔧',
    color: '#5b7c99',
    url: 'reparaturanfrage/reparaturanfrage.html',
    direkt: 'anmeldung',
    status: 'live',
    haken: ['reparaturLesen', 'reparaturMelden', 'reparaturBearbeiten']
  },
  {
    id: 'maschinenseite',
    // NEU 23.10.2026, Maschinenseite Stufe A (#115/#116; Ulf U1 22:22). Liste
    // der Maschinen → Seite der Maschine → Backprogramme, Editor (nur
    // Maschinenführer), Verwalten (nur Rolle admin). roles = Zeilen in
    // bos_permissions.js (Registry = Matrix). Die Rolle entscheidet nur über
    // die Kachel; das Schloss ist die Regel RK §27 (nur Konten der Art
    // „Person“). Ort-Konten sehen die Kachel und bekommen auf der Seite
    // einen Satz. direkt: per QR in Stufe B (?maschine=…). Adresse steht in
    // bos_code_adressen.json — nie umbenennen. Details:
    // maschinenseite/MASCHINENSEITE_DOKU.md.
    bereich: 'produktion',
    name: 'Maschinen',
    icon: '🏭',
    color: '#6cb4e4',
    url: 'maschinenseite/maschinenseite.html',
    direkt: 'anmeldung',
    status: 'live',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung', 'haustechnik']
  },
  {
    id: 'lager_editor',
    bereich: 'verwaltung',
    name: 'Lager einrichten',   // bis 19.11.2026 „Lager“ (so heißt jetzt der Hub lager); Ulf: „eine reine Einstellung“
    icon: '🗃️',                 // bis 19.11.2026 📦 (jetzt das Symbol des Hubs lager)
    color: '#8b5cf6',
    url: 'lager/lager_editor.html',
    status: 'live',
    hub: 'konfiguration',
    abschnitt: 'produkte',
    roles: ['admin']
    // NEU 02.11.2026 (Lager Stufe 1, #120): Artikelstamm, Lagerorte, Kategorien,
    // Lieferanten. Pflegen nur Rolle admin (Regel RK §30). Lila wie die anderen
    // Admin-Werkzeuge. bos_permissions.js: "lager_editor: true" nur bei admin.
    // Siehe lager/LAGER_EDITOR_DOKU.md.
  },
  {
    /* NEU 19.11.2026 (Startbildschirm-Hubs): Hub „Lager“ für lager_zaehlen („Lager zählen“),
       lager_anfordern („Rohstoffe holen“) und mitbringer („Bleche & Material“). Bewusst KEIN
       roles-Feld und KEINE Zeile in bos_permissions.js: zwei Kinder hängen an Haken, mitbringer
       ist für jedes Konto da. Der Hub erscheint bei jedem, der mindestens ein Kind sieht
       (umzug: true, Punkt LEER) — heute also bei allen, mit mindestens „Bleche & Material“. Der Editor heißt seitdem „Lager einrichten“ (lager_editor,
       Hub konfiguration). */
    id: 'lager',
    bereich: 'produktion',
    name: 'Lager',
    icon: '📦',
    color: '#8b5a2b',
    url: null,
    status: 'live',
    type: 'hub',
    umzug: true
  },
  {
    id: 'lager_zaehlen',
    // NEU 11.11.2026 (Lager Stufe 2, #120; Freigabe KC 11.11. 06:43): Zählseite.
    // Standort wählen → Ort für Ort zählen (Zählkarte bos_zaehlkarte.js).
    // KEIN roles-Feld und KEINE Zeile in bos_permissions.js: die Kachel hängt am
    // Haken lagerZaehlen (bos_access.js, nie fail-open). Das Schloss ist die
    // Liste lagerZaehlenStandorte im Konto, die die Datenbank-Regel prüft
    // (RK §31); Rolle admin darf immer zählen. Beide Felder setzt die
    // Kontenverwaltung (Gruppe „Lager zählen“). Kein direkt: QR kommt später.
    // Siehe lager/LAGER_ZAEHLEN_DOKU.md.
    bereich: 'produktion',
    name: 'Lager zählen',
    icon: '🧮',
    color: '#8b5a2b',
    url: 'lager/lager_zaehlen.html',
    status: 'live',
    hub: 'lager',   // seit 19.11.2026
    haken: ['lagerZaehlen']
  },
  {
    id: 'lager_anfordern',
    // NEU 16.11.2026 (Lager Stufe 3a, #169; Freigabe KC 16.11. 08:44): Anforderungsliste
    // statt Zettel — eintragen, „Abschließen und drucken“ bucht genau einmal ab, Archiv
    // der letzten zwei Listen, Bestellungen und Mindestmengen. KEIN roles-Feld und KEINE
    // Zeile in bos_permissions.js: die Kachel hängt an den Haken lagerAnfordern ODER
    // lagerBestellen (bos_access.js: ein Haken reicht). Das Schloss ist die Liste
    // lagerAnfordernStandorte bzw. lagerBestellen im Konto, die die Regel prüft (RK §32);
    // Rolle admin darf immer. Kein direkt: QR/Stationsgerät entscheidet Ulf vor der
    // Einführung (Kompendium O26). Siehe lager/LAGER_ANFORDERN_DOKU.md.
    bereich: 'produktion',
    name: 'Rohstoffe holen',   // bis 19.11.2026 „Lager anfordern“ (Ulf 09:21: klingt nach Bestellung beim Lieferanten)
    icon: '🧾',
    color: '#8b5a2b',
    url: 'lager/lager_anfordern.html',
    status: 'live',
    hub: 'lager',   // seit 19.11.2026
    haken: ['lagerAnfordern', 'lagerBestellen']
  },
  {
    id: 'mitbringer',
    // NEU 18.11.2026 (Mitbringer, #183; Go KC 18.11. 01:31): Gebrauchsmaterial melden, das die
    // Fahrer mitbringen (Bleche, Körbe, Rollcontainer) — Meldeschluss am Liefertag, Nachzügler,
    // Mitbringliste zum Aushängen. Bewusst KEIN roles-Feld und keine Zeile in
    // bos_permissions.js (wie Nachrichten): ansehen darf jedes freigeschaltete Konto, melden
    // jedes Personenkonto — das prüft die Datenbank-Regel, nicht die Kachel (RK §33). Bewusst
    // KEIN haken-Feld: sonst wäre die Kachel nur mit Haken sichtbar (bos_access.js); die Haken
    // mitbringerDrucken / mitbringerBearbeiten schalten nur Knöpfe auf der Seite frei und sind
    // das Schloss in der Regel. Nicht angeheftet: kommt über den BackStore.
    // Siehe mitbringer/MITBRINGER_DOKU.md.
    bereich: 'produktion',
    name: 'Bleche & Material',   // bis 19.11.2026 „Mitbringer“ (Ulf 09:25)
    icon: '🧺',
    color: '#8b5a2b',
    url: 'mitbringer/mitbringer.html',
    status: 'live',
    hub: 'lager'   // seit 19.11.2026
  },
  {
    id: 'konten_verwaltung',
    bereich: 'verwaltung',
    name: 'Konten & Rollen',
    icon: '🔑',
    color: '#8b5cf6',
    url: 'konten/konten_verwaltung.html',
    status: 'live',
    hub: 'konfiguration',   // seit 19.11.2026
    abschnitt: 'personen',
    roles: ['admin']
  },
  {
    id: 'personalakte',
    bereich: 'verwaltung',
    name: 'Personalakte',
    icon: '📁',
    color: '#8b5cf6',
    url: 'konten/personalakte.html',
    status: 'live',
    hub: 'konfiguration',   // seit 19.11.2026
    abschnitt: 'personen',
    roles: ['admin']
  },
  {
    id: 'nfc_qr_zentrale',
    bereich: 'verwaltung',
    name: 'NFC & QR',
    icon: '📡',
    color: '#8b5cf6',
    url: 'nfc_qr/nfc_qr_zentrale.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'konfiguration',   // seit 19.11.2026
    abschnitt: 'geraete',
    roles: ['admin']
    // NEU 03.10.2026 (14:47). NFC-/QR-Zentrale, Stufe 1: Liste aller Ziele
    // aus dieser Registry, Adresse, Chip beschreiben/prüfen, Einzelschild.
    // Lila wie die anderen Admin-Werkzeuge. Kein Firestore-Zugriff.
    // WICHTIG: bos_permissions.js braucht "nfc_qr_zentrale: true" im
    // admin-Block, sonst fail-open für JEDE Rolle. Direkt aufrufbar
    // (bos_standalone_login.js), weil Chips nur im eigenen Fenster gehen,
    // nicht im eingebetteten Fenster des Launchers.
    // Siehe nfc_qr/NFC_QR_ZENTRALE_DOKU.md.
  },
  {
    id: 'aufgaben_verwaltung',
    bereich: 'allgemein',
    name: 'Aufgaben',
    icon: '🗒️',
    color: '#c07a10',
    url: 'aufgaben/aufgaben_verwaltung.html',
    status: 'live',
    roles: ['admin', 'produktionsleitung']
    // NEU 05.09.2026. Tagesaufgaben-Verwaltung, siehe SESSION_2026-09-05_
    // AUFGABEN_TASKBOARD_KONZEPT.md. Zweite bewusste Ausnahme vom Append-
    // only-Prinzip nach verbrauch_werkstatt (editiert/löscht bestehende
    // bos_events-Dokumente, type: 'produktionsleiter_aufgabe'). Bewusst
    // KEIN zweiter PIN-Layer wie bei den lila Admin-Werkzeugen — Ulf-
    // Entscheidung 05.09.2026, Rollenprüfung reicht (mit vollem Wissen,
    // dass das serverseitig nicht härter durchsetzbar ist als beim Rest
    // des Systems, siehe bos_accounts.js-Kopfkommentar). Amber statt Lila,
    // weil produktionsleitung hier schreibt, nicht nur admin.
  },
  {
    id: 'schnellrechner',
    bereich: 'allgemein',
    name: 'Schnellrechner',
    icon: '🔢',
    color: '#c07a10',
    url: 'schnellrechner/schnellrechner.html',
    status: 'live',
    roles: ['backstube', 'konditorei', 'produktionsleitung', 'admin']
  },
  {
    id: 'taschenrechner',
    name: 'Taschenrechner',
    icon: '➗',
    // GEÄNDERT 05.09.2026: war '🖩' (Pocket Calculator, U+1F5A9) — dieses
    // Zeichen hat kein erzwungenes Farb-Emoji-Presentation (kein U+FE0F im
    // Registry-Wert), viele Fonts zeigen es deshalb nur als mageres
    // Text-Icon statt echtem Symbol. '➗' ist seit Unicode 6.0 verlässlich
    // farbig, auch über Blobmoji (siehe SESSION_2026-09-05_BLOBMOJI.md).
    color: '#4a8fd6',
    url: 'taschenrechner/taschenrechner.html',
    direkt: 'offen',
    status: 'live'
    // Bewusst KEIN roles-Feld: allgemeines Werkzeug, für alle Konten
    // sofort sichtbar (auch vor Rollenzuteilung) — siehe
    // BOS_ACCOUNTS_DOKU.md, wo der Taschenrechner im Nutzer-Hilfetext
    // bereits als Beispiel dafür genannt wird. Kein Eintrag in
    // bos_permissions.js nötig: laut bos_access.js (Stand 31.08.2026)
    // fail-open für jeden dort nicht gelisteten Satelliten.
  },
  {
    id: 'schnelldruck',
    name: 'Schnelldruck',
    icon: '🖨️',
    color: '#c07a10',
    url: 'schnelldruck/schnelldruck.html',
    direkt: 'offen',
    status: 'live',
    hub: 'druckzentrale'   // seit 19.11.2026 (Ulf 08:12: „in die Druckzentrale“)
    // Bewusst KEIN roles-Feld, gleiches Muster wie taschenrechner:
    // allgemeines Werkzeug (Notiz/Checkliste drucken), keine sensiblen
    // Daten, für alle Konten sofort sichtbar. Kein Eintrag in
    // bos_permissions.js nötig — fail-open greift. Entscheidung Ulf,
    // 01.09.2026: "Alle... ist ja nur ne Druck-App".
  },
  {
    id: 'stempeluhr',
    name: 'Stempeluhr',
    icon: '🕐',
    color: '#c07a10',
    url: 'stempeluhr/stempeluhr.html',
    direkt: 'offen',
    status: 'live'
    // NEU 05.09.2026, siehe STEMPELUHR_DOKU.md. Bewusst KEIN roles-Feld,
    // gleiches Muster wie taschenrechner/schnelldruck: rein technisch für
    // alle Konten sichtbar (fail-open, kein bos_permissions.js-Eintrag
    // nötig), obwohl die Seite selbst inhaltlich nur für eine einzelne
    // Person (Ulf) gedacht ist — kein Rollen-/Personen-Konzept im
    // Satelliten, nur localStorage auf dem jeweiligen Gerät.
  },
  {
    id: 'backstore',
    name: 'BackStore',
    icon: '🛍️',
    color: '#4a8fd6',
    url: 'backstore/backstore.html',
    status: 'live',
    pinned: true
    // Bewusst KEIN roles-Feld: wie taschenrechner/schnelldruck offen für
    // alle, auch Grundkonto vor Rollenzuteilung — Entscheidung Ulf,
    // 02.09.2026 ("ich würde den BackStore auch da schon freischalten").
    // Farbe Blau aus demselben Grund wie beim Taschenrechner: "Neutral-
    // Akzent", passt zu einem rollenunabhängigen Werkzeug besser als
    // Amber oder Lila (das ist hier ja quasi das Gegenteil eines
    // Admin-Tools). pinned:true ist NEU, siehe Feld-Doku oben — die
    // Kachel ist immer da, lässt sich nicht über sich selbst deinstallieren.
    // Details zum ganzen Install/Deinstall-Modell: BACKSTORE_DOKU.md.
  },
  {
    // NEU 26.10.2026 (Nachrichtenzentrale Stufe 1a, #131; Bauplan 17:01, Go KC
    // 17:07). Postfach für Dienstliches — in Stufe 1a nur die geplante Kachel
    // und der Platz für die Zahl; der Satellit kommt in Stufe 1c (dann url +
    // status 'live'). Konzept: _ideen/2026-10-25_NACHRICHTENZENTRALE.md,
    // Kompendium: nachrichtenzentrale/NACHRICHTENZENTRALE_KOMPENDIUM.md.
    id: 'nachrichtenzentrale',
    bereich: 'allgemein',
    name: 'Nachrichten',
    icon: '📬',
    color: '#4a8fd6',     // Neutral-Akzent (= --bos-blue, wie BackStore/Taschenrechner): rollenunabhängiges Werkzeug, nicht Warnfarbe, nicht Honig
    url: 'nachrichtenzentrale/nachrichtenzentrale.html',   // seit Stufe 1c (27.10.2026)
    status: 'live',
    pinned: true,         // Ulf 26.10., 17:01/17:15: „sobald ein Konto freigeschaltet ist, ist es Empfänger — damit keine Nachricht verloren geht, ist die Zentrale automatisch da“. Steht fest auf jedem Schreibtisch, BackStore zeigt „immer da“.
    zaehler: true         // NEU: diese Kachel darf eine Zahl tragen (bos_kachel_zahlen.js), siehe Feld-Doku oben
    // Bewusst KEIN roles-Feld und keine Zeile in bos_permissions.js (Ulf U1,
    // 26.10., 17:01): lesen dürfen alle Konten, auch vor Rollenzuteilung — wie
    // Taschenrechner/BackStore. Eine Matrix-Zeile wäre eine Sperre, keine Doku:
    // sie würde freigeschaltete Konten OHNE Rolle aussperren, die ab Stufe 1b im
    // Adressbuch stehen und Nachrichten bekommen. Schreiben braucht ab 1b einen
    // Haken im Konto, den die Datenbank-Regel prüft — nicht die Kachel. Kein
    // haken-Feld, weil sonst die Kachel nur mit Haken sichtbar wäre
    // (bos_access.js: Haken-Seiten fallen nie auf offen zurück).
    // Merkposten 1c: nicht freigeschaltete Konten und Ort-Konten (Stationen)
    // sehen die Kachel auch — die Zentrale muss ihnen drinnen einen klaren Satz
    // zeigen, die Zahl darf dort nie anspringen.
  },
  {
    id: 'produktionsplaner',
    bereich: 'produktion',
    name: 'Produktionsplaner',
    icon: '📋',
    color: '#c07a10',
    url: null,
    status: 'live',
    type: 'hub',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
    // NEU 03.09.2026. Hub für die Stationsseiten (Rondo, Brötchenstraße,
    // Frühschicht, Nachtschicht) — Wochenplanung pro Station, ersetzt die
    // alten eigenständigen NFC-Seiten. Jede Kind-Kachel bleibt zusätzlich
    // per Direktlink (NFC/QR) eigenständig aufrufbar, siehe
    // bos_standalone_login.js und SESSION_2026-09-03_PRODUKTIONSPLANER_
    // KONZEPT.md. Rollen an zeitkontext_editor/verbrauch_manuell angelehnt.
  },
  {
    id: 'produktionsplaner_uebersicht',
    bereich: 'produktion',
    name: 'Übersicht',
    icon: '📋',
    color: '#c07a10',
    url: 'produktionsplaner/uebersicht.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'produktionsplaner',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'produktionsplaner_bestellungen',
    bereich: 'produktion',
    name: 'Bestellungen',
    icon: '🧾',
    color: '#c07a10',
    url: 'produktionsplaner/bestellungen.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'produktionsplaner',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
    // NEU 08.11.2026 (Ulf 14:42/14:44): alle Bestellungen aller Stationen in
    // einer Liste, eintragen und löschen. Rollen wie die Übersicht („Nein das
    // passt so“). Gleiche Zeile in bos_permissions.js (Registry = Matrix).
  },
  {
    id: 'produktionsplaner_rondo',
    bereich: 'produktion',
    name: 'Rondo',
    icon: '🔄',
    color: '#c07a10',
    url: 'produktionsplaner/station_rondo.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'produktionsplaner',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'produktionsplaner_broetchenstrasse',
    bereich: 'produktion',
    name: 'Brötchenstraße',
    icon: '🥐',
    color: '#c07a10',
    url: 'produktionsplaner/station_broetchenstrasse.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'produktionsplaner',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'produktionsplaner_fruehschicht',
    bereich: 'produktion',
    name: 'Frühschicht',
    icon: '🌅',
    color: '#c07a10',
    url: 'produktionsplaner/station_fruehschicht.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'produktionsplaner',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'produktionsplaner_nachtschicht',
    bereich: 'produktion',
    name: 'Nachtschicht',
    icon: '🌙',
    color: '#c07a10',
    url: 'produktionsplaner/station_nachtschicht.html',
    direkt: 'anmeldung',
    status: 'live',
    hub: 'produktionsplaner',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'druckzentrale',
    bereich: 'produktion',
    name: 'Druckzentrale',
    icon: '🗞️',
    color: '#c07a10',
    url: null,
    status: 'live',
    type: 'hub',
    umzug: true
    // NEU 03.09.2026. Details: DRUCKZENTRALE_DOKU.md.
    // 19.11.2026 (Startbildschirm-Hubs; Ulf 08:12: „Die Druckzentrale ist für alle offen …
    // nichts Geheimes“): KEIN roles-Feld mehr (vorher admin, backstube, konditorei) und
    // KEINE Zeile mehr in bos_permissions.js — wie beim Schnelldruck greift „nicht
    // konfiguriert = offen“. Die zwei Formulare behalten ihre Rollen und ihre Matrix-Zeilen.
    // Neues Kind: schnelldruck. ACHTUNG: eine alte Ausnahme „druckzentrale aus“ an einem
    // Konto sperrt weiter und ist in der Kontenverwaltung nicht mehr zu sehen (Bau-Doku).
  },
  {
    id: 'druckzentrale_fruehschicht',
    bereich: 'produktion',
    name: 'Frühschicht-Formular',
    icon: '🌅',
    color: '#c07a10',
    url: 'druckzentrale/fruehschicht_formular.html',
    status: 'live',
    hub: 'druckzentrale',
    roles: ['admin', 'backstube', 'konditorei']
  },
  {
    id: 'schichtplaner',
    // NEU 10.09.2026, siehe SESSION_2026-09-10_ENTWUERFE_SATELLIT.md und
    // Konzept-Doku SESSION_2026-09-05_SCHICHTPLANER_V2_KONZEPT.md §1.
    // Sechs eigenständige Kacheln statt einer Tab-Seite (Ulfs Vorgabe,
    // 05.09.2026) — nur 'schichtplaner_entwuerfe' ist heute live, der Rest
    // ist bewusster 'geplant'-Platzhalter (kein Vergessen, siehe §12
    // Checkliste). roles hier breit, weil Bankkonto später für alle
    // Mitarbeitenden lesbar sein soll — die planungs-only-Kacheln (Entwürfe,
    // Krankheit/Ausfall, Sonntagsplan) schränken pro Kachel enger ein.
    bereich: 'produktion',
    name: 'SchichtPlaner',
    icon: '📆',
    color: '#c07a10',
    url: null,
    status: 'live',
    type: 'hub',
    roles: ['admin', 'backstube', 'konditorei', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_entwuerfe',
    bereich: 'produktion',
    name: 'Entwürfe',
    icon: '🗓️',
    color: '#c07a10',
    url: 'schichtplaner/entwuerfe.html',
    status: 'live',
    hub: 'schichtplaner',
    // Planungs-Werkzeug, nicht Personal-Selfservice: "nur eine Person
    // macht den Plan" (Ulf, 10.09.2026) — bewusst enger als die Hub-Kachel.
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_personen',
    // NEU 10.09.2026, siehe LOKALE_DATEN_DATENSCHUTZ_DOKU.md und
    // SESSION_2026-09-10_PERSONEN_LOKAL.md. Siebte Kachel, nicht Teil der
    // ursprünglichen Sechser-Planung (§1 Konzept-Doku) — bewusste,
    // dokumentierte Ergänzung: verwaltet Planungsattribute in Firestore,
    // Nachnamen bleiben lokal (bos_lokal_daten.js). Admin-only, kein
    // Personal-Selfservice.
    bereich: 'produktion',
    name: 'Personen',
    icon: '🪪',
    color: '#c07a10',
    url: 'schichtplaner/personen_editor.html',
    status: 'live',
    hub: 'schichtplaner',
    roles: ['admin']
  },
  {
    id: 'schichtplaner_positionen',
    // NEU 10.09.2026, siehe SESSION_2026-09-10_POSITIONEN_FIRESTORE.md.
    // Achte Kachel. Löst das frühere eigenständige Claude-Artefakt ab
    // (window.storage, echte Namen im Quellcode) — jetzt echter Satellit,
    // Firestore Collection 'positionen', Namensauflösung über dieselbe
    // lokale Datei wie Personen (bos_lokal_daten.js, kind 'personen').
    // Ulfs Begründung für Firestore statt Datei: geräteunabhängig
    // weiterarbeiten (USB-Stick mit der lokalen Namensdatei reicht),
    // ein einheitliches Modell statt "mal Datei, mal Firestore".
    bereich: 'produktion',
    name: 'Positionen & Pools',
    icon: '🧩',
    color: '#c07a10',
    url: 'schichtplaner/positionen_editor.html',
    status: 'live',
    hub: 'schichtplaner',
    roles: ['admin']
  },
  {
    id: 'schichtplaner_sonntagsplan',
    // LIVE 12.09.2026, siehe SESSION_2026-09-12_SONNTAGSPLAN.md — erster
    // echter Rechen-Motor-Baustein, nutzt rechenmodul.js direkt und
    // unverändert. Deckt Sonntage UND offene (bearbeitete) Feiertage ab
    // (Ulf: "gleicher Aufbau") sowie die neue Monats-Obergrenze
    // (maxSonntageProMonat).
    bereich: 'produktion',
    name: 'Sonntagsplan',
    icon: '☀️',
    color: '#c07a10',
    url: 'schichtplaner/sonntagsplan.html',
    status: 'live',
    hub: 'schichtplaner',
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_abwesenheiten',
    // UMBENANNT 12.09.2026 (vorher schichtplaner_krankheit_ausfall,
    // status: 'geplant', nie live) — Ulf: ein kombiniertes Werkzeug statt
    // getrennter Krankheit/Ausfall- und Urlaub-Konzepte, siehe
    // SESSION_2026-09-12_ABWESENHEITEN.md. Nur vom Vorgesetzten bedient,
    // keine Selbst-Einreichung durch Kollegen — die zwischenzeitlich
    // erwogene Idee eines eigenen Urlaub-Anfrage-Satelliten ist damit vom
    // Tisch.
    bereich: 'produktion',
    name: 'Krankheit / Ausfall / Urlaub',
    icon: '🤒',
    color: '#c07a10',
    url: 'schichtplaner/abwesenheiten_editor.html',
    status: 'live',
    hub: 'schichtplaner',
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_krankmelder',
    // NEU 12.09.2026, siehe SESSION_2026-09-12_KRANKMELDER.md und
    // SESSION_2026-09-12_KONTO_KRANKMELDER_KONZEPT.md. Baustein 3 des
    // Konzepts — eigener, klar getrennter Einstiegspunkt für den
    // Eilfall "Person hat sich krank gemeldet", eigene Zielfunktion als
    // die normale Wochenplanung. Nur vom Vorgesetzten bedient, wie
    // Abwesenheiten.
    bereich: 'produktion',
    name: 'Krankmelder',
    icon: '🚑',
    color: '#c07a10',
    url: 'schichtplaner/krankmelder.html',
    status: 'live',
    hub: 'schichtplaner',
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_feiertage',
    // NEU 12.09.2026, siehe SESSION_2026-09-12_FEIERTAGE.md. Neunte
    // Hub-Kachel, nicht Teil der ursprünglichen Planung — Ulf: das
    // "Feiertag, an dem trotzdem gearbeitet wird"-Problem ist keine
    // "nebenbei Einstellung" mehr. Baut vollständig auf dem bestehenden
    // bos_zeitkontext.js auf (Firestore > lokal > Referenzdatei-Standard)
    // — KEINE neue Datenwelt, eine Konfiguration gilt auch für Hamster
    // (zeitkontext_editor.html) und umgekehrt.
    bereich: 'produktion',
    name: 'Feiertage',
    icon: '📅',
    color: '#c07a10',
    url: 'schichtplaner/feiertage.html',
    status: 'live',
    hub: 'schichtplaner',
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_offizieller_plan',
    bereich: 'produktion',
    name: 'Offizieller Plan',
    icon: '📋',
    color: '#c07a10',
    url: 'schichtplaner/offizieller_plan.html',
    status: 'live',
    hub: 'schichtplaner',
    // LIVE 12.09.2026, siehe SESSION_2026-09-12_OFFIZIELLER_PLAN.md.
    // EINGESCHRÄNKT 20.09.2026 auf admin/produktionsleitung (Etappe 3.2):
    // Der offizielle Plan ist ein Führungswerkzeug — Gestalten in den
    // Entwürfen, Bestätigen hier. Bis dahin war er für alle sichtbar, und
    // der Rollen-Unterschied lag IN der Seite (localStorage-Rolle): eine
    // Prüfung im Browser, die serverseitig nichts bedeutete.
    // Ausschlaggebend war die neue Leseregel für 'schichtplaner_wunschtag':
    // die Seite fragt beim Laden alle Wünsche der Woche ab, und das darf
    // nur noch die Planung. Für Backstube/Konditorei wäre der Seitenaufbau
    // an dieser Abfrage gescheitert.
    // Der Ersatz für alle anderen ist ein reiner Lese-Satellit, der den
    // bestätigten Plan wiedergibt (siehe Baustellen) — bis dahin bleibt
    // der Aushang der Weg.
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_einstellungen',
    // LIVE 12.09.2026, siehe SESSION_2026-09-12_TABELLE_UND_EINSTELLUNGEN.md.
    // Erste Funktion: eigene Personen-Reihenfolge im Dienstplan (Entwürfe/
    // Tab 2), inklusive Leerzeilen zur optischen Gruppierung.
    bereich: 'produktion',
    name: 'Einstellungen',
    icon: '🎚️',
    color: '#c07a10',
    url: 'schichtplaner/einstellungen.html',
    status: 'live',
    hub: 'schichtplaner',
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'schichtplaner_bankkonto',
    bereich: 'produktion',
    name: 'Bankkonto',
    icon: '💳',
    color: '#c07a10',
    url: 'schichtplaner/bankkonto.html',
    status: 'live',
    hub: 'schichtplaner',
    // GEÄNDERT 12.09.2026, siehe SESSION_2026-09-12_MEIN_KONTO.md: Ulf,
    // "sind ja schon irgendwie vertrauliche Daten... nicht vor den
    // Augen der Kollegen" -- zeigt Saldo/Wochenend-Kombi/Wunschtag-Score
    // ALLER Personen, gehört deshalb nicht vor Kollegen. Jetzt nur noch
    // admin/produktionsleitung (vorher alle vier Rollen). Personalisierte
    // Ansicht dafür jetzt über den eigenständigen Satelliten
    // mein_konto.html (eigener Konto-Login).
    roles: ['admin', 'produktionsleitung']
  },
  {
    id: 'druckzentrale_absetz',
    bereich: 'produktion',
    name: 'Absetz-Formular',
    icon: '📋',
    color: '#c07a10',
    url: 'druckzentrale/absetz_formular.html',
    status: 'live',
    hub: 'druckzentrale',
    roles: ['admin', 'backstube', 'konditorei']
  },
  {
    id: 'druckzentrale_tagesinfo',
    bereich: 'produktion',
    name: 'Tagesinfo',
    icon: '📌',
    color: '#c07a10',
    url: 'druckzentrale/tagesinfo.html',
    status: 'live',
    hub: 'druckzentrale'
    // NEU 13.12.2026 (Stufe 3 „gibt's nicht“, Anweisung KC 13.12. 07:09; Kern-Ja Ulf 07:06).
    // Aushang Backstube/Verkauf: geschlossene Tage, Hamster, „gibt's nicht“ — nur lesen.
    // Bewusst KEIN roles-Feld und KEINE Zeile in bos_permissions.js: für alle wie der
    // Hub Druckzentrale und der Schnelldruck („nicht konfiguriert = offen“). Kein direkt.
    // Lesen regelt die Firestore-Regel (bos_zeitkontext). Doku: DRUCKZENTRALE_DOKU.md §3b.
  }
];

/* ================================================================
   BEREICHE — Reihenfolge und Überschriften der Gruppen (21.10.2026, #110)
   ================================================================
   EINE Stelle für BackStore, Kontenverwaltung und NFC-/QR-Zentrale
   (vorher zwei Listen mit verschiedener Reihenfolge). Reihenfolge laut
   KC 21.10., 09:43 (ohne Widerspruch Ulfs). 'sonstiges' bleibt am Ende
   und fängt unbekannte Werte sichtbar auf.
   ================================================================ */
window.BOS_BEREICHE = [
  { id: 'produktion', titel: 'Produktion' },
  { id: 'verbrauch', titel: 'Verbrauch' },
  { id: 'allgemein', titel: 'Allgemein' },
  { id: 'verwaltung', titel: 'Verwaltung' },
  { id: 'vertrieb_filiale', titel: 'Vertrieb & Filiale' },
  { id: 'sonstiges', titel: 'Sonstiges' }
];
/* Bereich eines Eintrags: ohne Feld → 'allgemein', unbekannt → 'sonstiges'. */
window.BOS_BEREICH_VON = function (app) {
  var b = app && app.bereich;
  if (!b) return 'allgemein';
  for (var i = 0; i < window.BOS_BEREICHE.length; i++) if (window.BOS_BEREICHE[i].id === b) return b;
  return 'sonstiges';
};
