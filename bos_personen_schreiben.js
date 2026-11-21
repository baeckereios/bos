/* ==========================================================================
   MODUL: bos_personen_schreiben.js  ·  v1
   ZWECK: EIN Schreibweg für die Planungsfelder einer Person (Sammlung
          personen). Was aus den Formularfeldern in die Datenbank geht,
          steht nur noch hier — der Personen-Editor und die Personalakte
          rufen dieselbe Funktion.

   HERKUNFT: wörtlich aus schichtplaner/personen_editor.html (Stand 03:07,
          18.11.2026), Speichern-Knopf. Kopiert, nicht nachgebaut; test_schreiben.js vergleicht alte Seite und Modul.

   WAS HIER FESTGEHALTEN IST (jede Zeile war einmal ein Fehler):
     - Stammschicht und Teilbereich leer → null, nie "" (17.09.2026).
     - arbeitstage nur gespeichert, wenn weniger als sieben gewählt sind;
       alle sieben → null. Null gewählte Tage → [] UND keineArbeitstage =
       true: die Seite MUSS vorher rückfragen (C-2).
     - einsatzfaehig wird vom geladenen Stand übernommen, nie überschrieben;
       fehlt es dort, true (C-7).
     - imSchichtplan nur schreiben, wenn sich die BEDEUTUNG ändert (fehlt =
       im Plan, #59). Die Bedeutung liefert opt.imSchichtplan — das ist
       BOS_NAMEN.imSchichtplan, die eine Definition.
     - bosKontoId steht NIE in den Daten. Geschrieben wird mit update().

   SCHNITTSTELLE
     BOS_PERSONEN_SCHREIBEN.ausFormular(eingabe, person, opt)
         eingabe: { status, abteilung, teilbereich, stammschicht, aktiv,
                    imSchichtplan, keinRotierenderFreierTag, maxSonntage
                    (Text aus dem Feld), arbeitstage[], freieTagOptionen[],
                    gesperrteSchichten[] }
         person:  der geladene Stand (für einsatzfaehig, imSchichtplan)
         opt:     { imSchichtplan: function(person) → boolean }   PFLICHT
       → { daten, keineArbeitstage }      daten ist fertig für update()
     .TEXT_KEINE_ARBEITSTAGE   Rückfrage, Wortlaut des Personen-Editors
     .FELDER                   die Felder, die dieser Weg schreibt

   Schreibt selbst nichts, kennt keine Datenbank und kein Dokument.

   CHANGELOG
     2026-11-19 · 10:38 · v1 · neu, Personalakte Lieferung B.
   ========================================================================== */
(function (wurzel, fabrik) {
  var m = fabrik();
  if (typeof module === 'object' && module.exports) module.exports = m;
  if (wurzel) wurzel.BOS_PERSONEN_SCHREIBEN = m;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var FELDER = ['status', 'abteilung', 'teilbereich', 'stammschicht', 'aktiv', 'einsatzfaehig', 'keinRotierenderFreierTag',
    'maxSonntageProMonat', 'arbeitstage', 'freieTagOptionen', 'gesperrteSchichten', 'imSchichtplan'];

  var TEXT_KEINE_ARBEITSTAGE = 'Es ist KEIN Arbeitstag ausgewählt.\n\nDie Person würde damit an keinem einzigen Tag eingeplant werden können. Ist das wirklich gewollt?\n\nAbbrechen und Tage auswählen ist normalerweise richtig.';

  function ausFormular(eingabe, person, opt) {
    if (!opt || typeof opt.imSchichtplan !== 'function') throw new Error('bos_personen_schreiben: opt.imSchichtplan fehlt (BOS_NAMEN.imSchichtplan übergeben).');
    var e = eingabe || {};
    var arbeitstageAktiv = (e.arbeitstage || []).slice();
    var arbeitstage = arbeitstageAktiv.length < 7 ? arbeitstageAktiv : undefined;
    var freieTagOptionenAktiv = (e.freieTagOptionen || []).slice();
    var gesperrteSchichten = (e.gesperrteSchichten || []).slice();
    var teilbereich = e.teilbereich || null;
    var maxSonntageRoh = (e.maxSonntage === null || e.maxSonntage === undefined) ? '' : String(e.maxSonntage);
    var maxSonntageProMonat = maxSonntageRoh === '' ? null : Math.max(0, parseInt(maxSonntageRoh, 10) || 0);

    var daten = {
      status: e.status,
      abteilung: e.abteilung,
      teilbereich: teilbereich,
      stammschicht: e.stammschicht || null,
      aktiv: !!e.aktiv,
      einsatzfaehig: (person && person.einsatzfaehig != null) ? person.einsatzfaehig : true,
      keinRotierenderFreierTag: !!e.keinRotierenderFreierTag,
      maxSonntageProMonat: maxSonntageProMonat,
      arbeitstage: arbeitstage || null,
      freieTagOptionen: freieTagOptionenAktiv.length ? freieTagOptionenAktiv : null,
      gesperrteSchichten: gesperrteSchichten.length ? gesperrteSchichten : null
    };
    var imPlanNeu = !!e.imSchichtplan;
    if (imPlanNeu !== opt.imSchichtplan(person || {})) daten.imSchichtplan = imPlanNeu;

    return { daten: daten, keineArbeitstage: arbeitstageAktiv.length === 0 };
  }

  return { ausFormular: ausFormular, TEXT_KEINE_ARBEITSTAGE: TEXT_KEINE_ARBEITSTAGE, FELDER: FELDER.slice(), VERSION: 1 };
});
