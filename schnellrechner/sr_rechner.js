/* ═══════════════════════════════════════════════════════════════════
   sr_rechner.js — BäckereiOS V2 · Schnellrechner
   Zweck: Rechner, Froster-Frage, Sondertage und Hilfe des Schnellrechners (früher der zweite Skriptblock).
   Ausgezogen aus schnellrechner.html v0.32, Zeilen 1387–2106 (zeichengleich).
   Version: 0.38 — alle sechs Dateien des Schnellrechners tragen immer dieselbe
   Version wie die Seite; der Wächter am Ende von schnellrechner.html prüft das.
   Änderungen (Kurzzeile; ausführlich in SCHNELLRECHNER_VERSIONEN.md):
     2026-12-15 · 05:44 · v0.38 · Teile melden sich am Dateiende an, Ladefehler und Seitenschnitt sichtbar (#256)
     2026-12-14 · 16:41 · v0.37 · Gesamtmengen auf zwei feste Seiten, Rand, Hamster-Datei (#271/#239/#265)
     2026-12-14 · 08:02 · v0.36 · Sammelliste: Posten verfallen nach 8 Std., Behalten entfällt
     2026-12-14 · 01:31 · v0.35 · Vorschau: Reiter mittig, Spalten, mehr Türkis (_F2)
     2026-12-13 · 22:20 · v0.34 · Bedarfsvorschau als zweiter Tab, Labor-Farbe (#237)
     2026-12-13 · 15:13 · v0.33 · Umzug in fünf Dateien, Wächter, Wartesperre (#256)
   ═══════════════════════════════════════════════════════════════════ */
// Anmeldung beim Wächter: seit v0.38 die LETZTE Anweisung dieser Datei (nach „ENDE RUMPF“). Sie läuft nur,
// wenn die ganze Datei geladen und ohne Fehler durchgelaufen ist — sonst meldet der Wächter die Datei.
/* ═══ ENDE KOPF ═══ */
// ── i18n-Hook (§6 Checkliste — Pflicht, auch wenn aktuell nur Deutsch) ──
const I18N_DE = {};
function t(key) { return I18N_DE[key] || key; }

// ── Konstanten ────────────────────────────────────────────────────────
const CACHE_DAUER_MS = 30 * 60 * 1000; // 30 Minuten, wie mit Ulf abgestimmt
const TAGE_LANG = ['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag']; // BOS-Index Mo=0…So=6
const LS_FROSTER = 'bos_schnellrechner_froster_lokal';
const LS_OVERRIDES = 'bos_schnellrechner_tagesoverrides_lokal';

// ── Zustand ───────────────────────────────────────────────────────────
let heute = new Date(); heute.setHours(0,0,0,0);
let heuteBosIdx = (heute.getDay() === 0) ? 6 : heute.getDay() - 1; // BOS Mo=0…So=6
let produktConfig = [];
let aktuellesProdukt = null; // {legacyKey, name, einheit}
let frosterFertig = null;    // true/false/null
// 15.10.2026 (#63): kein Seiten-Datentopf mehr — die Quelle kommt je Produkt
// aus BOS_PRODUKTE.bedarfsQuelle(). Einstellungen je Topf einmal geholt.
const srEinstellungenJeTopf = {};
async function srEinstellungenFuer(topf) {
  if (topf === 'richtwert') return null;
  if (!srEinstellungenJeTopf[topf]) srEinstellungenJeTopf[topf] = await window.BOS_VERBRAUCH.holeEinstellungen(topf);
  return srEinstellungenJeTopf[topf];
}
function srQuelle() { return aktuellesProdukt ? window.BOS_PRODUKTE.bedarfsQuelle(aktuellesProdukt) : 'manuell'; }
function srQuelleText() { return window.BOS_PRODUKTE.quelleText(srQuelle()); }
// 20.10.2026 (K4): woher die Verbrauchs-Einstellungen kommen, hinter „gerechnet mit“ (Richtwert: keine Einstellungen)
function srZeigeEinstellungsHerkunft() {
  const el = document.getElementById('sr-quelle-hint');
  const V = window.BOS_VERBRAUCH;
  if (!aktuellesProdukt || srQuelle() === 'richtwert' || !V || typeof V.holeEinstellungenHerkunft !== 'function') return;
  const fuer = aktuellesProdukt;
  V.holeEinstellungenHerkunft().then(hk => {
    if (!hk || aktuellesProdukt !== fuer) return;
    el.textContent = 'gerechnet mit: ' + srQuelleText() + ' · ' + hk.kurz;
    el.title = hk.warnung ? hk.text : '';
  });
}
let zielOffset = 3;
let letztesErgebnis = null;
// 09.12.2026 (v0.25, Sammelliste): F3 — jede Rechnung bekommt eine laufende
// Nummer, nur die neueste darf ins Ergebnis schreiben (vorher konnte eine
// ältere, langsamere Rechnung eine neuere überholen). srAktuellerStand ist der
// Schnappschuss des ANGEZEIGTEN Ergebnisses, gebaut aus den durchgereichten
// Rechenwerten, nie aus den Feldern; null = kein gültiges Ergebnis.
let srRechenNr = 0;
let srAktuellerStand = null;
let srSondertageOffen = false; // Default eingeklappt, siehe CSS-Kommentar zu .sr-sondertage-kopf

// Festes Anzeige-Fenster für Zieldatum-Auswahl UND Produktionstage-Liste:
// endet immer am Sonntag der Folgewoche, unabhängig vom aktuell gewählten
// Zieldatum — deshalb hier einmalig berechnet, nicht aus zielOffset abgeleitet.
// Ulf, 31.08.2026: "zweiwöchige Abdeckung der Tage, endend am Sonntag der
// Folgewoche" — bewusst kalender-verankert statt fixer Tageszahl, damit die
// Länge unabhängig vom Wochentag von "heute" immer bis zu einem Sonntag reicht.
const tageBisSonntagDieseWoche = 6 - heuteBosIdx;
const FIXES_FENSTER_ENDE = tageBisSonntagDieseWoche + 7;

// ── Produkt-Config laden, nach schnellrechnerRelevant filtern ──────────
// Gegen echte produkt_config_felder.json verifiziert (31.08.2026): Feld
// heißt schnellrechnerRelevant, ein wiederbelebtes V1-Feld (stand vorher
// in "bewusst_nicht_migrierte_v1_flags", jetzt dort entfernt und als
// echter Glossar-Eintrag ergänzt).
// 05.10.2026 (Stufe 1): aus Firestore über bos_produkte.js statt aus der
// Datei; Ladefehler sichtbar in der Meldezeile statt nur console.warn (K8).
async function srLadeProdukte() {
  try {
    if (!window.BOS_PRODUKTE) throw new Error('bos_produkte.js ist nicht geladen — Seite neu laden (neue Fassung noch nicht online?)');
    // 13.10.2026 (#64): Einheiten kommen aus bos_produkte.js — alte Fassung im Zwischenspeicher?
    if (typeof window.BOS_PRODUKTE.einheit !== 'function' || typeof window.BOS_PRODUKTE.bedarfsQuelle !== 'function') throw new Error('bos_produkte.js ist in einer alten Fassung geladen (ohne Einheiten oder ohne Bedarfsquelle) — Seite neu laden (neue Fassung noch nicht online?). Hilft das nicht: Ulf Bescheid sagen.');
    const ergebnis = await window.BOS_PRODUKTE.lade({ sicht: 'laufend' });   // 15.10.2026: ohne pausierte
    produktConfig = ergebnis.liste.filter(p => p.schnellrechnerRelevant === true);
    const hinweis = window.BOS_PRODUKTE.hinweisText(ergebnis);
    if (hinweis) window.BOS_PRODUKTE.zeigeMeldung(hinweis, 'hinweis');
  } catch (fehler) {
    console.error('Schnellrechner: Produktliste nicht ladbar.', fehler);
    produktConfig = [];
    if (window.BOS_PRODUKTE) window.BOS_PRODUKTE.zeigeMeldung(window.BOS_PRODUKTE.fehlerText(fehler), 'fehler');
  }
  const sel = document.getElementById('sr-prod-select');
  produktConfig
    .sort((a,b) => (a.name||'').localeCompare(b.name||''))
    .forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.legacyKey; opt.textContent = p.name;
      sel.appendChild(opt);
    });
}

// ── Froster-Poka-Yoke ────────────────────────────────────────────────
function srLadeFrosterCache() {
  try {
    const roh = JSON.parse(localStorage.getItem(LS_FROSTER) || 'null');
    if (roh && (Date.now() - roh.ts) < CACHE_DAUER_MS) return roh;
  } catch (fehler) { /* kaputter Cache-Eintrag ignorieren */ }
  return null;
}
function srPruefeFrosterGate() {
  const cache = srLadeFrosterCache();
  const overlay = document.getElementById('sr-froster-overlay');
  const inhalt = document.getElementById('sr-links-inhalt');
  const tag = document.getElementById('sr-froster-cache-tag');
  // Sondertage sitzt je nach Fensterbreite entweder in #sr-links-inhalt
  // oder im ausgelagerten #sr-sondertage-slot (siehe srLayoutAnpassen())
  // — die Sperre muss in beiden Fällen mitziehen, deshalb hier immer
  // zusätzlich über die ID angesteuert statt über den aktuellen Elternknoten.
  const tageSection = document.getElementById('sr-sondertage-section');
  if (cache) {
    frosterFertig = cache.wert;
    overlay.style.display = 'none';
    inhalt.classList.remove('sr-locked');
    if (tageSection) tageSection.classList.remove('sr-locked');
    const minAlt = Math.round((Date.now() - cache.ts) / 60000);
    tag.style.display = 'inline-flex';
    tag.textContent = (cache.wert ? '❄️ Fertig' : '❌ Noch nicht') + ' · übernommen vor ' + minAlt + ' Min · ändern';
  } else {
    frosterFertig = null;
    overlay.style.display = 'flex';
    inhalt.classList.add('sr-locked');
    if (tageSection) tageSection.classList.add('sr-locked');
    tag.style.display = 'none';
  }
  srAktualisiereFehlmengeSichtbarkeit();
}
function srSetzeFroster(wert) {
  frosterFertig = wert;
  localStorage.setItem(LS_FROSTER, JSON.stringify({ wert, ts: Date.now() }));
  srPruefeFrosterGate();
  srListeFehlmengeNachFroster();   // 09.12.2026 (F1): Fehlmenge aus ✏️ Ändern wartet auf die Antwort
  srBerechne();
}
function srFrosterZuruecksetzen() {
  localStorage.removeItem(LS_FROSTER);
  srPruefeFrosterGate();
}
function srAktualisiereFehlmengeSichtbarkeit() {
  document.getElementById('sr-fehlmenge-section').style.display = frosterFertig ? 'block' : 'none';
  if (!frosterFertig) {
    document.getElementById('sr-fehlmenge-checkbox').checked = false;
    document.getElementById('sr-fehlmenge-input').style.display = 'none';
    document.getElementById('sr-fehlmenge-input').value = '';
  }
}
function srFehlmengeUmschalten(checked) {
  document.getElementById('sr-fehlmenge-input').style.display = checked ? 'block' : 'none';
  if (!checked) document.getElementById('sr-fehlmenge-input').value = '';
  srBerechne();
}

// ── Frosterbestand: Interpreter aus bos_froster.js ─────────────────────
// ── Einheiten ──────────────────────────────────────────────────────────
// SEIT 13.10.2026 (Baustelle #64): Hier wird NICHTS mehr umgerechnet. Der
// Bedarf kommt fertig in der Einheit des Produkts aus BOS_VERBRAUCH.
// holeWochenbedarf() (Produkt wird mitgegeben, Umrechnung an EINER Stelle:
// bos_verbrauch_durchschnitt.js mit der Einheiten-Logik aus bos_produkte.js).
// Bestand und Fehlmenge gibt der Nutzer in derselben Einheit ein, die Kette
// rechnet darin, die Anzeige zeigt sie unverändert. Stück ist neutral.
// Regel: Konzept _ideen/2026-10-13_RICHTWERT_VERBRAUCH.md §5.3.
//
// GESCHICHTE (durchgestrichen, gilt nicht mehr):
// ~~ANNAHME (01.09.2026, nach mehreren Bugs diese Session lieber explizit
// benannt statt still vorausgesetzt): legacyKey endet für alle bisher
// getesteten Produkte auf "_stueck" (hasenberger_stueck, kaesebroetchen_
// stueck, kornknacker_stueck, bestätigt gegen echte produkt_config.json).
// Daraus geschlossen: Verbrauch (verbrauch_manuell UND verbrauch_offiziell)
// UND Frosterbestand (bos_froster.js, gleicher legacyKey) sind intern
// durchgehend in STÜCK. stueckProBlech ist die Brücke zur Einheit, in der
// die Bäckerei tatsächlich denkt (meist "bleche"). Ulf, 01.09.2026: "das
// sind Stückzahlen, damit kann ich nicht soviel anfangen" — deshalb ab
// hier überall Umrechnung, kein Umschalter (er selbst: "Standard mäßig auf
// Bleche... oder immer Bleche angeben" — einfachere der beiden Varianten
// gewählt).
//
// 06.09.2026 · KORREKTUR: die oben offen gelassene Gegenprüfung ist jetzt
// erfolgt (live an den Produktionsplaner-Stationsseiten aufgefallen) —
// die Annahme war zur Hälfte falsch. Verbrauch ist tatsächlich in Stück
// (Annahme bleibt für Verbrauch bestehen). Frosterbestand dagegen NICHT
// — froster_inventur.html erfasst durchgehend in Bleche (bzw. der
// jeweiligen Produkt-Einheit), nie in Stück. Der "_stueck"-Suffix im
// legacyKey ist ein reiner Namensrest aus der alten produkt_config.json
// (die früher zusätzlich einen echten Stück-Wert pro Produkt hatte, beim
// Aufräumen entfernt, Feldname aber nicht angepasst) — keine tatsächliche
// Einheitsangabe mehr. srEinheitFaktor() wird deshalb ab sofort NICHT
// mehr auf den Frosterbestand angewendet (siehe srSyncBestand()), nur
// noch auf Verbrauch/Kette wie schon bisher.~~
// 13.10.2026: Auch „Verbrauch ist in Stück“ stimmte nur für den Backzettel
// (verbrauch_offiziell). Die Mitschrift (verbrauch_manuell) speichert seit
// 29.08. bei Umschalter-Produkten in Trägern und wurde hier trotzdem geteilt.
// srEinheitFaktor() ist entfernt.
function srEinheitLabel() {
  return aktuellesProdukt ? window.BOS_PRODUKTE.einheit(aktuellesProdukt).lang : '';
}

// optionen.bestandVorgabe (seit v0.25, ✏️ Ändern): der gespeicherte Bestand
// gewinnt — er wird NACH dem Warten auf die Froster-Zählung gesetzt (kein
// setTimeout). Weicht die aktuelle Zählung ab, steht sie klein darunter.
async function srSyncBestand(optionen) {
  const input = document.getElementById('sr-bestand-input');
  const frischLabel = document.getElementById('sr-bestand-frisch');
  const warnBox = document.getElementById('sr-bestand-warn');
  if (!aktuellesProdukt) return;
  const fuer = aktuellesProdukt;
  const vorgabe = (optionen && typeof optionen.bestandVorgabe === 'number') ? optionen.bestandVorgabe : null;

  input.value = ''; input.classList.remove('sr-bestand-veraltet');
  frischLabel.style.display = 'none'; warnBox.style.display = 'none';
  srBestandGrund(null);
  let zaehlung = null, ladeFehler = null;

  try {
    await window.BOS_AUTH_READY;
    // v0.27 (KC 08:55, nebenbei): Klartext statt „Cannot read properties of undefined“
    if (!window.BOS_FROSTER || typeof window.BOS_FROSTER.holeBestand !== 'function') throw new Error('bos_froster.js ist nicht geladen — Seite neu laden');
    const res = await window.BOS_FROSTER.holeBestand(window.db, fuer.legacyKey);
    if (aktuellesProdukt !== fuer) return;   // inzwischen anderes Produkt gewählt
    if (res.veraltet) {
      input.classList.add('sr-bestand-veraltet');
      warnBox.style.display = 'block';
    } else {
      // 06.09.2026 · Fix: res.bestand ist bereits in Bleche (siehe Korrektur
      // im Kommentar oben) — keine Umrechnung mehr, nur noch Rundung auf
      // 1 Nachkommastelle (Firestore könnte z.B. 37.0 statt 37 liefern).
      input.value = Math.round((res.bestand || 0) * 10) / 10;
      zaehlung = Math.round((res.bestand || 0) * 10) / 10;
      const d = new Date(res.ts);
      frischLabel.textContent = '✓ Zählung vom ' + String(d.getDate()).padStart(2,'0') + '.' + String(d.getMonth()+1).padStart(2,'0') + '. ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
      frischLabel.style.display = 'block';
    }
  } catch (fehler) {
    if (aktuellesProdukt !== fuer) return;
    console.warn('Schnellrechner: Frosterbestand nicht ladbar, manuelle Eingabe erforderlich.', fehler);
    input.classList.add('sr-bestand-veraltet');
    warnBox.style.display = 'block';
    // 09.12.2026 (F8): der echte Grund sichtbar, nicht nur in der Konsole
    ladeFehler = String(fehler?.message || fehler);
    srBestandGrund('Froster-Zählung nicht ladbar: ' + ladeFehler, 'fehler');
  }
  if (vorgabe !== null) {
    input.value = vorgabe;
    input.classList.remove('sr-bestand-veraltet');
    warnBox.style.display = 'none';
    if (ladeFehler) srBestandGrund('aus der Liste geladen — aktuelle Zählung nicht ladbar: ' + ladeFehler, 'fehler');
    else if (zaehlung === null) srBestandGrund('aus der Liste geladen — keine aktuelle Zählung (älter als 24 Std. oder fehlt)', 'hinweis');
    else if (zaehlung !== vorgabe) srBestandGrund('aus der Liste geladen — aktuelle Zählung: ' + srlZahl(zaehlung), 'hinweis');
  }
  return srBerechne();
}
function srBestandGrund(text, art) {
  const el = document.getElementById('sr-bestand-grund');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'sr-bestand-grund' + (art === 'fehler' ? ' sr-bestand-grund-fehler' : '');
  el.style.display = text ? 'block' : 'none';
}

// ── Zeitraum: Start-/Ziel-Dropdowns + Animation ────────────────────────
const SR_MONATE = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
function srBaueDatumSelects() {
  const startSel = document.getElementById('sr-start-feld');
  const zielSel = document.getElementById('sr-ziel-select');
  startSel.textContent = srFormatTag(0) + ' · heute';
  startSel.setAttribute('aria-label', 'Start: heute, ' + TAGE_LANG[heuteBosIdx] + ' ' + heute.getDate() + '. ' + SR_MONATE[heute.getMonth()] + ' (fest)');

  zielSel.innerHTML = '';
  for (let i = 1; i <= FIXES_FENSTER_ENDE; i++) {
    const opt = document.createElement('option');
    opt.value = i; opt.textContent = srFormatTag(i);
    if (i === zielOffset) opt.selected = true;
    zielSel.appendChild(opt);
  }
  srAktualisiereDatumAnimation();
}
function srFormatTag(offset) {
  const d = new Date(heute); d.setDate(heute.getDate() + offset);
  return TAGE_LANG[(heuteBosIdx + offset) % 7].substring(0,2) + ' ' + String(d.getDate()).padStart(2,'0') + '.' + String(d.getMonth()+1).padStart(2,'0') + '.';
}
function srZielGewechselt() {
  const wert = document.getElementById('sr-ziel-select').value;
  if (wert === '') return;           // Platzhalter „— Zieltag neu wählen —“
  srZielLeerEntfernen();
  srListeLadeHinweisEntfernen('ziel');
  zielOffset = parseInt(wert, 10);
  srAktualisiereDatumAnimation();
  srBaueTagesliste();
  srBerechne();
}
function srAktualisiereDatumAnimation() {
  const connector = document.querySelector('.sr-datum-connector');
  const prozent = zielOffset == null ? 0 : Math.min(100, (zielOffset / FIXES_FENSTER_ENDE) * 100);
  connector.style.setProperty('--sr-tage-prozent', prozent + '%');
  const label = document.getElementById('sr-datum-tage-label');
  label.textContent = zielOffset == null ? '–' : zielOffset + (zielOffset === 1 ? ' Tag' : ' Tage');
  label.classList.remove('sr-pulse'); void label.offsetWidth; label.classList.add('sr-pulse');
}

// 09.12.2026 (✏️ Ändern): Zieltag außerhalb des Fensters → Feld leer statt
// stillschweigend einen anderen Tag zu wählen. Platzhalter verschwindet, sobald
// ein echter Tag gewählt ist.
function srZielLeerSetzen() {
  const sel = document.getElementById('sr-ziel-select');
  if (!sel.querySelector('option[value=""]')) {
    const opt = document.createElement('option');
    opt.value = ''; opt.textContent = '— Zieltag neu wählen —';
    sel.insertBefore(opt, sel.firstChild);
  }
  sel.value = '';
  zielOffset = null;
  srAktualisiereDatumAnimation();
  srBaueTagesliste();
}
function srZielLeerEntfernen() {
  const leer = document.getElementById('sr-ziel-select').querySelector('option[value=""]');
  if (leer) leer.remove();
}
function srZielSetzenOffset(off) {
  srZielLeerEntfernen();
  document.getElementById('sr-ziel-select').value = String(off);
  zielOffset = off;
  srAktualisiereDatumAnimation();
  srBaueTagesliste();
}

// ── Produktionstage / lokale Hamster- & Geschlossen-Overrides ─────────
function srLadeOverrideCache() {
  try {
    const roh = JSON.parse(localStorage.getItem(LS_OVERRIDES) || 'null');
    if (roh && (Date.now() - roh.ts) < CACHE_DAUER_MS) return roh;
  } catch (fehler) { /* ignorieren */ }
  return { ts: Date.now(), tage: {} };
}
function srSpeichereOverride(offset, feld, wert) {
  const cache = srLadeOverrideCache();
  if (!cache.tage[offset]) cache.tage[offset] = { geschlossen: false, hamsterStufe: 0 };
  cache.tage[offset][feld] = wert;
  cache.ts = Date.now(); // Cache-Uhr bei jeder Änderung neu starten
  localStorage.setItem(LS_OVERRIDES, JSON.stringify(cache));
  srBaueTagesliste();
  srBerechne();
}
function srBaueTagesliste() {
  const wrap = document.getElementById('sr-tage-liste'); wrap.innerHTML = '';
  const cache = srLadeOverrideCache();
  for (let i = 1; i <= FIXES_FENSTER_ENDE; i++) {
    const ov = cache.tage[i] || { geschlossen: false, hamsterStufe: 0 };
    const row = document.createElement('div');
    row.className = 'sr-tag-row';
    if (i === zielOffset) row.style.borderLeft = '3px solid var(--bos-amber)';

    row.innerHTML = `
      <span class="sr-tag-name ${ov.geschlossen ? 'veraltet' : ''}">${srFormatTag(i)}${i === zielOffset ? ' 🎯' : ''}</span>
      <button class="sr-mini-btn ${ov.geschlossen ? 'aktiv-zu' : ''}" onclick="srSpeichereOverride(${i},'geschlossen',${!ov.geschlossen})">zu</button>
      <button class="sr-mini-btn ${ov.hamsterStufe > 0 ? 'aktiv-hamster' : ''}" onclick="srHamsterWeiterschalten(${i}, ${ov.hamsterStufe})">🐹${ov.hamsterStufe > 0 ? ' ' + ov.hamsterStufe : ''}</button>
    `;
    wrap.appendChild(row);
  }
  srAktualisiereSondertageBadge(cache);
}
function srHamsterWeiterschalten(offset, aktuell) {
  const naechste = (aktuell + 1) % 4; // 0→1→2→3→0
  srSpeichereOverride(offset, 'hamsterStufe', naechste);
}

// ── Sondertage einklappen/ausklappen (nur relevant, solange die Sektion
// inline steht — im breiten Seiten-Panel per CSS immer ausgeklappt,
// siehe #sr-sondertage-slot-Regel) ─────────────────────────────────────
function srSondertageUmschalten() {
  srSondertageOffen = !srSondertageOffen;
  srRenderSondertageKopf();
}
function srRenderSondertageKopf() {
  const section = document.getElementById('sr-sondertage-section');
  const chevron = document.getElementById('sr-sondertage-chevron');
  if (!section || !chevron) return;
  section.classList.toggle('aufgeklappt', srSondertageOffen);
  chevron.textContent = srSondertageOffen ? '▾' : '▸';
}
function srAktualisiereSondertageBadge(cache) {
  const badge = document.getElementById('sr-sondertage-badge');
  if (!badge) return;
  cache = cache || srLadeOverrideCache();
  const anzahl = Object.values(cache.tage || {}).filter(function (ov) {
    return ov.geschlossen || ov.hamsterStufe > 0;
  }).length;
  if (anzahl > 0) {
    badge.textContent = anzahl;
    badge.style.display = 'inline-flex';
  } else {
    badge.style.display = 'none';
  }
}

// ── Datenquelle (manuell/offiziell) ─────────────────────────────────
// Beide Datentöpfe liefern seit 31.08.2026 echte Daten über
// 15.10.2026 (#63): Der Umschalter „Manuell | Offiziell“ (srSetzeDatentopf)
// ist entfallen — die Quelle steht je Produkt in der Produkt-Karte. Kein
// stilles Vermischen: je Produkt genau ein Topf (bos_verbrauch_durchschnitt.js).

// ── Produktwechsel ──────────────────────────────────────────────────
// 09.12.2026: aufgeteilt. srProduktGewechselt = Wechsel von Hand (onchange),
// beendet eine laufende ✏️-Bearbeitung. srProduktSetzen = das Bisherige, auch
// programmgesteuert (✏️ Ändern); gibt das Promise von srSyncBestand zurück.
function srProduktGewechselt() {
  srListeBearbeitungBeenden();
  // 09.12.2026 (v0.26, N1, Ulf 02:32): „Fehlmengen morgen sollte bei jedem neuen
  // Produkt-Durchlauf gelöscht sein.“ Nur beim Wechsel VON HAND — nicht in
  // srProduktSetzen(), sonst löschte ✏️ Ändern die gerade eingetragene Fehlmenge.
  srFehlmengeLeeren();
  return srProduktSetzen(document.getElementById('sr-prod-select').value);
}
function srFehlmengeLeeren() {
  document.getElementById('sr-fehlmenge-checkbox').checked = false;
  const inp = document.getElementById('sr-fehlmenge-input');
  inp.style.display = 'none';
  inp.value = '';
}
function srProduktSetzen(key, optionen) {
  srRechenNr++;   // F3: laufende Rechnungen fürs alte Produkt verwerfen
  srAktuellerStand = null; srListeKnopfAktualisieren();
  aktuellesProdukt = produktConfig.find(p => p.legacyKey === key) || null;
  document.getElementById('sr-bestand-einheit-hint').textContent = aktuellesProdukt ? 'in ' + srEinheitLabel() : '';
  document.getElementById('sr-fehlmenge-einheit-hint').textContent = aktuellesProdukt ? '(in ' + srEinheitLabel() + ')' : '';
  document.getElementById('sr-quelle-hint').textContent = aktuellesProdukt ? 'gerechnet mit: ' + srQuelleText() : '';   // 15.10.2026 (#63)
  srZeigeEinstellungsHerkunft();
  document.getElementById('sr-ergebnis-inhalt').style.display = 'none';
  document.getElementById('sr-ergebnis-leer').style.display = 'block';
  if (aktuellesProdukt) return srSyncBestand(optionen);
  return Promise.resolve();
}

// ── Hamster-Datei (v0.37, #265, Freigabe KC Nr. 23 Weg b) ───────────
// Läuft nebenher ab dem Laden dieser Datei (H1), vor der ersten Rechnung in
// Rechner und Vorschau wird darauf gewartet. 8 s, dann gilt für diesen
// Seitenaufruf der Ersatz (H2) — eine späte Antwort schaltet nicht um.
const SR_HAMSTER_ZEITLIMIT_MS = 8000;
const srHamsterBereit = (function () {
  const H = window.BOS_HAMSTER;
  if (!H || typeof H.init !== 'function') {
    console.warn('Schnellrechner: bos_hamster.js nicht geladen — die Kette rechnet Hamster-Tage wie normale Tage.');
    return Promise.resolve(null);
  }
  return Promise.resolve()
    .then(function () { return H.init({ zeitlimitMs: SR_HAMSTER_ZEITLIMIT_MS }); })
    .then(function (q) {
      if (!q || !q.quelle) { console.warn('Schnellrechner: bos_hamster.js meldet keine Quelle (alte Fassung im Zwischenspeicher?) — kein Hinweis möglich.'); return null; }
      return q;
    }, function (f) { console.error('Schnellrechner: Hamster-Datei nicht geladen', f); return { quelle: 'ersatz', grund: String(f && f.message || f) }; });
})();
function srHamsterWarten() { return srHamsterBereit; }

// H4: Wortlaut. Faktor aus dem Ersatz gelesen, nicht hart geschrieben.
function srHamsterHinweisText(q, ersatz) {
  if (!q || q.quelle !== 'ersatz') return '';
  const s3 = ersatz && ersatz.stufen && ersatz.stufen.hamster_3;
  const stufe3 = s3 && s3.modus === 'faktor_samstag' && Number(s3.faktor) > 0
    ? ' (Stufe 3 = Samstag × ' + String(Number(s3.faktor)).replace('.', ',') + ')' : '';
  return '⚠︎ Hamster-Einstellungen nicht geladen (' + (q.grund || 'Grund unbekannt') + '). Gerechnet wird mit den eingebauten Werten' + stufe3 + '. Seite neu laden.';
}
// H3: nur, wenn im gerechneten Zeitraum ein Hamster-Tag liegt.
function srHamsterHinweisFuer(q, hatHamsterTag) {
  if (!hatHamsterTag) return '';
  const H = window.BOS_HAMSTER;
  return srHamsterHinweisText(q, H && typeof H.ersatz === 'function' ? H.ersatz() : null);
}
function srHamsterHinweisZeigen(id, text) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.hidden = !text;
}

// ── Kette aufrufen und Ergebnis rendern ────────────────────────────
async function srBerechne() {
  if (!aktuellesProdukt || frosterFertig === null) return;
  // 09.12.2026: Zieltag liegt nicht mehr im Fenster (✏️ Ändern) → erst wählen.
  if (zielOffset == null) { srErgebnisVerwerfen('Zieltag wählen, dann erscheint hier die Berechnung.'); return; }
  const nr = ++srRechenNr;               // F3: nur die neueste Rechnung schreibt
  const fuerProdukt = aktuellesProdukt;
  const fehlmengeHaken = document.getElementById('sr-fehlmenge-checkbox').checked;
  // Eingaben kommen in der Einheit des Produkts vom Nutzer, der Bedarf
  // ebenso vom Rechen-Host — die Kette rechnet seit 13.10.2026 direkt darin
  // (wie die Stationen), keine Umrechnung mehr hier.
  const bestandEingabe = parseFloat(document.getElementById('sr-bestand-input').value) || 0;
  const fehlmengeEingabe = parseFloat(document.getElementById('sr-fehlmenge-input').value) || 0;
  const bestand = bestandEingabe;
  const fehlmenge = fehlmengeEingabe;

  try {
    await window.BOS_AUTH_READY;
    const hamsterQuelle = await srHamsterWarten();   // v0.37 (#265): Datei vor der ersten Rechnung
    // BOS_VERBRAUCH.holeWochenbedarf() kennt seit 31.08.2026 beide Datentöpfe
    // (holeOffizielleWerte() ergänzt, siehe dortiges Änderungsprotokoll) —
    // kein lokaler Nullstand mehr nötig, echte Daten für beide Fälle.
    const quelle = srQuelle();   // 15.10.2026 (#63): Quelle des Produkts
    const einstellungen = await srEinstellungenFuer(quelle);
    const wochenbedarf = await window.BOS_VERBRAUCH.holeWochenbedarf(window.db, aktuellesProdukt.legacyKey, einstellungen, quelle, aktuellesProdukt);
    // 13.10.2026: Versionsschutz — ohne `einheit` liefert ein alter,
    // zwischengespeicherter Rechen-Host roh (Backzettel in Stück).
    if (!wochenbedarf || !wochenbedarf.einheit) {
      throw new Error('Rechen-Modul veraltet (bos_verbrauch_durchschnitt.js liefert keine Einheit) — Seite neu laden. Hilft das nicht: Ulf Bescheid sagen.');
    }

    // v0.31: Versionsschutz — eine alte Kette würde „gibt's nicht“ still ignorieren.
    if (!window.BOS_PRODUKTE_AUS || !window.BOS_KETTE.kann || !window.BOS_KETTE.kann.ausTage) {
      throw new Error((!window.BOS_PRODUKTE_AUS ? 'bos_produkte_aus.js ist nicht geladen' : 'Rechen-Modul veraltet (bos_produktionskette.js kennt „gibt\'s nicht“ noch nicht)') + ' — Seite neu laden. Hilft das nicht: Ulf Bescheid sagen.');
    }
    // v0.31: Sperren heute … Zieltag, eine Abfrage. Fehler → sichtbar, gerechnet ohne Sperren.
    let ausBereich = null, ausFehler = null;
    try {
      ausBereich = await window.BOS_PRODUKTE_AUS.ladeBereich(window.db, heute, srlKeyPlus(srlDatumKey(heute), zielOffset));
    } catch (fehler) {
      console.warn('Schnellrechner: Sperren nicht ladbar, rechne ohne „gibt\'s nicht“.', fehler);
      ausFehler = window.BOS_PRODUKTE_AUS.fehlerText(fehler);
    }

    // v0.32 (#210): streng — ~~ermittleTagesTypen() fing jeden Lesefehler selbst ab; das catch hier war toter Code~~
    let tagesTypen = {}, tkFehler = null;
    try {
      const K = window.BOS_KETTE;
      if (!K.kann.tagesTypenStreng || typeof K.ermittleTagesTypenStreng !== 'function') { const ve = new Error('Rechenkette veraltet — Seite neu laden'); ve.art = 'veraltet'; ve.meldung = ve.message; throw ve; }
      tagesTypen = await K.ermittleTagesTypenStreng(window.db, heute, zielOffset);
    } catch (fehler) {
      console.warn('Schnellrechner: Feiertage/Hamster nicht gelesen, rechne wie normale Tage.', fehler);
      tagesTypen = {};
      const m = (fehler && (fehler.meldung || fehler.message)) || String(fehler);
      tkFehler = m + (fehler && fehler.art !== 'veraltet' && fehler.original && fehler.original !== m ? ' (' + fehler.original + ')' : '');
    }
    // Lokale 30-Min-Overrides (Hamster/geschlossen) legen sich über die
    // Firestore-Zeitkontext-Antwort — Session-Simulation, kein Schreiben.
    const overrideCache = srLadeOverrideCache();
    for (const [offset, ov] of Object.entries(overrideCache.tage || {})) {
      if (ov.geschlossen) tagesTypen[offset] = 'zu';
      else if (ov.hamsterStufe > 0) tagesTypen[offset] = 'hamster_' + ov.hamsterStufe;
    }

    // 09.12.2026 (F3): Wurde inzwischen neu gerechnet oder das Produkt
    // gewechselt, verwirft diese (ältere) Rechnung ihr Ergebnis.
    if (nr !== srRechenNr || fuerProdukt !== aktuellesProdukt) return;
    // Womit gleich gerechnet wird — für die Rechengrundlage auf der Liste.
    const genutztFroster = frosterFertig;
    const genutztZiel = zielOffset;

    // Bewusst vereinfacht (Ulf, 31.08.2026): keine Produktionstag-Auswahl
    // mehr — dieses Tool ist reiner Rechner, keine Tages-Planung ("keine
    // Zwitter mehr"). prodTage bleibt leer, damit BOS_KETTE die reine
    // Verbrauchskette simuliert, ohne je Produktion einzurechnen — die
    // Kennzahl kommt stattdessen aus gesamtVerbrauch - Anfangsbestand
    // (siehe srRenderErgebnis). gesperrtWerte/manuelleWerte/batchSize/
    // gleichmaessig entfallen dadurch ebenfalls, sie wirken nur innerhalb
    // der prodTage-Verteilung. Tages-Planung mit "leichten Planern" bleibt
    // eigenes, künftiges Tool (vgl. station_broetchenstrasse.html).
    const ergebnis = window.BOS_KETTE.berechne({
      needs: wochenbedarf.needs,
      startBestand: bestand,
      frosterFertig: frosterFertig,
      zielOff: zielOffset,
      heute: heute,
      tagesTypen: tagesTypen,
      fehlmengeAbs: (frosterFertig && fehlmenge > 0) ? fehlmenge : 0,
      ausTage: ausBereich ? window.BOS_PRODUKTE_AUS.ausTageFuer(ausBereich, fuerProdukt.legacyKey, heute, genutztZiel) : {}   // v0.31
    });

    letztesErgebnis = ergebnis;
    const heuteKey = srlDatumKey(heute);
    const zuTage = Object.keys(tagesTypen)
      .filter(off => tagesTypen[off] === 'zu' && Number(off) >= 0 && Number(off) <= genutztZiel)
      .map(off => srlKeyPlus(heuteKey, Number(off)));
    const fehlmengeGenutzt = (genutztFroster && fehlmengeEingabe > 0) ? fehlmengeEingabe : 0;
    // v0.31: gesperrte Tage dieses Produkts (für Liste und Nach Tagen) — aus derselben Rechnung
    const ausTageKeys = (ergebnis.kette || []).filter(t => t.istAus === true && t.offset >= 1).map(t => srlKeyPlus(heuteKey, t.offset));
    const ausLeiste = document.getElementById('sr-aus-fehler');
    ausLeiste.style.display = ausFehler ? 'block' : 'none';
    document.getElementById('sr-aus-fehler-text').textContent = ausFehler ? '⚠ ' + ausFehler + ' — gerechnet ohne „gibt\'s nicht“, das Ergebnis kann zu hoch sein.' : '';
    document.getElementById('sr-tk-fehler').style.display = tkFehler ? 'block' : 'none';   // v0.32
    document.getElementById('sr-tk-fehler-text').textContent = tkFehler ? '⚠ Feiertage/Hamster nicht gelesen — gerechnet wie normale Tage: ' + tkFehler : '';
    // v0.37 (#265, H3): Hinweis nur bei Ersatz UND Hamster-Tag bis zum Zieltag
    const hatHamsterTag = Object.keys(tagesTypen).some(off => String(tagesTypen[off]).indexOf('hamster_') === 0 && Number(off) >= 0 && Number(off) <= genutztZiel);
    srHamsterHinweisZeigen('sr-hamster-hinweis', srHamsterHinweisFuer(hamsterQuelle, hatHamsterTag));
    srRenderErgebnis(ergebnis, bestandEingabe, (frosterFertig && fehlmengeEingabe > 0) ? fehlmengeEingabe : 0, wochenbedarf.verlaesslich, {
      produkt: fuerProdukt,
      zieltag: srlKeyPlus(heuteKey, genutztZiel),
      listenSperre: srListenSperreText(!!tkFehler, !!ausFehler),   // v0.32: nicht auf die Liste
      grundlage: {
        bestand: bestandEingabe,
        fehlmengeHaken: !!(genutztFroster && fehlmengeHaken && fehlmengeGenutzt > 0),
        fehlmenge: fehlmengeGenutzt,
        frosterFertig: genutztFroster,
        berechnetUm: Date.now(),
        zuTage: zuTage,
        ausTage: ausTageKeys   // v0.31
      }
    });
  } catch (fehler) {
    if (nr !== srRechenNr) return;   // überholte Rechnung: ihr Fehler gilt nicht mehr
    srAktuellerStand = null; srListeKnopfAktualisieren();
    console.error('Schnellrechner: Berechnung fehlgeschlagen.', fehler);
    document.getElementById('sr-ergebnis-leer').style.display = 'block';
    // Fehlertext direkt im UI statt nur in der Konsole — auf dem Handy ist
    // die Konsole nicht erreichbar (Ulf, 01.09.2026).
    document.getElementById('sr-ergebnis-leer').innerHTML =
      '⚠️ Berechnung fehlgeschlagen:<br><span style="font-family:monospace; font-size:0.8em; color:var(--bos-red);">' +
      String(fehler?.message || fehler).replace(/</g, '&lt;') + '</span>';
    document.getElementById('sr-ergebnis-inhalt').style.display = 'none';
  }
}

function srVerlaesslichkeit(verlaesslich) {
  const alleUnzuverlaessig = verlaesslich?.length > 0 && verlaesslich.every(v => v === false);
  const teilweiseUnzuverlaessig = !alleUnzuverlaessig && verlaesslich?.some(v => v === false);
  return alleUnzuverlaessig ? 'nicht' : (teilweiseUnzuverlaessig ? 'teilweise' : 'ok');
}

// basis (seit v0.25, optional): { produkt, grundlage } aus srBerechne — daraus
// entsteht srAktuellerStand für „➕ Auf die Liste“. Ohne basis kein Schnappschuss.
function srRenderErgebnis(ergebnis, anfangsbestandBleche, fehlmengeBleche, verlaesslich, basis) {
  document.getElementById('sr-ergebnis-leer').style.display = 'none';
  document.getElementById('sr-ergebnis-inhalt').style.display = 'block';

  // Datenbasierte Warnung statt pauschal "offiziell = unzuverlässig" (galt
  // nur, solange es dort keine Leseslogik gab — seit holeOffizielleWerte()
  // in bos_verbrauch_durchschnitt.js, 31.08.2026, gilt dasselbe Signal für
  // beide Datentöpfe: verlaesslich[] sagt pro Wochentag, ob die Mindest-
  // stichprobe erreicht wurde. Betrifft ebenso "manuell" bei Kaltstart-
  // Produkten wie eingangs "Kornknacker".
  // 09.12.2026: Bedingung unverändert nach srVerlaesslichkeit() verschoben —
  // Warnkasten und Listen-Schnappschuss nutzen dieselbe Prüfung.
  const verl = srVerlaesslichkeit(verlaesslich);
  const alleUnzuverlaessig = verl === 'nicht';
  const teilweiseUnzuverlaessig = verl === 'teilweise';
  const warnungBox = document.getElementById('sr-verlaesslich-warnung');
  if (alleUnzuverlaessig) {
    warnungBox.style.display = 'block';
    warnungBox.style.borderColor = 'var(--bos-red)'; warnungBox.style.color = 'var(--bos-red)';
    warnungBox.style.background = 'color-mix(in srgb, var(--bos-red) 12%, transparent)';
    warnungBox.textContent = '✕ Keine ausreichenden Bedarfszahlen (' + srQuelleText() + ') für dieses Produkt — Ergebnis nicht verlässlich!';
  } else if (teilweiseUnzuverlaessig) {
    warnungBox.style.display = 'block';
    warnungBox.style.borderColor = 'var(--bos-warn, var(--bos-amber))'; warnungBox.style.color = 'var(--bos-warn, var(--bos-amber))';
    warnungBox.style.background = 'color-mix(in srgb, var(--bos-warn, var(--bos-amber)) 12%, transparent)';
    warnungBox.textContent = '⚠\uFE0E Für einzelne Wochentage fehlen verlässliche Bedarfszahlen (' + srQuelleText() + ') — Ergebnis ist teilweise eine Schätzung.';
  } else {
    warnungBox.style.display = 'none';
  }

  // Seit 13.10.2026 rechnet BOS_KETTE in der Einheit des Produkts (Bedarf,
  // Bestand und Fehlmenge kommen schon darin) — für die Anzeige nur noch auf
  // eine Nachkommastelle gerundet, nicht mehr umgerechnet. (Bis 13.10.:
  // Kette in Stück, hier ÷ Faktor.) anfangsbestandBleche/fehlmengeBleche
  // heißen aus Geschichte so, sind aber in der Einheit des Produkts.
  // Einheit ist Freitext aus der Produktliste → für das HTML unten entschärft.
  const einheit = String(srEinheitLabel()).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rund1 = x => Math.round(x * 10) / 10;

  // Fehlmenge fließt rechnerisch korrekt ein (BOS_KETTE zieht sie intern
  // vom Startbestand ab, siehe kette[0].bestand) — hier bewusst als EIGENE
  // Zeile sichtbar gemacht statt versteckt in einem reduzierten Anfangs-
  // bestand, genau das war früher die Quelle wiederkehrender "ist die
  // Fehlmenge wirklich drin?"-Zweifel (Ulf, 31.08.2026).
  // Aufgerundet (nicht nur gerundet) — man kann kein halbes Blech backen.
  const hauptwert = Math.max(0, Math.ceil(rund1(ergebnis.gesamtVerbrauch) + fehlmengeBleche - anfangsbestandBleche));
  document.getElementById('sr-res-val').textContent = hauptwert;
  document.getElementById('sr-res-unit').textContent = srEinheitLabel().toUpperCase();

  let html = `<tr><td>Gesamtverbrauch</td><td style="text-align:right;">${rund1(ergebnis.gesamtVerbrauch)} ${einheit}</td></tr>`;
  if (fehlmengeBleche > 0) {
    html += `<tr class="sr-row-warn-luecke"><td>+ Fehlmenge morgen ⚠️</td><td style="text-align:right;">+${fehlmengeBleche} ${einheit}</td></tr>`;
  }
  html += `<tr style="color:var(--bos-green);"><td>− Anfangsbestand</td><td style="text-align:right;">-${anfangsbestandBleche} ${einheit}</td></tr>`;

  (ergebnis.kette || []).forEach(tag => {
    if (tag.istHeute) return; // heute hat keinen eigenen Verbrauch
    const warnKlasse = tag.warnung === 'luecke' ? 'sr-row-warn-luecke' : (tag.warnung === 'knapp' ? 'sr-row-warn-knapp' : '');
    const warnIcon = tag.warnung === 'luecke' ? ' ✕ Lücke' : (tag.warnung === 'knapp' ? ' ⚠\uFE0E Knapp' : '');
    const tagLabel = tag.tagKurz + ' ' + pad2(tag.datum.getDate()) + '.' + pad2(tag.datum.getMonth() + 1) + '.';
    const mengeSpalte = tag.gedecktDurchFroster
      ? '<span style="color:var(--bos-green);">❄️ Froster</span>'
      : rund1(tag.verbrauch);
    // v0.31: gibt's an dem Tag nicht — sichtbar statt stiller 0 (Zahl aus der Kette)
    const ausTag = tag.istAus === true && !tag.gedecktDurchFroster;
    const ausTxt = ausTag ? ' 🚫 gibt\'s nicht' + (tag.zusatz > 0 ? ' · Bestellung ' + rund1(tag.zusatz) : '') : '';
    // An so einem Tag kein „Lücke/Knapp“: dort wird nichts verbraucht, der Fehlbetrag stammt von den Tagen davor.
    html += `<tr class="${ausTag ? 'sr-row-aus' : warnKlasse}"><td>${tagLabel}${ausTxt}${ausTag ? '' : warnIcon}</td><td style="text-align:right;">${mengeSpalte}</td></tr>`;
  });
  html += `<tr style="border-top:2px solid var(--bos-border);"><td style="font-weight:900;">Rechnerischer Endstand ${hauptwert > 0 ? '(ohne Produktion)' : ''}</td><td style="text-align:right;font-weight:900;">${ergebnis.endlager != null ? rund1(ergebnis.endlager) : '–'} ${einheit}</td></tr>`;
  document.getElementById('sr-calc-table').innerHTML = html;

  // 09.12.2026 (Sammelliste): Schnappschuss genau dessen, was hier steht.
  srAktuellerStand = basis ? {
    legacyKey: basis.produkt.legacyKey,
    produktName: basis.produkt.name || basis.produkt.legacyKey,
    hauptwert: hauptwert,
    einheit: srEinheitLabel(),
    zieltag: basis.zieltag,
    verlaesslichkeit: verl,
    grundlage: basis.grundlage,
    listenSperre: basis.listenSperre || null   // v0.32 — geht nicht in den Listeneintrag (srlEintragAusStand liest es nicht)
  } : null;
  srListeKnopfAktualisieren();
}
function pad2(n) { return String(n).padStart(2, '0'); }
function srErgebnisVerwerfen(text) {
  srRechenNr++;
  srAktuellerStand = null; srListeKnopfAktualisieren();
  document.getElementById('sr-ergebnis-inhalt').style.display = 'none';
  const leer = document.getElementById('sr-ergebnis-leer');
  leer.style.display = 'block';
  leer.textContent = text;
}

// ── Hilfe-Sheet (§7 Checkliste — kanonischer Text, Doku-Fassung ist Quelle) ──
function srOeffneHilfe() {
  const inhalt = document.getElementById('sr-hilfe-inhalt');
  inhalt.innerHTML = SR_HILFE_SCHRITTE.map(s =>
    `<div class="sr-hilfe-schritt"><div class="sr-hilfe-titel">${s[0]}</div><div class="sr-hilfe-text">${s[1]}</div></div>`
  ).join('');
  document.getElementById('sr-hilfe-modal').style.display = 'block';
}
function srSchliesseHilfe() { document.getElementById('sr-hilfe-modal').style.display = 'none'; }

const SR_HILFE_SCHRITTE = [
  ['Wofür ist der Schnellrechner?', 'Er sagt dir für ein einzelnes Produkt, wie viel du bis zu einem bestimmten Tag produzieren musst — auf Basis des bisherigen Verbrauchs, deines aktuellen Frosterbestands und eventueller Sondertage.'],
  ['Schritt 1: Froster-Frage beantworten', 'Bevor irgendetwas anderes eingegeben werden kann, musst du beantworten: Ist der Froster für morgen schon fertig vorbereitet? Diese Antwort wird für 30 Minuten auf diesem Gerät gemerkt — tippe auf den grünen Haken oben, wenn du sie ändern willst. Danach musst du sie neu beantworten.'],
  ['Schritt 2: Produkt wählen', 'Der Bestand wird automatisch aus der letzten Froster-Zählung übernommen, wenn diese jünger als 24 Stunden ist. Siehst du einen roten Rahmen und eine Warnung, ist die Zählung zu alt oder existiert nicht — dann bitte den aktuellen Bestand von Hand eintragen. Alle Mengen (Bestand, Fehlmenge, Ergebnis) sind durchgehend in der Einheit des Produkts angegeben (meist Bleche), nicht in Stück — steht als kleiner Hinweis neben dem jeweiligen Feld.'],
  ['Woher kommt die Bedarfszahl?', 'Für jedes Produkt ist in der Produkt-Karte festgelegt, womit gerechnet wird: Richtwert (eine feste Zahl je Wochentag), Backzettel (die alten, übernommenen Backzettel-Zahlen) oder Mitschrift (die laufende Erfassung). Unter der Produktauswahl steht klein „gerechnet mit: …“. Für welche Wochentage die Zahlen nicht reichen, siehst du an einer gelben oder roten Warnung über dem Ergebnis. Pausierte Produkte (Saison-Pause) stehen nicht in der Auswahl.'],
  ['Schritt 3: Zieldatum wählen', 'Der Start ist immer heute, weil der Bestand und die Froster-Antwort von heute stammen. Wähle rechts im Dropdown, bis zu welchem Tag der Bestand reichen soll. Je weiter der Tag entfernt ist, desto weiter füllt sich der Balken zwischen den beiden Datumsfeldern.'],
  ['Schritt 4: Fehlmenge (nur wenn Froster fertig)', 'Reicht der vorbereitete Froster-Bestand trotzdem nicht für morgen, hakst du das Kästchen an — dann erscheint ein Feld für die fehlende Menge, die zusätzlich eingerechnet wird. Ohne Haken bleibt das Feld verborgen. Wählst du ein anderes Produkt, wird die Fehlmenge geleert — sie gilt immer nur für das Produkt, bei dem du sie eingetragen hast.'],
  ['Schritt 5: Sondertage markieren (optional)', 'Der Bereich ist standardmäßig eingeklappt — ein Tipp auf die Überschrift öffnet ihn. Eine kleine Zahl neben „Sondertage" zeigt an, wie viele Tage aktuell markiert sind, auch wenn der Bereich zu ist. Aufgeklappt zeigt die Liste immer die nächsten zwei Wochen, unabhängig vom gewählten Zieldatum (der Zieltag ist mit 🎯 markiert) — die Box ist auf ein paar Zeilen begrenzt, restliche Tage per Scroll erreichbar. Über die Knöpfe "zu" und 🐹 kannst du einzelne Tage als geschlossen markieren oder eine Hamster-Stufe (erhöhter Bedarf, z. B. vor Feiertagen) setzen — gilt nur 30 Minuten auf diesem Gerät und ist unabhängig von der echten Hamster-Verwaltung im System. Ist dein Fenster breit genug (z. B. maximiertes Launcher-Fenster auf einem großen Bildschirm), erscheint diese Liste als eigenes Feld neben statt unter der Eingabe, dort immer ausgeklappt.'],
  ['Ergebnis lesen', 'Rechts erscheint die benötigte Produktionsmenge groß, darunter die Aufschlüsselung: Gesamtverbrauch minus Anfangsbestand, sowie pro Tag der tatsächliche Verbrauch dieses Tages. "Lücke" bedeutet: der Bedarf dieses Tages ist nicht gedeckt. "Knapp" bedeutet: es reicht heute noch, aber morgen nicht mehr. Der Schnellrechner plant keine einzelnen Produktionstage — er sagt dir nur, wie viel insgesamt nötig ist. Wann genau produziert wird, entscheidest du selbst oder mit einem separaten Planer.'],
  // 09.12.2026 (v0.25): wörtlich aus ANWEISUNG_2026-12-09_SCHNELLRECHNER_SAMMELLISTE.md §6; Teile 2–4 seit v0.27 aus NACHBESSERUNG_KC …_F3 (08:55); identisch in SCHNELLRECHNER_DOKU.md §7
  ['„Gibt\'s nicht“ (🚫)', 'Im Tageskontext (global) kann eingestellt sein, dass es ein Produkt an einem bestimmten Tag nicht gibt — zum Beispiel an Heiligabend. Dann steht in der Aufschlüsselung an dem Tag rot „🚫 gibt\'s nicht“ mit 0, und die Menge oben enthält diesen Tag nicht. Die anderen Tage rechnen wie immer, nichts wird verschoben. Auf der Liste zeigt der Tag im Feld „Produktionstage“ ein 🚫, und unter „Nach Tagen“ steht beim Produkt „(gibt\'s an dem Tag nicht)“ — an so einem Tag darfst du trotzdem für die Folgetage produzieren. Konnten die Sperren nicht gelesen werden, steht über der Rechnung ein roter Kasten mit dem Grund: Dann ist ohne „gibt\'s nicht“ gerechnet und das Ergebnis kann zu hoch sein. „↻ Neu laden“ rechnet noch einmal. Dasselbe gilt für Feiertage und Hamster: Konnten sie nicht gelesen werden, steht dort ein roter Kasten, gerechnet ist wie an normalen Tagen. In beiden Fällen kann das Ergebnis nicht auf die Liste, bis „↻ Neu laden“ geklappt hat.'],
  ['Mehrere Produkte sammeln', 'Mit „➕ Auf die Liste“ landet das Ergebnis unten in der Liste. So rechnest du ein Produkt nach dem anderen durch. Unter jedem Posten steht, womit gerechnet wurde (Bestand, Fehlmenge, Uhrzeit). So siehst du auch später noch, auf dem Ausdruck oder in WhatsApp, warum die Zahl so ist.<br><br>Neben jedem Posten gibt es zwei Knöpfe. ✏️ <b>Ändern</b> lädt den Posten zurück in den Rechner: Du passt etwas an und tippst auf „Eintrag aktualisieren“. Der Froster-Status wird dabei nicht übernommen, es gilt der aktuelle. 🗑 <b>Löschen</b> zweimal antippen.<br><br>Unter <b>Rechnerisch benötigt</b> steht, was der Rechner ausgerechnet hat. Ins Feld <b>Eigenes Produktionsziel</b> kannst du eine eigene Zahl schreiben, z. B. 72 statt 63, als Reserve oder weil es glatter ist. Beide Zahlen stehen immer nebeneinander. Liegt dein Ziel unter der Rechnung, erscheint eine rote Warnung. Feld leeren = kein eigenes Ziel.<br><br>Bei <b>Produktionstage</b> tippst du die Tage an, an denen du produzieren willst. Das ist nur eine Notiz für dich: Es wird nichts verteilt und nichts nachgerechnet. Wie viel an welchem Tag, planst du selbst oder im Produktionsplaner. Beim Drucken kommt „Nach Tagen“ auf eine eigene zweite Seite, bei WhatsApp steht es unten dazu: Für jeden markierten Tag stehen die Produkte dort, mit „Tag 1 von 2“, wenn ein Produkt an zwei Tagen geplant ist. Die Gesamtmenge steht auf dem Ausdruck auf Seite 1, bei WhatsApp oben. Auf dem Ausdruck hat jede Zeile ein Feld, in das du schreibst, wie viel du an dem Tag produziert hast.<br><br>Die Liste kannst du ausdrucken oder per WhatsApp verschicken. Sie liegt nur auf diesem Gerät. Jeder Posten bleibt <b>8 Stunden</b> ab seiner Rechnung und verschwindet dann von selbst; oben steht, wann der nächste geht. Wer die Liste länger braucht, schickt sie sich per WhatsApp oder druckt sie.'],
  // 13.12.2026 (v0.34, #237): wörtlich aus ANWEISUNG_2026-12-13_SCHNELLRECHNER_VORSCHAU.md §8; identisch in SCHNELLRECHNER_DOKU.md §7
  ['🔮 Vorschau: Verbrauch für einen Zeitraum ansehen', 'Oben wechselst du zwischen „🔢 Rechner“ und „🔮 Vorschau“. In der Vorschau wählst du ein Produkt und einen Zeitraum, auch in der Zukunft, bis zu sechs Wochen ab heute. Du siehst, wie viel an jedem Tag verbraucht wird, mit Feiertagen, Hamster-Tagen und Tagen, an denen es das Produkt nicht gibt, und die Summe. Die Vorschau kennt deinen Bestand nicht und sagt dir deshalb nicht, wie viel du produzieren musst. Dafür ist der Rechner da. Die Vorschau kannst du ausdrucken. Sie ist türkis, damit man sie nicht mit dem Rechner verwechselt.']
];

// ── Bauteile-Layout: Sondertage bei ausreichender Breite als eigene
// Spalte neben dem Buch statt darin gestapelt ──────────────────────
// Konzept: BOS_NEUER_SATELLIT_CHECKLISTE.md §3a,
// SESSION_2026-09-02_LAYOUT_BREITE_KONZEPT.md. Bewegt den ECHTEN
// #sr-sondertage-section-Knoten (appendChild verschiebt, klont nicht —
// Inhalt/Zustand/Listener bleiben erhalten) zwischen seinem normalen
// Platz in #sr-links-inhalt (dort war er zuletzt, deshalb reicht
// appendChild ohne Positionsangabe für den Rückweg) und dem separaten
// #sr-sondertage-slot außerhalb des Buchs. Kein Klon, keine zweite
// #sr-tage-liste — genau ein Knoten, ein Ort zur Zeit.
const srWideMQ = window.matchMedia('(min-width: 1300px)');
function srLayoutAnpassen() {
  const tageSection = document.getElementById('sr-sondertage-section');
  const slot = document.getElementById('sr-sondertage-slot');
  const normalerOrt = document.getElementById('sr-links-inhalt');
  if (!tageSection || !slot || !normalerOrt) return;
  if (srWideMQ.matches) {
    slot.appendChild(tageSection);
  } else {
    normalerOrt.appendChild(tageSection);
  }
}
srWideMQ.addEventListener('change', srLayoutAnpassen);

// ── Start ────────────────────────────────────────────────────────────
(async function srInit() {
  srPruefeFrosterGate();
  srBaueDatumSelects();
  srBaueTagesliste();
  srRenderSondertageKopf();
  srLayoutAnpassen();
  await srLadeProdukte();
})();
/* ═══ ENDE RUMPF ═══ */
window.SR_TEILE = window.SR_TEILE || {};
window.SR_TEILE['sr_rechner.js'] = '0.38';   // Anmeldung beim Wächter (Ende schnellrechner.html) — letzte Anweisung, nichts danach
