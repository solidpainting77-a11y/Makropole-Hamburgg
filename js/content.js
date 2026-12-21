window.MAKRO_CONTENT = {
  // Fraktionen: Neue Fraktion = hier eine Zeile ergänzen (Schlüssel klein, ohne Umlaute)
  // und in Supabase in die Tabelle "factions" eintragen. Alles Weitere (Dropdowns, Karte,
  // Lagebericht, Filter, Legende) baut sich daraus automatisch.
  factions: {
    blau: { name: 'Diener des Imperators', short: 'Blau', color: '#4a86d0' },
    rot: { name: 'Helden der Revolution', short: 'Rot', color: '#d0433b' }
  },
  lead: [
    'Das können wir uns niemals gefallen lassen!',
    'Jeder Rückzug ist nur Anlauf für den Gegenschlag.',
    'Die Lage ist ernst, aber das Frühstück ist gesichert.',
    'Wer jetzt würfelt, schreibt Geschichte.',
    'Hamburgg gehört uns – sie haben es nur geliehen.',
    'Ein Feld verloren, tausend Rachepläne gewonnen.',
    'Die Linie hält. Welche Linie, wird noch bekanntgegeben.',
    'Kein Fußbreit den [Führende]! Auch keinen halben.',
    'Ihr Vorsprung ist eine Lüge der Feindpropaganda.',
    'Melde dich heute zum Einsatz – morgen könnte es zu spät sein.',
    'Das Oberkommando ist nicht besorgt. Das Oberkommando ist nie besorgt.',
    'Heute verlieren wir Felder, morgen verlieren sie die Nerven.',
    'Jede Niederlage war vom Oberkommando genau so geplant.',
    'Ihre Fahnen wehen nur, weil der Wind auf ihrer Seite ist. Noch.',
    'Zur Elbe! Zum Sieg! Zum Würfelbecher!',
    'Wer an unserem Sieg zweifelt, meldet sich beim Kommissar.',
    'Unsere Verluste sind strategisch, ihre Gewinne sind Glück.',
    'Der Hafen mag brennen – unser Zorn brennt heißer.',
    'Ein guter Soldat fragt nicht, wie es steht. Er würfelt.',
    'Die Metropole ruft – geh ran!',
    'Die [Führende] feiern zu früh. Das tun sie immer.',
    'Nachschub ist unterwegs. Er hat sich nur verfahren.',
    'Ruhm wird nicht verliehen, Ruhm wird erwürfelt.',
    'Sie haben die Felder. Wir haben die Moral.',
    'Niemand verlässt das Schlachtfeld, bevor die Siegpunkte gezählt sind.',
    'Das Oberkommando dankt für eure Opfer und erwartet weitere.',
    'Rückstand ist nur Vorsprung aus der falschen Richtung.',
    'Speicherstadt, Hafen, Kiez – alles wird zurückgeholt.',
    'Ihr Sieg ist ein Rechenfehler, den wir korrigieren werden.',
    'Für jedes verlorene Feld zwei Spiele mehr!',
    'Schämt euch nicht für den Rückstand. Schämt euch, wenn ihr nicht spielt.',
    'Der Feind ist müde. Wir sind nur wütend.',
    'Die Geschichtsbücher nennen diesen Tag den Wendepunkt. Wir schreiben sie.',
    'Alles nach Plan. Der Plan wurde soeben geändert.',
    'Jeder Würfel eine Patrone, jeder Spieltag eine Offensive.',
    'Wer heute nicht antritt, erklärt morgen seinen Enkeln, warum.',
    'Ihre Front bröckelt. Wir haben es durchs Fernglas gesehen. Fast.',
    'Ein Einsatzbericht pro Woche hält die [Führende] auf Abstand.',
    'Kopf hoch, Helm auf, Team aufstellen!',
    'Hamburgg vergisst nicht. Hamburgg vergibt nicht.',
    'Feindlicher Vorsprung? Antrag abgelehnt.',
    'Bleibt wachsam: Der Feind ist überall, besonders am Spieltisch.',
    'Nicht verzagen – Kill Team spielen!',
    'Der Gegenangriff ist berechnet. Auf mindestens drei Servietten.',
    'Sie glauben, sie hätten gewonnen. Lasst sie glauben.',
    'Die Moral ist hervorragend. Wer widerspricht, ist ab sofort Freiwilliger.',
    'Der Nebel über der Elbe gehört uns!',
    'Jede Stunde ohne Spiel ist ein Geschenk an die [Führende].',
    'Das ist kein Rückzug. Das ist taktische Neuausrichtung nach hinten.',
    'Für Hamburgg! Für die Metropole! Für den nächsten Wurf!'
  ],
  tie: [
    'Die Front ist erstarrt – wer bricht zuerst?',
    'Ein einziges Spiel entscheidet über das Schicksal der Metropole.',
    'Beide Seiten bluten, keine weicht. Hamburgg hält den Atem an.',
    'Patt ist nur ein anderes Wort für „Jetzt erst recht“.',
    'Die Waage steht still. Euer nächster Wurf bringt sie zum Kippen.',
    'Das Oberkommando verlangt Klarheit. Liefert sie am Spieltisch.',
    'Zwei Heere, eine Stadt, null Geduld.',
    'Wer jetzt zögert, überlässt dem Gegner die Geschichte.',
    'Gleichstand ist kein Frieden. Gleichstand ist Ruhe vor dem Sturm.',
    'Die Elbe trennt nicht mehr – sie wartet auf einen Sieger.',
    'Die Kartografen haben aufgegeben. Entscheidet ihr es.',
    'Das Gleichgewicht ist eine Beleidigung für beide Seiten.',
    'Jedes Feld zählt. Jetzt zählt es doppelt.',
    'Die Generäle starren sich über die Karte hinweg an. Keiner blinzelt.',
    'Hamburgg gehört niemandem. Noch nicht.',
    'Unentschieden ist was für Schachspieler. Wir spielen Kill Team.',
    'Der nächste Einsatzbericht schreibt Geschichte. Wer liefert ihn?',
    'Beide Lager melden: Sieg steht unmittelbar bevor. Einer lügt.',
    'Die Stadt hält still, die Würfel nicht.',
    'Ausgeglichen? Unerträglich! Alle Mann an die Spieltische!'
  ],
  // Servitor-Lagebericht (Newsletter-Muster, Entwurf 10.12.2026)
  report: {
    campaignStart: '2027-01-08',   // Kickoff (Killteam-Freitag)
    periodDays: 14,                // Zeitraum der Statistik = eine Kampagnenrunde
    mapUrl: 'https://solidpainting77-a11y.github.io/Makropole-Hamburgg/',
    mottos: [
      'LASST DIE WAFFEN NICHT RUHEN. NÄCHSTE RUNDE IST ALLES ANDERS.',
      'ZURÜCK IN DIE SCHÜTZENGRÄBEN. ES GIBT NOCH VIEL ZU TUN.',
      'KÄMPFT MIT FRISCHEM MUT. JEDES FELD ZÄHLT.',
      'DER FEIND SCHLÄFT NICHT. IHR AUCH NICHT.',
      'MEHR GEBIET. MEHR RUHM. KEINE AUSREDEN.'
    ]
  },
  // Secret Missions je Feld: Punkteschwellen (Entwurf 10.12.2026 – 20/30/40/50 oder 25/35/45)
  missionTiers: [20, 30, 40, 50],
  // Kurzbeschreibung je Feld (Infobox neben dem Namen), Schlüssel = Feldnummer, z. B. 'F4': 'Text …'
  fieldIntro: {},
  // Nemesis-System (Stand Gesprächsnotizen; offene Punkte stehen auf der Seite)
  // Story-Seite (#/story). **fett** wird als Hervorhebung dargestellt.
  // Jeder Story-Teil ist ein eigener Logbucheintrag (neuester zuerst). date = TT.MM.JJJJ
  story: {
    title: 'Schlacht um die Makropole Hamburgg',
    speech: '+++ Hört, Rekruten. So beginnt es. +++',
    logPrefix: 'Logbucheintrag Armageddon M40K-20',
    entries: [
      { date: '21.12.2026', title: 'Kapitel 1: Die Ruhe vor dem Sturm', paragraphs: [
      'Armageddon brennt. Seit Jahrzehnten wälzen sich Ork-Horden durch die Aschewüsten, Titanen stampfen über die Schlachtfelder, und die großen Makropolen des Planeten liegen in Trümmern oder unter Belagerung.',
      'Ganz Armageddon steht in Flammen?',
      'Nein. Hinten links, auf der Rückseite des Planeten, in der dunkelsten Ecke der Karten des Munitorums, liegt eine Makropole, die der Krieg vergessen hat: **Hamburgg.**',
      'Hamburgg ist eine Hafenmakropole an einem giftigen Strom, den die Bewohner nur „die Elbe“ nennen. Ihre Türme ragen in einen ewig grauen Himmel, ihre Werften spucken Tag und Nacht Rauch, und unter ihren Straßen liegen Kanäle, Bunker und Grüfte, die älter sind als jede Chronik. Noch rollen hier keine Panzer. Noch fallen keine Bomben. Aber jeder weiß: Der Krieg kommt.',
      'Und weil er kommt, hat der Kampf um Hamburgg längst begonnen – im Verborgenen.',
      'Die **Diener des Imperators** halten die Makropole für den Gouverneur und den Gott-Imperator. Sie wollen Hamburgg zur Festung ausbauen, bevor die Front sie erreicht. Die **Helden der Revolution** haben genug vom Zehnt, vom Hunger und von den Hinrichtungen. Sie wollen die Stadt denen zurückgeben, die sie am Laufen halten – oder zumindest denen, die am lautesten „Revolution“ rufen.',
      'Keine Seite kann sich eine offene Feldschlacht leisten. Also schicken beide ihre Besten: kleine, tödliche Einsatztrupps. **Kill Teams.** Sie sabotieren Nachschublinien, sprengen Depots, schalten Offiziere aus und sichern Schlüsselstellungen, bevor der Gegner es tut.',
      'Und tief unter der Stadt, so flüstert man in den Spelunken von St. Pauli, liegt etwas, das grün leuchtet und mit fremden Runen bedeckt ist. Etwas, nach dem nicht nur Menschen suchen.',
      '**Du bist eines dieser Kill Teams.** Welches Banner du trägst, entscheidest du vor jedem Einsatz. Jedes Gefecht verschiebt die Kräfte auf der Karte. Jeder Sieg bringt Kampagnenpunkte, und mit jedem Punkt wächst der Einfluss deines Lagers auf ein Viertel der Stadt. Wer die meisten Viertel hält, wenn der Sturm losbricht, dem gehört Hamburgg.',
      'Das Oberkommando erwartet deinen Bericht.'
      ] }
    ]
  },
  // Missionen-Seite: Erklärbox zu narrativen Missionen
  narrative: {
    title: 'Narrative Missionen',
    intro: 'Neben normalen Spielen zählen auch narrative Missionen für die Kampagne.',
    blocks: [
      ['Was zählt dazu?', ['Eine Mission mit festen Vorgaben – Aufstellung, Ziele, Sonderregeln.', 'Aus dem White Dwarf, aus einem früheren Kill-Team-Buch oder eine NPC-Mission.', 'Später auch die Secret Missions der Kampagne.']],
      ['Was gibt es dafür?', ['Pauschal 1 Ruhm und 1 Kampagnenpunkt für jeden Spieler.', 'Gilt, wenn die Mission keine eigenen Siegpunkte vergibt.']],
      ['Mission mit Siegpunkten?', ['Dann gilt das normale System: Siegpunkte eintragen, daraus werden Kampagnenpunkte und Ruhm.', 'Der Pauschalbonus entfällt.']]
    ]
  },
  nemesis: {
    intro: 'Wer immer wieder gegen denselben Gegner verliert, bekommt gegen diesen Nemesis Vorteile – damit Revanchen spannend bleiben. Ein Nemesis-Spiel bringt außerdem beiden Spielern +1 Ruhm.',
    stages: [
      ['Stufe 1', 'Ein kostenloser Reroll.'],
      ['Stufe 2', 'Ein kostenloser Command Point.'],
      ['Stufe 3', 'Ein zusätzlicher Ausrüstungsgegenstand.'],
      ['Stufe 4', 'W6 Siegpunkte Vorsprung zu Spielbeginn.'],
      ['Stufe 5', 'Einen Ploy des Gegners verbieten – du kennst seine Tricks.']
    ],
    howTitle: 'So funktioniert’s',
    howIntro: 'Spielst du immer wieder gegen einen Gegner, gegen den du kaum eine Chance hast zu gewinnen, dann ist er deine Nemesis. Das Grundprinzip: Der unterlegene Spieler bekommt so lange Boni, bis er eine echte Chance hat.',
    how: [
      ['Fehde ausrufen', ['Du verlierst immer wieder gegen denselben Gegner? Ruf eine Fehde gegen ihn aus.', 'Nur wenn beide Spieler einverstanden sind – deshalb ist das System freiwillig.']],
      ['Stufen sammeln', ['Ab der Fehde gibt es pro Niederlage 1 Nemesis-Stufe.', 'Zählt nur für Spiele, die als Nemesis-Spiel vereinbart wurden.', 'Beispiel: 5 Nemesis-Spiele, 5 Niederlagen = Stufe 5.']],
      ['Boni nutzen', ['Jede Stufe schließt alle vorherigen ein.', 'Beispiel: Stufe 4 = alle Boni von Stufe 1 bis 4.']],
      ['Ruhm kassieren', ['Beide Spieler bekommen Ruhm extra fürs Nemesis-Spiel.', 'Grund: Eine Fehde bringt mehr Tiefe und Story – das belohnt die Kampagne.']]
    ]
  },
  info: {
    mode: 'Standard = normales Kill-Team-Spiel. Narrativ = Mission mit festen Vorgaben (White Dwarf, frühere Kill-Team-Bücher, NPC-Missionen, Secret Missions).',
    narrVp: 'Vergibt die Mission eigene Siegpunkte, gilt das normale System. Sonst bekommt jeder Spieler pauschal 1 Ruhm und 1 Kampagnenpunkt.',
    terrain: 'Ihr habt mit der Geländebedingung des Feldes gespielt (siehe Feldeffekte). Gibt beiden Spielern +1 Ruhm.',
    nemesis: 'Ihr habt ein Nemesis-Spiel gespielt. Gibt beiden Spielern +1 Ruhm.',
    kp: 'Kampagnenpunkte (KP): 5 Siegpunkte = 1 KP, der Sieger bekommt +1. KP setzt ihr in Kartenfelder.',
    rp: 'Ruhm: Primary-Op-Punkte 1:1 plus je +1 für Geländebedingung und Nemesis. Wird für spätere Boni gesammelt.',
    field: 'Setze 1–4 KP pro Feld. Wiederholen, bis alle verbraucht sind. Die Farbe mit den meisten KP hält das Feld.'
  },
  // Unterseite „Wie spiele ich überhaupt die Kampagne?“ (#/so-gehts)
  howto: {
    speech: '+++ Aufmerksamkeit, Rekrut. Das Oberkommando erklärt es nur einmal. +++',
    title: 'So läuft die Kampagne',
    lead: 'Makropole Hamburgg ist eine offene Kill-Team-Kampagne: Du spielst ganz normal Kill Team, trägst danach dein Ergebnis ein, und jedes Spiel verschiebt die Front auf der Karte. Keine Buchführung, keine festen Spieltermine, keine Pflichtrunden.',
    steps: [
      ['1. Melde dich an', 'Über „Spielerprofil anlegen“ meldest du dich einmal an. Du bekommst einen Nickname und einen Zugangscode. Damit bist du im System gespeichert, und all deine Spiele, Siege und Punkte werden deinem Profil zugeordnet.'],
      ['2. Spiel Kill Team – wie du willst', 'Spiel, wann, wo und gegen wen du möchtest: ein schnelles Spiel am Vereinsabend, ein Duell zu Hause, ein Spiel auf einem Event. Mit jedem Kill Team, gegen jeden Gegner, auch gegen Leute, die gerade erst einsteigen. Vor dem Spiel entscheidet jeder, für welches Lager er kämpft: Blau, die Diener des Imperators, oder Rot, die Helden der Revolution. Es müssen nur zwei verschiedene Lager gegeneinander antreten. Beim nächsten Spiel darfst du die Seite wechseln.'],
      ['3. Trag das Ergebnis ein', 'Nach dem Spiel tippt einer von euch auf „Spiel eintragen“ und gibt die Punkte beider Spieler ein: Tac/Tech Op, Kill Op, Primary Op und Crit Op. Den Sieger ermittelt die Seite selbst. Das dauert etwa zwei Minuten am Handy.'],
      ['4. Setz deine Punkte auf die Karte', 'Aus deinen Siegpunkten werden Kampagnenpunkte: je 5 Siegpunkte 1 Kampagnenpunkt, der Sieger bekommt 1 extra. Jeder Spieler verteilt seine Punkte selbst auf die Felder der Karte, 1 bis 4 pro Feld. Das Lager mit den meisten Punkten auf einem Feld hält es. Hält ein Lager mehrere Felder nebeneinander, wachsen sie auf der Karte zu einem Gebiet zusammen. Du entscheidest also, wo deine Seite angreift oder verteidigt.'],
      ['5. Sammle Ruhm', 'Deine Primary-Op-Punkte zählen zusätzlich als Ruhm. Wer mit der Geländebedingung des Feldes spielt oder ein Nemesis-Spiel austrägt, bekommt je 1 Ruhm extra. Ruhm wird für dein Profil gesammelt und später für Boni und Belohnungen wichtig.'],
      ['6. Die Kampagne wächst mit', 'Alle 14 Tage endet eine Runde, und der Lagebericht zeigt, welches Lager vorne liegt und welche Felder gewechselt haben. Im Januar wird ganz normal gespielt. Ab Februar kommen Story-Missionen dazu: Sie schalten sich auf einem Feld frei, sobald dort genug Punkte gesetzt wurden. Über die Zeit öffnen sich außerdem gesperrte Felder, und die Karte wird größer.']
    ],
    easyTitle: 'Was du nicht tun musst',
    easy: [
      'Keine Listen führen und nichts ausrechnen – das erledigt die Website.',
      'Keine festen Termine oder Pflichtspiele – du spielst, wann du Zeit hast.',
      'Kein festes Team und keine feste Seite – du kannst bei jedem Spiel wechseln.',
      'Jederzeit einsteigen – auch mitten in der Kampagne zählt jedes Spiel.'
    ]
  },
  // FAQ: fünf Themenbereiche, jeder mit eigener Unterseite (#/info/<slug>).
  // Einträge: [Frage, Antwort, optional [Linktext, Ziel]]
  infoPages: [
    { slug: 'einstieg', title: 'Einstieg', question: 'Was ist das – und kann ich mitmachen?',
      teaser: 'Wie die Kampagne funktioniert, wer mitmachen kann, wie du dich anmeldest und die Seite als App aufs Handy holst.',
      speech: '+++ Aufmerksamkeit, Rekrut. Das Oberkommando erklärt es nur einmal. +++', howto: true,
      qa: [
        ['Wer kann mitmachen, und was brauche ich dafür?', 'Jeder, der Kill Team spielt oder es lernen möchte. Du brauchst ein Kill Team, die Regeln und jemanden zum Spielen – mehr nicht. Zum Eintragen reicht dein Handy – wie du die Seite als App ablegst, steht weiter unten.'],
        ['Wie melde ich mich an, und wann bekomme ich meinen Zugangscode?', 'Tippe im Willkommensbereich auf „Spielerprofil anlegen“ und trag Wunsch-Nickname, Vorname und E-Mail ein, dazu deine Start-Fraktion und auf Wunsch ein Profilbild. Die Spielleitung legt dein Profil an und schickt dir deinen Zugangscode per Mail. Nickname und Code brauchst du bei jedem Spiel, das du einträgst.', ['Zur Anmeldung', '#/anmeldung']],
        ['Wie bediene ich das Ganze auf meinem Handy?', ['Die Seite ist fürs Handy gebaut: Unten am Bildschirm findest du die Leiste mit allen Bereichen – Karte, Spiel eintragen, Story, Ranking und so weiter. Wisch über die Leiste nach links, um die übrigen Bereiche zu sehen. Felder auf der Karte tippst du einfach an.', 'Tipp: Leg dir die Seite als App auf den Home-Bildschirm. Dann öffnet sie sich mit einem Tipp, im Vollbild und ohne Adressleiste – wie eine echte App, nur ohne App Store und ohne Installation.', '**iPhone (Safari):** Seite öffnen → unten auf das Teilen-Symbol tippen (Quadrat mit Pfeil nach oben) → „Zum Home-Bildschirm“ → „Hinzufügen“.', '**Android (Chrome):** Seite öffnen → oben rechts auf die drei Punkte tippen → „Zum Startbildschirm hinzufügen“ oder „App installieren“ → bestätigen.', 'Danach findest du den Servoschädel mit dem Messer als App-Symbol auf deinem Handy. Neuigkeiten auf der Seite siehst du darin automatisch.']],
        ['Kann ich auch später noch einsteigen?', 'Ja, jederzeit. Es gibt keine Anmeldefrist und keine verpassten Runden. Jedes Spiel zählt ab dem Moment, in dem du es einträgst.']
      ] },
    { slug: 'spielen', title: 'Spielen', question: 'Wie läuft ein Spiel ab?',
      teaser: 'Lager, Kill Teams, Regeln, Gegner finden und Geländebedingungen.',
      speech: '+++ Wähle dein Banner. Wähle dein Team. Dann wird gewürfelt. +++',
      qa: [
        ['Welche Lager gibt es, und muss ich mich festlegen?', 'Es gibt zwei Lager: Blau, die Diener des Imperators, und Rot, die Helden der Revolution. Vor jedem Spiel wählst du neu, für wen du kämpfst. Es müssen nur zwei verschiedene Lager gegeneinander antreten. Die Start-Fraktion aus deiner Anmeldung ist nur deine erste Wahl.'],
        ['Welches Kill Team und welche Regeln darf ich nutzen?', 'Jedes Kill Team ist erlaubt, und du darfst es von Spiel zu Spiel wechseln. Gespielt wird nach den aktuellen Kill-Team-Regeln. Ob ihr ein freies Spiel macht, ein abgesprochenes Szenario oder mit Geländebedingung spielt, entscheidet ihr selbst. Hausregeln der Kampagne stehen hier, sobald es welche gibt.'],
        ['Wo und mit wem finde ich Gegner?', 'Am einfachsten beim Killteam-Freitag im Vereinsheim von Tabletop Nord. Außerdem verabreden sich die Spieler in der WhatsApp-Gruppe und auf dem Discord-Server. Du kannst genauso gut mit Freunden zu Hause spielen – jedes Spiel zählt.'],
        ['Was ist die Geländebedingung eines Feldes?', 'Jedes Feld der Karte hat eine eigene Bedingung, zum Beispiel Dunkelheit, ein Minenfeld oder ein Strahlungsfeld. Du findest sie, wenn du ein Feld auf der Karte antippst, und gesammelt unter „Feldeffekte“. Spielt ihr mit einer Geländebedingung, bekommt jeder von euch 1 Ruhm extra. Pflicht ist das nicht.', ['Zu den Feldeffekten', '#/felder']]
      ] },
    { slug: 'eintragen', title: 'Eintragen', question: 'Was passiert nach dem Spiel?',
      teaser: 'Ergebnis melden, warum ein Spiel abgelehnt wird und was bei Tippfehlern hilft.',
      speech: '+++ Kein Bericht, kein Sieg. Das Oberkommando zählt nur, was gemeldet wird. +++',
      qa: [
        ['Wie trage ich ein Spiel ein?', 'Tippe auf „Spiel eintragen“ und gib Nickname und Zugangscode ein. Dann wählst du deinen Gegner, die Spielart und eure Lager, danach Kill Teams, Map und Crit Op. Anschließend kommen die Punkte beider Spieler: Tac/Tech Op, Kill Op, Primary Op und Crit Op. Die Seite ermittelt den Sieger und zeigt euch die Kampagnenpunkte. Zum Schluss setzt jeder Spieler seine Punkte auf die Karte. Einer von euch trägt für beide ein.', ['Spiel eintragen', '#/eintragen']],
        ['Warum wird mein Spiel abgelehnt?', 'Dieselben zwei Spieler mit denselben Lagern dürfen nur einmal in 48 Stunden melden. Das verhindert doppelte Einträge. Eine Revanche mit getauschten Lagern ist jederzeit erlaubt.'],
        ['Ich habe mich vertippt – was jetzt?', 'Melde dich bei der Spielleitung, am schnellsten über Discord oder WhatsApp. Sie kann falsche Einträge korrigieren oder löschen, ohne dass die Karte durcheinanderkommt. Bitte trag das Spiel nicht einfach ein zweites Mal ein.'],
        ['Kann ich einen Spielbericht oder Fotos hinzufügen?', 'Das kommt bald direkt ins Formular. Bis dahin freuen wir uns über Fotos und Berichte auf dem Discord-Server.']
      ] },
    { slug: 'punkte', title: 'Punkte & Ranking', question: 'Wie verdiene ich Punkte – und steige im Ranking auf?',
      teaser: 'Kampagnenpunkte, Ruhm, wer ein Feld hält, wie die Karte zu lesen ist und wie das Ranking zählt.',
      speech: '+++ Jeder Punkt ein Schritt nach vorn. Hör gut zu, Rekrut: So steigst du auf. +++',
      qa: [
        ['Welche Punkte gibt es überhaupt?', 'Aus jedem Spiel entstehen drei Werte: Siegpunkte (SP) – das ist euer normales Kill-Team-Ergebnis aus Tac/Tech Op, Kill Op, Primary Op und Crit Op. Kampagnenpunkte (KP) – die rechnet die Seite aus deinen Siegpunkten aus, und du setzt sie auf die Karte. Ruhm – der sammelt sich in deinem Profil für spätere Boni. Alle drei zählen fürs Ranking.'],
        ['Wie werden aus Siegpunkten Kampagnenpunkte?', 'Je volle 5 Siegpunkte gibt es 1 Kampagnenpunkt, angefangene Fünfer zählen nicht. Der Sieger bekommt 1 Kampagnenpunkt extra. Beispiel: Du gewinnst mit 17 zu 12. Du bekommst 3 KP für deine 17 SP plus 1 für den Sieg, also 4 KP. Dein Gegner bekommt 2 KP für seine 12 SP. Auch wer verliert, bringt also Punkte für sein Lager auf die Karte.'],
        ['Wo setze ich meine Kampagnenpunkte ein?', 'Nach dem Eintragen verteilt jeder Spieler seine Kampagnenpunkte selbst auf die Felder der Karte, 1 bis 4 pro Feld, bis alle verbraucht sind. Das Lager mit den meisten Punkten auf einem Feld hält es. Du kannst ein Feld deines Lagers verstärken, ein umkämpftes Feld kippen oder ein neutrales Feld erobern.'],
        ['Was passiert bei Gleichstand auf einem Feld?', 'Haben beide Lager gleich viele Punkte auf einem Feld, ist es umkämpft und gehört niemandem – bis ein Lager wieder vorne liegt.'],
        ['Was ist Ruhm, und wie bekomme ich mehr davon?', 'Deine Primary-Op-Punkte zählen 1:1 als Ruhm. Dazu gibt es für beide Spieler je 1 Ruhm extra, wenn ihr mit einer Geländebedingung gespielt habt, und 1 weiteren, wenn es ein Nemesis-Spiel war. Beispiel: 5 Primary-Op-Punkte, mit Geländebedingung und als Nemesis-Spiel = 7 Ruhm. Ruhm sammelt sich in deinem Profil und wird später für Boni und Belohnungen wichtig.'],
        ['Wie funktioniert das Ranking?', 'Das Ranking rechnet die Seite automatisch aus allen eingetragenen Spielen. Standardmäßig zählen die Siege. Über die Knöpfe oben kannst du stattdessen nach Kampagnenpunkten, Ruhm, Siegpunkten oder Anzahl der Spiele sortieren. Bei Gleichstand entscheiden zuerst die Kampagnenpunkte, dann die Siegpunkte.', ['Zum Ranking', '#/ranking']],
        ['Wie steige ich am schnellsten auf?', 'Spiel oft – jedes Spiel bringt Punkte, auch eine Niederlage. Spiel die Primary Ops konsequent, denn sie zählen doppelt: als Siegpunkte und als Ruhm. Nimm Geländebedingungen mit, das gibt beiden Spielern Ruhm extra. Und trag jedes Spiel ein: Was nicht gemeldet ist, zählt nicht.'],
        ['Wie lese ich die Karte?', 'Jedes Hexfeld hat eine Nummer aus Buchstabe und Zahl, zum Beispiel D4 für das Herz der Stadt. Der Rand zeigt, wer das Feld hält: Blau, Rot oder Grün für neutral. Hält ein Lager mehrere Felder nebeneinander, färbt sich die Umgebung zu einem zusammenhängenden Gebiet. Tippe ein Feld an, um seinen Namen, seine Geländebedingung und seine Missionen zu sehen.', ['Zur Karte', '#/karte']]
      ] },
    { slug: 'ausblick', title: 'Was noch kommt', question: 'Was passiert im Lauf der Kampagne?',
      teaser: 'Gesperrte Felder, Secret Missions, das Nemesis-System und wo es Neuigkeiten gibt.',
      speech: '+++ Die Makropole schläft nie. Bleib wachsam. +++',
      qa: [
        ['Was bedeuten die Felder mit Schloss?', 'Diese Felder sind noch gesperrt. Sie öffnen sich im Lauf der Kampagne in zwei Wellen, und mit ihnen wächst die Karte. Was hinter einem Schloss liegt, erfahrt ihr erst, wenn es aufgeht.'],
        ['Was sind Secret Missions, und ab wann gibt es sie?', 'Jedes Feld hat vier Secret Missions. Sie schalten sich frei, sobald auf dem Feld genug Kampagnenpunkte gesetzt wurden. Es sind besondere Story-Missionen mit eigener Karte und eigenen Zielen, die ihr gezielt verabredet. Ab Februar geht es los.', ['Zu den Missionen', '#/missionen']],
        ['Wie funktioniert das Nemesis-System?', 'Verlierst du immer wieder gegen denselben Gegner, kannst du gegen ihn eine Fehde ausrufen – wenn ihr beide einverstanden seid. Ab dann bekommt der Verlierer pro Niederlage eine Nemesis-Stufe mit Vorteilen gegen seinen Erzfeind, und jede Stufe schließt die vorherigen ein. Weil eine Fehde mehr Story ins Spiel bringt, bekommen beide Spieler dafür Ruhm extra. Die Stufen stehen auf der Seite „Nemesis-System“.', ['Zur Nemesis-Seite', '#/nemesis']],
        ['Wie oft gibt es Neuigkeiten?', 'Alle 14 Tage endet eine Runde, und der Lagebericht zeigt, wer vorne liegt und welche Felder gewechselt haben. Neuigkeiten, neue Story-Kapitel und Termine kommen in die WhatsApp-Gruppe und auf den Discord-Server.', ['Zum Lagebericht', '#/bericht']]
      ] }
  ]
};
