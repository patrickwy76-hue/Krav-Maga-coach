/* ====================================================
   IKMF KRAV MAGA P1–P5 – OFFICIAL CURRICULUM DATA (2026)
   Source: "IKMF Krav Maga P1-P5.pdf" (© IKMF 2026, Avi Moyal)
   Note: German explanations, cues & 4-step guides are study aids,
   not official IKMF wording. Always verify details with your instructor.
==================================================== */

const STORAGE_KEY = 'ikmf_p2_coach_app_state_v2';

// Einheitliche Kategorien über alle Stufen P1–P5
const TECHNIQUE_CATEGORIES = [
    { id: 'all', label: 'Alle Kategorien' },
    { id: 'striking', label: 'Stellungen, Schläge & Tritte' },
    { id: 'defense', label: 'Abwehr (Schläge & Tritte)' },
    { id: 'release', label: 'Befreiungen, Griffe & Boden' },
    { id: 'weapon', label: 'Messer, Stock & Gegenstände' },
    { id: 'falls', label: 'Fallen, Rollen & Aufstehen' },
    { id: 'tactics', label: 'Taktik, Kampfspiele & Fitness' }
];

const DEFAULT_TECHNIQUES = [
    // ====================================================
    // P1 – PRACTITIONER LEVEL 1
    // ====================================================
    { id: 'p1_theory', code: 'P1A–B', level: 'P1', category: 'tactics', name_de: 'Geschichte, Sicherheit & Schwachstellen', name_en: 'History of Krav Maga and its founder: Imi Sde-Or (Lichtenfeld); Safety in training and vulnerable points', desc: 'Grundlagen zur Entstehung von Krav Maga, Trainings-Sicherheit und verwundbaren Körperstellen.', youtube: '', notes: '' },
    { id: 'p1_stance', code: 'P1C', level: 'P1', category: 'striking', name_de: 'Stellungen & Bewegung', name_en: 'Stances and movements: passive & semi passive stance, fighting (outlet) stance, moving to different directions', desc: 'Passive und halb-passive Stellung, Kampfstellung (Fighting Stance) sowie Bewegung in alle Richtungen ohne Beine zu kreuzen.', youtube: '', notes: '' },
    { id: 'p1_punches', code: 'P1D', level: 'P1', category: 'striking', name_de: 'Gerade Schläge & Handballenstoss', name_en: 'Straight punches: palm-heel strike, straight left punch, straight right punch', desc: 'Handballenstoss sowie gerader linker und rechter Fauststoss entlang der Zentrallinie mit aktiver Deckung.', youtube: '', notes: '' },
    { id: 'p1_palm_elbow', code: 'P1E', level: 'P1', category: 'striking', name_de: 'Ellbogenschläge horizontal', name_en: 'Elbow strikes – horizontal: inward, sideways, backward', desc: 'Horizontale Ellbogenschläge nach innen, zur Seite und nach hinten aus voller Hüftrotation.', youtube: '', notes: '' },
    { id: 'p2_hammerfists', code: 'P1F', level: 'P1', category: 'striking', name_de: 'Hammerfäuste', name_en: 'Hammer punches: horizontal (sideways, backward), vertical (forward, downward, backward and up)', desc: 'Hammerfaustschläge horizontal (zur Seite, nach hinten) und vertikal (nach vorne, unten, hinten und oben).', youtube: '', notes: '' },
    { id: 'p1_kicks', code: 'P1G1–G2', level: 'P1', category: 'striking', name_de: 'Knie & Front Kick', name_en: 'Kicks: knee kick – straight up, regular front kick', desc: 'Gerader Kniestoss nach oben und regulärer Vorwärtstritt (Front Kick) mit sauberer Hüftstreckung.', youtube: '', notes: '' },
    { id: 'p2_side_kick', code: 'P1G3', level: 'P1', category: 'striking', name_de: 'Seitwärtstritt (Side Kick)', name_en: 'Kicks: side kick', desc: 'Seitwärtstritt mit Ferse/Fusskante, Knie eng am Körper vorbeigeführt.', youtube: '', notes: '' },
    { id: 'p1_combos', code: 'P1H', level: 'P1', category: 'striking', name_de: 'Kombinationen in alle Richtungen', name_en: 'Combinations of attacks (using P1 techniques): attacks to all directions', desc: 'Flüssige Angriffskombinationen mit allen P1-Schlägen und Tritten in verschiedene Richtungen.', youtube: '', notes: '' },
    { id: 'p1_360_outside', code: 'P1I', level: 'P1', category: 'defense', name_de: '360°-Aussenabwehr (Daumen innen)', name_en: 'Outside defenses "360" short distance thumb in: vs. circular attacks (with or without a knife) from the front and counterattack', desc: 'Kurze Aussenabwehr (360°, Daumen innen) gegen kreisförmige Angriffe mit oder ohne Messer von vorne, mit gleichzeitigem Konter.', youtube: '', notes: '' },
    { id: 'p1_inside', code: 'P1J', level: 'P1', category: 'defense', name_de: 'Inside Defense gegen gerade Schläge', name_en: 'Inside defenses vs. straight punches (at a rhythm of one and a half beats): inside defense & counterattack (from semi-passive stance)', desc: 'Innenabwehr gegen gerade Schläge mit Konter im Rhythmus «eineinhalb Schläge», aus der halb-passiven Stellung.', youtube: '', notes: '' },
    { id: 'p1_prevention', code: 'P1K', level: 'P1', category: 'defense', name_de: 'Prävention (Angriff verhindern)', name_en: 'Prevention: preventing attack by kicking; by punching or inside defense; "educational stop" (palm); preventing side head lock by sliding backwards', desc: 'Angriff frühzeitig stoppen per Tritt, Schlag/Inside Defense, «Educational Stop» mit der Handfläche oder Zurückgleiten gegen seitlichen Headlock.', youtube: '', notes: '' },
    { id: 'p1_choke_pluck', code: 'P1L', level: 'P1', category: 'release', name_de: 'Würge-Befreiung (Plucking)', name_en: 'Release from chokes – plucking types: from the front, from the side, from behind', desc: 'Befreiung aus Würgegriffen von vorne, von der Seite und von hinten durch explosives Zupfen (Pluck) und sofortigen Konter.', youtube: '', notes: '' },
    { id: 'p2_headlock_stand', code: 'P1M', level: 'P1', category: 'release', name_de: 'Befreiung aus seitlichem Headlock', name_en: 'Release from head lock: release from side head lock', desc: 'Befreiung aus dem seitlichen Schwitzkasten im Stand mit Base-Sicherung und direktem Konter.', youtube: '', notes: '' },
    { id: 'p1_fall_getup', code: 'P1N', level: 'P1', category: 'falls', name_de: 'Aufstehen vom Boden', name_en: 'Getting up from the ground: forward, backwards, turn to sprint position', desc: 'Taktisches Aufstehen nach vorne, nach hinten sowie Drehen in die Sprint-Position unter ständiger Deckung.', youtube: '', notes: '' },
    { id: 'p1_choke_ground_side', code: 'P1O', level: 'P1', category: 'release', name_de: 'Würge-Befreiung am Boden (von der Seite)', name_en: 'Releases while on the ground: release from a choke from the side', desc: 'Befreiung aus einem Würgegriff von der Seite in Bodenlage.', youtube: '', notes: '' },
    { id: 'p1_breakfall', code: 'P1P', level: 'P1', category: 'falls', name_de: 'Fallschule vorwärts gegen die Wand', name_en: 'Dealing with falls: forward soft break-fall to a wall', desc: 'Weiches Abfangen nach vorne gegen eine Wand zum Schutz von Kopf und Handgelenken.', youtube: '', notes: '' },
    { id: 'p1_shield', code: 'P1Q', level: 'P1', category: 'weapon', name_de: 'Alltagsgegenstände als Schild', name_en: 'Using common objects as weapons for self-defense: shield-type objects', desc: 'Einsatz von schildähnlichen Alltagsgegenständen (z. B. Tasche, Rucksack, Stuhl) zur Selbstverteidigung.', youtube: '', notes: '' },
    { id: 'p1_simulation', code: 'P1R', level: 'P1', category: 'tactics', name_de: 'Simulation & Taktik (2 Angreifer / Zombie)', name_en: 'Simulation and tactics: searching and attacking 2 attackers holding a punch pad; zombie game (2 vs. 1): prevention + choke releases', desc: 'Zwei Angreifer mit Pratze suchen und angreifen sowie «Zombie-Spiel» (2 gegen 1) mit Prävention und Würge-Befreiungen.', youtube: '', notes: '' },
    { id: 'p1_fitness', code: 'P1 Fitness', level: 'P1', category: 'tactics', name_de: 'Fitness P1', name_en: 'Fitness: sit-ups (touch mat) + push ups (hand release) + squats (over 90 degree)', desc: 'Sit-ups (Matte berühren), Liegestütze (Hände lösen) und Kniebeugen (über 90°).', youtube: '', notes: '' },

    // ====================================================
    // P2 – PRACTITIONER LEVEL 2
    // ====================================================
    { id: 'p2_hooks', code: 'P2A1', level: 'P2', category: 'striking', name_de: 'Haken (Hook Punch)', name_en: 'Circular punches: hook punch', desc: 'Kurzer kreisförmiger Schlag aus Fuss- und Hüftrotation bei geschlossener Gegenhand.', youtube: '', notes: '' },
    { id: 'p2_uppercut', code: 'P2A2', level: 'P2', category: 'striking', name_de: 'Aufwärtshaken (Uppercut)', name_en: 'Circular punches: uppercut', desc: 'Kreisförmiger Schlag von unten aus den Beinen und der Hüfte nach oben.', youtube: '', notes: '' },
    { id: 'p2_vertical_elbows', code: 'P2B', level: 'P2', category: 'striking', name_de: 'Ellbogenschläge vertikal', name_en: 'Elbow strikes – vertical: upwards, downwards, to the rear, rear and up', desc: 'Vertikale Ellbogenschläge nach oben, nach unten, nach hinten sowie nach hinten-oben.', youtube: '', notes: '' },
    { id: 'p2_punch_movement', code: 'P2C', level: 'P2', category: 'striking', name_de: 'Schläge mit Bewegung', name_en: 'Punches with directional movement: straight punch in advance, straight punch and retreat', desc: 'Gerader Schlag im Vorrücken und im Rückzug, jeweils aus halb-passiver Stellung und aus Kampfstellung.', youtube: '', notes: '' },
    { id: 'p2_stomp_getup', code: 'P2D1', level: 'P2', category: 'striking', name_de: 'Stampftritt beim Aufstehen aus der Guard', name_en: 'Kicks: stomp downward while getting up from guard position (start with two knees still on ground)', desc: 'Stampftritt nach unten beim Aufstehen aus der Guard-Position (Start mit beiden Knien am Boden).', youtube: '', notes: '' },
    { id: 'p2_def_front_kick', code: 'P2D2', level: 'P2', category: 'striking', name_de: 'Defensiver Tritt nach vorne', name_en: 'Kicks: defensive kick forward', desc: 'Defensiver Vorwärtstritt zum Stoppen und Distanzhalten gegen einen angreifenden Gegner.', youtube: '', notes: '' },
    { id: 'p2_roundhouse', code: 'P2D3', level: 'P2', category: 'striking', name_de: 'Roundhouse Kick (horizontal & diagonal)', name_en: 'Kicks: roundhouse kick – horizontal, diagonal', desc: 'Halbkreistritt horizontal und diagonal mit ausgedrehtem Standfuss und voller Hüftdrehung.', youtube: '', notes: '' },
    { id: 'p2_inside_simultan', code: 'P2E1', level: 'P2', category: 'defense', name_de: 'Inside Defense mit simultanem Konter', name_en: 'Inside defense (with palm or forearm) against straight punches: simultaneous counterattack', desc: 'Innenabwehr (Handfläche oder Unterarm) gegen gerade Schläge mit gleichzeitig treffendem Konter.', youtube: '', notes: '' },
    { id: 'p2_inside_lean', code: 'P2E2', level: 'P2', category: 'defense', name_de: 'Inside Defense mit Zurücklehnen & diagonal', name_en: 'Inside defense against straight punches: with leaning back and diagonal', desc: 'Innenabwehr gegen gerade Schläge mit Ausweichbewegung nach hinten und diagonal.', youtube: '', notes: '' },
    { id: 'p2_inside_same_side', code: 'P2E3', level: 'P2', category: 'defense', name_de: 'Inside Defense: vorne links gegen vorne links', name_en: 'Inside defense against straight punches: front left against front left', desc: 'Innenabwehr gegen geraden Führhandschlag, wenn beide mit links vorne stehen.', youtube: '', notes: '' },
    { id: 'p2_outside_hook', code: 'P2F1', level: 'P2', category: 'defense', name_de: 'Outside Defense gegen Haken', name_en: 'Outside defenses: defense vs. hook punch short distance thumb up', desc: 'Aussenabwehr gegen Haken auf kurze Distanz mit Daumen oben aus der Kampfstellung.', youtube: '', notes: '' },
    { id: 'p2_outside_defense', code: 'P2F2', level: 'P2', category: 'defense', name_de: 'Outside Defense gegen gerade Schläge', name_en: 'Outside defense vs. straight punches (upward and forward with diagonal forearm 4)', desc: 'Aussenabwehr gegen gerade Schläge nach oben und vorne mit diagonalem Unterarm («4») aus passiver Stellung.', youtube: '', notes: '' },
    { id: 'p2_stopkick_heel', code: 'P2G1–G2', level: 'P2', category: 'defense', name_de: 'Stopptritt mit der Ferse (aussen / innen)', name_en: 'Leg defenses against kicks: stop kick with heel outwards, stop kick with heel inwards', desc: 'Beinabwehr gegen Tritte: Stopptritt mit der Ferse nach aussen und nach innen.', youtube: '', notes: '' },
    { id: 'p2_shin_defense', code: 'P2G3–G4', level: 'P2', category: 'defense', name_de: 'Schienbein-Abwehr gegen Tritte', name_en: 'Leg defenses: deflection inside defense with the shin vs. regular kick; blocking defense with shin vs. low roundhouse kick', desc: 'Innenabwehr mit dem Schienbein gegen Front Kick sowie Schienbein-Block gegen tiefen Roundhouse Kick.', youtube: '', notes: '' },
    { id: 'p2_knife_front', code: 'P2H1', level: 'P2', category: 'weapon', name_de: 'Messer-Bedrohung von vorne', name_en: 'Defenses against knife threat: from the front – at medium range', desc: 'Abwehr gegen Messer-Bedrohung von vorne auf mittlerer Höhe (nur mit Trainingsmesser üben).', youtube: '', notes: '' },
    { id: 'p2_knife_back', code: 'P2H2', level: 'P2', category: 'weapon', name_de: 'Messer-Bedrohung von hinten', name_en: 'Defenses against knife threat: from the back – at medium range', desc: 'Abwehr gegen Messer-Bedrohung von hinten auf mittlerer Höhe.', youtube: '', notes: '' },
    { id: 'p2_knife_side', code: 'P2H3', level: 'P2', category: 'weapon', name_de: 'Messer-Bedrohung von der Seite', name_en: 'Defenses against knife threat: from the side – at medium range (in front and behind the arm)', desc: 'Abwehr gegen Messer-Bedrohung von der Seite auf mittlerer Höhe (vor und hinter dem Arm).', youtube: '', notes: '' },
    { id: 'p2_knife_high', code: 'P2H4', level: 'P2', category: 'weapon', name_de: 'Messer-Bedrohung hoch (Seite / hinten)', name_en: 'Defenses against knife threat: from side or back – high (above the shoulder)', desc: 'Abwehr gegen hohe Messer-Bedrohung von der Seite oder von hinten (über der Schulter).', youtube: '', notes: '' },
    { id: 'p2_rear_armbar_throat', code: 'P2I1', level: 'P2', category: 'release', name_de: 'Headlock von hinten: Arm vorne am Hals', name_en: 'Release from head locks from the rear: arm-bar to front of throat (pressure on the windpipe)', desc: 'Befreiung bei Armdruck von hinten vorne gegen die Luftröhre.', youtube: '', notes: '' },
    { id: 'p2_rear_armbar_sides', code: 'P2I2', level: 'P2', category: 'release', name_de: 'Headlock von hinten: Druck seitlich am Hals', name_en: 'Release from head locks from the rear: arm-bar to both sides of the neck (carotid artery pressure)', desc: 'Befreiung bei Würgedruck von hinten auf beide Halsseiten (Halsschlagader).', youtube: '', notes: '' },
    { id: 'p2_rear_mouth', code: 'P2I3', level: 'P2', category: 'release', name_de: 'Hand vor dem Mund von hinten', name_en: 'Release from hand covering mouth from the rear', desc: 'Befreiung, wenn von hinten eine Hand auf den Mund gedrückt wird.', youtube: '', notes: '' },
    { id: 'p2_breakfalls', code: 'P2J1–J2', level: 'P2', category: 'falls', name_de: 'Fallschule vorwärts & rückwärts', name_en: 'Dealing with falls: forward soft break-fall to the floor, backward break-fall', desc: 'Weiches Abfangen vorwärts zum Boden und sichere Fallschule rückwärts.', youtube: '', notes: '' },
    { id: 'p2_rolls', code: 'P2J3–J4', level: 'P2', category: 'falls', name_de: 'Rolle vorwärts & rückwärts', name_en: 'Dealing with falls: forward roll, backward roll', desc: 'Diagonale Rolle vorwärts und Rolle rückwärts mit kontrolliertem Aufstehen.', youtube: '', notes: '' },
    { id: 'p2_choke_ground', code: 'P2K1', level: 'P2', category: 'release', name_de: 'Würge-Befreiung am Boden (Mount)', name_en: 'Release while on the ground: release from chokes where the attacker is sitting on the defender (mount position)', desc: 'Befreiung aus Würgegriffen, wenn der Angreifer in der Mount auf dir sitzt (Trap, Bridge & Roll).', youtube: '', notes: '' },
    { id: 'p2_stick_use', code: 'P2L1', level: 'P2', category: 'weapon', name_de: 'Stockähnliche Gegenstände benutzen', name_en: 'Using common objects: using stick type objects for self defense', desc: 'Stockähnliche Alltagsgegenstände selbst effektiv zur Verteidigung einsetzen.', youtube: '', notes: '' },
    { id: 'p2_multiple_attackers', code: 'P2M1–M2', level: 'P2', category: 'tactics', name_de: 'Zwei Angreifer (Kreisen & Pratzen)', name_en: 'Simulation and tactics: defense vs. 2 attackers circling and performing all previously taught attacks; striking combinations vs. 2 attackers holding a punch pad', desc: 'Verteidigung gegen 2 kreisende Angreifer sowie Schlagkombinationen gegen 2 Angreifer mit Pratzen.', youtube: '', notes: '' },
    { id: 'p2_slow_fighting', code: 'P2M3', level: 'P2', category: 'tactics', name_de: 'Slow Fighting (P2)', name_en: 'Simulation and tactics: slow fighting', desc: 'Kontrolliertes, langsames Kämpfen zur Schulung von Übersicht, Balance und Übergängen.', youtube: '', notes: '' },
    { id: 'p2_fitness', code: 'P2 Fitness', level: 'P2', category: 'tactics', name_de: 'Fitness P2', name_en: 'Fitness: burpees over partner in plank', desc: 'Burpees über einen Partner in der Planke.', youtube: '', notes: '' },

    // ====================================================
    // P3 – PRACTITIONER LEVEL 3 (Offizieller IKMF 2026 Lehrplan)
    // ====================================================
    { id: 'p3_low_punches', code: 'P3A1', level: 'P3', category: 'striking', name_de: 'Tiefe Schläge zum Körper + Haken zum Kopf', name_en: 'Punches: low punches (to body & finish with a hook punch to the head)', desc: 'Tiefe Schläge zum Körper mit anschliessendem Haken zum Kopf als Finishing-Kombination.', youtube: '', notes: '' },
    { id: 'p3_kicks_place', code: 'P3B1', level: 'P3', category: 'striking', name_de: 'Tritte am Platz (P1 & P2)', name_en: 'Kicks: in place (as per P1 & P2)', desc: 'Alle bisherigen P1- und P2-Tritte sauber aus dem Stand ausgeführt.', youtube: '', notes: '' },
    { id: 'p3_kicks_movement', code: 'P3B2', level: 'P3', category: 'striking', name_de: 'Tritte im Vorrücken & Rückzug (alle Richtungen)', name_en: 'Kicks – advancing and retreating (to all directions): stepping (P3B2.1), crossing (P3B2.2), with slide (P3B2.3)', desc: 'Tritte in Bewegung in alle Richtungen: mit Schritt (Stepping), Kreuzschritt (Crossing) und Nachziehschritt (Slide).', youtube: '', notes: '' },
    { id: 'p3_hand_def_groin', code: 'P3C1', level: 'P3', category: 'defense', name_de: 'Handabwehr gegen Tritt in die Weichteile', name_en: 'Hand defenses vs. regular kick to the groin: inside defense reflexive with open hand (P3C1.1), outside scooping defense (P3C1.2)', desc: 'Reflexive Innenabwehr mit offener Hand sowie schöpfende Aussenabwehr (Scooping) gegen Vorwärtstritt zu den Weichteilen.', youtube: '', notes: '' },
    { id: 'p3_forearm_def_high_kick', code: 'P3C2', level: 'P3', category: 'defense', name_de: 'Unterarm-Innenabwehr gegen hohen Defensiv-Tritt', name_en: 'Hand defenses vs. kicks: inside defense with the forearm vs. high defensive kick', desc: 'Innenabwehr mit dem Unterarm gegen einen hohen defensiven Tritt.', youtube: '', notes: '' },
    { id: 'p3_bearhug_free_front', code: 'P3D1', level: 'P3', category: 'release', name_de: 'Bear Hug von vorne hoch (Arme frei)', name_en: 'Releases from bear hugs – arms free: bear hug from the front-high', desc: 'Befreiung aus hoher Umklammerung von vorne bei freien Armen.', youtube: '', notes: '' },
    { id: 'p3_bearhug_free_rear', code: 'P3D2', level: 'P3', category: 'release', name_de: 'Bear Hug von hinten (Arme frei)', name_en: 'Releases from bear hugs – arms free: bear hug from the rear – elbow strikes to the head (P3D2.1), levering the attacker\'s fingers (P3D2.2)', desc: 'Befreiung aus Umklammerung von hinten bei freien Armen: Ellbogenschläge zum Kopf und Fingerhebel.', youtube: '', notes: '' },
    { id: 'p3_bearhug_caught_front', code: 'P3E1', level: 'P3', category: 'release', name_de: 'Bear Hug von vorne (Arme eingeklemmt)', name_en: 'Releases from bear hugs – arms caught: bear hug from the front', desc: 'Befreiung aus Umklammerung von vorne mit eingeklemmten Armen (Base, Raum schaffen, Konter).', youtube: '', notes: '' },
    { id: 'p3_bearhug_caught_rear', code: 'P3E2', level: 'P3', category: 'release', name_de: 'Bear Hug von hinten (Arme eingeklemmt)', name_en: 'Releases from bear hugs – arms caught: bear hug from the rear – high from elbow height and above (P3E2.1), low bear hug (P3E2.2)', desc: 'Befreiung aus Umklammerung von hinten mit eingeklemmten Armen: hoch (ab Ellbogenhöhe) und tief.', youtube: '', notes: '' },
    { id: 'p3_wrist_one_hand', code: 'P3F1–F2', level: 'P3', category: 'release', name_de: 'Handgelenk-Befreiung (einhändig tief & hoch)', name_en: 'Releases wrist/hand grabs: hand grabbing wrist low holds – across & diagonally (P3F1.1–1.2); high holds – across & diagonally (P3F2.1–2.2)', desc: 'Befreiung aus einhändigem Handgelenkgriff tief und hoch, jeweils gerade (Across) und diagonal. Prävention & Konter haben Priorität.', youtube: '', notes: '' },
    { id: 'p3_wrist_two_on_one', code: 'P3F3', level: 'P3', category: 'release', name_de: 'Beide Hände greifen ein Handgelenk', name_en: 'Releases wrist/hand grabs: both hands grabbing one wrist – low holds (P3F3.1), high holds (P3F3.2)', desc: 'Befreiung, wenn der Angreifer mit beiden Händen ein Handgelenk greift (tief und hoch).', youtube: '', notes: '' },
    { id: 'p3_wrist_two_on_two', code: 'P3F4', level: 'P3', category: 'release', name_de: 'Beide Hände greifen beide Handgelenke', name_en: 'Releases wrist/hand grabs: both hands grabbing both wrists – low holds (P3F4.1), high holds (P3F4.2)', desc: 'Befreiung, wenn beide Handgelenke von vorne tief oder hoch festgehalten werden.', youtube: '', notes: '' },
    { id: 'p3_wrist_behind', code: 'P3F5', level: 'P3', category: 'release', name_de: 'Beide Handgelenke von hinten gegriffen', name_en: 'Releases wrist/hand grabs: both hands grabbing both wrists from behind – release with counterattack (P3F5.1), soft release (P3F5.2)', desc: 'Befreiung aus beidhändigem Handgelenkgriff von hinten: mit Gegenangriff sowie sanfte Lösung.', youtube: '', notes: '' },
    { id: 'p3_handshake', code: 'P3F6', level: 'P3', category: 'release', name_de: 'Befreiung aus festem Händedruck', name_en: 'Release from a strong handshake: chopping movement with free forearm to assailant\'s wrist (P3F6.1); soft solution using leverage on thumb joint (P3F6.2)', desc: 'Befreiung aus starkem Händedruck per Unterarm-Hackbewegung zum Handgelenk oder sanft über Daumenhebel.', youtube: '', notes: '' },
    { id: 'p3_falls', code: 'P3G1–G3', level: 'P3', category: 'falls', name_de: 'Fallschule seitwärts, Drehung rückwärts & hohe Rolle', name_en: 'Dealing with falls: sideways break fall (P3G1), backwards fall – turn and soft break fall (P3G2), forward high roll (P3G3)', desc: 'Seitliche Fallschule, Rückwärtsfall mit Drehung ins weiche Abfangen sowie hohe Vorwärtsrolle.', youtube: '', notes: '' },
    { id: 'p3_headlock_ground', code: 'P3H1–H2', level: 'P3', category: 'release', name_de: 'Seitlicher Headlock am Boden', name_en: 'Releases from side head locks while on the ground: pull assailant\'s face backwards, push head to floor & climb on him (P3H1); one arm caught, head very low – strike back of head & climb on back (P3H2)', desc: 'Befreiung aus seitlichem Schwitzkasten am Boden in zwei Varianten: Gesicht nach hinten ziehen & aufsteigen bzw. bei tiefem Kopf Nacken schlagen & auf den Rücken kommen.', youtube: '', notes: '' },
    { id: 'p3_knife_use', code: 'P3I1', level: 'P3', category: 'weapon', name_de: 'Messer-Führung & Angriffsrichtungen', name_en: 'Ways of using/holding the knife: downward, upward, straight, slashing attack (different directions)', desc: 'Verständnis von Griffarten und Angriffsrichtungen (abwärts, aufwärts, gerade, schneidend) als Grundlage für realistisches Training.', youtube: '', notes: '' },
    { id: 'p3_knife_charge', code: 'P3J1', level: 'P3', category: 'weapon', name_de: 'Abwehr gegen anstürmenden Messerangreifer (2 m)', name_en: 'Defense against an attacker charging with a knife (at 2m distance): regular front kick', desc: 'Stoppen eines auf ca. 2 m Distanz mit dem Messer anstürmenden Angreifers mittels Front Kick.', youtube: '', notes: '' },
    { id: 'p3_knife_object', code: 'P3K1', level: 'P3', category: 'weapon', name_de: 'Klingenähnliche Alltagsgegenstände einsetzen', name_en: 'Use of common objects – knife type: basic attacks – slashes and stabs – five major directions', desc: 'Grundlegende Schnitte und Stiche in fünf Hauptrichtungen mit messerähnlichen Gegenständen.', youtube: '', notes: '' },
    { id: 'p3_tactics', code: 'P3L1–L3', level: 'P3', category: 'tactics', name_de: 'Kampfspiele & Taktik (3 Angreifer / Augen zu)', name_en: 'Fighting games and tactics: releases & late releases with eyes closed (P3L1); defense vs. 3 assailants – knife ice-pick, kick, punch (P3L2); release from two attackers grabbing wrists and pulling (P3L3)', desc: 'Befreiungen mit geschlossenen Augen (sanft/hart), Verteidigung gegen 3 Angreifer (Messer, Kick, Schlag) sowie Befreiung gegen 2 Angreifer, die an den Handgelenken ziehen.', youtube: '', notes: '' },
    { id: 'p3_slow_fitness', code: 'P3M1 / Fitness', level: 'P3', category: 'tactics', name_de: 'Slow Fighting & Fitness P3', name_en: 'Fighting skills: slow fighting (P3M1); Fitness: clapping push-ups + jump squats + switch blade (elbows to knees)', desc: 'Slow Fighting sowie P3-Fitness: Klatsch-Liegestütze, Sprung-Kniebeugen und Switch Blade (Ellbogen zu Knien).', youtube: '', notes: '' },

    // ====================================================
    // P4 – PRACTITIONER LEVEL 4 (Offizieller IKMF 2026 Lehrplan)
    // ====================================================
    { id: 'p4_falls', code: 'P4A1–A2', level: 'P4', category: 'falls', name_de: 'Fallschule aus Höhe & Rolle mit Stampftritt', name_en: 'Dealing with falls: backward break fall from height (P4A1); forward roll (remain on the ground) followed by a stomp kick (P4A2)', desc: 'Rückwärtsfallschule aus erhöhter Position sowie Vorwärtsrolle (am Boden bleiben) gefolgt von einem Stampftritt.', youtube: '', notes: '' },
    { id: 'p4_kicks_back', code: 'P4B1–B2', level: 'P4', category: 'striking', name_de: 'Rückwärtstritte (regulär & defensiv)', name_en: 'Kicks: regular (vertical) kick backwards – 2 main distances (P4B1); defensive back kick (P4B2)', desc: 'Regulärer (vertikaler) Tritt nach hinten auf zwei Hauptdistanzen sowie defensiver Back Kick.', youtube: '', notes: '' },
    { id: 'p4_scissor_kick', code: 'P4B3', level: 'P4', category: 'striking', name_de: 'Scherentritt (Scissor Kick)', name_en: 'Kicks: regular scissor kick', desc: 'Regulärer Scherentritt (Scissor Kick) aus der Bewegung.', youtube: '', notes: '' },
    { id: 'p4_def_low_punches', code: 'P4C1–C2', level: 'P4', category: 'defense', name_de: 'Abwehr gegen tiefe gerade Schläge / Uppercut', name_en: 'Defense vs. low straight punches: outside scooping defense (P4C1); inside front forearm defense vs. straight/uppercut punch (P4C2)', desc: 'Schöpfende Aussenabwehr sowie vordere Unterarm-Innenabwehr gegen tiefe gerade Schläge und Uppercuts.', youtube: '', notes: '' },
    { id: 'p4_inside_forearm', code: 'P4D1–D2', level: 'P4', category: 'defense', name_de: 'Unterarm-Innenabwehr (Ellbogen hoch, Faust tief)', name_en: 'Inside forearm defenses vs. punches (elbow high and fist low): medium height vs. straight punch to ribs (P4D1); high defense vs. straight punch to head (P4D2)', desc: 'Unterarm-Innenabwehr mit hohem Ellbogen und tiefer Faust gegen gerade Schläge auf Rippen- und Kopfhöhe.', youtube: '', notes: '' },
    { id: 'p4_def_two_straights', code: 'P4E1–E2', level: 'P4', category: 'defense', name_de: 'Inside Defense gegen 2 gerade Schläge (links/rechts)', name_en: 'Inside defense vs. combination of two straight punches left/right: defenses with both palms one after the other & counterattack (P4E1); hand defenses with lean back & regular kick (P4E2)', desc: 'Abwehr gegen Links-Rechts-Kombination: nacheinander mit beiden Handflächen + Konter, oder mit Zurücklehnen + Front Kick.', youtube: '', notes: '' },
    { id: 'p4_def_combo_one_both', code: 'P4F1–F2', level: 'P4', category: 'defense', name_de: 'Abwehr gegen Kombi (gerade + rund)', name_en: 'Inside & outside defense vs. punches combinations: two defenses with one hand vs. one straight & one circular (P4F1); two defenses with both hands vs. one straight & one circular (P4F2)', desc: 'Zwei Abwehrbewegungen gegen eine Kombination aus geradem und kreisförmigem Schlag – sowohl mit einer Hand als auch mit beiden Händen.', youtube: '', notes: '' },
    { id: 'p4_outside_stabbing_slap', code: 'P4F3–F4', level: 'P4', category: 'defense', name_de: 'Stabbing Outside Defense (diagonal / nach Griff)', name_en: 'Outside defense stabbing long distance thumb up vs. diagonal downward single punch/slap (P4F3); two outside defenses – right thumb out vs. shirt grab, followed by left stabbing defense thumb up (P4F4)', desc: 'Lange stechende Aussenabwehr (Daumen oben) gegen diagonalen Schlag/Ohrfeige (ohne Waffe erkannt) sowie Doppelabwehr nach T-Shirt-Griff.', youtube: '', notes: '' },
    { id: 'p4_def_high_roundhouse', code: 'P4G1–G3', level: 'P4', category: 'defense', name_de: 'Abwehr gegen hohen Roundhouse Kick', name_en: 'Defenses vs. high roundhouse kick: outside forearm + kick counter (P4G1); outside forearm + diagonal advance & kick (P4G2); both forearms while turning body + diagonal advance (P4G3)', desc: 'Drei Abwehrvarianten gegen hohen Roundhouse Kick: einarmiger Unterarmblock + Trittkonter, mit diagonalem Vorrücken oder Doppel-Unterarmblock mit Körperdrehung.', youtube: '', notes: '' },
    { id: 'p4_choke_push', code: 'P4H1–H2', level: 'P4', category: 'release', name_de: 'Würgen mit Schubsen (von vorne & hinten)', name_en: 'Releases from pushing/pulling chokes: from the front while being pushed backwards – body turn & upper arm release (P4H1); from the rear while being pushed forwards – body turn & upper arm release (P4H2)', desc: 'Befreiung aus Würgegriff mit Schubsen von vorne (rückwärts) oder von hinten (vorwärts) durch Körperdrehung und Oberarm-Lösung.', youtube: '', notes: '' },
    { id: 'p4_choke_pull_bag', code: 'P4H3', level: 'P4', category: 'release', name_de: 'Würgen mit Ziehen von hinten & Plastiksack', name_en: 'Choke from the rear while being pulled backwards: pluck, turn & attack (P4H3.1); pluck, turn & lever wrist from sitting position (P4H3.2); release from plastic bag choke from behind (P4H3.3)', desc: 'Befreiung beim Zurückziehen von hinten (Pluck/Drehen, sitzend mit Handgelenkhebel) sowie Befreiung aus einem Plastiksack-Würgeangriff von hinten.', youtube: '', notes: '' },
    { id: 'p4_guillotine', code: 'P4I1', level: 'P4', category: 'release', name_de: 'Befreiung aus Guillotine (tiefer Headlock von vorne)', name_en: 'Release from head locks: low from the front (guillotine)', desc: 'Befreiung aus dem tiefen Schwitzkasten von vorne (Guillotine).', youtube: '', notes: '' },
    { id: 'p4_full_nelson', code: 'P4J1–J2', level: 'P4', category: 'release', name_de: 'Full Nelson: Prävention & Befreiung', name_en: 'Releases from full nelson: preventing nelson hold (P4J1); release by scraping and leveraging fingers (P4J2)', desc: 'Verhindern eines Full Nelson sowie Befreiung durch Abstreifen und Fingerhebel.', youtube: '', notes: '' },
    { id: 'p4_stick_overhead', code: 'P4K1–K2', level: 'P4', category: 'weapon', name_de: 'Stockabwehr von oben (Live & Dead Side)', name_en: 'Defense against stick attack – overhead swing using outside long stabbing defense thumb up: live side bursting inside (P4K1); dead side bursting outside (P4K2)', desc: 'Lange stechende Aussenabwehr (Daumen oben) gegen Stockangriff von oben: Burst zur Innenseite (Live Side) und zur Aussenseite (Dead Side).', youtube: '', notes: '' },
    { id: 'p4_tactics', code: 'P4L1–L3', level: 'P4', category: 'tactics', name_de: 'Kampfspiele & Taktik (360° / 3–4 Angreifer)', name_en: 'Fighting games & tactics (P1–P4): 360° releases eyes closed – nelson, guillotine, chokes, arm locks (P4L1); vs. 4 attackers eyes open – stick, kicks, punches (P4L2); attack combos vs. 3 (P4L3)', desc: 'Unbekannte 360°-Angriffe mit geschlossenen Augen, Abwehr gegen 4 Angreifer (Stock, Kicks, Schläge) sowie Angriffskombinationen gegen 3 Angreifer.', youtube: '', notes: '' },
    { id: 'p4_fighting_fitness', code: 'P4M1 / Fitness', level: 'P4', category: 'tactics', name_de: 'Light Fighting & Fitness P4', name_en: 'Fighting skills: light fighting with minimal protective gear (light contact) (P4M1); Fitness: push-ups + squats + sit-ups', desc: 'Leichtkontakt-Sparring mit minimaler Schutzausrüstung sowie P4-Fitness (Liegestütze, Kniebeugen, Sit-ups).', youtube: '', notes: '' },

    // ====================================================
    // P5 – PRACTITIONER LEVEL 5 (Offizieller IKMF 2026 Lehrplan)
    // ====================================================
    { id: 'p5_rolls_falls', code: 'P5A1', level: 'P5', category: 'falls', name_de: 'Kombinationen aus Rollen & Fallschule', name_en: 'Rolls and break-falls: combinations of rolls and break-falls', desc: 'Flüssige Kombinationen verschiedener Rollen und Fallschulen aus der Bewegung.', youtube: '', notes: '' },
    { id: 'p5_def_groin_kick', code: 'P5B1–B2', level: 'P5', category: 'defense', name_de: 'Abwehr gegen Front Kick (Stabbing & Diagonal)', name_en: 'Defense vs. regular kick (to groin): from the front stabbing defense with rear forearm in fighting stance (P5B1); from diagonal inside defense with low fist, high elbow in passive stance (P5B2)', desc: 'Stechende Abwehr von vorne mit hinterem Unterarm (Kampfstellung) sowie diagonale Innenabwehr mit tiefer Faust/hohem Ellbogen (passive Stellung).', youtube: '', notes: '' },
    { id: 'p5_bearhug_front', code: 'P5C1–C3', level: 'P5', category: 'release', name_de: 'Bear Hug von vorne (tief, angehoben & sanft)', name_en: 'Release from bear hugs from the front: low bear hug arms free (P5C1); bear hug while lifted arms caught & free (P5C2); soft release arms free using leverage on assailant\'s neck (P5C3)', desc: 'Befreiung aus tiefer Umklammerung von vorne (Arme frei), beim Angehobenwerden (Arme frei/eingeklemmt) sowie sanfte Lösung über Nackenhebel.', youtube: '', notes: '' },
    { id: 'p5_bearhug_rear_side', code: 'P5D1–D2', level: 'P5', category: 'release', name_de: 'Bear Hug von hinten (angehoben) & seitlich', name_en: 'Releases from bear hugs: bear hug from rear when lifted – arms caught and free (P5D1); side bear hug – arms caught and free (P5D2)', desc: 'Befreiung aus Umklammerung von hinten beim Hochheben sowie aus seitlichem Bear Hug (jeweils Arme frei und eingeklemmt).', youtube: '', notes: '' },
    { id: 'p5_hair_grabs', code: 'P5E1–E2', level: 'P5', category: 'release', name_de: 'Befreiung aus Haargriffen & Haarziehen', name_en: 'Releases from hair grabs/pulls: one handed from front – leverage on wrist soft technique (P5E1); one or two handed pulled forward/down towards knee, side or rear (P5E2)', desc: 'Sanfte Befreiung über Handgelenkhebel bei einhändigem Haargriff von vorne sowie Befreiung bei starkem Haarziehen nach vorne/unten, seitlich oder hinten.', youtube: '', notes: '' },
    { id: 'p5_chokes_ground', code: 'P5F1–F3', level: 'P5', category: 'release', name_de: 'Würgen am Boden (tiefe Mount, Guard) & Double Headlock', name_en: 'Releases from chokes: mount position very low/close choke (P5F1); release from guard position – pluck, punch, twist sideways with hip & counterattack (P5F2); preventing double head lock (P5F3)', desc: 'Befreiung aus sehr tiefer/enger Mount-Würge, Würge-Befreiung aus der Guard-Position (Pluck, Schlag, Hüftdrehung) sowie Prävention eines Double Headlock.', youtube: '', notes: '' },
    { id: 'p5_mount_punching', code: 'P5G1', level: 'P5', category: 'release', name_de: 'Boden: Gegner in Mount schlägt', name_en: 'On ground – opponent sitting on top (mount position), punching: defend, counterattack, trap, bridge and roll', desc: 'Verteidigung gegen Schläge aus der Mount-Position: Abwehren, Kontern, Arm/Bein fixieren (Trap), Brücke und Abwerfen (Bridge & Roll).', youtube: '', notes: '' },
    { id: 'p5_knife_short', code: 'P5H1', level: 'P5', category: 'weapon', name_de: 'Messer-Bedrohung von vorne (kurze Distanz)', name_en: 'Defenses against knife threats: from the front at short range (live & dead sides) – grab & push and then counterattack', desc: 'Abwehr gegen Messer-Bedrohung von vorne auf kurze Distanz (Live & Dead Side): Greifen, Wegdrücken und anschliessender Konter.', youtube: '', notes: '' },
    { id: 'p5_third_party_long', code: 'P5I1', level: 'P5', category: 'tactics', name_de: 'Dritte Person schützen (Konfrontation verhindern)', name_en: 'Defending a third party – preventing confrontation from long range: attack attacker from side by forearm push (P5I1.1); from front by kick (P5I1.2)', desc: 'Einer bedrohten dritten Person aus Distanz helfen: seitliches Wegstossen mit dem Unterarm oder Stopptritt von vorne.', youtube: '', notes: '' },
    { id: 'p5_third_party_close', code: 'P5I2', level: 'P5', category: 'tactics', name_de: 'Dritte Person schützen (laufender Angriff, Nahdistanz)', name_en: 'Defending a third party – diffusing ongoing confrontation at close range: attack attacker from the side (P5I2.1), front (P5I2.2), back (P5I2.3)', desc: 'Aktives Eingreifen, Blocken und Neutralisieren eines Angreifers in der Nahdistanz von der Seite, von vorne oder von hinten.', youtube: '', notes: '' },
    { id: 'p5_fighting_games', code: 'P5J1–J2', level: 'P5', category: 'tactics', name_de: 'Kampfspiele P1–P5 (alle Winkel / 4 Angreifer)', name_en: 'Fighting games – defending previous attacks (P1–P5) according to timeline: releases from all grabs, holds & chokes eyes closed (P5J1); Zombie vs. 4 attackers eyes open (P5J2)', desc: 'Befreiungen aus allen Griffen/Würgen aus allen Winkeln (Augen zu) sowie Zombie-Drill gegen 4 Angreifer (Augen offen).', youtube: '', notes: '' },
    { id: 'p5_simulation', code: 'P5K1–K2', level: 'P5', category: 'tactics', name_de: 'Simulation, Konfliktmanagement & sanfte/harte Lösungen', name_en: 'Simulation and tactics: performing releases using either soft or hard solutions (P5K1); managing conflicts (P5K2)', desc: 'Situationsgerechte Wahl zwischen sanften und harten Lösungen sowie aktives Konfliktmanagement.', youtube: '', notes: '' },
    { id: 'p5_fighting_fitness', code: 'P5L1–L2 / Fitness', level: 'P5', category: 'tactics', name_de: 'Light Ground Fighting, Sparring & Fitness P5', name_en: 'Fighting skills: light ground fighting – Krav Maga approach (P5L1); light fighting with protective gear (P5L2); Fitness: push-ups + burpees', desc: 'Leichtes Bodenkämpfen nach Krav-Maga-Prinzipien, Leichtkontakt-Sparring mit Schutzausrüstung sowie P5-Fitness (Liegestütze + Burpees).', youtube: '', notes: '' }
];

// Frühere Standard-Techniken, die laut PDF nicht zu P1–P5 gehören (bleiben bei Bestandskunden als Extra erhalten)
const OBSOLETE_DEFAULT_IDS = ['p2_inside_forearm', 'p2_choke_wall', 'p2_headlock_ground', 'p2_bearhug_front', 'p2_bearhug_back', 'p2_stick_defense'];
const DEFAULT_TECHNIQUE_IDS = DEFAULT_TECHNIQUES.map(t => t.id);

// 4-Schritt-Lernkarten (Lernhilfe / nicht offiziell IKMF – bei Abweichungen gilt das Trainer-Feedback)
const VISUAL_STEP_GUIDES = {
    p1_stance: [
        { phase: '1. Basis', text: 'Schulterbreit stehen, Knie leicht gebeugt, Gewicht auf den Fußballen.' },
        { phase: '2. Deckung', text: 'Hände oben (halb-passiv offen oder Kampfstellung an den Wangen), Kinn tief.' },
        { phase: '3. Bewegung', text: 'Führender Fuß in Bewegungsrichtung zuerst – Beine niemals kreuzen.' },
        { phase: '4. Scan', text: 'Nach jeder Bewegung stabil stehen und Umgebung im Blick behalten.' }
    ],
    p1_punches: [
        { phase: '1. Setup', text: 'Aus Kampf- oder halb-passiver Stellung ohne Ausholen starten.' },
        { phase: '2. Impuls', text: 'Hüfte und Schulter eindrehen; Schlag gerade auf Zentrallinie abfeuern.' },
        { phase: '3. Deckung', text: 'Gegenhand bleibt eng an der Wange; Schulter schützt das Kinn.' },
        { phase: '4. Rückzug', text: 'Faust/Handballen auf demselben Weg blitzschnell zurück zur Deckung.' }
    ],
    p1_palm_elbow: [
        { phase: '1. Distanz', text: 'Nahdistanz einnehmen, Schwerpunkt leicht absenken.' },
        { phase: '2. Rotation', text: 'Hand nah am Körper, Unterarm waagrecht – ganze Hüfte in den Treffer drehen.' },
        { phase: '3. Folgeschlag', text: 'Gegenhand deckt Gesicht; direkt mit zweitem Ellbogen oder Knie nachsetzen.' },
        { phase: '4. Scan', text: 'Distanz gewinnen und 360°-Scan über beide Schultern.' }
    ],
    p2_hammerfists: [
        { phase: '1. Blick', text: 'Zuerst Kopf zum Ziel drehen und Ziel fixieren.' },
        { phase: '2. Einsatz', text: 'Fleischige Faustunterkante über Hüft- & Körperrotation ins Ziel bringen.' },
        { phase: '3. Rückzug', text: 'Gegenhand deckt Gesicht; Schlag sofort zurück in stabile Position.' },
        { phase: '4. Scan', text: 'Nach Serie in Kampfstellung ausrichten und Umgebung scannen.' }
    ],
    p1_360_outside: [
        { phase: '1. Linie brechen', text: 'Explosiv nach vorne in den Angriff gehen (Burst), nicht zurückweichen.' },
        { phase: '2. 360-Block', text: 'Unterarm wie 90°-Rahmen (Daumen innen) gegen den Angriffsarm setzen.' },
        { phase: '3. Simultan-Konter', text: 'Zeitgleich mit der freien Hand gerade kontern + Folgeschläge.' },
        { phase: '4. Scan', text: 'Lösen, Distanz schaffen, 360°-Umgebungsscan.' }
    ],
    p1_choke_pluck: [
        { phase: '1. Pluck', text: 'Mit Hakenhänden explosiv an der Hand/am Handgelenk des Angreifers zupfen.' },
        { phase: '2. Simultan', text: 'Gleichzeitig Knie/Tritt oder Konterschlag zur unmittelbaren Gegenwehr.' },
        { phase: '3. Finish', text: 'Sofortige Schlag-/Knieserie bis Gefahr gebrochen ist.' },
        { phase: '4. Scan', text: 'Absetzen, Kampfstellung einnehmen und 360°-Scan.' }
    ],
    p2_hooks: [
        { phase: '1. Setup', text: 'Ohne Ausholen aus Kampfstellung starten, Deckung an der Wange.' },
        { phase: '2. Rotation', text: 'Fußballen, Hüfte und Schulter eindrehen; Ellbogen auf Schulterhöhe.' },
        { phase: '3. Treffer', text: 'Kurze, kompakte Kreisbahn – Handgelenk stabil und gerade.' },
        { phase: '4. Rückzug', text: 'Sofort zurück in die Deckung, bereit für Folgekonter.' }
    ],
    p2_uppercut: [
        { phase: '1. Laden', text: 'Knie leicht absenken ohne die Hand tief fallen zu lassen.' },
        { phase: '2. Antrieb', text: 'Aus Beinen und Hüfte explosiv nach oben drücken.' },
        { phase: '3. Treffer', text: 'Kurze Bahn von unten ans Kinn/Körper; Gegenhand klebt an der Wange.' },
        { phase: '4. Rückzug', text: 'Sofort zurück in die Kampfstellung.' }
    ],
    p2_roundhouse: [
        { phase: '1. Standfuß', text: 'Standfuß früh ausdrehen, damit die Hüfte frei rotieren kann.' },
        { phase: '2. Hüftzug', text: 'Knie auf Zielhöhe ziehen, Hüfte voll eindrehen (horizontal oder diagonal).' },
        { phase: '3. Treffer & Deckung', text: 'Mit Schienbein/Spann durchziehen, Hände bleiben am Kopf.' },
        { phase: '4. Rückzug', text: 'Kontrolliert zurück in stabile Kampfstellung absetzen.' }
    ],
    p2_inside_simultan: [
        { phase: '1. Start', text: 'Geraden Schlag früh erkennen, Gewicht leicht nach vorne.' },
        { phase: '2. Simultan', text: 'Abwehrhand (Handfläche/Unterarm) lenkt innen ab, Gegenhand trifft GLEICHZEITIG.' },
        { phase: '3. Finish', text: 'Mit 2–3 harten Folgeschlägen/Knien Dominanz sichern.' },
        { phase: '4. Scan', text: 'Lösen, Distanz gewinnen und 360°-Scan.' }
    ],
    p2_knife_front: [
        { phase: '1. Ruhe & Hände', text: 'Deeskalierende Haltung; Distanz & Waffenhand exakt erfassen (nur Trainingsmesser!).' },
        { phase: '2. Umleiten & Körper weg', text: 'Waffe von der Körperlinie wegführen + Körper aus der Gefahrenlinie drehen.' },
        { phase: '3. Kontrolle & Konter', text: 'Waffenarm fixieren und harte Konter bis zur Kontrolle/Entwaffnung.' },
        { phase: '4. Flucht & Scan', text: 'Distanz gewinnen, Waffe sichern/verlassen, 360°-Scan.' }
    ],
    p2_choke_ground: [
        { phase: '1. Pluck & Trap', text: 'Würgehand lösen/festklammern und gleichseitigen Fuß/Arm blockieren.' },
        { phase: '2. Bridge & Roll', text: 'Explosiver Beckenhub (Bridge) und über die Schulter abwerfen.' },
        { phase: '3. Konter & Aufstehen', text: 'Aus oberer Position kontern und taktisch aufstehen.' },
        { phase: '4. Scan', text: 'Sofort Distanz aufbauen und 360°-Scan.' }
    ],
    p3_bearhug_caught_front: [
        { phase: '1. Base senken', text: 'Schwerpunkt sofort tief absenken, Hüfte zurück, stabil stehen.' },
        { phase: '2. Raum schaffen', text: 'Weiche Ziele (Weichteile/Knie) attackieren, Griff lockern.' },
        { phase: '3. Lösen & Kontern', text: 'Arme befreien und direkt mit Knie-/Ellbogenserie nachsetzen.' },
        { phase: '4. Scan', text: 'Distanz gewinnen und 360°-Scan durchführen.' }
    ],
    p3_knife_charge: [
        { phase: '1. Distanz lesen', text: 'Anstürmenden Angreifer auf ca. 2 m Distanz frühzeitig erkennen.' },
        { phase: '2. Stopptritt', text: 'Explosiven Front Kick direkt auf Körpermitte/Hüfte zum Stoppen des Schwungs.' },
        { phase: '3. Distanz/Flucht', text: 'Bein schnell zurückziehen, Fluchtweg suchen oder Winkel schließen.' },
        { phase: '4. Scan', text: 'Sicherheit herstellen und Umgebung rundum prüfen.' }
    ],
    p4_guillotine: [
        { phase: '1. Atemweg schützen', text: 'Sofort am würgenden Arm ziehen und Kopf/Kinn aus der Zuglinie drehen.' },
        { phase: '2. Base & Konter', text: 'Stabil neben dem Gegner stehen und weiche Ziele kontern.' },
        { phase: '3. Befreiung', text: 'Kopf kontrolliert herausziehen und Kontrolle über den Gegner übernehmen.' },
        { phase: '4. Scan', text: 'Nachsetzen, lösen und 360°-Scan.' }
    ],
    p4_stick_overhead: [
        { phase: '1. Burst In', text: 'Explosiv die Distanz verkürzen (nie am Stockende blocken!).' },
        { phase: '2. Stabbing Defense', text: 'Lange Aussenabwehr (Daumen oben) auf Live oder Dead Side gegen den Angriffsarm.' },
        { phase: '3. Kontrolle & Konter', text: 'Waffenarm fixieren und harte Nahkampfkonter setzen.' },
        { phase: '4. Entwaffnen & Scan', text: 'Stock sichern, Distanz gewinnen, 360°-Scan.' }
    ],
    p5_mount_punching: [
        { phase: '1. Kopf schützen', text: 'Kinn tief, Deckung eng an Schläfen/Kopf, Schläge aktiv ableiten.' },
        { phase: '2. Distanz brechen', text: 'Gegner eng herunterziehen (Body Lock / Arm Trap), Schlagraum nehmen.' },
        { phase: '3. Bridge & Roll', text: 'Gleichseitigen Arm & Fuß blockieren, explosiv über die Schulter abwerfen.' },
        { phase: '4. Aufstehen & Scan', text: 'Kontern, taktisch aufstehen und 360°-Scan.' }
    ],
    p5_knife_short: [
        { phase: '1. Erfassen', text: 'Auf kurzer Distanz sofort Live- oder Dead-Side erkennen (nur Trainingsmesser!).' },
        { phase: '2. Grab & Push', text: 'Waffenhand gezielt greifen und Klinge weg vom eigenen Körper drücken.' },
        { phase: '3. Konter', text: 'Bei durchgehender Waffenkontrolle kompromisslos kontern.' },
        { phase: '4. Lösen & Scan', text: 'Entwaffnen/Fliehen, Distanz gewinnen und 360°-Scan.' }
    ]
};

function getVisualStepsForTechnique(tech) {
    if (!tech) return [];
    if (VISUAL_STEP_GUIDES[tech.id]) return VISUAL_STEP_GUIDES[tech.id];

    const byCat = {
        striking: [
            { phase: '1. Stellung', text: 'Aus stabiler Stellung ohne Ausholen starten, Deckung oben halten.' },
            { phase: '2. Ausführung', text: tech.desc || 'Technik sauber mit voller Hüft- und Körperrotation ausführen.' },
            { phase: '3. Rückzug', text: 'Schlag-/Trittglied direkt zurückführen, Gleichgewicht jederzeit sichern.' },
            { phase: '4. Scan', text: 'In Kampfstellung ausrichten und 360°-Umgebungsscan.' }
        ],
        defense: [
            { phase: '1. Erkennen', text: 'Angriffslinie früh lesen, Gewicht aktiv stabilisieren.' },
            { phase: '2. Abwehr', text: tech.desc || 'Angriff auf kürzestem Weg ableiten oder blocken.' },
            { phase: '3. Konter', text: 'Unmittelbar (möglichst simultan) kontern und Druck nach vorne aufbauen.' },
            { phase: '4. Scan', text: 'Lösen, Distanz gewinnen und 360°-Scan durchführen.' }
        ],
        release: [
            { phase: '1. Gefahr stoppen', text: 'Unmittelbare Gefahr (Atemweg/Gleichgewicht) sofort sichern, Schwerpunkt tief.' },
            { phase: '2. Befreiung', text: tech.desc || 'Griff/Position explosiv aufbrechen und Raum schaffen.' },
            { phase: '3. Konter', text: 'Direkt mit Nahkampfkontern nachsetzen und Dominanz gewinnen.' },
            { phase: '4. Scan', text: 'Lösen (bzw. taktisch aufstehen), Distanz schaffen und 360°-Scan.' }
        ],
        weapon: [
            { phase: '1. Distanz & Winkel', text: 'Gefahrenlinie und Waffenhand exakt erfassen (im Training nur Trainingswaffen!).' },
            { phase: '2. Kontrolle', text: tech.desc || 'Waffe aus der Körperlinie lenken und Waffenarm konsequent sichern.' },
            { phase: '3. Konter', text: 'Bei gehaltener Kontrolle harte Konter bis zur Neutralisierung.' },
            { phase: '4. Flucht & Scan', text: 'Distanz gewinnen, Umgebung rundum prüfen (360°-Scan).' }
        ],
        falls: [
            { phase: '1. Kopf schützen', text: 'Kinn fest zur Brust ziehen, Körper rund und kompakt halten.' },
            { phase: '2. Abfangen / Rollen', text: tech.desc || 'Aufprallenergie weich über Unterarme, Schulter-Diagonale oder Rücken verteilen.' },
            { phase: '3. Aufrichten', text: 'Kontrolliert in Schutzposition landen und taktisch aufstehen.' },
            { phase: '4. Scan', text: 'Sofort wieder einsatzbereit stehen und 360°-Scan durchführen.' }
        ],
        tactics: [
            { phase: '1. Übersicht', text: 'Umgebung, Distanzen und mögliche Fluchtwege aktiv erfassen.' },
            { phase: '2. Umsetzung', text: tech.desc || 'Situationsgerecht handeln (Prävention, sanfte oder harte Lösung).' },
            { phase: '3. Fluss', text: 'Nicht stehen bleiben – Winkel wechseln, Deckung halten, sauber atmen.' },
            { phase: '4. Abschluss', text: 'Gefahr beenden, Distanz gewinnen und 360°-Scan.' }
        ]
    };
    return byCat[tech.category] || byCat.tactics;
}

// Kuratierte YouTube-Referenzvideos (Fremdvideos, nicht offiziell IKMF – Ausführung kann abweichen)
const yt = id => `https://www.youtube.com/watch?v=${id}`;
const REFERENCE_VIDEOS = {
    p1_stance: [{ url: yt('hnzae--eHC4'), title: 'Krav Maga Stances – Passive, Semi-Passive, Fighting Stance', channel: 'Austin Self Defense' }],
    p1_punches: [
        { url: yt('gtx4jZMLkE0'), title: 'Palm Heel Strike', channel: 'Krav Maga – Fit and Fearless' },
        { url: yt('PyL92PdUS1Y'), title: 'Straight Punch (Protect Your Wrist By Adjusting Fist Position)', channel: 'Krav Maga Worldwide Fort Lauderdale' }
    ],
    p1_palm_elbow: [{ url: yt('emiLWOgzL8c'), title: 'Horizontal Elbows – You Need to Know in Krav Maga!', channel: 'Krav Maga West' }],
    p2_hammerfists: [
        { url: yt('LbNhPZ7EmWE'), title: 'Hammerfist to the Side (Defensive Components)', channel: 'Krav Maga Worldwide Fort Lauderdale' },
        { url: yt('oMubITH9K8w'), title: 'Downward Hammerfist (Proper Knee Bend)', channel: 'Krav Maga Worldwide Fort Lauderdale' }
    ],
    p1_kicks: [
        { url: yt('L8ZtxpQx_JY'), title: 'Krav Maga Basics: Knee Strikes', channel: 'John Maynard Training' },
        { url: yt('F1zVM20V6tM'), title: '5 Basic Kicks for Beginners', channel: 'Krav Maga Girl' }
    ],
    p2_side_kick: [{ url: yt('ijJHxDkvkoM'), title: 'How To Throw A Side Kick In Krav Maga', channel: 'ClearSky.Training' }],
    p1_360_outside: [{ url: yt('i_z1DkhzJyw'), title: '360 Degree Defenses (Proper Hand Position)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p1_inside: [{ url: yt('JXSj7sHPl2c'), title: 'Inside Defense (Redirecting at the Correct Angle)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p1_choke_pluck: [
        { url: yt('Hzaq0y-JnXQ'), title: 'Choke from the Front – Two-Handed Pluck', channel: 'Krav Maga Worldwide Fort Lauderdale' },
        { url: yt('QtUM03VM8_Y'), title: 'Basic choke from the side defense', channel: 'KravCam' },
        { url: yt('UcrpqC8LV8E'), title: 'How to defend a throat choke from behind', channel: 'Urban Kombat' }
    ],
    p2_headlock_stand: [{ url: yt('zWIFUf2LTfA'), title: 'Headlock from the Side (Nose Grip Details)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p1_fall_getup: [{ url: yt('Sf30caKRqS0'), title: 'Getting Up Off the Ground (3 Variations)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p1_choke_ground_side: [{ url: yt('X__9UcvuJcg'), title: 'Side Choke on Ground', channel: '360 Krav Maga Spring Hill' }],
    p1_breakfall: [{ url: yt('jUvPNyQwNk8'), title: 'Basic Overview Of Falls In Krav Maga', channel: 'ClearSky.Training' }],
    p1_shield: [{ url: yt('p1yAyo8r8_Q'), title: 'Using common objects in self defence', channel: 'Krav Maga Finland' }],

    p2_hooks: [{ url: yt('GIt9zkboUU0'), title: 'Step by Step: How To Throw A Hook Punch', channel: 'Krav Maga Worldwide' }],
    p2_uppercut: [{ url: yt('5ObqPXqOn1I'), title: 'Uppercut Punch (Generating Power Properly)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p2_vertical_elbows: [
        { url: yt('0isXN6mCrwg'), title: 'Elbow #5 (Range of Motion)', channel: 'Krav Maga Worldwide Fort Lauderdale' },
        { url: yt('5JFdxLmQNRg'), title: 'Elbow #6 (Hand Position)', channel: 'Krav Maga Worldwide Fort Lauderdale' },
        { url: yt('Cpgqq4K90VQ'), title: 'Elbow #7 (Snapping the Elbow)', channel: 'Krav Maga Worldwide Fort Lauderdale' }
    ],
    p2_punch_movement: [
        { url: yt('kZ-du9y2x-Y'), title: 'Straight Punch with Advance Step', channel: 'Krav Maga Worldwide Fort Lauderdale' },
        { url: yt('1Ph4lyYHAP0'), title: 'Straight Punch with Retreat Step', channel: 'Krav Maga Worldwide Fort Lauderdale' }
    ],
    p2_def_front_kick: [{ url: yt('xX8POAiWDAo'), title: 'Defensive Front Kick (Static vs. Aggressive Attacker)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p2_roundhouse: [{ url: yt('tteyd6c3jrA'), title: 'Roundhouse Kick for Self-Defence', channel: 'Krav Maga Global Auckland' }],

    p2_inside_simultan: [{ url: yt('QSnhaxOBVvg'), title: 'Inside Defense w. Counterattack vs. Right Punch', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p2_inside_same_side: [{ url: yt('DxcHVnm8Vuc'), title: 'Inside Defense w. Counter against Left Punch', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p2_outside_hook: [{ url: yt('02Z78tp51fU'), title: 'Defence Against Hook Punch (Fighting Stance)', channel: 'Kapap Krav Maga Self Defence' }],
    p2_outside_defense: [{ url: yt('xLKit9ZhZUA'), title: 'Geraden Schlag abwehren – Outside Defense', channel: 'Krav Maga Company' }],
    p2_shin_defense: [
        { url: yt('NE9Wq07Py4s'), title: 'Defense Against Front Kick (Redirecting With Shin)', channel: 'Krav Maga Worldwide Fort Lauderdale' },
        { url: yt('pkGbrl2WkUU'), title: 'Low Round Kick Defense Using the Shin', channel: 'Krav Maga Worldwide Fort Lauderdale' }
    ],

    p2_knife_front: [{ url: yt('ijqrCN0o240'), title: 'Defending knife threat from front', channel: 'Urban Krav Maga' }],
    p2_knife_back: [{ url: yt('MvFwGZ5F9YY'), title: 'Knife Threat from The Rear', channel: 'Urban Krav Maga' }],
    p2_knife_high: [{ url: yt('wgRzdtmaWLI'), title: 'Knife threat to side of neck', channel: 'Urban Krav Maga' }],

    p2_rear_armbar_throat: [{ url: yt('njhokUiabnw'), title: 'Headlock from Behind (Chin Position Strategy)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p2_rear_armbar_sides: [{ url: yt('4-vnP1zcifg'), title: 'Headlock From Behind (Rear Naked Choke Escape)', channel: 'Krav Maga Worldwide Fort Lauderdale' }],
    p2_rear_mouth: [{ url: yt('3vPj3wURkig'), title: 'Kidnapping Attempt from the rear', channel: 'Krav Maga Academy' }],
    p2_choke_ground: [
        { url: yt('wSf9pKvJQVg'), title: 'Self defense on mounted choke on the ground (IKMF)', channel: 'Krav Maga Institute NYC' },
        { url: yt('uxxzrU5muzo'), title: 'Mount – Trap and Roll: Headlock or Close Choke', channel: 'Krav Maga Worldwide Fort Lauderdale' }
    ],

    p2_breakfalls: [{ url: yt('jUvPNyQwNk8'), title: 'Basic Overview Of Falls In Krav Maga', channel: 'ClearSky.Training' }],
    p2_rolls: [
        { url: yt('zLqOGunprqs'), title: 'Forward Roll (Preventing the Barrel Roll)', channel: 'Krav Maga Worldwide Fort Lauderdale' },
        { url: yt('L1hetHKhiaQ'), title: 'How To Do A Backward Roll', channel: 'Institute Krav Maga Netherlands' }
    ],
    p2_stick_use: [{ url: yt('p1yAyo8r8_Q'), title: 'Using common objects in self defence', channel: 'Krav Maga Finland' }],
    p2_multiple_attackers: [{ url: yt('wgvoHUS6MhY'), title: 'Krav Maga P2 multiple attacker drill', channel: 'Institute Krav Maga Netherlands' }]
};
