// Regie: gibt jedem Gespräch einen eigenen Aufbau. Vor, in und nach dem eigentlichen Thema passieren kleine Szenen, die keinem festen Muster folgen.
// Ein Gedächtnis (S.regie) sorgt dafür, dass sich weder die Abfolge noch die Szene in nächster Zeit wiederholt.
import { fresh } from './frisch.js';
import { zieh } from './verlauf.js';
import { EIGEN, ANDERS, MUSTER } from './einschub.js';
import { wesen, MOMENT } from './wesen.js';
// [Id, Art, Für wen, Miene, [Texte], [[Antwort, Reaktion, Wirkung, Miene, [[Nachsatz, Reaktion, Wirkung, Miene]…]?]…]]
// Art: vor Anfang, stoer Störung, ort Ortswechsel, tausch die Figur fragt dich, still Schweigen, spiel, erz Erzählung, ab an der Tür. Für wen: * alle, g Geschäft, t Team, l locker (auch Flirt)
export const STUECKE = [
  ['v_glas', 'vor', '*', 'ruhig', ['Du siehst {N} zuerst durch die Glastür. {Er} übt gerade einen Satz, lautlos, mit Handbewegung. Dann bemerkt {er} dich.'], [
    ['Anklopfen, obwohl es deine Tür ist', '„Herein“, sagt {N} automatisch. Ihr braucht beide einen Moment.', 6, 'froh'],
    ['„Lassen Sie mich nicht warten. Den Satz, bitte.“', '{N} sagt ihn. Er ist gut. Er passt nur überhaupt nicht zum Thema.', 5, 'laecheln'],
    ['So tun, als hättest du nichts gesehen', '{N} ist sichtlich erleichtert und merkt sich, dass du so etwas kannst.', 7, 'warm']]],
  ['v_regen', 'vor', '*', 'muede', ['Draußen schüttet es. {N} steht tropfend auf deinem Teppich und sieht aus wie jemand, der drei Tage für diese Frisur gebraucht hat.'], [
    ['Ein Handtuch holen, bevor irgendjemand etwas sagt', '{N} trocknet sich ab, sehr gründlich, und lächelt dabei aus dem Handtuch heraus. „So fängt selten ein Termin an.“', 9, 'warm'],
    ['„Sie haben den Garten mitgebracht.“', '„Nur die feuchten Teile“, sagt {N} und stellt die Schuhe ordentlich neben die Heizung.', 5, 'froh'],
    ['Auf die Pfütze schauen', '{N} schaut auch auf die Pfütze. „Die gehört jetzt Ihnen.“', -2, 'skeptisch']]],
  ['v_streit', 'vor', '*', 'sauer', ['{N} telefoniert noch und kehrt dir dabei den Rücken zu. „Nein, und wenn er keine findet, dann soll er eben ohne Hose heiraten!“ {Er} legt auf und atmet lange aus. „Entschuldigung. Wo waren wir stehen geblieben?“'], [
    ['„Bei der Hose.“', 'Aus {N} bricht ein Lachen heraus, das {er} offenbar seit heute früh mit sich herumträgt.', 9, 'froh'],
    ['Wortlos ein Glas Wasser hinstellen', '{N} trinkt es in einem Zug leer. „Danke. Jetzt bin ich wieder ein Mensch.“', 7, 'warm'],
    ['„Wir hatten noch gar nicht angefangen.“', '„Umso besser“, sagt {N}. „Dann kann noch nichts schiefgegangen sein.“', 3, 'ruhig']]],
  ['v_platz', 'vor', 'gl', 'laecheln', ['Als du hereinkommst, sitzt {N} bereits. Auf deinem Stuhl. Die Hände liegen auf deiner Schreibtischplatte, als wären sie dort aufgewachsen.'], [
    ['Dich auf den Besucherstuhl setzen. „Was kann ich für Sie tun, Chef?“', '„Erst einmal mehr Urlaub“, entscheidet {N} streng und rutscht dann doch hinüber. Das Eis ist gebrochen, ehe es da war.', 9, 'froh'],
    ['Stehen bleiben und warten', 'Es dauert vier Sekunden. Dann steht {N} auf und klopft das Kissen zurecht. „Man wird ja noch probesitzen dürfen.“', 2, 'skeptisch'],
    ['Dich auf die Tischkante setzen, sehr nah', '{N} sieht zu dir hoch und verliert kurz den Faden, den {er} noch gar nicht aufgenommen hatte.', 6, 'flirt']]],
  ['v_kein', 'vor', '*', 'ernst', ['„Kein Kaffee, kein Wetter, keine Höflichkeiten“, sagt {N} schon in der Tür. „Ich bin heute ungeduldig. Fangen Sie bitte mit dem Schwierigen an.“'], [
    ['„Gut. Dann sage ich Ihnen gleich, was mir Sorgen macht.“', 'Du sagst es in zwei Sätzen. {N} nickt dreimal. „Danke. Das war mehr als in den letzten fünf Terminen zusammen.“', 9, 'warm'],
    ['„Das Schwierige sind meistens die Leute, die keinen Kaffee wollen.“', 'Ein Mundwinkel zuckt. „Gut. Einen. Schwarz.“', 5, 'laecheln'],
    ['„Eins nach dem anderen.“', '{N} trommelt mit den Fingern auf die Armlehne. Im Viervierteltakt.', -3, 'skeptisch']]],
  ['v_falsch', 'vor', 'gl', 'staunen', ['{N} hört nur deine Schritte und schaut gar nicht erst auf. „Sind Sie der Klavierstimmer? Na endlich.“'], [
    ['Einen Ton anschlagen und wissend nicken', '„Und?“, fragt {N} andächtig. „Verstimmt“, sagst du. „Aber charmant.“ Als sich alles klärt, kann {N} dir nicht mehr böse sein.', 8, 'froh'],
    ['„Ich bin der Mensch, dem das Klavier gehört.“', '{N} wird rot bis zum Haaransatz. „Dann haben Sie mein Beileid.“', 5, 'laecheln'],
    ['„Wir haben gar kein Klavier.“', 'Ihr dreht euch beide um. Da steht eines. Niemand weiß, seit wann.', 6, 'staunen']]],
  ['v_brief', 'vor', '*', 'laecheln', ['Auf deinem Platz liegt ein gefalteter Zettel. {N} sieht betont aus dem Fenster. Darauf steht: „Bevor wir reden: Ich bin nervös. Sagen Sie etwas Normales.“'], [
    ['„Haben Sie heute schon Mittag gegessen?“', '„Wenn man eine Gurke mitzählt, dann ja“, sagt {N} und atmet hörbar aus. „Danke. Genau so normal habe ich es gebraucht.“', 8, 'warm'],
    ['Einen Zettel zurückschreiben: „Ich auch.“', '{N} liest ihn und steckt ihn ein, als wäre er etwas wert.', 10, 'warm'],
    ['„Etwas Normales.“', '{N} starrt dich an, dann das Papier, dann lacht {er} lautlos in die Hand.', 5, 'froh']]],
  ['v_spaet', 'vor', '*', 'skeptisch', ['Du bist elf Minuten zu spät. {N} hat inzwischen aus einem Prospekt einen Papierkranich gefaltet. Und noch einen. Es sind neun.'], [
    ['„Es tut mir leid. Keine Ausrede.“', '{N} schiebt dir den schönsten Kranich zu. „Angenommen.“', 6, 'laecheln'],
    ['„Ich wollte zehn abwarten.“', '„Frech“, sagt {N}, faltet aber den zehnten, ohne hinzusehen.', 5, 'froh'],
    ['Eine lange Geschichte über den Aufzug erzählen', 'Beim zweiten Zwischenstopp knüllt {N} einen Kranich zusammen.', -5, 'sauer']]],
  ['s_kind', 'stoer', '*', 'staunen', ['Die Tür springt auf. Ein Page stellt einen riesigen Blumenstrauß auf den Tisch, genau zwischen euch. Auf der Karte steht nur: „Verzeih mir.“ Kein Name.'], [
    ['„Haben Sie jemandem etwas zu verzeihen?“', '{N} liest die Karte zweimal. „Ungefähr vier Leuten. Das grenzt es nicht ein.“', 6, 'froh'],
    ['Den Strauß zur Seite schieben und weiterreden', '„Sie sind nicht einmal neugierig“, stellt {N} fest. Es klingt halb nach Vorwurf, halb nach Respekt.', 2, 'skeptisch'],
    ['„Nehmen Sie ihn mit. Irgendwer sollte sich heute freuen.“', '{N} hält die Nase in die Pfingstrosen und sagt eine Weile nichts Geschäftliches.', 9, 'warm']]],
  ['s_anruf', 'stoer', '*', 'ernst', ['Das Telefon von {N} vibriert über den Tisch wie ein kleines Tier. „Meine Mutter“, sagt {N} tonlos. „Wenn ich nicht drangehe, kommt sie her.“'], [
    ['„Gehen Sie ran. Ich habe auch eine.“', '„Ja. Nein. Ja, ich esse“, sagt {N} ins Telefon. Danach ist {N} zehn Jahre jünger und deutlich freundlicher.', 9, 'warm'],
    ['„Geben Sie her.“', 'Du redest vier Minuten mit der Mutter. {N} hat jetzt Sonntag Gulasch, und du auch.', 11, 'staunen', [['„Muss ich etwas mitbringen?“', '„Hunger“, sagt {N}. „Und eine sehr gute Ausrede, falls sie nach Enkeln fragt.“', 5, 'froh'], ['„Ich esse kein Fleisch.“', '{N} wird blass. „Das sagen Sie ihr selbst.“', 2, 'staunen']]],
    ['„Wir sind mitten im Gespräch.“', '{N} drückt sie weg. Es dauert keine Minute, bis die Rezeption anruft.', -3, 'traurig']]],
  ['s_alarm', 'stoer', '*', 'staunen', ['Irgendwo schrillt der Rauchmelder. „Es ist nur Toast!“, ruft der Koch von weit her. Dann wird es kurz still. „Es war nur Toast“, ruft der Koch, etwas leiser.'], [
    ['Gemeinsam nachsehen gehen', 'Ihr steht zu zweit vor einem schwarzen Viereck. {N} spricht ein paar würdige Worte. Auf dem Rückweg redet ihr plötzlich ganz anders miteinander.', 8, 'froh'],
    ['Sitzen bleiben. „Das Team schafft das.“', '„So viel Vertrauen hätte ich gern“, sagt {N}. Es riecht nach Vertrauen und ein bisschen nach Kohle.', 5, 'laecheln'],
    ['Aufspringen und losrennen', 'Als du zurückkommst, hat {N} dir eine kleine Zeichnung auf den Block gemalt: ein Toast mit Feuerwehrhelm.', 3, 'warm']]],
  ['s_katze', 'stoer', '*', 'staunen', ['Eine fremde Katze spaziert herein, springt auf den Schreibtisch und setzt sich auf genau das Papier, um das es geht.'], [
    ['„Sie hat gewisse Einwände.“', '„Berechtigte“, sagt {N} und krault der Gegenseite das Kinn.', 7, 'froh'],
    ['Die Katze vorsichtig hochheben', 'Sie macht sich drei Meter lang. {N} kommt dir zu Hilfe, eure Hände treffen sich in sehr viel Fell.', 7, 'laecheln'],
    ['Um die Katze herum einfach weiterreden', 'Ab jetzt spricht {N} jeden zweiten Satz mit der Katze. Sie bekommt die besseren Antworten.', 5, 'warm']]],
  ['s_wette', 'stoer', '*', 'froh', ['Vor dem Fenster versucht jemand, einen Lieferwagen in eine viel zu kleine Lücke zu setzen. {N} unterbricht sich mitten im Satz. „Das schafft er nie.“'], [
    ['„Doch. Fünf Euro.“', 'Der Fahrer schafft es. Beim neunten Mal. {N} zahlt mit einer Verbeugung und einem Schein, der nach Parfüm riecht.', 8, 'froh'],
    ['„Einverstanden. Nie.“', 'Der Fahrer schafft es. Ihr reißt das Fenster auf und applaudiert, und er verbeugt sich.', 7, 'froh'],
    ['Den Vorhang zuziehen', '„Spielverderber“, murmelt {N} und hört dir die nächsten zwei Minuten nur mit einem Ohr zu.', -4, 'skeptisch']]],
  ['o_dach', 'ort', '*', 'ruhig', ['„Hier drin fällt mir nichts Gutes ein“, sagt {N}. „Haben Sie irgendwo Luft?“'], [
    ['Aufs Dach', 'Oben ist die Stadt laut und das Gespräch leise. {N} lehnt sich an den Schornstein. „Hier. Hier kann man ehrlich sein.“', 9, 'warm', [['„Dann fangen Sie an.“', '„Ich hatte mir vorgenommen, Sie nicht zu mögen“, sagt {N}. „Es läuft schlecht.“', 6, 'laecheln'], ['Einfach nebeneinander schauen', 'Vier Minuten Dächer. Auf dem Weg zurück nach unten klingt jeder Satz freundlicher.', 7, 'warm']]],
    ['Durch die Küche nach hinten', '{N} klaut im Vorbeigehen eine Kirsche. Der Hof riecht nach Regen und Knoblauch. „Besser“, sagt {N} mit vollem Mund.', 7, 'froh'],
    ['Das Fenster öffnen', 'Es klemmt. Ihr zieht zu zweit. Es geht auf, und zwar ganz, mit Rahmen.', 6, 'staunen']]],
  ['o_gang', 'ort', '*', 'ruhig', ['„Laufen wir ein Stück?“, fragt {N} und ist schon halb aus der Tür. „Ich denke mit den Füßen.“'], [
    ['Mitgehen und das Tempo {N} überlassen', 'Flur, Treppe, Flur. Bei der dritten Runde grüßt euch das Zimmermädchen mit „Schon wieder“. Es redet sich leichter, wenn man nicht angesehen wird.', 8, 'warm'],
    ['„Einmal um den Block. Wer zuerst müde wird, gibt nach.“', 'Ihr werdet beide nicht müde. Ihr werdet nur ehrlicher.', 7, 'froh'],
    ['„Ich denke am besten im Sitzen.“', '{N} läuft allein im Kreis, um dich herum, wie ein sehr höflicher Hai.', 0, 'laecheln']]],
  ['o_lift', 'ort', '*', 'staunen', ['Ihr wollt nur kurz nach oben. Der Aufzug will nicht. Zwischen zwei Etagen bleibt er stehen und brummt nachdenklich.'], [
    ['„Dann reden wir eben hier.“', 'Auf dem Boden sitzend, Rücken an der Wand. Ohne Tisch dazwischen fällt {N} der vorbereitete Text nicht mehr ein. Zum Glück.', 9, 'warm'],
    ['Den Notruf drücken und einen Witz machen', '„Ich hab’s gehört“, sagt der Hausmeister aus dem Lautsprecher. „Der war nicht gut.“ {N} fand den Witz gut.', 6, 'froh'],
    ['Nervös auf alle Knöpfe drücken', '{N} legt dir ruhig eine Hand auf den Arm. „Atmen.“ Ihr haltet danach in jedem Stockwerk.', 4, 'laecheln']]],
  ['t_warum', 'tausch', '*', 'skeptisch', ['{N} klappt die Unterlagen zu. „Jetzt frage ich. Warum machen Sie das hier eigentlich? Bitte nicht die Antwort für die Zeitung.“'], [
    ['„Weil ich es liebe, wenn abends in allen Fenstern Licht ist.“', '{N} sieht dich eine Weile an, als hätte jemand in dir gerade auch eines angemacht.', 10, 'warm'],
    ['„Weil ich nicht für andere arbeiten kann.“', '„Willkommen im Verein“, sagt {N} trocken und klappt die Unterlagen wieder auf.', 6, 'laecheln'],
    ['„Wegen des Geldes.“', '„Ehrlich.“ {N} nickt langsam. „Dann haben Sie sich bei Hotels aber verrechnet.“', 3, 'skeptisch', [['„Das habe ich inzwischen auch gemerkt.“', 'Ihr lacht beide, und es ist das Lachen von Leuten, die Rechnungen kennen.', 7, 'froh'], ['„Abwarten.“', '„Darauf bin ich gespannt“, sagt {N}. Es klingt fast nach einer Verabredung.', 4, 'laecheln']]]]],
  ['t_fehler', 'tausch', '*', 'ernst', ['„Was war Ihr größter Fehler?“, fragt {N} unvermittelt. „Ich vertraue nur Leuten, die einen haben.“'], [
    ['Den echten erzählen', 'Du erzählst ihn. Er ist unschön. {N} sagt nicht „Das wird schon“, und genau das ist angenehm.', 11, 'warm'],
    ['„Einmal alle Weckrufe auf vier Uhr gestellt.“', '„Alle?“ „Einhundertzwölf.“ {N} muss sich setzen, obwohl {er} schon sitzt.', 8, 'froh'],
    ['„Ich arbeite an einem.“', '„Hm“, macht {N} und schreibt etwas auf, das du nicht lesen darfst.', -2, 'skeptisch']]],
  ['t_drei', 'tausch', '*', 'laecheln', ['„Drei Wörter“, sagt {N}. „So würden Ihre Leute Sie beschreiben. Schnell, nicht nachdenken.“'], [
    ['„Stur. Fair. Hungrig.“', '„In der Reihenfolge?“ „Kommt auf die Uhrzeit an.“ {N} hält das für eine sehr brauchbare Antwort.', 8, 'froh'],
    ['„Fragen Sie sie doch.“', '{N} ruft tatsächlich in den Flur hinaus. Drei Stimmen antworten gleichzeitig. Zwei davon schmeichelhaft.', 9, 'froh'],
    ['Zu lange nachdenken', '„Gründlich, langsam und verdächtig“, sagt {N}. Es sind immerhin auch drei.', 1, 'laecheln']]],
  ['t_seite', 'tausch', 'gl', 'ruhig', ['{N} zieht den Stuhl um den Tisch herum und setzt sich neben dich. „So. Jetzt sehen wir beide dasselbe. Was würden Sie an meiner Stelle tun?“'], [
    ['Ehrlich beide Seiten aufzählen', 'Du redest dir selbst zwei gute Argumente weg. {N} hört das und rückt den Stuhl dafür ein Stück näher an deinen. Mehr Zustimmung geht kaum.', 9, 'warm'],
    ['„Ich würde Ja sagen und mich dann freuen.“', '„Das ist verdächtig kurz“, findet {N}. Aber gelächelt wird trotzdem.', 4, 'laecheln'],
    ['„Ich würde mir einen besseren Stuhl suchen.“', 'Er quietscht wirklich fürchterlich. Ihr tauscht. Jetzt quietschst du.', 6, 'froh']]],
  ['h_pause', 'still', '*', 'ruhig', ['{N} hört auf zu reden. Mitten im Raum steht auf einmal eine Stille, die niemand bestellt hat.'], [
    ['Sie aushalten', 'Zehn Sekunden. Zwanzig. Dann sagt {N} den Satz, um den es eigentlich ging. Er ist viel kleiner als gedacht.', 10, 'warm'],
    ['„Woran denken Sie?“', '„Daran, dass ich zu viel rede“, sagt {N}. „Und daran, dass Sie es gemerkt haben.“', 7, 'laecheln'],
    ['Sie sofort mit Worten zuschütten', 'Du redest über Teppiche. Sehr lange. {N} wird nie erfahren, warum.', -4, 'muede']]],
  ['h_blick', 'still', '*', 'ernst', ['{N} schaut dich nur an. Kein Lächeln, keine Frage. Es ist die Art Blick, mit der man Gemälde auf Echtheit prüft.'], [
    ['Zurückschauen, freundlich', 'Irgendwann blinzelt {N} zuerst. „Gut“, heißt es. „Echt.“', 9, 'laecheln'],
    ['„Und? Ein Original?“', '„Mindestens eine sehr frühe Kopie.“ Da ist es, das Lächeln.', 7, 'froh'],
    ['Wegsehen', 'Auf dem Boden liegt eine Büroklammer. Du kennst sie jetzt gut.', -4, 'skeptisch']]],
  ['p_muenze', 'spiel', '*', 'froh', ['{N} holt eine alte Münze hervor. „Wir spielen um den nächsten ehrlichen Satz. Kopf, Sie. Zahl, ich.“'], [
    ['Werfen', 'Zahl. {N} verzieht das Gesicht. „Also gut. Ich habe gestern zu Hause erzählt, dass ich mich auf das Gespräch mit Ihnen freue.“', 9, 'staunen'],
    ['„Ich sage ihn auch so.“', 'Du sagst ihn. {N} steckt die Münze weg, sie wird nicht mehr gebraucht.', 10, 'warm'],
    ['Die Münze prüfen', 'Zweimal Zahl. „Erwischt“, sagt {N} fröhlich. „Die meisten merken es erst nach Jahren.“', 7, 'froh']]],
  ['p_schere', 'spiel', '*', 'froh', ['„Wir drehen uns im Kreis“, sagt {N} und hält eine Faust hoch. „Schere, Stein, Papier. Wer verliert, gibt in der nächsten Kleinigkeit nach.“'], [
    ['Stein', 'Papier. {N} wickelt deine Faust genüsslich ein und lässt sie eine Sekunde zu spät los.', 6, 'froh'],
    ['Schere', 'Papier. Du gewinnst. {N} verlangt sofort drei Runden, dann fünf.', 7, 'staunen'],
    ['„Ich spiele nie um Kleinigkeiten.“', '„Dann eben um etwas Großes, irgendwann“, sagt {N} und schreibt sich das auf.', 5, 'laecheln']]],
  ['p_raten', 'spiel', 'gl', 'laecheln', ['„Zwei Wahrheiten, eine Lüge“, schlägt {N} vor. „Ich war beim Zirkus. Ich habe Angst vor Tauben. Ich mag Sie überhaupt nicht.“'], [
    ['„Der Zirkus ist gelogen.“', '„Falsch. Vier Sommer, Messerwurf.“ Dann hört {N}, was damit übrig bleibt, und räuspert sich.', 8, 'flirt'],
    ['„Die Tauben.“', 'In diesem Moment landet eine auf dem Fensterbrett. {N} sitzt schneller auf dem Schrank, als jemand lügen kann.', 7, 'staunen'],
    ['„Ich hoffe, der dritte Satz.“', '„Das“, sagt {N} und sieht auf die Papiere, „war zu einfach.“', 9, 'flirt']]],
  ['e_gross', 'erz', '*', 'warm', ['{N} dreht einen Zuckerwürfel zwischen den Fingern. „Meine Großmutter hatte eine Pension. Sechs Zimmer, ein Bad. Wissen Sie, was sie nach jedem Gast getan hat?“'], [
    ['„Das Bett bezogen?“', '„Den Kopf auf das Kissen gelegt. Eine Minute. Um zu hören, ob das Zimmer traurig ist.“ Danach sprecht ihr beide eine Weile leiser.', 8, 'warm', [['„Machen wir das hier auch?“', '„Sie sollten“, sagt {N}. „Zimmer zwölf seufzt.“', 6, 'laecheln'], ['„Ich hätte sie gern gekannt.“', '„Sie hätte Sie sofort arbeiten lassen“, sagt {N}. Es ist ein Kompliment.', 8, 'warm']]],
    ['„Den Aschenbecher gezählt?“', '„Auch“, lacht {N}. „Sie war sentimental, nicht dumm.“', 6, 'froh'],
    ['„Schöne Geschichte. Zurück zum Thema.“', 'Der Zuckerwürfel fällt in die Tasse. „Natürlich“, sagt {N}. „Das Thema.“', -7, 'traurig']]],
  ['e_dieb', 'erz', '*', 'froh', ['„Kennen Sie den Mann mit den siebzehn Bademänteln?“, fragt {N} und rückt näher. „Er hat sie übereinander angezogen. Im August.“'], [
    ['„Wie weit ist er gekommen?“', '„Bis zur Drehtür.“ {N} macht vor, wie er steckte. Die Rezeption schaut herüber. Es ist euch egal.', 8, 'froh'],
    ['„Bei uns waren es elf Fernbedienungen.“', '„Elf!“ {N} ist beeindruckt. „Und nur drei Fernseher?“ Ihr könntet jetzt stundenlang so weitermachen.', 9, 'froh'],
    ['Höflich lächeln', '{N} erzählt es trotzdem zu Ende. Der Schluss ist nicht für höfliche Leute.', 2, 'laecheln']]],
  ['e_lehre', 'erz', 'tg', 'traurig', ['{N} sieht auf die eigenen Hände. „Mein erster Chef hat mich vor allen Gästen angeschrien. Wegen einer Gabel. Ich denke immer noch an die Gabel.“'], [
    ['„Hier schreit niemand. Auch ich nicht.“', '„Das sagen alle.“ Eine Pause. „Bei Ihnen könnte es stimmen.“', 10, 'warm'],
    ['„Und was ist aus ihm geworden?“', '„Er verkauft jetzt Gabeln“, sagt {N}. „Kein Witz. Ich habe zwölf gekauft.“', 8, 'froh'],
    ['„Lag sie denn falsch?“', '{N} steckt die Hände in die Taschen. „Ja“, heißt es nach einer Weile. „Sie lag falsch.“', -6, 'traurig']]],
  ['e_zug', 'erz', 'gl', 'muede', ['„Ich habe heute Nacht drei Stunden geschlafen“, gesteht {N}. „In einem Zug. An der Schulter von jemandem, den ich nicht kenne.“'], [
    ['„War sie wenigstens bequem?“', '„Kaschmir“, sagt {N} verträumt. „Ich habe mich nicht einmal bedankt. Ich habe nur gesabbert.“', 7, 'froh'],
    ['„Dann machen wir es kurz und gut.“', '„Kurz und gut“, wiederholt {N} dankbar. „Sie sind ein Geschenk.“', 8, 'warm'],
    ['Einen doppelten Espresso bestellen, ohne zu fragen', 'Er kommt. {N} hält die Tasse mit beiden Händen wie einen kleinen Vogel.', 7, 'warm']]],
  ['a_schirm', 'ab', '*', 'laecheln', ['{N} ist schon im Mantel, da bleibt {er} in der Tür stehen. „Eins noch. Das wollte ich eigentlich die ganze Zeit sagen.“'], [
    ['„Nur zu.“', '„Sie haben Schokolade am Kinn. Von Anfang an.“ Die Tür fällt zu, dahinter wird sehr gelacht.', 4, 'froh'],
    ['„Beim nächsten Mal. Dann haben wir einen Grund.“', '{N} schließt den Mund, öffnet ihn, schließt ihn wieder. „Gut gespielt.“', 6, 'laecheln'],
    ['Den vergessenen Schirm hinhalten', '„Den lasse ich immer liegen“, sagt {N}. „Mit Absicht. Jemand muss mich ja zurückholen.“', 5, 'flirt']]],
  ['a_hand', 'ab', '*', 'ruhig', ['Ein Händedruck zum Schluss. {N} lässt nicht sofort los, sondern sieht auf deine Hand. „Kalte Finger. Schlafen Sie genug?“'], [
    ['„Nein.“', '„Ich auch nicht“, sagt {N}. „Die Welt gehört den Müden.“ Und geht.', 6, 'warm'],
    ['„Das Hotel schläft auch nie.“', '„Dann soll wenigstens einer von euch anfangen“, sagt {N} streng.', 5, 'laecheln'],
    ['Die Hand zurückziehen', '{N} nickt nur. Manche Leute reden nicht gern über Finger.', -2, 'ruhig']]],
  ['a_foto', 'ab', '*', 'froh', ['„Moment.“ {N} dreht sich in der Lobby noch einmal um. „Stellen Sie sich mal da hin. Ja, vor das schiefe Bild.“'], [
    ['Dich gerade hinstellen', 'Klick. „Jetzt habe ich einen Beweis“, sagt {N}. Wofür, bleibt offen.', 4, 'laecheln'],
    ['{N} mit ins Bild ziehen', 'Auf dem Foto habt ihr beide die Augen zu und seht trotzdem gut aus.', 7, 'froh'],
    ['Das Bild gerade rücken', '„Schade“, sagt {N}. „Schief hatte es Persönlichkeit.“', 2, 'skeptisch']]],
];
// Abfolgen: Zahl = nach wie vielen deiner Antworten die Szene kommt
const FORMEN = [[], [['vor']], [['mitte', 1]], [['mitte', 2]], [['vor'], ['mitte', 2]], [['mitte', 1], ['mitte', 3]], [['ab']], [['vor'], ['ab']], [['mitte', 2], ['ab']], [['mitte', 3]], [['vor'], ['mitte', 1], ['mitte', 4]], [['mitte', 1], ['ab']]];
// Antworten, die nur zur gerade geschilderten Lage passen: Hier darf keine andere Szene dazwischen
const EIGENE = new Set(['w', 'p', 'klar', 'spiel', 'ueber', 'fk', 'weiter', 'stimmt', 'falsch']);
// Kommt die Figur im ersten Satz gerade erst an, passt keine Vorszene davor (beim Bewerbungsgespräch ersetzt die Vorszene die Ankunft). Ist am Schluss schon jemand gegangen oder Zeit vergangen, passt kein Abschied mehr
const ANKUNFT = /wartet schon|steht mit einem|in der Lobby|am Empfang|Schon wieder Sie|misst dein Büro|salutiert/, SCHLUSS = /Um (elf|vier|Mitternacht)|Am (nächsten|Morgen|Abend)|Tür ins Schloss|Die Tür (fällt|schließt)|Als die Tür|An der Tür|an der Tür|in der Tür|Später|Minuten später|nimmt den Mantel|geht ohne Gruß|vom Likör|Erst auf der Treppe/;
const MITTE = ['stoer', 'ort', 'tausch', 'still', 'spiel', 'erz'], rnd = Math.random;
const merk = (L, x, n) => { L.push(x); while (L.length > n) L.shift(); };
// w: { S, wer: g|t|l, plus(v) }; liefert ein Gespräch mit derselben Bedienung wie D (start, choose)
// Dieselbe Absicht, jedes Mal andere Worte
const umsagen = q => { if (q?.acts) q.acts = q.acts.map(a => { const t = a[1]; if (typeof t !== 'string') return a; let n = ANDERS[t] && fresh(ANDERS[t], rnd); if (!n) for (const [r, V] of MUSTER) { const m = t.match(r); if (m) { n = V[Math.floor(rnd() * V.length)].replaceAll('$1', m[1]); break; } } return n ? [a[0], n, ...a.slice(2)] : a; }); return q; };
export function regie(D, w) {
  const S = w.S, R = S.regie ??= { f: [], s: [], a: [] }, frei = FORMEN.map((_, i) => i).filter(i => !R.f.slice(-7).includes(i)), form = frei[Math.floor(rnd() * frei.length)]; merk(R.f, form, 12);
  const plan = FORMEN[form].map(x => [...x]), eigen = EIGEN[w.eigen]; if (w.nur) plan.length = 0; if (eigen) { for (const p of plan) if (p[0] === 'mitte') p[2] = rnd() < .5; const a = 1 + Math.floor(rnd() * 2); plan.push(['mitte', a, 1]); if (rnd() < .6) plan.push(['mitte', a + 1 + Math.floor(rnd() * 2), 1]); }
  const holen = () => { const k = zieh(S, 'e' + w.eigen, eigen.map(e => e[0])), e = eigen.find(x => x[0] === k); return [e[0], 'eigen', '*', e[1], [e[2]], e[3].slice().sort(() => rnd() - .5)]; }; let n = 0, halt = null, st = null, off = []; const nimm = arten => {
    let L = STUECKE.filter(s => arten.includes(s[1]) && (s[2] === '*' || s[2].includes(w.wer)) && !(R.a.at(-1) === s[1] && arten.length > 1)); const neu = L.filter(s => !R.s.includes(s[0])); if (neu.length) L = neu; const s = fresh(L.map(s => s[0]), rnd), q = STUECKE.find(x => x[0] === s); merk(R.s, s, 22); if (arten.length > 1) merk(R.a, q[1], 3); return q;
  };
  const acts = o => o.map((x, i) => ['regie', x[0], i]), kurz = T => T.filter(Boolean),
    // Was noch beantwortet werden muss, wartet, bis die kleine Szene vorbei ist, und kommt dann erst zur Sprache:
    // eine Frage am Ende oder, wenn die Antworten zu genau dieser Lage gehören (EIGENE), alles nach der ersten Reaktion
    halten = q => { const T = kurz(q.text || []); return q.acts?.some(a => EIGENE.has(a[0])) ? T.slice(1) : /\?“?[^„?]{0,40}$/.test(T.at(-1) || '') ? T.slice(-1) : null; };
  const spiele = (s, vor, q) => { halt = q; vor = kurz(vor); off = vor.length && !q.mode && halten(q) || []; vor = vor.slice(0, vor.length - off.length); st = { o: s[5] }; return { text: kurz([...vor, ...s[4]]), mood: s[3], acts: acts(s[5]) }; };
  const nach = q => { if (!q) return q; if (q.mode === 'ende') { const p = plan.find(p => p[0] === 'ab'); if (p && !SCHLUSS.test(q.text.join(' ')) && q.kind !== 'abbruch' && !q.flirt && q.mood !== 'sauer' && q.mood !== 'traurig') { plan.length = 0; return spiele(nimm(['ab']), q.text.slice(0, 2), q); } return q; } if (q.mode) return q; const i = plan.findIndex(p => p[0] === 'mitte' && p[1] <= n); if (i < 0) return q; if (halten(q) && kurz(q.text).length < 2) return q; const [, , e] = plan.splice(i, 1)[0]; const m = w.p && !w.p.wm && rnd() < .6 && MOMENT[wesen(w.p, S)?.k]; if (m) { w.p.wm = 1; return spiele(['m_' + w.p.w, 'eigen', '*', m[0], [m[1]], m[2].slice().sort(() => rnd() - .5)], q.text, q); } return spiele(e && eigen ? holen() : nimm(MITTE), q.text, q); };
  return new Proxy(D, { get(_, k) {
    if (k === 'form') return form;
    if (k === 'start') return () => { const q = umsagen(D.start()); if (plan[0]?.[0] === 'vor' && !q.mode) { plan.shift(); if (w.wer === 't' && q.text.length > 1 && q.acts[0]?.[0] !== 'weiter') q.text = q.text.slice(1); else if (ANKUNFT.test(q.text.join(' '))) return q; return spiele(nimm(['vor']), [], q); } return q; };
    if (k === 'weiter') return D.weiter && ((...a) => nach(umsagen(D.weiter(...a))));
    if (k === 'choose') return a => {
      if (!st) { n++; return nach(umsagen(D.choose(a))); }
      if (a[0] === 'stop') { const q = halt; st = halt = null; return q.mode === 'ende' ? q : D.choose(a); }
      const x = st.o[a[2]]; w.plus?.(x[2]); if (x[4]) { st = { o: x[4] }; return { text: [x[1]], mood: x[3], acts: acts(x[4]) }; }
      const q = halt; st = halt = null; if (q.mode === 'ende') return { ...q, text: [x[1]], mood: x[3] }; return n ? { ...q, text: [x[1], ...off], mood: x[3] } : { ...q, text: kurz([x[1], ...q.text]) };
    };
    const v = D[k]; return typeof v === 'function' ? v.bind(D) : v;
  }, set(_, k, v) { D[k] = v; return true; } });
}

// ---------- Personalgespräche: kleine Szenen statt immer Satz und Antwort. Gleiche Bauweise, Wirkung auf die Stimmung ----------
export const TEAM = {
  lob: [
    ['laecheln', ['Du findest {N} im Lager, auf einer Kiste, mit einem Käsebrot. „Ich hab Pause!“, kommt es sofort.'], [['„Bleib sitzen. Ich wollte nur sagen, dass du gerade der Grund bist, warum es läuft.“', '{N} kaut sehr langsam weiter, damit niemand sieht, wie sehr das freut.', 9, 'warm', [['Dich daneben auf die zweite Kiste setzen', 'Du bekommst die Hälfte vom Käsebrot. Es ist das beste Personalgespräch des Monats.', 5, 'froh'], ['Gehen, bevor es peinlich wird', 'Hinter dir raschelt Papier, dann ein sehr leises „Ja!“.', 3, 'froh']]], ['„Gute Arbeit gestern.“', '„Welche davon?“, fragt {N}. Du weißt es nicht mehr genau. Ihr lacht.', 5, 'froh']]],
    ['staunen', ['Du liest vor versammelter Mannschaft einen Gästebrief vor. Bei der Stelle „ein Engel mit Augenringen“ schauen alle auf {N}.'], [['Weiterlesen, bis zum Schluss', 'Applaus. {N} verbeugt sich so tief, dass etwas aus der Tasche fällt. Es ist der Generalschlüssel, der seit Tagen gesucht wird.', 10, 'froh'], ['Den Brief überreichen', 'Abends hängt er gerahmt im Spind. Leicht schief, sehr sichtbar.', 9, 'warm']]],
    ['ruhig', ['„Bevor du etwas sagst“, sagt {N}, „ich war’s. Egal was. Ich war’s bestimmt.“'], [['„Stimmt. Du warst es. Und es war großartig.“', 'Es dauert, bis das ankommt. Dann breitet es sich im ganzen Gesicht aus.', 10, 'froh'], ['„Interessant. Erzähl mir mehr.“', 'Du erfährst drei Dinge, von denen du nichts wusstest. Dann lobst du trotzdem.', 6, 'staunen']]],
  ],
  kritik: [
    ['ernst', ['Du legst wortlos ein Handtuch auf den Tisch, auf dem der Abdruck eines Bügeleisens zu sehen ist. {N} betrachtet es lange. „Moderne Kunst?“'], [['„Reden wir darüber, was da los war.“', 'Es waren vier Zimmer gleichzeitig und ein Anruf aus der Schule. Danach redet ihr über den Plan, nicht über das Handtuch.', 4, 'warm'], ['„Das ziehe ich dir ab.“', '„Dann will ich es aber behalten“, sagt {N} kühl und faltet es sauber zusammen.', -9, 'sauer'], ['„Signier es.“', '{N} signiert. Ihr einigt euch, dass die Serie bei Nummer eins endet.', 5, 'froh']]],
    ['skeptisch', ['„Ich weiß, was jetzt kommt“, sagt {N}. „Erst sagst du etwas Nettes, dann das Eigentliche, dann wieder etwas Nettes.“'], [['„Gut. Dann nur das Eigentliche.“', 'Drei Sätze, kein Zucker. {N} nickt. „Das kann ich ändern. Danke, dass du mir die Watte ersparst.“', 3, 'ernst'], ['„Du hast übrigens schöne Schuhe.“', '„Da ist es ja“, stöhnt {N}, muss aber grinsen. Das Eigentliche kommt trotzdem an.', 2, 'laecheln'], ['„Setz dich einfach hin und hör zu.“', '{N} setzt sich und hört zu. Mehr aber auch nicht.', -8, 'sauer']]],
    ['traurig', ['„Der Gast aus der Neun hat recht“, sagt {N}, ehe du den Mund aufmachst. „Ich habe ihn vergessen. Einfach vergessen. Er saß eine Stunde da.“'], [['„Und was machst du morgen anders?“', '{N} zieht einen Zettel aus der Tasche. Es stehen schon fünf Punkte darauf.', 5, 'ruhig'], ['„Hast du dich bei ihm entschuldigt?“', '„Mit Kuchen.“ Der Gast hat inzwischen verlängert.', 6, 'warm'], ['„Das darf nicht passieren.“', '„Weiß ich.“ Der Blick bleibt am Boden. Du hättest es dir sparen können.', -7, 'traurig']]],
  ],
  ziel: [
    ['laecheln', ['{N} hat dir eine Zeichnung mitgebracht: eine Treppe mit fünf Stufen. Auf der obersten steht ein Strichmännchen mit Krone.'], [['Auf die nächste Stufe zeigen: „Was brauchst du dafür?“', '„Einen Kurs und jemanden, der mir glaubt.“ Zumindest das Zweite ist sofort erledigt.', 9, 'warm'], ['„Und wo stehe ich?“', '{N} malt dich dazu. Du hältst die Treppe fest. Sehr zutreffend.', 8, 'froh'], ['„Die Krone ist vergeben.“', '„Das ist doch keine Krone“, sagt {N} spitz. „Das ist eine Kochmütze.“', -3, 'skeptisch']]],
    ['skeptisch', ['„Ziele“, sagt {N}, als hättest du ein verdorbenes Wort benutzt. „Ich will freitags ausschlafen. Ist das ein Ziel?“'], [['„Es ist ein sehr gutes. Was gibst du mir dafür?“', '„Den Sonntag. Den mag sonst keiner.“ Handschlag. Beide halten sich für den Sieger.', 9, 'froh'], ['„Denk größer.“', '„Samstags auch?“, fragt {N} hoffnungsvoll.', 3, 'froh'], ['„Nein.“', '„Dann habe ich keine“, sagt {N}. So ein Satz ist teuer, er wird nur später abgebucht.', -7, 'muede']]],
    ['ernst', ['„Frag mich nicht, wo ich in fünf Jahren bin“, sagt {N}. „Frag mich, was ich nächste Woche besser können will.“'], [['„Was willst du nächste Woche besser können?“', '„Nein sagen, ohne rot zu werden.“ Ihr übt es. Nach dem sechsten Mal klappt es, und zwar gegen dich.', 9, 'froh'], ['„Wo bist du denn in fünf Jahren?“', '„Auf deinem Stuhl.“ {N} lächelt nicht einmal. Du beschließt, den Stuhl im Auge zu behalten.', 4, 'staunen']]],
  ],
  zuhoeren: [
    ['muede', ['{N} hat zwei Stühle auf den Hof gestellt und raucht nicht. „Ich hab vor drei Wochen aufgehört. Ich sitz nur noch hier, weil ich nicht weiß, wohin mit den Händen.“'], [['Dich dazusetzen und auch nicht rauchen', 'Ihr raucht zehn Minuten lang gemeinsam nicht. Am Ende hat {N} dir ein ganzes Leben erzählt.', 11, 'warm'], ['Ein Kartenspiel aus der Tasche ziehen', 'Ab jetzt ist um vier Uhr Karten. {N} betrügt miserabel.', 9, 'froh'], ['„Drei Wochen! Respekt.“', '„Neunzehn Tage“, korrigiert {N}. „Aber danke für die zwei.“', 6, 'laecheln']]],
    ['staunen', ['Im Pausenraum steht {N} vor dem Spiegel und übt Tangoschritte mit einem Besen. „Der führt besser als mein Letzter.“'], [['Den Besen ablösen', 'Ihr schafft vier Takte und einen Stuhl. Das Team klatscht, zwei filmen, niemand verschickt es. Hoffentlich.', 10, 'froh'], ['„Für wen übst du?“', '„Für mich“, sagt {N}. Eine Pause. „Und für jemanden in der Technik.“ Du weißt jetzt mehr, als du wolltest.', 8, 'warm'], ['Leise wieder gehen', 'Der Besen hat es gesehen. {N} auch.', 1, 'laecheln']]],
    ['ernst', ['„Ich habe ein Angebot“, sagt {N} ohne Umweg. „Vom Haus gegenüber. Ich wollte, dass du es von mir hörst.“'], [['„Danke. Was müsste hier anders sein?“', '„Eigentlich nur das“, sagt {N}. „Dass jemand fragt.“ Das Angebot landet im Altpapier.', 12, 'warm'], ['„Mehr zahlen kann ich gerade nicht. Aber ich will, dass du bleibst.“', '{N} rechnet still und kommt offenbar auf eine Zahl, in der kein Euro vorkommt.', 7, 'ernst'], ['„Dann geh doch.“', '„Das merke ich mir“, sagt {N}. Es gibt Sätze, die bleiben länger als das Personal.', -14, 'sauer']]],
  ],
};
export const teamSzene = k => fresh(TEAM[k], rnd);
