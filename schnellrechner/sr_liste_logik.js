/* ═══════════════════════════════════════════════════════════════════
   sr_liste_logik.js — BäckereiOS V2 · Schnellrechner
   Zweck: Sammelliste, reine Logik: kein DOM, kein Firestore, keine Uhr (früher <script id="sr-liste-logik">).
   Ausgezogen aus schnellrechner.html v0.32, Zeilen 935–1383 (zeichengleich).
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
// ═══ Sammelliste — reine Logik (kein DOM, kein Firestore, keine Uhr) ═══
// v0.25, 09.12.2026. Anweisung ANWEISUNG_2026-12-09_SCHNELLRECHNER_SAMMELLISTE.md,
// Freigabe Kontroll-Chat 01:58 (K1–K3). Dieser Block wird von
// _PRUEF_sammelliste_werkzeuge/test_sammelliste.js herausgezogen und in Node
// ausgeführt — deshalb hier NIE document/window/localStorage/Date.now() benutzen:
// die Zeit kommt immer als Parameter `jetzt` (ms) bzw. `heuteKey` ('JJJJ-MM-TT').
// GRENZE (Ulf, 09.12.2026): Tage ja (als Notiz), Mengen pro Tag nie. Dafür gibt
// es den Produktionsplaner. Nichts aus diesem Block geht an die Kette.
const SR_LISTE_LS = 'bos_schnellrechner_liste_lokal';
const SR_LISTE_VERSION = 1;
// v0.36 (Ulf, 14.12.2026, 06:52): jeder Posten bleibt 8 Std. ab seiner Berechnung (`verfaelltUm`), dann fällt er
// weg. 📌 Behalten entfällt. `ts`, `behalten`, `behaltenSeit` werden weiter geschrieben — nur damit v0.35 eine
// Liste von v0.36 nach einem Zurückspielen ohne Meldung liest (Bau-Doku §2); sie entscheiden über nichts mehr.
const SR_LISTE_FRIST_MS = 8 * 60 * 60 * 1000;
const SR_LISTE_WA_GRENZE = 3500;                     // Zeichen; darüber sichtbarer Hinweis, trotzdem senden
const SRL_WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

// ── Datum: immer lokal, nie toISOString (UTC-Falle zwischen 0 und 2 Uhr) ──
function srlPad2(n) { return String(n).padStart(2, '0'); }
function srlDatumKey(d) { return d.getFullYear() + '-' + srlPad2(d.getMonth() + 1) + '-' + srlPad2(d.getDate()); }
function srlIstKey(k) {
  if (typeof k !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
  const d = srlDatumAusKey(k);
  return srlDatumKey(d) === k;
}
function srlDatumAusKey(k) { const t = k.split('-').map(Number); return new Date(t[0], t[1] - 1, t[2]); }
// Ganze Tage von a nach b — über Date.UTC, damit Sommer-/Winterzeit nicht stört
function srlTageZwischen(a, b) {
  const x = a.split('-').map(Number), y = b.split('-').map(Number);
  return Math.round((Date.UTC(y[0], y[1] - 1, y[2]) - Date.UTC(x[0], x[1] - 1, x[2])) / 86400000);
}
function srlKeyPlus(k, n) { const d = srlDatumAusKey(k); d.setDate(d.getDate() + n); return srlDatumKey(d); }
function srlTagDatum(k) { const d = srlDatumAusKey(k); return SRL_WT[d.getDay()] + ' ' + srlPad2(d.getDate()) + '.' + srlPad2(d.getMonth() + 1) + '.'; }  // „Fr 11.12.“
function srlChipText(k) { const d = srlDatumAusKey(k); return SRL_WT[d.getDay()] + ' ' + srlPad2(d.getDate()) + '.'; }                                   // „Mo 14.“
function srlZeitpunktLang(ms) { const d = new Date(ms); return SRL_WT[d.getDay()] + ' ' + srlPad2(d.getDate()) + '.' + srlPad2(d.getMonth() + 1) + '., ' + srlPad2(d.getHours()) + ':' + srlPad2(d.getMinutes()); } // „Mi 09.12., 01:39“
function srlZeitpunktKurz(ms) { const d = new Date(ms); return srlPad2(d.getDate()) + '.' + srlPad2(d.getMonth() + 1) + '. ' + srlPad2(d.getHours()) + ':' + srlPad2(d.getMinutes()); }  // „09.12. 01:39“
function srlZeitpunktVoll(ms) { const d = new Date(ms); return srlPad2(d.getDate()) + '.' + srlPad2(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + srlPad2(d.getHours()) + ':' + srlPad2(d.getMinutes()); } // „09.12.2026, 01:50“

// Zahl deutsch: ganze Zahl ohne Komma, sonst eine Nachkommastelle mit Komma
function srlZahl(n) { const r = Math.round(n * 10) / 10; return Number.isInteger(r) ? String(r) : String(r).replace('.', ','); }
function srlDiff(n) { return n > 0 ? '+' + srlZahl(n) : (n < 0 ? '−' + srlZahl(-n) : '±0'); }
function srlEsc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// ── Form ────────────────────────────────────────────────────────────────
function srlLeereListe(jetzt) { return { version: SR_LISTE_VERSION, ts: jetzt, behalten: false, behaltenSeit: null, eintraege: [] }; }

function srlPruefeForm(o) {
  const istZahl = x => typeof x === 'number' && isFinite(x);
  if (!o || typeof o !== 'object') throw new Error('kein Listen-Objekt');
  if (o.version !== SR_LISTE_VERSION) throw new Error('unbekannte Fassung ' + JSON.stringify(o.version) + ' (erwartet ' + SR_LISTE_VERSION + ')');
  if (!istZahl(o.ts)) throw new Error('Zeitstempel fehlt');
  if (!Array.isArray(o.eintraege)) throw new Error('Einträge sind keine Liste');
  o.eintraege.forEach((e, i) => {
    const wo = 'Eintrag ' + (i + 1) + ': ';
    if (!e || typeof e !== 'object') throw new Error(wo + 'kein Objekt');
    if (typeof e.id !== 'string' || !e.id) throw new Error(wo + 'ID fehlt');
    if (typeof e.legacyKey !== 'string' || !e.legacyKey) throw new Error(wo + 'Produkt-Schlüssel fehlt');
    if (typeof e.produktName !== 'string') throw new Error(wo + 'Produktname fehlt');
    if (!istZahl(e.hauptwert)) throw new Error(wo + 'Menge fehlt');
    if (typeof e.einheit !== 'string') throw new Error(wo + 'Einheit fehlt');
    if (!srlIstKey(e.zieltag)) throw new Error(wo + 'Zieltag ungültig (' + JSON.stringify(e.zieltag) + ')');
    if (['ok', 'teilweise', 'nicht'].indexOf(e.verlaesslichkeit) < 0) throw new Error(wo + 'Verlässlichkeit ungültig');
    const g = e.grundlage;
    if (!g || typeof g !== 'object') throw new Error(wo + 'Rechengrundlage fehlt');
    if (!istZahl(g.bestand) || !istZahl(g.fehlmenge) || !istZahl(g.berechnetUm)) throw new Error(wo + 'Rechengrundlage unvollständig');
    if (e.verfaelltUm !== undefined && !istZahl(e.verfaelltUm)) throw new Error(wo + 'Verfallszeit ungültig');   // v0.36, optional
    if (typeof g.fehlmengeHaken !== 'boolean' || typeof g.frosterFertig !== 'boolean') throw new Error(wo + 'Rechengrundlage unvollständig');
    if (!Array.isArray(g.zuTage) || !g.zuTage.every(srlIstKey)) throw new Error(wo + '„zu“-Tage ungültig');
    if (g.ausTage !== undefined && !(Array.isArray(g.ausTage) && g.ausTage.every(srlIstKey))) throw new Error(wo + '„gibt\'s nicht“-Tage ungültig');   // v0.31, optional
    if (e.eigenesZiel !== null && !(Number.isInteger(e.eigenesZiel) && e.eigenesZiel >= 0)) throw new Error(wo + 'eigenes Ziel ungültig');
    if (!Array.isArray(e.tage) || !e.tage.every(srlIstKey)) throw new Error(wo + 'Produktionstage ungültig');
    if (e.hinweis !== null && typeof e.hinweis !== 'string') throw new Error(wo + 'Hinweis ungültig');
  });
  return o;
}

// Liest den rohen localStorage-Text. → { liste, meldung, entfernt, geaendert }
// meldung = Klartext für den roten Kasten (nur bei kaputter Liste). entfernt/geaendert wie srlBereinigen.
function srlLeseListe(roh, jetzt) {
  if (roh === null || roh === undefined || roh === '') return { liste: srlLeereListe(jetzt), meldung: null, entfernt: [], geaendert: false };
  let o;
  try {
    o = JSON.parse(roh);
    srlPruefeForm(o);
  } catch (fehler) {
    return { liste: srlLeereListe(jetzt), meldung: 'Gespeicherte Liste nicht lesbar (' + (fehler && fehler.message ? fehler.message : String(fehler)) + ') — neu angefangen.', entfernt: [], geaendert: false };
  }
  const b = srlBereinigen(o, jetzt);
  return { liste: b.liste, meldung: null, entfernt: b.entfernt, geaendert: b.geaendert };
}

// ── v0.36: Verfall je Posten ────────────────────────────────────────────
// Ende der 8 Stunden. Fehlt `verfaelltUm` (Liste von v0.35), gilt berechnetUm + 8 Std. Gekappt auf jetzt + 8 Std.:
// Wurde die Geräteuhr zurückgestellt, lebt kein Posten länger als 8 Std. ab dem Moment, in dem das bemerkt wird.
function srlVerfallUm(e, jetzt) {
  const basis = (typeof e.verfaelltUm === 'number' && isFinite(e.verfaelltUm)) ? e.verfaelltUm : e.grundlage.berechnetUm + SR_LISTE_FRIST_MS;
  return Math.min(basis, jetzt + SR_LISTE_FRIST_MS);
}
// → { liste, entfernt: [{ id, produktName, berechnetUm }], geaendert }. Fällt, wer jetzt ≥ Verfallszeit
// (7:59 bleibt, 8:00 fällt). Schreibt Verfallszeit (ergänzt/gekappt) und Behalten = aus in die Kopie.
function srlBereinigen(liste, jetzt) {
  const l = srlKopie(liste), entfernt = [];
  let geaendert = false;
  if (l.behalten !== false || l.behaltenSeit !== null) { l.behalten = false; l.behaltenSeit = null; geaendert = true; }
  l.eintraege = l.eintraege.filter(e => {
    const v = srlVerfallUm(e, jetzt);
    if (jetzt >= v) { entfernt.push({ id: e.id, produktName: e.produktName, berechnetUm: e.grundlage.berechnetUm }); geaendert = true; return false; }
    if (e.verfaelltUm !== v) { e.verfaelltUm = v; geaendert = true; }
    return true;
  });
  return { liste: l, entfernt: entfernt, geaendert: geaendert };
}
// Uhrzeit, Wochentag nur wenn nicht heute: „12:05“ bzw. „Di 06:05“
function srlUhrMitTag(ms, jetzt) {
  const d = new Date(ms), hm = srlPad2(d.getHours()) + ':' + srlPad2(d.getMinutes());
  return srlDatumKey(d) === srlDatumKey(new Date(jetzt)) ? hm : SRL_WT[d.getDay()] + ' ' + hm;
}
// Restzeit als Differenz der Uhrminuten — so passen „bis 12:05“ und „noch 3 Std 20 Min“ immer zusammen
function srlRestMinuten(ms, jetzt) { return Math.floor(ms / 60000) - Math.floor(jetzt / 60000); }
function srlRestText(min) {
  if (min < 1) return 'unter 1 Min';
  const h = Math.floor(min / 60), m = min % 60;
  return h ? (m ? h + ' Std ' + m + ' Min' : h + ' Std') : m + ' Min';
}
// Zu alte Rechnung (≥ 8 Std.) darf nicht auf die Liste. → null oder Klartext
function srlZuAltText(stand, jetzt) {
  const b = stand && stand.grundlage ? stand.grundlage.berechnetUm : null;
  if (typeof b !== 'number' || jetzt - b < SR_LISTE_FRIST_MS) return null;
  return 'Diese Rechnung ist von ' + srlUhrMitTag(b, jetzt) + ' und älter als 8 Stunden. Bitte neu rechnen.';
}
// Kopfzeile der Liste. → null (leer) oder { text, warn, naechsterUm }
function srlFristText(liste, jetzt) {
  if (!liste.eintraege.length) return null;
  const naechster = Math.min.apply(null, liste.eintraege.map(e => srlVerfallUm(e, jetzt)));
  const min = srlRestMinuten(naechster, jetzt), warn = min < 60;
  const d = new Date(naechster), hm = srlPad2(d.getHours()) + ':' + srlPad2(d.getMinutes());
  const heute = srlDatumKey(d) === srlDatumKey(new Date(jetzt));
  const rest = ' (noch ' + srlRestText(min) + ').';
  const text = (warn ? '⚠︎ ' : '🕒 ') + (liste.eintraege.length === 1
    ? 'Bleibt bis ' + (heute ? hm : SRL_WT[d.getDay()] + ' ' + hm) + rest
    : 'Posten bleiben 8 Stunden. Der nächste verfällt ' + (heute ? 'um ' + hm : SRL_WT[d.getDay()] + ' um ' + hm) + rest)
    + (warn ? ' Aufheben: WhatsApp oder Drucken.' : '');
  return { text: text, warn: warn, naechsterUm: naechster };
}
// Je Posten, am Ende der Grundlage-Zeile (nur Bildschirm, nie Druck/WhatsApp)
function srlBleibtText(e, jetzt) {
  const v = srlVerfallUm(e, jetzt), warn = srlRestMinuten(v, jetzt) < 60;
  return { text: (warn ? '⚠︎ ' : '') + 'bleibt bis ' + srlUhrMitTag(v, jetzt), warn: warn };
}
function srlEntferntText(entfernt, jetzt) {
  // Tag bezogen auf den Moment des Entfernens (gemeldetUm), damit sich der Text um Mitternacht nicht ändert
  return '🧹 Nach 8 Stunden entfernt: ' + entfernt.map(x => x.produktName + ' (gerechnet ' + srlUhrMitTag(x.berechnetUm, x.gemeldetUm || jetzt) + ')').join(', ') + '.';
}

// ── Einträge ────────────────────────────────────────────────────────────
function srlKopie(o) { return JSON.parse(JSON.stringify(o)); }

// Tage nach dem (neuen) Zieltag fallen weg; Vergangenes bleibt stehen (Notiz).
function srlTageKuerzen(tage, zieltag) {
  const bleiben = [], entfernt = [];
  (tage || []).forEach(k => (k > zieltag ? entfernt : bleiben).push(k));
  bleiben.sort(); entfernt.sort();
  return { tage: bleiben, entfernt: entfernt };
}
function srlHinweisEntfernt(entfernt) {
  if (!entfernt.length) return null;
  return entfernt.map(srlTagDatum).join(', ') + ' entfernt — ' + (entfernt.length === 1 ? 'liegt' : 'liegen') + ' nach dem neuen Zieltag';
}

function srlEintragAusStand(stand, id) {
  const e = srlEintragAusStandOhneAus(stand, id);
  // v0.31: nur wenn es gesperrte Tage gibt (sonst Eintrag wie bis v0.30)
  if (stand.grundlage.ausTage && stand.grundlage.ausTage.length) e.grundlage.ausTage = stand.grundlage.ausTage.slice().sort();
  return e;
}
function srlEintragAusStandOhneAus(stand, id) {
  return {
    id: id,
    legacyKey: stand.legacyKey,
    produktName: stand.produktName,
    hauptwert: stand.hauptwert,
    einheit: stand.einheit,
    zieltag: stand.zieltag,
    verlaesslichkeit: stand.verlaesslichkeit,
    grundlage: {
      bestand: stand.grundlage.bestand,
      fehlmengeHaken: stand.grundlage.fehlmengeHaken,
      fehlmenge: stand.grundlage.fehlmenge,
      frosterFertig: stand.grundlage.frosterFertig,
      berechnetUm: stand.grundlage.berechnetUm,
      zuTage: (stand.grundlage.zuTage || []).slice().sort()
    },
    eigenesZiel: null,
    tage: [],
    hinweis: null
  };
}

// Neues Ergebnis auf ein bestehendes Posten-Objekt legen: ID, Platz, eigenes Ziel
// und Tage bleiben (Tage gekürzt), alles Gerechnete kommt neu.
function srlUeberschreiben(alt, stand) {
  const neu = srlEintragAusStand(stand, alt.id);
  neu.eigenesZiel = alt.eigenesZiel;
  const k = srlTageKuerzen(alt.tage, neu.zieltag);
  neu.tage = k.tage;
  neu.hinweis = srlHinweisEntfernt(k.entfernt);
  return neu;
}

// ➕ Auf die Liste: gleiches Produkt → ersetzen (Platz bleibt), sonst anhängen.
function srlEinfuegen(liste, stand, jetzt, neueId) {
  const l = srlKopie(liste);
  const i = l.eintraege.findIndex(e => e.legacyKey === stand.legacyKey);
  let art, id;
  const zuAlt = srlZuAltText(stand, jetzt);
  if (zuAlt) throw new Error(zuAlt);
  if (i >= 0) { l.eintraege[i] = srlUeberschreiben(l.eintraege[i], stand); art = 'ersetzt'; id = l.eintraege[i].id; }
  else { id = neueId; l.eintraege.push(srlEintragAusStand(stand, id)); art = 'hinzugefuegt'; }
  srlVerfallSetzen(l, id, stand, jetzt);   // v0.36: neu gerechnet = neue 8 Std.
  l.ts = jetzt;
  return { liste: l, art: art, id: id };
}

// ✓ Eintrag aktualisieren: genau diesen Posten ersetzen.
function srlAktualisieren(liste, id, stand, jetzt) {
  const l = srlKopie(liste);
  const i = l.eintraege.findIndex(e => e.id === id);
  if (i < 0) throw new Error('Der Posten, der bearbeitet wurde, steht nicht mehr auf der Liste (gelöscht oder nach 8 Stunden entfernt).');
  if (l.eintraege[i].legacyKey !== stand.legacyKey) throw new Error('Produkt passt nicht zum bearbeiteten Posten (' + l.eintraege[i].produktName + ').');
  const zuAlt = srlZuAltText(stand, jetzt);
  if (zuAlt) throw new Error(zuAlt);
  l.eintraege[i] = srlUeberschreiben(l.eintraege[i], stand);
  srlVerfallSetzen(l, id, stand, jetzt);   // v0.36: neu gerechnet = neue 8 Std.
  l.ts = jetzt;
  return { liste: l, art: 'aktualisiert', id: id };
}

// v0.36: Verfallszeit eines (neu) gerechneten Postens — min(berechnetUm, jetzt) + 8 Std. (Uhr zurückgestellt)
function srlVerfallSetzen(l, id, stand, jetzt) {
  const e = l.eintraege.find(x => x.id === id);
  e.verfaelltUm = Math.min(stand.grundlage.berechnetUm, jetzt) + SR_LISTE_FRIST_MS;
}
function srlFinde(liste, id) {
  const e = liste.eintraege.find(x => x.id === id);
  if (!e) throw new Error('Posten nicht gefunden (Liste inzwischen geändert?)');
  return e;
}
function srlLoeschen(liste, id, jetzt) {
  const l = srlKopie(liste);
  srlFinde(l, id);
  l.eintraege = l.eintraege.filter(e => e.id !== id);
  l.ts = jetzt;
  return l;
}
function srlLeeren(liste, jetzt) { return srlLeereListe(jetzt); }

// ── Eigenes Ziel ────────────────────────────────────────────────────────
// → { ok:true, wert:Zahl|null } oder { ok:false, fehler:'…' }. null = kein eigenes Ziel.
// v0.27 (KC N4): leeres Feld = Ziel entfernen; ein Ziel GLEICH der Rechnung wird
// gespeichert (Differenz ±0) — bei einem immer sichtbaren Feld würde die getippte
// Zahl sonst einfach verschwinden. hauptwert wird nicht mehr gebraucht, bleibt als
// Parameter für die Aufrufer gleich.
function srlZielPruefen(text, hauptwert) {
  const t = String(text == null ? '' : text).trim();
  if (t === '') return { ok: true, wert: null };
  if (!/^\d+$/.test(t)) return { ok: false, fehler: 'Bitte eine ganze Zahl ab 0 eingeben (bekommen: „' + t + '“).' };
  const n = parseInt(t, 10);
  if (!Number.isSafeInteger(n)) return { ok: false, fehler: 'Zahl zu groß.' };
  return { ok: true, wert: n };
}
function srlZielSetzen(liste, id, wert, jetzt) {
  if (wert !== null && !(Number.isInteger(wert) && wert >= 0)) throw new Error('Eigenes Ziel muss eine ganze Zahl ab 0 sein.');
  const l = srlKopie(liste);
  const e = srlFinde(l, id);
  e.eigenesZiel = wert;
  e.hinweis = null;
  l.ts = jetzt;
  return l;
}
function srlZielInfo(e) {
  if (e.eigenesZiel === null || e.eigenesZiel === undefined) return { hatZiel: false, menge: e.hauptwert };
  const d = e.eigenesZiel - e.hauptwert;
  return { hatZiel: true, menge: e.eigenesZiel, gerechnet: e.hauptwert, differenz: d, unterBedarf: d < 0 };
}

// ── Produktionstage (Notiz) ─────────────────────────────────────────────
// Wählbar: heute bis einschließlich Zieltag. Vergangene markierte Tage bleiben
// sichtbar (grau) und lassen sich nur noch entfernen.
function srlTagUmschalten(liste, id, key, heuteKey, jetzt) {
  if (!srlIstKey(key)) throw new Error('Ungültiger Tag ' + JSON.stringify(key));
  const l = srlKopie(liste);
  const e = srlFinde(l, id);
  const drin = e.tage.indexOf(key) >= 0;
  if (drin) e.tage = e.tage.filter(k => k !== key);
  else {
    if (key < heuteKey) throw new Error(srlTagDatum(key) + ' liegt in der Vergangenheit — nur noch entfernen möglich.');
    if (key > e.zieltag) throw new Error(srlTagDatum(key) + ' liegt nach dem Zieltag ' + srlTagDatum(e.zieltag) + '.');
    e.tage.push(key); e.tage.sort();
  }
  e.hinweis = null;
  l.ts = jetzt;
  return l;
}
function srlChips(e, heuteKey) {
  const keys = {};
  for (let k = heuteKey; k <= e.zieltag; k = srlKeyPlus(k, 1)) keys[k] = true;
  e.tage.forEach(k => { keys[k] = true; });
  const zu = e.grundlage.zuTage || [];
  const aus = e.grundlage.ausTage || [];   // v0.31
  return Object.keys(keys).sort().map(k => {
    const c = {
      key: k, text: srlChipText(k),
      markiert: e.tage.indexOf(k) >= 0,
      vergangen: k < heuteKey,
      zu: zu.indexOf(k) >= 0
    };
    if (aus.indexOf(k) >= 0 && !c.zu) c.aus = true;   // nur wenn gesperrt (Form sonst wie bis v0.30)
    return c;
  });
}

// ── Kopf (v0.36: nur noch „ab …“; 📌 Behalten und „⚠︎ Zahlen von …“ sind entfallen) ──
function srlKopf(liste, jetzt) {
  const heute = srlDatumKey(new Date(jetzt));
  return { ab: 'ab ' + srlTagDatum(heute) };
}

// ── Texte je Posten ─────────────────────────────────────────────────────
function srlVerlText(v) { return v === 'teilweise' ? '⚠︎ Schätzung' : (v === 'nicht' ? '✕ nicht verlässlich' : ''); }
function srlFrosterText(f) { return f ? 'Froster: fertig' : 'Froster: noch nicht'; }

// Froster-Angabe nur bei gemischter Liste, beim selteneren Status (Gleichstand: bei allen). [KC 01:58]
function srlFrosterAuffaellig(liste) {
  const ja = liste.eintraege.filter(e => e.grundlage.frosterFertig).length;
  const nein = liste.eintraege.length - ja;
  const r = {};
  if (!ja || !nein) return r;
  liste.eintraege.forEach(e => {
    const f = e.grundlage.frosterFertig;
    if (ja === nein || (f && ja < nein) || (!f && nein < ja)) r[e.id] = true;
  });
  return r;
}

// Liste/Druck: „gerechnet Mi 09.12., 01:39 · Bestand 20 · Fehlmenge 3 · Froster: fertig“
function srlGrundlageText(e) {
  const g = e.grundlage;
  const teile = ['gerechnet ' + srlZeitpunktLang(g.berechnetUm), 'Bestand ' + srlZahl(g.bestand)];
  if (g.fehlmengeHaken && g.fehlmenge > 0) teile.push('Fehlmenge ' + srlZahl(g.fehlmenge));
  teile.push(srlFrosterText(g.frosterFertig));
  return teile.join(' · ');
}

// v0.27 (KC N4/N6/N7): Gegenüberstellung „Rechnerisch benötigt“ / „Eigenes
// Produktionsziel“ in Worten, überall gleich. Das 👤-Zeichen fällt weg.
function srlZielZusatz(z) {      // „(+6)“, „(±0)“ oder „✕ unter Bedarf (−3)“
  if (!z.hatZiel) return '';
  return z.unterBedarf ? '✕ unter Bedarf (' + srlDiff(z.differenz) + ')' : '(' + srlDiff(z.differenz) + ')';
}

// ── „Nach Tagen“ (v0.29, KC N9/N10, Ulf 21:18) ──────────────────────────
// NUR eine andere Sortierung derselben Daten: keine Zahl pro Tag, keine Aufteilung,
// keine Rechnung (Grenze §2a: „Tage ja (als Notiz), Mengen pro Tag nie.“).
// „Tag x von n“: n = markierte Tage des Produkts, x = Platz dieses Tages darunter,
// chronologisch. „gesamt …“ ist IMMER die Gesamtmenge des Postens.
// Druck und WhatsApp bauen beide hieraus (gleiche Gruppierung, gleiche Texte).
// v0.30 (KC N11/N12, Ulf 22:08): In Teil 2 steht KEINE Menge mehr — „gesamt …“ in jeder
// Tageszeile las sich wie „so viel an jedem Tag“. Die Menge steht nur in Teil 1; deshalb
// liefert die Funktion sie gar nicht erst.
// → { tage: [{ key, titel, vorbei, zu, posten: [P] }], ohneTag: [P], hatTage }
//   P = { id, produktName, x, n }   (x/n = null im Abschnitt „Ohne Tag“)
function srlNachTagen(liste, jetzt) {
  const heute = srlDatumKey(new Date(jetzt));
  const tage = {}, ohneTag = [];
  liste.eintraege.forEach(e => {
    const basis = { id: e.id, produktName: e.produktName };
    const markiert = e.tage.slice().sort();
    if (!markiert.length) { ohneTag.push(Object.assign({ x: null, n: null }, basis)); return; }
    const zu = e.grundlage.zuTage || [];
    const aus = e.grundlage.ausTage || [];   // v0.31
    markiert.forEach((k, i) => {
      if (!tage[k]) tage[k] = { key: k, titel: srlTagDatum(k), vorbei: k < heute, zu: false, posten: [] };
      if (zu.indexOf(k) >= 0) tage[k].zu = true;
      const posten = Object.assign({ x: i + 1, n: markiert.length }, basis);   // Reihenfolge der Liste
      if (aus.indexOf(k) >= 0) posten.aus = true;   // v0.31: nur gesetzt, wenn gesperrt
      tage[k].posten.push(posten);
    });
  });
  const sortiert = Object.keys(tage).sort().map(k => tage[k]);
  return { tage: sortiert, ohneTag: ohneTag, hatTage: sortiert.length > 0 };
}
function srlNachTagenTitel(t) {   // „Do 10.12.“ (+ „(vorbei)“, „(laut Rechnung zu)“)
  return t.titel + (t.vorbei ? ' (vorbei)' : '') + (t.zu ? ' (laut Rechnung zu)' : '');
}
function srlNachTagenTag(p) {     // „Tag 1 von 2“ oder '' (Ohne Tag)
  return p.n ? 'Tag ' + p.x + ' von ' + p.n : '';
}
function srlNachTagenText(p) {    // „Hasenberger — Tag 1 von 2“ bzw. „Kornknacker“ — sonst nichts
  const t = srlNachTagenTag(p);
  return p.produktName + (t ? ' — ' + t : '') + srlNachTagenAus(p);
}
function srlNachTagenAus(p) {     // v0.31: „ (gibt's an dem Tag nicht)“ oder ''
  return p.aus ? ' (gibt\'s an dem Tag nicht)' : '';
}

// ── WhatsApp (N7) ───────────────────────────────────────────────────────
function srlWhatsappText(liste, jetzt) {
  const heute = srlDatumKey(new Date(jetzt));
  const froster = srlFrosterAuffaellig(liste);
  const z = ['🔢 *SCHNELLRECHNER · GESAMTMENGEN*', 'ab ' + srlTagDatum(heute)];
  liste.eintraege.forEach(e => {
    const zi = srlZielInfo(e);
    const v = srlVerlText(e.verlaesslichkeit);
    z.push('');
    z.push('*' + e.produktName + '* · bis ' + srlTagDatum(e.zieltag));
    z.push('   Rechnerisch benötigt: *' + srlZahl(e.hauptwert) + '* ' + e.einheit + (v ? ' ' + v : ''));
    if (zi.hatZiel) z.push('   Eigenes Produktionsziel: *' + srlZahl(zi.menge) + '* ' + srlZielZusatz(zi));
    if (e.tage.length) z.push('   Produktionstage: ' + e.tage.map(srlChipText).join(', '));
    const g = e.grundlage, teile = ['Bestand ' + srlZahl(g.bestand)];
    if (g.fehlmengeHaken && g.fehlmenge > 0) teile.push('Fehlmenge ' + srlZahl(g.fehlmenge));
    if (froster[e.id]) teile.push(srlFrosterText(g.frosterFertig));
    teile.push('gerechnet ' + srlZeitpunktKurz(g.berechnetUm));
    z.push('   ' + teile.join(' · '));
  });
  // v0.29 (N10): zweiter Teil „Nach Tagen“, nur wenn mindestens ein Tag markiert ist
  const nt = srlNachTagen(liste, jetzt);
  if (nt.hatTage) {
    z.push('', '📅 *NACH TAGEN*');
    nt.tage.forEach(t => {
      z.push('', '*' + t.titel + '*' + (t.vorbei ? ' (vorbei)' : '') + (t.zu ? ' (laut Rechnung zu)' : ''));
      t.posten.forEach(p => z.push('• ' + srlNachTagenText(p)));
    });
    if (nt.ohneTag.length) {
      z.push('', '*Ohne Tag*');
      nt.ohneTag.forEach(p => z.push('• ' + srlNachTagenText(p)));
    }
  }
  z.push('', 'BäckereiOS · ' + srlZeitpunktVoll(jetzt));
  const text = z.join('\n');
  return { text: text, zuLang: text.length > SR_LISTE_WA_GRENZE, laenge: text.length };
}

// ── Druck (N6) ──────────────────────────────────────────────────────────
// Feste Druck-Neutrale wie in bos_druck.js (Papier ist immer weiß). Fünf Spalten,
// leerer Kasten zum Reinschreiben, Tage in eigener Spalte, Kopf auf jeder Seite,
// Produkt- und Unterzeile nie getrennt (ein <tbody> je Produkt).
const SRL_DRUCK_CSS = [
  '.srl-d-tab { width: 100%; border-collapse: collapse; font-size: 10.5pt; table-layout: fixed; }',
  '.srl-d-tab thead { display: table-header-group; }',
  '.srl-d-tab tbody { break-inside: avoid; page-break-inside: avoid; }',
  '.srl-d-tab th { text-align: left; vertical-align: bottom; font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.3px; border-bottom: 1.5px solid #000; padding: 1.5mm 2mm; }',
  '.srl-d-tab td { padding: 2.5mm 2mm 1mm; vertical-align: top; }',
  '.srl-d-z1 td { border-top: 1px solid #000; font-weight: 700; }',
  '.srl-d-tab tbody:first-of-type .srl-d-z1 td { border-top: none; }',
  '.srl-d-z2 td { font-size: 8.5pt; font-weight: 400; color: #333; padding-top: 0; padding-bottom: 2.5mm; }',
  '.srl-d-ziel { display: inline-block; border: 1.5px dashed #000; border-radius: 3px; padding: 0.5mm 1.5mm; }',
  '.srl-d-kasten { display: inline-block; width: 20mm; height: 7mm; border: 1.2px solid #000; border-radius: 1mm; }',
  '.srl-d-klein { display: block; margin-top: 1mm; font-size: 8.5pt; font-weight: 700; }',
  '.srl-d-kopf { margin-bottom: 4mm; font-size: 10pt; }',
  '.srl-d-fuss { margin-top: 5mm; font-size: 8.5pt; color: #333; border-top: 1px solid #888; padding-top: 2mm; }',
  // v0.37 (#271): eigene Kopfzeile oben auf Seite 2 („Nach Tagen“ beginnt immer auf neuer Seite)
  '.srl-d-s2kopf { margin-bottom: 4mm; font-size: 10pt; border-bottom: 1px solid #888; padding-bottom: 1.5mm; }',
  '.srl-d-zahl { white-space: nowrap; }',
  // v0.29 (N9) / v0.30 (N11): Teil 2 „Nach Tagen“ — je Zeile Name — Tag x von n, rechts ein
  // Schreibfeld „produziert:“ (48 × 9 mm, alle Felder bündig untereinander). Tagesblock nicht zerreißen.
  '.srl-d-h2 { margin: 5mm 0 0; font-size: 13pt; font-weight: 800; border-bottom: 1.5px solid #000; padding-bottom: 1mm; break-after: avoid; page-break-after: avoid; }',
  '.srl-d-tag { break-inside: avoid; page-break-inside: avoid; margin-top: 3mm; }',
  '.srl-d-tagkopf { font-size: 11pt; font-weight: 800; margin-bottom: 0.5mm; }',
  '.srl-d-tagzusatz { font-size: 9pt; font-weight: 700; }',
  '.srl-d-zeile { display: flex; align-items: center; gap: 3mm; padding: 1.5mm 0; font-size: 10.5pt; line-height: 1.35; }',
  '.srl-d-name { flex: 1 1 auto; min-width: 0; }',
  '.srl-d-prod { flex: 0 0 auto; font-size: 9.5pt; font-weight: 700; }',
  '.srl-d-feld { flex: 0 0 48mm; width: 48mm; height: 9mm; border: 1.2px solid #000; border-radius: 1mm; box-sizing: border-box; }'
].join('\n');

function srlDruckHTML(liste, jetzt) {
  const kopf = srlKopf(liste, jetzt);
  let h = '<div class="srl-d-kopf">' + srlEsc(kopf.ab) + '</div>';
  h += '<table class="srl-d-tab"><colgroup><col style="width:25%"><col style="width:19%"><col style="width:20%"><col style="width:23%"><col style="width:13%"></colgroup>'
    + '<thead><tr><th>Produkt</th><th>Rechnerisch benötigt</th><th>Eigenes Produktionsziel</th><th>Produktionstage</th><th>bis</th></tr></thead>';
  liste.eintraege.forEach(e => {
    const z = srlZielInfo(e);
    const v = srlVerlText(e.verlaesslichkeit);
    let rech = '<span class="srl-d-zahl">' + srlEsc(srlZahl(e.hauptwert) + ' ' + e.einheit) + '</span>';
    if (v) rech += '<span class="srl-d-klein">' + srlEsc(v) + '</span>';
    let ziel = '<span class="srl-d-kasten"></span>';
    if (z.hatZiel) ziel = '<span class="srl-d-ziel srl-d-zahl">' + srlEsc(srlZahl(z.menge) + ' ' + e.einheit) + '</span><span class="srl-d-klein">' + srlEsc(srlZielZusatz(z)) + '</span>';
    const tage = e.tage.length ? srlEsc(e.tage.map(srlChipText).join(', ')) : '';
    h += '<tbody><tr class="srl-d-z1"><td>' + srlEsc(e.produktName) + '</td><td>' + rech + '</td><td>' + ziel + '</td><td style="font-weight:400;">' + tage + '</td><td class="srl-d-zahl">' + srlEsc(srlTagDatum(e.zieltag)) + '</td></tr>';
    h += '<tr class="srl-d-z2"><td colspan="5">' + srlEsc(srlGrundlageText(e)) + '</td></tr></tbody>';
  });
  h += '</table>';
  // v0.37 (#271): Satz 1 erklärt die Tabelle und bleibt auf Seite 1 (Fassung Bau-Chat, KC Nr. 23 §3)
  h += '<div class="srl-d-fuss">Eigenes Produktionsziel und Produktionstage sind von Hand festgelegt und werden nicht gerechnet.</div>';
  const bloecke = [h];
  // v0.29 (N9) / v0.30 (N11): Teil 2 „Nach Tagen“ — nur wenn mindestens ein Tag markiert ist.
  // v0.37 (#271): eigener Block = immer neue Seite (bos_druck.js v0.5 bloecke), mit eigener Kopfzeile
  const nt = srlNachTagen(liste, jetzt);
  const zeile = p => { const t = srlNachTagenTag(p);
    return '<div class="srl-d-zeile"><span class="srl-d-name"><b>' + srlEsc(p.produktName) + '</b>' + (t ? ' — ' + srlEsc(t) : '') + srlEsc(srlNachTagenAus(p)) + '</span>'
      + '<span class="srl-d-prod">produziert:</span><span class="srl-d-feld"></span></div>'; };
  if (nt.hatTage) {
    h = '<div class="srl-d-s2kopf">' + srlEsc('Gesamtmengen · ' + kopf.ab + ' · gedruckt ' + srlZeitpunktLang(jetzt)) + '</div>';
    h += '<div class="srl-d-h2">Nach Tagen</div>';
    nt.tage.forEach(t => {
      h += '<div class="srl-d-tag"><div class="srl-d-tagkopf">' + srlEsc(t.titel)
        + (t.vorbei ? ' <span class="srl-d-tagzusatz">(vorbei)</span>' : '')
        + (t.zu ? ' <span class="srl-d-tagzusatz">(laut Rechnung zu)</span>' : '') + '</div>'
        + t.posten.map(zeile).join('') + '</div>';
    });
    if (nt.ohneTag.length) h += '<div class="srl-d-tag"><div class="srl-d-tagkopf">Ohne Tag</div>' + nt.ohneTag.map(zeile).join('') + '</div>';
    h += '<div class="srl-d-fuss">Nach Tagen: „Tag x von n“ heißt, das Produkt ist an n Tagen geplant. Die Gesamtmenge steht auf Seite 1. Ins Feld schreibst du, wie viel du an dem Tag produziert hast.</div>';
    bloecke.push(h);
  }
  // v0.37: bloecke für BOS_DRUCK.drucken; html = alles hintereinander (nur für Prüfungen/Text)
  return { bloecke: bloecke, html: bloecke.join(''), css: SRL_DRUCK_CSS };
}
/* ═══ ENDE RUMPF ═══ */
window.SR_TEILE = window.SR_TEILE || {};
window.SR_TEILE['sr_liste_logik.js'] = '0.38';   // Anmeldung beim Wächter (Ende schnellrechner.html) — letzte Anweisung, nichts danach
