import { stoerung, FADEP, NACHP } from './liebe.js';
import { THEMEN } from './szenen.js';
import { fresh, heard } from './frisch.js';
import * as X2 from './mehr_flirt.js';
import { NAECHTE, DANN } from './naechte.js';
import { stand, erinnert, waehle, merke, szene, klaer, klaere } from './nachhall.js';
import { zieh } from './verlauf.js';
import { wesen, ruf } from './wesen.js';
import { HIN, KLEID, HAUT, TUER, GLUT, KOPF, WEILE } from './nah.js';
import { ABENDE } from './verlauf_flirt.js';
import { REIF, NAECHTE_R, GLUT_R, HAUT_R } from './reif.js';
import { ANSCHLUSS, anrede } from './motive.js';
import { neu as zustand, geht, schritt, traegt, motivPasst, kleidOk, HINLEGEN } from './folge.js';
// Begegnungen: Schritt für Schritt gesteuerte Dialoge zwischen Erwachsenen.
// Regeln: alle Figuren sind mindestens 25, alles ist freiwillig, ein Nein gilt ohne Nachteil, vor dem Sex blendet die Szene ab.
const F = { seins: 'ihres', er: 'sie', Er: 'Sie', ihn: 'sie', Ihn: 'Sie', ihm: 'ihr', Ihm: 'Ihr', sein: 'ihr', Sein: 'Ihr', seine: 'ihre', Seine: 'Ihre', seinen: 'ihren', Seinen: 'Ihren', Seinem: 'Ihrem', Seiner: 'Ihrer', Seines: 'Ihres', seiner: 'ihrer', seinem: 'ihrem', seines: 'ihres' };
export const g = (t, p) => t.replace(/\{N\}s(?![a-zäöüß])/g, /[sxzß]$/.test(p.name.split(' ')[0]) ? '{N}’' : '{N}s').replace(/\{(\w+)\}/g, (_, k) => k === 'N' ? p.name.split(' ')[0] : p.sex === 'f' ? (F[k] ?? k) : k);

export const TEMPER = {
  verspielt: { name: 'Verspielt', hint: 'mag Necken und Tempo­wechsel', like: { necken: 3, frech: 3, warten: 1, direkt: 1, zart: 0, fuehren: 0, folgen: 1, fragen: 1 } },
  souveraen: { name: 'Souverän', hint: 'führt gern, schätzt klare Worte', like: { direkt: 3, folgen: 3, fragen: 2, warten: 1, necken: 1, zart: 0, frech: 0, fuehren: -1 } },
  romantisch: { name: 'Romantisch', hint: 'braucht Zeit, Blicke und Worte', like: { zart: 3, fragen: 3, warten: 2, folgen: 1, necken: 0, direkt: -1, frech: -1, fuehren: 1 } },
  geheimnisvoll: { name: 'Geheimnisvoll', hint: 'liebt Spannung, die sich nicht sofort löst', like: { warten: 3, necken: 2, fragen: 1, zart: 2, fuehren: 2, direkt: 0, frech: 0, folgen: 0 } },
  hingebungsvoll: { name: 'Hingebungsvoll', hint: 'lässt sich gern führen, wenn das Vertrauen stimmt', like: { fuehren: 3, direkt: 2, zart: 2, fragen: 2, warten: 1, necken: 1, frech: 0, folgen: -1 } },
};
export const TAGNAME = { necken: 'Necken', frech: 'Frech', zart: 'Zart', direkt: 'Direkt', fuehren: 'Führen', folgen: 'Hingeben', warten: 'Zügeln', fragen: 'Fragen' };

export const PLACES = {
  salon: ['Kerzen auf Marmor, schwerer Samt, eine Flasche im Eis. {N} sitzt schon auf dem roten Sofa und hat genau so viel Platz gelassen, dass man sich berühren muss.', 'Der Vorhang fällt hinter dir zu, und die Bar ist nur noch ein Murmeln. {N} steht am Spiegel und beobachtet darin nicht sich, sondern dich.'],
  zimmer: ['Eigentlich bringst du nur den Zimmerservice. Aber {N} nimmt dir das Tablett ab und stellt es weg, ohne hinzusehen, und hinter dir fällt die Tür leise ins Schloss. „Bleib doch, wenn du magst.“', 'Der Bademantel ist weiß, der Blick ist es nicht. {N} lehnt im Türrahmen und sagt: „Ich hatte gehofft, dass du selbst kommst.“'],
  bar: ['Die letzten Gäste sind gegangen. {N} dreht das Glas auf dem Tresen, immer im Kreis, und schaut dich dabei an, als wärst du das Nächste auf der Karte.', 'Zwei Hocker, ein Rest Musik. {Sein} Knie berührt deines und bleibt. „Machst du mir noch einen? Oder machst du mir etwas anderes vor?“'],
  team: ['Feierabend, Dienstkleidung am Haken, der Rang gleich mit. {N} hat gefragt, ob du noch bleibst, nicht umgekehrt. „Hier bin ich nicht dein Team. Hier bin ich nur ich. Und ich will das.“', 'Der Wäscheraum ist warm und riecht nach frischen Laken. „Ich weiß, was ich tue“, sagt {N}. „Und morgen bin ich trotzdem pünktlich. Komm her.“'],
};

// Phase 0 Blicke · 1 Worte · 2 Wünsche · 3 Nähe · 4 Verführung
export const LINES = {
  verspielt: [
    ['„Du schaust, als hättest du etwas ausgefressen.“ {Er} legt den Kopf schief. „Oder als hättest du es noch vor.“', '„Ich gebe dir drei Versuche, mich zum Lachen zu bringen. Danach will ich etwas anderes von deinem Mund.“'],
    ['{N} klaut dir das Glas aus der Hand, trinkt genau dort, wo deine Lippen waren, und gibt es zurück. „Jetzt sind wir quitt. Fast.“', '„Spielen wir ein Spiel“, sagt {er}. „Wer zuerst wegschaut, muss einen Wunsch erfüllen.“ {Er} schaut nicht weg. {Er} rückt näher.'],
    ['„Soll ich dir verraten, woran ich seit einer Stunde denke?“ {Er} beugt sich an dein Ohr, atmet ein, und flüstert dann nur: „Rate.“', '„Ich mag es, wenn jemand sich Zeit lässt und ich es kaum aushalte. Und dann den Spieß umdrehen.“ {Sein} Finger zeichnet einen Kreis auf deinen Handrücken. „Hältst du viel aus?“'],
    ['Der Kuss kommt mitten in deinem Satz. Kurz, lachend, dann noch einer, der nicht mehr lacht. „Den Rest vom Satz darfst du später sagen.“', '{N} hält deine Handgelenke fest, nur zwei Finger breit, eher eine Frage als ein Griff. „Und jetzt? Kommst du frei, oder willst du gar nicht?“'],
    ['„Ein Knopf für jede richtige Antwort“, sagt {er} und zieht dich am Kragen zum Bett. „Erste Frage: Willst du, dass ich langsam mache?“ {Seine} Stimme ist rau geworden. „Ein Nein zählt übrigens auch als richtige Antwort.“', '{Er} hat dir den Gürtel abgenommen und trägt ihn wie eine Trophäe um den Hals. „Heute will ich dich zappeln sehen. Dich anschauen, bis du mich bittest. Und dann so tun, als hätte ich es nicht gehört.“'],
  ],
  souveraen: [
    ['„Setz dich.“ Es klingt nicht wie ein Befehl, eher wie eine Einladung, die kein Nein erwartet und trotzdem eins respektieren würde. „Erzähl mir, warum du hier bist. Die ehrliche Fassung.“', '{N} mustert dich in Ruhe, von den Schuhen aufwärts, und lächelt erst ganz am Ende. „Gut. Du hältst Blicken stand.“'],
    ['„Ich mag keine Umwege“, sagt {er} und streicht dir eine Falte aus dem Ärmel. „Du gefällst mir. Jetzt bist du dran.“', '„Die meisten reden zu viel, wenn sie nervös sind. Du wirst still.“ {Sein} Daumen liegt an deinem Puls. „Und schnell.“'],
    ['„Ich will heute entscheiden, wann es weitergeht“, sagt {er} ruhig. „Und du sagst mir, wenn etwas nicht deins ist. Ein Wort genügt. Einverstanden?“', '„Sag mir, was du brauchst. Ganze Sätze. Ich höre gern zu, während ich dir das Hemd aufmache.“'],
    ['{Er} zieht dich an der Hüfte heran, ohne Eile, bis kein Blatt mehr zwischen euch passt. „So. Und jetzt bleib genau da.“ Der Kuss ist fest und dauert länger als dein Atem.', '„Hände nach hinten“, murmelt {er} an deinem Hals. „Nur einen Moment. Ich will herausfinden, wo du empfindlich bist, und du bist mir sonst zu hilfsbereit.“'],
    ['„Leg dich hin.“ {N} bleibt stehen, öffnet die Manschetten, eine, dann die andere, und lässt dich zusehen. „Ich nehme mir heute alles in meiner Reihenfolge. Du darfst sagen, dass es dir gefällt. Laut.“', '{Er} beugt sich über dich, ein Knie zwischen deinen. „Ich weiß genau, was ich mit dir vorhabe. Willst du es hören, oder willst du es merken?“'],
  ],
  romantisch: [
    ['„Ich hatte mir etwas Kluges überlegt“, sagt {N}, „und jetzt stehst du da, und es ist weg.“ {Er} lacht leise über sich selbst.', '{Sein} Blick wandert zu deinem Mund, erschrickt und kehrt zu deinen Augen zurück. „Entschuldige“, sagt {er} und überlegt es sich anders. „Nein, eigentlich tut es mir überhaupt nicht leid.“'],
    ['„Erzähl mir etwas, das sonst niemand weiß.“ {Er} hört wirklich zu, die Hand offen auf dem Polster, einen Zentimeter neben deiner.', '„Wenn du lächelst, wirst du zehn Jahre jünger und doppelt so gefährlich“, sagt {er} und wird rot dabei.'],
    ['„Ich will nichts überspringen“, flüstert {er}. „Ich will wissen, wie du klingst, wenn dich jemand am Nacken küsst. Und ob du dabei die Augen schließt.“', '„Ich habe mir vorgestellt, dass du mich ganz langsam ausziehst“, sagt {N}, so leise, dass du dich vorbeugen musst. „Und dass du mich dabei ansiehst. Die ganze Zeit.“'],
    ['Der erste Kuss ist kaum einer, ein Hauch, ein Fragezeichen. Beim zweiten seufzt {er} in deinen Mund, und die Hände wissen plötzlich, wohin.', '{N} legt deine Hand auf {seine} Brust. Darunter hämmert es. „Das machst du“, sagt {er}. „Schon den ganzen Abend.“'],
    ['Stoff gleitet von {seinen} Schultern. {Er} friert nicht, {er} zittert trotzdem. „Komm zu mir. Ich will deine Haut spüren, überall, und dann will ich eine Weile gar nichts denken.“', '„Sag meinen Namen noch einmal so“, bittet {er}, die Stirn an deiner, der Atem warm und unruhig. „Und dann hör nicht mehr auf, mich zu küssen. Nicht nur auf den Mund.“'],
  ],
  geheimnisvoll: [
    ['{N} sagt nichts. {Er} schiebt dir nur ein Glas hin, und {sein} kleiner Finger streift dabei deinen. Zufall sieht anders aus.', '„Du willst wissen, wer ich bin.“ Ein Schulterzucken, bei dem der Stoff ein wenig verrutscht. „Heute Nacht bin ich, was du dich traust.“'],
    ['„Man sagt, du hättest Geheimnisse im Haus.“ {Er} löscht eine Kerze zwischen zwei Fingern. „Ich wäre gern eins davon.“', '{Er} geht um dich herum, ganz nah, ohne dich zu berühren. Du spürst nur die Wärme und einen Atemzug im Nacken.'],
    ['„Mach die Augen zu.“ Seide berührt deine Schläfe, ein Tuch, noch nicht geknotet. „Ich mag es, wenn man nicht weiß, wo es als Nächstes passiert. Du auch?“', '„Ich verrate dir einen Wunsch, und du verrätst mir einen“, sagt {N}. „Meiner fängt damit an, dass du mich gegen diese Tür drückst. Wie er aufhört, musst du herausfinden.“'],
    ['{Seine} Lippen sind einen Fingerbreit vor deinen und bleiben dort, eine Ewigkeit lang. Als der Kuss endlich kommt, schmeckt er nach Wein und nach Warten.', '{Er} führt deine Hand den Rücken hinab, Wirbel für Wirbel, und hält sie genau dort an, wo es spannend wird. „Bis hierher. Vorerst.“'],
    ['Das Licht geht aus, bis auf eine Kerze. Man hört einen Reißverschluss, sehr langsam, und du weißt nicht einmal, wessen. „Such mich“, sagt {N} irgendwo in der Dunkelheit.', '„Ich will, dass du an morgen denkst“, haucht {er}, während {seine} Fingernägel eine Linie über deinen Bauch ziehen. „Wenn du da unten am Empfang stehst und niemand ahnt, wo mein Mund war.“'],
  ],
  hingebungsvoll: [
    ['„Ich habe den ganzen Tag Entscheidungen getroffen“, sagt {N} und lässt die Schultern sinken. „Ich würde heute gern keine mehr treffen. Bis auf diese hier: dich.“', '{Er} rückt zur Seite, macht dir Platz und wartet, die Hände im Schoß, die Augen hellwach.'],
    ['„Es ist seltsam“, sagt {er}. „Bei dir möchte ich brav sein. Und gleichzeitig überhaupt nicht.“', '„Du hast so eine Art, mich anzusehen.“ {N} schluckt. „Als hättest du schon beschlossen, was mit mir passiert.“'],
    ['„Ich mag es, wenn man mir sagt, was ich tun soll“, gesteht {er}. „Leise. Dicht am Ohr. Und wenn man mich lobt, wenn ich es gut mache.“', '„Mein Wort ist Rot“, sagt {er}. „Wenn ich das sage, ist Schluss. Solange ich es nicht sage, will ich, dass du mich führst. Wohin du willst.“'],
    ['{Er} lehnt sich in den Kuss, als hätte {er} darauf gewartet, fallen zu dürfen. Die Finger krallen sich in dein Hemd und lassen erst los, als du es erlaubst.', '„Darf ich?“, fragt {er}, die Hand an deinem obersten Knopf. Und wartet wirklich. Nur der Atem wartet nicht.'],
    ['{N} kniet auf dem Bett, das Haar zerzaust, die Wangen heiß. „Sag mir, wie du mich haben willst.“ {Er} hält deinem Blick stand. „Ich will es dir recht machen. Und ich will, dass du dir Zeit lässt.“', '„Fester“, bittet {er}, als deine Hände {seine} Handgelenke ins Kissen drücken, und lächelt. „Ich bin nicht aus Zucker. Und ich habe die ganze Woche davon geträumt.“'],
  ],
};

// Aktionen des Spielers: [Tag, Text, was passiert]
export const ACTS = [
  [['necken', 'Den Blick halten und dann absichtlich wegsehen', 'Du siehst weg, als hättest du Besseres vor.'], ['frech', '„Du starrst. Ich kann mich auch umdrehen, dann hast du mehr davon.“', 'Du drehst dich tatsächlich einmal um.'], ['zart', '„Schön, dass du da bist.“ Und es so meinen', 'Du sagst es leise und ohne jede Pointe.'], ['direkt', '„Ich bin nicht zum Reden gekommen. Aber ich fange gern damit an.“', 'Der Satz steht im Raum wie ein drittes Glas.'], ['folgen', 'Dich setzen und {ihn} beginnen lassen', 'Du lehnst dich zurück und überlässt {ihm} den ersten Zug.'], ['fuehren', '{Ihm} das Glas abnehmen und auf den Tisch stellen', 'Du stellst es weg. Die Hände sind jetzt frei, deine und {seine}.'], ['fragen', '„Worauf hast du heute Lust? Und worauf nicht?“', 'Du fragst es so selbstverständlich wie nach dem Wein.'], ['warten', 'Schweigen. Lächeln. Einschenken.', 'Der Wein gluckst. Sonst ist es still, und die Stille knistert.']],
  [['necken', 'Mit dem Finger {seinen} Unterarm hinauffahren und vor dem Ellenbogen stoppen', 'Du hörst genau dort auf, wo die Gänsehaut anfängt.'], ['frech', '„Ich wette, ich errate, welche Seite deines Halses die empfindliche ist.“', 'Dein Atem testet erst die linke. Dann die rechte.'], ['zart', 'Eine Strähne aus {seinem} Gesicht streichen', 'Deine Fingerspitzen bleiben eine Sekunde zu lang an der Schläfe.'], ['direkt', '„Ich will dich küssen. Schon den ganzen Abend.“', 'Du sagst es, ohne den Blick zu senken.'], ['folgen', '„Sag mir, wie nah ich kommen darf.“', 'Du wartest auf die Antwort und rückst nur so weit, wie {er} dich zieht.'], ['fuehren', 'Die Hand in {seinen} Nacken legen und {ihn} zu dir drehen', 'Du drehst {ihn} zu dir, langsam genug für jeden Einspruch.'], ['fragen', '„Was hat dir lange niemand mehr gesagt?“', 'Du fragst, und du meinst die Frage.'], ['warten', 'Dich vorbeugen, als würdest du küssen, und dann nur flüstern', '„Noch nicht“, sagst du an {seinem} Ohr.']],
  [['necken', '„Ich ziehe dir gleich etwas aus. Ich sage nur nicht, was.“', 'Du lässt den Blick wandern und genießt, wie {er} mitrechnet.'], ['frech', '„Ich hätte Lust, dich so lange zu ärgern, bis du mich aufs Bett wirfst.“', 'Du zupfst schon einmal an einem Knopf.'], ['zart', '„Ich möchte mit deinem Nacken anfangen und bei Sonnenaufgang fertig sein.“', 'Dein Mund streift die Stelle, von der du sprichst.'], ['direkt', '„Ich will dich gegen die Wand drücken, bis du vergisst, was du sagen wolltest.“', 'Du beschreibst es in Ruhe, Satz für Satz, und siehst zu, wie {sein} Atem schneller wird.'], ['folgen', '„Sag mir, was ich tun soll. Ich tue es gern.“', 'Du legst dich {ihm} mit Worten in die Hände.'], ['fuehren', '„Heute sagst du mir nur Ja oder Nein. Den Rest übernehme ich.“', 'Deine Stimme ist ruhig, und genau das wirkt.'], ['fragen', '„Beschreib mir deinen Wunsch. Ganz genau. Ich habe Zeit.“', 'Du hörst zu und fragst an den richtigen Stellen nach.'], ['warten', '„Du wirst mich heute bitten müssen.“', 'Du lächelst, lehnst dich zurück und rührst keinen Finger.']],
  [['necken', 'Küssen, aufhören, grinsen, wieder küssen', 'Jedes Mal, wenn {er} nachkommt, ziehst du dich einen Fingerbreit zurück.'], ['frech', 'Sanft in {seine} Unterlippe beißen', 'Ein kleiner Biss, ein kleiner Fluch, ein großes Lächeln.'], ['zart', '{Sein} Gesicht in beide Hände nehmen und ganz langsam küssen', 'Der Kuss nimmt sich so viel Zeit, dass draußen drei Straßenbahnen vorbeifahren.'], ['direkt', '{Ihn} an die Wand drängen und den Hals küssen', 'Du spürst den Puls unter deinen Lippen und wie sich {sein} Rücken wölbt.'], ['folgen', 'Die Arme heben und dich ausziehen lassen', 'Du hebst die Arme. {Seine} Hände brauchen lange für so wenig Stoff.'], ['fuehren', '{Seine} Hände nehmen und über {seinem} Kopf festhalten', 'Du hältst sie fest und wartest auf das kleine Nicken. Es kommt sofort.'], ['fragen', '„Magst du das? Oder lieber so?“', 'Du probierst es aus, einmal sanft, einmal fester, und merkst dir die Antwort.'], ['warten', 'Mit den Lippen über den Hals wandern, ohne zu küssen', 'Nur dein Atem. {Er} hält es genau elf Sekunden aus.']],
  [['necken', '„Bleib still liegen. Wer sich bewegt, verliert.“', 'Deine Lippen wandern vom Schlüsselbein abwärts, in Schlangenlinien und mit Pausen. {Er} verliert haushoch.'], ['frech', '„Sag bitte.“', 'Du hältst inne, bis das Wort fällt. Es fällt heiser.'], ['zart', '{Ihn} Stück für Stück ausziehen und jede neue Stelle küssen', 'Schulter, Rippenbogen, Hüfte. Bei jedem Kuss wird der Atem ein wenig tiefer.'], ['direkt', '„Ich will dich, und ich will nicht länger warten.“ Und {ihn} aufs Bett ziehen', 'Die Matratze gibt nach, und mit ihr alles, was noch Zurückhaltung war.'], ['folgen', '„Mach mit mir, was du willst.“', 'Du lässt dich fallen, und {er} fängt dich mit dem ganzen Körper.'], ['fuehren', '„Dreh dich um. Und lass die Augen zu.“', 'Du fährst mit den Fingernägeln die Wirbelsäule hinab und siehst, wie sich die Finger ins Laken graben.'], ['fragen', '„Zeig mir, wie du es magst.“', '{Er} nimmt deine Hand und zeigt es dir, erst scheu, dann gar nicht mehr.'], ['warten', 'Eine Eiswürfelspur vom Hals bis zum Bauch, dann dein warmer Mund', 'Kalt, dann heiß. {Er} beißt sich auf die Lippe und flucht zärtlich.']],
];

export const REACT = {
  verspielt: { hi: ['„Oh, das bereust du“, lacht {er}, und die Augen sagen: hoffentlich.', '{Er} quietscht, prustet und zieht dich noch näher. „Mehr davon. Sofort.“', '„Unfair“, murmelt {er} zufrieden. „Mach das noch mal, damit ich mich richtig beschweren kann.“'], mid: ['„Nett“, sagt {er}. „Aber ich glaube, du kannst noch frecher.“', '{Er} grinst und zupft an deinem Ärmel. „Weiter?“'], lo: ['{Er} verdreht die Augen. „Huch, so ernst? Komm, lockerer.“', '„Jetzt wird es ja feierlich wie bei einer Hoteleröffnung“, sagt {er} und piekst dich in die Seite.'] },
  souveraen: { hi: ['„Sehr gut.“ Zwei Worte, und dir wird warm bis in die Knie.', '{N} atmet hörbar aus. „Genau so. Du lernst schnell.“', '„Das bleibt nicht ungestraft“, meint {er}, und die Hand in deinem Rücken wird fester.'], mid: ['Ein Mundwinkel hebt sich. „Weiter. Ich höre.“', '„Akzeptabel“, sagt {er}. Das Funkeln verrät mehr.'], lo: ['{Er} hebt eine Augenbraue. „Nein. Noch einmal, und diesmal, ohne dich zu verstecken.“', '„Langsam“, sagt {er} und fängt deine Hand ab. „Hier gebe ich das Tempo an.“'] },
  romantisch: { hi: ['{Er} schließt die Augen, als wollte {er} den Moment auswendig lernen.', '„Hör nicht auf“, flüstert {er}, und {seine} Stimme bricht ein kleines bisschen.', '{Sein} ganzer Körper wird weich an deinem. „Genau das. Genau das habe ich vermisst.“'], mid: ['Ein Lächeln, ein tiefer Atemzug. „Bleib noch so.“', '„Du bist süß“, sagt {er}, und die Finger verhaken sich mit deinen.'], lo: ['{Er} blinzelt. „Das ging mir gerade etwas zu schnell.“', '{Er} rückt eine Handbreit ab. „Erst noch ein bisschen reden, ja?“'] },
  geheimnisvoll: { hi: ['{Er} sagt nichts. Aber die Pupillen sind riesig, und der Atem stockt.', '„Gefährlich“, haucht {er}. Es klingt wie das schönste Kompliment der Woche.', 'Ein leises Lachen, tief in der Kehle. „Endlich jemand, der warten kann.“'], mid: ['{Er} neigt den Kopf. „Interessant. Und dann?“', 'Ein Finger auf deinen Lippen. „Weniger sagen. Mehr ahnen lassen.“'], lo: ['„Zu offensichtlich“, sagt {er} und lehnt sich zurück ins Halbdunkel.', '{Er} zieht die Hand weg, langsam wie einen Vorhang. „Du verrätst das Ende.“'] },
  hingebungsvoll: { hi: ['Ein Zittern, ein Nicken. „Ja“, sagt {er}. „Bitte ja.“', '{Er} lässt den Kopf in den Nacken sinken und dir den Hals. Mehr Vertrauen gibt es nicht.', '„War das gut so?“, fragt {er} atemlos. Du sagst es {ihm}, und {er} strahlt.'], mid: ['{Er} lehnt sich an dich. „Sag mir, wie es weitergeht.“', '„Mhm“, macht {er} und wartet auf mehr.'], lo: ['{Er} sieht dich unsicher an. „Ich dachte, du übernimmst.“', '„Ich brauche ein bisschen mehr Halt“, sagt {er} leise.'] },
};
// Gegenüber übernimmt die Führung: [Text, annehmen, umdrehen, ablehnen]
export const TAKEOVER = [
  ['{N} steht auf, reicht dir die Hand und zieht dich hoch. „Genug gespielt. Jetzt zeige ich dir, was ich mir ausgedacht habe. Vertraust du mir?“', 'Mitgehen', '„Erst ich, dann du.“', '„Noch nicht. Bleib bei mir sitzen.“'],
  ['Plötzlich liegst du auf dem Rücken, und {er} sitzt über dir, die Knie links und rechts von deiner Hüfte. „So gefällst du mir“, sagt {er}. „Darf ich dich eine Weile behalten?“', '„Behalt mich.“', '{Ihn} herumrollen', '„Lieber wieder nebeneinander.“'],
  ['{Er} bindet dir ein Seidentuch um das Handgelenk, nur eine Schleife, ein Ende hält {er} selbst. „Ein Zug, und es ist auf. Du bestimmst.“', 'Das andere Handgelenk hinhalten', 'Das Tuch nehmen und um {seines} binden', 'Die Schleife lösen und lächeln'],
];
export const NOS = [
  '{N} legt dir die Hand flach auf die Brust. „Warte, das möchte ich heute nicht.“ Der Blick ist freundlich und klar.',
  '„Stopp, kurz“, sagt {er}. „Ich mag dich. Aber da ist gerade eine Grenze.“',
];
export const NO_ACTS = [['respekt', 'Sofort innehalten. „Danke, dass du es sagst.“', '{Er} entspannt sich, und etwas zwischen euch wird fester statt loser.'], ['respekt', '„Alles gut. Was wäre stattdessen schön?“', '{Er} denkt nach, lächelt und legt deine Hand dorthin, wo sie willkommen ist.'], ['ende', '„Dann lassen wir es dabei. Mir reicht es, bei dir zu sein.“', '{Er} küsst dich auf die Wange. „Menschen wie dich trifft man selten.“']];
export const FADE = {
  hot: ['Die letzte Kerze ertrinkt im eigenen Wachs. {N} zieht dich hinunter, und das Letzte, was der Flur noch hört, ist dein Name.', 'Irgendwo fällt ein Glas um, und niemand hebt es auf. Die Tür ist zu. Der Rest gehört euch.', '„Mach das Licht aus“, sagt {er}. „Nein. Lass es an.“ Der Vorhang schließt sich trotzdem.'],
  warm: ['Es wird keine wilde Nacht, sondern eine warme. Ihr liegt ineinander verknotet, und irgendwann wird aus Flüstern Schlaf.', 'Ein letzter langer Kuss an der Tür. „Beim nächsten Mal“, sagt {er}, „bleibst du.“'],
  cold: ['{N} steht auf und zieht sich den Kragen gerade. „Heute war nicht unser Abend. Kein Drama.“ Ihr verabschiedet euch an der Tür.', 'Ihr trinkt aus, redet über das Wetter und wisst beide, dass das kein gutes Zeichen ist.'],
};
export const AFTER = {
  hot: ['Morgens, viel zu früh. {N} liegt quer über dem Bett, ein Bein noch über deinem, und malt mit dem Finger Buchstaben auf deinen Rücken. „Rate, was da steht.“ Es steht: „Noch mal.“', 'Zerwühlte Laken, ein Schuh im Kronleuchter, zwei Kaffee. „Wie ist der da hochgekommen?“, fragt {er}. Ihr einigt euch darauf, es nie zu klären.', '{Er} trägt dein Hemd, und zwar nur das. „Ich habe Kratzer“, stellt {er} fest, höchst zufrieden. „Du auch. Knöpf dich besser zu, Chef.“'],
  warm: ['Am Morgen liegt ein Zettel unter deiner Tür: eine Zimmernummer, ein Herz und eine Uhrzeit mit Fragezeichen.', '{N} geht mit einem Lächeln an dir vorbei und berührt wie zufällig deine Hand. Drei Leute sehen es. Zwei tuscheln.'],
  cold: ['Beim Frühstück grüßt {er} freundlich. Mehr nicht. Vielleicht braucht es einen zweiten Anlauf mit mehr Gefühl für {sein} Tempo.'],
};
export const AGAIN = ['„Da bist du ja wieder.“ {N} lächelt wie jemand, der gewettet und gewonnen hat. „Ich habe an letztes Mal gedacht. In einer Besprechung. Es war furchtbar unpassend.“', '„Endlich“, sagt {er}. „Ich habe die Tage gezählt. Nicht, dass es mir etwas ausgemacht hätte.“ Die Finger an deinem Kragen erzählen etwas anderes.', '{N} kennt den Weg inzwischen. Schuhe aus, Licht runter, {sein} Kopf an deiner Schulter. „Heute will ich, dass du dir etwas wünschst, das du noch nie laut gesagt hast.“'];
export const JEALOUS = ['„Bevor du mich küsst“, sagt {N}, „ich habe gehört, ich bin nicht die einzige Begegnung in deinem Kalender. {X}, richtig?“ {Sein} Ton ist leicht. Der Blick nicht.', '{N} riecht an deinem Kragen. „Das ist nicht mein Parfum.“ Pause. „Es ist das von {X}.“'];
export const JEALOUS_ACTS = [['ehrlich', '„Ja. Ich habe dir nie etwas anderes versprochen, und ich lüge dich nicht an.“', 'Es wird still, dann nickt {N} langsam. „Ehrlichkeit ist sexy. Ärgerlich, aber sexy.“'], ['charme', '„Und trotzdem bin ich jetzt hier. Bei dir.“', '{Er} schnaubt und zieht dich trotzdem am Hemd heran. „Dann streng dich an.“'], ['luege', '„Da ist gar nichts.“', '{Er} glaubt dir. Heute. Aber Häuser haben dünne Wände.']];
// Kein guter letzter Satz, aber zu viel Knistern, um jetzt aufzuhören
const DOCH = ['Einen Moment lang steht es auf der Kippe. Dann lacht {er} leise und zieht dich am Kragen wieder heran. „Weiter. Aber mach es besser.“', '„Das war nicht dein bester Einfall“, sagt {N} an deinem Mund. „Zum Glück hattest du heute schon ein paar gute.“', '{N} schüttelt den Kopf, und {sein} Lächeln verrät {ihn}. „Sei still und küss mich noch einmal.“', '„Daran üben wir noch“, murmelt {er}. {Seine} Hände haben längst beschlossen, bei dir zu bleiben.', '{Er} hebt eine Augenbraue, dann beide Arme um deinen Hals. „Ich verzeihe dir. Heute verzeihe ich viel.“', 'Kurz schaut {N} zur Tür und dann wieder zu dir. „Ich könnte jetzt gehen“, sagt {er}. „Ich will aber nicht.“', '„Fast hättest du es verdorben.“ {N} legt dir einen Finger auf die Lippen und nimmt ihn langsam wieder weg. „Fast.“', '{Er} atmet hörbar aus. „Vergiss das Reden. Darin sind wir beide gerade nicht gut.“ Der Kuss danach ist es sehr wohl.'];
const WEITER_H = ['{Ihn} an der Hand nehmen', 'Noch ein Stück näher rücken', '„Komm.“', 'Das Licht dimmen', 'Nicht länger warten', '„Bleib heute Nacht bei mir.“'], any2 = s => s.tx(s.pick(WEITER_H));
const BLATT = '\f';
export const HUSH = ['Blicke', 'Worte', 'Wünsche', 'Nähe', 'Verführung'];

NAECHTE.push(...NAECHTE_R); HAUT.push(...HAUT_R); for (const k in GLUT_R) GLUT[k].push(...GLUT_R[k]);
// Auch die Wendungen, die vom Gegenüber selbst kommen, sind Gesprächsthemen
const THEMA = [...THEMEN, ...X2.WENDE.filter(w => /hält inne|Wette vor|nicht zur Stimmung/.test(w[0]))];
for (const t in LINES) LINES[t].forEach((a, i) => a.push(...X2.LINES2[t][i])); ACTS.forEach((a, i) => a.push(...X2.ACTS2[i])); for (const t in REACT) for (const q in REACT[t]) REACT[t][q].push(...X2.REACT2[t][q]);
for (const [a, b] of [[PLACES, X2.PLACES2], [FADE, X2.FADE2], [AFTER, X2.AFTER2]]) for (const k in a) a[k].push(...b[k]); TAKEOVER.push(...X2.TAKEOVER2); NOS.push(...X2.NOS2); AGAIN.push(...X2.AGAIN2); JEALOUS.push(...X2.JEALOUS2);
export function newBond(R, p) { const k = Object.keys(TEMPER); return { id: p.id, name: p.name, sex: p.sex, ch: p.ch, job: p.role, age: p.age && p.age >= 25 ? p.age : 27 + Math.floor(R() * 22), t: k[Math.floor(R() * k.length)], n: 0, love: 0, trust: 45, lie: 0, last: 0 }; }
// Was es an einem Ort nicht gibt, darf dort auch nicht vorkommen: Kein Tisch im Aufzug, kein Bett auf dem Dach
const DINGE = ['Bett|Laken|Matratze|Nachttisch|Kopfende', 'Kissen', 'Decke\\b|Bettdecke', 'Stehlampe|Lampe', 'Sofa|Couch|Polster', 'Sessel|Lehne', 'Stuhl|Hocker|Stühle', 'Tisch|Tischdecke', 'Kamin', 'Fenster|Scheibe', 'Balkon', 'Zimmer', 'Vorhang|Vorhäng', 'Kerze', 'Glas\\b|Gläser|Glases', 'Wein|Champagner|Cocktail|Drink|Whisky|Flasche|Eiswürfel|Olive|Kirsche', 'Teppich', 'Badewanne|Wanne|Dusche|Bademantel', 'Treppe', 'Bar\\b|Barkeeper|Tresen', 'Lobby|Rezeption', 'Tür|Klinke|Schwelle', 'Wand\\b', 'Spiegel', 'Flur', 'Teller|Gabel|Löffel|Dessert|Serviette|Speisekarte', 'Lichtschalter|dimm', 'Radio|Nadel|Schallplatte|auflegen', 'Blume|Rosen', 'Nüsse|Nüssen|Suppe|Popcorn|Kühlschrank|Appetit', 'Regen'].map(x => new RegExp(x)), BUCH = new Map();
export const passt = (o, x) => { if (!o || o.bett || !x) return true; if (!BUCH.has(o)) { const q = JSON.stringify(o); BUCH.set(o, DINGE.filter(d => !d.test(q))); } const q = typeof x === 'string' ? x : JSON.stringify(x); return !BUCH.get(o).some(d => d.test(q)); };
const ohneFrage = L => { const o = L.filter(t => !FRAGT.test(t)); return o.length ? o : L; };
const NOCH = ['{N} sieht dich an, du siehst {N} an, und dann prustet ihr beide los. „Jetzt ist es auch egal“, sagt {er} und küsst dich weiter.', '„Das“, sagt {N}, „war peinlich.“ Pause. „Wo waren wir?“', '{N} versteckt das Gesicht an deinem Hals. „Morgen wandere ich aus“, murmelt {er}. „Heute nicht mehr.“'];
// Sätze, auf die man antworten müsste, statt etwas zu tun. Darauf passt keine allgemeine Geste
const FRAGT = /\?“|[Ee]rzähl|Nenn|[Ss]ag(st)? mir|Sag bitte|[Ff]rag mich|dass du fragst|Such dir|Jetzt (du|bist)|Überrasch|drei Versuche|Tanz mit|Wahrheit oder|Bewerbungsgespräch|bestellen|du verrätst|Probier|Regel eins|Hör zu|Zieh mich aus|auf meinen Schoß|anfangen soll/;
// Gegenstände, von denen bisher niemand gesprochen hat, tauchen in einer Reaktion nicht plötzlich auf
const REQUISIT = /Kerze|Spielkarte|Nüss|Glas|Tisch|Polster|Ratgeber|Regen|Uhr/;
export class Scene {
  constructor(R, bond, place, rival, M = {}, F = null) {
    this.R = R; this.b = bond; this.place = place; this.rival = rival; this.P = F?.ort || null; this.S = F?.S; this.F = F?.art ? F : null; this.st = this.S && stand(this.S, bond); this.we = wesen(bond, this.S); this.schritt = 0; this.mz = 0; this.heat = 14 + Math.min(20, bond.n * 5); this.trust = Math.min(80, bond.trust + (place === 'team' ? 5 : 0));
    // Ein Abend hat ein Thema: entweder eine Geschichte in Kapiteln oder eine Begebenheit, auf die ihr gleich noch einmal zurückkommt
    const n = M.n ??= [], frei = this.P || this.F ? [] : NAECHTE.filter(q => q.o.includes(place) && !n.includes(q.id)); this.nacht = frei.length && R() < (this.S ? .6 : .85) ? frei[Math.floor(R() * frei.length)] : null; if (this.nacht) { n.push(this.nacht.id); while (n.length > 9) n.shift(); }
    // Kein Neuanfang: Wer euch schon kennt, beginnt nicht bei den ersten Blicken. Kommt ihr gerade aus einem Flirt, geht es genau dort weiter
    this.z = zustand({ q: this.F ? 1 : 0 }); this.tr = traegt(bond);
    if (this.F) { if (this.F.nacht) this.nacht = { id: 'eigen', k: this.F.nacht }; else if (!['date', 'nass'].includes(this.F.art) && !this.F.tief && this.S) this.nacht = ABENDE[zieh(this.S, 'ab', ABENDE.map((_, i) => i))]; this.heat = Math.min(62, 30 + (this.F.hitze || 0) * .3); this.trust = Math.min(85, this.trust + 8); } else if (bond.n) this.heat += 6;
    if (this.st === 'verliebt') { this.heat += 8; this.trust = Math.min(92, this.trust + 10); } this.bau = this.plan(); this.ph = this.bau[0]?.[1] ?? 1; }
  // Der rote Faden. Jeder Abend führt geradeaus: ankommen, eine Sache gemeinsam erleben, allein sein, näher kommen. Nichts springt dazwischen
  plan() {
    const R = this.R, b = this.b, nein = R() < (this.trust < 45 ? .4 : .12) ? [['nein']] : [], nah = R() < .45 ? [['akt', 3], ...nein] : R() < .5 ? [['akt', 3], ...nein, ['kopf', 4]] : [['kopf', 4], ...nein, ['akt', 4]];
    if (this.P) return [['ort', 1], ...(this.P.r && R() < this.P.r * 1.2 ? [['stoer']] : []), [R() < .5 ? 'reif' : 'kopf', 2], ['akt', 3], ...nein]; const ende = [['hin'], ...nah], reif = this.S && R() < .6 ? [['weile'], ['reif', 2]] : [];
    if (this.nacht) return [...this.nacht.k.map((_, i) => ['nacht', Math.min(3, i + 1)]), ...(!this.F?.nacht && (this.F || R() < .5) ? reif.map(x => x[1] ? [x[0], 3] : x) : []), ...ende]; if (this.F?.tief) return [['reif', 2], ...ende.slice(1)];
    const mitte = this.S && !b.wf && (this.F || !/Küche|Glasdach|Hinterzimmer|flackert/.test(this.we.fs[1][0])) ? 'eigen' : ['reif', 'reif', 'thema', 'kopf', R() < (b.t === 'souveraen' || b.t === 'verspielt' ? .6 : .3) ? 'lead' : 'kopf'][Math.floor(R() * 5)];
    return [...(this.F || b.n || R() < .5 ? [] : [['akt', 1]]), ...(this.S ? [['motiv', 1], ['motiv', 2]] : [['thema', 1], ['kopf', 2]]), ['weile'], [mitte, 2], ...(mitte !== 'reif' && R() < .5 ? [['reif', 2]] : []), ...ende];
  }
  pick(a) { const o = this.P; if (o && !o.bett && !this.frei) { const b = a.filter(x => passt(o, x)); if (b.length) a = b; } if (!this.frei) { const b = a.filter(x => geht(this.z, x, this.tr)); if (b.length) a = b; } return fresh(a, this.R); }
  // Gibt es hier ein Bett? An den besonderen Treffpunkten meistens nicht
  get liegen() { return !this.P || !!this.P.bett; }
  ok(x) { return passt(this.P, x) && geht(this.z, x, this.tr) ? x : ''; }
  tx(t) { return g(t, this.b).replace('{X}', this.rival || ''); }
  start() { return this.folgt(this.anfang()); }
  choose(a) { for (const t of [a[1], a[2]]) if (typeof t === 'string') schritt(this.z, t, this.liegen && this.mode !== 'nacht'); return this.folgt(this.zug(a)); }
  // Nach jeder Seite gilt, was dort passiert ist. Das Bild bekommt den Zustand mit
  folgt(q) { for (const t of q.text) if (t) schritt(this.z, t, this.liegen && q.mode !== 'nacht'); q.z = { ...this.z }; q.liegen = this.liegen && q.mode !== 'nacht'; return q; }
  anfang() {
    const b = this.b, e = this.S && erinnert(b); if (this.st === 'verletzt' && !this.F) { this.mode = 'klaer'; const k = klaer(b); return { ...k, text: k.text.map(t => this.tx(t)), mode: 'klaer' }; }
    const T = [this.P ? this.pick(this.P.au) : this.F ? this.nacht && this.R() < .6 ? '' : this.pick(ANSCHLUSS[this.F.art] || ANSCHLUSS.sonst) : b.n && e && !b.er.wi && b.er.tag !== this.S.day ? (b.er.wi = 1, anrede(this.pick(e.wi), true)) : this.pick(b.n ? AGAIN : PLACES[this.place])];
    if (this.rival && b.n && !b.lie && !this.F) return { text: [...T, this.pick(JEALOUS)].map(t => this.tx(t)), mode: 'eifer', acts: JEALOUS_ACTS.map(a => [a[0], this.tx(a[1]), a[2]]) };
    if (this.nacht) return this.stueck(this.F ? T : []); this.ph = this.P || this.F || b.n ? 1 : 0; return this.ask(T); }
  // Näher als Worte: Hier spricht erst die Person, dann das Temperament, dann der Abend
  zeile() { const alle = [...(GLUT[this.ph] || []), ...LINES[this.b.t][this.ph]]; for (let i = 0; i < 6; i++) { const t = this.zeile1(); if (geht(this.z, t, this.tr)) return t; } return this.pick(ohneFrage(alle)); }
  zeile1() { const r = this.R(); if (this.ph > 2 && r < .4) return this.pick(ohneFrage(GLUT[this.ph])); if (this.ph > 3 && r < .55 && this.we) return (this.P && !this.we.nah.some(x => passt(this.P, x)) ? this.pick(ohneFrage(GLUT[this.ph])) : this.pick(ohneFrage(this.we.nah))); return this.pick(ohneFrage(LINES[this.b.t][this.ph])); }
  // Die letzte Strecke vor der Abblende: ausziehen, Haut an Haut, die Tür. Danach gehört die Nacht den beiden
  haut(T) { if (this.lo) T = T.map(x => x === this.lo ? this.pick(DOCH) : x); const o = this.P && !this.P.bett ? this.P : null, L = [this.z.k > 1 || this.ph > 3 ? ['haut', HAUT] : ['kleid', KLEID], ['haut', HAUT], ...(this.R() < .5 && !o ? [['haut', HAUT]] : []), ...(o ? [] : [['tuer', TUER]])], ohne = V => i => passt(o, V[i]) && (V !== KLEID || kleidOk(this.z, this.tr)(i)) && (V !== HAUT || this.liegen || geht(zustand(), V[i][0])); this.weg = L.map(([k, V]) => [k, V[zieh(this.S, 'h' + k, V.map((_, i) => i), ohne(V))]]); if (o) { if (!this.sto && this.R() < o.r * 1.5) this.weg.splice(1, 0, ['stoer']); this.weg.push(['tuer', o.zu]); } this.mode = 'haut'; this.hz = null; const t = (this.place !== 'zimmer' || ['museum', 'aufzug', 'kueche'].includes(this.nacht?.id)) && !this.F && !this.P && !this.hin ? [this.pick(HIN)] : []; if (!T.some(Boolean) && !t.length) T = [this.pick(GLUT[4])]; return { text: [...this.fit(T), ...t.map(x => this.tx(x))], mode: 'haut', acts: [['weiter', any2(this)]] }; }
  hautschritt(a) {
    if (a[0] === 'w') { this.heat = Math.min(100, this.heat + 6); this.trust = Math.min(100, this.trust + 3); this.z.k = 2; const [k, r, z] = [this.hz[0], a[2], this.we && !this.nahw && this.R() < .5 ? (this.nahw = 1, this.ok(ruf(this.we, 'nah'))) : '']; if (!this.weg.length) { this.fertig = 1; return this.end('hot', [a[2]]); } return { text: [r, z].filter(Boolean).map(t => this.tx(t)), mode: 'haut', nah: k, acts: [['weiter', 'Weiter']] }; }
    this.hz = this.weg.shift(); const [k, z] = this.hz; if (k === 'stoer') return this.stoer(1); const hin = []; if (k !== 'kleid') { this.z.k = 2; if (!this.z.l && this.liegen) { hin.push(this.tx(this.pick(HINLEGEN)), BLATT); this.z.l = 1; } } return { text: [...hin, this.tx(z[0])], mode: 'haut', nah: k, acts: z[1].map(o => ['w', this.tx(o[0]), o[1]]) };
  }
  // Jemand kommt. Ob es gut geht, hängt vom Ort und von deiner Idee ab
  stoer(haut) { const q = stoerung(this.S, this.P.s); this.sto = q; this.stoH = haut; this.mode = 'stoer'; return { text: [this.tx(q[2])], mode: 'stoer', acts: q[3].map((a, i) => ['st', this.tx(a[0]), i]) }; }
  stoerE(a) {
    const x = this.sto[3][a[2]], erw = this.R() < Math.min(.85, .12 + this.P.r * x[3] * .85), t = erw ? x[2] : x[1]; if (erw) { this.erw = this.sto[1]; this.heat = Math.max(20, this.heat - 6); this.trust = Math.min(100, this.trust + 4); } else { this.heat = Math.min(100, this.heat + 10); this.trust = Math.min(100, this.trust + 3); }
    const w = erw ? this.pick(NOCH) : ''; if (this.stoH) { this.mode = 'haut'; this.hz = null; return { text: [t, w].filter(Boolean).map(t => this.tx(t)), mode: 'haut', nah: 'haut', acts: [['weiter', 'Weiter']] }; } return this.weiter([t, w]);
  }
  stueck(T) { this.bau.shift(); this.ph = Math.min(3, this.schritt + 1); const q = this.nacht.k[this.schritt++]; this.mode = 'nacht'; if (q[2]) { this.z.k = Math.max(this.z.k, q[2].k); if (q[2].l) this.z.l = 1; } return { text: [...T.filter(Boolean), T.filter(Boolean).length ? BLATT : '', q[0]].filter(Boolean).map(t => this.tx(t)), mode: 'nacht', acts: q[1].map(o => ['w', this.tx(o[0]), ...o.slice(1)]) }; }
  // Auf dem Handy soll die letzte Zeile ohne Scrollen lesbar sein, darum fallen Zwischentexte weg
  fit(T) { T = T.filter(Boolean); return T.map(t => this.tx(t)); }
  ask(T) {
    for (const t of T) if (t && t !== BLATT) schritt(this.z, t, this.liegen); // Die Antworten kennen schon, was gerade erzählt wurde
    const A0 = ACTS[this.ph], A1 = A0.filter(a => passt(this.P, a) && geht(this.z, a, this.tr)), A = new Set(A1.map(a => a[0])).size > 2 ? A1.filter(a => this.P || this.ph > 1 || ['bar', 'salon'].includes(this.place) && !this.F || !/Olive|Glas|[Ee]inschenk|Mantel|Musik auflegen|Hemd trage/.test(a[1] + a[2])) : A0, L = TEMPER[this.b.t].like, s = fresh(A, this.R, A.length), best = s.filter(a => L[a[0]] >= 2)[0], rest = []; for (const a of s) if (rest.length < 3 && a !== best && a[0] !== best[0] && !rest.some(x => x[0] === a[0])) rest.push(a); [best, ...rest].forEach(heard); this.mode = 'akt';
    return { text: this.fit(T), mode: 'akt', acts: [best, ...rest].sort(() => this.R() - .5).map(a => [a[0], this.tx(a[1]), a[2]]) };
  }
  zug(a) {
    const b = this.b, L = TEMPER[b.t].like, T = [this.mode === 'lead' && X2.LEAD[a[0]] ? this.pick(X2.LEAD[a[0]]) : a[2]];
    if (a[0] === 'stop') return this.end('stop');
    if (this.mode === 'klaer') { const [ok, t] = klaere(this.S, b, a[2]); if (!ok) return this.end('cold', [t]); this.st = 'gut'; this.trust = Math.max(48, this.trust); this.heat = Math.max(24, this.heat); return this.weiter([t]); }
    if (this.mode === 'stoer') return this.stoerE(a); if (this.mode === 'haut') return this.hautschritt(a);
    if (this.mode === 'nacht') { this.heat = Math.max(0, Math.min(100, this.heat + a[3])); this.trust = Math.max(0, Math.min(100, this.trust + a[4] * .8)); if (a[5]) return { text: [this.tx(a[2])], mode: 'nacht', acts: a[5].map(o => ['w', this.tx(o[0]), ...o.slice(1)]) }; return this.weiter([a[2]]); }
    if (this.mode === 'nein') { this.trust += 14; if (a[0] === 'ende') return this.end('warm', T); return this.weiter(T); }
    if (this.mode === 'thema') { this.heat = Math.max(0, Math.min(100, this.heat + a[3])); this.trust = Math.max(0, Math.min(100, this.trust + a[4])); if (a[5]) return { text: this.fit([a[2]]), mode: 'thema', acts: a[5].map(o => ['w', this.tx(o[0]), ...o.slice(1)]) }; return this.weiter(T); }
    if (this.mode === 'lead') { this.mode = 'akt'; if (a[0] === 'an') { this.heat += L.folgen >= 1 ? 18 : 12; this.trust += 4; T.push(this.pick(REACT[b.t].hi)); } else if (a[0] === 'dreh') { this.heat += L.fuehren >= 1 || L.necken >= 2 ? 17 : 7; T.push(this.pick(L.fuehren >= 1 || L.necken >= 2 ? REACT[b.t].hi : REACT[b.t].mid)); } else { this.trust += 9; this.heat -= 3; T.push(this.pick(X2.LEAD.ok)); } return this.weiter(T); }
    if (['ehrlich', 'charme', 'luege'].includes(a[0])) { if (a[0] === 'ehrlich') { this.trust += 12; } if (a[0] === 'charme') this.heat += 8; if (a[0] === 'luege') { b.lie = 1; this.heat += 4; } return this.weiter(T); }
    const v = L[a[0]] ?? 0, q = v >= 2 ? 'hi' : v >= 1 ? 'mid' : 'lo', rep = this.lastTag === a[0] ? .5 : 1; this.lastTag = a[0];
    this.heat += ({ hi: 13, mid: 7, lo: -4 })[q] * rep * (.75 + this.trust / 200) + this.ph; this.trust += a[0] === 'fragen' ? 9 : q === 'hi' ? 4 : q === 'lo' ? -5 : 1; this.heat = Math.max(0, Math.min(100, this.heat)); this.trust = Math.max(0, Math.min(100, this.trust));
    T.push(q !== 'lo' && this.we && this.ph > 0 && this.R() < .28 && this.ok(ruf(this.we, 'fl', true)) || this.pick([...REACT[b.t][q], ...X2.ANY[q]].filter(t => !REQUISIT.test(t)))); this.lo = q === 'lo' ? T.at(-1) : ''; return this.weiter(T);
  }
  // Der nächste Schritt im Plan, immer auf einer neuen Seite
  weiter(T) {
    const b = this.b, u = this.bau.shift(); this.heat = Math.max(0, Math.min(100, this.heat)); this.trust = Math.max(0, Math.min(100, this.trust));
    if (this.heat < 10 && this.bau.length) return this.end('cold', T); if (!u) return this.end(this.heat > (this.P ? 50 : 62) ? 'hot' : 'warm', T); const [k, ph] = u; if (ph) this.ph = ph;
    const neu = (mode, text, acts) => { this.mode = mode; return this.seite(T, { text: [this.bruecke(), text].filter(Boolean).map(t => this.tx(t)), mode, acts }); }, wahl = (A, d, v) => A.map(o => ['w', this.tx(o[0]), o[1], o[2] * d, v]);
    if (k === 'nacht') { this.bau.unshift(u); return this.stueck(T); } if (k === 'weile') { this.br = this.pick(WEILE); return this.weiter(T); }
    // Ab hier seid ihr allein. Wer bis jetzt nicht warm geworden ist, geht freundlich auseinander
    if (k === 'hin') { if (this.heat < 44) return this.end(this.heat < 30 ? 'cold' : 'warm', T); const weg = this.place !== 'zimmer' && !this.F && (!this.nacht || ['museum', 'aufzug', 'kueche', 'rivalen', 'masken', 'heimlich', 'damals', 'fremde'].includes(this.nacht.id)); this.hin = 1; if (this.nacht?.id === 'einbett') this.z.l = 1; if (['telefon', 'einbett', 'wand'].includes(this.nacht?.id) || this.F?.art === 'nass' || this.z.l) this.br = ''; else if (!weg && this.R() < .5) { this.br = this.pick(HINLEGEN); this.z.l = 1; } else this.br = this.pick(weg ? HIN : DANN); return this.weiter(T); }
    if (k === 'ort') return neu('thema', this.P.mi[0], wahl(this.P.mi[1], .7, 5)); if (k === 'stoer') { const q = this.stoer(); return this.seite(T, q); }
    if (k === 'motiv') { this.m ??= waehle(this.S, b, m => motivPasst(m, this.tr) && geht(this.z, m.e[0][0])); if (this.mz && !geht(this.z, this.m.e[this.mz][0])) return this.weiter(T); const e = szene(this.m, this.mz++, true); merke(this.S, b, this.m, this.place); return neu('thema', e[0], wahl(e[1], .55, 4)); }
    if (k === 'eigen' && passt(this.P, this.we.fs[1]) && geht(this.z, this.we.fs[1], this.tr)) { b.wf = 1; const z = this.we.fs[1]; return neu('thema', z[0], wahl(z[1], .55, 4)); }
    if (k === 'thema' || k === 'reif') { const V = k === 'reif' ? REIF : THEMA, ok = i => passt(this.P, V[i]) && geht(this.z, V[i][0], this.tr), F = V.filter((_, i) => ok(i)); if (!F.length) return this.weiter(T); const q = this.S ? V[zieh(this.S, k, V.map((_, i) => i), ok)] : F[Math.floor(this.R() * F.length)]; return neu('thema', q[0], q[1].map(o => ['w', this.tx(o[0]), ...o.slice(1)])); }
    if (k === 'lead') { const [x, y, z, w] = this.pick(TAKEOVER.filter(t => !/liegst du|Vorhang/.test(t[0]))); return neu('lead', x, [['an', this.tx(y), 'Du lässt dich darauf ein.'], ['dreh', this.tx(z), 'Du drehst den Spieß um.'], ['nein', this.tx(w), 'Du sagst es freundlich und ohne Umweg.']]); }
    if (k === 'nein') return neu('nein', this.pick(NOS), NO_ACTS.map(a => [a[0], this.tx(a[1]), a[2]]));
    if ((k === 'kopf' || k === 'eigen') && this.S) { const q = this.kopf(); if (q) return neu('thema', q.t, q.a.map(a => ['w', this.tx(anrede(a[0], true)), anrede(a[1], true), a[2] * .5, 3])); }
    T.push(BLATT, this.bruecke(), this.zeile()); return this.ask(T);
  }
  bruecke() { const t = this.br || ''; this.br = ''; return t; }
  seite(T, q) { const t = this.fit(T); return { ...q, text: [...t, ...(t.length ? [BLATT] : []), ...q.text] }; }
  kopf() { const st = this.ph > 3 ? 3 : this.ph > 1 ? 2 : 1, L = KOPF.filter(k => k.s === st), ok = i => passt(this.P, JSON.stringify(L[i]).replace(/„[^“]*“/g, '')) && geht(this.z, L[i].t) && L[i].a.every(a => geht({ ...this.z, l: 0 }, a[0])); if (!L.some((_, i) => ok(i))) return null; const z = L[zieh(this.S, 'kk' + st, L.map((_, i) => i), ok)]; return { t: anrede(z.t, true), a: z.a }; }
  end(k, T = []) {
    if (k === 'hot' && this.S && !this.fertig) return this.haut(T);
    const b = this.b; b.n++; b.trust = Math.min(100, Math.round(this.trust)); if (k === 'stop') { T.push('Du richtest dich auf, lächelst und sagst: „Hier höre ich auf.“ {N} nickt. „Danke, dass du es sagst.“'); b.love += 1; return { text: this.fit(T), mode: 'ende', kind: 'warm', score: .45, after: [] }; }
    b.love = Math.max(0, Math.min(100, b.love + { hot: 16, warm: 7, cold: -4 }[k])); T.push(this.pick(this.P && !this.P.bett ? FADEP[k] : FADE[k])); return { text: this.fit(T), mode: 'ende', kind: k, score: { hot: 1, warm: .6, cold: .2 }[k] * (.7 + this.heat / 333), after: [...(this.P && !this.P.bett && k === 'hot' ? [this.tx(this.pick(NACHP))] : []), (this.frei = 1, this.tx(this.pick(AFTER[k])))] };
  }
}
