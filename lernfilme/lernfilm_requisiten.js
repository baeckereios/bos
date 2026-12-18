/*
  BäckereiOS · Lernfilme
  lernfilm_requisiten.js – Requisiten, die nur die Lernfilme brauchen.
  Stand: 17.12.2026, 08:18 Uhr MEZ (Bau-Chat Tour)
  ÄNDERUNGEN
    2026-12-17 · 08:18 · Requisiten für „Der Drache im Siedefett“ dazu (fettbad bis ernst), Auftrag Kontroll-Chat 17.12., 07:57,
      Berichtigungen 08:05 und 08:16. Alles Bisherige unverändert. SESSION_2026-12-17_LERNFILM_SIEDEFETT_BAU.md
    2026-12-16 · 07:42 · Requisiten für „Warum blättert mein Blätterteig nicht?“ dazu (blaetterteig bis ofenschnitt) und F.halten für eine
      feste Mindestdauer (Anweisung Kontroll-Chat 15.12., 13:21). Alles Bisherige unverändert. SESSION_2026-12-16_LERNFILM_BLAETTERTEIG_BAU.md
    2026-12-15 · 13:08 · Requisiten für „Das Netz im Weizenteig“ dazu (schuessel bis weizenteigling), eigene Bewegungen lf-….
      Die Requisiten des ersten Films sind unverändert. SESSION_2026-12-15_LERNFILM_WEIZENTEIG_BAU.md
    2026-12-15 · 12:11 · Erstfassung (Anweisung Kontroll-Chat 15.12., 11:58, Teil B), Muster „Warum läuft mein Brot breit?“.
      SESSION_2026-12-15_LERNFILM_BROT_BREIT_BAU.md

  Wird NACH ../tour/tour_kulisse.js geladen und hängt seine Bausteine an dasselbe F (BOS_FIGUREN).
  Die Dateien in ../tour/ bleiben unverändert. Wie dort gilt: Requisiten haben Crumbles braune Kontur (F.K),
  der Boden eines Ortes liegt bei y = 212. Keine Schrift unter 11 Bühneneinheiten.

  WAS ES GIBT (x = Mitte, y = Standfläche, wenn nichts anderes dabeisteht)
    F.etikett(x,y,txt,d,o)        Einblendung: F.chip, erscheint nach d Sekunden. x,y = oben links (o.anker wie F.chip)
                                  o.gross Maßstab (Vorgabe 1.3)
    F.roggenbrot(x,y,art,o)       art 'breit' (flach, viele kleine Risse) | 'hoch' (rund, Mehlringe vom Gärkorb, glatte Kruste); o.gross
    F.sackwagen(x,namen)          Rollwagen mit beschrifteten Säcken; x = links, je Sack 62 breit
    F.sauerteigeimer(x,y)         Eimer mit reifem Sauerteig, Bläschen, Deckel schräg dahinter (Höhe 58)
    F.backmitteltuete(x,y)        Papiertüte ohne Aufdruck (Höhe 58)
    F.einstechthermometer(x,y,txt) x,y = Spitze im Teig; txt = Anzeige, z. B. '27 °C'
    F.gaerkorb(x,y)               runder Gärkorb mit Rillen und Teigling, Schluss oben (Breite 58)
    F.aehre(x,y,o)                Roggenähre, y = Halmfuß; o.h Höhe
    F.backkurve(x,y)              Karte mit fallender Backkurve, 344 × 112, x,y = oben links. Für die Bühne neu gezeichnet
                                  nach zeichnungen/roggenmischbrot-1.svg (gleicher Verlauf, größere Schrift, keine neuen Zahlen)
    F.professor(x,y,d,breite)     Professor Crumble taucht aus dem Loch auf (Bild ../hamster_figur/bilder/professor.png)
  Weizenteig (Farben: F.WOLLE.gliadin, F.WOLLE.glutenin, F.WOLLE.kleber):
    F.schuessel(x,y)              Schüssel mit Brei (Breite 76)
    F.loeffel(x,y)                Löffel mit tropfendem Brei; x,y = Stiel-Ende in der Pfote, zeigt nach rechts
    F.kanne(x,y)                  gekippte Wasserkanne, Griff bei x,y, gießt nach rechts; Strahl fällt bis F.kanne(x,y,tiefe)
    F.wollkorb(x,y,o)             Korb mit zwei Wollknäueln; o.gross · o.quell Sekunde, ab der sie quellen · o.klumpen Pentosane dazwischen
    F.knetarm(x)                  laufender Knethaken über F.kessel(x,…), vor dem Kessel zeichnen
    F.lupe(x,y,r,inhalt,zx,zy)    runde Vergrößerung, Mitte x,y, zeigt auf zx,zy; inhalt um 0,0 gezeichnet
    F.ausschnitt(x,y,w,h,inhalt)  eckige Vergrößerung, x,y = oben links; inhalt um 0,0 = Mitte gezeichnet
    F.strick(r,d)                 Inhalt: zwei Fäden werden Runde für Runde zum Netz
    F.teignetz(w,h,o)             Inhalt: Klebernetz mit Gasblasen und Stärkekörnern nach zeichnungen/kleber-1.svg, linke Hälfte;
                                  o.dehn: dehnt sich aus · o.back Sekunde, ab der es fest wird und Wasser an die Stärke abgibt · o.ohneText
    F.roggenteig(r)               Inhalt: kein Netz, Pentosane zwischen losen Fäden (rechte Hälfte derselben Zeichnung)
    F.spuelbecken(x,klar)         Becken mit Wasserhahn, x = links, 136 breit, Strahl bei x+46; ab Sekunde klar wird das Wasser klar
    F.gummi(x,y)                  Feuchtkleber, hängt an x,y, wird lang und schnurrt zurück
    F.weizenbroetchen(x,y,o)      Brötchen (Breite 58); o.gross
    F.hinweis(x,y,txt,d)          schlichtes Schild zu einem Ding im Bild (keine Einblendung), x = Mitte
    F.weizenteigling(x,y)         runder Teigling, wird eingedrückt und federt zurück (Breite 76)
    F.erst(svg,bis) · F.dann(svg,ab)  zwei Takte in einer Szene: verschwindet bzw. erscheint bei dieser Sekunde
  Blätterteig (Farben: F.TOURIER.teig, F.TOURIER.fett):
    F.blaetterteig(x,y,art,o)     Stück im Anschnitt: 'hoch' (viele Blätter) | 'flach' | 'bruch' (niedrig, gerissene Lagen) |
                                  'fettig' (niedrig, Fett ausgelaufen); Breite 64, o.gross · o.fett Fettlache darunter
    F.schnittbild(x,y,w,h,art,o)  Teiglagen mit Fettschichten von der Seite, x,y = oben links: 'gut' | 'bruch' (Fett in Stücken, Teig gerissen) |
                                  'weich' (Fett hauchdünn, quillt an den Rändern heraus); o.n Teiglagen (Vorgabe 3)
    F.rollholz(x,y,w)             Rollholz von vorn, Mitte x,y, Walze w breit, Griffe je 20 länger
    F.fettplatte(x,y,w,o)         Fettplatte; o.h Höhe · o.weich hängt durch
    F.druecken(x,y,w)             je ein Block Teig (links) und Fett (rechts), beide geben gleich weit nach; x = Mitte zwischen den Blöcken
    F.druckarme(x,y,dx,fell)      die zwei Arme dazu, x,y = Mitte zwischen den Schultern, dx = Abstand der Pfoten von der Mitte
    F.schmelzbalken(x,y)          Karte 224 × 68 mit den zwei Balken Butter und Ziehmargarine, gleiche Farbe, nach
                                  zeichnungen/schmelzbereich-der-fette-1.svg (übrige Fette und Körpertemperatur weggelassen)
    F.kuehlfach(x,y,h)             offenes Kühlfach, 104 breit, ein Boden in der Mitte; Standflächen y+h*.5-4 und y+h-10
    F.einschlag(x,y)              eingeschlagener Teig (Breite 66)
    F.ofenschnitt(x,wort,heiss,d) Etagenofen aufgeschnitten, 112 breit, y 92 bis 212, mit Wort statt Anzeige. heiss: Dampf hebt die Schichten,
                                  sonst läuft das Fett aus. Keine Gradzahl, auch nicht ergänzen.
    F.rieseln(x,y)                Blättchen fallen von x,y
  Siedefett (Farben: F.FETT.hell, F.FETT.mittel, F.FETT.dunkel):
    F.fettbad(x,o)                Fettbackgerät, aufgeschnitten, 136 breit, Beckenrand y 128, obere Füllmarke y 136, Boden y 176.
                                  o.anzeige 'an' | 'aus' | Zahl (springt bei dieser Sekunde von „an“ auf „aus“) | weglassen = ohne Schalter
                                  o.fett 'hell' | 'mittel' | 'dunkel' | 'leer' · o.dunkelt [Sekunde mittel, Sekunde dunkel]
                                  o.spiegel y der Oberfläche (Vorgabe 142, nie kleiner als 138) · o.bewegt {von,bis,d,z} Spiegel verschiebt sich
                                  o.drache Zeichnung aus F.drache, sitzt auf der Oberfläche und fährt mit · o.leuchtet Sekunde, ab der die Marke leuchtet
                                  o.gross Maßstab um die Standfläche
    F.drache(zustand,farbe)       'schlaf' | 'halb' (ein Auge offen) | 'wach' | 'blass'; Fuß bei 0,0, Höhe 36. Kein Feuer.
    F.rauch(x,y,d)                Rauchfahne ab Sekunde d, x,y = Ursprung
    F.siedekurve(x,y)             Karte 344 × 118: Rauchpunkt sinkt, Band „Fett im Gerät, vorzugsweise“. Das Band gilt fürs Fett im Gerät,
                                  NICHT für Berliner, dieses Wort gehört nicht auf die Karte
    F.berliner(x,y,art,o)         'gold' | 'dunkel'; Breite 40, o.gross · F.berlinerhalb(x,y) halbiert: außen dunkel, innen roher Teig mit Türschild
    F.schaumkelle(x,y,inhalt)     Stielende in der Pfote bei x,y, Kelle rechts oben; inhalt liegt auf der Kelle
    F.abtropfgitter(x,y,w)        Gitter auf Füßen, y = Standfläche, Auflage bei y-9
    F.fettkanne(x,y,tiefe,bis)    gekippte Kanne mit flüssigem Fett, Griff bei x,y; Strahl fällt bis tiefe und versiegt bei Sekunde bis
    F.ablauf(x,y,d,z)             Rohr und Behälter links neben dem Becken (x = Beckenrand links), füllt sich ab d in z Sekunden
    F.lappen(x,y)                 wischender Lappen
    F.wandtelefon(x,y) · F.abreisskalender(x,y)  klingelt bzw. verliert drei Blätter
    F.schritt(svg,von,d)          Figur tritt ab Sekunde d um „von“ zurück auf ihren Platz
    F.notschild(x,y,zeichen,wort,zeilen,d)  Notfall-Schild 132 × 114: 'telefon' | 'loescher' | 'wasser' | 'decke'; die letzten zwei sind
                                  durchgestrichen. zeilen = Einblendung, umbrochen
    F.ernst(svg)                  Figur mit ruhigem, geradem Mund und ohne jede Bewegung (Notfall-Szene)
  Für jeden Film:
    F.halten(sekunden)            Mindestdauer, die jedes Tempo übersteht: eine Bewegung, die nichts zeigt. Der Abspieler wartet ihr Ende
                                  plus 0,8 s ab, F.halten(18.2) heißt also mindestens 19 s. Gilt auch bei „Bewegung reduzieren“.
  Neue Requisite: Funktion schreiben, hier eintragen, unten in REQUISITEN aufnehmen. Gibt es den Namen in F schon,
  meldet die Datei das beim Laden sichtbar, statt einen Tour-Baustein still zu überschreiben.

  Bild für F.professor: BOS_FREUNDE.professorBild (Vorgabe siehe PROFESSOR), wie lochPfad in tour_freunde.js.
*/
(function(){
'use strict';
const F=window.BOS_FIGUREN;
if(!F||!F.K||!F.ort)throw new Error('lernfilm_requisiten.js: tour_figuren.js, tour_freunde.js und tour_kulisse.js müssen vorher geladen sein');
const K=F.K;
const PROFESSOR='../hamster_figur/bilder/professor.png';
const st=(f,w)=>`fill="${f}" stroke="${K}" stroke-width="${w||2}" stroke-linejoin="round" stroke-linecap="round"`;
const schrift=(x,y,txt,gr,anker,fett)=>`<text x="${x}" y="${y}" text-anchor="${anker||'middle'}" style="fill:${K};font-size:${gr||11}px;${fett?'font-weight:600;':''}${F.FONT}">${txt}</text>`;
let nr=0;

function etikett(x,y,txt,d,o){
  o=o||{};
  return `<g transform="translate(${x} ${y}) scale(${o.gross||1.3})"><g class="pop" style="--d:${d==null?.5:d}s">${F.chip(0,0,txt,o.anker)}</g></g>`;
}

function roggenbrot(x,y,art,o){
  o=o||{};
  let s;
  if(art==='breit'){
    s=`<path d="M-54 -3 Q-55 -13 -34 -18 Q0 -25 34 -18 Q55 -13 54 -3 Q52 0 46 0 H-46 Q-52 0 -54 -3Z" ${st('#B97B45',2.2)}/>`
      +`<path d="M-42 -11 Q0 -22 42 -11" stroke="#D09A63" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`
      +[[-44,-7,3,-4],[-36,-14,4,5],[-30,-6,-3,-5],[-22,-17,3,6],[-17,-7,5,-3],[-9,-19,-2,6],[-4,-9,4,4],[4,-18,4,5],[9,-6,-3,-5],[16,-16,-3,6],[22,-8,5,-3],[30,-15,-2,6],[36,-6,3,-5],[43,-11,3,4]]
        .map(([a,b,c,e])=>`<path d="M${a} ${b} l${c} ${e} l${c>0?3:-3} ${e>0?-1:1}" stroke="#E3B981" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${a} ${b} l${c} ${e} l${c>0?3:-3} ${e>0?-1:1}" stroke="${K}" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  }else if(art==='hoch'){
    s=`<path d="M-34 -9 C-41 -35 -23 -55 0 -55 C23 -55 41 -35 34 -9 Q32 0 23 0 H-23 Q-32 0 -34 -9Z" ${st('#B06C33',2.2)}/>`
      +`<path d="M-30 -7 Q0 3 30 -7" stroke="#8A5226" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".7"/>`
      +`<ellipse cx="0" cy="-43" rx="9" ry="4" fill="none" stroke="#FBEBD0" stroke-width="3" opacity=".9"/><ellipse cx="0" cy="-39" rx="20" ry="9.5" fill="none" stroke="#FBEBD0" stroke-width="3" opacity=".85"/>`
      +`<path d="M-31 -33 Q-27 -17 0 -16 Q27 -17 31 -33" stroke="#FBEBD0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>`;
  }else throw new Error('Unbekanntes Roggenbrot: '+art);
  return `<g transform="translate(${x} ${y}) scale(${o.gross||1})">${s}</g>`;
}

function sackwagen(x,namen){
  const w=namen.length*62+8;
  const sack=(sx,c,n)=>`<path d="M${sx-26} 187 q-4 -24 1 -38 q2 -8 10 -12 l-3 -8 h36 l-3 8 q8 4 10 12 q5 14 1 38z" ${st(c,2.2)}/>`
    +`<path d="M${sx-15} 137 h30" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`
    +`<rect x="${sx-23}" y="152" width="46" height="20" rx="3" ${st('#FFFDF6',1.6)}/>`+schrift(sx,166,n,12,'middle',true);
  return `<path d="M${x-4} 134 v54" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`
    +namen.map((n,i)=>sack(x+35+i*62,n==='Weizen'?'#F8EBCB':'#D9C7A4',n)).join('')
    +`<rect x="${x-4}" y="187" width="${w+4}" height="8" rx="2" ${st('#C9B79A')}/>`
    +[x+12,x+w-12].map(a=>`<circle cx="${a}" cy="203.5" r="7" ${st('#5F5E5A')}/><circle cx="${a}" cy="203.5" r="2.2" fill="#D3D1C7"/>`).join('');
}

function sauerteigeimer(x,y){
  const blase=(a,b,r)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="#FFF8E8" stroke="#B99A66" stroke-width="1.2"/>`;
  return `<g transform="translate(${x} ${y})">`
    +`<g transform="rotate(16 31 -24)"><ellipse cx="33" cy="-25" rx="7" ry="25" ${st('#DCE8F0',2)}/><ellipse cx="35" cy="-25" rx="3.4" ry="18" fill="none" stroke="#AFC3D1" stroke-width="1.6"/></g>`
    +`<path d="M-27 -46 L-22 -3 Q-21 0 -18 0 H18 Q21 0 22 -3 L27 -46Z" ${st('#F1F5F8',2.2)}/>`
    +`<path d="M-25 -36 H25 L23.5 -23 H-23.5Z" fill="#EAD7AE" opacity=".65"/>`
    +`<path d="M-26 -43 Q-34 -18 0 -14 Q34 -18 26 -43" fill="none" stroke="#8E8A84" stroke-width="1.8"/>`
    +`<ellipse cx="0" cy="-47" rx="28" ry="8" ${st('#E6EAED',2.2)}/>`
    +`<path d="M-23 -47 q2 -10 12 -9 q10 -6 19 0 q13 -2 15 9 q-8 6 -23 6 q-15 0 -23 -6z" fill="#EAD7AE" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>`
    +blase(-13,-49,3.2)+blase(-4,-53,2.3)+blase(3,-47,3.6)+blase(13,-51,2.8)+blase(-6,-45,1.8)+blase(17,-46,1.7)
    +`</g>`;
}

function backmitteltuete(x,y){
  return `<g transform="translate(${x} ${y})"><path d="M-20 0 L-22 -44 H22 L20 0Z" ${st('#EBD3A8',2.2)}/>`
    +`<path d="M-22 -44 l3 -9 h38 l3 9z" ${st('#DDB37A',2.2)}/><path d="M-18 -53 l3 -5 h30 l3 5z" ${st('#EBD3A8',2)}/>`
    +`<path d="M12 -44 L14 0" stroke="#CFAE78" stroke-width="2"/><path d="M-14 -35 l1 25" stroke="#F8EBCB" stroke-width="4" stroke-linecap="round"/></g>`;
}

function einstechthermometer(x,y,txt){
  return `<g transform="translate(${x} ${y})"><path d="M0 0 V-46" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M0 0 V-46" stroke="#D3DADF" stroke-width="2.6" stroke-linecap="round"/>`
    +`<rect x="-7" y="-50" width="14" height="9" rx="2" ${st('#AEB8C0',1.8)}/>`
    +`<rect x="-42" y="-86" width="84" height="37" rx="9" ${st('#F7C86A',2.4)}/><rect x="-35" y="-80" width="70" height="25" rx="4" fill="#EAF3DE" stroke="${K}" stroke-width="1.8"/>`
    +`<g class="pop" style="--d:1.2s">${schrift(0,-61,txt,19,'middle',true)}</g></g>`;
}

function gaerkorb(x,y){
  let r='';
  [-7,-14,-21].forEach((b,i)=>{const w=22+i*3;r+=`<path d="M${-w} ${b} Q0 ${b+5} ${w} ${b}" stroke="#A87640" stroke-width="2" fill="none" stroke-linecap="round"/>`;});
  return `<g transform="translate(${x} ${y})"><path d="M-27 -25 Q0 -51 27 -25Z" ${st('#EAD7AE',2.2)}/>`
    +`<path d="M0 -37 q-8 -1 -13 3 M0 -37 q8 -2 13 2 M0 -37 q-2 4 -6 6 M0 -37 q4 3 6 6" stroke="#A88A58" stroke-width="1.7" fill="none" stroke-linecap="round"/>`
    +`<path d="M-29 -26 Q-27 0 -15 0 H15 Q27 0 29 -26 Q0 -18 -29 -26Z" ${st('#D6A66A',2.2)}/>${r}</g>`;
}

function aehre(x,y,o){
  const h=(o&&o.h)||50,s=h/60;
  let k='';
  for(let i=0;i<5;i++){const b=-28-i*7;
    k+=`<path d="M0 ${b} q-9 -1 -8 -9 q8 1 8 9z M0 ${b} q9 -1 8 -9 q-8 1 -8 9z" ${st('#D9A94E',1.6)}/><path d="M-8 ${b-9} l-4 -8 M8 ${b-9} l4 -8" stroke="${K}" stroke-width="1.1" stroke-linecap="round"/>`;}
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-58" stroke="#8C7A3A" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -10 q10 -2 13 -12" stroke="#8C7A3A" stroke-width="2.2" fill="none" stroke-linecap="round"/>${k}</g>`;
}

function backkurve(x,y){
  const H=20,T=64,A=100;         /* Höhe von 260 °C, 210 °C und der Zeitachse auf der Karte */
  return `<g transform="translate(${x} ${y})"><rect x="3" y="4" width="344" height="112" rx="10" fill="${K}" opacity=".2"/><rect width="344" height="112" rx="10" ${st('#FFFDF6',2.2)}/>`
    +`<path d="M78 10 V${A} H328 M78 10 l-4 6 M78 10 l4 6 M328 ${A} l-6 -4 M328 ${A} l-6 4" stroke="${K}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    +`<circle cx="331" cy="${A-14}" r="5.4" ${st('#FFFDF6',1.5)}/><path d="M331 ${A-17.4} v3.4 h2.6" stroke="${K}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`
    +`<path d="M78 ${H} H328 M78 ${T} H328" stroke="${K}" stroke-width="1" stroke-dasharray="4 5" opacity=".5"/>`
    +schrift(71,H+4.5,'ca. 260 °C',12,'end',true)+schrift(71,T+4.5,'ca. 210 °C',12,'end',true)
    +`<path d="M142 ${H+5} V${A}" stroke="${K}" stroke-width="1.2" stroke-dasharray="3 3"/>`
    +`<path d="M78 ${H} H160 C189 ${H} 198 ${T} 227 ${T} H319" stroke="#C8602A" stroke-width="4" fill="none" stroke-linecap="round"/>`
    +[90,99,108].map(a=>`<path d="M${a} 41 c-5 -6 5 -9 1 -15" stroke="${K}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('')
    +schrift(82,54,'Schwaden',11,'start')+schrift(148,87,'Zug auf nach 1–2 min',12,'start',true)+`</g>`;
}

function professor(x,y,d,breite){
  const S=window.BOS_FREUNDE||{},w=breite||84,h=w*490/316,sicht=h*.68,id='profclip'+(++nr);
  /* Das Bild endet in der Kittelmitte am Lochrand; es startet ganz unter dem Loch und fährt um sicht+12 hoch. */
  const weg=Math.ceil(sicht+12);
  return `<defs><clipPath id="${id}"><path d="M${x-w} ${y-h} H${x+w} V${y} H${x+w*.56} A${w*.56} 8 0 0 1 ${x-w*.56} ${y} H${x-w}Z"/></clipPath></defs>`
    +`<ellipse cx="${x}" cy="${y}" rx="${w*.56}" ry="8" fill="#3A2A1E"/>`
    +`<g clip-path="url(#${id})"><g class="hoch" style="--d:${d==null?.3:d}s;--h:${-weg}px"><image href="${S.professorBild||PROFESSOR}" x="${x-w/2}" y="${y-sicht+weg}" width="${w}" height="${h}"/></g></g>`
    +`<path d="M${x-w*.56} ${y} a${w*.56} 8 0 0 0 ${w*1.12} 0" fill="none" stroke="#3A2A1E" stroke-width="3"/>`;
}

/* ------------------------------------------------------------ Weizenteig */
const WOLLE={gliadin:'#E9986A',glutenin:'#7FB2D0',kleber:'#C8602A'};
const SCHLEIM='#B9C98F',KORN='#F3E3BC',BREI='#F3E2BD',WASSER='#9CCBE8';

function erst(svg,bis){return `<g class="lf-weg" style="--d:${bis}s">${svg}</g>`;}
function dann(svg,ab){return `<g class="lf-da" style="--d:${ab}s">${svg}</g>`;}
function hinweis(x,y,txt,d){
  const w=txt.length*6.3+13;
  return `<g class="pop" style="--d:${d==null?.5:d}s"><rect x="${x-w/2}" y="${y}" width="${w}" height="22" rx="4" ${st('#FAEEDA',1.8)}/>${schrift(x,y+15.4,txt,12,'middle',true)}</g>`;
}

function schuessel(x,y){
  return `<g transform="translate(${x} ${y})"><path d="M-38 -30 Q-34 0 -14 0 H14 Q34 0 38 -30Z" ${st('#D3DADF',2.2)}/><path d="M-28 -20 q4 11 12 14" stroke="#F3F6F8" stroke-width="4" fill="none" stroke-linecap="round"/>`
    +`<ellipse cx="0" cy="-30" rx="38" ry="8.5" ${st('#EEF2F5',2.2)}/><ellipse cx="0" cy="-29" rx="32" ry="6" fill="${BREI}" stroke="#C9AE78" stroke-width="1.4"/>`
    +`<path d="M-18 -30 q8 -3 14 0 M6 -27 q8 -3 14 0" stroke="#C9AE78" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
}
function loeffel(x,y){
  return `<g transform="translate(${x} ${y})"><path d="M-6 -5 L22 12" stroke="${K}" stroke-width="6.5" stroke-linecap="round"/><path d="M-6 -5 L22 12" stroke="#D9B48C" stroke-width="3" stroke-linecap="round"/>`
    +`<ellipse cx="31" cy="17" rx="13" ry="7.5" transform="rotate(24 31 17)" ${st('#D9B48C',2)}/><path d="M22 14 q9 -7 19 4 q1 8 -2 13 q-3 4 -5 -1 q-1 -5 -4 -4 q-3 8 -6 1 q-1 -7 -2 -13z" fill="${BREI}" stroke="#B99A66" stroke-width="1.5" stroke-linejoin="round"/>`
    +[[27,30,0],[37,34,.7]].map(([a,b,d])=>`<path class="lf-tropf" style="--d:${d}s" d="M${a} ${b} q4 6 0 8 q-4 -2 0 -8z" fill="${BREI}" stroke="#B99A66" stroke-width="1.3"/>`).join('')+`</g>`;
}
function strahl(x,y,h,w,f){
  return `<path d="M${x} ${y} v${h}" stroke="${K}" stroke-width="${w+2.6}" stroke-linecap="round" opacity=".55"/><path d="M${x} ${y} v${h}" stroke="${f||WASSER}" stroke-width="${w}" stroke-linecap="round"/>`
    +`<path class="lf-fliess" d="M${x} ${y} v${h}" stroke="#FFFFFF" stroke-width="${w*.4}" stroke-dasharray="5 9" stroke-linecap="round" opacity=".9"/>`;
}
function kanne(x,y,tiefe){
  const t=(tiefe==null?212:tiefe)-y-13;
  return strahl(x+51,y+16,t,5)
    +`<g transform="translate(${x} ${y}) rotate(38)"><path d="M6 -22 H36 L50 -27 L42 -10 L39 16 H9Z" ${st('#E6F1FB',2.2)}/><path d="M9 0 L40 -13 L39 15 H9Z" fill="${WASSER}" opacity=".75"/><path d="M7 -16 q-15 -2 -13 12 q1 13 15 12" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/><path d="M7 -16 q-15 -2 -13 12 q1 13 15 12" fill="none" stroke="#E6F1FB" stroke-width="2" stroke-linecap="round"/></g>`;
}
function knaeuel(x,y,r,f,quell){
  return `<g transform="translate(${x} ${y})"><g class="${quell==null?'':'lf-quell'}" style="--d:${quell||0}s"><circle r="${r}" ${st(f,2)}/>`
    +`<path d="M${-r*.8} ${-r*.3} Q0 ${-r*.9} ${r*.75} ${-r*.45} M${-r*.92} ${r*.15} Q0 ${-r*.45} ${r*.93} ${r*.1} M${-r*.75} ${r*.55} Q0 0 ${r*.8} ${r*.5} M${-r*.35} ${r*.88} Q${-r*.2} 0 ${r*.35} ${-r*.9}" stroke="${K}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/></g></g>`;
}
function klumpen(x,y,s){
  return `<path transform="translate(${x} ${y}) scale(${s||1})" d="M-11 3 q-3 -9 5 -10 q4 -6 10 -1 q9 0 7 8 q1 7 -8 6 q-5 4 -9 0 q-5 1 -5 -3z" fill="${SCHLEIM}" stroke="#6E7F45" stroke-width="1.8" stroke-linejoin="round"/><path transform="translate(${x} ${y}) scale(${s||1})" d="M-5 -2 q4 -4 8 -1" stroke="#E4EDC8" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}
function wollkorb(x,y,o){
  o=o||{};
  let g='';for(let i=-2;i<=2;i++)g+=`<path d="M${i*12} -25 L${i*10} -2" stroke="#A87640" stroke-width="1.5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${o.gross||1})"><path d="M-33 -27 Q0 -37 33 -27" ${st('#B98650',2)}/>`
    +knaeuel(-15,-33,15,WOLLE.gliadin,o.quell)+knaeuel(15,-33,15,WOLLE.glutenin,o.quell)
    +(o.klumpen?klumpen(0,-34,1.05)+klumpen(-24,-27,.85)+klumpen(25,-27,.85)+klumpen(2,-46,.8):'')
    +`<path d="M-34 -27 Q0 -19 34 -27 L28 -3 Q0 4 -28 -3Z" ${st('#D6A66A',2.2)}/>${g}<path d="M-31 -16 Q0 -8 31 -16" stroke="#A87640" stroke-width="1.8" fill="none"/></g>`;
}
function knetarm(x){
  return `<path d="M${x-40} 196 V92 q0 -10 10 -10 h44 q9 0 9 9 v10 h-40 v96z" ${st('#B9C2C9',2.2)}/><circle cx="${x-25}" cy="94" r="4" fill="#639922" stroke="${K}" stroke-width="1.4"/>`
    +`<g class="lf-ruehr"><path d="M${x+10} 101 v12 q12 5 0 11 q-12 6 0 12 q9 4 4 12" stroke="${K}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x+10} 101 v12 q12 5 0 11 q-12 6 0 12 q9 4 4 12" stroke="#E6EAED" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
}
function lupe(x,y,r,inhalt,zx,zy){
  const id='lupclip'+(++nr),a=Math.atan2(zy-y,zx-x),b=.42;
  const p=(w)=>`${(x+Math.cos(a+w)*r).toFixed(1)} ${(y+Math.sin(a+w)*r).toFixed(1)}`;
  return `<path d="M${p(-b)} L${zx} ${zy} L${p(b)}Z" fill="#FFFDF6" opacity=".75" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>`
    +`<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs><circle cx="${x}" cy="${y}" r="${r}" fill="#FBF0D6"/><g clip-path="url(#${id})"><g transform="translate(${x} ${y})">${inhalt}</g></g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${K}" stroke-width="3"/>`;
}
function ausschnitt(x,y,w,h,inhalt){
  const id='ausclip'+(++nr);
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath></defs><rect x="${x+3}" y="${y+4}" width="${w}" height="${h}" rx="12" fill="${K}" opacity=".18"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#FBF0D6"/>`
    +`<g clip-path="url(#${id})"><g transform="translate(${x+w/2} ${y+h/2})">${inhalt}</g></g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${K}" stroke-width="2.6"/>`;
}
function strick(r,d){
  const l=r/2.6;let s='';
  for(let i=-2;i<=2;i++){
    const a=i*l,w=(v)=>`M${-r-4} ${a} q${l/2} ${-v} ${l} 0 t${l} 0 t${l} 0 t${l} 0 t${l} 0 t${l} 0`,q=`M${a} ${-r-4} q${-6} ${l/2} 0 ${l} t0 ${l} t0 ${l} t0 ${l} t0 ${l} t0 ${l}`;
    const faden=(p,f,z)=>`<path class="lf-strick" style="--d:${z}s" pathLength="1" d="${p}" stroke="${K}" stroke-width="6.4" fill="none"/><path class="lf-strick" style="--d:${z}s" pathLength="1" d="${p}" stroke="${f}" stroke-width="3.8" fill="none"/>`;
    s+=faden(w(6),WOLLE.gliadin,d+(i+2)*.8)+faden(q,WOLLE.glutenin,d+.4+(i+2)*.8);
  }
  return s;
}
const korn=(x,y,s)=>`<ellipse cx="${x}" cy="${y}" rx="${7*(s||1)}" ry="${5.2*(s||1)}" fill="${KORN}" stroke="${K}" stroke-width="1.3"/>`;
function teignetz(w,h,o){
  o=o||{};
  const S=o.s||50,H=S*.86,k=o.dehn?1.75:1.15,R=S*.38,P=[],L=[];
  const nz=Math.ceil(h*k/2/H),ns=Math.ceil(w*k/2/S)+1;
  for(let z=-nz;z<=nz;z++)for(let i=-ns;i<=ns;i++)P.push({x:i*S+(z%2?S/2:0)+Math.sin(i*2.3+z*1.7)*4,y:z*H+Math.cos(i*1.9+z*2.9)*3.5,r:R+Math.sin(i*3.1+z*4.3)*S*.05,z,i});
  P.forEach((a,m)=>P.forEach((b,n)=>{const d=Math.hypot(a.x-b.x,a.y-b.y);if(n>m&&d<S*1.28)L.push([a.x+(b.x-a.x)*a.r/d,a.y+(b.y-a.y)*a.r/d,b.x-(b.x-a.x)*b.r/d,b.y-(b.y-a.y)*b.r/d]);}));
  const K2=P.map(p=>({x:p.x+S/2,y:p.y+H*.36}));
  const g=(f,d,blase)=>L.map(l=>`<path d="M${l.map(v=>v.toFixed(1)).join(' ').replace(/^(\S+ \S+) /,'$1 L')}" stroke="${f}" stroke-width="${d}" stroke-linecap="round"/>`).join('')
    +P.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" fill="${blase}" stroke="${f}" stroke-width="${d}"/>`).join('');
  let s;
  if(o.back==null){
    s=K2.map(p=>korn(p.x.toFixed(1),p.y.toFixed(1),.8)).join('')+g(WOLLE.kleber,3.6,'#FFFDF6')
      +(o.ohneText?'':P.filter(p=>Math.abs(p.x)<w/2-R&&Math.abs(p.y)<h/2-R*.8).map(p=>schrift(p.x.toFixed(1),(p.y+4).toFixed(1),'Gas',12)).join(''));
  }else{
    const b=o.back,nah=K2.filter(p=>Math.abs(p.x)<w/2-6&&Math.abs(p.y)<h/2-6);
    s=`<g class="lf-weg" style="--d:${b+1.6}s">${g(WOLLE.kleber,3,'#FFFDF6')}</g><g class="lf-da" style="--d:${b+1.4}s">${g('#8A4A1E',5.6,'#FFF6E2')}</g>`
      +K2.map(p=>`<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><g class="lf-quell" style="--d:${b+1.8}s">${korn(0,0,1.45)}</g></g>`).join('')
      +nah.map((p,i)=>`<g class="stay" style="--d:${(b+i*.15).toFixed(2)}s;--dx:${i%2?-5:5}px;--dy:13px"><path d="M${(p.x+(i%2?12:-12)).toFixed(1)} ${(p.y-19).toFixed(1)} q4.4 6 0 8.4 q-4.4 -2.4 0 -8.4z" fill="#4E9CD0" stroke="#2F6E9C" stroke-width="1"/></g>`).join('');
  }
  return o.dehn?`<g class="lf-dehn" style="--d:${o.d||.6}s">${s}</g>`:s;
}
function roggenteig(r){
  const f=(x,y,c)=>`<path d="M${x-9} ${y} q4.5 -8 9 0 t9 0" stroke="${K}" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="M${x-9} ${y} q4.5 -8 9 0 t9 0" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const a=WOLLE.gliadin,b=WOLLE.glutenin,s=r/44;
  return `<g transform="scale(${s})">`+korn(-4,-34)+korn(34,4)+korn(-35,6)+korn(2,36)+klumpen(-17,-18,1.15)+klumpen(16,-14,1.2)+klumpen(-12,16,1.2)+klumpen(20,20,1.1)
    +f(-25,-31,a)+f(22,-32,b)+f(0,0,a)+f(-32,-6,b)+f(33,-7,a)+f(-27,30,b)+f(27,36,a)+f(4,27,b)+`</g>`;
}
function spuelbecken(x,klar){
  return `<path d="M${x+14} 206 V212 M${x+122} 206 V212" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`
    +`<path d="M${x+104} 172 V134 q0 -16 -16 -16 h-26 q-16 0 -16 13" fill="none" stroke="${K}" stroke-width="11" stroke-linecap="round"/><path d="M${x+104} 172 V134 q0 -16 -16 -16 h-26 q-16 0 -16 13" fill="none" stroke="#D3DADF" stroke-width="6.4" stroke-linecap="round"/>`
    +`<path d="M${x+104} 134 h16" stroke="${K}" stroke-width="6.5" stroke-linecap="round"/><circle cx="${x+122}" cy="134" r="5" ${st('#378ADD',1.8)}/>`
    +`<rect x="${x+4}" y="176" width="128" height="32" rx="3" ${st('#C9D0D6',2.2)}/><path d="M${x+68} 188 v20 M${x+60} 194 v6 M${x+76} 194 v6" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/><rect x="${x}" y="164" width="136" height="20" rx="5" ${st('#E6EAED',2.2)}/><rect x="${x+9}" y="167" width="90" height="13" rx="6" ${st('#AEB8C0',1.6)}/><ellipse cx="${x+54}" cy="174" rx="41" ry="4.6" fill="${WASSER}"/><path d="M${x+108} 174 h18" stroke="#AEB8C0" stroke-width="2.4" stroke-linecap="round"/>`
    +`<ellipse class="lf-klar" style="--d:${klar}s" cx="${x+54}" cy="174" rx="41" ry="4.6" fill="#FFFDF6"/>`
    +strahl(x+46,137,38,5)+`<path class="lf-klar" style="--d:${klar}s" d="M${x+46} 157 v18" stroke="#FFFDF6" stroke-width="8" stroke-linecap="round"/>`;
}
function gummi(x,y){
  return `<g transform="translate(${x} ${y})"><g class="lf-gummi" style="--d:1s"><path d="M-5 0 Q-2 17 -7 29 Q-9 42 1 42 Q11 41 8 29 Q3 17 5 0Z" ${st('#CBBFA6',2)}/><path d="M-1 6 Q1 18 -2 33 M3 12 q0 8 1 14" stroke="#9D907A" stroke-width="1.4" fill="none" stroke-linecap="round"/></g></g>`;
}
function weizenbroetchen(x,y,o){
  return `<g transform="translate(${x} ${y}) scale(${(o&&o.gross)||1})"><path d="M-29 -7 Q-30 -32 0 -33 Q30 -32 29 -7 Q27 0 18 0 H-18 Q-27 0 -29 -7Z" ${st('#F0B55F',2.2)}/><path d="M-20 -16 Q0 -31 21 -18 Q4 -19 -20 -16Z" fill="#FBE3B4" stroke="${K}" stroke-width="1.7" stroke-linejoin="round"/><path d="M-22 -5 H22" stroke="#CF9140" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`;
}
function weizenteigling(x,y){
  return `<g transform="translate(${x} ${y})"><g class="lf-feder" style="--d:1s"><path d="M-38 -6 Q-38 -36 0 -37 Q38 -36 38 -6 Q36 0 28 0 H-28 Q-36 0 -38 -6Z" ${st('#F8EBCB',2.2)}/><path d="M-24 -23 Q-14 -32 2 -32" stroke="#FFFDF6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-27 -5 h52" stroke="#E2C894" stroke-width="3" stroke-linecap="round"/></g></g>`;
}

/* ------------------------------------------------------------ Blätterteig */
const TOURIER={teig:'#F5E6C4',fett:'#F6CF55'};
const RISS='#7A4E2B';

function halten(sek){return `<g class="lf-halten" style="animation-duration:${sek}s"><path d="M0 0"/></g>`;}

/* ein Blatt: dünner, gewölbter Streifen. b = halbe Breite, w = Wölbung, k = Neigung */
const blattlage=(y,b,w,k,d,farbe,dicke)=>`<path d="M${-b} ${y+k} Q${-b*.4} ${y-w} 0 ${y-w} Q${b*.5} ${y-w} ${b} ${y-k} l-1.5 ${-d} Q${b*.5} ${y-w-d} 0 ${y-w-d} Q${-b*.4} ${y-w-d} ${-b+1.5} ${y+k-d}Z" ${st(farbe,dicke)}/>`;
const GOLD=['#F9E3AE','#F1C876','#FBEBC2','#EDBB62'];
function blaetterteig(x,y,art,o){
  o=o||{};
  const A={hoch:[10,52],flach:[2,9],bruch:[4,21],fettig:[3,15]}[art];
  if(!A)throw new Error('Unbekanntes Blätterteigstück: '+art);
  const [n,h]=A,l=h/(n+.6);let s='';
  if(o.fett||art==='fettig')s+=`<path d="M-43 1 q2 -5 14 -4 h58 q13 -1 15 4 q-5 5 -20 4 h-48 q-16 1 -19 -4z" fill="${TOURIER.fett}" stroke="#B98A1E" stroke-width="1.6"/><path d="M-36 1 h9 M27 1.6 h9" stroke="#FFF6CF" stroke-width="2.4" stroke-linecap="round"/>`;
  s+=`<path d="M-27 0 L-28 ${-h*.8} Q0 ${-h-3} 28 ${-h*.8} L27 0Z" fill="#C98C40"/>`;
  for(let i=0;i<n;i++){
    const u=-i*l,q=i/(n-1||1),b=29+((i*7)%4)*1.3-(art==='hoch'?q*1.5:0),w=art==='hoch'?1+q*3.2:1+q*1.2,k=art==='hoch'?[0,1.2,-1,.6,-1.4,.9][i%6]:0;
    s+=blattlage(u,b,w,k,l*(art==='hoch'?.66:.72),GOLD[i%4],1.25);
  }
  if(art==='bruch')s+=`<path d="M-11 ${-h+1} l4 6 l-5 4 l4 5 M9 ${-h*.72} l-4 5 l5 4 l-3 5" stroke="${RISS}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Deckel: glänzend gebacken */
  const D=-n*l,g=art==='hoch'?5:2.5;
  s+=`<path d="M-30 ${D+2.5} Q-31 ${D-3} -22 ${D-4.5} Q0 ${D-g-5.5} 22 ${D-4.5} Q31 ${D-3} 30 ${D+2.5} Q0 ${D-g+2.5} -30 ${D+2.5}Z" ${st('#DB8F35',2)}/><path d="M-19 ${D-2.4} Q-4 ${D-g-2} 8 ${D-g-1.6}" stroke="#F9D08A" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${o.gross||1})">${s}</g>`;
}

function schnittbild(x,y,w,h,art,o){
  const n=(o&&o.n)||3,e=h/(n*2+(n-1)),t=e*2,f=e,P=[];
  /* Stück einer Lage mit zackigen Bruchkanten: l/r = Kante links/rechts gezackt */
  const stueck=(a,b,v,k,l,r,farbe,dreh)=>{const z=k/4,za=(q,s)=>`L${q+s*3} ${v+z} L${q-s*1} ${v+z*2} L${q+s*4} ${v+z*3} L${q} ${v+k}`,zb=(q)=>`L${q+3} ${v+z*3} L${q-2} ${v+z*2} L${q+3} ${v+z} L${q} ${v}`;
    return `<path ${dreh?`transform="rotate(${dreh} ${(a+b)/2} ${v+k/2})"`:''} d="M${a} ${v} H${b} ${r?za(b,-1):`V${v+k}`} H${a} ${l?zb(a):''}Z" ${st(farbe,1.6)}/>`;};
  let s=`<rect x="${x+3}" y="${y+5}" width="${w}" height="${h}" rx="5" fill="${K}" opacity=".18"/>`;
  if(art==='gut'){
    for(let i=0;i<n;i++){const v=y+i*(t+f);
      s+=`<rect x="${x}" y="${v}" width="${w}" height="${t}" rx="4" ${st(TOURIER.teig,2)}/>`;
      if(i<n-1)s+=`<rect x="${x+1}" y="${v+t}" width="${w-2}" height="${f}" ${st(TOURIER.fett,2)}/>`;}
  }else if(art==='bruch'){
    s+=`<rect x="${x+2}" y="${y+2}" width="${w-4}" height="${h-4}" rx="3" fill="${RISS}"/>`;
    for(let i=0;i<n;i++){const v=y+i*(t+f),q=[[.3,.71],[.45,.86],[.2,.6],[.3,.68]][i%4].map(k=>x+w*k);
      const gr=i===n-1?[]:q;                       /* die unterste Lage trägt */
      let a=x;gr.concat([x+w]).forEach((b,k)=>{const letzt=k===gr.length;s+=stueck(a,letzt?b:b-6,v,t,k>0,!letzt,TOURIER.teig);a=b+6;});
      if(i<n-1){const m=[0,.19,.41,.6,.82,1].map((k,c)=>x+w*(k+(c&&c<5?(i%2?.06:-.02):0)));
        for(let k=0;k<5;k++)s+=stueck(m[k]+(k?7:1),m[k+1]-(k<4?7:1),v+t+.5,f-1,k>0,k<4,TOURIER.fett,[2,-3,3,-2,2][(k+i)%5]);}
    }
  }else if(art==='weich'){
    const d=2.6,T=(h-d*(n-1))/n;
    for(let i=0;i<n;i++){const v=y+i*(T+d);
      s+=`<rect x="${x}" y="${v}" width="${w}" height="${T}" rx="5" ${st(TOURIER.teig,2)}/>`;}
    for(let i=0;i<n-1;i++){const v=y+i*(T+d)+T+d/2,g=10+i*2;
      s+=`<path d="M${x+2} ${v} H${x+w-2}" stroke="#D9A520" stroke-width="${d+.6}"/>`
        +`<path d="M${x+4} ${v-3} q${-g} -3 ${-g-3} 5 q-1 ${8+i*3} 4 ${12+i*3} q5 -1 4 ${-7-i*2} q1 -5 ${g-5} -5z M${x+w-4} ${v-3} q${g} -3 ${g+3} 5 q1 ${8+i*3} -4 ${12+i*3} q-5 -1 -4 ${-7-i*2} q-1 -5 ${-g+5} -5z" ${st(TOURIER.fett,1.8)}/>`;}
    const b=y+h+1;
    s+=[[x-4,1],[x+w+4,-1]].map(([a,k])=>`<path d="M${a-18} ${b} q3 -7 17 -6 q16 -1 19 6 q-8 5 -18 4 q-13 1 -18 -4z" ${st(TOURIER.fett,1.8)}/><path d="M${a-8} ${b-2} h8" stroke="#FFF6CF" stroke-width="2.2" stroke-linecap="round"/>`).join('');
  }else throw new Error('Unbekanntes Schnittbild: '+art);
  return s;
}

function rollholz(x,y,w){
  const a=w/2;
  return `<path d="M${x-a-18} ${y} H${x+a+18}" stroke="${K}" stroke-width="9.5" stroke-linecap="round"/><path d="M${x-a-18} ${y} H${x+a+18}" stroke="#B57B48" stroke-width="5.4" stroke-linecap="round"/>`
    +`<rect x="${x-a}" y="${y-10}" width="${w}" height="20" rx="7" ${st('#DDAA74',2.2)}/><g stroke="#B57B48" stroke-width="1.7" stroke-linecap="round">`
    +[0,1,2,3].map(i=>`<path class="lf-walze" style="--d:${-i*.35}s" d="M${x-a+9+i*5} ${y-7} h${w-30-i*7}"/>`).join('')+`</g>`;
}

function fettplatte(x,y,w,o){
  o=o||{};const h=o.h||18,a=w/2;
  if(o.weich)return `<path d="M${x-a} ${y-h*.7} Q${x-a*.5} ${y-h*1.1} ${x} ${y-h*.72} Q${x+a*.5} ${y-h*.4} ${x+a} ${y-h*.6} q7 ${h*.5} 2 ${h*.6} H${x-a-3} q-4 ${-h*.4} 3 ${-h*.7}z" ${st(TOURIER.fett,2)}/><path d="M${x-a+8} ${y-h*.6} q${a*.4} -4 ${a*.8} 1" stroke="#FFF1B5" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `<rect x="${x-a}" y="${y-h}" width="${w}" height="${h}" rx="4" ${st(TOURIER.fett,2.2)}/><path d="M${x-a+7} ${y-h+5} h${w*.45}" stroke="#FFF1B5" stroke-width="3" stroke-linecap="round"/>`;
}

function druecken(x,y,w){
  const b=(m,f,g)=>`<g transform="translate(${m} ${y})"><g class="lf-druck"><path d="M-26 -5 Q-27 -29 -19 -30 Q0 -20 19 -30 Q27 -29 26 -5 Q25 0 20 0 H-20 Q-25 0 -26 -5Z" ${st(f,2.2)}/><path d="M-19 -10 h14" stroke="${g}" stroke-width="3" stroke-linecap="round"/></g></g>`;
  return b(x-w,TOURIER.teig,'#FFFDF6')+b(x+w,TOURIER.fett,'#FFF1B5');
}
function druckarme(x,y,dx,fell){
  const a=(v)=>{const X=v*(dx-17),Y=-19;return `<g transform="translate(${x+v*17} ${y})"><g class="lf-arm" style="--w:${-v*11}deg"><path d="M0 0 Q${X*.55} ${Y-9} ${X} ${Y}" stroke="${K}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M0 0 Q${X*.55} ${Y-9} ${X} ${Y}" stroke="${fell.f}" stroke-width="8.6" fill="none" stroke-linecap="round"/><circle cx="${X}" cy="${Y}" r="6" ${st(fell.b,2)}/></g></g>`;};
  return a(-1)+a(1);
}

function schmelzbalken(x,y){
  const g=(c)=>x+103+(c-28)*8,reihe=(v,n,a,b)=>schrift(x+95,v+14,n,12,'end',true)+`<rect x="${g(a)}" y="${v}" width="${g(b)-g(a)}" height="20" rx="4" ${st(TOURIER.fett,1.8)}/>`+schrift((g(a)+g(b))/2,v+14.2,a+'–'+b,11.5,'middle',true);
  return `<rect x="${x+3}" y="${y+4}" width="224" height="68" rx="9" fill="${K}" opacity=".18"/><rect x="${x}" y="${y}" width="224" height="68" rx="9" ${st('#FFFDF6',2.2)}/>`
    +`<path d="M${g(28)} ${y+6} V${y+60} M${g(35)} ${y+6} V${y+60} M${g(40)} ${y+6} V${y+60}" stroke="${K}" stroke-width="1" stroke-dasharray="2 4" opacity=".6"/>`
    +reihe(y+9,'Butter',28,35)+reihe(y+38,'Ziehmargarine',35,40)+schrift(x+219,y+38,'°C',12,'end');
}

function kuehlfach(x,y,h){
  const m=y+h*.5-4;
  return `<rect x="${x}" y="${y}" width="104" height="${h}" rx="7" ${st('#C9D0D6',2.2)}/><rect x="${x+7}" y="${y+8}" width="90" height="${h-16}" rx="4" ${st('#DCEEF9',2)}/><path d="M${x+14} ${y+14} l16 0 M${x+14} ${y+20} l8 0" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>`
    +`<rect x="${x+7}" y="${m}" width="90" height="5" ${st('#AEB8C0',1.6)}/><path d="M${x+104} ${y+h*.35} v${h*.3}" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`
    +[[22,0],[48,.9],[74,1.7]].map(([a,d])=>`<path class="hz-dampf" style="--d:${d}s" d="M${x+a} ${y+26} q-5 6 0 11 q5 5 0 10" stroke="#8FC3E2" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('');
}
function einschlag(x,y){
  return `<g transform="translate(${x} ${y})"><path d="M-33 -3 V-19 Q-33 -24 -27 -24 H27 Q33 -24 33 -19 V-3 Q33 0 29 0 H-29 Q-33 0 -33 -3Z" ${st(TOURIER.teig,2.2)}/><path d="M-33 -12 H33" stroke="${K}" stroke-width="5.6"/><path d="M-32 -12 H32" stroke="${TOURIER.fett}" stroke-width="3"/><path d="M-27 -24 L0 -15 L27 -24" ${st('#FBF0D6',1.8)}/></g>`;
}

function ofenschnitt(x,wort,heiss,d){
  const m=x+56;let s=`<path d="M${x+13} 206 v6 M${x+99} 206 v6" stroke="${K}" stroke-width="6" stroke-linecap="round"/><rect x="${x}" y="92" width="112" height="115" rx="7" ${st('#C9D0D6',2.2)}/>`
    +`<rect x="${x+8}" y="98" width="96" height="22" rx="4" ${st('#FFFDF6',1.8)}/>`+schrift(m,114,wort,13.5,'middle',true)
    +`<rect x="${x+8}" y="125" width="96" height="74" rx="4" ${st(heiss?'#E88C3C':'#8D8076',2.2)}/>`;
  if(heiss)s+=`<rect class="hz-glut" x="${x+12}" y="129" width="88" height="66" rx="3" fill="#FFB25A"/>`;
  s+=`<path d="M${x+10} 191 H${x+102}" stroke="${K}" stroke-width="6.5"/><path d="M${x+10} 191 H${x+102}" stroke="#AEB8C0" stroke-width="3"/>`;
  if(heiss){
    /* sechs Lagen, zwischen ihnen Dampf; sie liegen erst aufeinander und werden angehoben */
    for(let i=0;i<6;i++)s+=`<g class="lf-lage" style="--d:${d}s;--h:${i*5}px"><g transform="translate(${m} ${187-i*8.6})">${blattlage(0,30-i%2*1.5,1+i*.7,[0,1,-1][i%3],3.6,i===5?'#DB8F35':GOLD[i%4],1.5)}</g></g>`;
    const wolke=(a,b,h)=>`<path d="M${a} ${b} q-4 ${-h*.25} 0 ${-h*.5} q4 ${-h*.25} 0 ${-h*.5}" stroke="#A85A1C" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M${a} ${b} q-4 ${-h*.25} 0 ${-h*.5} q4 ${-h*.25} 0 ${-h*.5}" stroke="#FFFFFF" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    s+=`<g class="lf-da" style="--d:${d+1.6}s">`+[0,2,4].map(i=>wolke(m-17+i*2,185-i*8.6,6)+wolke(m+15-i,184-i*8.6,6)).join('')+[1,3].map(i=>wolke(m-2+i*2,184-i*8.6,6)).join('')+`</g>`;
  }else{
    s+=blaetterteig(m,188,'flach',{gross:.95})
      +`<g class="lf-da" style="--d:${d}s"><path d="M${m-42} 188 q4 -6 14 -5 h56 q11 -1 14 5 q-3 5 -9 4 l-1 4 q-2 4 -5 0 l-1 -4 h-47 l-1 5 q-3 4 -5 0 v-5 q-12 1 -15 -4z" ${st(TOURIER.fett,1.8)}/><path d="M${m-30} 187.5 h9 M${m+18} 187.5 h12" stroke="#FFF6CF" stroke-width="2.2" stroke-linecap="round"/></g>`;
  }
  return s;
}
function rieseln(x,y){
  return [[-20,0,0],[-6,4,.5],[9,-2,.9],[21,3,.3]].map(([a,b,d],i)=>`<path class="lf-riesel" style="--d:${d}s" d="M${x+a} ${y+b} l6 -2 l3 3 l-6 2z" ${st(i%2?'#F7DDA0':'#EFC573',1.2)}/>`).join('');
}

/* ------------------------------------------------------------ Siedefett */
const FETT={hell:'#F8DD7C',mittel:'#D79F45',dunkel:'#8A5526'};
const MARKE=136,RAND=128,GRUND=176;

function drache(zustand,farbe){
  const f=zustand==='blass'?'#D9C7A0':(FETT[farbe]||farbe),hellauge=zustand==='wach'||zustand==='halb';
  const zu=(a)=>`<path d="M${a-5} -14 q5 4.5 10 0" stroke="${K}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const auf=(a)=>`<ellipse cx="${a}" cy="-15" rx="5.2" ry="6" fill="#FFFDF6" stroke="${K}" stroke-width="1.8"/><circle cx="${a}" cy="-14.4" r="2.7" fill="${K}"/><circle cx="${a+1}" cy="-15.8" r=".9" fill="#FFF"/>`;
  let s=`<path d="M-28 4 C-27 -15 -15 -28 0 -29 C15 -28 27 -15 28 4Z" fill="${f}"/>`
    +`<path d="M-13 -23.5 L-12 -35 L-3.5 -28.6 M3.5 -28.6 L12 -35 L13 -23.5" fill="${f}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`
    +`<path d="M-28 4 C-27 -15 -15 -28 0 -29 C15 -28 27 -15 28 4" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>`
    +`<path d="M-19 -6 q2 -9 8 -14" stroke="#FFF6CF" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".65"/>`;
  s+=(zustand==='wach'?auf(-9):zu(-9))+(hellauge?auf(9):zu(9));
  s+=zustand==='wach'?`<path d="M-6 -3.5 q6 -3 12 0" stroke="${K}" stroke-width="2" fill="none" stroke-linecap="round"/>`:`<path d="M-4 -4.5 q4 2.6 8 0" stroke="${K}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
  if(zustand==='schlaf')s+=`<g class="lf-zz"><path d="M24 -24 h7 l-7 8 h7 M35 -36 h5 l-5 6 h5" stroke="${K}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return `<g class="lf-schnauf">${s}</g>`;
}

function fettbad(x,o){
  o=o||{};
  const W=136,id='fbclip'+(++nr),S=Math.max(138,o.spiegel||142),b=o.bewegt;
  const masse=(f)=>`<rect x="${x+2}" y="${S}" width="${W-4}" height="70" fill="${f}"/><path d="M${x+14} ${S+7} h26 M${x+92} ${S+10} h18" stroke="#FFF6CF" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`;
  let s=`<path d="M${x+14} 200 V212 M${x+W-14} 200 V212" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`
    +`<rect x="${x+4}" y="${RAND}" width="${W-8}" height="${GRUND-RAND}" fill="#AAB3BA"/><path d="M${x+18} ${RAND+14} v24 M${x+26} ${RAND+14} v12" stroke="#C9D0D6" stroke-width="3" stroke-linecap="round"/>`;
  if(o.leuchtet!=null)s+=`<path class="lf-leucht" style="--d:${o.leuchtet}s" d="M${x+6} ${MARKE} H${x+W-6}" stroke="#FFF27A" stroke-width="8" stroke-linecap="round"/>`;
  s+=`<path class="sf-marke" d="M${x+6} ${MARKE} H${x+W-6}" stroke="#A32D2D" stroke-width="2" stroke-dasharray="7 4"/><path d="M${x+6} ${MARKE} l-8 -4.5 v9z M${x+W-6} ${MARKE} l8 -4.5 v9z" fill="#A32D2D" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>`;
  if(o.fett!=='leer'){
    let m=masse(FETT[o.fett||'hell']);
    if(o.dunkelt)m+=dann(masse(FETT.mittel),o.dunkelt[0])+dann(masse(FETT.dunkel),o.dunkelt[1]);
    s+=`<defs><clipPath id="${id}"><rect x="${x+4}" y="40" width="${W-8}" height="${GRUND-40}"/></clipPath></defs><g clip-path="url(#${id})">`
      +`<g class="${b?'lf-pegel':''}" ${b?`style="--von:${b.von}px;--bis:${b.bis}px;--d:${b.d}s;--z:${b.z}s"`:''}>`
      +(o.drache?`<g transform="translate(${x+W/2} ${S+2})">${o.drache}</g>`:'')+m+`<path class="sf-spiegel" d="M${x+3} ${S} H${x+W-3}" stroke="${K}" stroke-width="1.6"/></g></g>`;
  }
  s+=`<path d="M${x+4} ${RAND} V${GRUND} H${x+W-4} V${RAND}" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`
    +[[x-3,0],[x+W-9,1]].map(([a])=>`<rect x="${a}" y="${RAND-5}" width="12" height="7" rx="2.5" ${st('#E6EAED',2)}/>`).join('');
  s+=`<rect x="${x}" y="${GRUND}" width="${W}" height="28" rx="4" ${st('#C9D0D6',2.4)}/>`;
  if(o.anzeige!=null){
    const feld=(t)=>`<rect x="${x+89}" y="${GRUND+4}" width="40" height="20" rx="4" ${st(t==='an'?'#F7C86A':'#FFFDF6',2)}/>`+schrift(x+109,GRUND+18.6,t,14,'middle',true)
      +`<g transform="translate(${x+73} ${GRUND+14}) rotate(${t==='an'?45:-45})"><circle r="8" ${st('#5F5E5A',2)}/><path d="M0 -1 V-6" stroke="#FFFDF6" stroke-width="2.6" stroke-linecap="round"/></g>`;
    s+=schrift(x+8,GRUND+18.4,'Heizung',13,'start',true);
    s+=typeof o.anzeige==='number'?`<g class="lf-aus" style="--d:${o.anzeige}s">${feld('an')}</g><g class="lf-ein" style="--d:${o.anzeige}s">${feld('aus')}</g>`:feld(o.anzeige);
  }
  return o.gross?`<g transform="translate(${x} 212) scale(${o.gross}) translate(${-x} -212)">${s}</g>`:s;
}

function rauch(x,y,d){
  return `<g class="lf-da" style="--d:${d}s">`+[[-16,0,30],[0,-8,42],[15,-2,34],[-5,-30,30],[13,-36,26]].map(([a,b,h],i)=>
    `<path class="lf-rauch" style="--d:${i*.45}s" d="M${x+a} ${y+b} q-9 ${-h*.25} 0 ${-h*.5} q9 ${-h*.25} 0 ${-h*.5}" stroke="${i%2?'#8E8A84':'#75716B'}" stroke-width="${i%2?8:6.5}" fill="none" stroke-linecap="round"/>`).join('')+`</g>`;
}

function siedekurve(x,y){
  const g=(t)=>16+(230-t)*1.1,A=113;      /* Höhe auf der Karte, 1,1 Einheiten je Grad */
  const b=g(175),u=g(150),n=g(180);
  return `<g transform="translate(${x} ${y})"><rect x="3" y="4" width="344" height="118" rx="10" fill="${K}" opacity=".2"/><rect width="344" height="118" rx="10" ${st('#FFFDF6',2.2)}/>`
    +`<rect class="sf-band" x="81" y="${b}" width="254" height="${u-b}" fill="#DCEBC6" stroke="#7C9A55" stroke-width="1.2"/>`
    +`<path d="M80 9 V${A} H335 M80 9 l-4 6 M80 9 l4 6 M335 ${A} l-6 -4 M335 ${A} l-6 4" stroke="${K}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    +`<path class="sf-grenze" d="M81 ${n} H335" stroke="#A32D2D" stroke-width="2" stroke-dasharray="7 4"/>`
    +`<path class="sf-kurve" d="M80 ${g(230)} C140 20 190 36 262 ${b}" stroke="#C8602A" stroke-width="4" fill="none" stroke-linecap="round"/>`
    +`<circle class="sf-punkt" cx="262" cy="${b}" r="6" ${st('#F7C86A',2.4)}/>`
    +schrift(74,g(230)+5,'ca. 230 °C',12,'end',true)+schrift(87,n-4.5,'nie über 180 °C',12,'start',true)+schrift(178,27,'Rauchpunkt sinkt',12.5,'start',true)
    +schrift(335,n-9,'alles wechseln',11.5,'end',true)+schrift(87,u-9.5,'Fett im Gerät, vorzugsweise',11.5,'start')+schrift(331,u-9,'150–175 °C',13,'end',true)+`</g>`;
}

function berliner(x,y,art,o){
  const d=art==='dunkel',c=d?['#54301A','#84582F','#7A4B28']:['#E7A544','#FBE6BA','#F6C66E'];
  return `<g transform="translate(${x} ${y}) scale(${(o&&o.gross)||1})"><path d="M-20 -11 Q-21 -25 0 -25 Q21 -25 20 -11 Q19 0 0 0 Q-19 0 -20 -11Z" ${st(c[0],2)}/><path d="M-20.2 -13.5 Q0 -9.5 20.2 -13.5 L19.6 -9 Q0 -5 -19.6 -9Z" fill="${c[1]}" stroke="${K}" stroke-width="1.1"/><path d="M-12 -19.5 Q-5 -22.5 3 -22" stroke="${c[2]}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
}
function berlinerhalb(x,y){
  return `<g transform="translate(${x} ${y})"><path d="M-65 -38 Q-67 -84 0 -85 Q67 -84 65 -38 Q63 0 0 0 Q-63 0 -65 -38Z" ${st('#54301A',2.4)}/><path d="M-59 -38 Q-61 -78 0 -79 Q61 -78 59 -38 Q57 -6 0 -6 Q-57 -6 -59 -38Z" fill="#D9A765"/>`
    +`<path d="M-55 -40 Q-56 -70 -24 -71 Q0 -77 26 -71 Q57 -69 54 -37 Q53 -11 24 -12 Q2 -7 -26 -12 Q-55 -12 -55 -40Z" fill="#FBF1D8" stroke="#E2C894" stroke-width="1.6"/>`
    +`<path d="M-38 -24 q9 7 19 2 M-8 -20 q8 5 16 0 M20 -24 q10 4 19 -3 M-40 -62 q6 -4 12 -4" stroke="#FFFFFF" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-24 -13 q3 9 -1 13 q-5 1 -5 -5 q0 -5 1 -8z M20 -13 q4 6 2 10 q-5 2 -6 -4z" fill="#FBF1D8" stroke="#C9AE78" stroke-width="1.3"/>`
    +`<path d="M-34 -52 L0 -66 L34 -52" stroke="${K}" stroke-width="1.6" fill="none"/><circle cx="0" cy="-66" r="2.2" fill="${K}"/><rect x="-52.5" y="-53" width="105" height="20" rx="3" ${st('#E6C79F',2)}/>`+schrift(0,-38.8,'Noch geschlossen',11.1,'middle')+`</g>`;
}
function schaumkelle(x,y,inhalt){
  return `<g transform="translate(${x} ${y})"><path d="M-4 5 L20 -22" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M-4 5 L20 -22" stroke="#AEB8C0" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="32" cy="-27" rx="21" ry="6.5" ${st('#D3DADF',2.2)}/>`
    +[-12,-4,4,12].map(a=>`<circle cx="${32+a}" cy="-25.6" r="1.5" fill="${K}"/>`).join('')+`<g transform="translate(32 -28)">${inhalt||''}</g></g>`;
}
function abtropfgitter(x,y,w){
  const a=w/2;let s='';for(let i=0;i<=Math.round(w/9);i++)s+=`<path d="M${x-a+i*w/Math.round(w/9)} ${y-9} v4" stroke="${K}" stroke-width="1.5"/>`;
  return `<path d="M${x-a+5} ${y-8} V${y} M${x+a-5} ${y-8} V${y}" stroke="${K}" stroke-width="3" stroke-linecap="round"/>${s}<path d="M${x-a} ${y-9} H${x+a}" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/><path d="M${x-a} ${y-9} H${x+a}" stroke="#D3DADF" stroke-width="1.8" stroke-linecap="round"/><path d="M${x-a+2} ${y-4.6} H${x+a-2}" stroke="${K}" stroke-width="1.5"/>`;
}
function fettkanne(x,y,tiefe,bis){
  return erst(strahl(x+51,y+16,tiefe-y-13,5,FETT.hell),bis)
    +`<g transform="translate(${x} ${y}) rotate(38)"><path d="M6 -22 H36 L50 -27 L42 -10 L39 16 H9Z" ${st('#E6EAED',2.2)}/><path d="M10 2 L40 -12 L38 14 H10Z" fill="${FETT.hell}"/><path d="M7 -16 q-15 -2 -13 12 q1 13 15 12" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/><path d="M7 -16 q-15 -2 -13 12 q1 13 15 12" fill="none" stroke="#E6EAED" stroke-width="2" stroke-linecap="round"/></g>`;
}
function ablauf(x,y,d,z){
  const id='abclip'+(++nr),l=x-50;
  return `<rect x="${l}" y="178" width="40" height="34" fill="#E6EAED"/><defs><clipPath id="${id}"><rect x="${l}" y="178" width="40" height="34"/></clipPath></defs><g clip-path="url(#${id})"><g class="lf-pegel" style="--von:30px;--bis:0px;--d:${d}s;--z:${z}s"><rect x="${l}" y="185" width="40" height="40" fill="${FETT.dunkel}"/><path d="M${l+6} 190 h12" stroke="#C99A5A" stroke-width="2.4" stroke-linecap="round"/></g></g>`
    +`<g class="lf-ein" style="--d:${d}s"><g class="lf-aus" style="--d:${d+z}s"><path d="M${l+20} 176 V206" stroke="${FETT.dunkel}" stroke-width="5" stroke-linecap="round"/></g></g>`
    +`<path d="M${l} 178 V212 H${l+40} V178" fill="none" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${l-4} 178 h8 M${l+36} 178 h8" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`
    +`<path d="M${x+6} ${y} H${l+20} V${y+6}" fill="none" stroke="${K}" stroke-width="11" stroke-linejoin="round"/><path d="M${x+6} ${y} H${l+20} V${y+7}" fill="none" stroke="#AEB8C0" stroke-width="6.4" stroke-linejoin="round"/><path d="M${x-9} ${y-12} v7 M${x-15} ${y-12} h12" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>`;
}
function lappen(x,y){return `<g class="lf-wisch"><path d="M${x-17} ${y+7} q-4 -10 5 -13 q12 -5 23 -1 q10 3 6 13 q-8 5 -17 2 q-10 4 -17 -1z" ${st('#B5D4F4',2)}/><path d="M${x-8} ${y} q7 -3 14 0" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;}

function wandtelefon(x,y){
  return `<g transform="translate(${x} ${y})"><rect x="-16" y="-4" width="32" height="42" rx="6" ${st('#D85A30',2.2)}/><rect x="-9" y="12" width="18" height="19" rx="3" ${st('#FFFDF6',1.5)}/>`+[0,1,2].map(i=>[0,1,2].map(k=>`<circle cx="${-5+k*5}" cy="${16+i*5.5}" r="1.3" fill="${K}"/>`).join('')).join('')
    +`<g class="lf-klingel"><path d="M-22 -2 q0 -12 10 -12 h24 q10 0 10 12 q0 4 -5 4 h-5 q-4 0 -4 -5 h-16 q0 5 -4 5 h-5 q-5 0 -5 -4z" ${st('#E88A5E',2.2)}/></g><path d="M-28 -14 q-6 7 -3 16 M28 -14 q6 7 3 16 M-35 -17 q-8 10 -4 22 M35 -17 q8 10 4 22" stroke="${K}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`;
}
function abreisskalender(x,y){
  const blatt=`<rect x="${x-24}" y="${y+8}" width="48" height="44" rx="2" ${st('#FFFDF6',1.8)}/><path d="M${x-14} ${y+22} h28 M${x-14} ${y+31} h28 M${x-14} ${y+40} h17" stroke="#C9B79A" stroke-width="2.4" stroke-linecap="round"/>`;
  return blatt+[0,1,2].map(i=>`<g class="lf-blatt" style="--d:${1+i*1.3}s;--x:${[-26,18,-8][i]}px;--r:${[-38,30,-22][i]}deg;transform-origin:${x}px ${y+30}px">${blatt}</g>`).join('')
    +`<rect x="${x-26}" y="${y}" width="52" height="13" rx="3" ${st('#E88A5E',2)}/><path d="M${x-13} ${y-4} v8 M${x+13} ${y-4} v8" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;
}
function schritt(svg,von,d){return `<g class="lf-schritt" style="--von:${von}px;--d:${d}s">${svg}</g>`;}

function notschild(x,y,zeichen,wort,zeilen,d){
  const nein=zeichen==='wasser'||zeichen==='decke',Z={
    telefon:`<rect x="-13" y="-23" width="26" height="46" rx="5" ${st('#FFFDF6',2.4)}/><rect x="-9" y="-17" width="18" height="29" rx="1.5" fill="#CFE3F3" stroke="${K}" stroke-width="1.4"/><circle cy="17.5" r="2.4" fill="${K}"/><path d="M-19 -15 q-5 8 0 16 M19 -15 q5 8 0 16" stroke="${K}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    loescher:`<path d="M-3 -17 q-15 -3 -15 11 v15" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><path d="M-21 8 h6 l1 8 h-8z" ${st('#5F5E5A',1.6)}/><path d="M-9 -8 q0 -7 9 -7 q9 0 9 7 V21 q0 3 -3 3 H-6 q-3 0 -3 -3Z" ${st('#D64541',2.4)}/><rect x="-4" y="-21" width="8" height="7" ${st('#AEB8C0',1.8)}/><path d="M-4 -21 l13 -4 M-4 -18 h13" stroke="${K}" stroke-width="2.8" stroke-linecap="round"/><rect x="-7" y="-4" width="14" height="18" rx="1.5" ${st('#FFFDF6',1.4)}/>`+schrift(0,10.4,'F',16,'middle',true),
    wasser:`<path d="M-17 -8 L-12 20 Q-11 22 -8 22 H8 Q11 22 12 20 L17 -8Z" ${st('#AEB8C0',2.4)}/><path d="M-17 -8 Q0 -32 17 -8" fill="none" stroke="${K}" stroke-width="2.4"/><ellipse cy="-8" rx="17" ry="5" ${st('#6FB1DE',2.2)}/><path d="M0 1 q6 8 0 12 q-6 -4 0 -12z" fill="#6FB1DE" stroke="${K}" stroke-width="1.5"/>`,
    decke:`<rect x="-19" y="-20" width="38" height="11" rx="3" ${st('#B9C2C9',2.2)}/><path d="M-16 -9 V17 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 V-9Z" ${st('#F2E7D2',2.2)}/><path d="M-8 -4 V12 M0 -4 V12 M8 -4 V12" stroke="#C9B79A" stroke-width="2" stroke-linecap="round"/>`}[zeichen];
  if(!Z)throw new Error('Unbekanntes Notfall-Schild: '+zeichen);
  const m=66,f=nein?'#A32D2D':'#3B6D11';
  let s=`<rect x="3" y="4" width="132" height="114" rx="9" fill="${K}" opacity=".16"/><rect width="132" height="114" rx="9" fill="#FFFDF6" stroke="${K}" stroke-width="2.2"/><rect x="4.5" y="4.5" width="123" height="105" rx="6" fill="none" stroke="${f}" stroke-width="3"/>`
    +`<g transform="translate(32 39)">${Z}${nein?`<path class="nf-strich" d="M-25 26 L25 -26" stroke="#FFFDF6" stroke-width="9" stroke-linecap="round"/><path d="M-25 26 L25 -26" stroke="${f}" stroke-width="5.4" stroke-linecap="round"/>`:''}</g>`
    +schrift(89,45,wort,wort.length>4?15:22,'middle',true);
  const y0=zeilen.length===1?90:zeilen.length===2?84:76;
  zeilen.forEach((t,i)=>s+=`<g class="nf-zeile">${schrift(m,y0+i*13,t,12,'middle')}</g>`);
  return `<g transform="translate(${x} ${y})"><g class="pop nf-schild" style="--d:${d}s">${s}</g></g>`;
}
function ernst(svg){
  const neu=svg.replace(/<path d="M0 5\.6 v1\.9[^>]*\/><path d="M-2\.4 9\.2[^>]*\/>/,`<path d="M-4.4 10.2 H4.4" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`);
  if(neu===svg)throw new Error('F.ernst: Mund der Figur nicht gefunden (tour_freunde.js geändert?)');
  return `<g class="lf-still">${neu}</g>`;
}

const css=document.createElement('style');css.id='lernfilm-css';
css.textContent=`
.lf-weg{animation:lfWeg .4s ease-in var(--d,0s) both}
.lf-da{animation:lfDa .4s ease-out var(--d,0s) both}
.lf-klar{animation:lfWeg 3.5s linear var(--d,0s) both}
.lf-quell{animation:lfQuell 2.4s ease-in-out var(--d,0s) both}
.lf-dehn{animation:lfDehn 5s ease-in-out var(--d,0s) both}
.lf-strick{stroke-dasharray:1;animation:lfStrick 1.1s linear var(--d,0s) both}
.lf-gummi{animation:lfGummi 1.8s ease-in-out var(--d,0s) 4 both}
.lf-feder{animation:lfFeder 1.9s ease-in-out var(--d,0s) 2 both}
.lf-fliess{animation:lfFliess .5s linear infinite}
.lf-tropf{animation:lfTropf 1.4s ease-in var(--d,0s) infinite}
.lf-ruehr{animation:lfRuehr .8s ease-in-out infinite alternate}
.lf-pegel{animation:lfPegel var(--z,3s) ease-in-out var(--d,0s) both}
.lf-aus{animation:lfWeg .12s linear var(--d,0s) both}
.lf-ein{animation:lfDa .12s linear var(--d,0s) both}
.lf-schritt{animation:lfSchritt .7s ease-out var(--d,0s) both}
.lf-blatt{animation:lfBlatt 1.7s ease-in var(--d,0s) both}
.lf-leucht{animation:lfLeucht 1s ease-in-out var(--d,0s) 3 both}
.lf-wisch{animation:lfWisch 1.1s ease-in-out infinite alternate}
.lf-rauch{animation:lfRauch 3s ease-out var(--d,0s) infinite;opacity:.6}
.lf-zz{animation:lfZz 2.8s ease-in-out infinite}
.lf-schnauf{animation:lfSchnauf 3.2s ease-in-out infinite}
.lf-klingel{animation:lfKlingel .16s linear infinite alternate}
.lf-still *{animation:none!important}
.lf-halten{animation:lfHalten 1s linear both}
.lf-druck{animation:lfDruck 2.2s ease-in-out .9s 2 both}
.lf-arm{animation:lfArm 2.2s ease-in-out .9s 2 both}
.lf-lage{animation:lfLage 2.6s ease-in-out var(--d,0s) both}
.lf-walze{animation:lfWalze 1.4s linear var(--d,0s) infinite}
.lf-riesel{animation:lfRiesel 2s ease-in var(--d,0s) infinite}
@keyframes lfPegel{from{transform:translateY(var(--von))}to{transform:translateY(var(--bis))}}
@keyframes lfSchritt{from{transform:translateX(var(--von))}to{transform:translateX(0)}}
@keyframes lfBlatt{from{transform:translate(0,0) rotate(0);opacity:1}75%{opacity:1}to{transform:translate(var(--x),92px) rotate(var(--r));opacity:0}}
@keyframes lfLeucht{0%{opacity:0}50%{opacity:1}100%{opacity:.75}}
@keyframes lfWisch{from{transform:translateX(-11px)}to{transform:translateX(11px)}}
@keyframes lfRauch{0%{opacity:0;transform:translateY(16px)}30%{opacity:.75}100%{opacity:0;transform:translateY(-22px)}}
@keyframes lfZz{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes lfSchnauf{0%,100%{transform:scale(1,1)}50%{transform:scale(1.02,1.05)}}
@keyframes lfKlingel{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes lfHalten{from{opacity:1}to{opacity:1}}
@keyframes lfDruck{0%{transform:scale(1,1.28)}45%,100%{transform:scale(1,1)}}
@keyframes lfArm{0%{transform:rotate(var(--w))}45%,100%{transform:rotate(0)}}
@keyframes lfLage{from{transform:translateY(var(--h))}to{transform:translateY(0)}}
@keyframes lfWalze{from{transform:translateY(0);opacity:0}20%,80%{opacity:1}to{transform:translateY(14px);opacity:0}}
@keyframes lfRiesel{0%{opacity:0;transform:translateY(0)}15%,80%{opacity:1}100%{opacity:0;transform:translate(4px,34px)}}
@keyframes lfWeg{from{opacity:1}to{opacity:0}}
@keyframes lfDa{from{opacity:0}to{opacity:1}}
@keyframes lfQuell{from{transform:scale(.68)}to{transform:scale(1)}}
@keyframes lfDehn{from{transform:scale(.58)}to{transform:scale(1)}}
@keyframes lfStrick{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes lfGummi{0%,100%{transform:scale(1,1)}55%{transform:scale(.7,1.75)}72%{transform:scale(1.15,.8)}86%{transform:scale(.95,1.1)}}
@keyframes lfFeder{0%,100%{transform:scale(1,1)}35%,50%{transform:scale(1.07,.76)}68%{transform:scale(.97,1.07)}84%{transform:scale(1.01,.98)}}
@keyframes lfFliess{to{stroke-dashoffset:-14}}
@keyframes lfTropf{0%{opacity:0;transform:translateY(0)}20%{opacity:1}90%{opacity:1}100%{opacity:0;transform:translateY(24px)}}
@keyframes lfRuehr{from{transform:translateX(-6px)}to{transform:translateX(6px)}}
@media (prefers-reduced-motion: reduce){
  .lf-fliess,.lf-tropf,.lf-ruehr,.lf-walze,.lf-riesel,.lf-wisch,.lf-rauch,.lf-zz,.lf-schnauf,.lf-klingel{animation:none!important}
  .lf-weg,.lf-da,.lf-klar,.lf-quell,.lf-dehn,.lf-strick,.lf-gummi,.lf-feder,.lf-druck,.lf-arm,.lf-lage,.lf-pegel,.lf-aus,.lf-ein,.lf-schritt,.lf-blatt,.lf-leucht{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important}
}`;
(document.head||document.documentElement).appendChild(css);

const REQUISITEN={etikett,roggenbrot,sackwagen,sauerteigeimer,backmitteltuete,einstechthermometer,gaerkorb,aehre,backkurve,professor,
  WOLLE,erst,dann,hinweis,schuessel,loeffel,kanne,wollkorb,knetarm,lupe,ausschnitt,strick,teignetz,roggenteig,spuelbecken,gummi,weizenbroetchen,weizenteigling,
  TOURIER,halten,blaetterteig,schnittbild,rollholz,fettplatte,druecken,druckarme,schmelzbalken,kuehlfach,einschlag,ofenschnitt,rieseln,
  FETT,drache,fettbad,rauch,siedekurve,berliner,berlinerhalb,schaumkelle,abtropfgitter,fettkanne,ablauf,lappen,wandtelefon,abreisskalender,schritt,notschild,ernst};
Object.keys(REQUISITEN).forEach(n=>{if(F[n])throw new Error('lernfilm_requisiten.js: F.'+n+' gibt es in den Tour-Bausteinen schon');});
Object.assign(F,REQUISITEN);
})();
