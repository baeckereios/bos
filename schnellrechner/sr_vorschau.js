/* ═══════════════════════════════════════════════════════════════════
   sr_vorschau.js — BäckereiOS V2 · Schnellrechner
   Zweck: Bedarfsvorschau (Tab „🔮 Vorschau“): Verbrauch je Tag und Summe für ein
   Produkt und einen frei gewählten Zeitraum (heute bis heute + 41 Tage), mit
   Feiertagen, Hamster-Tagen und „gibt's nicht“. Kennt keinen Bestand, nennt keine
   Produktionszahl (SCHNELLRECHNER_DOKU.md §2a). Neu in v0.34 (#237).
   Version: 0.38 — alle sechs Dateien des Schnellrechners tragen immer dieselbe
   Version wie die Seite; der Wächter am Ende von schnellrechner.html prüft das.
   Änderungen (Kurzzeile; ausführlich in SCHNELLRECHNER_VERSIONEN.md):
     2026-12-15 · 05:44 · v0.38 · Teile melden sich am Dateiende an, Ladefehler und Seitenschnitt sichtbar (#256)
     2026-12-14 · 16:41 · v0.37 · Gesamtmengen auf zwei feste Seiten, Rand, Hamster-Datei (#271/#239/#265)
     2026-12-14 · 08:02 · v0.36 · Sammelliste: Posten verfallen nach 8 Std., Behalten entfällt
     2026-12-14 · 01:31 · v0.35 · Vorschau: Reiter mittig, Spalten, mehr Türkis (_F2)
     2026-12-13 · 22:20 · v0.34 · Bedarfsvorschau als zweiter Tab, Labor-Farbe (#237)
   ═══════════════════════════════════════════════════════════════════ */
// Anmeldung beim Wächter: seit v0.38 die LETZTE Anweisung dieser Datei (nach „ENDE RUMPF“). Sie läuft nur,
// wenn die ganze Datei geladen und ohne Fehler durchgelaufen ist — sonst meldet der Wächter die Datei.
/* ═══ ENDE KOPF ═══ */

// Rechenweg (SCHNELLRECHNER_DOKU.md „Vorschau“): dieselbe Kette wie der Rechner, aber mit
// Anker „Von minus 1 Tag“. Die Kette gibt dem Anker (Abstand 0) nie Verbrauch, „Von“ ist
// Abstand 1 und zählt, weil frosterFertig immer false ist. Bestand immer 0, gelesen
// werden nur datum, verbrauch, tagTyp, istAus und gesamtVerbrauch.
// Aus dem Rechner direkt benutzt: produktConfig (nur lesen), srEinstellungenFuer(),
// srVerlaesslichkeit(); aus der Listen-Logik srlDatumKey, srlKeyPlus, srlEsc.
// Gespiegelt (Wortlaut-Test gegen sr_rechner.js): Quellzeile, Verlässlichkeits-Sätze,
// Rundung, Tagesbeschriftung, Versionsschutz-Sätze.

// ── DOM-frei (srv…) — in Node prüfbar ───────────────────────────────
const SRV_BAND = '🔮 VORSCHAU — nur Verbrauch, keine Produktionszahl';
const SRV_FENSTER_TAGE = 42;          // heute … heute + 41 (Ulf, 10.12.2026: sechs Wochen)
const SRV_VORBELEGUNG_TAGE = 7;       // Bis = Von + 6
const SRV_WARTEN_PRODUKTE_MS = 10000; // Freigabe Z1: so lange „Produkte werden geladen …“
const SRV_WT2 = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];   // nach Date.getDay()
// Gespiegelt aus srBerechne() (sr_rechner.js), Wortlaut-Test:
const SRV_TXT_VERBRAUCH_ALT = 'Rechen-Modul veraltet (bos_verbrauch_durchschnitt.js liefert keine Einheit) — Seite neu laden. Hilft das nicht: Ulf Bescheid sagen.';
const SRV_TXT_AUS_FEHLT = 'bos_produkte_aus.js ist nicht geladen';
const SRV_TXT_AUS_ALT = 'Rechen-Modul veraltet (bos_produktionskette.js kennt „gibt\'s nicht“ noch nicht)';
const SRV_TXT_AUS_ENDE = ' — Seite neu laden. Hilft das nicht: Ulf Bescheid sagen.';
const SRV_TXT_KETTE_ALT = 'Rechenkette veraltet — Seite neu laden';
const SRV_TXT_FEIERTAGE_FEHLEN = 'Feiertage nicht geladen (bos_zeitkontext_referenz.js fehlt) — Seite neu laden.';
const SRV_TXT_PRODUKTE_FEHLEN = 'Produktliste nicht da — der Grund steht in der Meldung oben auf der Seite.';

function srvPad2(n) { return String(n).padStart(2, '0'); }
function srvRund1(x) { return Math.round(x * 10) / 10; }                       // wie rund1 im Rechner
function srvHeute(jetzt) { const d = new Date(jetzt); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function srvKeyDatum(k) { const t = String(k).split('-').map(Number); return new Date(t[0], t[1] - 1, t[2]); }
function srvTageZahl(vonKey, bisKey) {                                         // Kalendertage, beide eingeschlossen
  const a = vonKey.split('-').map(Number), b = bisKey.split('-').map(Number);
  return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000) + 1;
}
function srvFenster(heute) { const h = srlDatumKey(heute); const f = []; for (let i = 0; i < SRV_FENSTER_TAGE; i++) f.push(srlKeyPlus(h, i)); return f; }
function srvBisWahl(vonKey, heute) { const f = srvFenster(heute); const i = f.indexOf(vonKey); return i < 0 ? [] : f.slice(i); }
function srvVorbelegungBis(vonKey, heute) { const w = srvBisWahl(vonKey, heute); return w.length ? w[Math.min(SRV_VORBELEGUNG_TAGE - 1, w.length - 1)] : null; }
// Bis nach einem neuen Von: bleibt, wenn es noch passt; sonst Von + 6 (höchstens Fensterende)
function srvBisNachVon(vonKey, bisKey, heute) { const w = srvBisWahl(vonKey, heute); return (bisKey && w.indexOf(bisKey) >= 0) ? bisKey : srvVorbelegungBis(vonKey, heute); }
// „Mo 21.12.“ wie srFormatTag im Rechner; im nächsten Jahr mit Jahreszahl („Fr 01.01.2027“)
function srvTagText(key, heute) {
  const d = srvKeyDatum(key);
  return SRV_WT2[d.getDay()] + ' ' + srvPad2(d.getDate()) + '.' + srvPad2(d.getMonth() + 1) + '.' + (d.getFullYear() !== heute.getFullYear() ? String(d.getFullYear()) : '');
}
function srvZeitraumText(vonKey, bisKey, heute) {
  const n = srvTageZahl(vonKey, bisKey);
  return srvTagText(vonKey, heute) + ' bis ' + srvTagText(bisKey, heute) + ' · ' + n + (n === 1 ? ' Tag' : ' Tage');
}
function srvPruefeZeitraum(vonKey, bisKey, heute) {
  const f = srvFenster(heute);
  if (f.indexOf(vonKey) < 0) throw new Error('„Von“ (' + vonKey + ') liegt nicht im Fenster ' + f[0] + ' bis ' + f[f.length - 1] + '.');
  if (f.indexOf(bisKey) < 0) throw new Error('„Bis“ (' + bisKey + ') liegt nicht im Fenster ' + f[0] + ' bis ' + f[f.length - 1] + '.');
  if (bisKey < vonKey) throw new Error('„Bis“ liegt vor „Von“.');
  return srvTageZahl(vonKey, bisKey);
}
// Eingabe für BOS_KETTE.berechne: Anker = Von minus 1, startBestand 0, frosterFertig false, keine Bestellungen
function srvAufruf(o) {
  return { needs: o.needs, startBestand: 0, frosterFertig: false, zielOff: o.n, heute: srvKeyDatum(o.ankerKey), tagesTypen: o.tagesTypen, ausTage: o.ausTage };
}
// Zeilen 1…N der Kette = Von…Bis; nur die erlaubten Felder
function srvZeilen(erg, vonKey, n) {
  const k = (erg && erg.kette) || [];
  if (k.length !== n + 1) throw new Error('Rechenkette lieferte ' + k.length + ' statt ' + (n + 1) + ' Zeilen.');
  const z = k.slice(1).map(t => ({ key: srlDatumKey(t.datum), verbrauch: t.verbrauch, tagTyp: t.tagTyp || 'normal', istAus: t.istAus === true }));
  if (z[0].key !== vonKey) throw new Error('Rechenkette beginnt am ' + z[0].key + ' statt am ' + vonKey + '.');
  return z;
}
// Freigabe F7: „zu“ geht vor; Hamster und gesperrt → „🚫 gibt's nicht (Hamster Stufe n)“
function srvBesonderheit(z) {
  const hamster = z.tagTyp.indexOf('hamster_') === 0 ? z.tagTyp.slice(8) : null;
  if (z.tagTyp === 'zu') return 'zu';
  if (z.istAus) return '🚫 gibt\'s nicht' + (hamster ? ' (Hamster Stufe ' + hamster + ')' : '');
  if (hamster) return '🐹 Hamster Stufe ' + hamster;
  return '';
}
// v0.35 (_F2, N3.6): Art der Marke — „zu“ und „gibt's nicht“ neutral, sonst Hamster; '' ohne Besonderheit
function srvMarkeArt(z) {
  if (!srvBesonderheit(z)) return '';
  return (z.tagTyp === 'zu' || z.istAus) ? 'neutral' : 'hamster';
}
function srvSumme(zeilen, gesamt) {
  const s = zeilen.reduce((a, z) => a + z.verbrauch, 0);
  if (Math.abs(s - gesamt) > 1e-9) throw new Error('Summe der Tage (' + s + ') passt nicht zur Rechenkette (' + gesamt + ').');
  return gesamt;
}
// Gespiegelt aus srProduktSetzen/srZeigeEinstellungsHerkunft
function srvQuellzeile(quelleText, herkunftKurz) { return 'gerechnet mit: ' + quelleText + (herkunftKurz ? ' · ' + herkunftKurz : ''); }
// Gespiegelt aus srRenderErgebnis; verl aus srVerlaesslichkeit()
function srvVerlaesslichSatz(verl, quelleText) {
  if (verl === 'nicht') return '✕ Keine ausreichenden Bedarfszahlen (' + quelleText + ') für dieses Produkt — Ergebnis nicht verlässlich!';
  if (verl === 'teilweise') return '⚠︎ Für einzelne Wochentage fehlen verlässliche Bedarfszahlen (' + quelleText + ') — Ergebnis ist teilweise eine Schätzung.';
  return '';
}
// Wie der Rechner den Grund eines Feiertage-/Hamster-Lesefehlers zusammensetzt (srBerechne, tkFehler)
function srvLesefehlerText(f) {
  const m = (f && (f.meldung || f.message)) || String(f);
  return m + (f && f.art !== 'veraltet' && f.original && f.original !== m ? ' (' + f.original + ')' : '');
}
// Letzter eingetragener Feiertag (bos_zeitkontext_referenz.js) und Hinweis, falls „Bis“ dahinter liegt (F6)
function srvFeiertagsEnde(feiertage) {
  const l = (feiertage && Array.isArray(feiertage.feiertage) ? feiertage.feiertage : []).map(f => f && f.datum).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d || '')).sort();
  return l.length ? l[l.length - 1] : null;
}
function srvFeiertagsHinweis(bisKey, letzter) {
  if (!letzter) return 'Feiertage sind nicht eingetragen — alle Tage gelten als offen.';
  if (bisKey <= letzter.slice(0, 4) + '-12-31') return '';
  return 'Feiertage sind nur bis ' + letzter.slice(8, 10) + '.' + letzter.slice(5, 7) + '.' + letzter.slice(0, 4) + ' eingetragen — danach gelten alle Tage als offen.';
}
function srvZeitpunkt(ms) { const d = new Date(ms); return srvPad2(d.getDate()) + '.' + srvPad2(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + srvPad2(d.getHours()) + ':' + srvPad2(d.getMinutes()); }
// Druckzettel: Band und Tabellenkopf im thead (wiederholt je Seite), Zeilen nicht teilbar, schwarze Schrift;
// Türkis nur als Rahmen (laborFarbe zur Laufzeit aus --bos-labor, sonst schwarz)
function srvDruckHTML(d) {
  const e = srlEsc;
  const rahmen = d.laborFarbe ? e(d.laborFarbe) : '#000';
  let h = '<table class="srv-d-tab"><thead>' +
    '<tr><th colspan="3" class="srv-d-band">' + e(SRV_BAND) + '</th></tr>' +
    '<tr><th colspan="3" class="srv-d-kopf">' + e(d.produktName) + ' · ' + e(d.zeitraum) + '</th></tr>' +
    '<tr class="srv-d-spalten"><th>Tag</th><th class="srv-d-zahl">Verbrauch (' + e(d.einheit) + ')</th><th>Besonderheit</th></tr></thead><tbody>';
  for (const z of d.zeilen) h += '<tr><td>' + e(z.tagText) + '</td><td class="srv-d-zahl">' + e(String(srvRund1(z.verbrauch))) + '</td><td>' + e(z.besonderheit) + '</td></tr>';
  h += '</tbody></table>';
  h += '<div class="srv-d-summe">Verbrauch gesamt: ' + e(String(srvRund1(d.summe))) + ' ' + e(d.einheit) + '</div>';
  h += '<div class="srv-d-grund">' + e(d.quellzeile) + (d.verlSatz ? '<br>' + e(d.verlSatz) : '') + (d.feiertagsHinweis ? '<br>' + e(d.feiertagsHinweis) : '') + '<br>erstellt am ' + e(srvZeitpunkt(d.erstelltMs)) + '</div>';
  const css = [
    '.srv-d-tab { width: 100%; border-collapse: collapse; font-size: 10.5pt; }',
    '.srv-d-tab thead { display: table-header-group; }',
    '.srv-d-tab tr { break-inside: avoid; page-break-inside: avoid; }',
    '.srv-d-band { border: 1.2mm solid ' + rahmen + '; padding: 2mm 3mm; font-size: 12pt; font-weight: 900; text-align: center; color: #000; }',
    '.srv-d-kopf { padding: 2.5mm 2mm 1.5mm; font-size: 11pt; font-weight: 700; text-align: left; color: #000; }',
    '.srv-d-spalten th { text-align: left; font-size: 8.5pt; text-transform: uppercase; letter-spacing: 0.3px; border-bottom: 1.5px solid #000; padding: 1.5mm 2mm; color: #000; }',
    '.srv-d-tab td { padding: 1.6mm 2mm; border-bottom: 0.3mm solid #000; vertical-align: top; color: #000; }',
    '.srv-d-tab .srv-d-zahl { text-align: right; white-space: nowrap; padding-right: 5mm; }',
    '.srv-d-tab td:nth-child(3), .srv-d-spalten th:nth-child(3) { padding-left: 5mm; border-left: 0.3mm solid #000; }',
    '.srv-d-summe { margin-top: 4mm; font-size: 13pt; font-weight: 900; color: #000; break-inside: avoid; page-break-inside: avoid; }',
    '.srv-d-grund { margin-top: 2mm; font-size: 8.5pt; color: #000; break-inside: avoid; page-break-inside: avoid; }'
  ].join('\n');
  return { html: h, css: css };
}
function srvFehler(art, text, original) { const f = new Error(text); f.art = art; f.original = original; return f; }

// ── Seite (srVorschau…) ───────────────────────────────────────────────
let srvRechenNr = 0;        // nur die neueste Rechnung schreibt (wie srRechenNr im Rechner seit v0.25)
let srvHeuteKey = null;     // Heute, für das Von/Bis aufgebaut sind (#238 hier nicht übernehmen)
let srvLetztes = null;      // gültiges Ergebnis für den Druck
let srvWartenSeit = 0;      // Warten auf die Produktliste (Z1)
let srvWarteTimer = null;

function srvEl(id) { return document.getElementById(id); }
function srvAktiv() { return document.documentElement.getAttribute('data-sr-tab') === 'vorschau'; }

function srVorschauTab(welcher, mitFokus) {
  const vorschau = welcher === 'vorschau';
  const tr = srvEl('sr-tab-rechner'), tv = srvEl('sr-tab-vorschau');
  tr.setAttribute('aria-selected', String(!vorschau)); tv.setAttribute('aria-selected', String(vorschau));
  tr.tabIndex = vorschau ? -1 : 0; tv.tabIndex = vorschau ? 0 : -1;
  if (vorschau) document.documentElement.setAttribute('data-sr-tab', 'vorschau');
  else document.documentElement.removeAttribute('data-sr-tab');
  srvEl('srv-bereich').hidden = !vorschau;
  if (mitFokus) (vorschau ? tv : tr).focus();
  if (vorschau) srVorschauOeffnen();
}
function srVorschauTabTaste(ev) {
  const n = { ArrowLeft: 'rechner', ArrowRight: 'vorschau', Home: 'rechner', End: 'vorschau' }[ev.key];
  if (!n) return;
  ev.preventDefault();
  srVorschauTab(n, true);
}

function srVorschauOeffnen() {
  try {
    srVorschauZeitraumPruefen();
    if (srVorschauProdukte()) srVorschauRechnen();
  } catch (fehler) { srVorschauFehler(srvFehler('rechnen', 'Vorschau ließ sich nicht öffnen: ' + (fehler && fehler.message || fehler), fehler), fehler); }
}

// Heute bei jedem Öffnen und jeder Rechnung neu (F11); bei Tageswechsel Von/Bis neu aufbauen
function srVorschauZeitraumPruefen() {
  const heute = srvHeute(Date.now()), key = srlDatumKey(heute);
  if (key === srvHeuteKey) return heute;
  const war = srvHeuteKey !== null;
  const vonAlt = srvEl('srv-von').value, bisAlt = srvEl('srv-bis').value;
  const f = srvFenster(heute);
  const von = f.indexOf(vonAlt) >= 0 ? vonAlt : f[0];
  srvHeuteKey = key;
  srVorschauOptionen(srvEl('srv-von'), f, von, heute);
  srVorschauOptionen(srvEl('srv-bis'), srvBisWahl(von, heute), srvBisNachVon(von, bisAlt, heute), heute);
  const h = srvEl('srv-hinweis');
  h.textContent = war ? 'Neuer Tag — Auswahl neu aufgebaut.' : '';
  h.hidden = !war;
  return heute;
}
function srVorschauOptionen(sel, keys, gewaehlt, heute) {
  sel.innerHTML = '';
  for (const k of keys) {
    const o = document.createElement('option');
    o.value = k; o.textContent = srvTagText(k, heute) + (k === srvHeuteKey ? ' · heute' : '');
    if (k === gewaehlt) o.selected = true;
    sel.appendChild(o);
  }
}
function srVorschauVonGewechselt() {
  const heute = srvKeyDatum(srvHeuteKey);
  const von = srvEl('srv-von').value, bis = srvEl('srv-bis').value;
  const neuBis = bis >= von ? srvBisNachVon(von, bis, heute) : srvVorbelegungBis(von, heute);
  srVorschauOptionen(srvEl('srv-bis'), srvBisWahl(von, heute), neuBis, heute);
  srVorschauRechnen();
}

// Produktliste des Rechners (nicht noch einmal laden). true = Liste da.
function srVorschauProdukte() {
  const sel = srvEl('srv-produkt');
  const liste = (typeof produktConfig !== 'undefined' && Array.isArray(produktConfig)) ? produktConfig : [];
  if (liste.length) {
    clearTimeout(srvWarteTimer); srvWartenSeit = 0;
    if (sel.options.length !== liste.length + 1) {
      const wahl = sel.value;
      sel.length = 1;
      for (const p of liste) { const o = document.createElement('option'); o.value = p.legacyKey; o.textContent = p.name; sel.appendChild(o); }
      if (wahl) sel.value = wahl;
    }
    if (!srvLetztes && !sel.value) srVorschauLeer('Produkt wählen, dann erscheint hier der Verbrauch.');
    return true;
  }
  if (!srvWartenSeit) srvWartenSeit = Date.now();
  if (Date.now() - srvWartenSeit < SRV_WARTEN_PRODUKTE_MS) {
    srVorschauLeer('Produkte werden geladen …');
    clearTimeout(srvWarteTimer);
    srvWarteTimer = setTimeout(function () { if (srvAktiv() && srVorschauProdukte()) srVorschauRechnen(); }, 300);
  } else {
    srvWartenSeit = 0;
    srVorschauFehler(srvFehler('seite', SRV_TXT_PRODUKTE_FEHLEN));
  }
  return false;
}

function srVorschauLeer(text) {
  srvEl('srv-fehler').hidden = true;
  srvEl('srv-inhalt').hidden = true;
  const l = srvEl('srv-leer'); l.hidden = false; l.textContent = text;
}
function srVorschauFehler(fehler, original) {
  srvLetztes = null;
  console.error('Schnellrechner-Vorschau: ' + fehler.message, original || fehler.original || fehler);
  srvEl('srv-leer').hidden = true;
  srvEl('srv-inhalt').hidden = true;
  srvEl('srv-fehler-text').textContent = '⚠︎ ' + fehler.message;
  srvEl('srv-fehler-knopf').onclick = fehler.art === 'seite' ? function () { location.reload(); } : function () { srVorschauRechnen(); };
  srvEl('srv-fehler').hidden = false;
}

async function srVorschauRechnen() {
  const nr = ++srvRechenNr;
  srvLetztes = null;
  let heute;
  try { heute = srVorschauZeitraumPruefen(); } catch (f) { srVorschauFehler(srvFehler('rechnen', 'Zeitraum ließ sich nicht aufbauen: ' + f.message, f), f); return; }
  const key = srvEl('srv-produkt').value, vonKey = srvEl('srv-von').value, bisKey = srvEl('srv-bis').value;
  const produkt = (produktConfig || []).find(p => p.legacyKey === key);
  if (!produkt) { srVorschauLeer('Produkt wählen, dann erscheint hier der Verbrauch.'); return; }
  srVorschauLeer('Wird gerechnet …');
  try {
    const n = srvPruefeZeitraum(vonKey, bisKey, heute);
    const K = window.BOS_KETTE, A = window.BOS_PRODUKTE_AUS, V = window.BOS_VERBRAUCH, P = window.BOS_PRODUKTE;
    // Versionsschutz wie im Rechner (gleicher Wortlaut)
    if (!A || !K || !K.kann || !K.kann.ausTage) throw srvFehler('seite', (!A ? SRV_TXT_AUS_FEHLT : SRV_TXT_AUS_ALT) + SRV_TXT_AUS_ENDE);
    if (!K.kann.tagesTypenStreng || typeof K.ermittleTagesTypenStreng !== 'function') throw srvFehler('seite', SRV_TXT_KETTE_ALT);
    // F5: ohne Feiertagsdatei gälten Feiertage still als offen
    if (typeof window.BOS_IST_BESONDERER_TAG !== 'function' || !window.BOS_FEIERTAGE) throw srvFehler('seite', SRV_TXT_FEIERTAGE_FEHLEN);
    await window.BOS_AUTH_READY;
    const hamsterQuelle = await srHamsterWarten();   // v0.37 (#265): Datei vor der ersten Rechnung
    const quelle = P.bedarfsQuelle(produkt);
    const quelleText = P.quelleText(quelle);
    const einstellungen = await srEinstellungenFuer(quelle);
    const wb = await V.holeWochenbedarf(window.db, produkt.legacyKey, einstellungen, quelle, produkt);
    if (!wb || !wb.einheit) throw srvFehler('seite', SRV_TXT_VERBRAUCH_ALT);
    const ankerKey = srlKeyPlus(vonKey, -1);
    let tagesTypen, bereich;
    try { tagesTypen = await K.ermittleTagesTypenStreng(window.db, srvKeyDatum(ankerKey), n); }
    catch (f) { throw srvFehler(f && f.art === 'veraltet' ? 'seite' : 'rechnen', 'Feiertage/Hamster nicht lesbar — die Vorschau zeigt deshalb keine Zahlen: ' + srvLesefehlerText(f), f); }
    try { bereich = await A.ladeBereich(window.db, ankerKey, bisKey); }   // ab Anker (F1): ausTageFuer fragt ab Abstand 0
    catch (f) { throw srvFehler('rechnen', '„Gibt\'s nicht“ nicht lesbar — die Vorschau zeigt deshalb keine Zahlen: ' + A.fehlerText(f), f); }
    const ausTage = A.ausTageFuer(bereich, produkt.legacyKey, ankerKey, n);
    let herkunft = null;
    if (quelle !== 'richtwert' && typeof V.holeEinstellungenHerkunft === 'function') {
      try { herkunft = await V.holeEinstellungenHerkunft(); } catch (f) { console.warn('Schnellrechner-Vorschau: Herkunft der Einstellungen nicht lesbar.', f); }
    }
    if (nr !== srvRechenNr) return;   // überholt: schreibt nicht
    const erg = K.berechne(srvAufruf({ needs: wb.needs, ankerKey: ankerKey, n: n, tagesTypen: tagesTypen, ausTage: ausTage }));
    const zeilen = srvZeilen(erg, vonKey, n).map(z => Object.assign(z, { tagText: srvTagText(z.key, heute), besonderheit: srvBesonderheit(z) }));
    const verl = srVerlaesslichkeit(wb.verlaesslich);
    srvLetztes = {
      produktName: produkt.name || produkt.legacyKey,
      einheit: P.einheit(produkt).lang,
      zeitraum: srvZeitraumText(vonKey, bisKey, heute),
      zeilen: zeilen,
      summe: srvSumme(zeilen, erg.gesamtVerbrauch),
      quellzeile: srvQuellzeile(quelleText, herkunft && herkunft.kurz),
      quelleTitel: herkunft && herkunft.warnung ? herkunft.text : '',
      verl: verl,
      verlSatz: srvVerlaesslichSatz(verl, quelleText),
      feiertagsHinweis: srvFeiertagsHinweis(bisKey, srvFeiertagsEnde(window.BOS_FEIERTAGE)),
      // v0.37 (#265, H3): nur bei Ersatz UND Hamster-Tag im gewählten Zeitraum
      hamsterHinweis: srHamsterHinweisFuer(hamsterQuelle, zeilen.some(z => String(z.tagTyp || '').indexOf('hamster_') === 0))
    };
    srVorschauZeichnen(srvLetztes);
  } catch (fehler) {
    if (nr !== srvRechenNr) return;   // überholte Rechnung: ihr Fehler gilt nicht mehr
    srVorschauFehler(fehler && fehler.art ? fehler : srvFehler('rechnen', 'Vorschau fehlgeschlagen: ' + String(fehler && fehler.message || fehler), fehler), fehler);
  }
}

function srVorschauZeichnen(e) {
  srvEl('srv-leer').hidden = true;
  srvEl('srv-fehler').hidden = true;
  srvEl('srv-kopf').textContent = e.produktName + ' · ' + e.zeitraum;
  const fh = srvEl('srv-feiertage-hinweis'); fh.textContent = e.feiertagsHinweis; fh.hidden = !e.feiertagsHinweis;
  srHamsterHinweisZeigen('srv-hamster-hinweis', e.hamsterHinweis || '');   // v0.37
  srvEl('srv-spalte-verbrauch').textContent = 'Verbrauch (' + e.einheit + ')';
  srvEl('srv-zeilen').innerHTML = e.zeilen.map(z =>
    '<tr class="' + (z.besonderheit ? 'srv-besonders srv-besonders-' + srvMarkeArt(z) : '') + '"><td class="srv-tag">' + srlEsc(z.tagText) + '</td><td class="srv-zahl">' + srlEsc(String(srvRund1(z.verbrauch))) + '</td><td class="srv-art">' + (z.besonderheit ? '<span class="srv-marke srv-marke-' + srvMarkeArt(z) + '">' + srlEsc(z.besonderheit) + '</span>' : '') + '</td></tr>'
  ).join('');
  srvEl('srv-summe').textContent = 'Verbrauch gesamt: ' + srvRund1(e.summe) + ' ' + e.einheit;
  const q = srvEl('srv-quelle'); q.textContent = e.quellzeile; q.title = e.quelleTitel || '';
  const v = srvEl('srv-verl'); v.textContent = e.verlSatz; v.hidden = !e.verlSatz; v.className = 'srv-verl ' + e.verl;
  srvEl('srv-druck-fehler').hidden = true;
  srvEl('srv-inhalt').hidden = false;
}

function srVorschauDrucken() {
  const fe = srvEl('srv-druck-fehler');
  const zeige = function (text, f) { console.error('Schnellrechner-Vorschau: ' + text, f); fe.textContent = '⚠︎ ' + text; fe.hidden = false; };
  fe.hidden = true;
  try {
    if (!srvLetztes) throw new Error('Kein gültiges Ergebnis — nichts zu drucken.');
    if (!window.BOS_DRUCK || typeof window.BOS_DRUCK.drucken !== 'function') throw new Error('bos_druck.js ist nicht geladen — Seite neu laden (neue Fassung noch nicht online?).');
    const labor = getComputedStyle(document.documentElement).getPropertyValue('--bos-labor').trim();
    const d = srvDruckHTML(Object.assign({}, srvLetztes, { erstelltMs: Date.now(), laborFarbe: labor }));
    const p = window.BOS_DRUCK.drucken({
      inhaltHTML: d.html, appName: 'Schnellrechner', titel: 'Bedarfsvorschau',
      dateiname: 'Schnellrechner Bedarfsvorschau', ausrichtung: 'portrait', extraCSS: d.css,
      rand: true   // v0.37 (B2): Rand oben/unten auf jeder Seite (bos_druck.js v0.5, #239)
    });
    if (p && typeof p.catch === 'function') p.catch(f => zeige('Drucken: ' + String(f && f.message || f), f));
  } catch (fehler) {
    zeige('Druckzettel ließ sich nicht bauen: ' + String(fehler && fehler.message || fehler), fehler);
  }
}
/* ═══ ENDE RUMPF ═══ */
window.SR_TEILE = window.SR_TEILE || {};
window.SR_TEILE['sr_vorschau.js'] = '0.38';   // Anmeldung beim Wächter (Ende schnellrechner.html) — letzte Anweisung, nichts danach
