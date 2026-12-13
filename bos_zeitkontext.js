/**
 * bos_zeitkontext.js
 * ------------------------------------------------------------
 * Zentrale Host-Funktion für den Zeitkontext eines Datums: ist der
 * Tag offen oder geschlossen, und welche Hamster-Stufe (0-3) gilt
 * für diesen Tag.
 *
 * EINE HOST-FUNKTION, ZWEI ABNEHMER (Fundament §5.3): sowohl die
 * Durchschnittsberechnung (bos_verbrauch_durchschnitt.js — einen
 * Tag aus dem Schnitt ausschließen) als auch die künftige Produktions-
 * kette (tagTyp(j)/vbAn(j), Fundament §3.2) sollen dieselbe Funktion
 * nutzen. Bewusste Lehre aus dem Altsystem: zwei widersprüchliche
 * BOS_HAMSTER-Implementierungen mit inkompatiblen Signaturen
 * (Fundament §6, Bekannte Bugs — live bestätigt am 29.08.2026 anhand
 * der echten hamster_gehirn.js/hamster_logik.js) — nicht wiederholen.
 *
 * KORREKTUR 29.08.2026: hamsterFaktor (Zahl, Zeitraum-gebunden) durch
 * hamsterStufe (0-3, pro Tag) ersetzt. Anhand der echten Altsystem-
 * Dateien bestätigt: Hamster ist eine manuelle Tages-Zuweisung, keine
 * aus dem Kalender abgeleitete Größe — gehört fachlich hierher (Ulf
 * setzt sie pro Tag), nicht in bos_zeitkontext_referenz.js. Was eine
 * Stufe rechnerisch bedeutet (Modi, Faktoren), lebt separat in
 * bos_hamster.js + bos_hamster_config.json — dieser Datei hier ist
 * nur die Zuweisung wichtig, nicht die Berechnung damit.
 *
 * PRIORITÄTSKETTE (SESSION_2026-08-29_DURCHSCHNITTSBERECHNUNG_
 * ZEITKONTEXT.md, §4.2, präzisiert 29.08.2026 im Chat) — dieselbe
 * Rangfolge wie in der Produktionskette (gesperrt > manuell >
 * automatisch, Fundament §3.3), auf den Zeitkontext übertragen:
 *
 *   1. Firestore    — Ulf als Admin, global, spontan. Gewinnt immer,
 *                      wenn für das Datum ein Dokument existiert.
 *                      Beispiel Ulf: "Donnerstag vor dem Feiertag mit
 *                      Hamster 2 rechnen."
 *   2. localStorage  — einzelner Nutzer, lokal. Nur wirksam, wenn
 *                      Firestore für das Datum nichts sagt — "kann vom
 *                      User bestimmt werden, wenn Firestore keine
 *                      Infos hergibt" (Ulf, 29.08.2026).
 *   3. Datei/Boden   — für offen/grund: System-Standard-Referenz
 *                      (bos_zeitkontext_referenz.js). GESCHLOSSEN IST AUF
 *                      DIESER EBENE NUR EIN FEIERTAG (seit 13.10.2026,
 *                      Ulf 13:28: „In den Ferien wird ganz normal
 *                      gearbeitet.“). Schulferien sind offen, `grund`
 *                      trägt dann nur den Ferien-Namen als Information.
 *                      Betriebsurlaub gibt es nicht (Ulf 14:03). Wer einen
 *                      Tag schließen will, nutzt den Zeitkontext-Editor
 *                      (Ebene 1 oder 2). Ein Feiertag ohne Eintrag gilt
 *                      weiter als geschlossen; geöffnet wird er über die
 *                      Feiertage-Kachel im SchichtPlaner bzw. den
 *                      Zeitkontext-Editor. Für hamsterStufe
 *                      gibt es KEINEN Datei-Boden — mangels Admin-/
 *                      Nutzer-Eintrag ist der Boden schlicht Stufe 0
 *                      (kein Hamster). Ein "Standard-Hamster" ergibt
 *                      fachlich keinen Sinn, im Gegensatz zu Feiertagen.
 *
 * Einbindung (Unterordner-Satellit) — Reihenfolge wichtig, die
 * Referenzdatei muss vor dieser Datei geladen sein:
 *   <script src="../bos_zeitkontext_referenz.js"></script>
 *   <script src="../bos_firebase_config.js"></script>
 *   <script src="../bos_zeitkontext.js"></script>
 *
 * Root-Ebene, daher Konvention wie bos_firebase_config.js: Root nutzt
 * ./bos_zeitkontext.js, Unterordner-Satelliten ../.
 *
 * FIRESTORE-DATENMODELL: Dokument pro Datum (Schlüssel = Datum,
 * 'YYYY-MM-DD'), Collection 'bos_zeitkontext'. KEIN Append-only —
 * das hier ist ein Zustand, keine Messreihe, Last-Write-Wins reicht
 * (gleiche Einordnung wie bei produkt_config.json). Erwartete Felder:
 *   { offen: boolean, grund: string, hamsterStufe: 0|1|2|3,
 *     gesetztVon: string, ts: serverTimestamp }
 * Fehlende Felder sind erlaubt — z. B. nur hamsterStufe setzen, ohne
 * offen zu berühren (siehe _holeFirestore: offen !== false).
 *
 * LOCALSTORAGE-DATENMODELL: profilgebunden über activeProfileId aus
 * bos_launcher_state_v2 (gleiches Prinzip wie Theme/Accent/Background,
 * siehe bos_theme_sync.js), damit auf gemeinsam genutzten Geräten
 * Einstellungen nicht profilübergreifend durchschlagen:
 *   bos_zeitkontext_lokal: {
 *     "<profileId>": {
 *       "<datumStr>": { offen: boolean, grund?: string, hamsterStufe?: 0|1|2|3 }
 *     }
 *   }
 * Bewusst ein eigener, separater Key (nicht in bos_launcher_state_v2
 * selbst) — Launcher-Zustand und fachlicher Zeitkontext sind zwei
 * verschiedene Dinge, sollen nicht vermischt werden.
 *
 * ÄNDERUNGSPROTOKOLL:
 * 13.12.2026 · 05:52 — NEU statusBereich(db, von, bis) (Wochenansicht im Tageskontext global;
 *   Freigabe KC 13.12. 04:58 §3 K1, Kern-Ja Ulf 04:55 „Die zusätzliche Freigabe: ja“ — NUR diese
 *   zusätzliche Funktion). Liest den Zeitkontext für jeden Tag von..bis mit EINER Abfrage und liefert
 *   ohne Lesefehler je Tag exakt dasselbe Objekt wie status(). Anders als status() WIRFT sie bei jedem
 *   Lesefehler (Fund 1 des Bauplans: status() verschluckt Firestore-Fehler und zeigt dann still den
 *   Standard — Ulf hätte damit einen echten Eintrag überschreiben können). status(), _holeFirestore(),
 *   _holeLokal(), _holeReferenz(), setzeFirestore() und alles andere: unverändert (Baustelle #210).
 *   Neu dazu: STATUS_BEREICH_MAX_TAGE, statusBereichFehlerText(), Hilfen _sb…(). Braucht
 *   firebase.firestore.FieldPath (Firestore-compat geladen) und wartet wie bos_produkte_aus.js auf
 *   window.BOS_AUTH_READY, falls vorhanden.
 *   zeitkontext/_protokolle/SESSION_2026-12-10_TAGESKONTEXT_WOCHENANSICHT_BAU.md
 * 13.10.2026 · 14:14 — Baustelle #66 (ANWEISUNG_2026-10-13_FERIEN_OFFEN.md,
 *   Kontroll-Chat 14:04; Fund N1 aus SESSION_2026-10-13_EINHEITEN_BAU.md):
 *   _holeReferenz() setzte jeden Tag, den BOS_IST_BESONDERER_TAG() kennt,
 *   auf offen:false — also auch alle Schulferien. Die Produktionskette
 *   machte daraus „zu“: an den Stationen und im Schnellrechner Bedarf 0,
 *   Tage gesperrt, in der Teigecke „geschlossen (Herbstferien …)“. Jetzt
 *   ist auf der Datei-Ebene nur noch typ 'feiertag' geschlossen. Ebene 1
 *   (Firestore) und 2 (Gerät) gehen weiter vor. BOS_IST_BESONDERER_TAG()
 *   und bos_zeitkontext_referenz.js unverändert (weitere Leser: Verbrauchs-
 *   Durchschnitt, Mitschrift, SchichtPlaner, Wunschtag, Ausgleichskonto).
 *   SESSION_2026-10-13_FERIEN_OFFEN_BAU.md
 *
 * GRACEFUL DEGRADATION durchgängig: Jede Ebene, die nicht lesbar ist
 * (Firestore-Fehler, kaputtes localStorage, fehlende Referenzdatei),
 * wird übersprungen statt einen Absturz zu verursachen — die nächste
 * Ebene der Kette übernimmt.
 * ------------------------------------------------------------
 */

window.BOS_ZEITKONTEXT = {

  FIRESTORE_COLLECTION: 'bos_zeitkontext',
  LOCALSTORAGE_KEY: 'bos_zeitkontext_lokal',

  /**
   * Ermittelt den Zeitkontext für ein Datum nach der Prioritätskette
   * Firestore > localStorage > Datei/Boden.
   *
   * @param {firebase.firestore.Firestore} db
   * @param {string} datumStr  'YYYY-MM-DD'
   * @returns {Promise<{offen: boolean, grund: string|null, hamsterStufe: 0|1|2|3, quelle: 'firestore'|'lokal'|'datei'}>}
   */
  async status(db, datumStr) {
    const firestoreEintrag = await this._holeFirestore(db, datumStr);
    if (firestoreEintrag) {
      return { ...firestoreEintrag, quelle: 'firestore' };
    }

    const lokalerEintrag = this._holeLokal(datumStr);
    if (lokalerEintrag) {
      return { ...lokalerEintrag, quelle: 'lokal' };
    }

    return { ...this._holeReferenz(datumStr), quelle: 'datei' };
  },

  /**
   * NEU 13.12.2026 — Zeitkontext für JEDEN Tag von..bis (beide eingeschlossen) mit EINER
   * Firestore-Abfrage (Wochenansicht im Tageskontext global; siehe Änderungsprotokoll oben).
   *
   * Ohne Lesefehler je Tag exakt dasselbe Objekt wie status(db, tag): Tagesdokument >
   * Gerät (_holeLokal) > Datei (_holeReferenz), gleiche Felder, gleiche Reihenfolge.
   *
   * ANDERS ALS status(): wirft bei jedem Lesefehler — nie null, nie still „Standard“.
   * Eine Antwort aus dem Zwischenspeicher gilt als Fehler (Muster bos_produkte_aus.js).
   * Der Fehler trägt .art, .meldung, .code, .original; Klartext: statusBereichFehlerText(err).
   * Höchstens STATUS_BEREICH_MAX_TAGE Tage, darüber ein Fehler (art 'eingabe').
   * Nur Dokumente mit Datums-ID 'JJJJ-MM-TT' zählen — ein 'aus_…'-Dokument (Sperren,
   * bos_produkte_aus.js) wird nie ein Tag (liegt außerhalb des Bereichs und scheitert am Muster).
   *
   * @param {firebase.firestore.Firestore} db
   * @param {string} von  'YYYY-MM-DD'
   * @param {string} bis  'YYYY-MM-DD' (nicht vor von)
   * @param {{zeitlimitMs?: number}} [opt]
   * @returns {Promise<Object<string, {offen: boolean, grund: string|null, hamsterStufe: 0|1|2|3, quelle: 'firestore'|'lokal'|'datei'}>>}
   */
  STATUS_BEREICH_MAX_TAGE: 62,

  async statusBereich(db, von, bis, opt) {
    opt = opt || {};
    const tage = this._sbTage(von, bis);
    let snap;
    try {
      if (!db || typeof db.collection !== 'function') throw this._sbFehler('fehler', 'Datenbank nicht bereit.');
      const warte = window.BOS_AUTH_READY;
      if (warte && typeof warte.then === 'function') await warte;
      const fb = window.firebase;
      if (!fb || !fb.firestore || !fb.firestore.FieldPath) throw this._sbFehler('fehler', 'Firebase ist nicht geladen.');
      const pfad = fb.firestore.FieldPath.documentId();
      const q = db.collection(this.FIRESTORE_COLLECTION)
        .where(pfad, '>=', tage[0])
        .where(pfad, '<=', tage[tage.length - 1]);
      snap = await this._sbMitZeitlimit(q.get({ source: 'server' }), opt.zeitlimitMs || 10000);
      if (!snap || typeof snap.forEach !== 'function') throw this._sbFehler('fehler', 'Leere Antwort der Datenbank.');
      if (snap.metadata && snap.metadata.fromCache) {
        const c = new Error('Antwort aus dem Zwischenspeicher');
        c.code = 'unavailable';
        throw c;
      }
    } catch (fehler) {
      throw this._sbUebersetze(fehler);
    }

    const dokumente = {};
    snap.forEach(function (d) {
      const id = (d && d.id) || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(id)) return;          // Pflicht-Filter: nie ein aus_…-Dokument als Tag
      dokumente[id] = (typeof d.data === 'function' ? d.data() : null) || {};
    });

    const ergebnis = {};
    for (const tag of tage) {
      if (Object.prototype.hasOwnProperty.call(dokumente, tag)) {
        const data = dokumente[tag];
        // dieselben drei Zeilen wie _holeFirestore() — dort unverändert
        ergebnis[tag] = {
          offen: data.offen !== false,
          grund: data.grund || null,
          hamsterStufe: this._parseStufe(data.hamsterStufe),
          quelle: 'firestore'
        };
        continue;
      }
      const lokalerEintrag = this._holeLokal(tag);
      if (lokalerEintrag) {
        ergebnis[tag] = { ...lokalerEintrag, quelle: 'lokal' };
        continue;
      }
      ergebnis[tag] = { ...this._holeReferenz(tag), quelle: 'datei' };
    }
    return ergebnis;
  },

  /* Klartext zu einem Fehler aus statusBereich() — für die Anzeige beim Aufrufer. */
  statusBereichFehlerText(err) {
    const m = (err && (err.meldung || err.message)) || this._SB_TEXTE.fehler;
    const o = err && err.original && err.original !== m ? ' (' + err.original + ')' : '';
    return 'Tage konnten nicht geladen werden: ' + m + o;
  },

  /* ---- Hilfen nur für statusBereich() (13.12.2026) ---- */
  _SB_TEXTE: {
    kein_netz: 'Keine Verbindung zur Datenbank.',
    zeitlimit: 'Die Datenbank hat nicht rechtzeitig geantwortet.',
    keine_berechtigung: 'Keine Berechtigung, die Tage zu lesen.',
    kontingent: 'Das Tageskontingent der Datenbank ist aufgebraucht.',
    eingabe: 'Ungültige Eingabe.',
    fehler: 'Unbekannter Fehler der Datenbank.'
  },

  _sbFehler(art, meldung, original) {
    const e = new Error(meldung);
    e.art = art;
    e.meldung = meldung;
    e.original = original ? ((original.code ? original.code + ' — ' : '') + (original.message || String(original))) : '';
    e.code = original && original.code ? original.code : art;
    return e;
  },

  _sbUebersetze(err) {
    if (err && err.art && err.meldung) return err;               // schon unserer
    const c = (err && err.code) || '';
    let art = 'fehler';
    if (c === 'zeitlimit') art = 'zeitlimit';
    else if (c === 'unavailable') art = 'kein_netz';
    else if (c === 'resource-exhausted') art = 'kontingent';
    else if (c === 'permission-denied') art = 'keine_berechtigung';
    else if (/offline/i.test((err && err.message) || '')) art = 'kein_netz';
    return this._sbFehler(art, this._SB_TEXTE[art], err || new Error('unbekannt'));
  },

  _sbMitZeitlimit(promise, ms) {
    let timer;
    const zeit = new Promise(function (_, reject) {
      timer = setTimeout(function () {
        const e = new Error('Zeitlimit ' + (ms / 1000) + ' s überschritten');
        e.code = 'zeitlimit';
        reject(e);
      }, ms);
    });
    return Promise.race([promise, zeit]).finally(function () { clearTimeout(timer); });
  },

  /* Alle Tage von..bis als 'JJJJ-MM-TT', lokal gerechnet (nie toISOString). Wirft bei
     ungültigem Datum, von > bis oder mehr als STATUS_BEREICH_MAX_TAGE Tagen. */
  _sbTage(von, bis) {
    const istDatum = function (s) {
      if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
      const t = s.split('-').map(Number);
      const d = new Date(t[0], t[1] - 1, t[2]);
      return d.getFullYear() === t[0] && d.getMonth() === t[1] - 1 && d.getDate() === t[2];
    };
    const T = this._SB_TEXTE;
    if (!istDatum(von) || !istDatum(bis)) throw this._sbFehler('eingabe', T.eingabe + ' Zeitraum: ' + String(von) + ' bis ' + String(bis));
    if (von > bis) throw this._sbFehler('eingabe', T.eingabe + ' „von“ liegt nach „bis“: ' + von + ' / ' + bis);
    const max = this.STATUS_BEREICH_MAX_TAGE;
    const tage = [];
    const t = von.split('-').map(Number);
    for (let i = 0; ; i++) {
      const d = new Date(t[0], t[1] - 1, t[2] + i);
      const s = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      tage.push(s);
      if (s === bis) break;
      if (tage.length >= max) throw this._sbFehler('eingabe', T.eingabe + ' Zeitraum zu groß: höchstens ' + max + ' Tage (' + von + ' bis ' + bis + ').');
    }
    return tage;
  },

  /**
   * Ebene 1 — Firestore. null, wenn kein Dokument für dieses Datum
   * existiert oder die Abfrage fehlschlägt (dann übernimmt die
   * nächste Ebene, kein Absturz).
   */
  async _holeFirestore(db, datumStr) {
    try {
      const doc = await db.collection(this.FIRESTORE_COLLECTION).doc(datumStr).get();
      if (!doc.exists) return null;
      const data = doc.data() || {};
      return {
        offen: data.offen !== false,
        grund: data.grund || null,
        hamsterStufe: this._parseStufe(data.hamsterStufe)
      };
    } catch (fehler) {
      console.warn('BOS_ZEITKONTEXT._holeFirestore: Abfrage fehlgeschlagen, Fallback auf localStorage/Datei.', fehler);
      return null;
    }
  },

  /**
   * Admin-Schreibzugriff — Ebene 1. Setzt (oder überschreibt) den
   * Zeitkontext für ein Datum in Firestore. Last-Write-Wins, kein
   * Merge mit einem evtl. vorhandenen Dokument nötig (Zustand, keine
   * Messreihe) — wer schreibt, gibt den vollständigen neuen Stand an.
   *
   * @param {firebase.firestore.Firestore} db
   * @param {string} datumStr
   * @param {{offen?: boolean, grund?: string, hamsterStufe?: 0|1|2|3}} eintrag
   * @param {string} [gesetztVon]  z. B. Profilname — rein informativ
   * @returns {Promise<boolean>} true bei Erfolg
   */
  /* Letzter Fehler aus setzeFirestore() — NEU 21.09.2026 (B-40).
     setzeFirestore() wirft absichtlich nicht, sondern liefert true/false
     (T-84); feiertage.html baut ausdrücklich darauf auf. Dieser Vertrag
     bleibt. Nur ging dabei der GRUND verloren: ein Aufrufer sah
     "fehlgeschlagen", aber nicht "keine Berechtigung". Seit Etappe 3.4
     lehnt der Server das globale Schreiben für alle außer der Planung
     ab — ohne Grund hält ein Kollege die Seite dann für kaputt statt
     für richtig verriegelt. Aufrufer lesen den Grund hier nach. */
  letzterFehler: null,

  /* Klartext zum letzten Fehler — für die Anzeige beim Aufrufer. */
  grundDesLetztenFehlers() {
    var f = this.letzterFehler;
    if (!f) return '';
    if (f.code === 'permission-denied') {
      return 'Keine Berechtigung — global speichern darf nur die Planung. ' +
             'Auf diesem Gerät lokal speichern geht weiterhin.';
    }
    if (f.code === 'unavailable') {
      return 'Keine Verbindung zu Firestore.';
    }
    return (f.code ? f.code + ' — ' : '') + (f.message || String(f));
  },

  async setzeFirestore(db, datumStr, eintrag, gesetztVon) {
    this.letzterFehler = null;
    try {
      await db.collection(this.FIRESTORE_COLLECTION).doc(datumStr).set({
        offen: eintrag.offen !== false,
        grund: eintrag.grund || null,
        hamsterStufe: this._parseStufe(eintrag.hamsterStufe),
        gesetztVon: gesetztVon || null,
        ts: firebase.firestore.FieldValue.serverTimestamp()
      });
      return true;
    } catch (fehler) {
      this.letzterFehler = fehler;
      console.warn('BOS_ZEITKONTEXT.setzeFirestore: Schreiben fehlgeschlagen.', fehler);
      return false;
    }
  },

  /**
   * Ebene 2 — localStorage, profilgebunden. null, wenn kein aktives
   * Profil ermittelbar ist oder kein Eintrag für dieses Datum existiert.
   */
  _holeLokal(datumStr) {
    try {
      const launcherState = JSON.parse(localStorage.getItem('bos_launcher_state_v2') || 'null');
      const profileId = launcherState?.activeProfileId;
      if (!profileId) return null;

      const alle = JSON.parse(localStorage.getItem(this.LOCALSTORAGE_KEY) || '{}');
      const eintrag = alle?.[profileId]?.[datumStr];
      if (!eintrag) return null;

      return {
        offen: eintrag.offen !== false,
        grund: eintrag.grund || null,
        hamsterStufe: this._parseStufe(eintrag.hamsterStufe)
      };
    } catch (fehler) {
      console.warn('BOS_ZEITKONTEXT._holeLokal: localStorage nicht lesbar, Fallback auf Datei.', fehler);
      return null;
    }
  },

  /**
   * Ebene 3 — Datei/Boden. Für offen/grund: System-Standard aus
   * bos_zeitkontext_referenz.js. Geschlossen ist hier NUR ein Feiertag
   * (typ 'feiertag'); Schulferien und alles andere sind offen, `grund`
   * nennt dann nur den Namen (reine Information, kein „zu“). Seit
   * 13.10.2026, siehe Header. Betriebsurlaub gibt es nicht (Ulf 14:03) —
   * wer einen Tag schließen will, nutzt den Zeitkontext-Editor.
   * Für hamsterStufe gibt es keinen Datei-Boden — Standard ist Stufe 0
   * (kein Hamster), siehe Header. Fehlt die Referenzdatei (nicht
   * eingebunden), gilt der Tag als offen — graceful degradation.
   * ~~Bis 13.10.2026: offen = (kein besonderer Tag) — Ferien waren „zu“.~~
   */
  _holeReferenz(datumStr) {
    const besonders = window.BOS_IST_BESONDERER_TAG?.(datumStr) ?? null;
    const istFeiertag = !!besonders && besonders.typ === 'feiertag';

    return {
      offen: !istFeiertag,
      grund: besonders?.name ?? null,
      hamsterStufe: 0
    };
  },

  /**
   * Schreibt ein lokales Nutzer-Override in localStorage, profilgebunden.
   * Bewusst synchron (kein Firestore-Zugriff) — das ist genau der Zweck
   * der lokalen Ebene: sofort verfügbar, ohne Admin-Rechte.
   *
   * @param {string} datumStr
   * @param {{offen?: boolean, grund?: string, hamsterStufe?: 0|1|2|3}} eintrag
   * @returns {boolean} true bei Erfolg, false wenn kein Profil ermittelbar war
   */
  setzeLokal(datumStr, eintrag) {
    try {
      const launcherState = JSON.parse(localStorage.getItem('bos_launcher_state_v2') || 'null');
      const profileId = launcherState?.activeProfileId;
      if (!profileId) return false;

      const alle = JSON.parse(localStorage.getItem(this.LOCALSTORAGE_KEY) || '{}');
      alle[profileId] = alle[profileId] || {};
      alle[profileId][datumStr] = {
        offen: eintrag.offen !== false,
        grund: eintrag.grund || null,
        hamsterStufe: this._parseStufe(eintrag.hamsterStufe)
      };
      localStorage.setItem(this.LOCALSTORAGE_KEY, JSON.stringify(alle));
      return true;
    } catch (fehler) {
      console.warn('BOS_ZEITKONTEXT.setzeLokal: localStorage nicht beschreibbar.', fehler);
      return false;
    }
  },

  /**
   * Validiert/normalisiert eine Hamster-Stufe auf 0-3. Alles andere
   * (fehlt, falscher Typ, außerhalb 0-3) wird zu 0 — lieber "kein
   * Hamster" als ein unsinniger Wert, der irgendwo unbemerkt eine
   * Bedarfsberechnung verzerrt.
   */
  _parseStufe(wert) {
    const n = Number(wert);
    return (Number.isInteger(n) && n >= 0 && n <= 3) ? n : 0;
  }
};
