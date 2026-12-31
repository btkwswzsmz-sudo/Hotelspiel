// Der Blick fürs Detail: Kommt im Text ein Gegenstand vor, zeigt das Spiel ihn als kleines Bild neben der Figur.
// Gezeigt werden nur Gegenstände, nie Menschen. Die Bilder liegen gesammelt in assets/detail.webp (6 Spalten).
const REIHE = ['heel', 'schuhe', 'kleid', 'krawatte', 'glas', 'kerzen', 'kette', 'schluessel', 'knopf', 'telefon', 'kaffee', 'vertrag', 'platte', 'karten', 'regen', 'brille', 'zettel', 'sekt', 'wanne', 'rose', 'schild', 'tuch', 'uhr', 'fenster', 'bett', 'guertel'], SP = 6, ZE = Math.ceil(REIHE.length / SP);
export const NAMEN = { heel: 'Ein High Heel unter der Tischdecke', schuhe: 'Zwei Paar Schuhe auf dem Parkett', kleid: 'Ein Kleid auf dem Boden', krawatte: 'Eine gelöste Krawatte auf einem Hemd', glas: 'Ein Weinglas mit Lippenstift', kerzen: 'Kerzen', kette: 'Perlen und zwei Ringe auf Satin', schluessel: 'Ein Zimmerschlüssel', knopf: 'Ein abgesprungener Knopf', telefon: 'Ein leuchtendes Telefon', kaffee: 'Kaffee für zwei', vertrag: 'Ein Vertrag mit Füller', platte: 'Eine Schallplatte', karten: 'Spielkarten', regen: 'Regen auf der Scheibe', brille: 'Eine Brille', zettel: 'Ein Zettel mit Lippenstiftkuss', sekt: 'Champagner im Kühler', wanne: 'Handtücher, Öl und Kerzen', rose: 'Eine Rose', schild: 'Bitte nicht stören', tuch: 'Seide', uhr: 'Armbanduhr und Manschettenknöpfe', fenster: 'Die Stadt bei Nacht', bett: 'Ein zerwühltes Bett', guertel: 'Ein Gürtel auf dem Boden' };
// Reihenfolge ist Vorrang: das Besondere zuerst
export const SUCHE = [
  ['heel', /High ?Heel|Pumps|Stöckel|Absatzschuh|(Schuh|Fuß|Zehen)[^.!?]{0,60}(unter dem Tisch|unterm Tisch|Tischdecke|Tischtuch)|(unter dem Tisch|unterm Tisch|Tischdecke|Tischtuch)[^.!?]{0,80}(Schuh|Fuß|Zehen|Knie)|(streift|zieht|schlüpft|kickt)[^.!?]{0,30}(den|einen|ihren|seinen|die|aus den|aus dem) Schuhe?n?\b/],
  ['schuhe', /[Vv]ier Schuhe|zwei Paar Schuhe|Schuhe aus|(ein|der|erste|zweite) Schuh\b|Schuhe (stehen|liegen|in der Hand|fliegen)|[Bb]arfuß|Schnürsenkel|Stiefel aus/],
  ['guertel', /Gürtel/],
  ['krawatte', /Krawatte|Fliege (hängt|löst|aufzieh)|Schlips/],
  ['uhr', /Manschette|Armbanduhr|Taschenuhr|Uhr (ab|liegt|abnehmen)/],
  ['kette', /Perlen|Halskette|(die|der|Verschluss der) Kette\b|Ohrring|Siegelring/],
  ['knopf', /Knopf (springt|springen|rollt|fliegt|fehlt|ab)|[Zz]wei davon springen|(abgesprungen|verloren|rollt|rollen)[^.!?]{0,40}Kn[oö]pf|letzte Knopf|oberste[rn]? Knopf/],
  ['kleid', /Kleid[^.!?a-z]{0,2}[^.!?]{0,40}(rutscht|fällt|gleitet|Boden|Reißverschluss|raschelt)|Reißverschluss|(Seide|Stoff|Träger)[^.!?]{0,50}(rutscht|gleitet|fällt|verrutscht|gefallen|gerutscht|gibt nach)|(rutscht|gleitet|gerutscht)[^.!?]{0,40}(Schulter|Seide|Stoff|Träger)|Kleider beschreiben|Kleidungsstück/],
  ['tuch', /Seidentuch|Seidenschal|Augenbinde|(ein|das|dem|mit dem) Tuch\b|Schal\b|Satin|\bSeide\b/],
  ['zettel', /Zettel|Lippenstiftkuss|Bierdeckel|Telefonnummer|Visitenkarte/],
  ['schild', /[Bb]itte nicht stören|Schild (an|hängt|wackelt)/],
  ['schluessel', /Zimmerschlüssel|Schlüsselbund|(der|den|einen|dem) Schlüssel\b/],
  ['sekt', /Champagner|Sekt\b|Eiskühler|Korken|Flasche im Eis/],
  ['glas', /Lippenstift|Weinglas|(Rot)?[Ww]ein\b|(das|ein|dein|sein|ihr) Glas\b|zwei Gläser|Gläser klingen/],
  ['brille', /Brille/],
  ['rose', /\bRosen?\b|Blumenstrauß|Rosenblätter/],
  ['karten', /Pokern?\b|Kartenspiel|Spielkarten|Karten (mischt|aus|auf)/],
  ['platte', /Schallplatte|Plattenspieler|(alte|eine) Platte\b|Aufnahme ab/],
  ['wanne', /Badewanne|Wanne\b|Badeöl|Massageöl|Schaumbad/],
  ['regen', /[Rr]egen(tropfen)?\b|[Ee]s (regnet|gießt|schüttet)/],
  ['kaffee', /Kaffee\b|Espresso|Croissant|Tablett|zwei Tassen/],
  ['kerzen', /Kerzen?\b|Kerzenlicht/],
  ['bett', /Laken|Kissen\b|[Dd]as Bett|aufs Bett|Bettkante|Bettpfosten|zerwühlt/],
  ['telefon', /Telefon (vibriert|leuchtet|klingelt)|Handy|Nachricht von|Display/],
  ['fenster', /Lichter der Stadt|Skyline|die Stadt (unter|glitzert|leuchtet|darunter)|Dachterrasse/],
  ['vertrag', /unterschreib|Unterschrift|Füller|Vertrag (hin|auf den|liegt|und)|Exposé/],
];
const NAH = { kleid: ['kleid', 'krawatte', 'guertel', 'schuhe', 'knopf', 'heel'], haut: ['bett', 'tuch', 'kerzen', 'kette', 'regen', 'fenster'], tuer: ['schild', 'kerzen', 'bett', 'schuhe', 'schluessel'] };
export function motivIn(text) { let b = null, i = 1e9; for (const [k, r] of SUCHE) { const m = r.exec(text); if (m && !b) { b = k; i = m.index; } } return b; }
export function blick(sex = 'f') {
  // Bei einem Mann liegt kein Damenschuh auf dem Teppich, außer der Text nennt ihn ausdrücklich
  const TAUSCH = sex === 'm' ? { kleid: 'krawatte', heel: 'schuhe', kette: 'uhr' } : {}, passt = (k, x) => TAUSCH[k] && !/High ?Heel|Pumps|Kleid[^a-zäöü]|Perlen/.test(x) ? TAUSCH[k] : k, L = n => [...new Set(NAH[n].map(k => TAUSCH[k] || k))];
  let zuletzt = [];
  return { // nah: Art des Abschnitts in der letzten Strecke, dort gehört immer ein Bild dazu
    waehle(text, nah) { let k = passt(motivIn(text), text); if (!nah && k && zuletzt.includes(k)) k = null; if (nah && (!k || zuletzt.slice(-2).includes(k))) k = L(nah).find(x => !zuletzt.includes(x)) || k || L(nah)[0]; if (k) { zuletzt.push(k); if (zuletzt.length > 9) zuletzt.shift(); } return k; },
  };
}
export const stil = k => { const i = REIHE.indexOf(k); return `background-image:url(assets/detail.webp);background-size:${SP * 100}% ${ZE * 100}%;background-position:${(i % SP) / (SP - 1) * 100}% ${Math.floor(i / SP) / (ZE - 1) * 100}%`; };
export const alle = REIHE;
