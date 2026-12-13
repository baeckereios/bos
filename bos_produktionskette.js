/**
 * bos_produktionskette.js — BäckereiOS V2
 * ============================================================
 * Zentrale Host-Funktion für die Produktionskette (Fundament §3).
 * Reine Berechnungslogik im Kern — kein DOM, kein direkter Firestore-
 * Zugriff im Rechenkern selbst. Der optionale Async-Wrapper unten
 * übernimmt die Zeitkontext-Auflösung, ruft aber nur bereits
 * dokumentierte, öffentliche Schnittstellen anderer Module auf.
 *
 * HERKUNFT — zusammengeführt aus zwei Alt-System-Versionen:
 *   - produktionskette_logik.js  → gesperrt/manuell/automatisch-Kette,
 *                                   Ausgabe-Struktur, Grundmodell
 *   - froster_gehirn.js (V125)   → robustere Verschiebe-Logik für den
 *                                   "gleichmäßig"-Modus (Donor/Receiver)
 *
 * ABWEICHUNGEN VOM ALT-SYSTEM (mit Ulf abgestimmt, 31.08.2026):
 *   1. Hamster-Eskalation bleibt bei bos_hamster.js/bos_hamster_config.json
 *      wie bereits gebaut — NICHT die "Raketen"-Logik aus froster_gehirn.js
 *      übernommen (dort: Stufe 3 an Nicht-Samstagen = Tageswert × 2).
 *   2. "gesperrt" ist real und wird übernommen: ein Tageswert, der weder
 *      von Automatik noch von Verteilung mehr angefasst wird.
 *   3. Lücke/Knapp-Warnung schaut jetzt einen Tag voraus (deckt der
 *      Bestand NACH heutiger Produktion den MORGIGEN Bedarf?), statt nur
 *      auf "Bestand exakt 0" zu prüfen — Ulfs Käsebrötchen-Beispiel.
 *   4. "Grill"-Sondertag (aus froster_gehirn.js) ersatzlos gestrichen —
 *      war nie mehr als eine unbenutzte Idee ("Blödsinn", O-Ton Ulf).
 *   5. Durchgehend BOS-Wochentag-Index (0=Mo…6=So). Die JS-Sonntag-
 *      first-Parallel-Indizierung aus froster_gehirn.js (session.startDayIdx)
 *      wurde NICHT übernommen — nur eine einzige Umrechnung an der Stelle,
 *      wo aus einem Date-Objekt ein Wochentag gelesen wird.
 *
 * ZEITLICHE REIHENFOLGE PRO TAG (Kernprinzip, niemals vertauschen):
 *   1. Verbrauch abziehen        → bestandNachMorgen
 *   2. Lücke/Knapp DARAUF prüfen → warnung
 *   3. Produktion ADDIEREN       → bestand (Endstand des Tages)
 *
 * Export: window.BOS_KETTE = { berechne, ermittleTagesTypen, berechneMitZeitkontext, kann }
 *   seit 13.12.2026 zusätzlich: ermittleTagesTypenStreng, kann.tagesTypenStreng (siehe Protokoll)
 *
 * ÄNDERUNGSPROTOKOLL (neu seit 08.11.2026)
 *   2026-11-08 · 15:38 · Fix + Feature (Produktionsplaner Schritt 1,
 *     Go Kontroll-Chat 08.11., 14:45; SESSION_2026-11-08_PRODUKTIONS-
 *     PLANER_FROSTER_BESTELLUNGEN_BAU.md):
 *     1. Fix „zweiter Backtag“: Im sequenziellen Weg startet simBestand
 *        jetzt bei startBestand − fehlmengeAbs, der einmalige Aufschlag
 *        fehlmengeOffen am ersten Backtag ist weg. Vorher bekam der zweite
 *        Backtag die Fehlmenge wieder abgezogen (Bestand 0, Fehlmenge 3,
 *        Di/Do → {23, 7} statt {23, 10}, Endlager −3). Der gleichmäßige Weg
 *        rechnete schon richtig und ist unverändert.
 *     2. Neuer optionaler Eingang zusatzBedarf { offset: menge }
 *        (Bestellungen). Zählt an seinem Tag zum Verbrauch, über
 *        verbrauchAn() also an allen Stellen gleich. Auch an Tagen „zu“
 *        (eine Bestellung ist eine Tatsache). Bei frosterFertig zählt eine
 *        Bestellung für morgen (Offset 1) NICHT — was für morgen fehlt,
 *        gehört ins Fehlmenge-Feld (Kontroll-Chat-Regel, Ulf darf kippen).
 *        Ohne den Eingang rechnet alles wie vorher (Vergleichslauf
 *        20 000 Fälle, 0 Abweichungen).
 *     3. Kettenzeile hat das Zusatzfeld `zusatz` (Bestellmenge des Tages,
 *        0 wenn keine oder nicht gezählt) — NUR wenn zusatzBedarf übergeben
 *        wird. Ohne den Eingang ist die Ausgabe byte-gleich (auch das
 *        Ergebnis-Objekt, nicht nur die Zahlen; geprüft u. a. mit
 *        _PRUEF_richtwert.js Teil D).
 *     4. BOS_KETTE.kann = { zusatzBedarf: true }: Aufrufer erkennen daran
 *        eine alte, zwischengespeicherte Fassung, die zusatzBedarf still
 *        ignorieren würde.
 *   2026-12-10 · Feature „Produkte je Tag gibt's nicht“ (Stufe 1,
 *     Freigabe Kontroll-Chat 10.12. 00:35, Kern-Ja Ulf 00:34;
 *     zeitkontext/_protokolle/SESSION_2026-12-09_PRODUKTE_JE_TAG_AUS_BAU.md):
 *     1. Neuer optionaler Eingang ausTage { offset: true } je Produkt
 *        (Quelle: bos_produkte_aus.js ausTageFuer()). An so einem Tag ist
 *        der GRUNDverbrauch 0 — wie 'zu', aber nur für dieses Produkt.
 *        Prüfreihenfolge in grundverbrauchAn(): offset<=0 → Froster fertig
 *        (Offset 1) → aus → zu → Hamster → normal. Kein Nachholen: der
 *        Bedarf fehlt einfach, nichts wandert auf Nachbartage.
 *     2. Bestellungen (zusatzAn) bleiben unverändert und zählen auch an
 *        einem gesperrten Tag (Freigabe Auflage B, Ulf).
 *     3. Kettenzeile trägt `istAus` NUR, wenn ausTage übergeben wird.
 *        Ohne den Eingang ist die Ausgabe byte-gleich (Vergleichslauf
 *        zeitkontext/_PRUEF_produkte_aus_werkzeuge/test_kette.js).
 *     4. BOS_KETTE.kann.ausTage = true (Schutz vor alter Fassung aus dem
 *        Zwischenspeicher, die ausTage still ignorieren würde).
 *   2026-12-13 · 13:18 · Feature #210 Teil Rechner „Lesefehler beim Tageskontext sichtbar“
 *     (ANWEISUNG_2026-12-13_PRODUKTIONSPLANER_TAGESKONTEXT_LESEFEHLER.md, Kern-Ja Ulf
 *     13.12. ca. 12:12 „Ja, nur dazusetzen“; Prüfung L1 Kontroll-Chat 12:34;
 *     produktionsplaner/_protokolle/SESSION_2026-12-13_TAGESKONTEXT_LESEFEHLER_RECHNER_BAU.md):
 *     1. NEU ermittleTagesTypenStreng(db, heute, zielOff): dieselbe Form wie
 *        ermittleTagesTypen(), für jeden Offset 0…zielOff, aber über
 *        BOS_ZEITKONTEXT.statusBereich() (eine Abfrage je höchstens 62 Tage) und
 *        OHNE Rückfall: jeder Lesefehler wird weitergeworfen (Fehlerform von
 *        statusBereich: .meldung, .code, .original, .art). Fehlt statusBereich
 *        (alte bos_zeitkontext.js im Zwischenspeicher) → Fehler „veraltet“.
 *     2. BOS_KETTE.ermittleTagesTypenStreng und BOS_KETTE.kann.tagesTypenStreng = true
 *        werden NACH dem Export-Objekt gesetzt — das Objekt selbst bleibt unverändert.
 *     3. Rein additiv: ermittleTagesTypen(), berechneMitZeitkontext(), berechne() und
 *        alles andere bytegleich (Nachweis test_kette_streng.js Teil 4, difflib nur insert).
 * ============================================================
 */

(function () {
'use strict';

const JS_ZU_BOS = [6, 0, 1, 2, 3, 4, 5]; // JS getDay() (0=So) → BOS-Index (0=Mo)
const WT_KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WT_LANG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

function pad2(n) { return String(n).padStart(2, '0'); }

function bosWochentag(heute, offset) {
  const d = new Date(heute);
  d.setDate(heute.getDate() + offset);
  return JS_ZU_BOS[d.getDay()];
}

// ============================================================
// GLEICHMÄSSIG-VERTEILUNG mit Nachbesserung (Donor/Receiver)
// Neu zusammengeführt — KEINE 1:1-Kopie aus einer der beiden Alt-
// Dateien. Grundverteilung wie produktionskette_logik.js (gleichmäßig
// auf freie, nicht-gesperrte Tage, Rest an die letzten Tage), danach
// iterative Korrektur wie froster_gehirn.js (Charge von einem späteren
// auf einen früheren freien Tag vorziehen, falls sonst eine Lücke
// entstünde). Bitte mit echten Szenarien gegentesten, bevor produktiv
// genutzt — das ist die am wenigsten "nur portierte" Stelle dieser Datei.
// ============================================================
function verteileGleichmaessig({ prodOffsets, zielOff, batch, startBestand, fehlmengeAbs, gesperrtWerte, verbrauchAn }) {
  const vorschlaege = {};

  const gesperrtSumme = prodOffsets
    .filter(o => gesperrtWerte[o] !== undefined)
    .reduce((s, o) => s + gesperrtWerte[o], 0);
  prodOffsets
    .filter(o => gesperrtWerte[o] !== undefined)
    .forEach(o => { vorschlaege[o] = gesperrtWerte[o]; });

  const freie = prodOffsets.filter(o => gesperrtWerte[o] === undefined);
  if (freie.length === 0) return vorschlaege;

  let gesamtBedarf = fehlmengeAbs;
  for (let j = 1; j <= zielOff; j++) gesamtBedarf += verbrauchAn(j);
  // fehlmengeAbs steckt oben bereits einmal in gesamtBedarf — hier NICHT nochmal
  // über einen reduzierten Startbestand abziehen, sonst wird sie doppelt gezählt.
  gesamtBedarf = Math.max(0, gesamtBedarf - startBestand);
  const restBedarf = Math.max(0, gesamtBedarf - gesperrtSumme);

  const n = freie.length;
  const totalBatches = Math.ceil(restBedarf / batch);
  const basis = Math.floor(totalBatches / n);
  const rest = totalBatches % n;
  const batches = new Array(n).fill(basis);
  for (let i = n - 1; i >= n - rest; i--) batches[i]++;

  let valid = false, sanity = 0;
  while (!valid && sanity < 50) {
    valid = true;
    let sim = startBestand - fehlmengeAbs;
    for (let i = 0; i <= zielOff; i++) {
      const vb = verbrauchAn(i);
      const nachVerbrauch = i === 0 ? sim : sim - vb;

      const idxInFreie = freie.indexOf(i);
      let prodHeute = idxInFreie > -1 ? batches[idxInFreie] * batch : 0;
      if (gesperrtWerte[i] !== undefined) prodHeute = gesperrtWerte[i];

      if (nachVerbrauch < 0) {
        let donor = -1;
        for (let d = n - 1; d >= 0; d--) { if (batches[d] > 0 && freie[d] > i) { donor = d; break; } }
        let receiver = -1;
        for (let r = 0; r < n; r++) { if (freie[r] <= i) receiver = r; else break; }
        if (donor > -1 && receiver > -1 && donor !== receiver) {
          batches[donor]--; batches[receiver]++;
          valid = false;
          break;
        }
      }
      sim = nachVerbrauch + prodHeute;
    }
    sanity++;
  }

  freie.forEach((o, i) => { vorschlaege[o] = batches[i] * batch; });
  return vorschlaege;
}

// ============================================================
// KERN: reine, synchrone Kettenberechnung
// ============================================================
/**
 * @param {object} inp
 * @param {number[]} inp.needs           Grundbedarf pro BOS-Wochentag [Mo..So], Länge 7
 * @param {number}  [inp.satNeed]        Override für Samstagsbedarf (Hamster-Basis). Default needs[5]
 * @param {number}  [inp.batchSize]      Chargengröße. Default 1
 * @param {number}  inp.startBestand     Aktueller Bestand (Bleche/Stück)
 * @param {number}  [inp.fehlmengeAbs]   Positive Zahl: sofortiger Zusatzbedarf durch unzureichenden Froster
 * @param {boolean} inp.frosterFertig    Ist der Froster für morgen (Offset 1) fertig befüllt?
 * @param {number}  inp.zielOff          Ziel-Tag als Offset (0=heute)
 * @param {object}  inp.prodTage         { offset: true } — an diesen Tagen wird produziert
 * @param {object}  [inp.manuelleWerte]  { offset: Zahl } — weiche Überschreibung
 * @param {object}  [inp.gesperrtWerte]  { offset: Zahl } — harte Sperrung, gewinnt immer
 * @param {boolean} [inp.gleichmaessig]  Verteilmodus statt sequenzieller Automatik
 * @param {Date}    inp.heute            Datum "heute", 00:00:00
 * @param {object}  [inp.tagesTypen]     { offset: 'normal'|'zu'|'hamster_1'|'hamster_2'|'hamster_3' }.
 *                                        Fehlt ein Offset, gilt 'normal'. Siehe ermittleTagesTypen().
 * @param {object}  [inp.zusatzBedarf]   { offset: Zahl } — Bestellungen je Tag (NEU 08.11.2026).
 *                                        Zählt zum Verbrauch des Tages, auch an Tagen 'zu';
 *                                        Offset ≤ 0 nie, Offset 1 nicht bei frosterFertig.
 * @param {object}  [inp.ausTage]        { offset: true } — „gibt's an dem Tag nicht“ (NEU 10.12.2026).
 *                                        Grundverbrauch an dem Tag 0, Bestellungen zählen weiter.
 * @returns {{kette:object[], vorschlaege:object, gesamtVerbrauch:number, gesamtProduktion:number, endlager:number, warnungen:object[], istOk:boolean}}
 */
function berechne(inp) {
  const needs = inp.needs;
  const satBedarf = (inp.satNeed != null) ? inp.satNeed : (needs[5] || 0);
  const batch = inp.batchSize || 1;
  const startBestand = inp.startBestand || 0;
  const fehlmengeAbs = inp.fehlmengeAbs || 0;
  const frosterFertig = !!inp.frosterFertig;
  const zielOff = inp.zielOff;
  const prodTage = inp.prodTage || {};
  const manuelleWerte = inp.manuelleWerte || {};
  const gesperrtWerte = inp.gesperrtWerte || {};
  const gleichmaessig = !!inp.gleichmaessig;
  const heute = inp.heute;
  const tagesTypen = inp.tagesTypen || {};
  const zusatzBedarf = inp.zusatzBedarf || {};   // NEU 08.11.2026: Bestellungen je Tag
  const mitZusatz = inp.zusatzBedarf != null;     // nur dann trägt die Kettenzeile das Feld `zusatz` (sonst byte-gleich wie vorher)
  const ausTage = inp.ausTage || {};              // NEU 10.12.2026: „gibt's an dem Tag nicht“ je Produkt
  const mitAus = inp.ausTage != null;             // nur dann trägt die Kettenzeile das Feld `istAus`

  // Verbrauch eines Tages = Grundverbrauch + Bestellungen (08.11.2026).
  // Weil alle Stellen (sequenziell, gleichmäßig, Kette, Vorschau) über
  // verbrauchAn() gehen, wirken Bestellungen überall gleich.
  function verbrauchAn(offset) {
    return grundverbrauchAn(offset) + zusatzAn(offset);
  }

  // Bestellung an diesem Tag. Heute (Offset 0) nie: heute hat keinen
  // Verbrauch in der Kette. Morgen bei „Froster fertig“ nicht: dann ist
  // vorbereitet, was morgen gebraucht wird; was fehlt, ist Fehlmenge.
  // Tage „zu“ zählen trotzdem — eine Bestellung ist eine Tatsache.
  function zusatzAn(offset) {
    if (offset <= 0) return 0;
    if (frosterFertig && offset === 1) return 0;
    const z = Number(zusatzBedarf[offset]);
    return z > 0 ? z : 0;
  }

  function grundverbrauchAn(offset) {
    if (offset <= 0) return 0;
    if (frosterFertig && offset === 1) return 0;
    if (ausTage[offset] === true) return 0;        // NEU 10.12.2026: gibt's an dem Tag nicht (nur dieses Produkt)

    const typ = tagesTypen[offset] || 'normal';
    if (typ === 'zu') return 0;

    const bosIdx = bosWochentag(heute, offset);
    if (typ.indexOf('hamster_') === 0) {
      const stufe = parseInt(typ.slice(8), 10);
      if (window.BOS_HAMSTER && typeof window.BOS_HAMSTER.berechne === 'function') {
        return Math.ceil(window.BOS_HAMSTER.berechne(stufe, needs[bosIdx] || 0, satBedarf, bosIdx));
      }
      console.warn('[BOS_KETTE] BOS_HAMSTER nicht geladen — nutze Normalbedarf statt Stufe', stufe, 'an Offset', offset);
    }
    return needs[bosIdx] || 0;
  }

  const prodOffsets = Object.keys(prodTage)
    .map(Number).filter(o => prodTage[o]).sort((a, b) => a - b);

  // ── Vorschläge ermitteln ──────────────────────────────────
  let vorschlaege = {};

  if (gleichmaessig) {
    vorschlaege = verteileGleichmaessig({
      prodOffsets, zielOff, batch, startBestand, fehlmengeAbs, gesperrtWerte, verbrauchAn
    });
  } else {
    // ~~simBestand startet OHNE Abzug von fehlmengeAbs — die Fehlmenge wird
    // stattdessen unten einmalig als garantierter Zusatzbedarf beim ersten
    // automatisch berechneten Produktionstag aufgeschlagen (fehlmengeOffen).~~
    // WIDERLEGT 08.11.2026 (Fehler „zweiter Backtag“): Die Fehlmenge wurde
    // einmal aufgeschlagen, aber nie aus dem simulierten Bestand abgezogen.
    // Ab dem ersten Backtag glaubte die Simulation, sie liege noch im
    // Froster, und der zweite Backtag bekam sie wieder weg. Beispiel:
    // Bestand 0, Fehlmenge 3, Backtage Di/Do, Bedarf 10/10/10/15 →
    // {Di: 23, Do: 7}, Endlager −3; richtig ist {23, 10}. Jetzt wie im
    // gleichmäßigen Weg und in der Kette unten: simBestand startet bei
    // startBestand − fehlmengeAbs, kein Aufschlag mehr.
    //
    // FIX 03.09.2026 (Rondo-Livetest, Ulf): "verfuegbar" wird jetzt NICHT
    // mehr auf 0 gekappt. Kappen hätte ein bereits VOR der Produktion
    // entstandenes Minus (z.B. startBestand reicht nicht mal für den
    // Verbrauch am Produktionstag selbst — unabhängig von fehlmengeAbs)
    // stillschweigend verschluckt: der Vorschlag deckte dann nur noch den
    // KÜNFTIGEN Bedarf, nicht das bereits bestehende Loch — dieselbe Lücke
    // tauchte dadurch unverändert am Zieltag wieder auf, obwohl der
    // Vorschlag als "automatisch berechnet" auftrat. Ohne Kappung fließt
    // ein negativer bestandNachMorgen jetzt als zusätzlicher Bedarf mit ein
    // (fehlend = futureBedarf - bestandNachMorgen), unabhängig davon, ob
    // das Minus von fehlmengeAbs oder schlicht zu wenig startBestand kommt.
    // ~~Kein Konflikt mit fehlmengeOffen: die beiden Mechanismen greifen an
    // unterschiedlichen Stellen (einmaliger Fixbetrag oben drauf vs. der
    // tatsächliche, tagesaktuelle Bestandsverlauf) und addieren sich sauber.~~
    // WIDERLEGT 08.11.2026: genau das stimmte nicht (siehe oben). Der Fix
    // vom 03.09. (keine Kappung von „verfuegbar“) bleibt richtig und steht.
    let simBestand = startBestand - fehlmengeAbs;   // 08.11.2026: wie verteileGleichmaessig() und die Kette

    for (let i = 0; i <= zielOff; i++) {
      const vb_i = verbrauchAn(i);
      const bestandNachMorgen = i === 0 ? simBestand : simBestand - vb_i;

      if (prodTage[i]) {
        if (gesperrtWerte[i] !== undefined) {
          vorschlaege[i] = gesperrtWerte[i];
        } else if (manuelleWerte[i] !== undefined) {
          vorschlaege[i] = manuelleWerte[i];
        } else {
          const naechster = prodOffsets.find(o => o > i);
          const bis = naechster !== undefined ? naechster : zielOff;
          let futureBedarf = 0;   // 08.11.2026: kein fehlmengeOffen mehr, die Fehlmenge steckt in simBestand
          for (let j = i + 1; j <= bis; j++) futureBedarf += verbrauchAn(j);
          const verfuegbar = bestandNachMorgen;
          const fehlend = Math.max(0, futureBedarf - verfuegbar);
          vorschlaege[i] = fehlend > 0 ? Math.ceil(fehlend / batch) * batch : 0;
        }
      }

      const prod_i = prodTage[i] ? (vorschlaege[i] || 0) : 0;
      simBestand = bestandNachMorgen + prod_i;
    }
  }

  // ── Kette aufbauen ────────────────────────────────────────
  const kette = [];
  let bestand = startBestand - fehlmengeAbs;
  let gesamtVerbrauch = 0;
  let gesamtProduktion = 0;

  for (let i = 0; i <= zielOff; i++) {
    const bosIdx = bosWochentag(heute, i);
    const gedeckt = frosterFertig && i === 1;
    const typ = tagesTypen[i] || 'normal';
    const vb_i = verbrauchAn(i);
    const prod_i = prodTage[i] ? (vorschlaege[i] || 0) : 0;

    // 1. Verbrauch abziehen
    const bestandNachMorgen = i === 0 ? bestand : bestand - vb_i;
    const istLuecke = i > 0 && bestandNachMorgen < 0;

    // 3. Produktion addieren (NACH der Prüfung — nie vorher!)
    bestand = bestandNachMorgen + prod_i;

    // 2. Warnung — schaut voraus: deckt der Endstand den Bedarf von MORGEN?
    const morgenBedarf = (i < zielOff) ? verbrauchAn(i + 1) : 0;
    const istKnapp = !istLuecke && i > 0 && i < zielOff && bestand < morgenBedarf;
    const warnung = istLuecke ? 'luecke' : (istKnapp ? 'knapp' : null);

    if (i > 0 && !gedeckt) gesamtVerbrauch += vb_i;
    gesamtProduktion += prod_i;

    const d = new Date(heute);
    d.setDate(heute.getDate() + i);

    const zeile = {
      offset: i,
      datum: d,
      bosIdx,
      tagKurz: WT_KURZ[bosIdx],
      tagLang: WT_LANG[bosIdx],
      istHeute: i === 0,
      istSonntag: bosIdx === 6,
      gedecktDurchFroster: gedeckt,
      tagTyp: typ,
      istZu: typ === 'zu',
      istHamster: typ.indexOf('hamster_') === 0,
      verbrauch: vb_i,
      produktion: prod_i,
      bestandNachMorgen,
      bestand,
      prodTag: !!prodTage[i],
      istGesperrt: gesperrtWerte[i] !== undefined,
      istManuell: gesperrtWerte[i] === undefined && manuelleWerte[i] !== undefined,
      vorschlag: vorschlaege[i] ?? 0,
      warnung
    };
    if (mitZusatz) zeile.zusatz = zusatzAn(i);   // NEU 08.11.2026: Bestellmenge des Tages (steckt in verbrauch)
    if (mitAus) zeile.istAus = ausTage[i] === true;   // NEU 10.12.2026
    kette.push(zeile);
  }

  const warnungen = kette
    .filter(t => t.warnung)
    .map(t => ({
      typ: t.warnung,
      tag: t.tagLang,
      datum: pad2(t.datum.getDate()) + '.' + pad2(t.datum.getMonth() + 1) + '.',
      delta: t.bestandNachMorgen
    }));

  return {
    kette,
    vorschlaege,
    gesamtVerbrauch,
    gesamtProduktion,
    endlager: bestand,
    warnungen,
    istOk: warnungen.length === 0
  };
}

// ============================================================
// ASYNC-HILFE: Tagestypen aus bos_zeitkontext.js auflösen
// Ruft ausschließlich die dokumentierte Schnittstelle
// bos_zeitkontext.js → status(db, datumStr) auf (BOS_ZEITKONTEXT_DOKU.md §3).
// Baut daraus { offset: 'normal'|'zu'|'hamster_N' } für berechne().
// UNGETESTET gegen die echte bos_zeitkontext.js-Datei — nur gegen deren
// Doku gebaut. Bitte beim ersten echten Einsatz gegenprüfen.
// ============================================================
async function ermittleTagesTypen(db, heute, zielOff) {
  const typen = {};
  if (!window.BOS_ZEITKONTEXT || typeof window.BOS_ZEITKONTEXT.status !== 'function') {
    console.warn('[BOS_KETTE] BOS_ZEITKONTEXT nicht geladen — alle Tage gelten als "normal"');
    return typen;
  }
  for (let i = 0; i <= zielOff; i++) {
    const d = new Date(heute);
    d.setDate(heute.getDate() + i);
    const datumStr = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    try {
      const s = await window.BOS_ZEITKONTEXT.status(db, datumStr);
      if (!s.offen) typen[i] = 'zu';
      else if (s.hamsterStufe > 0) typen[i] = 'hamster_' + s.hamsterStufe;
      else typen[i] = 'normal';
    } catch (e) {
      console.warn('[BOS_KETTE] Zeitkontext-Abfrage fehlgeschlagen für', datumStr, e);
      typen[i] = 'normal';
    }
  }
  return typen;
}

/**
 * Komfort-Wrapper: löst tagesTypen automatisch auf und ruft dann berechne().
 * inp entspricht berechne(), nur ohne tagesTypen — die werden hier ermittelt.
 * Braucht zusätzlich inp.db (Firestore-Instanz).
 */
async function berechneMitZeitkontext(inp) {
  const tagesTypen = await ermittleTagesTypen(inp.db, inp.heute, inp.zielOff);
  return berechne(Object.assign({}, inp, { tagesTypen }));
}

// ============================================================
// NEU 13.12.2026 — STRENGE Fassung von ermittleTagesTypen() (#210, Teil Rechner).
// Gleiche Form { offset: 'zu'|'hamster_N'|'normal' } für JEDEN Offset 0…zielOff,
// aber: liest über BOS_ZEITKONTEXT.statusBereich() und WIRFT jeden Lesefehler
// weiter (Fehlerform von statusBereich: .meldung, .code, .original, .art).
// Kein Rückfall auf 'normal' — wer rechnen will, entscheidet beim Aufrufer
// sichtbar, was dann gilt. ermittleTagesTypen() oben bleibt unverändert.
// Fenster über STATUS_BEREICH_MAX_TAGE (62): in Stücken zu höchstens 62 Tagen,
// nacheinander, jedes streng. Datum lokal wie oben, nie toISOString().
// ============================================================
async function ermittleTagesTypenStreng(db, heute, zielOff) {
  const Z = window.BOS_ZEITKONTEXT;
  if (!Z || typeof Z.statusBereich !== 'function') {
    const e = new Error('bos_zeitkontext.js veraltet — Seite neu laden');
    e.art = 'veraltet'; e.meldung = e.message; e.code = 'veraltet'; e.original = '';
    throw e;
  }
  const typen = {};
  if (!(zielOff >= 0)) return typen;                       // wie ermittleTagesTypen: Schleife läuft dann nicht
  const letzter = Math.floor(zielOff);
  const stueck = Z.STATUS_BEREICH_MAX_TAGE || 62;
  function datumAn(i) {                                     // wörtlich wie ermittleTagesTypen
    const d = new Date(heute);
    d.setDate(heute.getDate() + i);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  for (let von = 0; von <= letzter; von += stueck) {
    const bis = Math.min(von + stueck - 1, letzter);
    const bereich = await Z.statusBereich(db, datumAn(von), datumAn(bis));   // wirft — bewusst kein catch
    for (let i = von; i <= bis; i++) {
      const s = bereich && bereich[datumAn(i)];
      if (!s) {
        const e = new Error('Tag ' + datumAn(i) + ' fehlt in der Antwort');
        e.art = 'fehler'; e.meldung = e.message; e.code = 'fehler'; e.original = '';
        throw e;
      }
      if (!s.offen) typen[i] = 'zu';                        // Zuordnung wörtlich wie ermittleTagesTypen
      else if (s.hamsterStufe > 0) typen[i] = 'hamster_' + s.hamsterStufe;
      else typen[i] = 'normal';
    }
  }
  return typen;
}

window.BOS_KETTE = {
  berechne,
  ermittleTagesTypen,
  berechneMitZeitkontext,
  // NEU 08.11.2026: Fähigkeiten dieser Fassung. Fehlt `kann.zusatzBedarf`,
  // ist eine alte Kette aus dem Zwischenspeicher geladen — die würde
  // Bestellungen still ignorieren. Die Stationen brechen dann sichtbar ab.
  // NEU 10.12.2026: ausTage — ohne es würde „gibt's nicht“ still ignoriert.
  kann: { zusatzBedarf: true, ausTage: true }
};
// NEU 13.12.2026 (#210): strenge Tagestypen. Bewusst NACH dem Objekt gesetzt, damit
// das Export-Objekt oben bytegleich bleibt. Fehlt kann.tagesTypenStreng, ist eine
// alte Kette aus dem Zwischenspeicher geladen — Aufrufer behandeln das wie einen Lesefehler.
window.BOS_KETTE.ermittleTagesTypenStreng = ermittleTagesTypenStreng;
window.BOS_KETTE.kann.tagesTypenStreng = true;

})();
