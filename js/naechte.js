// Begegnungen mit eigenem Aufbau: kein Ablauf nach Schema, sondern eine Nacht mit eigener Idee. Drei Schritte, danach nimmt die Szene ihren Lauf und blendet ab.
// Schritt: [Text, [[Antwort, Reaktion, Knistern, Vertrauen, [[Nachsatz, Reaktion, Knistern, Vertrauen]…]?]…]]. Alle erwachsen, alles freiwillig.
export const NAECHTE = [
  { id: 'aufzug', o: 'salon zimmer bar team', k: [
    ['Der Aufzug bleibt zwischen vier und fünf stehen. Das Licht wird rot. {N} steht in der anderen Ecke und sieht auf die Anzeige, dann auf dich. „Wie lange dauert so etwas?“', [
      ['„Eine halbe Stunde. Wenn wir Glück haben, länger.“', '{Er} lächelt langsam, mit einer Ruhe, die nichts Beruhigendes hat. „Dann habe ich heute Glück.“', 13, 2],
      ['„Angst?“', '„Ja“, sagt {er}. „Aber nicht vor dem Aufzug.“', 11, 5],
      ['Den Notruf drücken, dann die Jacke ausziehen und auf den Boden legen', 'Ihr setzt euch darauf, Schulter an Schulter. Es wäre Platz gewesen für mehr Abstand.', 7, 9]]],
    ['Es wird warm. {N} öffnet einen Knopf und fächelt sich Luft zu. „Reden wir“, sagt {er} heiser. „Bevor ich auf Ideen komme.“', [
      ['„Erzähl mir von den Ideen.“', '{N} sagt dir nur einen einzigen Satz, direkt ins Ohr. Danach ist es im Aufzug noch wärmer.', 15, 2, [['„Das ist hier verboten.“', '„Steht nirgends“, sagt {er}. Ihr lest gemeinsam das Schild. Nur die Personenzahl ist geregelt.', 11, 4], ['Nichts sagen, nur näher rücken', 'Zwei Etagen über euch streitet jemand mit einem Motor. Hier unten streitet niemand mehr.', 13, 3]]],
      ['„Dann rede. Irgendetwas. Deine Stimme reicht mir.“', '{Er} liest dir die Wartungsplakette vor. Langsam. Mit Pausen. Es ist das Unanständigste, was du je über Tragseile gehört hast.', 14, 5],
      ['Den Kopf an die Wand lehnen und die Augen schließen', 'Eine Fingerspitze fährt über deine Stirn, die Nase hinunter und hält auf der Unterlippe an. „Nur gucken, ob du noch da bist.“', 10, 8]]],
    ['Ein Ruck. Das Licht springt an, der Aufzug fährt wieder. {N} hat die Hand schon am Halteknopf. „Eine Etage noch“, flüstert {er}. „Soll ich noch einmal anhalten? Sag Ja oder Nein, ich halte mich an beides.“', [
      ['„Ja.“', 'Der Knopf rastet ein. Irgendwo klingelt es, ganz weit weg, und niemand geht hin.', 17, 6],
      ['„Nicht hier. Mein Zimmer hat eine Tür, die zugeht.“', '„Vernünftig“, sagt {er} und küsst dich trotzdem schon einmal zur Probe.', 13, 9],
      ['{Seine} Hand vom Knopf nehmen und festhalten', 'Die Tür geht auf. Davor wartet ein älterer Herr und sieht euch an. „Ich nehme den nächsten“, sagt der ältere Herr und hebt die Zeitung vors Gesicht.', 9, 10]]]] },
  { id: 'telefon', o: 'zimmer team salon', k: [
    ['Kurz nach Mitternacht klingelt dein Haustelefon. „Ich bin es, aus Zimmer acht“, sagt {N}. Die Stimme klingt tiefer als am Tag. „Ich kann nicht schlafen. Und ich habe beschlossen, dass das deine Schuld ist.“', [
      ['„Beschreib mir das Problem. Ausführlich.“', 'Leises Lachen, Stoff raschelt. „Das Problem hat eine Stimme und besitzt das Haus.“', 13, 3],
      ['„Soll ich Tee hochschicken?“', '„Untersteh dich, jemanden zu schicken“, sagt {er}.', 10, 5],
      ['Schweigen und hörbar atmen', 'Am anderen Ende wird auch geatmet. Es ist das teuerste Schweigen, das je durch diese Leitung ging.', 14, 1]]],
    ['„Leg nicht auf“, sagt {N}. „Mach das Licht aus. Und dann sagst du mir, was du tun würdest, wenn der Flur nicht zwischen uns läge.“', [
      ['Es sagen, langsam, einen Satz nach dem anderen', 'Beim dritten Satz hörst du, wie etwas zu Boden fällt. „Das war nur der Hörer“, sagt {er} atemlos. „Fast.“', 16, 3, [['„Soll ich aufhören?“', '„Wenn du jetzt aufhörst“, sagt {er}, „kündige ich dir die Freundschaft. Und das Zimmer.“', 12, 5], ['„Jetzt du.“', '{Er} braucht dafür keine drei Sätze. Einer genügt. Du sitzt danach sehr aufrecht im Bett.', 15, 3]]],
      ['„Ich würde anklopfen. Und warten, bis du Ja sagst.“', 'Eine lange Pause. „Du weißt gar nicht“, sagt {er} leise, „wie gut das klingt.“', 10, 13],
      ['„Erst du. Ich höre zu.“', '{Er} erzählt dir von einem Hemd. Deinem. Und von den Knöpfen, von oben nach unten, einem nach dem anderen.', 15, 4]]],
    ['„Es sind einunddreißig Schritte bis zu dir“, sagt {N}. „Ich habe sie gezählt. Heute Nachmittag. Aus rein beruflichem Interesse.“', [
      ['„Dann zähl laut.“', '„Eins“, sagt {N} im Hörer. Eine Tür geht. „Zwei.“ Bei neunundzwanzig hörst du {seine} Stimme zweimal, einmal am Ohr und einmal vor deiner Tür.', 18, 6],
      ['„Ich komme dir entgegen.“', 'Ihr trefft euch bei Schritt fünfzehn, barfuß, zwischen zwei Notleuchten. Ihr vergesst beide aufzulegen.', 15, 10],
      ['„Bleib liegen. Ich will dich so weiterhören.“', 'Ihr redet, bis jedes Wort nur noch geflüstert ist. „Darf ich jetzt doch kommen?“, fragt {N} irgendwann. Du machst schon die Tür auf.', 12, 12]]]] },
  { id: 'karten', o: 'salon bar zimmer', k: [
    ['{N} mischt Karten, schnell und ohne hinzusehen. „Wir spielen. Aber nicht um Geld, davon hast du zu viel. Jede verlorene Runde kostet eine Antwort oder einen Handgriff. Der andere wählt, du darfst immer passen.“', [
      ['„Und wenn ich absichtlich verliere?“', '„Dann“, sagt {er} und legt dir die erste Karte hin, „hast du das Spiel verstanden.“', 14, 3],
      ['„Du betrügst doch.“', '„Selbstverständlich“, sagt {er} sanft. „Frag mich nur, zu wessen Gunsten.“', 11, 4],
      ['Abheben, tief in die Augen sehen, Karo-Dame ziehen', '„Oho“, macht {N}. Ab jetzt wird nicht mehr über das Wetter gesprochen.', 10, 3]]],
    ['Du verlierst. {N} lehnt sich zurück und lässt sich Zeit mit der Aufgabe. „Nimm mir die Uhr ab“, sagt {er} dann, „aber nur mit einer Hand.“', [
      ['Es sehr langsam tun, den Daumen am Puls', 'Der Puls verrät alles, was {sein} Gesicht nicht sagt. Die Uhr ist längst ab. Deine Hand ist noch da.', 16, 3],
      ['„Antwort wäre mir lieber.“', '„Feigling“, sagt {er} zärtlich. „Gut. Woran hast du gerade gedacht? Genau gerade?“ Du sagst es. Die nächste Runde beginnt erst nach einer Weile.', 13, 7],
      ['Es mit den Zähnen versuchen', 'Es klappt nicht. Es dauert aber wunderbar lange, bis ihr das beide zugebt.', 17, 1]]],
    ['Die letzte Karte liegt verdeckt zwischen euch. {N} legt zwei Finger darauf. „Rot, dann gehst du voraus. Schwarz, dann ich. Joker, dann reden wir nicht mehr.“', [
      ['Umdrehen', 'Joker. {N} behauptet, keine Ahnung zu haben, wie der dahin kommt, und lügt dabei bezaubernd schlecht.', 18, 4],
      ['Die Karte liegen lassen und {seine} Hand nehmen', 'Ihr werdet nie erfahren, was es war. Die Putzfrau findet sie am Morgen unter dem Sofa, bei den anderen Sachen.', 15, 8],
      ['„Ich möchte, dass du entscheidest. Ohne Karte.“', '{Er} sieht dich an, sehr ernst, sehr wach. „Dann komm her“, sagt {er}.', 14, 11]]]] },
  { id: 'kueche', o: 'team bar zimmer', k: [
    ['Halb drei, Hotelküche. Nur die Kühlschranktür leuchtet. {N} steht barfuß davor, einen Löffel im Mund und ein Schokoladenmousse in der Hand, das eindeutig jemand anderem gehört. „Du hast nichts gesehen.“', [
      ['„Was bekomme ich für mein Schweigen?“', 'Der Löffel wandert zu dir herüber, voll, ganz langsam, und bleibt kurz vor deinem Mund stehen. „Bitte sagen.“', 15, 2],
      ['„Das ist meins.“', '„Dann sollten wir teilen“, sagt {er}. „Ich habe nur einen Löffel. Tragisch.“', 11, 4],
      ['Wortlos einen zweiten Löffel holen', '{Er} nimmt ihn dir aus der Hand und legt ihn zurück in die Schublade.', 14, 4]]],
    ['„Augen zu“, sagt {N}. „Ich füttere, du rätst. Bei jedem Fehler darf ich näher kommen.“', [
      ['Beim ersten Mal falsch raten', '„Das war Erdbeere“, sagt {er}, jetzt an deinem Hals. „Das weiß jedes Kind.“ „Ich bin nervös“, sagst du. Es stimmt sogar.', 17, 2, [['Noch einmal falsch raten', '„Pfeffer?“, wiederholt {er} fassungslos. „Das war Honig.“ Den Beweis tritt {er} direkt an.', 15, 3], ['Diesmal richtig raten', '„Schade“, murmelt {er}. {Er} kommt trotzdem näher. „Regeln sind zum Dehnen da“, sagt {er}.', 12, 6]]],
      ['„Nur, wenn ich danach dran bin.“', '„Abgemacht.“ {Sein} Atem riecht nach Vanille und schlechten Vorsätzen.', 13, 5],
      ['Die Augen einen Spalt offen lassen', '{Er} merkt es sofort und legt dir die Hand über die Lider. Sie ist kalt vom Eisfach und überhaupt nicht unangenehm.', 12, 4]]],
    ['Irgendwo geht eine Tür. Schritte. {N} zieht dich hinter das Regal mit den Mehlsäcken, Bauch an Bauch, einen Finger auf deinem Mund. Der Nachtportier sucht Kekse. Er sucht sehr gründlich.', [
      ['Den Finger ganz leicht mit den Lippen festhalten', '{N} macht die Augen zu. Der Portier findet die Kekse. Es dauert eine Ewigkeit, und keiner von euch wünscht sich, dass sie kürzer wäre.', 18, 3],
      ['Nicht lachen. Auf keinen Fall lachen.', 'Ihr lacht beide, lautlos, bis euch die Knie weich werden. Danach bleiben sie es.', 12, 10],
      ['Ganz leise ins Ohr: „Zimmer, jetzt.“', '„Und das Mousse?“, haucht {er}. „Nehmen wir mit“, sagst du.', 17, 5]]]] },
  { id: 'regen', o: 'bar salon zimmer team', k: [
    ['Dachterrasse, Wolkenbruch. Alle sind hineingerannt, nur {N} nicht. {Er} steht mitten im Regen, die Arme ausgebreitet, und dreht sich zu dir um. „Kommst du? Oder bist du aus Zucker?“', [
      ['Hinausgehen, so wie du bist', 'In drei Sekunden bist du nass bis auf die Haut. „Na also“, sagt {er}, und der Blick, der folgt, ist trocken nicht zu erklären.', 15, 5],
      ['„Reiner Zucker. Probier.“', '{Er} kommt auf dich zu, und Wasser läuft {ihm} über die Lippen. „Das prüfe ich“, sagt {er}.', 17, 1],
      ['Einen viel zu kleinen Schirm aufspannen', 'Er reicht für anderthalb Personen. Ihr werdet sehr schnell anderthalb Personen.', 10, 9]]],
    ['Unter dem Vordach. {N} zittert ein wenig, nicht nur wegen der Kälte. „Wenn du mich jetzt ansiehst wie vorhin“, sagt {er}, „kann ich für nichts garantieren.“', [
      ['Genau so ansehen', 'Es wird nichts garantiert. Der Regen ist laut genug für zwei, die beide nichts mehr sagen.', 18, 1],
      ['Deine Jacke um {seine} Schultern legen und den Kragen nicht loslassen', '„Du hältst mich fest“, stellt {er} fest. „Ich halte die Jacke fest“, sagst du. Beides stimmt.', 13, 8],
      ['„Wofür würdest du denn gern garantieren?“', '{Er} denkt nach, tropfend. „Dass du morgen lächelst, wenn es irgendwo regnet.“', 11, 12]]],
    ['Drinnen gibt es trockene Bademäntel und einen Kamin. {N} bleibt im Türrahmen stehen, das Haar im Gesicht. „Ich ziehe mich um. Du darfst raten, ob ich die Tür zumache.“', [
      ['„Ich rate nicht. Ich warte hier und hoffe.“', 'Die Tür bleibt einen Spalt offen. Das Licht dahinter geht aus. „Richtig gehofft“, ruft {er}. „Worauf wartest du noch?“', 17, 7],
      ['Dich umdrehen und Holz nachlegen', 'Als du dich wieder umdrehst, sitzt {er} im Bademantel vor dem Feuer und klopft neben sich auf den Teppich.', 11, 12],
      ['„Zu. Du bist der Typ, der gebeten werden will.“', '„Und du“, kommt es durch die geschlossene Tür, „bist der Typ, der gern bittet.“ Pause. „Ich höre.“', 16, 3]]]] },
  { id: 'tanz', o: 'salon bar', k: [
    ['Die Band packt schon ein. {N} legt dem Pianisten einen Schein hin, kommt quer über die leere Tanzfläche und hält dir die Hand hin. Kein Wort. Nur die Hand.', [
      ['Sie nehmen', 'Ein Ruck, und du stehst so nah, dass zwischen euch höchstens noch die Musik passt. Sie macht sich dünn.', 15, 4],
      ['„Ich führe.“', '„Versuch es“, sagt {er} an deinem Ohr. Beim zweiten Takt führt niemand mehr, ihr fallt einfach gemeinsam in dieselbe Richtung.', 14, 3],
      ['„Ich kann das nicht.“', '„Stell dich auf meine Füße.“ {Er} meint es ernst. Es geht besser, als es sollte.', 8, 12]]],
    ['Der Pianist wird langsamer. {Seine} Hand liegt tief auf deinem Rücken, warm durch den Stoff. „Merkst du das?“, fragt {N}. „Wir tanzen gar nicht mehr.“', [
      ['„Seit wann?“', '„Seit der Strophe mit dem Meer.“ Es gab keine Strophe. Es gab nie einen Text.', 13, 6],
      ['Den Kopf an {seinen} Hals legen', 'Du hörst {ihn} schlucken. Dann wandert die Hand noch ein kleines Stück und fragt mit einem leichten Druck, ob sie darf. Du nickst.', 16, 7],
      ['„Dann sollten wir aufhören, so zu tun.“', '{Er} hört auf, so zu tun. Der Pianist spielt vor Schreck eine falsche Note und lässt sie stehen.', 18, 2]]],
    ['Das Licht geht aus, Stuhl für Stuhl. Der Pianist hat sich davongeschlichen. {N} zieht dich hinter den Vorhang der Bühne, wo es nach Staub und altem Samt riecht. „Letzte Zugabe“, sagt {er}.', [
      ['„Ich wünsche mir etwas Langsames.“', '„Sehr langsam“, verspricht {er}. Der Vorhang bewegt sich noch, als schon längst kein Wind mehr da sein kann.', 18, 5],
      ['Zuerst den Vorhang ganz zuziehen', 'Er klemmt. Ihr zieht zu zweit, jeder mit einer Hand. Die anderen beiden Hände sind beschäftigt.', 16, 5],
      ['„Noch ein Tanz. Ohne Musik.“', 'Ihr hört nur eure Schuhe, dann nur noch eine Sorte Schuhe, dann keine mehr.', 14, 10]]]] },
  { id: 'zettel', o: 'team bar salon zimmer', k: [
    ['Mitten im vollen Raum schiebt dir {N} eine Serviette zu, ohne dich anzusehen. Darauf steht: „Wir dürfen nicht reden. Alle hören zu. Antworte schriftlich.“', [
      ['Schreiben: „Du siehst heute aus wie eine sehr gute Ausrede.“', '{N} liest, trinkt einen Schluck, der zu groß ist, und schreibt so fest, dass das Papier reißt.', 14, 3],
      ['Schreiben: „Was hast du unter dem Tisch vor?“', 'Als Antwort kommt keine Serviette. Als Antwort kommt ein Knie.', 16, 1],
      ['Schreiben: „Guten Abend.“', 'Zurück kommt nur ein Wort: „Feigling.“ Darunter ein Herz, durchgestrichen, dann doch wieder nachgezogen.', 8, 9]]],
    ['Die nächste Serviette ist zweimal gefaltet und warm. Darauf steht: „Ich denke seit einer Stunde an eine bestimmte Stelle an deinem Hals. Links. Sag dem Kellner, du möchtest Zitrone, wenn ich weiterschreiben soll.“', [
      ['„Herr Ober? Zitrone, bitte.“', '{N} verschluckt sich. Der Kellner bringt einen ganzen Teller. Es folgen vier Servietten, und du musst beim Lesen das Gesicht in die Hand stützen.', 18, 3],
      ['Dich langsam links am Hals kratzen', 'Unter dem Tisch hört man einen Schuh fallen. {N} sieht konzentriert an die Decke.', 17, 2],
      ['Schreiben: „Rechts mag ich lieber.“', 'Auf der nächsten Serviette steht: „Notiert. Danke. Ich mag es, wenn du es mir sagst.“', 11, 11]]],
    ['Auf der letzten Serviette steht: „Ich gehe jetzt. Zähl bis hundert. Du musst nicht kommen.“ {N} steht auf und geht, ohne sich umzudrehen.', [
      ['Bis hundert zählen', 'Du kommst bis einundsechzig.', 17, 5],
      ['Sofort hinterhergehen', '„Das waren keine hundert“, sagt {er} hinter der Tür und hat schon die Hände an deinem Kragen. „Nein“, sagst du.', 19, 2],
      ['Eine eigene Serviette mitnehmen: „Gilt das morgen auch?“', '{Er} liest sie im Flurlicht zweimal. „Morgen auch“, sagt {er}, plötzlich ganz ohne Spiel.', 12, 15]]]] },
  { id: 'schultern', o: 'team zimmer salon', k: [
    ['„Setz dich“, sagt {N}. „Du trägst das ganze Haus auf den Schultern, und zwar auf der linken.“ Dann stehen zwei Hände in deinem Nacken und warten auf Erlaubnis.', [
      ['„Bitte.“', 'Die Daumen finden sofort die Stelle, von der du nicht wusstest, dass sie seit Monaten schreit.', 11, 9],
      ['„Vorsicht, da liegt der Quartalsbericht.“', '„Wo?“ Druck. „Da.“ Der Quartalsbericht löst sich mit einem Geräusch, das du so nicht geplant hattest.', 13, 6],
      ['Den Kopf nach vorn fallen lassen, wortlos', 'Eine Weile spricht nur der Stuhl. {N} summt etwas und weiß es vermutlich nicht.', 10, 10]]],
    ['Die Hände werden langsamer. Aus Medizin wird etwas anderes, und beide merken es im selben Moment. „Soll ich aufhören?“, fragt {N}. {Seine} Stimme ist dunkler geworden.', [
      ['„Wag es nicht.“', 'Ein kurzes, raues Lachen in deinem Nacken. Dann ist da kein Lachen mehr, nur noch der Atem.', 17, 4],
      ['Die Hände festhalten und dich umdrehen', 'Von vorn ist es deutlich gefährlicher. {N} hat keine Ausrede mehr, und du hast keine Schulter mehr, auf die man es schieben könnte.', 16, 6],
      ['„Tauschen wir. Du bist auch müde.“', '{Er} setzt sich, zögernd, wie jemand, um den sich selten jemand kümmert. Nach zwei Minuten lehnt der Kopf an deinem Bauch.', 9, 15]]],
    ['„Das ist jetzt keine Behandlung mehr“, sagt {N} leise. „Nur damit wir beide wissen, was wir hier tun.“', [
      ['„Ich weiß es seit dem Nacken.“', '„Ich schon, seit ich die Hände auf deine Schultern gelegt habe“, sagt {er}. Die Lampe geht aus. Ihr habt beide gleichzeitig nach dem Schalter gegriffen.', 17, 7],
      ['„Sag du es. Laut.“', '{Er} sagt es. Laut, langsam und vollkommen unmissverständlich. Du hättest nie gedacht, dass ein ganzer Satz so eine Wirkung haben kann.', 19, 4],
      ['„Dann hören wir kurz auf und fangen richtig an.“', '{Er} geht zur Tür. Klopft. „Guten Abend. Ich hätte da eine Einladung.“ „Kommen Sie herein“, sagst du.', 13, 13]]]] },
  { id: 'wette', o: 'bar salon team', k: [
    ['„Wette“, sagt {N} und stellt zwei Gläser hin. „Wir sitzen uns gegenüber. Wer zuerst den anderen berührt, verliert.“ {Er} stützt das Kinn auf die Hand. „Ich gewinne so etwas immer.“', [
      ['„Und der Einsatz?“', '„Der Verlierer muss sagen, was er sich gerade wünscht. Und der Gewinner darf überlegen, ob er es erfüllt.“', 14, 3],
      ['„Ich verliere so etwas gern.“', '„Nicht zu früh“, warnt {er}. „Sonst macht es keinen Spaß.“', 15, 2],
      ['Dich zurücklehnen und die Hände hinter den Kopf nehmen', '{Sein} Blick wandert nur für einen Augenblick nach unten, aber du hast es gesehen. „Das war unfair“, sagt {er}.', 14, 2]]],
    ['Zehn Minuten. {N} rührt mit dem Finger im Glas und leckt ihn ab, ohne dich aus den Augen zu lassen. „Heiß hier“, sagt {er} harmlos.', [
      ['Dich vorbeugen, bis nur noch ein Fingerbreit fehlt', 'Ihr teilt euch dieselbe Luft. Niemand berührt niemanden. Es ist die lauteste Lücke der Stadt.', 18, 2, [['Pusten, ganz leicht, auf {seine} Lippen', '{Er} schließt die Augen. „Das“, sagt {er} rau, „war eine Berührung.“ „Das war Wetter“, sagst du.', 16, 3], ['Flüstern: „Du bist dran.“', '{Er} öffnet den Mund, findet kein Wort und greift nach der Tischkante statt nach dir. Nur knapp.', 15, 4]]],
      ['Erzählen, was du tätest, wenn du verloren hättest', 'Du erzählst es sachlich, wie einen Dienstplan. Beim zweiten Punkt ist {sein} Glas leer, und {er} hat nichts getrunken.', 17, 3],
      ['„Du hast da etwas. Am Hals. Nein, weiter unten.“', '„Gelogen“, haucht {er} und sucht trotzdem. Sehr langsam. Du siehst aufmerksam zu.', 15, 2]]],
    ['„Ich gebe zu“, sagt {N} mit einer Stimme wie heruntergedrehtes Licht, „ich wollte diese Wette noch nie so ungern gewinnen.“', [
      ['Absichtlich verlieren', 'Deine Hand liegt auf {seiner}. „Endlich“, sagt {N}. Du wolltest gerade dasselbe sagen.', 17, 7],
      ['„Unentschieden? Auf drei.“', 'Eins. Bei zwei sind beide schon disqualifiziert.', 19, 5],
      ['„Sag mir, was du dir wünschst. Verlieren musst du dafür nicht.“', '{Er} sagt es. Es ist zärtlicher, als das Spiel vermuten ließ.', 11, 15]]]] },
  { id: 'museum', o: 'zimmer salon', k: [
    ['{N} hat einen Schlüssel, den {er} nicht haben dürfte. Eine Viertelstunde später steht ihr im dunklen Museum vor einem riesigen Gemälde. „Mach die Taschenlampe aus“, sagt {er}. „Und jetzt beschreib es mir.“', [
      ['Das Bild beschreiben, wie es vielleicht aussieht', '„Zwei Leute“, sagst du. „Sie sollten nicht hier sein.“ {N} steht jetzt dicht hinter dir. „Und dann?“', 13, 5],
      ['Stattdessen {N} beschreiben', 'Du brauchst kein Licht dafür. Beim Mund angekommen, wirst du unterbrochen. Vom Mund.', 18, 2],
      ['„Ich sehe nichts.“', '„Dann benutz die Hände“, sagt {er}. „Nicht am Bild.“', 15, 3]]],
    ['Der Wachmann dreht seine Runde. Ihr steht reglos zwischen den Statuen, ein Paar unter Paaren. Der Lichtkegel streift {sein} Gesicht. {Er} zwinkert nicht. Fast nicht.', [
      ['Eine besonders kunstvolle Pose einnehmen', 'Der Wachmann bleibt stehen. „Die ist neu“, murmelt der Wachmann und geht weiter. {N} bebt vor unterdrücktem Lachen an deiner Brust.', 11, 9],
      ['In der Pose bleiben und {ihm} etwas ins Ohr hauchen', 'Marmor wird nicht rot. {N} schon.', 17, 3],
      ['{Seine} Hand suchen, im Dunkeln', 'Sie war schon unterwegs. Ihr trefft euch auf halber Strecke, irgendwo zwischen Antike und Notausgang.', 11, 11]]],
    ['Auf der Rückfahrt hält {N} an einer roten Ampel. Sie wird grün. {Er} fährt nicht. „Ich habe heute Nacht schon einmal eingebrochen“, sagt {er} und sieht geradeaus. „Ich finde, beim zweiten Mal sollte man eingeladen werden.“', [
      ['„Du bist eingeladen.“', 'Hinter euch hupt jemand. {N} fährt los, eine Hand am Lenkrad, eine in deiner. Trotzdem kommt ihr heil an.', 16, 9],
      ['„Rechts abbiegen. Dann Treppe. Dann links.“', '„Und dann?“ „Dann zeige ich dir etwas ohne Taschenlampe.“', 18, 3],
      ['„Noch einmal um den Block. Ich will das hier noch kurz behalten.“', '{Er} fährt noch dreimal um den Block. Beim dritten Mal parkt {er} einfach.', 10, 14]]]] },
];
// Reihenfolgen der klassischen Abschnitte: 0 Blicke, 1 Worte, 2 Wünsche, 3 Nähe, 4 Verführung
// Die Nähe nimmt nur zu: Ein Abend, der schon bei Küssen war, fällt nicht auf erste Blicke zurück
export const WEGE_N = [[0, 1, 2, 3, 4], [1, 2, 3, 4], [1, 1, 2, 4], [0, 1, 2, 3], [0, 2, 3, 4], [0, 1, 1, 3, 4], [2, 2, 3, 4], [0, 1, 3, 4]];
// Übergang von der Idee der Nacht zum Ende
export const DANN = ['Inzwischen ist eine Zimmertür hinter euch zu. Spielregeln braucht ihr keine mehr.', 'Ihr seid allein im Zimmer. Ab hier läuft die Zeit anders. Langsamer. Und viel zu schnell.', 'Die Zimmertür ist zu, und ihr sagt eine Weile nichts. Euch fehlen nicht die Worte. Ihr braucht sie nur gerade nicht.', 'Im Zimmer brennt nur eine Lampe. Ihr merkt, dass ihr beide dasselbe denkt. Man sieht es an den Händen.', 'Ihr habt ein Zimmer, ein Bett und keinen Termin mehr bis zum Frühstück.', 'Hinter euch fällt die Zimmertür ins Schloss. {N} sieht dich an, und zum ersten Mal in dieser Nacht macht keiner von euch einen Witz.'];
