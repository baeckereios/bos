/* ============================================================
   plan_text.js — Produktionsplaner: WhatsApp-Texte (Station und Übersicht)
   ------------------------------------------------------------
   Eine Stelle für beide Texte:
   - station(): der Text, den eine Station nach dem Einreichen per
     WhatsApp schickt. Gebaut aus GENAU dem Objekt, das an add() ging
     (Kopie vor dem await), nie neu aus dem Seitenzustand.
   - wochenplan(): der Text der Übersicht, Inhalt wie der Wochenzettel
     (baueWochenzettel() in uebersicht.html, Doku §14 Punkte 1–5).
     Der Zettel selbst bleibt unangetastet; die Übereinstimmung beweist
     _PRUEF_whatsapp_werkzeuge/vergleich_druck_whatsapp.py. Wer den
     Zettel ändert, ändert hier mit und lässt den Vergleich laufen.

   Regeln (wie Zettel und plan_tage.js):
   - Produkte nach Platz in der Produktliste (pos), Unbekannte ans Ende
     nach Name — nicht Object.keys (Firestore sortiert Map-Felder).
   - „hat Tage“: jedes Produkt trägt tage (leeres Array zählt).
   - Spanne Mo–So der Planungswoche, verbreitert um Tage außerhalb.
   - Summe = Summe der Tage; weicht sie vom eingereichten Wert ab,
     steht „⚠ eingereicht: Y“ dabei.
   - Datum LOKAL (getFullYear/getMonth/getDate), nie toISOString.
   - Freitext (Namen, Notizen) ohne Zeilenumbrüche, damit jede Zeile
     eine Zeile bleibt. Kein Firmenname.
   Rein rechnend: kein DOM, kein Firestore, Node-tauglich.

   Einbindung (Station und Übersicht, gleicher Ordner):
     <script src="plan_text.js"></script>
   Export: window.BOS_PLAN_TEXT = { station, wochenplan, wochenplanStruktur,
           ordne, hatTage, spanne, GRENZE, VERSION }

   station(einreichung, { zeit, pos, einheit })
     einreichung = { station, woche:'JJJJ-MM-TT', eingereichtVon, produkte }
     zeit = Date (Erfolg, lokal) · pos = { legacyKey: Platz } · einheit = fn(lk) → 'Bl.'
     → { text, laenge, zuLang, ohneTage }
   wochenplan({ auswahl, stationen:[{station,icon}], stand:{station: einreichung},
                wochenMo: Date, pos, einheit, bestellungen, nachtraege,
                auftraege (BR.auftraege), kennzeichen: fn(b), auftragPasst: fn(a, station),
                jetzt: Date })
     → { text, laenge, zuLang, struktur }

   CHANGELOG
     2026-12-13 · 10:00 · v1.0 · Erstfassung (Baustellen #253/#254,
       Anweisung Nr. 1 KC 08:32, GO Bauplan KC 09:02).
       produktionsplaner/_protokolle/SESSION_2026-12-13_PRODUKTIONSPLANER_WHATSAPP_BAU.md
   ============================================================ */
(function (global) {
  'use strict';

  var GRENZE = 3500;   // Zeichen; darüber sichtbarer Hinweis, trotzdem senden (wie Schnellrechner)
  var WT_LANG = ['SONNTAG', 'MONTAG', 'DIENSTAG', 'MITTWOCH', 'DONNERSTAG', 'FREITAG', 'SAMSTAG'];
  var WT_KURZ = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  function pad2(n) { return String(n).padStart(2, '0'); }
  function ausIso(iso) { var t = String(iso).split('-'); return new Date(Number(t[0]), Number(t[1]) - 1, Number(t[2])); }
  function isoLokal(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function kurz(d) { return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.'; }
  function uhr(d) { return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function voll(d) { return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + uhr(d); }
  function tagKurz(d) { return WT_KURZ[d.getDay()] + ' ' + kurz(d); }
  // Freitext: nie mehrzeilig (eine Notiz mit Umbruch würde sonst eine fremde Zeile anfangen)
  function txt(v) { return String(v === undefined || v === null ? '' : v).replace(/[\r\n\u2028\u2029]+/g, ' '); }
  function einheitFn(f) { return typeof f === 'function' ? function (lk) { return txt(f(lk)); } : function () { return 'Bl.'; }; }

  function hatTage(e) {
    var pr = (e && e.produkte) || {};
    var keys = Object.keys(pr);
    return keys.length > 0 && keys.every(function (lk) { return Array.isArray(pr[lk] && pr[lk].tage); });
  }
  function ordne(produkte, pos) {
    pos = pos || {};
    return Object.keys(produkte || {}).sort(function (a, b) {
      var pa = pos[a], pb = pos[b];
      if (pa !== undefined && pb !== undefined) return pa - pb;
      if (pa !== undefined) return -1;
      if (pb !== undefined) return 1;
      return String(produkte[a].name || a).localeCompare(String(produkte[b].name || b), 'de');
    });
  }
  function spanne(wochenMo, isoListe) {
    var von = new Date(wochenMo), bis = new Date(wochenMo); bis.setDate(bis.getDate() + 6);
    (isoListe || []).forEach(function (iso) { var d = ausIso(iso); if (d < von) von = d; if (d > bis) bis = d; });
    return { von: von, bis: bis };
  }
  function ergebnis(z) { var t = z.join('\n'); return { text: t, laenge: t.length, zuLang: t.length > GRENZE }; }

  // ── Station ────────────────────────────────────────────────────────────
  function station(e, opt) {
    opt = opt || {};
    if (!e || typeof e !== 'object' || !e.produkte) throw new Error('plan_text.js: keine Einreichung zum Schreiben');
    var zeit = opt.zeit instanceof Date ? opt.zeit : new Date();
    var eh = einheitFn(opt.einheit);
    var pr = e.produkte;
    var reihe = ordne(pr, opt.pos);
    var mitTage = hatTage(e);
    var jeTag = {};
    if (mitTage) reihe.forEach(function (lk) { pr[lk].tage.forEach(function (t) { (jeTag[t.datum] = jeTag[t.datum] || []).push({ lk: lk, menge: t.menge }); }); });
    var tage = Object.keys(jeTag).sort();
    var sp = spanne(ausIso(e.woche), tage);
    var z = ['📋 *PRODUKTIONSPLAN · ' + txt(e.station).toUpperCase() + '*'];
    z.push('Woche ' + kurz(sp.von) + '–' + kurz(sp.bis) + ' · eingereicht' + (e.eingereichtVon ? ' von ' + txt(e.eingereichtVon) : '') + ' · ' + tagKurz(zeit) + ', ' + uhr(zeit));
    if (!mitTage) z.push('', '⚠ Ohne Tagesaufteilung eingereicht (alte Fassung der Seite) — hier nur die Wochensumme. Seite neu laden und nochmal einreichen.');
    tage.forEach(function (iso) {
      var d = ausIso(iso);
      z.push('', '*' + WT_LANG[d.getDay()] + ', ' + kurz(d) + '*');
      jeTag[iso].forEach(function (x) { z.push('• ' + txt(pr[x.lk].name || x.lk) + ': ' + txt(x.menge) + ' ' + eh(x.lk)); });
    });
    z.push('', '*WOCHENSUMME*');
    reihe.forEach(function (lk) {
      var p = pr[lk], summe = null;
      if (mitTage) summe = p.tage.reduce(function (s, t) { return s + (Number(t.menge) || 0); }, 0);
      var gesamt = mitTage ? summe : p.gesamtProduktion;
      var abw = mitTage && Number(p.gesamtProduktion) !== summe ? ' ⚠ eingereicht: ' + txt(p.gesamtProduktion) : '';
      z.push('• ' + txt(p.name || lk) + ': ' + txt(gesamt) + ' ' + eh(lk) + abw + ' (Endlager ' + txt(p.endlager) + ' ' + eh(lk) + ')');
    });
    z.push('', 'BäckereiOS · ' + voll(zeit));
    var r = ergebnis(z); r.ohneTage = !mitTage; return r;
  }

  // ── Übersicht: wie der Wochenzettel ────────────────────────────────────
  function wochenplanStruktur(d) {
    if (!d || !Array.isArray(d.stationen)) throw new Error('plan_text.js: keine Stationen');
    var stationen = d.auswahl === 'alle' ? d.stationen : d.stationen.filter(function (s) { return s.station === d.auswahl; });
    if (!stationen.length) throw new Error('Unbekannte Station: ' + d.auswahl);
    var stand = d.stand || {};
    var eh = einheitFn(d.einheit);
    var hinweise = [], tagesMap = {}, summen = [];
    stationen.forEach(function (s) {
      var e = stand[s.station];
      if (!e) { hinweise.push(s.icon + ' ' + s.station + ': noch keine Planung eingereicht.'); summen.push({ station: s.station, icon: s.icon, fehlt: true }); return; }
      var mitTage = hatTage(e);
      if (!mitTage) hinweise.push(s.icon + ' ' + s.station + ': Planung ohne Tagesaufteilung eingereicht (ältere Fassung der Station) — bitte neu einreichen.');
      var zeilen = [];
      ordne(e.produkte, d.pos).forEach(function (lk) {
        var p = e.produkte[lk], summe = null;
        if (mitTage) {
          summe = 0;
          p.tage.forEach(function (t) {
            summe += Number(t.menge) || 0;
            tagesMap[t.datum] = tagesMap[t.datum] || {};
            (tagesMap[t.datum][s.station] = tagesMap[t.datum][s.station] || []).push({ lk: lk, name: p.name, menge: t.menge, eh: eh(lk) });
          });
        }
        zeilen.push({ lk: lk, name: p.name, gesamt: mitTage ? summe : p.gesamtProduktion,
                      abw: (mitTage && Number(p.gesamtProduktion) !== summe) ? p.gesamtProduktion : null, endlager: p.endlager, eh: eh(lk) });
      });
      summen.push({ station: s.station, icon: s.icon, fehlt: false, von: e.eingereichtVon || 'unbekannt', zeilen: zeilen });
    });
    var produktTage = Object.keys(tagesMap).sort();
    var sp = spanne(d.wochenMo, produktTage);
    var vonS = isoLokal(sp.von), bisS = isoLokal(sp.bis);
    var sonstJeTag = {}, sonstWeitere = {};
    (d.auftraege || []).forEach(function (a) {
      if (a.datum < vonS || a.datum > bisS) return;
      var sonst = a.positionen.filter(function (p) { return p.art === 'sonstiges'; });
      if (!sonst.length) return;
      var dazu = d.auswahl === 'alle' || d.auftragPasst(a, d.auswahl);
      if (dazu) sonst.forEach(function (p) { (sonstJeTag[a.datum] = sonstJeTag[a.datum] || []).push({ text: p.text, notiz: p.notiz || '' }); });
      else sonstWeitere[a.datum] = (sonstWeitere[a.datum] || 0) + sonst.length;
    });
    Object.keys(sonstJeTag).concat(Object.keys(sonstWeitere)).forEach(function (iso) { if (!tagesMap[iso]) tagesMap[iso] = {}; });
    var tage = Object.keys(tagesMap).sort().map(function (iso) {
      var st = [];
      stationen.forEach(function (s) {
        var zeilen = tagesMap[iso][s.station];
        if (!zeilen || !zeilen.length) return;
        var ordnung = ordne(stand[s.station].produkte, d.pos);
        zeilen = zeilen.slice().sort(function (a, b) { return ordnung.indexOf(a.lk) - ordnung.indexOf(b.lk); });
        st.push({ station: s.station, icon: s.icon, zeilen: zeilen });
      });
      return { iso: iso, stationen: st, sonst: sonstJeTag[iso] || [], weitere: sonstWeitere[iso] || 0 };
    });
    var passt = function (x) { return d.auswahl === 'alle' || x === d.auswahl; };
    var neueBst = (d.bestellungen || []).filter(function (b) { return passt(b.station) && b.datum >= vonS && b.datum <= bisS && d.kennzeichen(b) === 'neu'; })
      .map(function (b) { return { station: b.station, datum: b.datum, produkt: b.produktName, menge: String(b.menge).replace('.', ','), eh: eh(b.legacyKey), notiz: b.notiz || '', von: b.eingetragenVon || '—' }; });
    var nachtraege = (d.nachtraege || []).filter(function (n) { return passt(n.station); })
      .map(function (n) { return { station: n.station, produkt: n.produktName, menge: String(n.menge), eh: eh(n.legacyKey), von: n.eingetragenVon || '—' }; });
    return { titelName: d.auswahl === 'alle' ? 'Alle Stationen' : d.auswahl, alle: d.auswahl === 'alle', von: sp.von, bis: sp.bis,
             hinweise: hinweise, keineTage: !produktTage.length, tage: tage, summen: summen, neueBst: neueBst, nachtraege: nachtraege };
  }

  function wochenplanText(s, jetzt) {
    var z = ['📋 *WOCHENPLAN · ' + txt(s.titelName).toUpperCase() + '*', 'Woche ' + kurz(s.von) + '–' + kurz(s.bis)];
    if (s.hinweise.length) { z.push('', '⚠ *HINWEISE*'); s.hinweise.forEach(function (h) { z.push('• ' + txt(h)); }); }
    if (s.keineTage) z.push('', '_Keine Tagesmengen vorhanden._');
    s.tage.forEach(function (t) {
      var d = ausIso(t.iso);
      z.push('', '*' + WT_LANG[d.getDay()] + ', ' + kurz(d) + '*');
      t.stationen.forEach(function (st) {
        z.push(st.icon + ' _' + txt(st.station) + '_');
        st.zeilen.forEach(function (x) { z.push('• ' + txt(x.name || x.lk) + ': ' + txt(x.menge) + ' ' + x.eh); });
      });
      if (t.sonst.length || t.weitere) {
        z.push('✎ _Sonstige Bestellungen_');
        t.sonst.forEach(function (p) { z.push('• ' + txt(p.text) + (p.notiz ? ' — ' + txt(p.notiz) : '')); });
        if (t.weitere) z.push('+ ' + t.weitere + ' weitere sonstige ' + (t.weitere === 1 ? 'Bestellung' : 'Bestellungen') + ' (Auswahl „Alle Stationen“)');
      }
    });
    z.push('', '*WOCHENSUMME*');
    s.summen.forEach(function (st) {
      if (st.fehlt) { z.push(st.icon + ' *' + txt(st.station) + '*: noch keine Planung eingereicht.'); return; }
      z.push(st.icon + ' *' + txt(st.station) + '* · eingereicht von ' + txt(st.von));
      st.zeilen.forEach(function (x) { z.push('• ' + txt(x.name || x.lk) + ': ' + txt(x.gesamt) + ' ' + x.eh + (x.abw !== null ? ' ⚠ eingereicht: ' + txt(x.abw) : '') + ' (Endlager ' + txt(x.endlager) + ' ' + x.eh + ')'); });
    });
    z.push('', '*➕ NACHBESTELLUNGEN*');
    if (!s.neueBst.length && !s.nachtraege.length) z.push('_Keine Nachbestellungen für diese Planungswoche' + (s.alle ? '' : ' und Station') + '._');
    s.neueBst.forEach(function (b) { z.push('• ' + (s.alle ? txt(b.station) + ' · ' : '') + tagKurz(ausIso(b.datum)) + ' · ' + txt(b.produkt) + ' +' + txt(b.menge) + ' ' + b.eh + (b.notiz ? ' · ' + txt(b.notiz) : '') + ' · von ' + txt(b.von)); });
    s.nachtraege.forEach(function (n) { z.push('• ' + (s.alle ? txt(n.station) + ' · ' : '') + txt(n.produkt) + ' +' + txt(n.menge) + ' ' + n.eh + ' · alter Nachtrag (ohne Tag) · von ' + txt(n.von)); });
    z.push('', 'BäckereiOS · ' + voll(jetzt instanceof Date ? jetzt : new Date()));
    return ergebnis(z);
  }

  function wochenplan(d) {
    var s = wochenplanStruktur(d);
    var r = wochenplanText(s, d.jetzt);
    r.struktur = s;
    return r;
  }

  var api = { station: station, wochenplan: wochenplan, wochenplanStruktur: wochenplanStruktur,
              ordne: ordne, hatTage: hatTage, spanne: spanne, GRENZE: GRENZE, VERSION: '1.0' };
  global.BOS_PLAN_TEXT = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
