// Der Blick fürs Detail: Kommt im Text ein Gegenstand vor, zeigt das Spiel ihn als kleines Bild neben der Figur.
// Gezeigt werden nur Gegenstände, nie Menschen. Die Bilder liegen gesammelt in assets/detail.webp (6 Spalten).
const REIHE = ['heel', 'schuhe', 'kleid', 'krawatte', 'glas', 'kerzen', 'kette', 'schluessel', 'knopf', 'telefon', 'kaffee', 'vertrag', 'platte', 'karten', 'regen', 'brille', 'zettel', 'sekt', 'wanne', 'rose', 'schild', 'tuch', 'uhr', 'fenster', 'bett', 'guertel', 'strumpf'], SP = 6, ZE = Math.ceil(REIHE.length / SP);
export const NAMEN = { heel: 'Ein High Heel unter der Tischdecke', schuhe: 'Zwei Paar Schuhe auf dem Parkett', kleid: 'Ein Kleid auf dem Boden', krawatte: 'Eine gelöste Krawatte auf einem Hemd', glas: 'Ein Weinglas mit Lippenstift', kerzen: 'Kerzen', kette: 'Perlen und zwei Ringe auf Satin', schluessel: 'Ein Zimmerschlüssel', knopf: 'Ein abgesprungener Knopf', telefon: 'Ein leuchtendes Telefon', kaffee: 'Kaffee für zwei', vertrag: 'Ein Vertrag mit Füller', platte: 'Eine Schallplatte', karten: 'Spielkarten', regen: 'Regen auf der Scheibe', brille: 'Eine Brille', zettel: 'Ein Zettel mit Lippenstiftkuss', sekt: 'Champagner im Kühler', wanne: 'Handtücher, Öl und Kerzen', rose: 'Eine Rose', schild: 'Bitte nicht stören', tuch: 'Seide', uhr: 'Armbanduhr und Manschettenknöpfe', fenster: 'Die Stadt bei Nacht', bett: 'Ein zerwühltes Bett', guertel: 'Ein Gürtel auf dem Boden', strumpf: 'Ein Strumpf mit Laufmasche' };
// Reihenfolge ist Vorrang: das Besondere zuerst
export const SUCHE = [
  ['strumpf', /Laufmasche|Strumpf\b|Strümpfe/],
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

// ---------- Schauplätze ----------
// 20 selbst gebaute Räume in assets/buehne.webp (5 Spalten). Der Text entscheidet, wo ihr gerade seid; erkannt wird nur in der Erzählung, nie in der Rede.
const BUEHNE = ['tuer', 'rohbau', 'buero', 'cafe', 'essen', 'bar', 'dach', 'treppe', 'zimmer', 'strasse', 'flur', 'keller', 'wasser', 'markt', 'garten', 'fahrt', 'saal', 'lift', 'bad', 'werkstatt'];
export const ORTNAME = { tuer: 'Im Hauseingang', rohbau: 'Im leeren Haus', buero: 'Im Büro', cafe: 'Im Café', essen: 'Am gedeckten Tisch', bar: 'An der Bar', dach: 'Über den Dächern', treppe: 'Im Treppenhaus', zimmer: 'Im Zimmer', strasse: 'Auf der Straße', flur: 'Auf dem Flur', keller: 'Im Keller', wasser: 'Am Wasser', markt: 'Auf dem Markt', garten: 'Im Hof', fahrt: 'Unterwegs', saal: 'Im Saal', lift: 'Im Aufzug', bad: 'Am Wasserbecken', werkstatt: 'In der Werkstatt' };
const IN = String.raw`(?:\b(?:[Ii]m|[Ii]ns?|[Aa]uf|[Aa]n|[Aa]m|[Vv]or|[Hh]inter|[Nn]eben|[Uu]nter|[Uu]nterm|[Dd]urch|[Aa]us|[Bb]ei|[Bb]eim|[Zz]um|[Zz]ur|[Üü]ber|[Bb]is|vom|zwischen)\s+(?:(?:der|die|das|dem|den|einem|einer|einen|ein|eine|dein\p{L}*|sein\p{L}*|ihr\p{L}*|\p{Ll}+(?:e|en|er|em))\s+){0,3})`;
const WO = [
  ['lift', '(?:Aufzugs?|Fahrstuhl|Lift|Aufzugtür\\p{L}*)', /Der (Aufzug|Fahrstuhl|Lift) (ist|bleibt|hält|ruckt|fährt|steht)/], ['wasser', '(?:Ruderboot|Boot|Steg|Dampfer|Schiff|Alster|Kanal|Fähre|Ausflugsdampfer|Bug|Reling|Strand|Meer|See|Ufer|Hafenmauer|Düne|Kai)', /riecht nach Salz|\bWellen\b|\bMöwen?\b/], ['fahrt', '(?:Speisewagen|Abteil|Schlafwagen|Taxi|Cabrio|Rückbank|Auto|Wagen|Limousine|Straßenbahn|S-Bahn|U-Bahn|Zug|Beifahrersitz|Bahnsteig)', /Der Schaffner|dass der Schaffner|Türen schon piepen|Der Zug/], ['dach', '(?:Dachterrasse|Dach|Dachkante|Balkon|Baugerüst|Gerüst|Dachgarten|Terrasse|Dachluke)', /ganz oben auf dem Haus/],
  ['keller', '(?:Keller\\p{L}*|Weinkeller|Heizungskeller|Heizungsraum|Tresorraum|Waschküche)'], ['treppe', '(?:Treppe\\p{L}*|Stufen?|Treppenabsatz|Geländer)'], ['bad', '(?:Pool|Becken|Wanne|Badewanne|Whirlpool|Sauna|Dampfbad|Schwimmbad|Beckenrand|Dusche|Spa|Hamam|Liegestuhl)'], ['zimmer', '(?:Bett|Bettkante|Hotelzimmer|Zimmer|Suite|Laken|Schlafzimmer|Nachttisch|Matratze|Himmelbett|Hinterzimmer|Pensionszimmer)', /steht ein Himmelbett|vor dem Kamin/],
  ['bar', '(?:Bar|Tresen|Theke|Kneipe|Barhocker|Weinbar|Eckkneipe)'], ['markt', '(?:Wochenmarkt|Markt|Marktstand|Flohmarkt|Fischmarkt|Obststand|Würstchenbude|Imbiss)'], ['saal', '(?:Saal\\p{L}*|Ballsaal|Auktionshaus|Bühne|Theater|Oper|Tanzfläche|Kirche|Museum|Kino|Loge|Festsaal|Klassenzimmer|Tanzschule)'], ['garten', '(?:Hof|Innenhof|Garten|Hinterhof|Biergarten|Park|Parkbank|Baum|Friedhof)'],
  ['rohbau', '(?:Dachboden|Speicher|leere\\p{L}* Haus)', /Das leere Haus/],
  ['werkstatt', '(?:Werkstatt|Atelier|Teeküche|Küche|Baustelle|Lager|Garage|Friseur\\p{L}*|Probenraum|Laden)', /ein Atelier\b/], ['flur', '(?:Flur|Korridor|Gang|Hotelflur|Zimmertür)'], ['tuer', '(?:Haustür|Hauseingang|Eingang|Türrahmen|Vordach|Regen|Pfützen?|Regenschirm|Schirm|Haustürstufe)'], ['strasse', '(?:Straße|Gehweg|Bürgersteig|Gasse|Platz|Ampel|Laterne|Brücke|Schaufenster|Kopfsteinpflaster|Bank vor dem Haus)'],
  ['cafe', '(?:Café|Cafés|Bäckerei|Konditorei|Bistro|Eisdiele|Kaffeehaus)'], ['essen', '(?:Restaurant|Lokal|gedeckten Tisch|Nebentisch|Tischtuch|Tischdecke|Weinlokal|Speisesaal|Serviette)', /Tisch ist für zwei gedeckt|Der Kellner|Der Nachtisch/], ['buero', '(?:Büro|Schreibtisch|Kanzlei|Notar|Aktenschrank|Besprechungstisch|Konferenztisch|Bauamt|Amt|Bibliothek|Standesamt)'],
].map(([k, w, x]) => [k, new RegExp(IN + w + '(?![\\p{L}])', 'u'), x]);
// Ein Ort zählt nur, wenn ihr dort seid: Der Satz muss von dir oder euch handeln („Im Flur streitet der Staubsauger“ ist kein Ortswechsel)
export function ortIn(text, dabei = true) { let b = null, i = 1e9; const EUCH = /(^|[^\p{L}])(du|dich|dir|ihr|euch|eure\p{L}*|dein\p{L}*)(?!\p{L})/iu; for (const s of text.match(/[^.!?…]+[.!?…]*/g) || []) { const o = text.indexOf(s); for (const [k, r, x] of WO) for (const q of [!dabei || EUCH.test(s) ? r : null, x]) { const m = q?.exec(s); if (m && o + m.index < i) { i = o + m.index; b = k; } } if (b) break; } return b; }
export const orte = BUEHNE; export const buehne = k => { const i = BUEHNE.indexOf(k); return { x: i % 5, y: Math.floor(i / 5) }; };
