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
  nemesis: {
    intro: 'Wer immer wieder gegen denselben Gegner verliert, bekommt gegen diesen Nemesis Vorteile – damit Revanchen spannend bleiben. Ein Nemesis-Spiel bringt außerdem beiden Spielern +1 Ruhm.',
    stages: [
      ['Stufe 1', 'Ein kostenloser Reroll.'],
      ['Stufe 2', 'Ein kostenloser Command Point.'],
      ['Stufe 3', 'Ein zusätzlicher Ausrüstungsgegenstand.'],
      ['Stufe 4', 'Siegpunkt-Vorsprung zu Spielbeginn.'],
      ['Stufe 5', 'Einen Ploy des Gegners verbieten – du kennst seine Tricks.']
    ],
    open: ['Ab wie vielen Niederlagen gegen denselben Gegner beginnt welche Stufe?', 'Schließt jede Stufe die vorherigen ein?', 'Wie viele Siegpunkte Vorsprung gibt Stufe 4?']
  },
  info: {
    mode: 'Standard = normales Kill-Team-Spiel. Narrativ = Story-Mission der Kampagne (folgt).',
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
  faq: [
    ['Wie trage ich ein Spiel ein?', 'Tippe auf „Spiel eintragen“. Du brauchst deinen Nickname und deinen Zugangscode von der Spielleitung. Einer der beiden Spieler trägt das Spiel für beide ein.'],
    ['Was sind Kampagnenpunkte (KP)?', 'Je 5 Siegpunkte gibt es 1 KP, der Sieger bekommt +1. KP setzt du auf Kartenfelder – 1 bis 4 pro Feld. Die Farbe mit den meisten KP auf einem Feld hält es.'],
    ['Was ist Ruhm?', 'Deine Primary-Op-Punkte zählen 1:1 als Ruhm. Dazu je +1 für beide Spieler, wenn ihr mit der Geländebedingung des Feldes oder ein Nemesis-Spiel gespielt habt. Ruhm wird für spätere Boni gesammelt.'],
    ['Wie funktioniert das Nemesis-System?', 'Ein Nemesis-Spiel bringt beiden Spielern +1 Ruhm. Alles Weitere steht auf der Seite „Nemesis“.'],
    ['Welche Lager gibt es?', 'Blau = Diener des Imperators, Rot = Helden der Revolution. In jedem Spiel treten zwei verschiedene Lager an.'],
    ['Warum wird mein Spiel abgelehnt?', 'Dieselben zwei Spieler mit denselben Lagern dürfen nur einmal in 48 Stunden melden. Eine Revanche mit getauschten Lagern ist erlaubt.'],
    ['Was bedeuten die Felder mit Schloss?', 'Diese Felder sind noch verdeckt oder gesperrt. Die Spielleitung öffnet sie im Laufe der Kampagne.'],
    ['Wie lese ich die Karte?', 'Jedes Hexfeld trägt eine Feldnummer aus Buchstabe und Zahl, z. B. D4 für das Herz der Stadt. Der Rand eines Feldes zeigt, wer es hält: Blau, Rot oder grün für neutral.'],
    ['Wie funktionieren die Szenarien?', 'Jedes Feld hat eine Bedingung (Spalte „Feldeffekte“). Spielt ihr auf einem Feld, gelten dessen Regeln. Narrative Szenarien werden unter „Missionen“ veröffentlicht.']
  ]
};
