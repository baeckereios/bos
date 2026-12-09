/* ============================================================
   bos_teilen.js — BäckereiOS Standard-Teilen (Grundstufe)
   ------------------------------------------------------------
   Eine Mechanik für alle Satelliten, die etwas verschicken wollen
   (Checkliste §14 „Standard-Teilen-Funktion“). Bewusst klein:
   nur der WhatsApp-Link. Kein Teilen-Menü des Geräts, keine Bilder,
   keine Formatierungs-Helfer — was andere Satelliten später brauchen,
   kommt später und wird erst in Checkliste §14 eingetragen.

   Einbindung (Satellit, eine Ebene unter Root):
     <script src="../bos_teilen.js"></script>

   ── API ─────────────────────────────────────────────────────
   BOS_TEILEN.whatsappLink(text) → 'https://wa.me/?text=…'
     Text wird mit encodeURIComponent kodiert (Umlaute, &, Emoji,
     Zeilenumbrüche, WhatsApp-Fett mit *). Leerer Text oder kein
     String → Error mit lesbarer Meldung.
   BOS_TEILEN.whatsapp(text)
     Öffnet den Link über einen echten Anker-Klick (<a target=_blank>).
     MUSS direkt aus einem Nutzer-Klick heraus aufgerufen werden —
     nie aus einem setTimeout oder nach einem await, sonst blockt der
     Browser bzw. die installierte PWA das Öffnen.
     Fehler → console.error UND Error mit lesbarer Meldung; der
     Aufrufer zeigt err.message sichtbar in seiner Oberfläche.

   Kein Firebase, kein Datum. Node-tauglich (module.exports) für Tests.

   ── Änderungsprotokoll ──────────────────────────────────────
   2026-12-09 · 02:05 · v0.1 · Erstversion (Grundstufe)
     Erster Aufrufer: schnellrechner.html v0.25 (Sammelliste).
     Anweisung ANWEISUNG_2026-12-09_SCHNELLRECHNER_SAMMELLISTE.md §4,
     Freigabe Kontroll-Chat 09.12.2026, 01:58.
     schnellrechner/_protokolle/SESSION_2026-12-09_SCHNELLRECHNER_SAMMELLISTE_BAU.md
   ============================================================ */
(function (global) {
  'use strict';

  var WA_BASIS = 'https://wa.me/?text=';

  function whatsappLink(text) {
    if (typeof text !== 'string') {
      throw new Error('WhatsApp-Text fehlt (bekommen: ' + (text === null ? 'null' : typeof text) + ') — nichts zu senden');
    }
    if (text.trim() === '') {
      throw new Error('WhatsApp-Text ist leer — nichts zu senden');
    }
    return WA_BASIS + encodeURIComponent(text);
  }

  function whatsapp(text) {
    var link;
    try {
      link = whatsappLink(text);
    } catch (fehler) {
      console.error('BOS_TEILEN.whatsapp: Link nicht baubar.', fehler);
      throw fehler;
    }
    var doc = global.document;
    if (!doc || !doc.body || typeof doc.createElement !== 'function') {
      var ohneSeite = new Error('WhatsApp kann hier nicht geöffnet werden (keine Seite geladen)');
      console.error('BOS_TEILEN.whatsapp:', ohneSeite);
      throw ohneSeite;
    }
    var a;
    try {
      a = doc.createElement('a');
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.display = 'none';
      doc.body.appendChild(a);
      a.click();
    } catch (fehler) {
      console.error('BOS_TEILEN.whatsapp: Öffnen fehlgeschlagen.', fehler);
      throw new Error('WhatsApp ließ sich nicht öffnen: ' + (fehler && fehler.message ? fehler.message : String(fehler)));
    } finally {
      if (a && a.parentNode) a.parentNode.removeChild(a);
    }
    return link;
  }

  var api = { whatsappLink: whatsappLink, whatsapp: whatsapp, VERSION: '0.1' };
  global.BOS_TEILEN = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
