/* ═══════════════════════════════════════════════════════════════════
   sr_liste.js — BäckereiOS V2 · Schnellrechner
   Zweck: Sammelliste: Oberfläche, Drucken und WhatsApp (früher der dritte Skriptblock).
   Ausgezogen aus schnellrechner.html v0.32, Zeilen 2110–2524 (zeichengleich).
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
// ═══ Sammelliste — Oberfläche (09.12.2026, v0.25) ═══════════════════════
// Reine Logik steht oben im Block „sr-liste-logik“ (srl…-Funktionen). Hier nur
// Speicher, Zeichnen und Knöpfe. Nur lokal (localStorage), nie Firestore, nie
// an BOS_KETTE. Fehler immer sichtbar im roten Kasten der Karte (err.message).
let srListe = srlLeereListe(Date.now());
let srBearbeitung = null;            // { id, froster } während ✏️ Ändern
let srLadeHinweise = {};             // art → { text, warn }
let srAusstehendeFehlmenge = null;   // F1: Fehlmenge aus der Liste, wartet auf „fertig“
let srLoeschBereit = null;           // { id, zeit }
let srLeerenBereit = null;           // Zeitgeber
let srZielFehler = {};              // v0.27 (N4): id → { text, entwurf } bei ungültiger Eingabe im Ziel-Feld
let srRenderAusstehend = false;      // v0.27 (N4): Neuzeichnen zurückgestellt (Fokus im Ziel-Feld oder Finger unten)
let srZeigerUnten = false;
let srKnopfMeldung = null;           // { text, zeit }
let srKarteSperre = false;           // K3-Hinweis in der Karte (nach ✏️ auf veralteter Seite)
let srEntferntHinweis = null;        // v0.36: { posten: [...], bearbeitung: Name|null, nochmal: bool } — nie gespeichert
let srListeUhrZeit = null;           // v0.36: Minutentakt (setTimeout-Kette)

function srListeFehler(text, fehler) {
  if (fehler) console.error('Schnellrechner-Liste: ' + text, fehler);
  const el = document.getElementById('sr-liste-fehler');
  el.textContent = text ? '✕ ' + text : '';
  el.style.display = text ? 'block' : 'none';
  if (text) document.getElementById('sr-liste-karte').style.display = 'block';
}
function srListeInfo(text) {
  const el = document.getElementById('sr-liste-info');
  el.textContent = text || '';
  el.style.display = text ? 'block' : 'none';
}
function srFehlerText(fehler) { return String((fehler && fehler.message) || fehler); }

// ── K3: Seite seit gestern offen? (Rechner merkt sich „heute“ beim Öffnen) ──
function srSeiteVeraltet() { return srlDatumKey(heute) !== srlDatumKey(new Date()); }
function srSperreText() {
  return 'Die Seite ist seit ' + srlTagDatum(srlDatumKey(heute)) + ' offen und rechnet noch ab diesem Tag — bitte neu laden. Deine Liste bleibt erhalten.';
}
function srSperreZeigen(el, an, text) {
  el.style.display = an ? 'flex' : 'none';
  if (an) el.querySelector('.sr-liste-sperre-text').textContent = text || srSperreText();
  const k = el.querySelector('button'); if (k) k.style.display = text ? 'none' : '';   // v0.32: bei eigenem Text kein Seiten-Neuladen (Eingaben gingen verloren) — „↻ Neu laden“ steht oben
}
// v0.32 (Ulf 13.12., 12:34): ohne Feiertage/Hamster oder ohne Sperren nicht auf die Liste. null = frei.
function srListenSperreText(tk, aus) {
  if (tk && aus) return 'Feiertage/Hamster und „gibt\'s nicht“ nicht gelesen — so nicht auf die Liste. Oben „↻ Neu laden“.';
  if (tk) return 'Feiertage/Hamster nicht gelesen — so nicht auf die Liste. Oben „↻ Neu laden“.';
  if (aus) return '„Gibt\'s nicht“ nicht gelesen — so nicht auf die Liste. Oben „↻ Neu laden“.';
  return null;
}

// ── Lesen / Speichern ───────────────────────────────────────────────────
function srListeLaden() {
  let roh = null;
  try { roh = localStorage.getItem(SR_LISTE_LS); }
  catch (fehler) { srListe = srlLeereListe(Date.now()); srListeFehler('Liste nicht lesbar (Gerätespeicher gesperrt?): ' + srFehlerText(fehler), fehler); srListeRendern(); return; }
  const r = srlLeseListe(roh, Date.now());
  srListe = r.liste;
  if (r.meldung) srListeFehler(r.meldung, new Error(r.meldung));
  if (r.meldung && srBearbeitung) srListeBearbeitungBeenden();
  // v0.36: frisches Laden räumt still auf (kein Hinweis „entfernt“); Bereinigtes sofort speichern
  if (!r.meldung && r.geaendert) srListeSpeichern(srListe);
  else srListeRendern();
}
// ── v0.36: Aufräumen nach 8 Stunden (Takt, Rückkehr aus dem Hintergrund, vor jeder Aktion) ──
// → Liste der entfernten Posten. Mit Hinweis „entfernt“; endet die Bearbeitung, wenn ihr Posten fällt.
function srListeBereinigenJetzt() {
  const r = srlBereinigen(srListe, Date.now());
  if (!r.geaendert) return [];
  if (r.entfernt.length) {
    const bearb = srBearbeitung ? r.entfernt.find(x => x.id === srBearbeitung.id) : null;
    srEntferntMelden(r.entfernt, bearb ? bearb.produktName : null);
    if (bearb) srListeBearbeitungBeenden();
    r.entfernt.forEach(x => { delete srZielFehler[x.id]; if (srLoeschBereit && srLoeschBereit.id === x.id) { clearTimeout(srLoeschBereit.zeit); srLoeschBereit = null; } });
  }
  srListeSpeichern(r.liste);
  return r.entfernt;
}
// Vor jeder Aktion: Abgelaufenes ist weg (mit Hinweis)
function srListeFrisch() {
  srListeBereinigenJetzt();
  return srListe;
}
function srEntferntMelden(entfernt, bearbeitet) {
  if (!srEntferntHinweis) srEntferntHinweis = { posten: [], bearbeitung: null, nochmal: false };
  const jetzt = Date.now();
  srEntferntHinweis.posten = srEntferntHinweis.posten.concat(entfernt.map(x => Object.assign({ gemeldetUm: jetzt }, x)));
  if (bearbeitet) srEntferntHinweis.bearbeitung = bearbeitet;
  srEntferntZeichnen();
}
function srEntferntWeg() { if (srEntferntHinweis) { srEntferntHinweis = null; srEntferntZeichnen(); } }
function srEntferntSchliessen() { srEntferntWeg(); srListeRendern(); }
// Nur das Hinweis-Element (und die Sichtbarkeit der Karte) — fasst nie ein Ziel-Feld an
function srEntferntZeichnen() {
  const el = document.getElementById('sr-liste-entfernt');
  const h = srEntferntHinweis;
  if (!h) { el.style.display = 'none'; el.innerHTML = ''; return; }
  const jetzt = Date.now();
  let t = '<div>' + srlEsc(srlEntferntText(h.posten, jetzt)) + '</div>';
  if (h.bearbeitung) t += '<div>✏️ Bearbeitung beendet — ' + srlEsc(h.bearbeitung) + ' wurde nach 8 Stunden entfernt. Deine Eingaben stehen noch im Rechner: neu rechnen und „➕ Auf die Liste“.</div>';
  if (h.nochmal) t += '<div>Die Liste hat sich eben geändert — bitte prüfen und noch einmal tippen.</div>';
  el.innerHTML = '<div class="srl-entfernt-text">' + t + '</div><button type="button" class="sr-liste-btn" onclick="srEntferntSchliessen()" aria-label="Hinweis schließen">✕ Schließen</button>';
  el.style.display = 'flex';
  document.getElementById('sr-liste-karte').style.display = 'block';
}
// Minutentakt: läuft, solange Posten auf der Liste stehen oder ein Ergebnis im Rechner steht (KC V1).
// Nächstes Ziel: volle Minute, nächster Verfall oder 8 Std. des offenen Ergebnisses — was zuerst kommt.
function srListeUhrStellen() {
  if (srListeUhrZeit) { clearTimeout(srListeUhrZeit); srListeUhrZeit = null; }
  const jetzt = Date.now();
  const ziele = srListe.eintraege.map(e => srlVerfallUm(e, jetzt));
  if (srAktuellerStand && srAktuellerStand.grundlage) ziele.push(srAktuellerStand.grundlage.berechnetUm + SR_LISTE_FRIST_MS);
  if (!ziele.length) return;
  let ziel = (Math.floor(jetzt / 60000) + 1) * 60000;
  ziele.forEach(z => { if (z > jetzt && z < ziel) ziel = z; });
  srListeUhrZeit = setTimeout(srListeUhr, Math.max(1000, ziel - jetzt + 50));
}
// Je Takt: aufräumen (auch bei Tageswechsel-Sperre und im Vorschau-Tab, KC V2), sonst nur Text auffrischen
function srListeUhr() {
  srListeUhrZeit = null;
  try {
    srListeBereinigenJetzt();
    srListeUhrZeichnen();
    srListeKnopfAktualisieren();   // zeigt auch K3 und „zu alte Rechnung“ ohne Tippen
  } catch (fehler) {
    srListeFehler('Liste: Aufräumen nach 8 Stunden fehlgeschlagen: ' + srFehlerText(fehler), fehler);
  }
  srListeUhrStellen();
}
// Kopfzeile und „bleibt bis“ je Posten per textContent — kein Neuzeichnen, Fokus und Eingabe bleiben unberührt
function srListeUhrZeichnen() {
  const jetzt = Date.now();
  const f = srlFristText(srListe, jetzt);
  const kz = document.getElementById('sr-liste-frist');
  if (kz && f) { kz.textContent = f.text; kz.classList.toggle('warn', f.warn); }
  document.querySelectorAll('#sr-liste-posten .srl-bleibt').forEach(sp => {
    const e = srListe.eintraege.find(x => x.id === sp.getAttribute('data-bleibt-id'));
    if (!e) return;
    const b = srlBleibtText(e, jetzt);
    sp.textContent = ' · ' + b.text; sp.classList.toggle('warn', b.warn);
  });
}
function srListeSpeichern(neu) {
  const r = srlBereinigen(neu, Date.now());   // v0.36: nie einen abgelaufenen Posten schreiben (zwei Tabs)
  if (r.entfernt.length) srEntferntMelden(r.entfernt, null);
  neu = r.liste;
  srListe = neu;
  try {
    localStorage.setItem(SR_LISTE_LS, JSON.stringify(neu));
    srListeFehler(null);
  } catch (fehler) {
    srListeFehler('Liste konnte nicht gespeichert werden (sie bleibt sichtbar, bis die Seite geschlossen wird): ' + srFehlerText(fehler), fehler);
  }
  srListeRendern();
}
function srListeAktion(beschreibung, fn) {
  srEntferntWeg();   // v0.36: Änderung an der Liste schließt den alten Hinweis; ein neuer kann beim Bereinigen kommen
  try { srListeSpeichern(fn(srListeFrisch(), Date.now())); return true; }
  catch (fehler) { srListeFehler(beschreibung + ': ' + srFehlerText(fehler), fehler); srListeRendern(); return false; }
}
function srNeueId() {
  try { if (window.crypto && typeof crypto.randomUUID === 'function') return 'e_' + crypto.randomUUID(); } catch (e) { /* Rückfall unten */ }
  return 'e_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
}

// ── Knopf unter dem Ergebnis ────────────────────────────────────────────
function srKnopfMeldungWeg() {
  if (srKnopfMeldung) { clearTimeout(srKnopfMeldung.zeit); srKnopfMeldung = null; }
}
function srListeKnopfAktualisieren() {
  const box = document.getElementById('sr-liste-aktion');
  if (!box) return;
  if (!srAktuellerStand) srKnopfMeldungWeg();   // Ergebnis weg → Rückmeldung auch
  box.style.display = srAktuellerStand ? 'block' : 'none';
  const knopf = document.getElementById('sr-liste-knopf');
  const veraltet = srSeiteVeraltet();
  const unsicher = !veraltet && srAktuellerStand ? (srAktuellerStand.listenSperre || srlZuAltText(srAktuellerStand, Date.now())) : null;   // v0.32; v0.36: zu alte Rechnung
  srSperreZeigen(document.getElementById('sr-liste-sperre'), !!srAktuellerStand && (veraltet || !!unsicher), unsicher);
  knopf.style.display = (veraltet || unsicher) ? 'none' : '';
  document.getElementById('sr-liste-abbrechen').style.display = srBearbeitung ? '' : 'none';
  if (srKnopfMeldung) { knopf.textContent = srKnopfMeldung.text; knopf.classList.add('sr-liste-ok'); return; }
  knopf.classList.remove('sr-liste-ok');
  knopf.textContent = srBearbeitung ? '✓ Eintrag aktualisieren' : '➕ Auf die Liste';
  srListeUhrStellen();   // v0.36: Ergebnis da oder weg → Takt neu stellen
}
function srListeKnopfTipp() {
  if (!srAktuellerStand) return;
  if (srSeiteVeraltet()) { srListeKnopfAktualisieren(); return; }   // K3
  if (srAktuellerStand.listenSperre) { srListeKnopfAktualisieren(); return; }   // v0.32: nie unsicher auf die Liste
  if (srlZuAltText(srAktuellerStand, Date.now())) { srListeKnopfAktualisieren(); return; }   // v0.36: Rechnung ≥ 8 Std.
  const stand = srAktuellerStand;
  let art = null;
  const ok = srListeAktion(srBearbeitung ? 'Eintrag nicht aktualisiert' : 'Nicht auf die Liste gesetzt', (l, jetzt) => {
    const r = srBearbeitung ? srlAktualisieren(l, srBearbeitung.id, stand, jetzt) : srlEinfuegen(l, stand, jetzt, srNeueId());
    art = r.art;
    return r.liste;
  });
  if (!ok) return;
  if (art === 'aktualisiert') srListeBearbeitungBeenden();
  srKnopfMeldungWeg();
  srKnopfMeldung = { text: { hinzugefuegt: '✓ hinzugefügt', ersetzt: '✓ ersetzt', aktualisiert: '✓ aktualisiert' }[art] || '✓', zeit: setTimeout(() => { srKnopfMeldung = null; srListeKnopfAktualisieren(); }, 2000) };
  srListeKnopfAktualisieren();
}

// ── ✏️ Ändern ───────────────────────────────────────────────────────────
function srLadeHinweisSetzen(art, text, warn) { srLadeHinweise[art] = { text: text, warn: !!warn }; srLadeHinweiseRendern(); }
function srListeLadeHinweisEntfernen(art) { if (srLadeHinweise[art]) { delete srLadeHinweise[art]; srLadeHinweiseRendern(); } }
function srLadeHinweiseRendern() {
  const el = document.getElementById('sr-lade-hinweise');
  const arten = Object.keys(srLadeHinweise);
  if (!srBearbeitung && !arten.length) { el.style.display = 'none'; el.innerHTML = ''; return; }
  const e = srBearbeitung ? srListe.eintraege.find(x => x.id === srBearbeitung.id) : null;
  let h = '<div class="srl-lh-titel">✏️ ' + srlEsc(e ? e.produktName : 'Posten') + ' aus der Liste geladen</div>';
  arten.forEach(a => { h += '<div class="' + (srLadeHinweise[a].warn ? 'srl-lh-warn' : '') + '">' + srlEsc(srLadeHinweise[a].text) + '</div>'; });
  el.innerHTML = h;
  el.style.display = 'flex';
}
function srFrosterHinweisPruefen() {
  if (!srBearbeitung || frosterFertig === null || frosterFertig === srBearbeitung.froster) { srListeLadeHinweisEntfernen('froster'); return; }
  const wort = f => f ? '„fertig“' : '„noch nicht“';
  srLadeHinweisSetzen('froster', '⚠︎ Froster jetzt ' + wort(frosterFertig) + ', in der Liste ' + wort(srBearbeitung.froster) + ' — gerechnet wird mit dem aktuellen.', true);
}
function srFehlmengeEintragen(wert) {
  const cb = document.getElementById('sr-fehlmenge-checkbox');
  const inp = document.getElementById('sr-fehlmenge-input');
  cb.checked = wert > 0;
  inp.style.display = wert > 0 ? 'block' : 'none';
  inp.value = wert > 0 ? wert : '';
}
function srFehlmengeNichtUebernommen(wert) {
  srLadeHinweisSetzen('fehlmenge', '⚠︎ Fehlmenge ' + srlZahl(wert) + ' aus der Liste nicht übernommen — Froster steht auf „noch nicht“.', true);
}
// F1: aufgerufen aus srSetzeFroster(), nachdem die Froster-Frage beantwortet ist
function srListeFehlmengeNachFroster() {
  if (!srBearbeitung) return;
  srFrosterHinweisPruefen();
  if (srAusstehendeFehlmenge === null) return;
  const wert = srAusstehendeFehlmenge;
  srAusstehendeFehlmenge = null;
  if (frosterFertig) { srFehlmengeEintragen(wert); srListeLadeHinweisEntfernen('fehlmenge'); }
  else if (wert > 0) srFehlmengeNichtUebernommen(wert);
}

async function srListeAendern(id) {
  srListeFrisch();
  if (srSeiteVeraltet()) { srKarteSperre = true; srListeRendern(); return; }   // K3: auch ✏️ gesperrt
  const e = srListe.eintraege.find(x => x.id === id);
  if (!e) { srListeFehler('Posten nicht mehr auf der Liste (gelöscht oder nach 8 Stunden entfernt).'); srListeRendern(); return; }
  try {
    const produkt = produktConfig.find(p => p.legacyKey === e.legacyKey);
    if (!produkt) throw new Error('„' + e.produktName + '“ steht nicht mehr in der Produktauswahl (Saison-Pause oder nicht mehr für den Schnellrechner freigegeben). Der Posten bleibt unverändert.');
    srKnopfMeldungWeg();   // „✓ ersetzt“ darf „✓ Eintrag aktualisieren“ nicht überdecken
    srBearbeitung = { id: e.id, froster: e.grundlage.frosterFertig };
    srLadeHinweise = {};
    srAusstehendeFehlmenge = null;

    // Zieltag: nur übernehmen, wenn er im Fenster liegt — sonst leer + Hinweis
    const off = srlTageZwischen(srlDatumKey(heute), e.zieltag);
    if (off >= 1 && off <= FIXES_FENSTER_ENDE) srZielSetzenOffset(off);
    else {
      srZielLeerSetzen();
      srLadeHinweisSetzen('ziel', '⚠︎ Zieltag ' + srlTagDatum(e.zieltag) + ' liegt nicht mehr im Fenster — bitte neu wählen.', true);
    }

    // Fehlmenge (F1) — Froster wird NICHT übernommen, es gilt der aktuelle
    const fm = (e.grundlage.fehlmengeHaken && e.grundlage.fehlmenge > 0) ? e.grundlage.fehlmenge : 0;
    if (frosterFertig === true) srFehlmengeEintragen(fm);
    else if (frosterFertig === false) { if (fm > 0) srFehlmengeNichtUebernommen(fm); }
    else srAusstehendeFehlmenge = fm;
    srFrosterHinweisPruefen();

    srLadeHinweiseRendern();
    srListeRendern();
    srListeKnopfAktualisieren();

    // Produkt + gespeicherter Bestand (gewinnt gegen die Froster-Zählung, siehe srSyncBestand)
    document.getElementById('sr-prod-select').value = e.legacyKey;
    await srProduktSetzen(e.legacyKey, { bestandVorgabe: e.grundlage.bestand });

    const ziel = frosterFertig === null ? document.getElementById('sr-froster-overlay')
      : (document.getElementById('sr-ergebnis-inhalt').style.display !== 'none' ? document.getElementById('sr-ergebnis-inhalt') : document.getElementById('sr-ergebnis-leer'));
    if (ziel && ziel.scrollIntoView) ziel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (fehler) {
    srListeFehler('Posten ließ sich nicht in den Rechner laden: ' + srFehlerText(fehler), fehler);
    srListeBearbeitungBeenden();
  }
}
function srListeBearbeitungBeenden() {
  if (!srBearbeitung && !Object.keys(srLadeHinweise).length) return;
  srBearbeitung = null;
  srAusstehendeFehlmenge = null;
  srLadeHinweise = {};
  srLadeHinweiseRendern();
  srListeRendern();
  srListeKnopfAktualisieren();
}

// ── Eigenes Ziel, Tage, Löschen ─────────────────────────────────────────
// v0.27 (KC N4): Ziel-Feld immer sichtbar, übernommen bei „change“ (Feld
// verlassen oder Enter). Leer = kein Ziel. Ungültig: Fehler unter dem Feld, nichts
// gespeichert, die Eingabe bleibt stehen.
function srListeZielGeaendert(id, text) {
  const e = srListe.eintraege.find(x => x.id === id);
  if (!e) return;
  const p = srlZielPruefen(text, e.hauptwert);
  if (!p.ok) { srZielFehler[id] = { text: p.fehler, entwurf: String(text) }; srListeRendern(); return; }
  delete srZielFehler[id];
  if (e.eigenesZiel === p.wert) { srListeRendern(); return; }   // nichts geändert
  srListeAktion('Eigenes Produktionsziel nicht gespeichert', (l, jetzt) => srlZielSetzen(l, id, p.wert, jetzt));
}
// Fokus-Schutz (N4): Solange ein Ziel-Feld den Fokus hat oder ein Finger auf dem
// Bildschirm ist, wird nicht neu gezeichnet — sonst ginge die Eingabe verloren bzw.
// ein Knopf würde zwischen Drücken und Loslassen ausgetauscht. Nachgeholt wird,
// sobald das Feld verlassen und der Finger gehoben ist.
function srZielFeldAktiv() {
  const a = document.activeElement;
  return !!(a && a.classList && a.classList.contains('srl-ziel-feld'));
}
function srListeNachholen() { if (srRenderAusstehend) srListeRendern(); }
function srListeTag(id, key) {
  srListeAktion('Tag nicht gespeichert', (l, jetzt) => srlTagUmschalten(l, id, key, srlDatumKey(new Date(jetzt)), jetzt));
}
function srListeLoeschenTipp(id) {
  if (srLoeschBereit && srLoeschBereit.id === id) {
    clearTimeout(srLoeschBereit.zeit); srLoeschBereit = null;
    if (srBearbeitung && srBearbeitung.id === id) srListeBearbeitungBeenden();
    delete srZielFehler[id];
    srListeAktion('Posten nicht gelöscht', (l, jetzt) => srlLoeschen(l, id, jetzt));
    return;
  }
  if (srLoeschBereit) clearTimeout(srLoeschBereit.zeit);
  srLoeschBereit = { id: id, zeit: setTimeout(() => { srLoeschBereit = null; srListeRendern(); }, 3000) };
  srListeRendern();
}

// ── Fußleiste ───────────────────────────────────────────────────────────
function srListeLeerenTipp() {
  if (srLeerenBereit) clearTimeout(srLeerenBereit);
  srLeerenBereit = setTimeout(() => { srLeerenBereit = null; srListeRendern(); }, 3000);
  srListeRendern();
}
function srListeLeerenJa() {
  if (srLeerenBereit) clearTimeout(srLeerenBereit);
  srLeerenBereit = null;
  srZielFehler = {}; srLoeschBereit = null;
  if (srBearbeitung) srListeBearbeitungBeenden();
  srListeAktion('Liste nicht geleert', (l, jetzt) => srlLeeren(l, jetzt));
  srListeInfo(null);
}
function srListeLeerenNein() {
  if (srLeerenBereit) clearTimeout(srLeerenBereit);
  srLeerenBereit = null;
  srListeRendern();
}

// WhatsApp: MUSS synchron im Klick öffnen (kein await, kein setTimeout davor)
function srListeWhatsapp() {
  try {
    if (srListeBereinigenJetzt().length) { srEntferntHinweis.nochmal = true; srEntferntZeichnen(); srListeRendern(); return; }   // v0.36 (F6)
    const l = srListe;
    if (!l.eintraege.length) throw new Error('Die Liste ist leer — nichts zu senden.');
    if (!window.BOS_TEILEN) throw new Error('bos_teilen.js ist nicht geladen — Seite neu laden (neue Fassung noch nicht online?). Hilft das nicht: Ulf Bescheid sagen.');
    const w = srlWhatsappText(l, Date.now());
    srListeInfo(w.zuLang ? '⚠︎ Die Liste ist ' + w.laenge + ' Zeichen lang (mehr als ' + SR_LISTE_WA_GRENZE + '). Sie wird ungekürzt übergeben — prüf in WhatsApp, ob alles angekommen ist.' : null);
    window.BOS_TEILEN.whatsapp(w.text);
    srListeFehler(null);
  } catch (fehler) {
    srListeFehler('WhatsApp: ' + srFehlerText(fehler), fehler);
  }
}
// v0.37 _F2 (KC Nr. 24 N1): reicht die Version von bos_druck.js für bloecke (ab 0.5)? Vergleich Teil für Teil als
// ganze Zahlen (0.10 > 0.9), unabhängig von der Schreibweise. Fehlt die Angabe oder ist sie unlesbar: reicht nicht.
function srDruckVersionPruefen(version) {
  const text = version === undefined ? 'keine Angabe' : version === null ? 'null' : String(version);
  const m = typeof version === 'string' ? /^\s*(\d+)\.(\d+)(?:\.(\d+))?\s*$/.exec(version) : null;
  if (!m) return { reicht: false, lesbar: false, text: text };
  const ist = [Number(m[1]), Number(m[2]), Number(m[3] || 0)], soll = [0, 5, 0];
  let reicht = true;
  for (let i = 0; i < 3; i++) if (ist[i] !== soll[i]) { reicht = ist[i] > soll[i]; break; }
  return { reicht: reicht, lesbar: true, text: text };
}
function srListeDrucken() {
  try {
    if (srListeBereinigenJetzt().length) { srEntferntHinweis.nochmal = true; srEntferntZeichnen(); srListeRendern(); return; }   // v0.36 (F6)
    const l = srListe;
    if (!l.eintraege.length) throw new Error('Die Liste ist leer — nichts zu drucken.');
    if (!window.BOS_DRUCK || typeof window.BOS_DRUCK.drucken !== 'function') throw new Error('bos_druck.js ist nicht geladen — Seite neu laden (neue Fassung noch nicht online?).');
    // v0.37 (#271): feste zweite Seite braucht bos_druck.js ab v0.5 (bloecke) — eine alte Fassung druckte sonst leer
    // _F2 (KC Nr. 24 N1): Teile der Version als ganze Zahlen vergleichen — parseFloat('0.10') wäre 0,1 < 0,5
    const dv = srDruckVersionPruefen(window.BOS_DRUCK.version);
    if (!dv.reicht) throw new Error(dv.lesbar
      ? 'bos_druck.js ist veraltet (v' + dv.text + ', nötig ab v0.5) — Seite neu laden. Hilft das nicht: Ulf Bescheid sagen.'
      : 'bos_druck.js meldet keine lesbare Version (' + dv.text + ', nötig ab v0.5) — Seite neu laden. Hilft das nicht: Ulf Bescheid sagen.');
    const d = srlDruckHTML(l, Date.now());
    const p = window.BOS_DRUCK.drucken({
      bloecke: d.bloecke, appName: 'Schnellrechner', titel: 'Gesamtmengen',
      dateiname: 'Schnellrechner Gesamtmengen', ausrichtung: 'portrait', extraCSS: d.css
    });
    if (p && typeof p.catch === 'function') p.catch(fehler => srListeFehler('Drucken: ' + srFehlerText(fehler), fehler));
  } catch (fehler) {
    srListeFehler('Druckzettel ließ sich nicht bauen: ' + srFehlerText(fehler), fehler);
  }
}

// ── Zeichnen ────────────────────────────────────────────────────────────
// v0.27 (KC N4/N5): Gegenüberstellung „Rechnerisch benötigt“ / „Eigenes
// Produktionsziel“ (immer sichtbares Feld), „Produktionstage:“ beschriftet, Knöpfe
// nur noch Ändern und Löschen. Kein 👤 mehr.
function srPostenHTML(e, heuteKey) {
  const z = srlZielInfo(e);
  const v = e.verlaesslichkeit === 'teilweise' ? ' <span class="srl-warn">⚠︎ Schätzung</span>'
    : (e.verlaesslichkeit === 'nicht' ? ' <span class="srl-fehlt">✕ nicht verlässlich</span>' : '');
  const bearbeitet = srBearbeitung && srBearbeitung.id === e.id;
  const fid = 'srl-ziel-' + e.id;
  const fehler = srZielFehler[e.id];
  const feldWert = fehler ? fehler.entwurf : (z.hatZiel ? String(z.menge) : '');
  let h = '<div class="srl-posten' + (bearbeitet ? ' srl-bearbeitet' : '') + '" data-id="' + srlEsc(e.id) + '"><div class="srl-posten-haupt"><div class="srl-posten-text">';
  h += '<div class="srl-titel"><b>' + srlEsc(e.produktName) + '</b> · bis ' + srlEsc(srlTagDatum(e.zieltag)) + '</div>';
  if (bearbeitet) h += '<div class="srl-markierung">✏️ wird bearbeitet</div>';
  h += '<div class="srl-reihe"><span class="srl-lbl">Rechnerisch benötigt:</span><span class="srl-wert"><span class="srl-menge">' + srlEsc(srlZahl(e.hauptwert)) + '</span> ' + srlEsc(e.einheit) + v + '</span></div>';
  let zusatz = '';
  if (!fehler && z.hatZiel) zusatz = z.unterBedarf ? ' <span class="srl-unter">✕ unter Bedarf (' + srlEsc(srlDiff(z.differenz)) + ')</span>' : ' <span class="srl-diff">' + srlEsc(srlDiff(z.differenz)) + '</span>';
  h += '<div class="srl-reihe"><label class="srl-lbl" for="' + srlEsc(fid) + '">Eigenes Produktionsziel:<span class="srl-unsichtbar"> für ' + srlEsc(e.produktName) + '</span></label>'
    + '<span class="srl-wert"><input type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" class="srl-ziel-feld' + (z.hatZiel && !fehler ? ' gesetzt' : '') + (fehler ? ' srl-feld-fehler' : '') + '" id="' + srlEsc(fid) + '" data-ziel-id="' + srlEsc(e.id) + '" value="' + srlEsc(feldWert) + '"' + (fehler ? ' aria-invalid="true"' : '') + '> '
    + srlEsc(e.einheit) + zusatz + '</span>'
    + (fehler ? '<div class="srl-ziel-fehler" role="alert">✕ ' + srlEsc(fehler.text) + ' Nicht gespeichert.</div>' : '') + '</div>';
  const chips = srlChips(e, heuteKey);
  if (chips.length) {
    h += '<div class="srl-reihe srl-reihe-tage"><span class="srl-lbl">Produktionstage:</span><span class="srl-wert srl-chips">';
    chips.forEach(c => {
      const kl = 'srl-chip' + (c.markiert ? ' an' : '') + (c.vergangen ? ' vergangen' : '') + (c.zu ? ' zu' : '') + (c.aus ? ' ausmarke' : '');
      const titel = c.vergangen ? 'vergangen — antippen entfernt' : (c.zu ? 'laut Rechnung geschlossen' : (c.aus ? 'gibt\'s an diesem Tag nicht — Produzieren für die Folgetage geht' : ''));
      h += '<button type="button" class="' + kl + '" data-aktion="tag" data-tag="' + c.key + '"' + (titel ? ' title="' + titel + '"' : '') + ' aria-pressed="' + c.markiert + '">' + srlEsc(c.text) + (c.zu ? ' zu' : '') + (c.aus ? ' 🚫' : '') + '</button>';
    });
    h += '</span>';
    if (!e.tage.length) h += '<div class="srl-chips-hinweis">antippen zum Markieren — nur Notiz</div>';
    h += '</div>';
  }
  if (e.hinweis) h += '<div class="srl-hinweis">ℹ︎ ' + srlEsc(e.hinweis) + '</div>';
  const bleibt = srlBleibtText(e, Date.now());   // v0.36: nur hier, nie in srlGrundlageText (die speist auch den Druck)
  h += '<div class="srl-z2">' + srlEsc(srlGrundlageText(e)) + '<span class="srl-bleibt' + (bleibt.warn ? ' warn' : '') + '" data-bleibt-id="' + srlEsc(e.id) + '"> · ' + srlEsc(bleibt.text) + '</span></div>';
  const loeschen = srLoeschBereit && srLoeschBereit.id === e.id;
  h += '</div><div class="srl-knoepfe">'
    + '<button type="button" class="sr-liste-btn srl-kn" data-aktion="aendern" title="Ändern" aria-label="Ändern"><span class="srl-kn-zeichen">✏️</span><span class="srl-kn-wort">Ändern</span></button>'
    + '<button type="button" class="sr-liste-btn srl-kn' + (loeschen ? ' sr-liste-btn-rot' : '') + '" data-aktion="loeschen" title="Löschen" aria-label="' + (loeschen ? 'Wirklich löschen? Nochmal tippen' : 'Löschen') + '">' + (loeschen ? 'Löschen?' : '<span class="srl-kn-zeichen">🗑</span><span class="srl-kn-wort">Löschen</span>') + '</button>'
    + '</div></div></div>';
  return h;
}
function srListeRendern() {
  if (srZielFeldAktiv() || srZeigerUnten) { srRenderAusstehend = true; srListeKnopfAktualisieren(); return; }
  srRenderAusstehend = false;
  const karte = document.getElementById('sr-liste-karte');
  const l = srListe;
  const fehlerSichtbar = document.getElementById('sr-liste-fehler').style.display !== 'none';
  srSperreZeigen(document.getElementById('sr-liste-sperre-karte'), srKarteSperre && srSeiteVeraltet());
  srEntferntZeichnen();
  if (!l.eintraege.length) {
    document.getElementById('sr-liste-posten').innerHTML = '';
    karte.style.display = (fehlerSichtbar || srEntferntHinweis) ? 'block' : 'none';   // v0.36: Hinweis „entfernt“ hält die Karte offen
    document.getElementById('sr-liste-kopf').innerHTML = srEntferntHinweis ? '<div class="srl-k-titel">Gesamtmengen</div>' : '';
    karte.querySelector('.sr-liste-fuss').style.display = 'none';   // v0.36: leere Karte (nur Hinweis/Fehler) ohne Drucken/WhatsApp
    document.getElementById('sr-liste-leeren').innerHTML = '';
    srListeKnopfAktualisieren();
    return;
  }
  karte.style.display = 'block';
  karte.querySelector('.sr-liste-fuss').style.display = '';
  const jetzt = Date.now();
  const kopf = srlKopf(l, jetzt);
  const frist = srlFristText(l, jetzt);   // v0.36
  document.getElementById('sr-liste-kopf').innerHTML =
    '<div class="srl-k-titel">Gesamtmengen <span>· ' + srlEsc(kopf.ab) + '</span></div>'
    + '<div class="srl-k-frist' + (frist.warn ? ' warn' : '') + '" id="sr-liste-frist">' + srlEsc(frist.text) + '</div>';
  const heuteKey = srlDatumKey(new Date(jetzt));
  document.getElementById('sr-liste-posten').innerHTML = l.eintraege.map(e => srPostenHTML(e, heuteKey)).join('');
  document.getElementById('sr-liste-leeren').innerHTML = srLeerenBereit
    ? '<span class="srl-frage">Wirklich leeren?</span><button type="button" class="sr-liste-btn sr-liste-btn-rot" onclick="srListeLeerenJa()">Ja</button><button type="button" class="sr-liste-btn" onclick="srListeLeerenNein()">Nein</button>'
    : '<button type="button" class="sr-liste-btn" onclick="srListeLeerenTipp()">Liste leeren</button>';
  srListeKnopfAktualisieren();
}

// Ein Klick-Griff für alle Posten-Knöpfe (keine IDs in onclick-Texten)
document.getElementById('sr-liste-posten').addEventListener('click', function (ev) {
  const knopf = ev.target.closest('[data-aktion]');
  const posten = ev.target.closest('.srl-posten');
  if (!knopf || !posten) return;
  const id = posten.getAttribute('data-id');
  const aktion = knopf.getAttribute('data-aktion');
  if (aktion === 'aendern') srListeAendern(id);
  else if (aktion === 'loeschen') srListeLoeschenTipp(id);
  else if (aktion === 'tag') srListeTag(id, knopf.getAttribute('data-tag'));
});
// Ziel-Feld (N4): übernehmen bei „change“; Enter verlässt das Feld (löst „change“ aus)
document.getElementById('sr-liste-posten').addEventListener('change', function (ev) {
  const f = ev.target;
  if (f && f.classList && f.classList.contains('srl-ziel-feld')) srListeZielGeaendert(f.getAttribute('data-ziel-id'), f.value);
});
document.getElementById('sr-liste-posten').addEventListener('keydown', function (ev) {
  if (ev.key === 'Enter' && ev.target && ev.target.classList && ev.target.classList.contains('srl-ziel-feld')) { ev.preventDefault(); ev.target.blur(); }
});
document.getElementById('sr-liste-posten').addEventListener('focusout', function (ev) {
  if (ev.target && ev.target.classList && ev.target.classList.contains('srl-ziel-feld')) setTimeout(srListeNachholen, 0);
});
document.addEventListener('pointerdown', function () { srZeigerUnten = true; }, true);
function srZeigerHoch() { srZeigerUnten = false; setTimeout(srListeNachholen, 0); }   // erst nach dem Klick
document.addEventListener('pointerup', srZeigerHoch, true);
document.addEventListener('pointercancel', srZeigerHoch, true);
// Posten verfallen, während die Seite im Hintergrund liegt (Zeitgeber werden dort gebremst); Tageswechsel (K3)
function srListeZurueck() {
  srZeigerUnten = false;  // ein Loslassen außerhalb der Seite ginge sonst verloren
  srListeBereinigenJetzt();   // nur Ablauf prüfen — nicht neu aus dem Speicher lesen (sonst ginge eine
  srListeRendern();           // nicht speicherbare Liste verloren); mit Hinweis „entfernt“
  srListeUhrStellen();
}
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') srListeZurueck(); });
window.addEventListener('pageshow', function (ev) { if (ev.persisted) srListeZurueck(); });   // v0.36: aus dem Zwischenspeicher des Browsers

srListeLaden();
/* ═══ ENDE RUMPF ═══ */
window.SR_TEILE = window.SR_TEILE || {};
window.SR_TEILE['sr_liste.js'] = '0.38';   // Anmeldung beim Wächter (Ende schnellrechner.html) — letzte Anweisung, nichts danach
