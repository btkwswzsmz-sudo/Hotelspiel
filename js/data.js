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
  casino: { name: 'Hinterzimmer-Casino', cost: [0, 16000, 46000, 118000, 275000], run: [0, 40, 85, 165, 330], need: 1,
    packs: ['', 'Roter Vorhang, Spieltische, Bar und ein Klopfzeichen', 'Dunkles Holz, Messing, ein Tresor mit Meinung', 'Salon mit Kronleuchtern, Samt und Geheimgang', 'Schwarzer Marmor, Goldgitter, Bühne im Séparée-Licht'] },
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
  wellness:  { name: 'Spa-Betreuung', one: 'Spa-Fachkraft', wage: 122, area: 'spa', chars: ['Medical_Female_01', 'Medical_Male_01'] },
  massage:   { name: 'Massage', one: 'Masseur/in', wage: 126, area: 'spa', chars: ['Medical_Female_01', 'Medical_Male_01'], extra: { tier: 1, level: 2, t: 'Gebuchte Massagen, auch für Gäste von außerhalb. Manche buchen nur bei einer Frau, manche nur bei einem Mann: Mit beiden im Team sagst du niemandem ab.' } },
  sauna:     { name: 'Sauna', one: 'Saunameister/in', wage: 134, area: 'spa', chars: ['Medical_Male_01', 'Medical_Female_01'], extra: { tier: 2, level: 4, t: 'Zwei Aufgüsse am Abend mit Eintritt. Gute Saunameister machen daraus eine kleine Show, über die im ganzen Haus geredet wird.' } },
  croupier:  { name: 'Spieltische', one: 'Croupier/Croupière', wage: 132, area: 'casino', chars: ['Business_Female_04', 'Business_Male_03', 'Business_Female_03', 'Business_Male_02'], extra: { tier: 1, level: 1, t: 'Je Spieltisch braucht es eine Person mit ruhigen Händen. Gute Croupiers und Croupièren machen weniger Fehler, halten das Spiel flott und bleiben höflich, wenn jemand flucht.' } },
  animation: { name: 'Animation & Bar', one: 'Animationsdame/-herr', wage: 138, area: 'casino', chars: ['Female_Adult_11', 'Female_Adult_15', 'Female_Adult_14', 'Business_Male_02'], extra: { tier: 1, level: 1, mix: 'fffm', t: 'Im Abendkleid oder Smoking: begrüßen, Glück wünschen, Gläser füllen, die Bar führen. Die Gäste bleiben länger und trinken mehr. Mehr als gute Unterhaltung gehört nicht zur Stelle.' } },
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

// Geschichten mit Spätfolgen: jeder Schritt kann Tage oder Monate später einen weiteren auslösen.
// o: [Text, Wirkung, Ergebnis, Folge?]  Folge: [Schritt-ID, Tage min, Tage max]
export const STORIES = {
  rivale1: { first: 12, t: 'Post von der Konkurrenz', d: 'Hotelkette „Grand Meridor“ eröffnet drei Straßen weiter. Direktorin Valeska Thorn lädt dich zum Essen ein.', o: [['Hingehen und charmant sein', { xp: 25 }, 'Der Wein ist gut, der Blickkontakt besser. „Schade, dass wir Feinde sein müssen“, sagt sie.', ['rivale2a', 15, 30]], ['Absagen und Preise senken', { boost: 1.2, days: 6 }, 'Kampfansage angenommen.', ['rivale2b', 20, 40]], ['Einen Spion einschleusen (800 €)', { cash: -800 }, 'Dein Mann im Meridor meldet sich, sobald es etwas gibt.', ['rivale2c', 12, 25]]] },
  rivale2a: { t: 'Valeska ruft nachts an', d: 'Valeska Thorn vom Meridor, seit eurem Essen per Du: „Ich bin in deiner Bar. Allein. Ich hätte zwei Angebote, und nur eines davon ist geschäftlich.“', o: [['Partnerschaft vorschlagen', { rep: .08, xp: 40 }, 'Ihr vermittelt euch ab jetzt Gäste. Und Blicke.', ['rivale3p', 60, 120]], ['Nur das andere Angebot hören', { gossip: 8, xp: 30 }, 'Am Morgen ist sie fort. Und deine Geschäftsbücher liegen anders da als gestern.', ['rivale3v', 25, 50]], ['Höflich zur Tür begleiten', { rep: .02 }, 'Sie dreht sich noch einmal um. „Das wirst du bereuen. Oder ich.“', ['rivale2b', 20, 35]]] },
  rivale2b: { t: 'Abwerbung', d: 'Das Grand Meridor, die Konkurrenz drei Straßen weiter, bietet deinen Leuten 20 Prozent mehr Lohn.', o: [['Bonus für alle (2.500 €)', { cash: -2500, mood: 18 }, 'Niemand geht. Einige umarmen dich.'], ['An die Loyalität appellieren', { mood: -6, leave: 1 }, 'Eine Person packt trotzdem den Spind.'], ['Zurückwerben', { cash: -1200, hireGood: 1 }, 'Du holst dir einen ihrer Besten.']] },
  rivale2c: { t: 'Der Spion meldet sich', d: 'Dein Mann im Grand Meridor ruft an: „Hier gibt es Kakerlaken und einen Steuerprüfer. Was davon soll die Presse wissen?“', o: [['Beides', { rep: .1, cash: -300 }, 'Das Meridor taumelt. Aber jemand hat deinen Mann erkannt.', ['rivale3k', 30, 60]], ['Nichts, das bleibt unter uns', { xp: 40 }, 'Anstand zahlt sich manchmal später aus.', ['rivale3p', 50, 90]]] },
  rivale3p: { t: 'Das Meridor steht zum Verkauf', d: 'Valeska Thorn, die Direktorin, geht nach Lissabon und ruft dich vorher an: „Dir gönne ich meine Stammgäste.“', o: [['Kundenkartei übernehmen (6.000 €)', { cash: -6000, boost: 1.4, days: 25 }, 'Fast vier Wochen lang stehen ihre Stammgäste bei dir an.'], ['Ein letzter Abend statt Geschäft', { xp: 60, rep: .05 }, 'Sie lässt dir einen Schlüssel da. Er passt nirgends, und du behältst ihn trotzdem.']] },
  rivale3v: { t: 'Deine Zahlen in der Zeitung', d: 'Jemand hat deine Bücher weitergegeben. Du weißt genau, wer nach eurer gemeinsamen Nacht allein an deinem Schreibtisch saß: Valeska Thorn vom Meridor.', o: [['Klagen (3.500 €)', { cash: -3500, late: ['klage', 40, 80] }, 'Das Verfahren läuft. Langsam.'], ['Transparenz als Werbung nutzen', { rep: .06 }, '„Ein Hotel ohne Geheimnisse.“ Das Séparée hustet.'], ['Ihr Blumen schicken', { xp: 35 }, 'Sie ruft an und lacht zehn Minuten lang.', ['rivale3p', 40, 80]]] },
  rivale3k: { t: 'Unterlassungsklage', d: 'Das Grand Meridor weiß jetzt, wer der Presse von den Kakerlaken und dem Steuerprüfer erzählt hat.', o: [['Vergleich (5.500 €)', { cash: -5500 }, 'Teuer, aber leise.'], ['Alles abstreiten', { gamble: [.45, -14000, 0], rep: -.05 }, 'Das Gericht hat entschieden.']] },
  klage: { t: 'Urteil im Zeitungsstreit', d: 'Du hast geklagt, weil deine Zahlen in der Zeitung standen. Jetzt kommt Post vom Landgericht.', o: [['Umschlag öffnen', { gamble: [.65, 16000, -4000] }, 'Das Gericht hat entschieden.']] },
  onkel1: { first: 25, t: 'Ein stiller Teilhaber', d: 'Herr Albers, 71, Gehstock, Maßanzug: „Ich gebe Ihnen 60.000 Euro. Ich möchte nur gelegentlich um einen Gefallen bitten.“', o: [['Annehmen', { cash: 60000 }, 'Der Koffer ist schwer. Das Gefühl auch.', ['onkel2', 40, 70]], ['Ablehnen', { xp: 30 }, '„Klug“, sagt Herr Albers. „Oder feige. Wir werden sehen.“', ['onkel2n', 90, 160]]] },
  onkel2: { t: 'Der erste Gefallen', d: 'Herr Albers, der Teilhaber mit dem Gehstock und den 60.000 Euro, bittet um das ganze Séparée für eine Nacht, ohne Namen und ohne Fragen.', o: [['Gewähren', { cash: 3000, gossip: 18 }, 'Am Morgen ist alles sauber. Zu sauber.', ['onkel3', 60, 110]], ['Geld zurückzahlen (66.000 €)', { cash: -66000 }, 'Er nickt. „Schade. Ich mochte Ihre Bar.“'], ['Verweigern', { rep: -.05 }, 'Er lächelt nur und geht.', ['onkel3x', 20, 45]]] },
  onkel2n: { t: 'Albers war ein Test', d: 'Herr Albers, dessen 60.000 Euro du abgelehnt hast, sitzt wieder da. „Ich suche jemanden, der nicht jeden Koffer nimmt.“ Er bietet dir einen sauberen Vertrag an.', o: [['Unterschreiben', { cash: 45000, rep: .08 }, 'Ein Teilhaber mit Rückgrat, ohne Gefallen.'], ['Freundlich ablehnen', { xp: 60 }, 'Er schenkt dir trotzdem eine Kiste Rotwein.']] },
  onkel3: { t: 'Hausdurchsuchung', d: 'Sechs Uhr früh, acht Beamte. Sie fragen nach deinem Teilhaber Herrn Albers und der Nacht, in der er das Séparée für sich hatte.', o: [['Kooperieren', { rep: -.08, gossip: 20 }, 'Du kommst glimpflich davon. Albers nicht.'], ['Schweigen', { cash: -12000, rep: -.03 }, 'Ein Bußgeld, und Albers vergisst dir das nie.', ['onkel4', 120, 220]]] },
  onkel3x: { t: 'Ein Rohrbruch, sagt man', d: 'Über Nacht steht der Keller unter Wasser. Der Hahn war aufgedreht, von Hand. Du denkst an Herrn Albers und den Gefallen, den du ihm verweigert hast.', o: [['Reparieren und Kameras anschaffen (7.500 €)', { cash: -7500 }, 'Seitdem ist Ruhe.'], ['Ihn zur Rede stellen', { cash: -4000, xp: 50 }, '„Mut haben Sie“, sagt Herr Albers und zahlt die Hälfte.']] },
  onkel4: { t: 'Das Testament', d: 'Dein Teilhaber Herr Albers ist gestorben. Auf dem Umschlag vom Notar steht: „Für den Einzigen, der geschwiegen hat.“', o: [['Lesen', { cash: 90000, xp: 80 }, '90.000 Euro und eine Postkarte aus deiner eigenen Lobby.']] },
  erbin1: { first: 40, t: 'Die Dauergästin', d: 'Frau Marchetti nimmt dein bestes Zimmer und will ein halbes Jahr bleiben, zahlen aber erst am Ende.', o: [['Vertrauen', { xp: 15 }, 'Sie küsst dich auf beide Wangen und bestellt Austern.', ['erbin2', 60, 100]], ['Vorkasse verlangen', { cash: 4500 }, 'Sie zahlt einen Monat und zieht beleidigt weiter.']] },
  erbin2: { t: 'Marchettis Rechnung', d: 'Frau Marchetti, die erst am Ende zahlen wollte, ist über Nacht abgereist, lange vor dem halben Jahr. In ihrem Zimmer liegt ein Umschlag.', o: [['Öffnen', { gamble: [.6, 38000, -9000] }, 'Der Umschlag verrät, wem du vertraut hast.']] },
  affaere1: { first: 18, team: 1, t: 'Dreieck im Dienstplan', d: 'Zwei aus deinem Team sind verliebt. Leider in dieselbe Person, und die genießt es sehr.', o: [['Alle drei an einen Tisch', { mood: 6, xp: 25 }, 'Es wird geweint, gelacht und erstaunlich offen gesprochen.', ['affaere2g', 30, 60]], ['Laufen lassen', { gossip: 5 }, 'Die Blicke in der Küche könnten Crème brûlée karamellisieren.', ['affaere2b', 15, 30]], ['Schichten trennen', { mood: -6 }, 'Ruhe im Haus, Sehnsucht auf dem Gang.']] },
  affaere2g: { team: 1, t: 'Sie haben sich geeinigt', d: '„Wir drei versuchen es zusammen“, sagen die Verliebten aus deinem Team, die sich neulich noch um dieselbe Person gestritten haben. „Ändert das etwas?“', o: [['„Nur, dass ihr ein größeres Zimmer braucht.“', { mood: 16, rep: .02 }, 'Das Team liebt dich dafür.'], ['„Solange der Dienstplan stimmt.“', { mood: 8 }, 'Er stimmt. Verdächtig gut sogar.']] },
  affaere2b: { team: 1, t: 'Tränen im Weinkeller', d: 'Zwei aus deinem Team lieben noch immer dieselbe Person. Heute ist es geplatzt: Eifersucht, ein geworfenes Tablett, ein Gast mit Soße auf dem Hemd.', o: [['Trösten und freigeben', { mood: 7, cash: -300 }, 'Zwei Tage später ist wieder Frieden.'], ['Abmahnen', { mood: -12, leave: 1 }, 'Eine Kündigung liegt auf deinem Tisch.']] },
  denkmal1: { first: 60, t: 'Denkmalamt', d: 'Hinter einer Wand wurde ein Fresko aus den Zwanzigern gefunden: ein Ball, viel Champagner, wenig Zurückhaltung.', o: [['Restaurieren (9.000 €)', { cash: -9000 }, 'Es wird Monate dauern.', ['denkmal2', 80, 140]], ['Zumauern', { rep: -.02 }, 'Niemand erfährt es. Fast niemand.', ['denkmal2z', 60, 120]]] },
  denkmal2: { t: 'Das Fresko ist fertig', d: 'Das Wandbild vom Ball aus den Zwanzigern leuchtet wieder. Fernsehteams stehen Schlange.', o: [['Führungen anbieten', { boost: 1.35, days: 40, rep: .12 }, 'Dein Hotel steht jetzt in jedem Reiseführer.']] },
  denkmal2z: { t: 'Das Fresko kommt ans Licht', d: 'Ein Handwerker von damals hat dem Denkmalamt erzählt, was du hast zumauern lassen.', o: [['Strafe zahlen und freilegen (15.000 €)', { cash: -15000, rep: .04 }, 'Spät, aber richtig.'], ['Leugnen', { rep: -.14 }, 'Das glaubt dir niemand.']] },
};
export const SEASON = d => ['Winter', 'Winter', 'Frühling', 'Frühling', 'Frühling', 'Sommer', 'Sommer', 'Sommer', 'Herbst', 'Herbst', 'Herbst', 'Winter'][Math.floor(((d - 1) % 360) / 30)];
export const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const dateOf = d => { const x = d - 1; return { y: 1 + Math.floor(x / 360), m: Math.floor((x % 360) / 30), d: x % 30 + 1 }; };
// Jahreskalender je Stadt: [Monat, Tag, Dauer, Faktor, Name]
export const FESTE = {
  hamburg: [[2, 22, 9, 1.4, 'Hamburger Frühlingsdom'], [4, 6, 4, 1.6, 'Hafengeburtstag'], [8, 18, 4, 1.45, 'Reeperbahn-Festival'], [11, 1, 23, 1.3, 'Weihnachtsmärkte']],
  berlin: [[1, 10, 11, 1.6, 'Filmfestspiele'], [6, 20, 3, 1.45, 'Christopher Street Day'], [8, 1, 6, 1.5, 'Funkausstellung'], [11, 1, 23, 1.3, 'Weihnachtsmärkte'], [11, 29, 3, 1.7, 'Silvester am Tor']],
  muenchen: [[8, 16, 17, 2.0, 'Oktoberfest'], [1, 5, 8, 1.3, 'Fasching'], [11, 1, 23, 1.35, 'Christkindlmarkt']],
  frankfurt: [[2, 12, 6, 1.35, 'Dippemess'], [7, 27, 4, 1.45, 'Museumsuferfest'], [9, 14, 5, 1.9, 'Buchmesse'], [11, 1, 22, 1.35, 'Weihnachtsmarkt am Römer']],
  duesseldorf: [[1, 8, 7, 1.7, 'Karneval'], [6, 14, 9, 1.5, 'Rheinkirmes'], [8, 6, 5, 1.55, 'Karawanenmesse'], [10, 17, 4, 1.6, 'Medizinmesse'], [11, 1, 23, 1.3, 'Weihnachtsmärkte']],
  stuttgart: [[3, 19, 20, 1.4, 'Frühlingsfest'], [8, 26, 17, 1.8, 'Cannstatter Volksfest'], [7, 26, 11, 1.4, 'Weindorf'], [11, 1, 23, 1.35, 'Weihnachtsmarkt']],
  wien: [[0, 20, 25, 1.4, 'Ballsaison'], [4, 10, 28, 1.35, 'Wiener Festwochen'], [8, 24, 14, 1.45, 'Wiener Wiesn'], [10, 14, 36, 1.45, 'Christkindlmarkt'], [11, 29, 3, 1.8, 'Silvesterpfad']],
  salzburg: [[0, 22, 9, 1.5, 'Mozartwoche'], [6, 19, 41, 1.95, 'Festspiele'], [8, 18, 7, 1.7, 'Rupertikirtag'], [10, 19, 40, 1.5, 'Christkindlmarkt']],
  koeln: [[1, 8, 7, 1.95, 'Karneval'], [7, 20, 5, 1.7, 'Gamescom'], [10, 11, 2, 1.6, 'Elfter im Elften'], [11, 1, 23, 1.35, 'Weihnachtsmärkte']],
};
export const NEWS = [['Die Wirtschaft brummt. Geschäftsreisen nehmen zu.', .12], ['Energiepreise steigen, Reisende sparen.', -.10], ['Ein Reisetrend: Städtetrips statt Strand.', .10], ['Konjunkturflaute. Firmen streichen Reisen.', -.13], ['Billigflüge fluten die Stadt mit Wochenendgästen.', .08], ['Bahnstreik. Viele bleiben zu Hause.', -.08], ['Alles wie immer, sagen die Fachleute.', 0]];
