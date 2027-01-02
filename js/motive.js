// Erzählungen in Flirts: ein kleines Ereignis, auf das beide später anspielen. Alles bleibt Andeutung, vor dem Sex blendet die Szene ab.
// sx: für wen (f, m, *). k: Stichwort fürs Telefonbuch. e: zwei Szenen [Text, [[Antwort, Reaktion, Knistern]…]]. ruf: der Spieler spielt darauf an.
// echo: es kommt mitten im Geschäft wieder hoch. mo: am Morgen danach. wi: beim Wiedersehen. tl: am Telefon. [Sie|du] richtet sich danach, ob ihr euch duzt.
export const MOTIVE = [
  { id: 'rock', sx: 'f', k: 'der Rock, der zu viel verriet', e: [
    ['{N} öffnet den obersten Knopf ihrer Bluse, dann den zweiten, und lässt dich dabei nicht aus den Augen. Ihr Rock rutscht ein gutes Stück hoch und zeigt jetzt mehr, als er verdeckt. Sie zupft ihn nicht zurecht. Darunter trägt sie nichts, und sie hat gesehen, dass du es begriffen hast.', [
      ['Ihr in die Augen sehen. Nur in die Augen.', '„Respekt“, sagt {N} leise. „Das hält sonst niemand länger als vier Sekunden aus.“ Du schaffst sechs.', 19],
      ['„[Ihr|Dein] Rock hat mir gerade etwas verraten.“', '„Der redet zu viel“, sagt {N}. Sie denkt nicht daran, ihm den Mund zu verbieten.', 20],
      ['Die Jacke ausziehen und ihr über die Knie legen', '„Wie aufmerksam“, sagt {N}. Unter der Jacke schlägt sie ganz langsam die Beine übereinander. „Und wie unvorsichtig.“', 18]]],
    ['„[Sie haben|Du hast] seit zehn Minuten keinen ganzen Satz mehr gesagt“, stellt {N} fest und streicht den Rock glatt. Er bleibt nicht glatt. „Soll ich raten, woran [Sie denken|du denkst]?“', [
      ['„An Textilien. Vor allem an fehlende.“', 'Sie lacht mit zurückgelegtem Kopf. „Heute früh war es mir zu warm dafür“, sagt {N} und sieht dich an. „Und jetzt ist es das schon wieder.“', 20],
      ['„War das Absicht?“', '„Der erste Knopf war Absicht“, sagt {N}. „Der Rock war Glück. Dass ich ihn so gelassen habe, war wieder Absicht.“', 19],
      ['„[Raten Sie|Rate] lieber nicht. Ich werde rot.“', '„[Sie sind|Du bist] es längst“, sagt sie und legt dir zum Beweis den Handrücken an die Wange. Er bleibt dort.', 18]]]],
    ruf: ['„Ich versuche, an Zahlen zu denken. Ich denke an Ihren Rock.“', '„Sie sitzen schon wieder so. Ich kann so nicht rechnen.“'],
    echo: ['{N} beugt sich über die Papiere, und der Rock macht wieder, was er will. Sie bemerkt deinen Blick. „Seite drei“, sagt sie. „Weiter oben.“', '„Augen auf den Vertrag“, sagt {N}, ohne aufzusehen, und zieht den Saum einen Zentimeter tiefer. Einen.'],
    mo: ['Der Rock hängt am Morgen über der Lampe. {N} betrachtet ihn lange. „Der war gestern der Einzige von uns mit einem Plan.“', '{N} sucht barfuß ihre Sachen zusammen und hält inne. „Ein Teil muss ich nicht suchen“, sagt sie zufrieden. „Das hatte ich ja gar nicht an.“'],
    wi: ['{N} trägt heute Hosen. „Reine Vorsicht“, sagt sie. „Beim letzten Mal hat mein Rock die Verhandlung geführt.“', 'Derselbe Rock. {N} sieht, dass du ihn erkennst, und setzt sich so langsam, dass es dafür ein Wort geben müsste. „Und? Raten wir heute wieder?“'],
    tl: ['„Rat mal, was ich heute wieder vergessen habe“, sagt {N} statt Hallo. „Kleiner Hinweis: Der Rock ist derselbe.“'] },
  { id: 'reiss', sx: 'f', k: 'der klemmende Reißverschluss', e: [
    ['{N} dreht dir den Rücken zu und hebt das Haar zur Seite. „Er klemmt“, sagt sie über die Schulter. Der Reißverschluss steht schon zur Hälfte offen. Darunter kommt sehr viel Rücken.', [
      ['Ihn Zahn für Zahn schließen', 'Du brauchst eine halbe Minute für zehn Zentimeter. „[Sie sind|Du bist] gründlich“, will sie sagen. Es wird nur ein Ausatmen.', 19],
      ['„Nach oben oder nach unten?“', 'Eine lange Stille. „Das“, sagt {N}, „hat mich noch niemand gefragt. Das Kleid ist aufgeregt. Ich übrigens auch.“', 21],
      ['Kurz pusten, wo der Verschluss endet', 'Die Gänsehaut läuft von dort bis in den Nacken. „Unfair“, sagt sie heiser und bleibt genau so stehen.', 20]]],
    ['Der Reißverschluss gibt mit einem leisen Geräusch wieder nach. Diesmal hat ihn niemand berührt. {N} hält das Kleid mit einer Hand vor der Brust fest und sieht dich an. „Das [waren nicht Sie|warst nicht du].“', [
      ['„Nein. Aber ich habe es mir gewünscht.“', '„Dann [wünschen Sie|wünschst du] gefährlich gut“, sagt {N}. Ihre Hand rührt sich nicht. Ihre Augen schon.', 20],
      ['„[Halten Sie|Halt] es gut fest. Ich bin auch nur ein Mensch.“', '„Ich halte“, sagt sie. „Ich halte. Noch halte ich.“', 19],
      ['Hinter sie treten und den Stoff für sie halten', 'Sie lehnt sich zurück, bis ihre Schulterblätter dich berühren, und lässt los. Nicht das Kleid. Den ganzen Tag.', 21]]]],
    ruf: ['„Hält der Reißverschluss noch? Ich frage rein geschäftlich.“', '„Drehen Sie sich lieber nicht um. Ich würde alles unterschreiben.“'],
    echo: ['Es macht leise ratsch. {N} erstarrt. „Weiterlesen“, sagt sie würdevoll und lehnt sich fest an die Stuhllehne.', '{N} greift sich zum dritten Mal prüfend in den Rücken. „Er hält“, sagt sie. Es klingt nicht nur erleichtert.'],
    mo: ['„Er geht nicht mehr zu“, sagt {N} am Morgen vor dem Spiegel. „Du hast ihn kaputtgemacht.“ „Du hast gesagt, ich soll.“ „Das stimmt“, sagt sie und bindet sich dein Hemd um.'],
    wi: ['{N} dreht sich zur Begrüßung einmal um sich selbst. Das Kleid hat diesmal Knöpfe, vierzehn, den ganzen Rücken hinunter. „Ich habe dazugelernt. Du hoffentlich nicht.“'],
    tl: ['„Ich stehe vor dem Schrank“, sagt {N}. „Der mit dem Reißverschluss ist repariert. Ich finde das schade.“'] },
  { id: 'strumpf', sx: 'f', k: 'die Laufmasche', e: [
    ['„Mist“, sagt {N} und stellt den Fuß auf die Stuhlkante. Eine Laufmasche wandert vom Knöchel die Wade hinauf, übers Knie und weiter. Ihr Finger fährt ihr langsam nach, bis unter den Saum, wo ein Strumpfband zum Vorschein kommt und wieder verschwindet.', [
      ['„Wo hört sie auf?“', '„Weiter oben, als [Ihnen|dir] guttut“, sagt {N}. Der Fuß bleibt auf dem Stuhl.', 21],
      ['Den Blick ans Fenster heften und Tauben zählen', '„Wie viele?“, fragt sie. „Sieben“, sagst du. „Es sind drei“, sagt {N} und lächelt in ihr Knie.', 18],
      ['„Den anderen sollte man der Gerechtigkeit halber auch opfern.“', 'Sie streift beide ab, einen nach dem anderen, und lässt sie auf den Tisch fallen wie Karten. Dann sieht sie dich an, als wärst du jetzt am Zug.', 20]]],
    ['Inzwischen hat {N} den kaputten Strumpf ausgezogen. Sie zieht ihn durch die Finger und legt ihn dir über die Schulter. „Als Pfand“, sagt sie. „[Sie bekommen|Du bekommst] ihn nur los, wenn [Sie|du] ihn mir wieder [anziehen|anziehst].“', [
      ['„Ich ziehe niemandem etwas an. Das liegt mir nicht.“', '„Das habe ich gehofft“, sagt {N}.', 20],
      ['„Dann bitte den Fuß.“', 'Sie gibt ihn dir. Zentimeter um Zentimeter, und am Knie sagt sie: „Ab hier kann ich allein.“ Und dann: „Ich könnte.“', 21],
      ['Ihn einstecken. „Das Pfand behalte ich.“', '„Damit habe ich einen Grund, [Sie|dich] zu verklagen“, sagt sie. „Persönlich. Abends.“', 19]]]],
    ruf: ['„Ich habe noch etwas von Ihnen. Es ist aus Seide.“', '„Die Laufmasche. Ich muss wissen, wie die Geschichte ausgeht.“'],
    echo: ['Unter dem Tisch berührt ein nackter Fuß dein Schienbein. „Entschuldigung“, sagt {N} und blättert um. Der Fuß entschuldigt sich nicht.', '{N} nimmt den Strumpf vom Vertrag, faltet ihn und legt ihn auf deine Seite. „Anlage eins“, sagt sie.'],
    mo: ['Ein Strumpf hängt am Fenstergriff wie eine kleine Fahne. „Wir haben kapituliert“, stellt {N} fest. „Beide.“'],
    wi: ['{N} legt dir ein kleines Päckchen hin. Darin liegt ein einzelner Strumpf. „Der zweite“, sagt sie. „Ein Pfand allein ist einsam.“'],
    tl: ['„Du hast noch etwas, das mir gehört“, sagt {N}. „Ich friere. Einseitig.“'] },
  { id: 'nadel', sx: 'f', k: 'die drei Haarnadeln', e: [
    ['{N} zieht eine Nadel aus dem Haar und legt sie auf den Tisch. Dann die zweite. Bei der dritten fällt alles herunter, über die Schultern, bis in den Ausschnitt, an dem der oberste Knopf fehlt. „So“, sagt sie. „Jetzt sind die Bürostunden vorbei.“', [
      ['Die drei Nadeln nebeneinanderlegen', '„Ordentlich“, sagt sie. „Das legt sich.“ Und schiebt sie mit einem Finger wieder durcheinander.', 18],
      ['„Der Knopf fehlt schon den ganzen Abend. Ich wollte es nur nicht als Erstes sagen.“', '„Er fehlt nicht“, sagt {N} und hält ihn hoch. „Ich habe ihn abgedreht. Vor einer Stunde. Aus Nervosität.“', 21],
      ['Eine Strähne von ihrem Hals nehmen', 'Darunter klopft es sehr schnell. Du sagst nichts, und sie sagt nichts, und die Strähne fällt wieder genau dorthin zurück.', 20]]],
    ['{N} dreht das Haar zusammen und sucht nach den Nadeln. Sie findet zwei. „Die dritte?“ Sie beugt sich über den Tisch, das Haar fällt ihr ins Gesicht, und an der Bluse macht sich der fehlende Knopf bemerkbar.', [
      ['„In meiner Tasche. Ich gebe sie nicht her.“', '„Dann muss ich so bleiben“, sagt sie. Dicht vor dir. Mit offenem Haar und offenem Blick.', 21],
      ['Das Haar für sie hochhalten', 'Du hältst, sie steckt. Es hält genau so lange, bis sie den Kopf zu dir dreht.', 19],
      ['„Ich suche lieber nicht mit. Ich weiß, wo ich landen würde.“', '„Wo denn?“, fragt {N}, und es ist die unschuldigste Frage, die je in diesem Raum gestellt wurde.', 20]]]],
    ruf: ['„Mir fehlt eine Haarnadel in der Rechnung.“', '„Lassen Sie das Haar offen. Sonst glaube ich wieder an das Geschäft.“'],
    echo: ['{N} schiebt sich das Haar hinters Ohr und verliert die Zeile. „Noch einmal ab ‚Kaution‘“, bittet sie.', 'Beim Umblättern fällt eine Haarnadel aus den Unterlagen. Ihr seht sie beide an und redet sehr sachlich weiter.'],
    mo: ['Unter dem Kopfkissen liegen am Morgen elf Haarnadeln. „Ich hatte nur drei“, sagt {N} und sieht dich streng an. Es klärt sich nie.'],
    wi: ['{N} trägt das Haar hochgesteckt, sehr korrekt. Sie beugt den Kopf zu dir. „Drei Stück“, sagt sie. „Du weißt ja, in welcher Reihenfolge.“'],
    tl: ['„Ich habe gerade eine Nadel aus dem Haar gezogen“, sagt {N}. „Nur, damit du weißt, wie spät es bei mir ist.“'] },
  { id: 'wein', sx: 'f', k: 'der Wein auf der Bluse', e: [
    ['Das Glas kippt. Der Wein läuft über den Tisch und sehr zielsicher auf ihre Bluse. {N} sieht an sich hinunter. Der Stoff klebt und gibt mehr preis, als er sollte. „Tja“, sagt sie. „Die muss dann wohl aus.“ Ihre Finger sind schon beim dritten Knopf.', [
      ['„Ich habe ein frisches Hemd dabei.“', '„Eins?“, fragt sie. „Und was [tragen Sie|trägst du] dann?“', 20],
      ['Dich umdrehen und Salz holen', 'Hinter dir raschelt es. Als du dich wieder umdrehst, trägt sie dein Jackett. Die Bluse trägt der Stuhl.', 21],
      ['„Es war ein guter Jahrgang.“', '„Schade darum“, sagt {N} und tupft sich einen Tropfen vom Schlüsselbein. Dann leckt sie sich den Finger ab. „Stimmt.“', 20]]],
    ['{N} trägt inzwischen dein Jackett, und es ist ihr zu groß. Es rutscht von der einen Schulter, sie zieht es hoch, es rutscht von der anderen. „[Sie sehen|Du siehst] mich an, als wäre ich eine offene Rechnung“, sagt sie.', [
      ['„Ich überlege, ob ich das Jackett zurückverlange.“', '„Sofort?“, fragt sie. Ihre Hand liegt am einzigen Knopf. „Das müssten wir genauer besprechen.“', 21],
      ['„Es steht [Ihnen|dir] besser als mir.“', '„Es riecht nach [Ihnen|dir]“, sagt sie und schlägt den Kragen hoch bis zur Nase. „Ich gebe es nicht mehr her.“', 19],
      ['Den Ärmel für sie hochkrempeln, sehr sorgfältig', 'Drei Falten, vier. Beim zweiten Ärmel hat sie aufgehört, so zu tun, als sähe sie auf deine Hände.', 20]]]],
    ruf: ['„Mein Jackett hat es gut. Ich beneide es seit einer halben Stunde.“', '„Wollen wir noch einmal etwas verschütten?“'],
    echo: ['{N} schiebt mit dem viel zu langen Ärmel die Papiere zu dir. Das Jackett nutzt die Gelegenheit und rutscht. „Lesen“, sagt sie.', 'Auf der Bluse über dem Stuhl trocknet der Fleck in Herzform. Keiner von euch erwähnt es.'],
    mo: ['Die Bluse ist nicht zu retten. {N} hängt sie trotzdem auf. „Die rahme ich“, sagt sie. „Manche Leute hängen Urkunden auf.“'],
    wi: ['{N} bringt eine Flasche mit, denselben Jahrgang, und trägt ausgerechnet Weiß. „Ich lebe gern gefährlich“, sagt sie.'],
    tl: ['„Dein Jackett sitzt hier auf dem Sofa“, sagt {N}. „Wir haben uns nichts mehr zu sagen. Es ist nicht dasselbe.“'] },
  { id: 'schuh', sx: 'f', k: 'der Fuß unter dem Tisch', e: [
    ['Unter dem Tisch fällt ein Schuh um. Kurz darauf berührt ein Fuß dein Knie, ganz ohne Eile. Über dem Tisch rührt {N} in ihrem Kaffee und sieht aus wie eine Nonne. Unter dem Tisch ist der Rock sehr unklösterlich hochgerutscht, damit der Fuß Platz hat.', [
      ['Weiterreden, als wäre nichts', 'Du schaffst zwei Sätze über Fensterrahmen. Beim Wort „Dichtung“ kippt deine Stimme. Sie rührt weiter.', 20],
      ['Den Fuß festhalten', '{N} hört auf zu rühren. „Erwischt“, sagt sie. Sie zieht ihn nicht weg.', 21],
      ['„Es zieht hier ein wenig.“', '„Mir ist ganz warm“, sagt {N} und prüft mit den Zehen, ob das bei dir auch so ist.', 19]]],
    ['Ein Stück Papier segelt vom Tisch. Du bückst dich danach. „[Lassen Sie sich|Lass dir] Zeit“, sagt die Stimme von oben. Als du wieder auftauchst, ist {N} die Ruhe selbst. Nur ihre Ohren sind rot. „Alles gefunden?“', [
      ['„Mehr, als ich gesucht habe.“', '„[Behalten Sie es für sich|Behalt es für dich]“, sagt sie und schiebt den Stuhl ein Stück näher heran.', 21],
      ['Den Schuh auf den Tisch stellen. „Den hier.“', '„Der Prinz musste ihn anprobieren lassen“, sagt {N}. „Ich will nur, dass es nach Vorschrift geht.“', 19],
      ['„Ich habe die Augen zugemacht.“', '„Lüge“, sagt sie entzückt. „Eine sehr höfliche Lüge.“', 20]]]],
    ruf: ['„Mir ist schon wieder etwas unter den Tisch gefallen. Mein Verstand.“', '„Ihr Schuh liegt neben meinem. Die beiden verstehen sich.“'],
    echo: ['„Quadratmeter“, sagt {N} fest. Unter dem Tisch tippt ein Fuß bei jeder Silbe an deine Wade.', 'Es poltert leise unter dem Tisch. „Das war der zweite Schuh“, sagt {N}. „Fahren Sie fort.“'],
    mo: ['Ein Schuh steht vor dem Bett, der andere im Waschbecken. „Ich war gestern sehr zielstrebig“, vermutet {N}.'],
    wi: ['Ihr sitzt kaum, da fällt unter dem Tisch ein Schuh um. {N} rührt in ihrem Kaffee. „Ich weiß gar nicht, was du meinst“, sagt sie, bevor du etwas gesagt hast.'],
    tl: ['„Ich sitze in einer Besprechung“, flüstert {N}. „Der Mann gegenüber hat keine Ahnung, warum ich lächle. Es liegt an den Schuhen.“'] },
  { id: 'traeger', sx: 'f', k: 'der Träger, der nicht hielt', e: [
    ['Der Träger rutscht. {N} schiebt ihn hoch, redet weiter, er rutscht wieder. Beim dritten Mal lässt sie ihn. Das Kleid hängt jetzt nur noch an einer Schulter und an sehr viel gutem Willen.', [
      ['Ihn mit einem Finger hochschieben', 'Der Finger braucht lange für den Weg. Als er oben ist, rutscht der andere Träger. Aus Solidarität.', 21],
      ['„Lassen [Sie|wir] ihn. Er weiß, was er will.“', '„Einer von uns“, sagt {N}. Dann überlegt sie. „Zwei“, korrigiert sie sich.', 20],
      ['„Hält das?“', '„Das hängt davon ab“, sagt sie und atmet sehr tief ein. Es hält. Knapp.', 19]]],
    ['{N} beugt sich vor, um dir etwas ins Ohr zu sagen, und fasst sich im letzten Moment ans Dekolleté. „Fast“, sagt sie atemlos. „Fast hätten wir jetzt keine Geheimnisse mehr voreinander.“', [
      ['„Ich kann schweigen.“', '„Und schauen?“ „Das auch.“ „Dann“, sagt {N}, „nehme ich die Hand vielleicht irgendwann weg.“', 21],
      ['„Was [wollten Sie|wolltest du] mir denn sagen?“', 'Sie hat es vergessen. Dafür flüstert sie jetzt etwas anderes, und das vergisst du bestimmt nicht.', 20],
      ['Die Hand auf ihre legen. „Ich helfe halten.“', 'Unter zwei Händen schlägt ein Herz, das für drei reichen würde.', 21]]]],
    ruf: ['„Der Träger. Schon wieder. Soll ich, oder wollen Sie?“', '„Ich verhandle hier gegen ein Kleid. Das ist nicht fair.“'],
    echo: ['{N} schiebt den Träger hoch, ohne den Satz zu unterbrechen. Den Satz hast du leider verpasst.', '„Wo schauen Sie hin?“, fragt {N}. „Aufs Kleingedruckte“, sagst du. „Das steht hier drüben“, sagt sie.'],
    mo: ['Am Morgen ist der Träger mit einer Büroklammer repariert. „Mit deiner“, sagt {N}. „Du hast heute Nacht selbst eine vorgeschlagen. Sehr ernsthaft.“'],
    wi: ['{N} lässt den Träger diesmal gleich zur Begrüßung fallen. „Damit wir das hinter uns haben“, sagt sie. „Er fängt sonst wieder mitten im Satz an.“'],
    tl: ['„Ich halte gerade mit einer Hand das Telefon“, sagt {N}, „und mit der anderen das Kleid. Rate, was ich zuerst loslasse.“'] },
  { id: 'hemd', sx: 'm', k: 'die vier Hemdknöpfe', e: [
    ['{N} lockert die Krawatte, zieht sie mit einem Ruck aus dem Kragen und öffnet den ersten Knopf. Den zweiten. Den dritten, sehr langsam, und sieht dich dabei an. Beim vierten rutscht das Hemd aus dem Hosenbund. Er steckt es nicht zurück.', [
      ['„[Zählen Sie|Zählst du] mit, oder soll ich?“', '„[Zählen Sie|Zähl du]“, sagt {N}. „Ich habe gerade beide Hände voll.“', 20],
      ['Ihm die Krawatte aus der Hand nehmen', 'Er lässt sie dir. Ihr haltet sie einen Augenblick beide fest, und es ist nicht klar, wer hier wen heranzieht.', 21],
      ['Aufs Fenster zeigen. „Heiß heute.“', 'Es sind elf Grad. „Sehr“, sagt er ernst.', 18]]],
    ['„[Sie haben|Du hast] beim dritten Knopf aufgehört zu reden“, sagt {N}. Das Hemd steht offen, und er lehnt sich zurück, als hätte er alle Zeit der Welt. „Mitten im Wort. Es fing mit ‚Kau‘ an.“', [
      ['„Kaution. Glaube ich.“', '„Schade“, sagt er. „Ich hatte auf etwas Unvernünftigeres gehofft.“', 19],
      ['„Da sind noch drei zu.“', '„Knöpfe?“ {N} sieht an sich hinunter und dann wieder zu dir. „Ich lasse sie [Ihnen|dir].“', 21],
      ['Einen Knopf wieder zumachen. „So. Jetzt kann ich denken.“', 'Er wartet, bis du fertig bist. Dann macht er ihn wieder auf. „Und jetzt?“', 20]]]],
    ruf: ['„Machen Sie das Hemd zu. Oder ganz auf. Dazwischen kann ich nicht rechnen.“', '„Beim vierten Knopf hatte ich eine sehr gute Zahl. Sie ist weg.“'],
    echo: ['{N} beugt sich über den Vertrag, das Hemd beugt sich nicht mit. „Hier unten“, sagt er und meint die Unterschriftenzeile.', '{N} hat das Hemd falsch zugeknöpft, um genau einen Knopf. Du sagst es ihm nicht.'],
    mo: ['{N} sitzt am Morgen auf der Bettkante und sucht Knöpfe. „Zwei“, sagt er. „Es fehlen zwei.“ Einer liegt auf der Fensterbank. Der andere wird nie gefunden.'],
    wi: ['{N} trägt einen Rollkragenpullover. „Ich will heute einmal einen Satz von dir zu Ende hören“, erklärt er.'],
    tl: ['„Ich habe das Hemd von neulich an“, sagt {N}. „Der dritte Knopf ist neu. Die Erinnerung nicht.“'] },
  { id: 'regen', sx: 'm', k: 'das nasse Hemd', e: [
    ['Draußen schüttet es, und {N} hat das Fenster geschlossen. Zu spät. Das Hemd klebt an Schultern und Bauch und ist praktisch nicht mehr da. Er schüttelt sich das Wasser aus dem Haar. „Stört es [Sie|dich], wenn ich das ausziehe?“', [
      ['„Es wäre fahrlässig, es anzulassen.“', '„Aus gesundheitlichen Gründen“, bestätigt {N} und zieht es über den Kopf. Er friert nicht. Du eigenartigerweise schon.', 21],
      ['Ihm ein Handtuch zuwerfen. Knapp daneben.', 'Es landet hinter ihm. Er bückt sich danach, und du findest, dass du sehr gut gezielt hast.', 20],
      ['„Ich drehe mich um.“', '„Danke“, sagt er. In der dunklen Scheibe sieht man alles. Ihr wisst es beide.', 20]]],
    ['Das Hemd hängt über der Heizung, und {N} hat sich ein Handtuch um die Schultern gelegt. Ein Tropfen läuft ihm den Hals hinunter, über die Brust, sehr gemächlich. Er verfolgt deinen Blick. „[Sie wetten|Du wettest] doch nicht etwa, wie weit er kommt?“', [
      ['„Bis zum Gürtel. Ich setze zehn Euro.“', 'Er kommt nicht bis zum Gürtel. Dein Finger ist schneller. „Betrug“, sagt {N} und atmet dabei flach.', 21],
      ['„Ich denke an die Heizkosten.“', '„[Sie lügen|Du lügst] schlecht“, sagt er. „Aber mit sehr schönen Augen.“', 19],
      ['Ihm mit dem Handtuch die Haare trocknen', 'Es wird ein ungewöhnlich gründliches Trocknen. Irgendwann hält er ganz leicht deine Handgelenke fest. „Ich bin trocken“, sagt er. Keiner von euch bewegt sich.', 20]]]],
    ruf: ['„Es hat aufgehört zu regnen. Ich finde das schade.“', '„Ihr Hemd hängt über der Heizung. Von mir aus muss es nicht trocken werden.“'],
    echo: ['Das Hemd dampft über dem Heizkörper vor sich hin. {N} sitzt im Handtuch da und liest die Nebenkosten vor, als trüge er einen Frack.', 'Ein Wassertropfen fällt aus seinem Haar genau auf die Zahl, um die es geht. „Verwischt“, sagt {N}. „Wie passend.“'],
    mo: ['Es regnet noch immer. {N} öffnet am Morgen das Fenster und hält absichtlich den Arm hinaus. „Nur, falls du noch einen Grund brauchst.“'],
    wi: ['Strahlender Sonnenschein. {N} kommt trotzdem mit einem Regenschirm. „Man darf die Hoffnung nicht aufgeben“, sagt er.'],
    tl: ['„Hör mal“, sagt {N} und hält das Telefon aus dem Fenster. Es prasselt. „Ich habe an dich gedacht. Das Hemd auch.“'] },
  { id: 'guertel', sx: 'm', k: 'der gelöste Gürtel', e: [
    ['„Ich habe viel zu gut gegessen“, seufzt {N}, lehnt sich zurück und löst den Gürtel um ein Loch. Dann sieht er deinen Blick und hält inne. Die Schnalle klirrt leise. Das Hemd ist hochgerutscht und zeigt einen Streifen Haut und eine schmale Linie, die weiter unten im Hosenbund verschwindet.', [
      ['„Machen [Sie|wir] es uns ruhig bequem.“', '„Wenn ich es mir noch bequemer mache“, sagt {N}, „stehe ich heute nicht mehr auf.“', 21],
      ['Höflich auf die Decke schauen', '„Schöne Decke?“, fragt er. „Stuck“, sagst du. „Gips“, sagt er. Deine Ohren glühen.', 18],
      ['„Ein Loch reicht?“', 'Die Schnalle klirrt noch einmal. „Zwei“, sagt er sehr ruhig.', 21]]],
    ['{N} zieht den Gürtel ganz heraus, Schlaufe für Schlaufe, und rollt ihn ordentlich auf. „Er drückt beim Sitzen“, erklärt er. Die Hose sitzt jetzt gefährlich tief, und er hat noch nie so gerade gesessen.', [
      ['„[Stehen Sie|Steh] jetzt bitte nicht auf.“', '„Nein?“, sagt er und legt beide Hände auf die Armlehnen. Es ist die spannendste Bewegung des Tages, und sie findet nicht statt.', 21],
      ['Den Gürtel nehmen und um das eigene Handgelenk wickeln', 'Er verfolgt jede Windung. „Den hätte ich gern zurück“, sagt er. „Aber nicht sofort.“', 20],
      ['„[Sie Ärmster|Du Ärmster].“', '„Mitleid“, sagt {N}. „Davon könnte ich noch mehr vertragen.“', 18]]]],
    ruf: ['„Ihr Gürtel liegt auf meinem Teil des Tisches. Ist das ein Gegenangebot?“', '„Ich höre Ihnen zu. Ich höre vor allem die Schnalle.“'],
    echo: ['{N} steht auf, um das Fenster zu schließen, und hält sich dabei die Hose fest. Er verliert kein Wort darüber. Du auch nicht.', 'Der aufgerollte Gürtel liegt neben dem Vertrag. Wer unterschreiben will, muss daran vorbei.'],
    mo: ['{N} sucht den Gürtel. Er hängt an der Türklinke, von außen. „Das Schild war wohl aus“, sagt er.'],
    wi: ['„Hosenträger“, sagt {N} und lässt einen gegen das Hemd schnalzen. „Man wird klüger. Leider.“'],
    tl: ['„Mir ist heute im Aufzug die Schnalle aufgegangen“, sagt {N}. „Ich habe laut deinen Namen gedacht. Die Dame neben mir hat es gehört.“'] },
  { id: 'aermel', sx: 'm', k: 'die hochgekrempelten Ärmel', e: [
    ['{N} krempelt die Ärmel hoch, bis über die Unterarme, und hebt einen Stapel Akten vom Tisch, als wäre er aus Watte. Das Hemd spannt. An der Schulter hört man eine Naht nachgeben. „Oh“, sagt er und dreht den Kopf. Der Riss ist lang und sehr sehenswert.', [
      ['Prüfend einen Finger hineinstecken', '„Kaputt?“, fragt er. „Völlig“, sagst du und lässt den Finger dort, zur Sicherheit.', 21],
      ['„Es gibt noch einen Stapel. Einen schwereren.“', '{N} hebt ihn. Die andere Naht hält nicht. „[Sie sind|Du bist] ein schlechter Mensch“, sagt er zufrieden.', 20],
      ['„Ich kann nähen.“', '„Dann müsste ich es ausziehen“, sagt er. „Ich weiß“, sagst du.', 21]]],
    ['„[Halten Sie|Halt] mal“, sagt {N} und drückt dir das Hemd in die Hand, warm und mit einem langen Riss. Er sitzt jetzt mit bloßen Schultern vor dir und tut, als wäre das in diesem Büro üblich. „Also? [Können Sie|Kannst du] nähen?“', [
      ['„Überhaupt nicht. Ich wollte nur das Hemd.“', 'Sein Lachen hört man im ganzen Haus. „Endlich“, sagt er, „ein ehrlicher Satz an diesem Tag.“', 21],
      ['Tatsächlich Nadel und Faden hervorholen', 'Du nähst. Er sieht dir zu, das Kinn in der Hand. „Mich hat noch nie jemand repariert“, sagt er. Plötzlich ist es still.', 20],
      ['Das Hemd anziehen. Über alles drüber.', 'Er sagt nichts. Er schluckt nur, und das sieht man bei bloßen Schultern sehr gut.', 21]]]],
    ruf: ['„Haben Sie noch etwas Schweres, das Sie für mich hochheben könnten?“', '„Ich denke gerade über Nähte nach. Beruflich.“'],
    echo: ['{N} greift nach dem Ordner im obersten Regal. Genau der gleiche liegt vor dir auf dem Tisch. Du behältst das für dich.', '„Konzentration“, sagt {N}, vermutlich zu sich selbst, und zieht das zerrissene Hemd über der Brust zusammen.'],
    mo: ['{N} hat am Morgen das Hemd geflickt, mit rotem Faden und sehr schief. „Damit man es sieht“, sagt er. „Ich will es sehen.“'],
    wi: ['Er trägt das Hemd mit der roten Naht. „Die Reinigung wollte es wegwerfen“, sagt {N}. „Ich habe ihnen gedroht.“'],
    tl: ['„Ich trage gerade ein Klavier“, keucht {N}. „In den dritten Stock. Nein, tue ich nicht. Aber du hast es dir vorgestellt, oder?“'] },
  { id: 'kragen', sx: 'm', k: 'die schiefe Krawatte', e: [
    ['„[Können Sie|Kannst du] so etwas?“ {N} hält dir die Enden seiner Krawatte hin. Du trittst zwischen seine Knie, weil es anders nicht geht. Er riecht nach Seife und Zeder. Seine Hände wissen nicht, wohin, und liegen dann ganz leicht an deinen Hüften. „Nur zum Festhalten“, sagt er. „Für mich.“', [
      ['Sie perfekt binden. Und nicht zurücktreten.', '„Fertig?“, fragt er. „Lange schon“, sagst du. Keine Hand bewegt sich.', 21],
      ['Sie ganz aufziehen', 'Die Seide gleitet durch den Kragen, bis zum letzten Zentimeter. „So herum“, sagt {N} heiser, „kann ich es selbst.“ Aber er hat stillgehalten.', 21],
      ['„Das wird schief, wenn [Sie so schauen|du so schaust].“', '„Wie schaue ich denn?“ Du zeigst es ihm. Es wird sehr schief.', 19]]],
    ['Nach drei Versuchen zu zweit hängt die Krawatte fast waagerecht. {N} betrachtet sich im Spiegel und dann dich, im selben Spiegel. „So kann ich nirgendwohin“, sagt er. „Tragisch. Dann muss ich wohl hierbleiben.“', [
      ['„Ich hätte Platz auf dem Sofa. Neben mir. Ganz nah bei mir.“', '„Das ist dreimal derselbe Platz“, sagt {N}. „Ja“, sagst du.', 21],
      ['Ihm den obersten Knopf öffnen. „Besser.“', '„Viel besser“, sagt er zum Spiegel. „[Machen Sie|Mach] ruhig weiter. Ich bin ein geduldiger Kunde.“', 20],
      ['„Wohin [wollten Sie|wolltest du] denn?“', '„In die Oper“, sagt er. „Man stirbt dort vier Stunden lang aus Liebe. Das hier geht schneller.“', 19]]]],
    ruf: ['„Ihre Krawatte sitzt noch immer schief. Darf ich?“', '„Ich stehe hier so weit weg. Vorhin war das besser.“'],
    echo: ['{N} zupft an der schiefen Krawatte und macht sie schiefer. „Paragraf vier“, sagt er. Dabei lächelt er nicht den Vertrag an, sondern dich.', 'Du liest vor, und {N} sieht nicht aufs Papier. Er sieht auf deine Hände.'],
    mo: ['Am Morgen trägst du die Krawatte, sonst nicht viel. „Jetzt“, sagt {N} vom Kissen her, „sitzt sie endlich richtig.“'],
    wi: ['{N} kommt mit offenem Kragen und legt dir zwei Seidenenden in die Hand. „Ich habe es den ganzen Weg über nicht versucht“, gesteht er.'],
    tl: ['„Ich stehe vor dem Spiegel“, sagt {N}. „Es ist wieder ein Knoten geworden. Kannst du nicht herkommen? Mit den Händen?“'] },
  { id: 'duft', sx: '*', k: 'das Parfüm am Handgelenk', e: [
    ['„[Riechen Sie|Riech] mal.“ {N} hält dir das Handgelenk hin, dann, als du nickst, die Armbeuge, dann neigt {er} den Kopf und zeigt auf eine Stelle unter dem Ohr. „Hier ist es am stärksten“, sagt {er}. „Sonst findet das niemand.“', [
      ['Dir Zeit lassen', 'Du atmest ein. Direkt vor deinem Mund stellen sich winzige Härchen auf. „Zimt“, sagst du. „Falsch“, flüstert {N}. „Noch mal.“', 21],
      ['„Gibt es noch eine Stelle?“', '„Zwei“, sagt {N}. „Für die kennen wir uns noch nicht lange genug.“ Ein Blick auf die Uhr. „Zehn Minuten vielleicht.“', 21],
      ['„Das kenne ich. Das trägt meine Tante.“', '„[Ihre|Deine] Tante“, sagt {N} nach einem Schreck, „ist eine Frau mit Vergangenheit.“', 18]]],
    ['Der Duft hängt jetzt auch an dir. {N} beugt sich vor und prüft es, erst am Kragen, dann ein Stück darunter. „Eindeutig“, murmelt {er}. „So können [Sie|wir] jetzt nicht mehr unter Leute.“', [
      ['„Dann bleiben wir eben.“', '„Nur bis es verflogen ist“, sagt {N}. „Bei mir hält es bis morgen früh.“', 21],
      ['„Ich sage, es war der Aufzug.“', '„Der Aufzug hat Geschmack“, sagt {N}, noch immer sehr nah an deinem Hals.', 19],
      ['Stillhalten und nichts sagen', 'Drei Atemzüge lang spürst du jeden einzelnen. Danach weiß {N} mehr über deinen Puls als dein Arzt.', 20]]]],
    ruf: ['„Ich rieche nach Ihnen. So kann ich unmöglich sachlich bleiben.“', '„Wo, sagten Sie, ist der Duft am stärksten?“'],
    echo: ['{N} reicht dir ein Blatt über den Tisch, und mit dem Blatt kommt der Duft. Du liest denselben Absatz viermal.', '„[Sie riechen|Du riechst] nach mir“, sagt {N} leise und blättert um. „Das wollte ich nur zu Protokoll geben.“'],
    mo: ['Das Kissen riecht noch danach. {N} zieht es dir weg, riecht selbst daran und gibt es dir zurück. „Behalt es. Bei dir riecht es am besten.“'],
    wi: ['Du bemerkst den Duft, bevor du {ihn} siehst. {N} steht hinter dir. „Du hast dich umgedreht“, sagt {er} zufrieden, „noch ehe ich etwas gesagt habe.“'],
    tl: ['„Ich habe gerade in der Parfümerie gestanden“, sagt {N}. „Die Verkäuferin hat gefragt, für welchen Anlass. Ich bin rot geworden. Ich!“'] },
  { id: 'strom', sx: '*', k: 'der Stromausfall', e: [
    ['Klack. Das Licht ist weg, im ganzen Haus. Etwas fällt um, jemand lacht leise, und das bist nicht du. Als sich deine Augen gewöhnen, steht {N} direkt vor dir. Du spürst eine Hand auf deiner Brust, und deine eigene liegt auf einem offenen Hemd, das nicht deins ist. „Ich wollte nur die Tür suchen“, sagt {er}.', [
      ['„Die ist auf der anderen Seite.“', '„Ich weiß“, sagt {N}. „Ich bin schon daran vorbeigekommen. Zweimal.“', 21],
      ['Die Hand festhalten, damit sie sich nicht verläuft', 'Sie verläuft sich trotzdem, einen Knopf weiter nach unten. Im Dunkeln passieren solche Dinge.', 21],
      ['„Hier muss irgendwo eine Kerze sein.“', '„Muss sie?“, fragt {N}. Ihr sucht beide nicht sehr angestrengt.', 19]]],
    ['Das Licht geht wieder an. Ihr steht noch genauso da, nur sieht man es jetzt: zwei verrutschte Kragen, ein offener Knopf zu viel und Lippenspuren an einer Stelle, für die es keine geschäftliche Erklärung gibt. {N} blinzelt. „Ich war das nicht.“', [
      ['„Ich habe einen Zeugen. Er steht vor mir.“', '„Der sagt nicht aus“, erklärt {N}. „Der ist befangen. [Schauen Sie|Schau] ihn doch an.“', 21],
      ['Die Hand nach dem Lichtschalter ausstrecken', '„Klack“, sagt {N}, noch bevor du ihn erreicht hast, und schließt die Augen.', 21],
      ['Den Kragen wieder richten. Erst {seinen}, dann deinen.', 'Es wäre schneller gegangen, wenn {er} nicht jedes Mal den Kopf dazwischen gehalten hätte.', 19]]]],
    ruf: ['„Man könnte die Sicherung noch einmal prüfen.“', '„Es ist sehr hell hier. Finden Sie nicht auch?“'],
    echo: ['Die Lampe flackert, und ihr haltet beide den Atem an. Sie bleibt an. „Schade“, sagt jemand, und es lässt sich nicht klären, wer von euch es war.', '{N} wischt sich unauffällig über den Hals. „Ist es weg?“ Es ist nicht weg. „Ja“, sagst du.'],
    mo: ['Morgens stellt sich heraus: Die Sicherung war gar nicht defekt. Jemand hat sie herausgedreht. {N} trinkt sehr konzentriert {seinen} Kaffee.'],
    wi: ['{N} legt zur Begrüßung etwas Kleines, Rundes auf den Tisch. Eine Sicherung. „Aus deinem Kasten“, sagt {er}. „Falls es heute wieder dunkel werden muss.“'],
    tl: ['„Bei mir ist der Strom weg“, sagt {N}. Im Hintergrund läuft laut und deutlich ein Radio. „Ganz schlimm.“'] },
  { id: 'splitter', sx: '*', k: 'der Splitter im Finger', e: [
    ['„Au.“ {N} hat sich einen Splitter vom Geländer geholt. Du nimmst die Hand, hältst sie ans Licht und ziehst ihn vorsichtig heraus. {Er} hat dabei die Unterlippe zwischen den Zähnen, und das Hemd ist {ihm} über den Bauch gerutscht, weil {er} sich so weit nach hinten lehnt. „Tut es noch weh?“, fragst du. „Überall“, sagt {N}.', [
      ['Auf die Stelle pusten. Und dann einen Kuss.', '„Das ist medizinisch nicht erwiesen“, sagt {N} schwach. „Bitte noch einmal. Für die Forschung.“', 21],
      ['„Überall ist sehr ungenau.“', '{N} zeigt auf den Hals. Dann auf die Schulter. Dann überlegt {er} und zeigt eine Weile lang auf nichts Bestimmtes.', 21],
      ['Ein Pflaster holen, eins mit Krokodilen', '„Ich trage das mit Würde“, sagt {N} und hält den Finger hoch. Die andere Hand hat deine nicht losgelassen.', 18]]],
    ['„[Schauen Sie|Schau] mal nach, ob da noch einer ist.“ {N} hält dir jetzt die andere Hand hin. Sie ist völlig unverletzt. Als du das sagst, dreht {er} die Handfläche nach oben. „[Sie haben|Du hast] ja noch gar nicht richtig gesucht.“', [
      ['Vom Daumen bis zum Ellenbogen suchen', 'Am Ellenbogen hört {N} auf zu atmen. Du machst trotzdem weiter, Gründlichkeit ist wichtig.', 21],
      ['„Der Patient ist gesund und sehr verwöhnt.“', '„Dann brauche ich eine zweite Meinung“, sagt {N}. „Von [Ihnen|dir]. Heute Abend.“', 19],
      ['Die eigene Hand danebenlegen', 'Deine Finger passen genau dazwischen. Es ist eine Feststellung, keine Behandlung.', 20]]]],
    ruf: ['„Soll ich noch einmal nach dem Splitter sehen?“', '„Es gibt hier viel altes Holz. Man muss sich gegenseitig untersuchen.“'],
    echo: ['{N} unterstreicht etwas, am Finger ein Pflaster mit Krokodilen. Es nimmt dem Paragrafen viel von seiner Strenge.', '„Au“, sagt {N} plötzlich. Du siehst sofort auf. „Nur ein Test“, sagt {er}.'],
    mo: ['Ein Pflaster mit Krokodilen klebt am Morgen an deiner Schulter. Niemand weiß, wie es dahin gekommen ist. {N} hat eine Theorie und wird rot dabei.'],
    wi: ['{N} hält dir zur Begrüßung den Zeigefinger hin. Verheilt, ohne Narbe. „Ich habe überlegt, mir einen neuen zu holen“, sagt {er}. „Einen Splitter.“'],
    tl: ['„Ich habe mich gestoßen“, sagt {N}. „An einer Erinnerung. Kannst du mal nachsehen?“'] },
  { id: 'foto', sx: '*', k: 'das Foto im Automaten', e: [
    ['Im Flur steht ein alter Fotoautomat mit einem Hocker. Für zwei reicht er nur, wenn einer auf dem anderen sitzt. {N} zieht den Vorhang zu und setzt sich auf deinen Schoß, sehr aufrecht. Blitz. Etwas weniger aufrecht. Blitz. Beim dritten Bild sind zwei Knöpfe offen, und keiner von euch schaut noch in die Kamera.', [
      ['„Noch ein Durchgang?“', '„Ich habe Kleingeld“, sagt {N} dicht an deinem Mund. „Ich habe heute früh sehr viel Kleingeld eingesteckt.“', 21],
      ['Den Streifen als Erstes schnappen', 'Vier Bilder. Auf dem letzten sieht man nur noch einen Ellenbogen und den Vorhang. Es ist das beste.', 20],
      ['Für das vierte Bild eine Grimasse ziehen', 'Blitz. {N} lacht so sehr, dass der Hocker kippt. Ihr steht nicht sofort wieder auf.', 19]]],
    ['{N} reißt den Streifen in der Mitte durch und gibt dir die obere Hälfte. „[Sie bekommen|Du bekommst] die anständigen“, sagt {er}. „Die anderen sehe ich mir an, wenn ich allein bin.“', [
      ['„Tauschen wir.“', '„Nur gegen das Original“, sagt {N} und meint eindeutig nicht das Papier.', 21],
      ['„Was sieht man denn auf Nummer vier?“', '{N} sieht noch einmal nach, dreht das Bild um und wieder zurück. „Das ist Kunst“, sagt {er}.', 20],
      ['Die Hälfte in die Brusttasche stecken. {Seine} Brusttasche.', 'Du brauchst dafür länger als nötig. „Da sitzt es gut“, sagt {N}, und du sollst die Hand ruhig noch dalassen.', 20]]]],
    ruf: ['„Ich möchte noch einmal das vierte Bild sehen.“', '„Der Automat auf dem Flur blinkt. Ich glaube, er vermisst uns.“'],
    echo: ['Aus dem Ordner rutscht ein halber Fotostreifen. {N} schiebt ihn sehr schnell unter die Kaffeetasse. „Beleg“, sagt {er}.', 'Auf dem Flur blitzt es, dann kichert jemand. {N} sieht dich an. „Amateure“, sagt {er}.'],
    mo: ['Neben dem Bett lehnt am Morgen das vierte Bild an der Lampe. „Wir sahen gut aus“, sagt {N}. „Vor allem mein Ellenbogen.“'],
    wi: ['{N} klappt das Portemonnaie auf, um dir etwas zu geben. Darin steckt ein halber Fotostreifen. {Er} klappt es zu schnell wieder zu. „Du hast deine Hälfte hoffentlich auch noch.“'],
    tl: ['„Ich habe Nummer vier vergrößern lassen“, sagt {N}. „Der Mann im Laden hat gefragt, ob das eine Landschaft ist. Ich habe Ja gesagt.“'] },
  { id: 'tanz', sx: '*', k: 'der Tanz ohne Musik', e: [
    ['„Tanzen wir“, sagt {N}. Es läuft keine Musik. {Er} zieht dich trotzdem heran, eine Hand tief in deinem Rücken, und summt etwas, das kein Lied ist. Bei der ersten Drehung verrutscht {ihm} der Stoff von der Schulter. Bei der zweiten hilfst du nach, ohne es zu wollen. Vermutlich.', [
      ['Den Mund auf die freie Schulter legen', 'Das Summen bricht ab und fängt eine Terz höher wieder an.', 21],
      ['„Das ist kein Walzer.“', '„Nein“, sagt {N}. „Beim Walzer ist mehr Abstand.“ Der Abstand wird gerade noch einmal kleiner.', 20],
      ['{Ihm} auf den Fuß treten und so stehen bleiben', '„So geht es auch“, sagt {N}. „Dann führst du mich eben im Stehen.“ Ihr schwankt wie ein Boot, das keinen Hafen sucht.', 18]]],
    ['Ihr habt längst aufgehört, die Füße zu bewegen. {N} sieht an euch beiden hinunter. „Wann haben wir eigentlich aufgehört zu tanzen?“', [
      ['„Als [Sie|du] die Hand unter mein Hemd geschoben [haben|hast].“', '„Das war die Figur“, behauptet {N}. „Die gehört dazu.“ Die Hand hat nicht vor zu gehen.', 21],
      ['„Haben wir nicht. Es ist nur ein sehr langsames Lied.“', '„Dann“, sagt {N} an deinem Hals, „möchte ich bitte nie den Refrain hören.“', 21],
      ['Weitersummen', 'Du triffst keinen Ton. {N} hält sich trotzdem an dir fest, als wäre es das Finale.', 19]]]],
    ruf: ['„Ich habe noch dieses Lied im Kopf. Das ohne Musik.“', '„Der nächste Tanz ist noch frei. Ich frage nur.“'],
    echo: ['{N} summt beim Lesen. Dieselben drei Töne. {Er} merkt es, wird rot und räuspert sich.', 'Euer beider Füße wippen unter dem Tisch im selben Takt. Es läuft keine Musik.'],
    mo: ['Die Nachbarn haben einen Zettel unter der Tür durchgeschoben: „Schönes Lied. Bitte leiser.“ „Es war doch gar keine Musik“, sagt {N}. Und dann sehr lange nichts.'],
    wi: ['{N} sagt nicht Hallo. {Er} summt drei Töne und streckt die Hand aus. Du weißt sofort, welche Stelle im Lied das ist.'],
    tl: ['Zuerst hörst du nur ein Summen. Drei Töne. „Ich komme an der Stelle nicht weiter“, sagt {N}. „Dafür braucht man zwei.“'] },
];
export const motiv = id => MOTIVE.find(m => m.id === id);
// Anrede: [Sie|du] nach Bedarf
export const anrede = (t, du) => t.replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, a, b) => du ? b : a);

// Wenn aus einem Gespräch mehr wird: Der Abend fängt nicht neu an, er geht weiter. Du-Form, ihr habt euch entschieden
export const ANSCHLUSS = {
  handel: ['Der Vertrag liegt noch auf dem Tisch. {N} löscht das Licht darüber, damit er nicht zusieht. „Endlich kein Gegenüber mehr“, sagt {er} und kommt auf deine Seite.', 'Das leere Haus hallt bei jedem Schritt. Im zweiten Stock bleibt {N} stehen, dreht sich um und lehnt sich gegen die Tür. „Hier wird es eines Tages Zimmer elf geben“, sagt {er}. „Ich finde, wir sollten es zuerst sehen.“', '{N} zieht die Vorhänge zu, einen nach dem anderen, ohne Eile. Beim letzten sieht {er} dich an. „Ab jetzt sagen wir Du“, sagt {er}. „Alles andere hat Zeit.“'],
  miete: ['{N} schiebt den Mietvertrag in die Schublade und dreht den Schlüssel um. „Der Vermieter hat jetzt Feierabend“, sagt {er} und kommt auf deine Seite.', 'Unten in deiner Bar werden die Stühle hochgestellt. {N} nimmt den Mantel vom Haken und hängt ihn gleich wieder hin. „Ich wollte nur sehen, ob du mich gehen lässt“, sagt {er}.', '„Ich war schon hundertmal in diesem Haus“, sagt {N}. „Aber noch nie deinetwegen.“ {Er} macht das große Licht aus.'],
  amt: ['{N} legt den Dienstausweis in deine Schublade und schiebt sie zu. „Ab jetzt bin ich nur noch ich“, sagt {er}. „Das ist deutlich unvernünftiger.“', '„Das hier steht in keiner Akte“, sagt {N}. „Und da bleibt es auch.“ Dann nimmt {er} dir das Glas aus der Hand und stellt es weg, sehr sorgfältig.'],
  verkauf: ['„Ich hätte es auch ohne das hier gekauft“, sagt {N} und zieht dich am Revers näher. „Nur damit du nicht auf Ideen kommst.“', '{N} probiert den Schlüssel gleich aus. Von innen. „Funktioniert“, stellt {er} fest. „Dann können wir ja jetzt zum gemütlichen Teil kommen.“'],
  club: ['Unten wummert der Bass weiter, hier oben kommt nur der Herzschlag davon an. {N} streift die Schuhe ab. „Jetzt hört man wenigstens, was du nicht sagst.“', '{N} nimmt dich an der Hand und geht vor, durch die Tür mit der Aufschrift „Privat“. „Steht doch da“, sagt {er}.'],
  date: ['{N} hat aufgehört zu lachen. Nicht, weil etwas nicht stimmt. Es ist nur sehr still geworden, und keiner von euch macht einen Witz darüber.', '„Das war der Teil mit den Spielregeln“, sagt {N} leise. „Jetzt kommt der ohne.“', 'Die Kerze ist fast heruntergebrannt. {N} sieht nicht hin. {Er} sieht dich an, seit einer ganzen Weile schon.'],
  nass: ['Eine halbe Stunde später seid ihr trocken, umgezogen und immer noch barfuß. {N} riecht nach Seife und warmem Handtuch und lehnt sich an die geschlossene Tür. „Jetzt“, sagt {er}, „kann keiner mehr sagen, es läge am Wasser.“', '{N} hat sich etwas Trockenes angezogen, das Haar ist noch feucht. „Ich habe mich extra beeilt“, sagt {er}. „Und dann drei Minuten vor deiner Tür gewartet, damit es nicht so aussieht.“', 'Frisch umgezogen, die Wangen noch warm vom Dampf und vom Wasser, steht {N} im Türrahmen. „Du bist ja schon wieder angezogen“, stellt {er} fest. „Wir beide“, sagst du. „Ein Fehler“, sagt {N}. „Aber ein behebbarer.“'],
  sonst: ['{N} schließt die Tür, lehnt sich dagegen und atmet aus. „So lange“, sagt {er}, „habe ich noch nie gebraucht, um eine Tür zuzumachen.“', '„Wir waren gerade an einer interessanten Stelle“, sagt {N}. „Du hattest etwas gesagt. Ich hatte so getan, als hätte ich es nicht verstanden.“'],
};
