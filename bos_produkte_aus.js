/* ================================================================
   BäckereiOS · bos_produkte_aus.js — „gibt's an dem Tag nicht“
   ================================================================
   Stellt bereit: window.BOS_PRODUKTE_AUS

   Einbindung NACH bos_firebase_config.js (braucht window.db und
   window.BOS_AUTH_READY), vor dem seiteneigenen Code:

     <script src="../bos_firebase_config.js"></script>
     <script src="../bos_produkte_aus.js"></script>

   Zweck (Anweisung 09.12.2026 Fassung 4, Bauplan F3, Freigabe
   10.12.2026 00:35): Ulf sperrt im Tageskontext (global) einzelne
   Produkte für einzelne Tage. An so einem Tag gibt es das Produkt
   nicht: Bedarf 0, nichts dafür vorproduziert, kein Nachholen.
   Alle Rechner lesen die Sperren über DIESE Datei. Eine Mechanik.

   Speicherort: Sammlung bos_zeitkontext, ein Dokument je Datum,
   ID 'aus_JJJJ-MM-TT', Inhalt { aus: [legacyKey …], gesetztVon, ts }.
   NICHT im Tagesdokument 'JJJJ-MM-TT': bos_zeitkontext.js liest dort
   `offen: data.offen !== false` — ein Dokument nur mit Produktliste
   würde einen Feiertag öffnen. Die Regel der Sammlung (read hatKonto,
   write istPlanung) reicht, keine Regeländerung.

   Fehlervertrag (Anweisung §3): Kann die Sperrliste nicht gelesen
   werden, kommt NIE still „nichts gesperrt“ heraus. ladeBereich()
   wirft dann einen Fehler mit .art und .meldung. Eine Antwort aus dem
   Zwischenspeicher gilt als Fehler (sie kann eine neue Sperre noch
   nicht kennen) — gleiche Regel wie bos_produkte.js.

   Aufruf:
     const b = await BOS_PRODUKTE_AUS.ladeBereich(db, '2026-12-09', '2026-12-27');
     b.tage       { '2026-12-24': ['weizen', …], … }  nur Tage mit Sperren
     b.von, b.bis die gelesenen Grenzen
     b.warnungen  Auffälligkeiten (kaputte Dokumente) als Texte
     b.voll       nur mit opt.limit: true, wenn die Grenze erreicht wurde
                  (dann gilt der Bereich nur bis zum letzten gelesenen Tag)

     BOS_PRODUKTE_AUS.istAus(b, 'weizen', '2026-12-24')      → true/false
     BOS_PRODUKTE_AUS.ausTageFuer(b, 'weizen', heute, 17)     → { 3: true }
         heute als 'JJJJ-MM-TT' oder Date — das „heute“ DES AUFRUFERS
         (plan_pruefung.js rechnet einmal mit gestern als heute).
     BOS_PRODUKTE_AUS.ausAm(b, '2026-12-24')                  → ['weizen', …]
     BOS_PRODUKTE_AUS.produkteAm(b, liste, '2026-12-24')      → liste ohne Gesperrte
     await BOS_PRODUKTE_AUS.setze(db, '2026-12-24', ['weizen'], 'backstube02')
     BOS_PRODUKTE_AUS.fehlerText(err) → „Sperren konnten nicht geladen werden: …“

   Datum immer lokal gebildet, nie über toISOString() (UTC-Falle).
   ================================================================
   KOPF-HISTORIE
   v0.1 10.12.2026 — neu (Stufe 1 „Produkte je Tag gibt's nicht“).
   ================================================================ */
(function (global) {
  'use strict';

  var COLLECTION = 'bos_zeitkontext';
  var PREFIX = 'aus_';
  var DATUM_RE = /^\d{4}-\d{2}-\d{2}$/;
  var ZEITLIMIT_MS = 10000;

  var TEXTE = {
    kein_netz: 'Keine Verbindung zur Datenbank.',
    zeitlimit: 'Die Datenbank hat nicht rechtzeitig geantwortet.',
    keine_berechtigung: 'Keine Berechtigung, die Sperren zu lesen bzw. zu speichern.',
    kontingent: 'Das Tageskontingent der Datenbank ist aufgebraucht.',
    eingabe: 'Ungültige Eingabe.',
    fehler: 'Unbekannter Fehler der Datenbank.'
  };

  /* ---------- Datum (lokal) ---------- */
  function zwei(n) { return (n < 10 ? '0' : '') + n; }
  function datumStr(d) { return d.getFullYear() + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate()); }
  function istDatum(s) {
    if (typeof s !== 'string' || !DATUM_RE.test(s)) return false;
    var t = s.split('-').map(Number);
    var d = new Date(t[0], t[1] - 1, t[2]);
    return d.getFullYear() === t[0] && d.getMonth() === t[1] - 1 && d.getDate() === t[2];
  }
  function alsDatumStr(x) {
    if (x instanceof Date && !isNaN(x)) return datumStr(x);
    if (istDatum(x)) return x;
    return null;
  }
  function plusTage(s, n) {
    var t = s.split('-').map(Number);
    return datumStr(new Date(t[0], t[1] - 1, t[2] + n));   // Mittag unnötig: nur Kalendertage, lokal
  }
  function docId(datum) {
    var s = alsDatumStr(datum);
    if (!s) throw fehler('eingabe', TEXTE.eingabe + ' Datum: ' + String(datum));
    return PREFIX + s;
  }

  /* ---------- Fehler ---------- */
  function fehler(art, meldung, original) {
    var e = new Error(meldung);
    e.art = art;
    e.meldung = meldung;
    e.original = original ? ((original.code ? original.code + ' — ' : '') + (original.message || String(original))) : '';
    e.code = original && original.code ? original.code : art;
    return e;
  }
  function artAus(err) {
    var c = (err && err.code) || '';
    if (c === 'zeitlimit') return 'zeitlimit';
    if (c === 'unavailable') return 'kein_netz';
    if (c === 'resource-exhausted') return 'kontingent';
    if (c === 'permission-denied') return 'keine_berechtigung';
    if (/offline/i.test((err && err.message) || '')) return 'kein_netz';
    return 'fehler';
  }
  function uebersetze(err) {
    if (err && err.art && err.meldung) return err;          // schon unserer
    var art = artAus(err);
    return fehler(art, TEXTE[art], err);
  }
  function mitZeitlimit(promise, ms) {
    var timer;
    var zeit = new Promise(function (_, reject) {
      timer = setTimeout(function () { var e = new Error('Zeitlimit ' + (ms / 1000) + ' s überschritten'); e.code = 'zeitlimit'; reject(e); }, ms);
    });
    return Promise.race([promise, zeit]).finally(function () { clearTimeout(timer); });
  }
  function fehlerText(err) {
    var m = (err && (err.meldung || err.message)) || TEXTE.fehler;
    var o = err && err.original && err.original !== m ? ' (' + err.original + ')' : '';
    return 'Sperren konnten nicht geladen werden: ' + m + o;
  }
  function docIdPfad() {
    var fb = global.firebase;
    if (!fb || !fb.firestore || !fb.firestore.FieldPath) throw fehler('fehler', 'Firebase ist nicht geladen.');
    return fb.firestore.FieldPath.documentId();
  }

  /* ---------- Lesen ---------- */
  /* Liest alle Sperren von..bis (beide eingeschlossen) mit EINER Abfrage.
     Wirft bei jedem Fehler — nie ein leeres Ergebnis statt eines Fehlers. */
  function ladeBereich(db, von, bis, opt) {
    opt = opt || {};
    return Promise.resolve().then(function () {
      var v = alsDatumStr(von), b = alsDatumStr(bis);
      if (!v || !b) throw fehler('eingabe', TEXTE.eingabe + ' Zeitraum: ' + String(von) + ' bis ' + String(bis));
      if (v > b) throw fehler('eingabe', TEXTE.eingabe + ' „von“ liegt nach „bis“: ' + v + ' / ' + b);
      if (!db || typeof db.collection !== 'function') throw fehler('fehler', 'Datenbank nicht bereit.');
      var warte = global.BOS_AUTH_READY && typeof global.BOS_AUTH_READY.then === 'function' ? global.BOS_AUTH_READY : Promise.resolve();
      return warte.then(function () {
        var pfad = docIdPfad();
        var q = db.collection(COLLECTION)
          .where(pfad, '>=', PREFIX + v)
          .where(pfad, '<=', PREFIX + b);
        /* opt.limit nur für Listen (Editor „geplante Tage“): dann sortiert und
           begrenzt, Ergebnis trägt voll: true, wenn die Grenze erreicht ist. */
        if (opt.limit) q = q.orderBy(pfad).limit(opt.limit);
        return mitZeitlimit(q.get({ source: 'server' }), opt.zeitlimitMs || ZEITLIMIT_MS);
      }).then(function (snap) {
        if (!snap || typeof snap.forEach !== 'function') throw fehler('fehler', 'Leere Antwort der Datenbank.');
        if (snap.metadata && snap.metadata.fromCache) { var c = new Error('Antwort aus dem Zwischenspeicher'); c.code = 'unavailable'; throw c; }
        var tage = {}, warnungen = [];
        snap.forEach(function (d) {
          var id = d.id || '';
          var datum = id.slice(PREFIX.length);
          if (id.indexOf(PREFIX) !== 0 || !istDatum(datum)) { warnungen.push('Dokument „' + id + '“ hat keine gültige Datums-ID — übersprungen.'); return; }
          var daten = (typeof d.data === 'function' ? d.data() : d.daten) || {};
          if (!Array.isArray(daten.aus)) { warnungen.push('Sperren für ' + datum + ': Feld „aus“ ist keine Liste — übersprungen.'); return; }
          var liste = [];
          daten.aus.forEach(function (k) {
            if (typeof k === 'string' && k && liste.indexOf(k) < 0) liste.push(k);
            else if (typeof k !== 'string' || !k) warnungen.push('Sperren für ' + datum + ': ungültiger Eintrag „' + String(k) + '“ übersprungen.');
          });
          if (liste.length) tage[datum] = liste.sort();
        });
        var anzahlDok = 0; snap.forEach(function () { anzahlDok++; });
        return { tage: tage, von: v, bis: b, warnungen: warnungen, voll: !!(opt.limit && anzahlDok >= opt.limit) };
      });
    }).catch(function (err) { throw uebersetze(err); });
  }

  /* ---------- Rechnen (rein, ohne Datenbank) ---------- */
  function pruefeBereich(bereich) {
    if (!bereich || typeof bereich.tage !== 'object' || !bereich.tage) throw fehler('eingabe', TEXTE.eingabe + ' Kein geladener Sperr-Bereich übergeben.');
  }
  function ausAm(bereich, datum) {
    pruefeBereich(bereich);
    var s = alsDatumStr(datum);
    if (!s) throw fehler('eingabe', TEXTE.eingabe + ' Datum: ' + String(datum));
    if (s < bereich.von || s > bereich.bis) throw fehler('eingabe', 'Datum ' + s + ' liegt außerhalb des geladenen Bereichs ' + bereich.von + ' bis ' + bereich.bis + '.');
    return (bereich.tage[s] || []).slice();
  }
  function istAus(bereich, key, datum) { return ausAm(bereich, datum).indexOf(key) >= 0; }
  function anzahlAm(bereich, datum) { return ausAm(bereich, datum).length; }

  /* { offset: true } für BOS_KETTE.berechne({ ausTage }). Versatz 0 = heute des Aufrufers.
     Tage außerhalb des geladenen Bereichs → Fehler (sonst stilles „nicht gesperrt“). */
  function ausTageFuer(bereich, key, heute, bisOffset) {
    var h = alsDatumStr(heute);
    if (!h) throw fehler('eingabe', TEXTE.eingabe + ' heute: ' + String(heute));
    var n = Math.floor(Number(bisOffset));
    if (!(n >= 0)) throw fehler('eingabe', TEXTE.eingabe + ' bisOffset: ' + String(bisOffset));
    var erg = {};
    for (var i = 0; i <= n; i++) if (istAus(bereich, key, plusTage(h, i))) erg[i] = true;
    return erg;
  }

  /* Liste ohne die am Datum gesperrten Produkte. feld: Schlüssel im Produkt (Standard legacyKey). */
  function produkteAm(bereich, liste, datum, feld) {
    var aus = ausAm(bereich, datum);
    var f = feld || 'legacyKey';
    if (!aus.length) return (liste || []).slice();
    return (liste || []).filter(function (p) { return !(p && aus.indexOf(p[f]) >= 0); });
  }

  /* ---------- Schreiben (Editor) ---------- */
  function setze(db, datum, liste, gesetztVon, opt) {
    opt = opt || {};
    return Promise.resolve().then(function () {
      var id = docId(datum);
      if (!Array.isArray(liste)) throw fehler('eingabe', TEXTE.eingabe + ' Produktliste fehlt.');
      var sauber = [];
      liste.forEach(function (k) {
        if (typeof k !== 'string' || !k) throw fehler('eingabe', TEXTE.eingabe + ' Produktschlüssel: ' + String(k));
        if (sauber.indexOf(k) < 0) sauber.push(k);
      });
      sauber.sort();
      if (!db || typeof db.collection !== 'function') throw fehler('fehler', 'Datenbank nicht bereit.');
      var fb = global.firebase;
      var ts = fb && fb.firestore && fb.firestore.FieldValue ? fb.firestore.FieldValue.serverTimestamp() : new Date();
      /* Leeren statt löschen (Bauplan §2.2): aus: [] heißt „nichts gesperrt“. */
      var daten = { aus: sauber, gesetztVon: String(gesetztVon || ''), ts: ts };
      return mitZeitlimit(db.collection(COLLECTION).doc(id).set(daten), opt.zeitlimitMs || ZEITLIMIT_MS)
        .then(function () { return { id: id, aus: sauber }; });
    }).catch(function (err) {
      var e = uebersetze(err);
      if (e.art === 'keine_berechtigung') e.meldung = e.message = 'Keine Berechtigung zum Speichern der Sperren (nur Admin/Produktionsleitung).';
      throw e;
    });
  }

  global.BOS_PRODUKTE_AUS = {
    VERSION: '0.1',
    COLLECTION: COLLECTION,
    PREFIX: PREFIX,
    docId: docId,
    datumStr: datumStr,
    plusTage: plusTage,
    istDatum: istDatum,
    ladeBereich: ladeBereich,
    ausAm: ausAm,
    istAus: istAus,
    anzahlAm: anzahlAm,
    ausTageFuer: ausTageFuer,
    produkteAm: produkteAm,
    setze: setze,
    fehlerText: fehlerText,
    kann: { bereich: true, setze: true, produkteAm: true }
  };
})(typeof window !== 'undefined' ? window : globalThis);
