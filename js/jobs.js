// Stellenanzeigen, Bewerbungen und Vorstellungsgespräche.
// Alle Bewerber sind mindestens 25. Eine Stelle hängt nie an einem Flirt: Er ändert nichts an Zusage, Lohn oder Können.
import { clamp, pick, rr, ri, rnd, pay, makePerson, hooks } from './sim.js';
import { ROLES, TRAITS } from './data.js';
import { g } from './flirt.js';
import { fresh } from './frisch.js';
import * as X2 from './mehr_haus.js';
const any = a => fresh(a, rnd), one = (a, b) => any([a, ...b]);

export const ADS = [
  { n: 'Aushang am Bahnhof', d: '2 bis 3 Bewerbungen noch heute, eher Anfänger', cost: 60, c: [2, 3], q: [18, 52], at: [40, 420] },
  { n: 'Online-Stellenbörse', d: '3 bis 5 Bewerbungen in zwei Tagen, bunt gemischt', cost: 240, c: [3, 5], q: [32, 76], at: [120, 2400] },
  { n: 'Fachvermittlung', d: '2 bis 3 Profis in ein bis drei Tagen', cost: 900, c: [2, 3], q: [64, 94], at: [900, 3900] },
];
export const TONES = {
  sachlich: { n: 'Sachlich', d: 'lockt Leute mit Erfahrung', t: o => `„${o} gesucht. Klare Zeiten, pünktlicher Lohn, keine Obstkorb-Versprechen.“` },
  herzlich: { n: 'Herzlich', d: 'lockt Leute, die bleiben wollen', t: o => `„${o} gesucht. Wir sind ein kleines Haus mit großem Herz und zu wenig Händen.“` },
  frech: { n: 'Mit Augenzwinkern', d: 'lockt Charme, die Bewerbungen werden anzüglicher', t: o => `„${o} gesucht. Unsere Betten sind weich, unsere Nächte lang, und der Chef ist auch nicht übel.“` },
};
const now = S => S.day * 1440 + S.min;
export const postings = (S, h) => (S.posts ??= []).filter(p => p.h === h.id);
export const apps = (S, h, role) => (S.apps ??= []).filter(p => p.h === h.id && (!role || p.role === role));
export function post(S, h, role, ad, tone) {
  const A = ADS[ad]; if (S.cash < A.cost) return false; pay(S, h, 'Stellenanzeigen', A.cost); const n = ri(...A.c), t = now(S);
  (S.posts ??= []).push({ id: S.nid++, h: h.id, role, ad, tone, day: S.day, at: Array.from({ length: n }, (_, i) => t + Math.round(i ? rr(...A.at) : A.at[0] * rr(1, 1.6))).sort((a, b) => a - b) }); return true;
}
export function applicant(S, x) {
  const A = ADS[x.ad], p = makePerson(S, x.role, rr(...A.q) + (x.tone === 'sachlich' ? 4 : x.tone === 'frech' ? -3 : 0));
  if (x.tone === 'frech') { p.charm = Math.round(clamp(p.charm + 18, 0, 99)); if (rnd() < .5) p.trait = pick(['flirt', 'charmant', 'plauder']); } if (x.tone === 'herzlich') { p.stamina = Math.round(clamp(p.stamina + 8, 0, 98)); p.mood = Math.round(clamp(p.mood + 8)); }
  const o = ri(-9, 9); return Object.assign(p, { h: x.h, tone: x.tone, got: now(S), est: [clamp(p.skill + o - 10, 1, 90), clamp(p.skill + o + 10, 12, 99)].map(Math.round), letter: letter(p, x.tone) });
}
export function jobTick(S) {
  if (!S.posts?.length && !S.apps?.length) return; const t = now(S);
  for (const x of S.posts) while (x.at.length && x.at[0] <= t) { x.at.shift(); const h = S.hotels.find(h => h.id === x.h); if (!h) continue; const p = applicant(S, x); S.apps.push(p); hooks.application?.(h, p); }
  S.posts = S.posts.filter(x => x.at.length); S.apps = S.apps.filter(p => t - p.got < 5 * 1440 && S.hotels.some(h => h.id === p.h));
}
export const drop = (S, p) => { S.apps = (S.apps || []).filter(x => x !== p); };

// ---------- Bewerbungsschreiben ----------
const OPEN = {
  sachlich: ['Sehr geehrte Damen und Herren, ich mache es kurz, Sie haben zu tun.', 'Guten Tag, Ihre Anzeige war die erste ohne das Wort „dynamisch“. Deshalb schreibe ich.', 'Anbei mein Lebenslauf. Die Lücke von 2019 erkläre ich gern persönlich, sie ist unterhaltsamer als der Rest.'],
  herzlich: ['Liebes Hotelteam, Ihre Anzeige klang, als würde bei Ihnen noch jemand „Guten Morgen“ sagen und es so meinen.', 'Hallo, meine Großmutter hatte eine Pension mit sechs Zimmern. Ich habe laufen gelernt, indem ich mich an Wäschewagen festhielt.', 'Guten Tag, ich suche kein Sprungbrett. Ich suche einen Ort, an dem meine Tasse im Schrank steht.'],
  frech: ['Weiche Betten, lange Nächte? Ich bringe Erfahrung in beidem mit und rede nur über eines davon im Lebenslauf.', 'Sie schreiben, der Chef sei nicht übel. Das würde ich gern überprüfen. Rein beruflich, versteht sich.', 'Ich habe Ihre Anzeige zweimal gelesen. Beim zweiten Mal mit einem Glas Wein. Jetzt schreibe ich Ihnen, und das Glas ist leer.', 'Man sagt mir nach, ich hätte flinke Hände und einen unschuldigen Blick. Eines davon stimmt.', 'Ein Foto lege ich bei. Es ist angezogen, ich wollte seriös wirken.'],
};
const BODY = {
  empfang: ['Ich lächle auch um vier Uhr morgens und merke mir jeden Namen, selbst die falschen.', 'Drei Jahre Nachtdienst. Ich weiß, wer mit wem eincheckt, und habe es sofort wieder vergessen.'],
  reinigung: ['Ich beziehe ein Doppelbett in unter drei Minuten, und danach will niemand mehr aufstehen.', 'Was ich nach Partynächten schon gefunden habe, passt in keinen Lebenslauf. Sauber wurde es trotzdem immer.'],
  kueche: ['Mein Rinderfilet hat schon zwei Heiratsanträge ausgelöst. Einer ging an mich.', 'Ich koche mit viel Butter und wenig Geduld. Andersherum wäre es gesünder, aber so schmeckt es.'],
  service: ['Ich trage vier Teller, zwei Geheimnisse und nie etwas nach.', 'Gäste bestellen bei mir gern noch ein Glas. Ich weiß nicht, woran es liegt. Doch, weiß ich.'],
  wellness: ['Verspannte Schultern erkenne ich durch die geschlossene Tür. Ihre vermutlich auch.', 'Ausgebildet in klassischer Massage und Hot Stone. Ich arbeite mit ruhigen Händen und klaren Grenzen.'],
  massage: ['Gelernt habe ich alles von Sportmassage bis Lomi Lomi. Nach mir stehen die Leute zwei Zentimeter höher.', 'Ich brauche warmes Öl, Ruhe und eine Liege, die nicht quietscht. Für das Letzte bringe ich Werkzeug mit.'],
  sauna: ['Zitrone, Fichte, Eis. Mein Aufguss hat drei Akte, und beim dritten klatschen sie.', 'Geprüft, schwindelfrei und bei neunzig Grad noch gut gelaunt. Das Handtuch wedle ich mit links.'],
  fahrer: ['Unfallfrei seit der Führerscheinprüfung. Auf dem Rücksitz habe ich alles gehört und nichts verstanden.', 'Ich fahre weich an, damit der Champagner im Glas bleibt.'],
  technik: ['Wenn etwas tropft, klemmt oder stöhnt, bin ich meistens schon unterwegs.', 'Heizung, Strom, quietschende Betten. Letzteres öfter, als man denkt.'],
  croupier: ['Der Kessel ist mein Zuhause. Ich rechne siebzehn mal fünfunddreißig schneller, als Sie „Rien ne va plus“ sagen.', 'Meine Hände zittern nie. Mein Gesicht verrät nichts, außer dass Sie jetzt bitte die Finger vom Filz nehmen.'],
  animation: ['Ich bringe einen Raum zum Leuchten und eine Bar zum Umsatz. In dieser Reihenfolge und im bodenlangen Kleid oder Smoking.', 'Ich mixe, plaudere, wünsche Glück und merke, wann jemand nach Hause gehört. Alles andere steht nicht im Vertrag, und das ist gut so.'],
  begleitung: ['Ich kann zuhören, so, dass ein ganzer Raum leiser wird. Den Rest erledigt das Kerzenlicht.', 'Ich verkaufe Gespräche, Blicke und die Ahnung von mehr. Was darüber hinausgeht, entscheide immer ich.'],
  manager: ['Ich habe zwei Häuser saniert und eines beerdigt. Aus dem dritten habe ich am meisten gelernt.'],
};
const CLOSE = {
  charmant: 'Rufen Sie an. Meine Stimme ist noch besser als meine Handschrift.', fleissig: 'Anfangen kann ich morgen. Heute ginge auch, wenn Sie mir eine Schürze leihen.', zaeh: 'Ich war seit vier Jahren nicht krank. Ich glaube, die Viren haben aufgegeben.', launisch: 'Rufen Sie bitte nicht vor zehn an.', perfekt: 'PS: In Ihrer Anzeige fehlt ein Komma. Ich sage nicht, wo.', plauder: 'Über Ihr Haus erzählt man sich ja so einiges! Mehr dazu im Gespräch, ich habe Zeit.', verschwiegen: 'Alles Weitere lieber persönlich.', flirt: 'Ich trage beim Gespräch mein bestes Oberteil. Nur damit Sie wissen, worauf Sie sich freuen dürfen.', ehrgeizig: 'In zwei Jahren will ich Ihren Stuhl. Bis dahin bin ich sehr nützlich.',
};
const letter = (p, tone) => [any([...OPEN[tone], ...X2.OPEN2[tone]]), any([...BODY[p.role], ...X2.BODY2[p.role]]), one(CLOSE[p.trait], X2.CLOSE2[p.trait])].join(' ');

// ---------- Vorstellungsgespräch ----------
const ARRIVE = [
  'Es klopft, zweimal kurz, einmal lang. {N} steht in der Tür, Regen auf den Schultern, eine Mappe unter dem Arm. „Bin ich zu früh?“ Fünf Minuten. Du notierst es im Kopf.',
  '{N} ist schon in der Lobby, als du herunterkommst, und hat das schiefe Bild über dem Sofa geradegerückt. „Entschuldigung. Ich konnte nicht anders.“',
  'Der Stuhl vor deinem Schreibtisch wackelt. {N} setzt sich, merkt es, faltet wortlos ein Stück Papier und schiebt es unter das kurze Bein. Dann ein Lächeln. „So. Jetzt können wir.“',
  'Du suchst noch einen Stift, da liegt schon einer vor dir. {N} hat ihn aus der Jackentasche gezogen, bevor du gefragt hast. „Behalten Sie ihn. Falls es etwas zu unterschreiben gibt.“',
  'Im Flur streitet der Staubsauger mit einer Steckdose. {N} wartet, bis Ruhe ist, setzt sich dir gegenüber und sieht dich an, ohne wegzusehen. Die meisten schauen zuerst auf den Boden.',
];
const HELLO = {
  charmant: '„Man hat mir gesagt, das Gespräch dauert zehn Minuten. Ich hatte gehofft, Sie überziehen.“', fleissig: '„Ich habe schon mal die Kaffeetassen draußen abgeräumt. Die standen da so.“', zaeh: '„Ich bin zu Fuß gekommen, die Bahn streikt. Sieben Kilometer. Ging gut.“', launisch: '„Ich sage es gleich: Morgens bin ich schwierig. Aber heute ist ein guter Tag.“', perfekt: '„Mein Lebenslauf. Chronologisch, alphabetisch und nach Farben. Suchen Sie sich eine Version aus.“', plauder: '„Ist es wahr, dass hier mal ein Schlagersänger durchs Fenster geflohen ist? Der Taxifahrer sagt ja.“', verschwiegen: '„Guten Tag.“ Mehr kommt nicht. Es ist erstaunlich angenehm.', flirt: '„Oh.“ Ein Blick, einmal hin und zurück. „Ihre Anzeige hat untertrieben.“', ehrgeizig: '„Ich habe drei Ideen, wie Sie mehr verdienen. Die erste ist gratis: Stellen Sie mich ein.“',
};
const EXP = [
  ['„Viel Erfahrung habe ich ehrlich gesagt nicht.“ {N} hebt die Hände. „Aber ich lerne schnell, und ich mache denselben Fehler nur einmal, höchstens zweimal.“', 'traurig'],
  ['„Solide. Kein Stern, kein Skandal.“ {N} erzählt von zwei Häusern, einem Rohrbruch und einem Chef, der nie grüßte. „Ich weiß, wie es geht, und ich weiß, was ich noch nicht kann.“', 'ruhig'],
  ['{N} lehnt sich zurück und erzählt so genau von der letzten Stelle, dass du mitschreibst. „Fragen Sie dort nach mir. Sie werden weinen. Weil ich weg bin.“', 'froh'],
];
const PRESS = { empfang: 'Drei Gäste, ein Zimmer, alle haben eine Bestätigung. Und jetzt?', reinigung: 'Zwölf Zimmer, zwei Stunden, der Aufzug ist kaputt. Was tun Sie?', kueche: 'Samstagabend, vierzig Bestellungen, der Ofen fällt aus. Und Sie?', service: 'Tisch vier ist betrunken, Tisch fünf ist der Restaurantkritiker. Was machen Sie?', wellness: 'Ein Gast hält Ihre Massage für etwas anderes. Wie reagieren Sie?', massage: 'Drei Termine, zwei Hände, und der Gast auf der Liege schläft. Was tun Sie?', sauna: 'Mitten im Aufguss wird einem Gast schwindelig, zwanzig Leute schauen zu. Und Sie?', fahrer: 'Stau, Flug in vierzig Minuten, der Gast schreit. Und Sie?', technik: 'Wasser im dritten Stock, Strom weg im zweiten, und die Bar will Eis. Reihenfolge?', croupier: 'Ein Gast schiebt seinen Einsatz nach dem „Nichts geht mehr“ auf die Gewinnzahl. Und Sie?', animation: 'Jemand hat verloren, trinkt zu viel und legt Ihnen die Hand auf den Arm. Was tun Sie?', begleitung: 'Ein Gast bestellt die dritte Flasche und vergisst seine Manieren. Was tun Sie?', manager: 'Die Hälfte des Teams ist krank, das Haus ist voll. Und Sie?' };
const STAM = [['Eine lange Pause. „Ich würde … kurz hinausgehen. Atmen. Dann jemanden suchen, der das schon einmal hatte.“ Wenigstens ehrlich.', 'staunen'], ['„Erst ruhig bleiben, dann freundlich werden, dann das Dringendste zuerst.“ {N} zählt es an den Fingern ab. Es klingt machbar.', 'ernst'], ['„Das hatte ich erst letzten Monat.“ {N} löst das Problem in vier Sätzen, ohne einmal schneller zu sprechen. „Und danach gab es Kuchen für das Team.“', 'froh']];
const WELL = ['„Die Behandlung ist zu Ende, sobald jemand das missversteht“, sagt {N}, ohne zu zögern. „Freundlich, bestimmt, Tür auf. Und Sie stehen dann hinter mir, hoffe ich.“', 'ernst'];
const WHY = {
  charmant: ['„Weil ich Menschen mag, und weil sie mich meistens zurückmögen. Das lässt sich in Trinkgeld umrechnen.“', 'laecheln'], fleissig: ['„Weil hier Arbeit herumliegt. Ich habe es auf dem Weg vom Eingang gezählt: neun Dinge.“', 'ruhig'], zaeh: ['„Weil ich einen ganzen Winter lang nachts Regale eingeräumt und tagsüber gekellnert habe. Ein Hotel wie Ihres ist dagegen Urlaub.“', 'warm'], launisch: ['„Weil mein alter Chef und ich uns sehr laut getrennt haben“, sagt {N}. „Er hatte unrecht. Jedenfalls meistens.“', 'skeptisch'], perfekt: ['„Weil Ihre Handtücher unterschiedlich gefaltet sind. Drei Arten. Ich habe schlecht geschlafen, seit ich das Foto gesehen habe.“', 'ernst'], plauder: ['„Weil man in Hotels die besten Geschichten hört! Also, die ich natürlich niemals weitererzähle. Kennen Sie die mit dem Zahnarzt?“', 'froh'], verschwiegen: ['„Weil ich gut darin bin, nicht aufzufallen. In einem Haus wie diesem ist das etwas wert.“', 'ruhig'], flirt: ['„Wegen der Atmosphäre.“ {N} sieht sich um und landet wieder bei dir. „Sie wird gerade besser.“', 'flirt'], ehrgeizig: ['„Weil Sie wachsen wollen. Ich auch. Wir können uns gegenseitig als Leiter benutzen.“', 'laecheln'],
};
const DISC = [['„Geheimnisse sind bei mir sicher!“, beteuert {N}. Danach erfährst du, wer im letzten Hotel mit wem im Wäscheraum war, und zwar mit Uhrzeit.', 'froh'], ['„Ich erzähle zu Hause manchmal etwas, aber immer ohne Namen“, sagt {N} und denkt nach. „Fast immer ohne Namen.“', 'skeptisch'], ['„Was in Zimmer sieben passiert, bleibt in Zimmer sieben“, sagt {N}. „Und ich weiß nicht einmal, dass es ein Zimmer sieben gibt.“', 'ernst']];
const TRY = [['Du spielst den wütenden Gast. {N} wird rot, sagt „Oh Gott, Entschuldigung“ und fängt an zu lachen. Du auch. Als Lösung taugt es nicht, als Stimmung schon.', 'staunen'], ['Du spielst den wütenden Gast. {N} hört zu, nickt und bietet dir ein anderes Zimmer an. Ordentlich. Nicht unvergesslich, aber ordentlich.', 'ruhig'], ['Du spielst den wütenden Gast. Nach einer Minute hast du dich bei {N} entschuldigt, einen Tee in der Hand und weißt nicht mehr genau, worüber du dich beschwert hast.', 'laecheln']];
const AFTERWORK = [['„Schlafen“, sagt {N} sofort. „Und dann noch einmal schlafen.“', 'muede'], ['„Ich tanze. Schlecht, aber mit Überzeugung.“ {N} schiebt den Stuhl ein Stück näher. „Mein letzter Tanzpartner hat noch eine Narbe.“', 'froh'], ['„Kommt darauf an, wer fragt.“ {N} stützt das Kinn in die Hand und hält deinen Blick eine Sekunde länger, als es für ein Bewerbungsgespräch üblich ist. „Fragt der Chef? Oder fragen Sie?“', 'flirt']];
const FLIRT = [
  ['klar', '„Hier sitzt nur der Chef. Und die Stelle hängt nur an Ihrer Arbeit, an sonst nichts.“', '{N} setzt sich auf, das Lächeln bleibt, wird aber ein anderes. „Gut. Das hat mir noch keiner so direkt gesagt.“ Du hast gerade etwas gewonnen, das nicht im Arbeitsvertrag steht.', 12, 'warm'],
  ['spiel', '„Ich notiere nur, dass Sie gefährlich sind.“', '„Schreiben Sie es mit Ausrufezeichen“, sagt {N}. Ihr grinst beide, dann schaut ihr gleichzeitig auf den Lebenslauf, als stünde dort plötzlich etwas Wichtiges.', 6, 'flirt'],
  ['ueber', 'Kurz hüsteln und nach dem Führungszeugnis fragen.', '„Natürlich“, sagt {N}, reicht es dir und beißt sich auf die Lippe, um nicht zu lachen. „Es ist leider einwandfrei.“', 3, 'froh'],
];
const BREAKS = [
  ['Das Telefon klingelt und hört nicht mehr auf. {N} schaut erst das Telefon an und dann dich. „Soll ich rangehen?“', [['„Bitte.“', '„Guten Tag, hier ist das schönste Hotel der Straße, was kann ich für Sie tun?“ Als {N} auflegt, hast du zwei Zimmer vermietet.', 9, 'froh'], ['Den Stecker ziehen. „Jetzt sind Sie dran.“', 'Stille. {N} atmet aus. „Das hat noch nie jemand für mich gemacht.“', 7, 'warm'], ['Selbst rangehen, vier Minuten lang.', '{N} zählt in der Zeit die Risse in der Decke. „Elf“, heißt es, als du auflegst.', -5, 'skeptisch']]],
  ['Dein Ellbogen trifft die Kaffeetasse. Es passiert sehr langsam und in Richtung {N}.', [['Aufspringen und mit deinem eigenen Hemdsärmel wischen.', '„Sie ruinieren Ihr Hemd wegen einer Tischplatte.“ {N} hält dein Handgelenk fest und lacht. „Lassen Sie. Ich weiß, wie man so etwas macht.“', 8, 'froh'], ['„Das war ein Test. Reaktionszeit.“', '„Und, habe ich bestanden?“, fragt {N} und hält die halb volle Tasse schon in der Hand.', 6, 'flirt'], ['Weiterreden, als wäre nichts.', 'Der Kaffee tropft, und ihr seht ihm beide dabei zu. Niemand sagt etwas.', -4, 'skeptisch']]],
  ['Die Tür geht auf. Ein Gast im Bademantel, barfuß, tropfend. „Wo ist hier der Pool?“, fragt der Gast. Es gibt in dieser Richtung nur dein Büro.', [['Ihn freundlich hinausbegleiten.', 'Als du zurückkommst, hat {N} die Pfütze aufgewischt und nichts angefasst außer dem Lappen.', 7, 'laecheln'], ['„{N}, was würden Sie jetzt tun?“', '{N} steht auf, bietet dem Mann den Arm an wie zum Ball und führt ihn hinaus. Du hörst beide im Flur lachen.', 10, 'froh'], ['„Raus!“', 'Der Gast geht. {N} notiert sich etwas. Du würdest gern wissen, was.', -8, 'ernst']]],
  ['Das Licht flackert und geht aus. Im Dunkeln hörst du nur {N} atmen, dann ein leises Lachen. „Machen Sie das bei allen Gesprächen?“', [['„Nur bei den guten.“', '„Dann bleibe ich sitzen.“ Als das Licht wiederkommt, seht ihr beide gleichzeitig weg.', 7, 'flirt'], ['Nach der Taschenlampe tasten und den Sicherungskasten erklären.', '„Sie wissen, wo er ist. Das ist mehr, als mein letzter Chef wusste.“', 6, 'laecheln'], ['„Bleiben Sie ruhig!“, rufen, viel zu laut.', '„Ich bin ruhig“, sagt {N}. „Sind Sie es?“', -3, 'skeptisch']]],
];
const MACKE = [['„Ich rede mit Pflanzen. Sie antworten nicht, aber sie wachsen in meine Richtung.“', 'laecheln'], ['„Ich kann nicht lügen. Außer jetzt gerade.“', 'froh'], ['„Pünktlichkeit. Ich bin immer zu früh, und dann stehe ich herum und räume fremde Sachen auf.“', 'ruhig'], ['{N} denkt nach, sehr lange. „Entscheidungen“, heißt es schließlich. „Oder Ungeduld. Eins von beiden.“', 'skeptisch'], ['„Schokolade. Ich möchte nicht darüber sprechen, was in der Adventszeit passiert ist.“', 'traurig'], ['„Ich lache auf Beerdigungen. Aus Nervosität. Meine Familie setzt mich inzwischen nach hinten.“', 'froh'], ['„Ich verliebe mich schnell. In Städte, meistens.“ Ein Blick zum Fenster. „Meistens.“', 'warm'], ['„Ich summe bei der Arbeit. Immer dasselbe Lied. Meine letzten Kollegen kennen jetzt alle vier Strophen und hassen jede davon.“', 'laecheln']];
const EXTRA = [['„Ich habe einmal einen Schwan aus einem Whirlpool gerettet. Er hat es mir nie verziehen.“ {N} krempelt den Ärmel hoch und zeigt die Narbe.', 'froh'], ['„Ich war zwei Tage lang verheiratet. Der Mensch war falsch, der Ort war richtig. Das Hotel war übrigens fantastisch.“', 'laecheln'], ['„Ich kann rückwärts sprechen.“ {N} beweist es. Es klingt wie eine Beschwerde auf Finnisch.', 'froh'], ['„Ich habe Höhenangst, und ich habe trotzdem im neunzehnten Stock gearbeitet. Jeden Tag. Weil die Aussicht es wert war.“', 'warm'], ['„Ich habe einmal für einen Kollegen einen Heiratsantrag geschrieben. Sie hat Ja gesagt. Zu dem, der den Brief geschrieben hat. Das war eine schwierige Woche.“', 'warm'], ['„Mein Vorstrafenregister“, sagt {N}. Stille. „Leer. Ich wollte nur Ihr Gesicht sehen.“', 'laecheln'], ['„Ich habe geübt, was ich auf diese Frage antworte. Es war sehr witzig.“ {N} sieht dich hilflos an. „Es ist weg.“', 'staunen'], ['„Ich träume in Hotelzimmern anders. Mutiger.“ {N} sieht kurz auf den Schlüsselkasten. „Vielleicht will ich deshalb in einem arbeiten.“', 'warm']];
const questions = p => [['erf', ['Erzählen Sie von Ihrer letzten Stelle.', 'Welche Erfahrung bringen Sie mit?', 'Was haben Sie bisher gemacht?']], ['druck', [PRESS[p.role], ...X2.PRESS2[p.role]]], ['warum', ['Warum gerade wir?', 'Warum wollen Sie ausgerechnet hier arbeiten?', 'Warum haben Sie sich bei uns beworben?']], ['disk', ['Wie halten Sie es mit Geheimnissen?', 'Und wenn Ihnen ein Gast etwas anvertraut?', 'Können Sie schweigen?']], ['probe', ['Ich bin ein wütender Gast. Überzeugen Sie mich.', 'Kleines Rollenspiel: Mir gefällt hier gar nichts.']], ['feier', ['Und was machen Sie nach Feierabend?', 'Was macht Sie außerhalb der Arbeit glücklich?', 'Wie sieht bei Ihnen ein guter Samstagabend aus?']], ['macke', ['Und Ihre größte Schwäche?', 'Welche Macke werde ich als Erstes bemerken?']], ['extra', ['Was steht nicht in Ihren Unterlagen?', 'Erzählen Sie mir etwas, das ich nie vergesse.']]].map(([k, L]) => [k, `„${any(L)}“`]).sort(() => rnd() - .5);
const band = (v, a, b) => v < a ? 0 : v < b ? 1 : 2;
export class Interview {
  constructor(S, h, p) { this.S = S; this.h = h; this.p = p; this.t = 50; this.round = 0; this.done = {}; this.know = {}; this.brk = ri(1, 2); this.wage = p.wage; this.q = questions(p); }
  x(t) { return g(t, this.p); }
  start() { return { text: [this.x(any([...ARRIVE, ...X2.ARRIVE2])), this.x(one(HELLO[this.p.trait], X2.HELLO2[this.p.trait]))], mood: this.p.trait === 'flirt' || this.p.trait === 'charmant' ? 'flirt' : 'ruhig', acts: this.acts() }; }
  acts() {
    if (this.round >= 5) return this.offer(); const d = this.done, A = this.q.filter(a => !d[a[0]]).slice(0, 4);
    if (this.round >= 2) A.push(['fertig', '„Ich habe genug gehört.“']); return A;
  }
  offer() { const w = this.p.wage; return [['ja', `Einstellen für ${w} € am Tag`], ['mehr', `Mehr bieten: ${Math.round(w * 1.08)} €`], ['wenig', `Handeln: ${Math.round(w * .9)} €`], ['spaeter', '„Ich denke darüber nach.“'], ['nein', 'Absagen']]; }
  sum() { const p = this.p, T = []; if (this.know.skill) T.push(p.skill > 64 ? 'Fachlich stark.' : p.skill > 39 ? 'Fachlich solide.' : 'Fachlich noch am Anfang.'); if (this.know.charm) T.push(p.charm >= 70 ? 'Wickelt Gäste um den Finger.' : p.charm >= 42 ? 'Ordentlich im Umgang mit Gästen.' : 'Im Umgang mit Gästen noch unsicher.'); if (this.know.stamina) T.push(p.stamina > 69 ? 'Behält die Nerven.' : p.stamina > 45 ? 'Einigermaßen belastbar.' : 'Wird schnell müde.'); if (this.know.disc) T.push(p.disc > 69 ? 'Hält dicht.' : p.disc > 45 ? 'Redet gelegentlich.' : 'Redet zu viel.'); if (this.know.trait) T.push(TRAITS[p.trait][0] + ': ' + TRAITS[p.trait][1] + '.'); return T.length ? 'Deine Notizen: ' + T.join(' ') : 'Dein Notizblock ist leer. Bauchgefühl, also.'; }
  end(kind, text, mood) { return { mode: 'ende', kind, text: text.map(t => this.x(t)), mood }; }
  close(T, mood) { return { text: [...T.map(t => this.x(t)), this.sum(), this.x('{N} legt die Hände auf die Knie. „Und? Wie sieht es aus?“')], mood, acts: this.offer() }; }
  hired(first) {
    const p = this.p; p.wage = this.wage; p.mood = Math.round(clamp(p.mood + (this.t - 50) * .35)); drop(this.S, p); for (const k of ['h', 'letter', 'got', 'est', 'tone']) delete p[k];
    return this.end('ja', [first, any([...X2.HIRED2, 'Zehn Minuten später hängt ein neuer Name am Dienstplan. {N} fotografiert ihn heimlich.', 'An der Tür dreht {N} sich um. „Wo ist die Umkleide?“ Du zeigst nach links. {Er} geht nach rechts und kommt lachend zurück.', 'Das Team steht zufällig vollzählig im Flur. „Und?“ {N} hebt den Schlüsselbund. Jemand pfeift.'])], 'froh');
  }
  choose(a) {
    const p = this.p, k = a[0], T = [];
    if (k === 'stop' || k === 'spaeter') return this.end('spaeter', ['„Denken Sie nicht zu lange“, sagt {N} und gibt dir die Hand. „Ich bin schnell weg.“ Die Bewerbung bleibt noch ein paar Tage auf deinem Tisch.'], 'ruhig');
    if (k === 'nein') { drop(this.S, p); return this.end('nein', [this.t > 60 ? '{N} nickt langsam. „Schade. Ich hatte mir schon den kürzesten Weg zur Arbeit ausgesucht.“ Die Tür schließt sich leise.' : '„Verstehe.“ {N} steht auf und schiebt den Stuhl ordentlich an den Tisch. Die Tür geht sehr leise zu. Laut wäre leichter gewesen.'], 'traurig'); }
    if (k === 'fertig') return this.close([], 'ruhig');
    if (k === 'ja') return this.hired('{N} steht auf, fast zu schnell. „Wirklich? Ich meine: selbstverständlich.“ Ein Händedruck, fest und warm.');
    if (k === 'mehr') { this.wage = Math.round(p.wage * 1.08); this.t += 24; return this.hired('Für einen Moment sagt {N} gar nichts. „Das ist mehr, als ich verlangt habe.“ „Ja“, sagst du. Das merkt man sich, auf beiden Seiten.'); }
    if (k === 'wenig') { if (this.t > 52 + (p.trait === 'ehrgeizig' ? 12 : 0) || this.t > 42 && rnd() < .4) { this.wage = Math.round(p.wage * .9); this.t -= 14; return this.hired('{N} rechnet, man sieht es an den Augen. „Gut. Aber in drei Monaten reden wir noch einmal.“'); } this.t -= 10; if (this.low) { drop(this.S, p); return this.end('nein', ['„Zweimal dieselbe Zahl?“ {N} steht auf. „Dann suchen Sie jemanden, der zweimal so verzweifelt ist.“'], 'sauer'); } this.low = 1; return { text: [this.x('„Für das Geld bekommen Sie die Hälfte von mir“, sagt {N}. „Und zwar die Hälfte, die noch schläft.“')], mood: 'skeptisch', acts: this.offer() }; }
    if (this.mode === 'pause' || this.mode === 'flirt') { this.mode = 0; this.t = clamp(this.t + a[3]); T.push(a[2]); return this.round >= 5 ? this.close(T, a[4]) : { text: T.map(t => this.x(t)), mood: a[4], acts: this.acts() }; }
    this.done[k] = 1; this.round++; let r;
    if (k === 'erf') { this.know.skill = 1; const i = band(p.skill, 40, 65); r = one(EXP[i], X2.EXP2[i]); this.t += 5; }
    if (k === 'druck') { this.know.stamina = 1; const i = band(p.stamina, 46, 70); r = this.q.find(q => q[0] === 'druck')[1].includes(PRESS.wellness) ? WELL : one(STAM[i], X2.STAM2[i]); this.t += p.stamina > 45 ? 4 : -3; }
    if (k === 'warum') { this.know.trait = 1; r = one(WHY[p.trait], [X2.WHY2[p.trait]]); this.t += 6; }
    if (k === 'disk') { this.know.disc = 1; const i = band(p.disc, 46, 70); r = one(DISC[i], X2.DISC2[i]); this.t += 2; }
    if (k === 'probe') { this.know.skill = this.know.charm = 1; const i = band(p.charm, 42, 70); r = one(TRY[i], X2.TRY2[i]); this.t += 7; }
    if (k === 'feier') { const i = p.trait === 'flirt' || p.tone === 'frech' && p.charm > 45 ? 2 : band(p.charm, 40, 72) ? 1 : 0; r = one(AFTERWORK[i], X2.AFTERWORK2[i]); this.t += 3; if (i === 2) { this.mode = 'flirt'; return { text: [this.x(r[0])], mood: 'flirt', acts: ['klar', 'spiel', 'ueber'].map(k => any([...FLIRT, ...X2.FLIRT2].filter(f => f[0] === k))).map(f => [f[0], this.x(f[1]), f[2], f[3], f[4]]) }; } }
    if (k === 'macke') { r = any(MACKE); this.t += 6; } if (k === 'extra') { r = any(EXTRA); this.t += 6; }
    T.push(r[0]); if (this.round === this.brk + 1 && !this.had) { this.had = 1; this.mode = 'pause'; const b = any([...BREAKS, ...X2.BREAKS2]); T.push(b[0]); return { text: T.map(t => this.x(t)), mood: r[1], acts: b[1].map(o => ['p', this.x(o[0]), o[1], o[2], o[3]]) }; }
    return this.round >= 5 ? this.close(T, r[1]) : { text: T.map(t => this.x(t)), mood: r[1], acts: this.acts() };
  }
}
