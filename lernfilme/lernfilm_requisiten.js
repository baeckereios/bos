/*
  BäckereiOS · Lernfilme
  lernfilm_requisiten.js – Requisiten, die nur die Lernfilme brauchen.
  Stand: 15.12.2026, 13:08 Uhr MEZ (Bau-Chat Tour)
  ÄNDERUNGEN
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
  .lf-fliess,.lf-tropf,.lf-ruehr{animation:none!important}
  .lf-weg,.lf-da,.lf-klar,.lf-quell,.lf-dehn,.lf-strick,.lf-gummi,.lf-feder{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important}
}`;
(document.head||document.documentElement).appendChild(css);

const REQUISITEN={etikett,roggenbrot,sackwagen,sauerteigeimer,backmitteltuete,einstechthermometer,gaerkorb,aehre,backkurve,professor,
  WOLLE,erst,dann,hinweis,schuessel,loeffel,kanne,wollkorb,knetarm,lupe,ausschnitt,strick,teignetz,roggenteig,spuelbecken,gummi,weizenbroetchen,weizenteigling};
Object.keys(REQUISITEN).forEach(n=>{if(F[n])throw new Error('lernfilm_requisiten.js: F.'+n+' gibt es in den Tour-Bausteinen schon');});
Object.assign(F,REQUISITEN);
})();
