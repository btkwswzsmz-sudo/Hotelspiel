// Spieldaten: Pakete, Rollen, Gästetypen, Ereignisse. Alle Beträge in Euro.
export const TIERS = ['', 'Budget', 'Komfort', 'Premium', 'Luxus'];

export const AREAS = {
  lobby:  { name: 'Empfang & Lobby', cost: [0, 9000, 28000, 75000, 190000], run: [0, 25, 55, 110, 230], need: 1,
    packs: ['', 'Tresen, Sitzecke, Kofferwagen', 'Eichentresen, Pflanzen, warmes Licht', 'Nussbaum, Aufzug in Edelstahl, Clubsessel', 'Marmor, Säulen, Kristalllüster'] },
  rest:   { name: 'Restaurant & Küche', cost: [0, 14000, 42000, 110000, 260000], run: [0, 45, 90, 170, 340], need: 1,
    packs: ['', 'Frühstücksraum mit Buffet', 'Bistro mit Pendelleuchten', 'Fine Dining mit Weinwand', 'Gourmetsaal mit Lüstern und Profiküche'] },
  bar:    { name: 'Bar', cost: [0, 9000, 30000, 85000, 210000], run: [0, 25, 50, 95, 190], need: 1,
    packs: ['', 'Tresen mit fünf Hockern', 'Holzbar mit Spiegelwand', 'Cocktailbar mit Samt und Flügel', 'Marmorbar mit Goldlamellen'] },
  garage: { name: 'Tiefgarage & Fahrdienst', cost: [0, 7000, 24000, 65000, 170000], run: [0, 20, 40, 80, 170], need: 1,
    packs: ['', 'Stellplätze und Kleinwagen', 'Ladesäule und Shuttle-Kombi', 'Limousinenservice', 'Fuhrpark mit Sportwagen'] },
  lounge: { name: 'Salon Séparée', cost: [0, 16000, 45000, 105000, 230000], run: [0, 30, 60, 110, 210], need: 2,
    packs: ['', 'Hinterzimmer mit Samtvorhang', 'Holzgetäfelter Salon', 'Salon in Blau und Messing', 'Schwarzer Marmor und Kronleuchter'] },
  spa:    { name: 'Spa & Massage', cost: [0, 15000, 48000, 120000, 270000], run: [0, 40, 85, 160, 310], need: 2,
    packs: ['', 'Massageliege und Sauna', 'Zwei Liegen, Travertin, Eichensauna', 'Mosaikwand und Kerzenlicht', 'Schwarzer Marmor mit Goldmosaik'] },
  pool:   { name: 'Schwimmbad', cost: [0, 32000, 85000, 190000, 420000], run: [0, 90, 160, 280, 500], need: 3,
    packs: ['', 'Becken mit Plastikliegen', 'Schwimmbad mit Holzliegen', 'Travertin und Mosaiksäulen', 'Goldmosaik und Marmorsäulen'] },
  spiel:  { name: 'Spielzimmer', cost: [0, 14000, 36000, 82000, 190000], run: [0, 25, 45, 80, 150], need: 2,
    packs: ['', 'Verschlossener Kellerraum mit Vorhang und Sofa', 'Schallgedämmter Salon mit Garderobe', 'Themenzimmer mit Spiegeln und eigenem Zugang', 'Privatsuite hinter einer Tür ohne Nummer'] },
  club:   { name: 'Club', cost: [0, 26000, 72000, 165000, 360000], run: [0, 45, 90, 170, 320], need: 3,
    packs: ['', 'Kellertreppe, Tanzfläche, eine Discokugel mit Vergangenheit', 'Leuchtboden, ordentliche Boxen, zwei Nischen', 'Lichtanlage, lange Bar, Séparées mit Samt', 'Zwei Räume, zwei Welten und eine Schlange bis zur Straßenecke'] },
};
export const ROOMS = {
  names: ['', 'Standard', 'Komfort', 'Deluxe', 'Suite'],
  sqm: [0, 18, 24, 32, 52], cost: [0, 1500, 4200, 11000, 32000], price: [0, 78, 129, 218, 480], need: [0, 1, 1, 2, 4],
  packs: ['', 'Einzelbett, Schreibtisch, Teppichboden', 'Boxspringbett, Eichenmöbel, Kunst', 'Samtkopfteil, Sessel, bodentiefes Fenster', 'Freistehende Wanne, Lüster, Champagner'],
};
export const TIER_NEED = [0, 1, 1, 2, 4];

export const ROLES = {
  empfang:   { name: 'Rezeption', one: 'Rezeptionskraft', wage: 118, area: 'lobby', chars: ['Business_Female_04', 'Business_Male_03'] },
  reinigung: { name: 'Housekeeping', one: 'Reinigungskraft', wage: 98, area: 'room', chars: ['Medical_Female_01', 'Medical_Male_01'] },
  kueche:    { name: 'Küche', one: 'Koch/Köchin', wage: 128, area: 'kitchen', chars: ['Chef_Female_01', 'Medical_Male_01'] },
  service:   { name: 'Service & Bar', one: 'Servicekraft', wage: 104, area: 'rest', chars: ['Business_Female_01', 'Business_Male_06', 'Business_Male_04'] },
  wellness:  { name: 'Spa & Massage', one: 'Spa-Fachkraft', wage: 122, area: 'spa', chars: ['Medical_Female_01', 'Medical_Male_01'] },
  fahrer:    { name: 'Fahrdienst', one: 'Fahrer/in', wage: 108, area: 'garage', chars: ['Pilot_Male_02', 'Business_Female_01'] },
  technik:   { name: 'Haustechnik', one: 'Haustechniker/in', wage: 120, area: 'garage', chars: ['Construction_Male_05'] },
  begleitung:{ name: 'Séparée', one: 'Gesellschafter/in', wage: 210, area: 'lounge', chars: ['Female_Adult_11', 'Business_Male_02', 'Business_Female_03'] },
};
export const TRAITS = {
  charmant: ['Charmant', 'Gäste geben mehr Trinkgeld'], fleissig: ['Fleißig', 'schafft 15 % mehr'], zaeh: ['Zäh', 'ermüdet langsamer'],
  launisch: ['Launisch', 'Stimmung schwankt'], perfekt: ['Perfektionistisch', 'höhere Qualität, etwas langsamer'], plauder: ['Plaudertasche', 'beliebt, aber indiskret'],
  verschwiegen: ['Verschwiegen', 'schützt den Ruf im Séparée'], flirt: ['Flirtfreudig', 'sorgt für Knistern im Haus'], ehrgeizig: ['Ehrgeizig', 'lernt schneller, will mehr Gehalt'],
};
export const NAMES = {
  f: ['Lena', 'Mira', 'Sophie', 'Carla', 'Jasmin', 'Nora', 'Ines', 'Vera', 'Katja', 'Elif', 'Paula', 'Greta', 'Ronja', 'Alina', 'Teresa', 'Miriam', 'Daria', 'Helena', 'Yasemin', 'Birgit', 'Lucia', 'Svenja', 'Amira', 'Franziska', 'Marlene', 'Selin', 'Judith', 'Olga', 'Emilia', 'Charlotte', 'Antonia', 'Nadja', 'Simone', 'Valentina', 'Hanna', 'Zeynep'],
  m: ['Jonas', 'Emre', 'Paul', 'Luca', 'Marek', 'Tobias', 'Felix', 'David', 'Hannes', 'Karim', 'Stefan', 'Matteo', 'Anton', 'Ruben', 'Lars', 'Viktor', 'Oskar', 'Milan', 'Björn', 'Rafael', 'Adrian', 'Moritz', 'Cem', 'Philipp', 'Gregor', 'Leon', 'Murat', 'Sebastian', 'Enzo', 'Konrad', 'Nils', 'Julian', 'Tarek', 'Bastian', 'Vincent', 'Dominik'],
  l: ['Brandt', 'Yilmaz', 'Keller', 'Sommer', 'Nowak', 'Vogt', 'Hansen', 'Lorenz', 'Costa', 'Richter', 'Adler', 'Petrov', 'Winter', 'Seidel', 'Marini', 'Falk', 'Berger', 'Demir', 'Lindner', 'Roth', 'Ziegler', 'Engel', 'Krüger', 'Santos'],
};
export const CHAR_SEX = { Business_Female_01: 'f', Business_Female_03: 'f', Business_Female_04: 'f', Business_Male_02: 'm', Business_Male_03: 'm', Business_Male_04: 'm', Business_Male_06: 'm', Chef_Female_01: 'f', Construction_Male_05: 'm', Female_Adult_03: 'f', Female_Adult_05: 'f', Female_Adult_11: 'f', Female_Adult_14: 'f', Female_Adult_15: 'f', Male_Adult_03: 'm', Male_Adult_08: 'm', Male_Adult_12: 'm', Male_Adult_14: 'm', Medical_Female_01: 'f', Medical_Male_01: 'm', Pilot_Male_02: 'm', Sports_Female_02: 'f', Sports_Male_04: 'm' };

// Gästetypen: Zahlungsbereitschaft (Faktor auf Richtpreis), Nächte, Lagewunsch, Ausstattungswünsche
export const SEGMENTS = {
  tour:   { name: 'Städtereisende', loc: 'tour', pay: 1.0, tier: [1, 2, 2, 3], nights: [1, 3], w: { rest: .8, bar: .35, spa: .15, pool: .25, garage: .2 }, sep: .02, chars: ['Female_Adult_05', 'Male_Adult_12', 'Male_Adult_08', 'Female_Adult_03'] },
  biz:    { name: 'Geschäftsreisende', loc: 'biz', pay: 1.18, tier: [2, 2, 3, 3], nights: [1, 2], w: { rest: .75, bar: .5, spa: .15, pool: .1, garage: .5 }, sep: .09, chars: ['Business_Male_02', 'Female_Adult_14', 'Business_Female_03', 'Male_Adult_03'] },
  paar:   { name: 'Paare', loc: 'tour', pay: 1.15, tier: [2, 3, 3, 4], nights: [1, 3], w: { rest: .8, bar: .5, spa: .55, pool: .4, garage: .3 }, sep: .05, chars: ['Female_Adult_15', 'Male_Adult_14', 'Female_Adult_11', 'Male_Adult_08'] },
  party:  { name: 'Nachtschwärmer', loc: 'night', pay: .9, tier: [1, 1, 2, 2], nights: [1, 2], w: { rest: .4, bar: .95, spa: .05, pool: .2, garage: .1 }, sep: .08, chars: ['Female_Adult_03', 'Male_Adult_12', 'Female_Adult_15'] },
  messe:  { name: 'Messegäste', loc: 'fair', pay: 1.3, tier: [2, 2, 3, 3], nights: [2, 4], w: { rest: .7, bar: .6, spa: .15, pool: .1, garage: .5 }, sep: .10, chars: ['Male_Adult_03', 'Female_Adult_14', 'Business_Male_02'] },
  vip:    { name: 'VIP', loc: 'tour', pay: 1.7, tier: [4, 4, 3], nights: [1, 4], w: { rest: .85, bar: .7, spa: .7, pool: .6, garage: .8 }, sep: .22, chars: ['Female_Adult_11', 'Business_Male_03', 'Business_Female_03'] },
};

export const MARKETING = [['Keine Werbung', 0, 1], ['Buchungsportale', 60, 1.22], ['Stadtkampagne', 170, 1.45], ['Magazine & Influencer', 420, 1.72]];
export const LEVELS = [0, 0, 300, 900, 2000, 3800, 6500, 10000, 15000, 22000, 32000]; for (let n = 11; n <= 400; n++) LEVELS.push(LEVELS[n - 1] + 10000 + (n - 10) * 2000); // Nach oben ist genug Platz: die Spielzeit endet nicht
export const LEVEL_TEXT = { 2: 'Premium-Pakete, Spa, Salon Séparée, Spielzimmer und das erste Bordell', 3: 'Zweites Hotel, Hotelmanager, Schwimmbad und Club', 4: 'Luxus-Pakete, Suiten und drittes Hotel', 5: 'Fünf Hotels in neun Städten', 6: 'Beliebig viele Hotels', 10: 'Man nennt dich in neun Städten beim Vornamen', 15: 'In der Hotelfachschule hängt ein Bild von dir', 20: 'Eine Legende zu Lebzeiten' };
export const maxHotels = l => l < 3 ? 1 : l === 3 ? 2 : l === 4 ? 3 : l === 5 ? 5 : 40;

// Ereignisse: Auswahl [Text, Wirkung, Ergebnistext]; Wirkung: cash, rate (Zufriedenheit aller Gäste), rep, xp, gossip, mood
export const EVENTS = [
  { id: 'rohr', t: 'Rohrbruch im ersten Stock', d: 'Aus der Decke tropft es auf den Teppich. Zwei Gäste stehen mit nassen Socken im Flur.', mini: 'technik',
    o: [['Selbst reparieren', { mini: 'technik' }, ''], ['Notdienst rufen (1.400 €)', { cash: -1400, rate: 2 }, 'In einer Stunde ist alles trocken.'], ['Eimer aufstellen', { rate: -9 }, 'Es tropft. Die Bewertungen auch.']] },
  { id: 'tester', t: 'Verdeckter Hoteltester', d: 'Ein Gast fährt mit weißem Handschuh über den Türrahmen und macht sich Notizen.',
    o: [['Upgrade und Obstkorb (350 €)', { cash: -350, test: 14 }, ''], ['Normal behandeln', { test: 0 }, ''], ['Persönlich begrüßen', { test: 6 }, '']] },
  { id: 'promi', t: 'Prominenter Besuch', d: 'Eine bekannte Sängerin möchte unter falschem Namen einchecken. Vor der Tür warten schon zwei Fotografen.',
    o: [['Hintereingang und Schweigen', { rep: .06, cash: 900, gossip: -6, xp: 40 }, 'Sie bedankt sich mit einem großzügigen Trinkgeld und kommt wieder.'], ['Diskret die Presse informieren', { rep: .12, gossip: 14, cash: 1500 }, 'Schlagzeilen! Aber nun gilt dein Haus als undicht.'], ['Absagen', { rep: -.03 }, 'Sie schläft bei der Konkurrenz.']] },
  { id: 'messe', t: 'Messewoche', d: 'Die Stadt ist ausgebucht. Alle suchen Zimmer.', o: [['Preise anziehen', { boost: 1.7, days: 4, priceUp: 1 }, 'Vier Tage lang volle Betten zu hohen Preisen.'], ['Faire Preise halten', { boost: 1.9, days: 4, rep: .05 }, 'Volle Betten, und die Gäste merken sich das.']] },
  { id: 'streit', t: 'Betrunkener Gast an der Bar', d: 'Er singt. Laut. Auf dem Tresen.', o: [['Freundlich ins Bett bringen', { rate: 4, xp: 15 }, 'Morgen früh schämt er sich und lässt 50 € da.'], ['Hausverbot', { rate: 1, cash: -120 }, 'Ruhe. Und ein leeres Zimmer.'], ['Mitsingen', { rate: 6, rep: -.02 }, 'Die Bar tobt. Der dritte Stock beschwert sich.']] },
  { id: 'hygiene', t: 'Kontrolle vom Gesundheitsamt', d: 'Zwei Leute mit Klemmbrett möchten die Küche sehen. Sofort.', need: 'rest', o: [['Alles zeigen', { check: 'kueche' }, ''], ['Kaffee anbieten und Zeit gewinnen', { check: 'kueche', bonus: 12, cash: -40 }, '']] },
  { id: 'antrag', t: 'Heiratsantrag', d: 'Ein Gast bittet um Hilfe: Rosen, Kerzen, Musik, heute Abend.', o: [['Großes Programm (400 €)', { cash: -400, rate: 7, rep: .05, xp: 25 }, 'Sie sagt Ja. Das Video hat am Morgen 80.000 Aufrufe.'], ['Eine Kerze und viel Glück', { rate: 2 }, 'Sie sagt trotzdem Ja.'], ['Keine Zeit', { rate: -3 }, 'Der Ring bleibt in der Tasche.']] },
  { id: 'dieb', t: 'Schmuck verschwunden', d: 'Eine Dame vermisst ihr Armband. Sie verdächtigt das Personal.', o: [['Gründlich suchen', { rate: 3, xp: 20, mood: 4 }, 'Es lag im Bademantel. Das Team ist erleichtert.'], ['Sofort ersetzen (900 €)', { cash: -900, rate: 4, mood: -5 }, 'Die Dame ist zufrieden, das Team gekränkt.'], ['Spinde durchsuchen', { mood: -14 }, 'Nichts gefunden. Die Stimmung ist im Keller.']] },
  { id: 'influ', t: 'Influencer bietet Reichweite', d: '„Zwei Nächte umsonst, dafür drei Storys.“', o: [['Annehmen', { cash: -260, boost: 1.25, days: 3 }, 'Die Lobby ist jetzt ein Fotostudio.'], ['Nur gegen Bezahlung', { rate: 0, cash: 180 }, 'Überraschung: Es wird bezahlt.']] },
  { id: 'liefer', t: 'Lieferung bleibt aus', d: 'Kein Gemüse, kein Fisch. In drei Stunden kommen die Gäste.', need: 'rest', o: [['Selbst kochen, was da ist', { mini: 'kueche' }, ''], ['Expresslieferung (600 €)', { cash: -600 }, 'Teuer, aber pünktlich.'], ['Nur Schnitzel', { rate: -5 }, 'Schnitzel mit Schnitzel.']] },
  { id: 'gossip', t: 'Getuschel über das Séparée', d: 'Ein Lokalblatt fragt nach „gewissen Abenden“ hinter dem Samtvorhang.', need: 'lounge', o: [['Charmant dementieren', { gossip: -12, xp: 15 }, '„Bei uns wird Schach gespielt.“ Die Redaktion schmunzelt.'], ['Anwalt einschalten (1.200 €)', { cash: -1200, gossip: -30 }, 'Funkstille.'], ['Augenzwinkernd bestätigen', { gossip: 16, boost: 1.3, days: 3 }, 'Die Neugier füllt die Zimmer. Der Ruf ist jetzt … speziell.']] },
  { id: 'affaere', t: 'Zwei Mitarbeitende, ein Wäscheraum', d: 'Zwei aus deinem Team verschwinden auffällig oft gleichzeitig zwischen den Laken. Den frischen, sagt man.', team: 1, o: [['Lächeln und anklopfen', { mood: 8, xp: 10 }, '„Wir haben nur gefaltet.“ Beide sind rot. Das Hemd ist falsch geknöpft.'], ['Gemeinsame Schichten geben', { mood: 12, rate: -2 }, 'Das Team arbeitet verliebt und etwas langsamer.'], ['Auf Diskretion bitten', { mood: 2, gossip: -4 }, 'Ab jetzt schließen sie ab.']] },
];

export const REVIEWS = {
  5: ['Wie im Film. Ich will nicht mehr nach Hause.', 'Bett, Bar, Blicke: alles perfekt.', 'Das Personal liest einem jeden Wunsch von den Lippen ab.', 'Fünf Sterne, und einer extra für das Lächeln an der Rezeption.'],
  4: ['Sehr schönes Haus, wir kommen wieder.', 'Freundlich, sauber, gute Lage.', 'Fast perfekt, nur das Kissen war mir zu weich.'],
  3: ['Ganz okay für eine Nacht.', 'Nett, aber für den Preis hätte ich mehr erwartet.', 'Lage gut, Rest durchschnittlich.'],
  2: ['Lange gewartet, niemand zuständig.', 'Im Bad lag noch das Handtuch von gestern.', 'Müdes Personal, müdes Frühstück.'],
  1: ['Nie wieder.', 'Ich habe im Auto besser geschlafen.', 'Der Staub hatte schon eingecheckt.'],
};
