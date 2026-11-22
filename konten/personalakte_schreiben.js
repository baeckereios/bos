/* ==========================================================================
   MODUL: konten/personalakte_schreiben.js  ·  v1
   ZWECK: Die Schreibwege der Personalakte für NAMEN und NEUE PERSONEN
          (Stufe 3a). Sie können genau das, was der Reiter „Namen“ in
          „Konten & Rollen“ kann — nicht mehr.

   HERKUNFT: konten_verwaltung.html, Reiter „Namen“ (Paket 19.11.2026, 08:55):
          legeNeuePersonAn Z. 3400, hoechsteBekannteNummer Z. 3389, nummerZahl
          Z. 3155, namensDoppel Z. 3262, namenAenderungen Z. 3284, NAMEN_MAX
          Z. 3152. Die Kontenverwaltung (Kern) ist NICHT angefasst und schreibt
          bis Stufe 3b weiter selbst; test_namen_schreiben.js vergleicht.

   FÜNF SCHREIBWEGE, jeder eine Transaktion, jeder liest vorher frisch:
     legePersonAn        personen/{neu} + namen/{neu} + Zähler, in einem Zug
     aendereBeschreibung namen/{Nr}   update({ beschreibung })
     trageNameNach       namen/{Nr}   set({ beschreibung, rufname: '' })
     leereRufname        namen/{Nr}   update({ rufname: '' })
     loeseVerknuepfung   personen/{Nr} update({ bosKontoId: null })

   WAS HIER NICHT GEHT, MIT ABSICHT (ein Test hält jede Zeile fest):
     - Einen Rufnamen SETZEN. Den bestimmt nur die Person selbst. Diese Datei
       schreibt in das Feld rufname ausschließlich den leeren Text.
     - Den Zähler senken oder löschen. Die neue Nummer ist immer
       max(Zähler, höchste bekannte Nummer) + 1.
     - Eine Person oder einen Namenseintrag löschen.
     - Verknüpfen oder Umverknüpfen. Gelöst wird nur eine Verknüpfung auf ein
       Konto, das es — frisch nachgesehen — NICHT gibt (N-27).
     - Stille Vorgabewerte bei Status und Abteilung. Steht die Person im
       Schichtplan, sind beide Pflicht und müssen aus den Listen des Aufrufers
       stammen (opt.statusWerte, opt.abteilungWerte: die des Planungs-Formulars).
       Steht sie nicht im Schichtplan, werden beide Felder NICHT geschrieben.
       (Die Kontenverwaltung trägt in beiden Fällen 'mitarbeiter' und
       'baeckerei' ein — das ist die eine benannte Abweichung.)

   ZWEI SCHREIBER FÜR DEN ZÄHLER (einstellungen/personen_nummern): Auch die
     Kontenverwaltung legt Personen an (Reiter „Namen“ bis 3b; „Beschriften“
     eines Rohlings dauerhaft). Sicher ist das, weil jede Seite den Zähler IN
     der Transaktion liest und prüft, dass es die Nummer nicht gibt. Diese Datei
     prüft dazu auch namen/{neu}: Ein Namenseintrag ohne Person belegt eine
     Nummer, die in personen frei aussieht.

   KEIN ADRESSBUCH-ABGLEICH NACH „LÖSEN“ (anders als die Kontenverwaltung, Z. 3361):
     Das Adressbuch der Nachrichtenzentrale entsteht aus den VORHANDENEN Konten;
     die Person eines Kontos ist die, deren bosKontoId auf dieses Konto zeigt
     (nzSollAdressbuch, konten_verwaltung.html Z. 3490/3495). Eine Verknüpfung
     auf ein Konto, das es nicht gibt, kommt darin nicht vor — das Lösen ändert
     am Soll nichts. WER nzSollAdressbuch ÄNDERT (z. B. Personen ohne Konto
     aufnimmt), muss diesen Satz neu prüfen.

   FEHLER tragen .code:  bos/eingabe (mit .grund), bos/nummer_belegt (mit .nummer),
     bos/geaendert (mit .felder), bos/weg, bos/schon_da, bos/konto_da.
     .message ist deutsch; die Seite darf nach .code eigene Texte setzen.

   Schreibt nur über die übergebene Verbindung (die Akte gibt die Admin-Anmeldung).

   CHANGELOG
     2026-11-22 · 02:24 · v1 · neu, Personalakte Stufe 3a.
   ========================================================================== */
(function (wurzel, fabrik) {
  var m = fabrik();
  if (typeof module === 'object' && module.exports) module.exports = m;
  if (wurzel) wurzel.BOS_PERSONALAKTE_SCHREIBEN = m;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var NAMEN_MAX = 30;
  var ZAEHLER = ['einstellungen', 'personen_nummern'];

  function fehler(code, text, mehr) { var f = new Error(text); f.code = code; if (mehr) Object.keys(mehr).forEach(function (k) { f[k] = mehr[k]; }); return f; }
  function ab(f) { return Promise.reject(f); }

  /* ---------- Nummern (wörtlich aus der Kontenverwaltung) ---------- */
  function nummerZahl(id) {
    var m = /^P(\d+)$/.exec(id);
    return m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER;
  }
  function nummerText(n) { return 'P' + String(n).padStart(2, '0'); }
  /* Höchste Nummer unter den bekannten Kennungen (Personen UND Namenseinträge); fremde Kennungen zählen nicht. */
  function hoechsteBekannte(ids) {
    var max = 0;
    (ids || []).forEach(function (id) { var n = nummerZahl(id); if (n !== Number.MAX_SAFE_INTEGER && n > max) max = n; });
    return max;
  }
  function naechsteNummer(zaehler, bekannt) { return Math.max(zaehler, bekannt) + 1; }

  /* ---------- Beschreibung ---------- */
  /* null = in Ordnung, sonst 'leer' | 'zu_lang'. Geprüft wird der Text ohne Rand — so wird er auch geschrieben. */
  function pruefeBeschreibung(wert) {
    var t = String(wert == null ? '' : wert).trim();
    if (!t) return 'leer';
    if (t.length > NAMEN_MAX) return 'zu_lang';
    return null;
  }
  function kleinName(t) { return String(t == null ? '' : t).trim().toLocaleLowerCase('de'); }
  /* Gleicht die Beschreibung einem Rufnamen oder einer Beschreibung einer ANDEREN Nummer? (K-19, N-41)
     namen: { P07: { beschreibung, rufname } } → [{ art: 'rufname' | 'beschreibung', nr }] */
  function namensDoppel(wert, eigeneNr, namen) {
    var k = kleinName(wert), treffer = [];
    if (!k) return treffer;
    Object.keys(namen || {}).sort().forEach(function (nr) {
      if (nr === eigeneNr) return;
      var e = namen[nr] || {};
      if (kleinName(e.rufname) === k) treffer.push({ art: 'rufname', nr: nr });
      if (kleinName(e.beschreibung) === k) treffer.push({ art: 'beschreibung', nr: nr });
    });
    return treffer;
  }

  /* ---------- Neue Person ---------- */
  /* Die Felder einer neuen Person. Wirft bos/eingabe, statt etwas anzunehmen. */
  function personDaten(eingabe, opt) {
    var e = eingabe || {}, o = opt || {};
    if (typeof e.imSchichtplan !== 'boolean') throw fehler('bos/eingabe', 'Steht die Person im Schichtplan? Bitte „im Schichtplan“ oder „nicht im Schichtplan“ wählen.', { grund: 'plan_fehlt' });
    var d = {};
    if (e.imSchichtplan) {
      if (!Array.isArray(o.statusWerte) || !Array.isArray(o.abteilungWerte)) throw new Error('personalakte_schreiben: opt.statusWerte und opt.abteilungWerte fehlen (die Listen des Planungs-Formulars übergeben).');
      if (o.statusWerte.indexOf(e.status) === -1) throw fehler('bos/eingabe', 'Bitte einen Status wählen.', { grund: 'status_fehlt' });
      if (o.abteilungWerte.indexOf(e.abteilung) === -1) throw fehler('bos/eingabe', 'Bitte eine Abteilung wählen.', { grund: 'abteilung_fehlt' });
      d.status = e.status; d.abteilung = e.abteilung;
    }
    d.teilbereich = null; d.stammschicht = null;
    d.aktiv = true; d.einsatzfaehig = true; d.keinRotierenderFreierTag = false; d.maxSonntageProMonat = null;
    d.bosKontoId = null; d.arbeitstage = null; d.freieTagOptionen = null; d.gesperrteSchichten = null;
    d.imSchichtplan = e.imSchichtplan;
    return d;
  }
  /* Eine Transaktion: Zähler lesen, Nummer bestimmen, Existenz prüfen (Person UND Namenseintrag), dann Person + Namenseintrag + Zähler.
     eingabe: { beschreibung, imSchichtplan, status, abteilung } · opt: { bekannteIds, statusWerte, abteilungWerte } → { id, nummer } */
  function legePersonAn(db, eingabe, opt) {
    var o = opt || {}, daten, beschreibung;
    try {
      var mangel = pruefeBeschreibung((eingabe || {}).beschreibung);
      if (mangel) throw fehler('bos/eingabe', mangel === 'leer' ? 'Bitte eine Beschreibung eingeben — eine Person gibt es nur mit Namenseintrag.' : 'Beschreibung länger als ' + NAMEN_MAX + ' Zeichen.', { grund: mangel });
      beschreibung = String(eingabe.beschreibung).trim();
      daten = personDaten(eingabe, o);
    } catch (e) { return ab(e); }
    var bekannt = hoechsteBekannte(o.bekannteIds);
    var zaehlerRef = db.collection(ZAEHLER[0]).doc(ZAEHLER[1]);
    return db.runTransaction(function (tx) {
      return tx.get(zaehlerRef).then(function (z) {
        var zaehler = (z.exists && typeof z.data().hoechste === 'number') ? z.data().hoechste : 0;
        var n = naechsteNummer(zaehler, bekannt);
        var id = nummerText(n);
        var personRef = db.collection('personen').doc(id), nameRef = db.collection('namen').doc(id);
        return tx.get(personRef).then(function (p) {
          if (p.exists) throw fehler('bos/nummer_belegt', 'Die Nummer ' + id + ' gibt es schon — nichts geschrieben. „Neu laden“ und noch einmal versuchen.', { nummer: id });
          return tx.get(nameRef);
        }).then(function (nm) {
          if (nm.exists) throw fehler('bos/nummer_belegt', 'Für die Nummer ' + id + ' gibt es schon einen Namenseintrag — nichts geschrieben. „Neu laden“ und noch einmal versuchen.', { nummer: id });
          tx.set(personRef, daten);
          tx.set(nameRef, { beschreibung: beschreibung, rufname: '' });
          tx.set(zaehlerRef, { hoechste: n });
          return { id: id, nummer: n };
        });
      });
    });
  }

  /* ---------- Namenseintrag ---------- */
  function beschreibungOderAb(wert) {
    var mangel = pruefeBeschreibung(wert);
    if (mangel) throw fehler('bos/eingabe', mangel === 'leer' ? 'Die Beschreibung darf nicht leer werden — einen Namenseintrag gibt es nur mit Beschreibung.' : 'Beschreibung länger als ' + NAMEN_MAX + ' Zeichen.', { grund: mangel });
    return String(wert).trim();
  }
  /* gemerkt: { beschreibung } — der Stand beim Öffnen des Feldes */
  function aendereBeschreibung(db, id, gemerkt, wert) {
    var neu; try { neu = beschreibungOderAb(wert); } catch (e) { return ab(e); }
    var ref = db.collection('namen').doc(id);
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (!snap.exists) throw fehler('bos/weg', 'Den Namenseintrag ' + id + ' gibt es nicht mehr. Bitte „Neu laden“.');
        var frisch = snap.data() || {};
        if (String(frisch.beschreibung || '') !== String((gemerkt || {}).beschreibung || '')) throw fehler('bos/geaendert', 'Die Beschreibung ist inzwischen woanders geändert worden. Nichts gespeichert. Bitte „Neu laden“.', { felder: ['beschreibung'] });
        tx.update(ref, { beschreibung: neu });
      });
    }).then(function () { return { id: id, beschreibung: neu }; });
  }
  /* Person ohne Namenseintrag: Beschreibung nachtragen. Gibt es inzwischen einen Eintrag, wird nichts überschrieben. */
  function trageNameNach(db, id, wert) {
    var neu; try { neu = beschreibungOderAb(wert); } catch (e) { return ab(e); }
    var ref = db.collection('namen').doc(id);
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (snap.exists) throw fehler('bos/schon_da', 'Für ' + id + ' gibt es inzwischen einen Namenseintrag. Nichts gespeichert. Bitte „Neu laden“.');
        tx.set(ref, { beschreibung: neu, rufname: '' });
      });
    }).then(function () { return { id: id, beschreibung: neu }; });
  }
  /* Nur leeren, nie setzen. gemerkt: { rufname } — der Rufname, den die Rückfrage genannt hat. */
  function leereRufname(db, id, gemerkt) {
    var ref = db.collection('namen').doc(id);
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (!snap.exists) throw fehler('bos/weg', 'Den Namenseintrag ' + id + ' gibt es nicht mehr. Bitte „Neu laden“.');
        var frisch = snap.data() || {};
        if (String(frisch.rufname || '') !== String((gemerkt || {}).rufname || '') || !frisch.rufname) throw fehler('bos/geaendert', 'Der Rufname ist inzwischen geändert worden. Nichts gespeichert. Bitte „Neu laden“.', { felder: ['rufname'] });
        tx.update(ref, { rufname: '' });
      });
    }).then(function () { return { id: id }; });
  }

  /* ---------- Verknüpfung ins Leere lösen (N-27) ---------- */
  /* gemerktKonto: die Kennung, die die Akte als „gibt es nicht“ gezeigt hat. Gelöst wird nur, wenn die Person noch genau
     darauf zeigt UND es das Konto frisch nachgesehen nicht gibt. */
  function loeseVerknuepfung(db, personId, gemerktKonto) {
    if (!gemerktKonto) return ab(fehler('bos/eingabe', 'Diese Person ist mit keinem Konto verknüpft.', { grund: 'kein_konto' }));
    var ref = db.collection('personen').doc(personId), kontoRef = db.collection('bos_accounts').doc(gemerktKonto);
    return db.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (!snap.exists) throw fehler('bos/weg', 'Die Person ' + personId + ' gibt es nicht mehr. Bitte „Neu laden“.');
        var jetzt = (snap.data() || {}).bosKontoId || null;
        if (jetzt !== gemerktKonto) throw fehler('bos/geaendert', 'Die Verknüpfung ist inzwischen woanders geändert worden. Nichts gespeichert. Bitte „Neu laden“.', { felder: ['bosKontoId'] });
        return tx.get(kontoRef);
      }).then(function (konto) {
        if (konto.exists) throw fehler('bos/konto_da', 'Das Konto „' + gemerktKonto + '“ gibt es. Nichts gelöst. Verknüpfungen mit vorhandenen Konten änderst du in „Konten & Rollen“.');
        tx.update(ref, { bosKontoId: null });
      });
    }).then(function () { return { id: personId }; });
  }

  return { NAMEN_MAX: NAMEN_MAX, nummerZahl: nummerZahl, nummerText: nummerText, hoechsteBekannte: hoechsteBekannte, naechsteNummer: naechsteNummer,
    pruefeBeschreibung: pruefeBeschreibung, namensDoppel: namensDoppel, personDaten: personDaten,
    legePersonAn: legePersonAn, aendereBeschreibung: aendereBeschreibung, trageNameNach: trageNameNach, leereRufname: leereRufname, loeseVerknuepfung: loeseVerknuepfung,
    VERSION: 1 };
});
