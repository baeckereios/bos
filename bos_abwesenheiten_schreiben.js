/* ==========================================================================
   MODUL: bos_abwesenheiten_schreiben.js  ·  v1
   ZWECK: EIN Schreibweg für Zeiträume in der Sammlung abwesenheiten.
          Der Abwesenheiten-Editor und die Personalakte rufen dieselben
          Funktionen.

   HERKUNFT: wörtlich aus schichtplaner/abwesenheiten_editor.html (Stand
          03:07, 18.11.2026), Speichern-Knopf: Prüfung, Daten, Speichern in
          zwei Schritten. Kopiert, nicht nachgebaut; test_schreiben.js vergleicht alte Seite und Modul.

   WAS HIER FESTGEHALTEN IST (jede Zeile war einmal ein Fehler):
     - Die Dokument-Nummer wird EINMAL je Vorgang festgelegt und behalten.
       Ein zweiter Speicherversuch nach einer Fehlermeldung schreibt in
       dasselbe Dokument, nie in ein zweites (A-2). Dafür: vorgang().
     - Übernehmen einer Urlaubsanfrage ist zweistufig: erst der Zeitraum,
       dann NUR das Feld uebernommenAm an der Anfrage. Scheitert Schritt 2,
       ist der Zeitraum gespeichert — das Ergebnis trägt dann
       antragsFehler, die Seite meldet es mit eigenem Text und sagt NICHT
       „Speichern fehlgeschlagen“ (A-2).

   GRENZE FÜR SEITEN MIT ENGEREM AUFTRAG (Personalakte): opt.erlaubteGruende.
     Ist die Liste gesetzt, lehnt pruefe() jeden anderen Grund ab, und
     aendereGeprueft()/loescheGeprueft() fassen ein Dokument nicht an, dessen
     Grund in der Datenbank nicht auf der Liste steht. Der Abwesenheiten-
     Editor setzt die Liste nicht und arbeitet wie bisher.

   SCHNITTSTELLE
     .pruefe(eingabe, opt) → null | 'person_fehlt' | 'datum_fehlt' |
                             'bis_vor_von' | 'grund_nicht_erlaubt'
     .TEXTE                 Wortlaut der drei Meldungen des Editors
     .daten(eingabe, opt)   → Felder für set(…, { merge: true })
         eingabe: { personId, grund, von, bis, begruendung }
         opt:     { neu, zeitstempel: function() → Server-Zeitstempel }
         begruendung === undefined: bei neu → '', sonst wird das Feld
         NICHT geschrieben (ein vorhandener Text bleibt unberührt).
     .vorgang() → { bearbeiteteId, neueId, anfrageId }   Zustand eines Vorgangs
     .speichere(db, vorgang, eingabe, opt) → Promise<{ eintragId, antragsFehler }>
         der Weg des Editors: set(merge), danach ggf. uebernommenAm.
     .aendereGeprueft(db, id, gemerkt, eingabe, opt) → Promise<{ eintragId }>
         Transaktion: liest frisch, vergleicht personId/grund/von/bis mit
         gemerkt, schreibt nur bei Gleichstand. Fehler tragen .code
         'bos/geaendert' (mit .felder), 'bos/weg' oder 'bos/grund'.
     .loescheGeprueft(db, id, gemerkt, opt) → Promise     (ebenso geprüft)
     Löschen im Editor bleibt dort, wie es ist (ein Aufruf, ohne Prüfung).

   CHANGELOG
     2026-11-19 · 10:38 · v1 · neu, Personalakte Lieferung B.
   ========================================================================== */
(function (wurzel, fabrik) {
  var m = fabrik();
  if (typeof module === 'object' && module.exports) module.exports = m;
  if (wurzel) wurzel.BOS_ABWESENHEITEN_SCHREIBEN = m;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var SAMMLUNG = 'abwesenheiten', SAMMLUNG_ANFRAGEN = 'bos_events';
  var VERGLEICH = ['personId', 'grund', 'von', 'bis'];
  var TEXTE = {
    person_fehlt: 'Bitte eine Person wählen.',
    datum_fehlt: 'Bitte Von- und Bis-Datum angeben.',
    bis_vor_von: '„Bis" liegt vor „Von" — bitte prüfen.'
  };

  function grundErlaubt(grund, opt) {
    return !(opt && Array.isArray(opt.erlaubteGruende)) || opt.erlaubteGruende.indexOf(grund) !== -1;
  }
  function pruefe(eingabe, opt) {
    var e = eingabe || {};
    if (!e.personId) return 'person_fehlt';
    if (!e.von || !e.bis) return 'datum_fehlt';
    if (e.bis < e.von) return 'bis_vor_von';
    if (!grundErlaubt(e.grund, opt)) return 'grund_nicht_erlaubt';
    return null;
  }
  function zeit(opt) {
    if (!opt || typeof opt.zeitstempel !== 'function') throw new Error('bos_abwesenheiten_schreiben: opt.zeitstempel fehlt (firebase.firestore.FieldValue.serverTimestamp übergeben).');
    return opt.zeitstempel();
  }
  function daten(eingabe, opt) {
    var e = eingabe || {}, o = opt || {};
    var d = { personId: e.personId, grund: e.grund, von: e.von, bis: e.bis, bindend: true };
    if (e.begruendung !== undefined) d.begruendung = String(e.begruendung === null ? '' : e.begruendung).trim();
    else if (o.neu) d.begruendung = '';
    d.bearbeitetAm = zeit(o);
    if (o.neu) d.erstelltAm = zeit(o);
    return d;
  }
  function vorgang() { return { bearbeiteteId: null, neueId: null, anfrageId: null }; }
  function fehler(code, text, mehr) { var f = new Error(text); f.code = code; if (mehr) Object.keys(mehr).forEach(function (k) { f[k] = mehr[k]; }); return f; }

  /* Der Weg des Editors, unverändert: Schritt 1 Zeitraum, Schritt 2 (nur bei Übernahme) uebernommenAm.
     Scheitert Schritt 1, lehnt das Promise ab. Scheitert nur Schritt 2, kommt { antragsFehler }. */
  function speichere(db, v, eingabe, opt) {
    var grundFehler = pruefe(eingabe, opt);
    if (grundFehler) return Promise.reject(fehler('bos/' + grundFehler, TEXTE[grundFehler] || 'Dieser Grund kann hier nicht gespeichert werden.'));
    var eintragId, ref, d;
    try {                                   /* ein Wurf hier (z. B. Firebase nicht geladen) wird zur Ablehnung, damit die Seite ihn meldet */
      if (!v.bearbeiteteId && !v.neueId) v.neueId = db.collection(SAMMLUNG).doc().id;
      eintragId = v.bearbeiteteId || v.neueId;
      ref = db.collection(SAMMLUNG).doc(eintragId);
      d = daten(eingabe, { neu: !v.bearbeiteteId, zeitstempel: opt && opt.zeitstempel });
    } catch (e) { return Promise.reject(e); }
    return ref.set(d, { merge: true }).then(function () {
      if (!v.anfrageId) return null;
      return db.collection(SAMMLUNG_ANFRAGEN).doc(v.anfrageId)
        .update({ uebernommenAm: zeit(opt) })
        .then(function () { return null; })
        .catch(function (err) { return err; });
    }).then(function (antragsFehler) { return { eintragId: eintragId, antragsFehler: antragsFehler || null }; });
  }

  function unterschiede(gemerkt, frisch) {
    return VERGLEICH.filter(function (f) { return ((gemerkt || {})[f] || null) !== ((frisch || {})[f] || null); });
  }
  function holeGeprueft(tx, ref, gemerkt, opt) {
    return tx.get(ref).then(function (snap) {
      if (!snap.exists) throw fehler('bos/weg', 'Der Eintrag ist inzwischen gelöscht worden. Bitte neu laden.');
      var frisch = snap.data() || {};
      /* Erst der Grund, und ohne ihn zu nennen: Steht in der Datenbank inzwischen ein Grund, der hier nicht erlaubt ist, wird nichts verraten und nichts angefasst. */
      if (!grundErlaubt(frisch.grund, opt)) throw fehler('bos/grund', 'Der Eintrag ist inzwischen geändert worden. Bitte neu laden.');
      var u = unterschiede(gemerkt, frisch);
      if (u.length) throw fehler('bos/geaendert', 'Der Eintrag ist inzwischen geändert worden (' + u.join(', ') + '). Bitte neu laden.', { felder: u });
      return frisch;
    });
  }
  function aendereGeprueft(db, id, gemerkt, eingabe, opt) {
    var grundFehler = pruefe(eingabe, opt);
    if (grundFehler) return Promise.reject(fehler('bos/' + grundFehler, TEXTE[grundFehler] || 'Dieser Grund kann hier nicht gespeichert werden.'));
    var ref = db.collection(SAMMLUNG).doc(id);
    return db.runTransaction(function (tx) {
      return holeGeprueft(tx, ref, gemerkt, opt).then(function () {
        tx.set(ref, daten(eingabe, { neu: false, zeitstempel: opt && opt.zeitstempel }), { merge: true });
      });
    }).then(function () { return { eintragId: id }; });
  }
  function loescheGeprueft(db, id, gemerkt, opt) {
    var ref = db.collection(SAMMLUNG).doc(id);
    return db.runTransaction(function (tx) {
      return holeGeprueft(tx, ref, gemerkt, opt).then(function () { tx.delete(ref); });
    });
  }

  return { pruefe: pruefe, TEXTE: TEXTE, daten: daten, vorgang: vorgang, speichere: speichere, aendereGeprueft: aendereGeprueft,
    loescheGeprueft: loescheGeprueft,
    VERGLEICH: VERGLEICH.slice(), VERSION: 1 };
});
