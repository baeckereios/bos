/**
 * bos_hamster.js
 * ------------------------------------------------------------
 * Zentrale Host-Funktion für die Hamster-Berechnung: wie stark wird
 * der Bedarf eines Produkts an einem Tag erhöht, wenn für diesen Tag
 * eine Hamster-Stufe (1-3) gesetzt ist.
 *
 * ERSETZT ZWEI WIDERSPRÜCHLICHE ALTSYSTEM-DATEIEN (Fundament §6,
 * Bekannte Bugs — am 29.08.2026 live bestätigt anhand der echten
 * Dateien):
 *   - hamster_gehirn.js:  berechne(level, need, satNeed, bos),
 *                         icon(level) — level als Zahl 1-3
 *   - hamster_logik.js:   berechne(stufe, needs, bosIdx),
 *                         label(stufe) — stufe als String 'hamster_2',
 *                         kompletter needs-Array statt Einzelwert,
 *                         UND fehlender Modus 'faktor_samstag' — mit
 *                         der echten hamster_config.json (Stufe 3 =
 *                         faktor_samstag) hätte diese Datei bei Stufe 3
 *                         still falsch gerechnet (Fallback auf
 *                         unveränderten Bedarf, siehe default-Zweig).
 * Diese Datei hier ist die einzige, für V2 gültige Version — an
 * hamster_gehirn.js angelehnt (deren Modi zur echten Config passen),
 * mit Icon-Funktion und Signatur bewusst beibehalten.
 *
 * WICHTIG — WAS HAMSTER NICHT IST (Korrektur einer eigenen Fehlannahme
 * vom 29.08.2026, siehe SESSION_2026-08-29_HAMSTER_KONZEPT.md): Hamster
 * ist KEINE aus dem Kalender automatisch abgeleitete Größe und hat mit
 * Ferien nichts zu tun. Es ist eine manuelle Tages-Zuweisung (Stufe
 * 0-3), die ein Mensch setzt — typischerweise für den/die Tag(e) vor
 * einem Feiertag, weil Kunden dann vorher mehr einkaufen. WO diese
 * Zuweisung pro Tag herkommt, regelt bos_zeitkontext.js (Firestore >
 * localStorage > Stufe 0 als Boden) — diese Datei hier weiß nichts von
 * Tagen oder Kalendern, sie rechnet nur: gegeben eine Stufe und die
 * Bedarfszahlen eines Produkts, was ist der angepasste Bedarf.
 *
 * EINE HOST-FUNKTION, EIN AUFRUFER-VERTRAG: berechne() nimmt bewusst
 * einzelne Zahlen entgegen (normaler Bedarf des Tages + Samstags-
 * Bedarf), nicht den ganzen needs-Array wie hamster_logik.js — der
 * Aufrufer (künftig die Produktionskette) weiß bereits, welcher
 * Wochentag gerade gerechnet wird, und kann die passenden Werte aus
 * seinem eigenen needs-Array selbst herausgreifen. Das hält diese
 * Datei von der genauen Struktur des needs-Arrays unabhängig.
 *
 * KONFIGURATION: bos_hamster_config.json (Root-Ebene, ein Schreiber,
 * daher Datei statt Firestore — analog produkt_config.json). Definiert
 * je Stufe Bezeichnung, Emoji, Rechenmodus und ggf. Faktoren. init()
 * MUSS vor icon()/berechne() abgeschlossen sein (await), sonst greift
 * der eingebaute Fallback (siehe FALLBACK unten, identisch zur echten
 * hamster_config.json vom 29.08.2026).
 *
 * MODI (identisch zur echten Config, siehe hamster_config_editor.html):
 *   mittelwert_samstag  →  ceil((satNeed + need) / 2)
 *   samstag              →  satNeed
 *   faktor                →  bos===5 ? satNeed*faktor_samstag : need*faktor_normal
 *   faktor_samstag        →  satNeed * faktor  (garantiert mehr als Stufe "samstag")
 *
 * Einbindung (Unterordner-Satellit):
 *   <script src="../bos_hamster.js"></script>
 * Root nutzt ./bos_hamster.js, Unterordner-Satelliten ../.
 *
 * VERDRAHTET (seit 03.09.2026): `bos_produktionskette.js` ruft diese Datei
 * pro Tag über `berechne()`/`verbrauchAn()` auf, sobald `tagesTypen[i]`
 * einen `hamster_N`-Wert liefert (Produktionsplaner-Stationsseiten sind
 * der erste echte Aufrufer). Bis dahin war diese Datei eigenständig
 * lauffähig und getestet (Testfälle vom 29.08.2026), aber unverdrahtet.
 *
 * ÄNDERUNGSPROTOKOLL:
 * 29.08.2026 — Erstversion, ersetzt die zwei Altsystem-Dateien.
 * 03.09.2026 — Fix: init() nutzte document.currentScript?.src zum
 *              Aufrufzeitpunkt, das ist bei externem Aufruf (nach dem
 *              eigenen Laden, insb. aus einem Event-Handler) immer leer
 *              oder zeigt auf den Aufrufer, nie auf diese Datei — löste
 *              die Basis-URL für Aufrufer außerhalb des Root-Ordners
 *              falsch auf. Bisher folgenlos (Catch-Fallback entspricht
 *              exakt der echten Config), jetzt korrekt über eine beim
 *              eigenen Laden gemerkte Script-URL gelöst. Erster echter
 *              externer Aufruf: Produktionsplaner-Stationsseiten.
 * 14.12.2026 · 09:37 — Quelle melden (#265, Weg b, Freigabe KC Nr. 23):
 *              init() löst jetzt mit { quelle: 'datei'|'ersatz', grund }
 *              auf statt mit undefined; neu quelle() und ersatz().
 *              Gründe für Ersatz: 'HTTP <Status>' (neu: r.ok wird
 *              geprüft), 'Datei ist kein gültiges JSON: …', 'Netzwerk: …',
 *              'stufen fehlt in der Datei', 'Zeitüberschreitung'.
 *              Neu optional init({ zeitlimitMs }): nach Ablauf gilt der
 *              Ersatz für diesen Aufruf endgültig, eine spätere Antwort
 *              schaltet NICHT still um. Ohne Angabe kein Zeitlimit (wie
 *              bisher). Am Rechnen ändert sich nichts: berechne(),
 *              icon(), FALLBACK unverändert, Ersatz bei jedem Fehler wie
 *              bisher. Zwei Grenzfälle rechnen jetzt mit dem Ersatz statt
 *              mit der Antwort: Status ≠ 2xx mit gültigem JSON, und eine
 *              Datei ohne „stufen“ (vorher: jede Stufe = Normalbedarf).
 *              Bisherige Aufrufer benutzen den Rückgabewert nicht.
 *              Erster Nutzer: Schnellrechner v0.37 (wartet vor der ersten
 *              Rechnung, zeigt bei Ersatz einen Hinweis).
 *              SESSION_2026-12-14_DRUCK_ZWEI_SEITEN_BAU.md
 * ------------------------------------------------------------
 */

window.BOS_HAMSTER = (function () {

  // Eigene Script-URL JETZT merken (während dieser Datei selbst synchron
  // ausgeführt wird, ist document.currentScript korrekt gesetzt). init()
  // wird aber immer von AUSSEN aufgerufen, meist deutlich später (z.B. aus
  // einem window.addEventListener('load', ...)) — zu dem Zeitpunkt zeigt
  // document.currentScript entweder auf den aufrufenden Script-Tag oder
  // (aus einem Event-Handler heraus) auf gar nichts (null), nie mehr auf
  // diese Datei selbst. Ohne dieses Vor-Merken hätte init() für jeden
  // Aufrufer außerhalb des Root-Ordners (z.B. produktionsplaner/*.html)
  // die falsche Basis-URL berechnet und wäre über den Catch-Fallback still
  // auf FALLBACK zurückgefallen — bisher folgenlos, weil FALLBACK exakt
  // der echten Config entspricht, aber technisch trotzdem kaputt (Fund
  // 03.09.2026, beim ersten echten Abgleich mit der echten Config-Datei).
  const _eigeneScriptUrl = document.currentScript ? document.currentScript.src : location.href;

  let _config = null;
  // 14.12.2026 (#265): woher die gerade gültigen Werte stammen
  let _quelle = { quelle: 'ersatz', grund: 'init() nicht aufgerufen' };

  // Fallback, falls bos_hamster_config.json nicht geladen werden kann —
  // identisch zur echten, von Ulf bereitgestellten Config vom 29.08.2026.
  const FALLBACK = {
    stufen: {
      hamster_1: { bezeichnung: 'Leicht erhöht',  emoji: '🐹',       modus: 'mittelwert_samstag' },
      hamster_2: { bezeichnung: 'Samstag-Niveau', emoji: '🐹🐹',     modus: 'samstag' },
      hamster_3: { bezeichnung: 'Maximal',        emoji: '🐹🐹🐹',   modus: 'faktor_samstag', faktor: 1.5 }
    }
  };

  function _kopie(q) { return { quelle: q.quelle, grund: q.grund }; }

  /**
   * Lädt bos_hamster_config.json. Sollte vor berechne()/icon()
   * abgeschlossen sein (await) — schlägt die Ladung fehl, greift der
   * Fallback automatisch, kein Absturz.
   * @param {{zeitlimitMs?: number}} [opt] optional: nach so vielen ms gilt
   *        für DIESEN Aufruf endgültig der Ersatz (Grund 'Zeitüberschreitung')
   * @returns {Promise<{quelle: 'datei'|'ersatz', grund: string}>} löst nie ab
   */
  function init(opt) {
    const zeitlimit = opt && Number(opt.zeitlimitMs) > 0 ? Number(opt.zeitlimitMs) : 0;
    let entschieden = false;
    _quelle = { quelle: 'ersatz', grund: 'Datei wird noch geladen' };
    function setze(cfg, grund) {
      if (entschieden) return _kopie(_quelle);   // schon entschieden (Zeitlimit): späte Antwort zählt nicht
      entschieden = true;
      _config = cfg || FALLBACK;
      _quelle = cfg ? { quelle: 'datei', grund: '' } : { quelle: 'ersatz', grund: grund };
      return _kopie(_quelle);
    }
    const laden = Promise.resolve()
      .then(function () { return fetch(new URL('bos_hamster_config.json', _eigeneScriptUrl).href, { cache: 'no-store' }); })
      .then(function (r) {
        if (!r.ok) throw { grund: 'HTTP ' + r.status };
        return r.text();
      })
      .then(function (text) {
        let cfg;
        try { cfg = JSON.parse(text); } catch (e) { throw { grund: 'Datei ist kein gültiges JSON: ' + (e && e.message || e) }; }
        if (!cfg || typeof cfg !== 'object' || !cfg.stufen || typeof cfg.stufen !== 'object') throw { grund: 'stufen fehlt in der Datei' };
        return setze(cfg, '');
      })
      .catch(function (e) {
        const grund = e && e.grund ? e.grund : 'Netzwerk: ' + (e && e.message || e);
        if (!entschieden) console.warn('BOS_HAMSTER: bos_hamster_config.json nicht geladen (' + grund + ') — eingebaute Werte gelten.');
        return setze(null, grund);
      });
    if (!zeitlimit) return laden;
    return Promise.race([laden, new Promise(function (fertig) {
      setTimeout(function () {
        if (!entschieden) console.warn('BOS_HAMSTER: bos_hamster_config.json nach ' + zeitlimit + ' ms nicht da — eingebaute Werte gelten für diesen Seitenaufruf.');
        fertig(setze(null, 'Zeitüberschreitung'));
      }, zeitlimit);
    })]);
  }

  /** Woher die gerade gültigen Werte stammen (Kopie). */
  function quelle() { return _kopie(_quelle); }

  /** Die eingebauten Ersatzwerte (Kopie), z. B. für einen Hinweistext. */
  function ersatz() { return JSON.parse(JSON.stringify(FALLBACK)); }

  /**
   * Gibt das Emoji für eine Hamster-Stufe zurück.
   * @param {number} level 1|2|3
   * @returns {string}
   */
  function icon(level) {
    const cfg = _config || FALLBACK;
    const s = cfg.stufen && cfg.stufen['hamster_' + level];
    if (s && s.emoji) return s.emoji;
    return FALLBACK.stufen['hamster_' + level]
      ? FALLBACK.stufen['hamster_' + level].emoji
      : '🐹';
  }

  /**
   * Berechnet den angepassten Bedarf für einen Hamster-Tag.
   *
   * @param {number} level    Hamster-Stufe 1|2|3 (Stufe 0 = kein Hamster,
   *                          diese Funktion für Stufe 0 gar nicht erst
   *                          aufrufen — der Aufrufer prüft das vorher)
   * @param {number} need     normaler Bedarf des Produkts an diesem Tag
   * @param {number} satNeed  Samstags-Bedarf desselben Produkts
   * @param {number} bos      BOS-Wochentag-Index, 0=Mo … 6=So (nur für
   *                          Modus 'faktor' relevant, um zwischen
   *                          faktor_normal/faktor_samstag zu wählen)
   * @returns {number}        angepasster Bedarf, ganzzahlig aufgerundet
   */
  function berechne(level, need, satNeed, bos) {
    const cfg = _config || FALLBACK;
    const s = cfg.stufen && cfg.stufen['hamster_' + level];

    if (!s) {
      // Unbekannte Stufe (z. B. 0 versehentlich hier reingereicht) —
      // unveränderten Bedarf zurückgeben statt zu raten.
      return need;
    }

    switch (s.modus) {
      case 'mittelwert_samstag':
        return Math.ceil((satNeed + need) / 2);

      case 'samstag':
        return satNeed;

      case 'faktor': {
        const f = bos === 5
          ? (parseFloat(s.faktor_samstag) || 1.5)
          : (parseFloat(s.faktor_normal) || 2.0);
        return Math.ceil(need * f);
      }

      case 'faktor_samstag':
        return Math.ceil(satNeed * (parseFloat(s.faktor) || 1.5));

      default:
        return need;
    }
  }

  return { init: init, icon: icon, berechne: berechne, quelle: quelle, ersatz: ersatz };

}());
