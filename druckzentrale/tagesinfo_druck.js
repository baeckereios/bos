/* ================================================================
   BäckereiOS · Druckzentrale — Aushang „Tagesinfo“ (Backstube und Verkauf)
   ================================================================
   Einbindung (nach bos_firebase_config.js; Reihenfolge wichtig):
     <script src="../bos_zeitkontext_referenz.js"></script>   Feiertage/Ferien (Rückfall „Datei“)
     <script src="../bos_firebase_config.js"></script>
     <script src="../bos_zeitkontext.js"></script>            statusBereich() — seit 13.12.2026
     <script src="../bos_produkte.js"></script>               Produktnamen (Rufname)
     <script src="../bos_produkte_anlegen.js"></script>       KATEGORIEN wie im Produkt-Konfigurator
     <script src="../bos_produkte_aus.js"></script>           Sperren „gibt's nicht“
     <script src="../bos_druck.js"></script>                  ab v0.4 (Zettel-Form)
     <script src="tagesinfo_druck.js"></script>
   Lädt OHNE die Seite tagesinfo.html — die Sammeldruck-Seite (#190) bindet genau diese Dateien ein
   und hat damit beide Zettel in ihrer Liste.

   Stellt bereit: window.BOS_TAGESINFO_DRUCK (in Node: module.exports, nur der reine Teil + Lader)
   Meldet ZWEI Zettel an (ein Baustein, ein Schalter „fassung“):
     tagesinfo_backstube · „Tagesinfo Backstube“  geschlossen (mit Grund), Hamster (Bezug zum Samstag), „gibt's nicht“
     tagesinfo_verkauf   · „Tagesinfo Verkauf“    geschlossen (mit Grund), „gibt's nicht“ — kein Wort von Hamster

   Welche Tage (Anweisung KC 13.12.2026, 07:09, §2.2):
     Besonderer Tag = geschlossen ODER Hamster > 0 (nur Backstube) ODER mindestens ein Produkt gesperrt.
                      Ferien allein machen keinen Tag besonders.
     Block          = besondere Tage, zwischen denen höchstens 2 normale Tage liegen.
     Standard       = der nächste Block ab heute (auch für baue() ohne Angaben / Sammeldruck). Liegt heute
                      in einem Block, gilt dieser — ab heute (Vergangenes wird nicht gelesen und nicht gedruckt).
     Gedruckt       = nur die besonderen Tage; normale Tage zwischen zwei besonderen als EINE Zeile „normal“.
     Kein besonderer Tag in den nächsten 62 Tagen: datenStand → { vorhanden: false, grund: KEINE }.

   Daten (§2.3) — keine eigene Lesart:
     Öffnung/Grund/Hamster  BOS_ZEITKONTEXT.statusBereich(db, von, bis)   je Fenster (≤ 62 Tage) eine Abfrage
     Sperren                BOS_PRODUKTE_AUS.ladeBereich(db, von, bis)     je Fenster eine Abfrage
     Produktnamen           BOS_PRODUKTE.lade({ sicht: 'aktive' }) + BOS_PRODUKTE_ANLEGEN.KATEGORIEN (wie der Editor)
     Hamster-Text           ../bos_hamster_config.json (fetch, cache: 'no-store', wie der Editor), nur Backstube und nur bei Hamster
                            im Zeitraum. Nicht ladbar → trotzdem drucken, Text „Hamster-Stufe n“, Hinweis nur auf der Seite (F2).
   Fehlerweg STRENG: Kann eines davon nicht gelesen werden (auch kaputte Sperr-Dokumente), wird NICHT gedruckt.
   baue() lehnt mit dem Grund ab (Code + Meldung), datenStand() nennt ihn. Nie ein leerer oder Standard-Zettel.

   Datum immer lokal gebildet, nie über toISOString() (UTC-Falle).
   Doku: druckzentrale/DRUCKZENTRALE_DOKU.md §3b · Bau-Doku:
   zeitkontext/_protokolle/SESSION_2026-12-09_PRODUKTE_JE_TAG_AUS_BAU.md Teil D

   2026-12-13 · 08:25 · v1.2 · F3 (Prüfung KC 08:13): Hamster-Text bei faktor_samstag mit derselben Regel wie die
     Rechnung (parseFloat(faktor) || 1.5, bos_hamster.js Z. 173–174) — Faktor fehlt / 0 / Text „1.3“ wie an der Station.
   2026-12-13 · 08:05 · v1.1 · F2 (Prüfung KC 07:55, Ulf 07:52): Kopfzeile nur noch für normale Randtage eines selbst
     gewählten Zeitraums und mit genau diesen Tagen (beim Block keine); Hamster als Bezug zum Samstag aus
     bos_hamster_config.json (modus/faktor/emoji) statt „Hamster-Stufe n“; Datei nicht ladbar → Stufe + Hinweis auf der Seite.
   2026-12-13 · 07:45 · v1 · Erstfassung (Stufe 3 „gibt's nicht“, Anweisung KC 13.12. 07:09; Ulf 07:06)
   ================================================================ */
(function (global) {
  'use strict';

  var FASSUNGEN = {
    backstube: { id: 'tagesinfo_backstube', name: 'Tagesinfo Backstube', hamster: true },
    verkauf: { id: 'tagesinfo_verkauf', name: 'Tagesinfo Verkauf', hamster: false }
  };
  var FENSTER_TAGE = 62;          // Obergrenze von statusBereich (eine Abfrage je Fenster)
  var SUCHE_TAGE = 62;            // so weit sucht „nächster Block“ nach dem nächsten besonderen Tag
  var LUECKE_MAX = 2;             // höchstens so viele normale Tage zwischen zwei Tagen eines Blocks
  var ZEITRAUM_MAX = 62;          // „Zeitraum selbst wählen“: höchstens so viele Tage
  var OHNE_KAT = 'Ohne Kategorie';
  var WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  var WT_LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  /* i18n (Checkliste §6) — erscheinen auf dem Zettel, auf der Seite und im Sammeldruck */
  var I18N_DE = {
    keine: 'Keine besonderen Tage in den nächsten Wochen',
    kein_weiterer: 'Kein weiterer Block in den {n} Tagen nach {datum}',
    kein_voriger: 'Kein früherer Block ab heute',
    kein_im_zeitraum: 'Im Zeitraum {zeitraum} gibt es keinen besonderen Tag',
    nicht_pruefbar: 'Nicht prüfbar: {grund}',
    host_zk: 'bos_zeitkontext.js ist nicht aktuell (statusBereich fehlt) — Seite neu laden (neue Fassung noch nicht online?)',
    host_aus: 'bos_produkte_aus.js ist nicht geladen — Seite neu laden.',
    host_produkte: 'bos_produkte.js ist nicht geladen — Produktnamen fehlen.',
    host_druck: 'bos_druck.js (ab v0.4) ist nicht geladen.',
    kein_firebase: 'Die Datenbank ist nicht geladen (window.db / BOS_AUTH_READY fehlt).',
    produkte_fehler: 'Produktliste konnte nicht geladen werden: {grund}',
    sperren_warnung: 'Sperren nicht eindeutig lesbar, darum kein Aushang: {grund}',
    zeitraum_falsch: 'Zeitraum ungültig: „von“ und „bis“ als Datum, „von“ nicht nach „bis“.',
    zeitraum_gross: 'Zeitraum zu groß: höchstens {n} Tage.',
    fassung_falsch: 'Unbekannte Fassung „{f}“ (backstube oder verkauf).',
    zu_backstube: 'Backstube zu — nichts backen',
    zu_verkauf: 'geschlossen',
    hamster: 'Hamster-Stufe {n}',
    hamster_mittel: 'zwischen normalem Tag und Samstag',
    hamster_samstag: 'wie ein Samstag',
    hamster_plus: 'Samstag + {p} %',
    hamster_minus: 'Samstag − {p} %',
    hamster_hinweis: 'Hamster-Texte nur als Stufe — bos_hamster_config.json nicht geladen: {grund}',
    hamster_datei: 'Datei ohne „stufen“',
    gibts_nicht: 'Gibt\'s an diesem Tag nicht:',
    normal: 'normal',
    unbekannt: 'unbekanntes Produkt ({key})',
    kopfzeile: 'Nur Tage mit Besonderem. Ebenfalls normal: {tage}.',
    und: ' und ',
    titel: '{name} · {zeitraum}'
  };
  function t(k, w) {
    var s = I18N_DE[k]; if (s === undefined) s = k;
    Object.keys(w || {}).forEach(function (x) { s = s.split('{' + x + '}').join(String(w[x])); });
    return s;
  }
  function fehler(code, text, extra) {
    var e = new Error(text); e.code = code;
    if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
    return e;
  }
  function roh(err) { return (err && err.code ? err.code + ' — ' : '') + ((err && err.message) || String(err)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- Datum (lokal) ---------- */
  function zwei(n) { return (n < 10 ? '0' : '') + n; }
  function datumStr(d) { return d.getFullYear() + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate()); }
  function heute() { return datumStr(new Date()); }
  function istDatum(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var x = s.split('-').map(Number), d = new Date(x[0], x[1] - 1, x[2]);
    return d.getFullYear() === x[0] && d.getMonth() === x[1] - 1 && d.getDate() === x[2];
  }
  function plusTage(s, n) { var x = s.split('-').map(Number); return datumStr(new Date(x[0], x[1] - 1, x[2] + n)); }
  function tageZwischen(a, b) {   // ganze Kalendertage von a bis b
    var x = a.split('-').map(Number), y = b.split('-').map(Number);
    return Math.round((Date.UTC(y[0], y[1] - 1, y[2]) - Date.UTC(x[0], x[1] - 1, x[2])) / 86400000);
  }
  function wochentag(s) { var x = s.split('-').map(Number); return new Date(x[0], x[1] - 1, x[2]).getDay(); }
  function kurz(s) { return WT[wochentag(s)] + ' ' + s.slice(8, 10) + '.' + s.slice(5, 7) + '.'; }                      // Do 24.12.
  function lang(s) { return WT_LANG[wochentag(s)] + ', ' + s.slice(8, 10) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4); } // Donnerstag, 24.12.2026
  function zeitraumText(von, bis) {   // 23.–27.12.2026 · 28.12.2026–03.01.2027 · 30.11.–06.12.2026 · 24.12.2026
    if (von === bis) return von.slice(8, 10) + '.' + von.slice(5, 7) + '.' + von.slice(0, 4);
    var tv = von.slice(8, 10) + '.', mv = von.slice(5, 7) + '.', tb = bis.slice(8, 10) + '.', mb = bis.slice(5, 7) + '.';
    if (von.slice(0, 4) !== bis.slice(0, 4)) return tv + mv + von.slice(0, 4) + '–' + tb + mb + bis.slice(0, 4);
    if (mv !== mb) return tv + mv + '–' + tb + mb + bis.slice(0, 4);
    return tv + '–' + tb + mb + bis.slice(0, 4);
  }
  function fassungVon(f) {
    var F = FASSUNGEN[f];
    if (!F) throw fehler('tagesinfo/fassung', t('fassung_falsch', { f: f }));
    return F;
  }

  /* ================================================================
     REINER TEIL (ohne Datenbank, in Node geprüft)
     tag = { datum, stand: { offen, grund, hamsterStufe, quelle }, aus: [legacyKey …] }
     ================================================================ */
  function istBesonders(tag, fassung) {
    var F = fassungVon(fassung);
    if (!tag || !tag.stand) return false;
    if (tag.stand.offen === false) return true;
    if (F.hamster && tag.stand.hamsterStufe > 0) return true;
    return !!(tag.aus && tag.aus.length);
  }
  /* Blöcke aus den besonderen Tagen einer lückenlosen, sortierten Tagesliste. */
  function bloecke(tage, fassung) {
    var aus = [], akt = null;
    tage.forEach(function (tg) {
      if (!istBesonders(tg, fassung)) return;
      if (akt && tageZwischen(akt.bis, tg.datum) - 1 <= LUECKE_MAX) { akt.bis = tg.datum; akt.besondere.push(tg.datum); }
      else { akt = { von: tg.datum, bis: tg.datum, besondere: [tg.datum] }; aus.push(akt); }
    });
    return aus;
  }
  /* Zeilen des Zettels für von..bis: besondere Tage einzeln, normale Läufe ZWISCHEN zwei besonderen als eine Zeile. */
  /* Normale Tage am Rand von von..bis (vor dem ersten / nach dem letzten besonderen Tag) — die stehen in keiner
     Zwischenzeile. Beim Block immer leer; nur bei „Zeitraum selbst wählen“ möglich (F2). → [{ von, bis }] */
  function randTage(tage, von, bis, fassung) {
    var im = tage.filter(function (tg) { return tg.datum >= von && tg.datum <= bis; });
    var b = im.map(function (tg) { return istBesonders(tg, fassung); });
    var erster = b.indexOf(true), letzter = b.lastIndexOf(true), aus = [];
    if (erster < 0) return im.length ? [{ von: im[0].datum, bis: im[im.length - 1].datum }] : [];
    if (erster > 0) aus.push({ von: im[0].datum, bis: im[erster - 1].datum });
    if (letzter < im.length - 1) aus.push({ von: im[letzter + 1].datum, bis: im[im.length - 1].datum });
    return aus;
  }
  function zeilen(tage, von, bis, fassung) {
    var im = tage.filter(function (tg) { return tg.datum >= von && tg.datum <= bis; });
    var erg = [], lauf = [], schonBesonders = false;
    im.forEach(function (tg) {
      if (istBesonders(tg, fassung)) {
        if (lauf.length && schonBesonders) erg.push({ art: 'normal', von: lauf[0], bis: lauf[lauf.length - 1] });
        lauf = [];
        erg.push({ art: 'tag', tag: tg });
        schonBesonders = true;
      } else lauf.push(tg.datum);
    });
    return erg;
  }
  /* Produkte eines Tages nach Kategorie (Reihenfolge der KATEGORIEN, darin die der Produktliste).
     Unbekannte Schlüssel: „unbekanntes Produkt (Schlüssel)“ — nie still weggelassen. */
  function gruppiere(ausListe, produkte, kategorien) {
    var nachKey = {};
    (produkte || []).forEach(function (p, i) { if (p && p.legacyKey) nachKey[p.legacyKey] = { p: p, i: i }; });
    var kats = (kategorien || []).slice(), gruppen = {}, unbekannt = [];
    (ausListe || []).forEach(function (key) {
      var e = nachKey[key];
      if (!e) { unbekannt.push(t('unbekannt', { key: key })); return; }
      var k = kats.indexOf(e.p.kategorie) >= 0 ? e.p.kategorie : OHNE_KAT;
      (gruppen[k] = gruppen[k] || []).push(e);
    });
    if (gruppen[OHNE_KAT]) kats.push(OHNE_KAT);
    var aus = kats.filter(function (k) { return gruppen[k]; }).map(function (k) {
      return { kategorie: k, namen: gruppen[k].sort(function (a, b) { return a.i - b.i; }).map(function (e) { return String(e.p.name || e.p.legacyKey); }) };
    });
    if (unbekannt.length) aus.push({ kategorie: OHNE_KAT + ' (nicht mehr in der Produktliste)', namen: unbekannt.sort() });
    return aus;
  }
  /* Hamster-Text aus bos_hamster_config.json (F2, KC 07:55): Bezug zum Samstag statt „Stufe n“.
     config = geparste Datei oder null. Keine erfundene Prozentzahl für mittelwert_samstag. */
  function hamsterText(n, config) {
    var stufe = config && config.stufen && config.stufen['hamster_' + n];
    var ersatz = ''; for (var i = 0; i < n; i++) ersatz += '🐹';
    var emoji = stufe && typeof stufe.emoji === 'string' && stufe.emoji ? stufe.emoji : ersatz;
    if (!stufe) return t('hamster', { n: n }) + ' ' + emoji;
    var text = '';
    if (stufe.modus === 'mittelwert_samstag') text = t('hamster_mittel');
    else if (stufe.modus === 'samstag') text = t('hamster_samstag');
    else if (stufe.modus === 'faktor_samstag') {
      /* F3: DIESELBE Regel wie die Rechnung — bos_hamster.js berechne() Z. 173–174:
         satNeed * (parseFloat(s.faktor) || 1.5). Fehlt der Faktor, ist er 0 (im Editor geleert) oder Text
         („1.3“), rechnet die Station so — und so steht es auf dem Zettel. Der Rückfall 1,5 ist KEINE eigene
         Zahl dieser Datei, sondern die der Rechnung; test_tagesinfo.js Teil 7 liest ihn aus bos_hamster.js
         und vergleicht jeden Text mit berechne() — laufen die beiden je auseinander, wird der Test rot. */
      var f = parseFloat(stufe.faktor) || HAMSTER_FAKTOR_RUECKFALL;
      var p = Math.round((f - 1) * 100);
      text = p === 0 ? t('hamster_samstag') : p > 0 ? t('hamster_plus', { p: p }) : t('hamster_minus', { p: -p });
    } else if (typeof stufe.bezeichnung === 'string' && stufe.bezeichnung.trim()) text = stufe.bezeichnung.trim();
    return text ? emoji + ' ' + text : t('hamster', { n: n }) + ' ' + emoji;
  }
  var HAMSTER_FAKTOR_RUECKFALL = 1.5;   // = bos_hamster.js berechne(), faktor_samstag (Z. 174) — siehe oben, geprüft
  function kopfText(raender) {
    if (!raender.length) return '';
    return t('kopfzeile', { tage: raender.map(function (r) { return r.von === r.bis ? kurz(r.von) : kurz(r.von) + '–' + kurz(r.bis); }).join(t('und')) });
  }

  function cssFuer(F) {
    var k = '.bos-zettel-' + F.id;
    return [
      k + ' .ti-kopf { font-size: 9.5pt; color: #444; margin: 0 0 3mm; }',
      k + ' .ti-tag { border: 1.5px solid #000; border-radius: 2mm; padding: 2.2mm 3.5mm; margin: 0 0 2.6mm; page-break-inside: avoid; break-inside: avoid; }',
      k + ' .ti-tag.ti-zu { background: #e6e6e6; border-color: #777; }',
      k + ' .ti-datum { font-family: "Fraunces", serif; font-weight: 900; font-size: 13.5pt; line-height: 1.2; }',
      k + ' .ti-status { font-weight: 700; font-size: 11.5pt; line-height: 1.3; }',
      k + ' .ti-grund { font-weight: 400; color: #333; }',
      k + ' .ti-hamster { display: inline-block; border: 1px solid #000; border-radius: 1.5mm; padding: 0 2mm; margin-left: 2mm; font-size: 10.5pt; }',
      k + ' .ti-aus-titel { font-size: 10pt; font-weight: 700; margin-top: 1.2mm; }',
      k + ' .ti-kat { font-size: 10.5pt; line-height: 1.4; margin-left: 3mm; }',
      k + ' .ti-kat b { font-family: "Barlow Condensed", sans-serif; text-transform: uppercase; letter-spacing: .04em; font-size: 9.5pt; }',
      k + ' .ti-normal { font-size: 10pt; color: #555; margin: 0 0 2.6mm 3.5mm; }'
    ].join('\n');
  }
  /* Druck-Optionen für bos_druck.js aus fertigen Daten. daten = { tage, von, bis, produkte, kategorien } */
  function optionenAus(daten, fassung) {
    var F = fassungVon(fassung);
    var z = zeilen(daten.tage, daten.von, daten.bis, fassung);
    var teile = ['<div class="bos-zettel-' + F.id + '">'];
    var kopf = kopfText(randTage(daten.tage, daten.von, daten.bis, fassung));   /* F2: nur Randtage, beim Block nie */
    if (kopf) teile.push('<div class="ti-kopf">' + esc(kopf) + '</div>');
    z.forEach(function (zl) {
      if (zl.art === 'normal') {
        teile.push('<div class="ti-normal">' + esc(zl.von === zl.bis ? kurz(zl.von) : kurz(zl.von) + '–' + kurz(zl.bis)) + ': ' + esc(t('normal')) + '</div>');
        return;
      }
      var tg = zl.tag, st = tg.stand, zu = st.offen === false;
      var grund = st.grund ? String(st.grund) : '';
      var h = '<div class="ti-tag' + (zu ? ' ti-zu' : '') + '" data-datum="' + tg.datum + '">';
      h += '<div class="ti-datum">' + esc(lang(tg.datum)) + '</div>';
      if (zu) {
        h += '<div class="ti-status">' + esc(F.hamster ? t('zu_backstube') : t('zu_verkauf')) + (grund ? ' <span class="ti-grund">· ' + esc(grund) + '</span>' : '') + '</div>';
      } else {
        var statusTeile = [];
        if (grund) statusTeile.push('<span class="ti-grund">' + esc(grund) + '</span>');
        if (F.hamster && st.hamsterStufe > 0) statusTeile.push('<span class="ti-hamster">' + esc(hamsterText(st.hamsterStufe, daten.hamsterConfig)) + '</span>');
        if (statusTeile.length) h += '<div class="ti-status">' + statusTeile.join(' ') + '</div>';
        if (tg.aus && tg.aus.length) {
          h += '<div class="ti-aus-titel">' + esc(t('gibts_nicht')) + '</div>';
          gruppiere(tg.aus, daten.produkte, daten.kategorien).forEach(function (g) {
            h += '<div class="ti-kat"><b>' + esc(g.kategorie) + ':</b> ' + g.namen.map(esc).join(', ') + '</div>';
          });
        }
      }
      teile.push(h + '</div>');
    });
    teile.push('</div>');
    return {
      inhaltHTML: teile.join(''),
      appName: 'Tagesinfo',
      titel: esc(t('titel', { name: F.name, zeitraum: zeitraumText(daten.von, daten.bis) })),
      extraCSS: cssFuer(F),
      dateiname: F.name,
      ausrichtung: 'portrait',
      /* nicht für bos_druck.js — für die Seite: */
      tagesinfo: { fassung: fassung, id: F.id, von: daten.von, bis: daten.bis, anzahl: z.filter(function (x) { return x.art === 'tag'; }).length,
        pdfName: daten.von + ' ' + F.name }
    };
  }

  /* ================================================================
     LADER — liest in Fenstern (≤ 62 Tage), merkt sich, was gelesen ist.
     Wirft bei jedem Lesefehler. Ein Lader je Ansicht/Aufruf (frisch lesen = neuer Lader).
     ================================================================ */
  function neuerLader(umgebung) {
    var U = umgebung || global;
    var tage = {};          // datum → { datum, stand, aus }
    var fenster = 0;        // gelesene Fenster (je Fenster genau zwei Abfragen: Tage + Sperren)
    function hosts() {
      if (!U.db || !U.BOS_AUTH_READY) throw fehler('tagesinfo/firebase', t('kein_firebase'));
      var Z = U.BOS_ZEITKONTEXT, A = U.BOS_PRODUKTE_AUS;
      if (!Z || typeof Z.statusBereich !== 'function') throw fehler('tagesinfo/host-zeitkontext', t('host_zk'));
      if (!A || typeof A.ladeBereich !== 'function') throw fehler('tagesinfo/host-sperren', t('host_aus'));
      return { Z: Z, A: A };
    }
    async function ladeFenster(von, bis) {
      var H = hosts();
      await U.BOS_AUTH_READY;
      fenster++;
      var erg = await Promise.all([
        H.Z.statusBereich(U.db, von, bis).then(function (d) { return { d: d }; }, function (f) { return { f: f }; }),
        H.A.ladeBereich(U.db, von, bis).then(function (b) { return { b: b }; }, function (f) { return { f: f }; })
      ]);
      if (erg[0].f) { var f0 = erg[0].f; throw fehler(f0.code || 'tagesinfo/tage', H.Z.statusBereichFehlerText ? H.Z.statusBereichFehlerText(f0) : roh(f0), { original: f0 }); }
      if (erg[1].f) { var f1 = erg[1].f; throw fehler(f1.code || 'tagesinfo/sperren', H.A.fehlerText ? H.A.fehlerText(f1) : roh(f1), { original: f1 }); }
      if (erg[1].b.warnungen && erg[1].b.warnungen.length) throw fehler('tagesinfo/sperren-warnung', t('sperren_warnung', { grund: erg[1].b.warnungen.join(' ') }));
      var d = erg[0].d, b = erg[1].b, s = von;
      for (var i = 0; i <= tageZwischen(von, bis); i++) {
        if (!d[s]) throw fehler('tagesinfo/tage', 'Tage konnten nicht geladen werden: ' + s + ' fehlt in der Antwort.');
        tage[s] = { datum: s, stand: d[s], aus: (b.tage[s] || []).slice() };
        s = plusTage(s, 1);
      }
    }
    /* stellt sicher, dass von..bis gelesen ist. Fehlt ein Tag, wird ab ihm ein ganzes Fenster
       (FENSTER_TAGE, bis zum nächsten schon gelesenen Tag) gelesen — eine Abfrage je Art, auch wenn
       nur ein paar Tage gebraucht werden; so liest weiteres Blättern meist nichts neu. */
    async function sichere(von, bis) {
      var s = von;
      while (s <= bis) {
        if (tage[s]) { s = plusTage(s, 1); continue; }
        var e = s, n = 1;
        while (n < FENSTER_TAGE && !tage[plusTage(e, 1)]) { e = plusTage(e, 1); n++; }
        await ladeFenster(s, e);
        s = plusTage(e, 1);
      }
    }
    function liste(von, bis) {
      var aus = [], s = von;
      while (s <= bis) { if (!tage[s]) throw fehler('tagesinfo/intern', 'Tag ' + s + ' nicht gelesen.'); aus.push(tage[s]); s = plusTage(s, 1); }
      return aus;
    }
    /* Ab Datum a: Block um den ersten besonderen Tag in a … a+SUCHE_TAGE−1, vollständig nach hinten
       (lädt weiter, solange der nächste besondere Tag höchstens LUECKE_MAX normale Tage entfernt sein könnte). */
    async function blockAb(a, fassung) {
      fassungVon(fassung);
      var ende = plusTage(a, SUCHE_TAGE - 1);
      await sichere(a, ende);
      var erster = null, s = a;
      while (s <= ende) { if (istBesonders(tage[s], fassung)) { erster = s; break; } s = plusTage(s, 1); }
      if (!erster) return null;
      var letzter = erster, pruef = plusTage(erster, 1);
      for (;;) {
        var grenze = plusTage(letzter, LUECKE_MAX + 1);
        await sichere(pruef, grenze);
        var naechster = null, x = pruef;
        while (x <= grenze) { if (istBesonders(tage[x], fassung)) { naechster = x; break; } x = plusTage(x, 1); }
        if (!naechster) break;
        letzter = naechster; pruef = plusTage(naechster, 1);
      }
      return { von: erster, bis: letzter };
    }
    /* Rückwärts ab Datum b (einschließlich), nie vor „ab“ (heute): voriger Block. */
    async function blockBis(b, ab, fassung) {
      fassungVon(fassung);
      if (b < ab) return null;
      var start = tageZwischen(ab, b) + 1 > SUCHE_TAGE ? plusTage(b, -(SUCHE_TAGE - 1)) : ab;
      await sichere(start, b);
      var letzter = null, s = b;
      while (s >= start) { if (istBesonders(tage[s], fassung)) { letzter = s; break; } s = plusTage(s, -1); }
      if (!letzter) return null;
      var erster = letzter;
      for (;;) {
        var grenze = plusTage(erster, -(LUECKE_MAX + 1));
        if (grenze < ab) grenze = ab;
        if (grenze >= erster) break;
        await sichere(grenze, plusTage(erster, -1));
        var frueher = null, x = plusTage(erster, -1);
        while (x >= grenze) { if (istBesonders(tage[x], fassung)) { frueher = x; break; } x = plusTage(x, -1); }
        if (!frueher) break;
        erster = frueher;
      }
      return { von: erster, bis: letzter };
    }
    /* Block, der den ersten besonderen Tag ab a enthält — auch nach vorn vollständig (nie vor „ab“).
       Für den Wechsel Backstube ↔ Verkauf: der Verkauf-Block kann später beginnen als der der Backstube. */
    async function blockUm(a, ab, fassung) {
      var b = await blockAb(a, fassung);
      return b ? blockBis(b.bis, ab, fassung) : null;
    }
    return { sichere: sichere, liste: liste, blockAb: blockAb, blockBis: blockBis, blockUm: blockUm, fenster: function () { return fenster; }, gelesen: function () { return Object.keys(tage).length; } };
  }

  /* Produktnamen wie im Editor. Nur geladen, wenn im Zeitraum etwas gesperrt ist. */
  async function ladeProdukte(U) {
    var P = U.BOS_PRODUKTE;
    if (!P || typeof P.lade !== 'function') throw fehler('tagesinfo/host-produkte', t('host_produkte'));
    var e;
    try { e = await P.lade({ sicht: 'aktive' }); }
    catch (err) { throw fehler((err && err.code) || 'tagesinfo/produkte', t('produkte_fehler', { grund: (err && err.meldung) || (err && err.message) || String(err) }) + (err && err.original ? ' (' + err.original + ')' : ''), { original: err }); }
    var kats = U.BOS_PRODUKTE_ANLEGEN && U.BOS_PRODUKTE_ANLEGEN.KATEGORIEN ? U.BOS_PRODUKTE_ANLEGEN.KATEGORIEN.slice() : [];
    return { liste: (e && e.liste) || [], kategorien: kats, hinweis: P.hinweisText ? (P.hinweisText(e) || '') : '' };
  }

  /* bos_hamster_config.json wie der Editor (fetch, cache: 'no-store'). Adresse relativ zu DIESER Datei
     (druckzentrale/ → ../), damit auch eine Sammeldruck-Seite in einem anderen Ordner richtig liest.
     Wirft mit Grund; der Aufrufer druckt dann trotzdem (Stufe n) und zeigt den Hinweis nur auf der Seite. */
  var EIGENE_ADRESSE = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
  async function ladeHamsterConfig(U) {
    var f = U.fetch || global.fetch;
    if (typeof f !== 'function') throw new Error('fetch fehlt');
    var url = EIGENE_ADRESSE ? new URL('../bos_hamster_config.json', EIGENE_ADRESSE).href : '../bos_hamster_config.json';
    var res = await f.call(global, url, { cache: 'no-store' });
    if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
    var j = await res.json();
    if (!j || typeof j.stufen !== 'object' || !j.stufen) throw new Error(t('hamster_datei'));
    return j;
  }

  /* Daten für einen Zeitraum (oder den Standard-Block) — die eine Stelle für Seite, datenStand und baue.
     wahl: undefined | { von, bis } (selbst gewählt, ≤ ZEITRAUM_MAX) | { von, bis, block: true } (geblätterter Block)  ·  lader optional (die Seite behält ihren beim Blättern).
     opt.ohneProdukte: Produktliste nicht laden (nur für Prüfungen; datenStand lädt sie mit). */
  async function ladeDaten(fassung, wahl, lader, umgebung, opt) {
    var U = umgebung || global;
    opt = opt || {};
    fassungVon(fassung);
    var L = lader || neuerLader(U);
    var von, bis;
    if (wahl && (wahl.von || wahl.bis)) {
      if (!istDatum(wahl.von) || !istDatum(wahl.bis) || wahl.von > wahl.bis) throw fehler('tagesinfo/zeitraum', t('zeitraum_falsch'));
      if (!wahl.block && tageZwischen(wahl.von, wahl.bis) + 1 > ZEITRAUM_MAX) throw fehler('tagesinfo/zeitraum', t('zeitraum_gross', { n: ZEITRAUM_MAX }));
      von = wahl.von; bis = wahl.bis;
      await L.sichere(von, bis);
    } else {
      var blk = await L.blockAb(heute(), fassung);
      if (!blk) throw fehler('tagesinfo/keine', t('keine'));
      von = blk.von; bis = blk.bis;
    }
    var tage = L.liste(von, bis);
    var anzahl = tage.filter(function (tg) { return istBesonders(tg, fassung); }).length;
    if (!anzahl) throw fehler('tagesinfo/keine-im-zeitraum', t('kein_im_zeitraum', { zeitraum: zeitraumText(von, bis) }));
    var braucht = tage.some(function (tg) { return istBesonders(tg, fassung) && tg.stand.offen !== false && tg.aus.length; });
    var prod = braucht && !opt.ohneProdukte ? await ladeProdukte(U) : { liste: [], kategorien: [], hinweis: '' };
    var hamsterConfig = null, hamsterHinweis = '';
    if (FASSUNGEN[fassung].hamster && tage.some(function (tg) { return tg.stand.offen !== false && tg.stand.hamsterStufe > 0; })) {
      try { hamsterConfig = await ladeHamsterConfig(U); }
      catch (err) { hamsterHinweis = t('hamster_hinweis', { grund: (err && err.message) || String(err) }); }
    }
    return { tage: tage, von: von, bis: bis, anzahl: anzahl, produkte: prod.liste, kategorien: prod.kategorien, produkteHinweis: prod.hinweis, hamsterConfig: hamsterConfig, hamsterHinweis: hamsterHinweis, lader: L };
  }

  /* ---------- Zettel-Schnittstelle (bos_druck.js v0.4) ---------- */
  function datenStand(fassung) {
    return ladeDaten(fassung).then(function (d) {   /* auch die Produktliste: „vorhanden“ heißt „lässt sich drucken“ */
      return { vorhanden: true, stand: new Date(), anzahl: d.anzahl, von: d.von, bis: d.bis, hinweis: d.hamsterHinweis || undefined };
    }, function (err) {
      var eigen = err && (err.code === 'tagesinfo/keine');
      return { vorhanden: false, grund: eigen ? err.message : t('nicht_pruefbar', { grund: (err && err.message) || String(err) }) };
    });
  }
  function baue(fassung, wahl) {
    return ladeDaten(fassung, wahl).then(function (d) { return optionenAus(d, fassung); });
  }

  var api = {
    VERSION: '1.2',
    FASSUNGEN: FASSUNGEN, FENSTER_TAGE: FENSTER_TAGE, SUCHE_TAGE: SUCHE_TAGE, LUECKE_MAX: LUECKE_MAX, ZEITRAUM_MAX: ZEITRAUM_MAX,
    TEXTE: I18N_DE,
    HAMSTER_FAKTOR_RUECKFALL: HAMSTER_FAKTOR_RUECKFALL,
    rein: { istBesonders: istBesonders, bloecke: bloecke, zeilen: zeilen, randTage: randTage, hamsterText: hamsterText, kopfText: kopfText, gruppiere: gruppiere, optionenAus: optionenAus,
      plusTage: plusTage, tageZwischen: tageZwischen, zeitraumText: zeitraumText, kurz: kurz, lang: lang, istDatum: istDatum, datumStr: datumStr },
    neuerLader: neuerLader,
    ladeDaten: ladeDaten,
    heute: heute,
    datenStand: datenStand,
    baue: baue,
    angemeldet: [], fehler: ''
  };

  /* Anmeldung beider Zettel (nur im Browser mit bos_druck.js) */
  if (typeof global.document !== 'undefined') {
    try {
      var D = global.BOS_DRUCK;
      if (!D || !D.zettel || typeof D.zettel.anmelden !== 'function') throw new Error(t('host_druck'));
      Object.keys(FASSUNGEN).forEach(function (f) {
        var F = FASSUNGEN[f];
        if (!D.zettel.liste().some(function (z) { return z.id === F.id; })) {
          D.zettel.anmelden({ id: F.id, name: F.name, datenStand: function () { return datenStand(f); }, baue: function () { return baue(f); } });
        }
        api.angemeldet.push(F.id);
      });
    } catch (e) {
      api.fehler = (e && e.message) || String(e);
      console.error('[Tagesinfo] Zettel-Anmeldung fehlgeschlagen', e);
    }
  }
  global.BOS_TAGESINFO_DRUCK = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
