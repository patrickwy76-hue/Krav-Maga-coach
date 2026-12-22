/* ====================================================
   IKMF P2 COACH – CURRICULUM, VISUAL STEP GUIDES & PRESETS
   Classic script module (works on GitHub Pages & file://)
==================================================== */

const STORAGE_KEY = 'ikmf_p2_coach_app_state_v2';

// IKMF Curriculum P1 & P2 – nach offiziellem Lehrplan "IKMF Krav Maga P1-P5.pdf" (© IKMF 2026, Avi Moyal)
// code = Code aus dem PDF. name_en = Wortlaut aus dem PDF. Hinweise (cues) & Schrittkarten sind KEINE offiziellen Angaben.
const DEFAULT_TECHNIQUES = [
    // ---------- P1 ----------
    { id: 'p1_stance', code: 'P1C', level: 'P1', category: 'p1', name_de: 'Stellungen & Bewegung', name_en: 'Stances and movements: passive & semi passive stance, fighting (outlet) stance, moving to different directions', desc: 'Passive und halb-passive Stellung, Kampfstellung, Bewegung in verschiedene Richtungen.', cues: ['Stabilen Schwerpunkt halten', 'Niemals Beine kreuzen'], youtube: '', status: 0, notes: '' },
    { id: 'p1_punches', code: 'P1D', level: 'P1', category: 'p1', name_de: 'Gerade Schläge & Handballenstoss', name_en: 'Straight punches: palm-heel strike, straight left punch, straight right punch', desc: 'Handballenstoss, gerader Schlag links und rechts (mit Faust).', cues: ['Faust im Treffmoment eindrehen', 'Deckung an der Wange halten'], youtube: '', status: 0, notes: '' },
    { id: 'p1_palm_elbow', code: 'P1E', level: 'P1', category: 'p1', name_de: 'Ellbogenschläge horizontal', name_en: 'Elbow strikes – horizontal: inward, sideways, backward', desc: 'Horizontale Ellbogenschläge nach innen, zur Seite und nach hinten.', cues: ['Körperschwerpunkt absenken', 'Maximale Rotation'], youtube: '', status: 0, notes: '' },
    { id: 'p2_hammerfists', code: 'P1F', level: 'P1', category: 'p1', name_de: 'Hammerfäuste', name_en: 'Hammer punches: horizontal (sideways, backward), vertical (forward, downward, backward and up)', desc: 'Horizontal: zur Seite, nach hinten. Vertikal: nach vorne, nach unten, nach hinten und oben.', cues: ['Ganzkörpereinsatz über die Hüfte', 'Blick zum Ziel vor dem Schlag'], youtube: '', status: 0, notes: '' },
    { id: 'p1_kicks', code: 'P1G1–G2', level: 'P1', category: 'p1', name_de: 'Knie & Front Kick', name_en: 'Kicks: knee kick – straight up, regular front kick', desc: 'Kniestoss gerade nach oben, normaler Vorwärtstritt.', cues: ['Knie zuerst hochziehen'], youtube: '', status: 0, notes: '' },
    { id: 'p2_side_kick', code: 'P1G3', level: 'P1', category: 'p1', name_de: 'Seitwärtstritt (Side Kick)', name_en: 'Kicks: side kick', desc: 'Tritt zur Seite.', cues: ['Knie dicht am Körper vorbeiführen', 'Ferse drückt durch'], youtube: '', status: 0, notes: '' },
    { id: 'p1_combos', code: 'P1H', level: 'P1', category: 'p1', name_de: 'Kombinationen in alle Richtungen', name_en: 'Combinations of attacks (using P1 techniques): attacks to all directions', desc: 'Angriffskombinationen mit P1-Techniken in alle Richtungen.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_360_outside', code: 'P1I', level: 'P1', category: 'p1', name_de: '360°-Aussenabwehr (Daumen innen)', name_en: 'Outside defenses "360" short distance thumb in: vs. circular attacks (with or without a knife) from the front and counterattack', desc: 'Abwehr gegen kreisförmige Angriffe (mit oder ohne Messer) von vorne, mit Konterangriff.', cues: ['Simultaner Konterschlag', 'Aggressiv nach vorne gehen'], youtube: '', status: 0, notes: '' },
    { id: 'p1_inside', code: 'P1J', level: 'P1', category: 'p1', name_de: 'Inside Defense gegen gerade Schläge', name_en: 'Inside defenses vs. straight punches (at a rhythm of one and a half beats): inside defense & counterattack (from semi-passive stance)', desc: 'Innenabwehr mit Konter im Rhythmus «eineinhalb Schläge», aus der halb-passiven Stellung.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_prevention', code: 'P1K', level: 'P1', category: 'p1', name_de: 'Prävention', name_en: 'Prevention: preventing attack by kicking; by punching or inside defense; "educational stop" (palm); preventing side head lock by sliding backwards', desc: 'Angriff verhindern durch Tritt, durch Schlag oder Inside Defense, «Educational Stop» mit der Handfläche, seitlichen Headlock durch Zurückgleiten verhindern.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_choke_pluck', code: 'P1L', level: 'P1', category: 'p1', name_de: 'Würge-Befreiung (Plucking)', name_en: 'Release from chokes – plucking types: from the front, from the side, from behind', desc: 'Befreiung aus Würgegriffen von vorne, von der Seite und von hinten.', cues: ['Explosives Zupfen (Hooks)', 'Direkter Gegenangriff'], youtube: '', status: 0, notes: '' },
    { id: 'p2_headlock_stand', code: 'P1M', level: 'P1', category: 'p1', name_de: 'Befreiung aus seitlichem Headlock', name_en: 'Release from head lock: release from side head lock', desc: 'Befreiung aus dem seitlichen Schwitzkasten.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_fall_getup', code: 'P1N', level: 'P1', category: 'p1', name_de: 'Aufstehen vom Boden', name_en: 'Getting up from the ground: forward, backwards, turn to sprint position', desc: 'Aufstehen nach vorne, nach hinten, Drehen in die Sprint-Position.', cues: ['Bein schützt den Abstand'], youtube: '', status: 0, notes: '' },
    { id: 'p1_choke_ground_side', code: 'P1O', level: 'P1', category: 'p1', name_de: 'Würge-Befreiung am Boden (von der Seite)', name_en: 'Releases while on the ground: release from a choke from the side', desc: 'Befreiung aus einem Würgegriff von der Seite, am Boden liegend.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_breakfall', code: 'P1P', level: 'P1', category: 'p1', name_de: 'Fallschule vorwärts gegen die Wand', name_en: 'Dealing with falls: forward soft break-fall to a wall', desc: 'Weiches Abfangen nach vorne gegen eine Wand.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_shield', code: 'P1Q', level: 'P1', category: 'p1', name_de: 'Gegenstände als Schild', name_en: 'Using common objects as weapons for self-defense: shield-type objects', desc: 'Alltagsgegenstände als Schild zur Selbstverteidigung nutzen.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_simulation', code: 'P1R', level: 'P1', category: 'p1', name_de: 'Simulation & Taktik', name_en: 'Simulation and tactics: searching and attacking 2 attackers holding a punch pad; zombie game (2 vs. 1): prevention + choke releases', desc: 'Zwei Angreifer mit Pratze suchen und angreifen. «Zombie-Spiel» (2 gegen 1) mit Prävention und Würge-Befreiungen.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p1_fitness', code: 'P1 Fitness', level: 'P1', category: 'p1', name_de: 'Fitness P1', name_en: 'Fitness: sit-ups (touch mat) + push ups (hand release) + squats (over 90 degree)', desc: 'Sit-ups (Matte berühren), Liegestütze (Hände lösen), Kniebeugen (über 90°).', cues: [], youtube: '', status: 0, notes: '' },

    // ---------- P2 SCHLÄGE & TRITTE ----------
    { id: 'p2_hooks', code: 'P2A1', level: 'P2', category: 'striking', name_de: 'Haken (Hook Punch)', name_en: 'Circular punches: hook punch', desc: 'Kreisförmiger Schlag.', cues: ['Fuss & Hüfte eindrehen', 'Zweite Hand deckt Kinn'], youtube: '', status: 0, notes: '' },
    { id: 'p2_uppercut', code: 'P2A2', level: 'P2', category: 'striking', name_de: 'Aufwärtshaken (Uppercut)', name_en: 'Circular punches: uppercut', desc: 'Kreisförmiger Schlag von unten.', cues: ['Aus den Beinen hochdrücken', 'Kurze, kompakte Bahn'], youtube: '', status: 0, notes: '' },
    { id: 'p2_vertical_elbows', code: 'P2B', level: 'P2', category: 'striking', name_de: 'Ellbogenschläge vertikal', name_en: 'Elbow strikes – vertical: upwards, downwards, to the rear, rear and up', desc: 'Vertikale Ellbogenschläge nach oben, nach unten, nach hinten, nach hinten und oben.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_punch_movement', code: 'P2C', level: 'P2', category: 'striking', name_de: 'Schläge mit Bewegung', name_en: 'Punches with directional movement: straight punch in advance, straight punch and retreat', desc: 'Gerader Schlag mit Vorwärtsbewegung und gerader Schlag mit Rückzug. Ausgangsstellung: halb-passiv und Kampfstellung.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_stomp_getup', code: 'P2D1', level: 'P2', category: 'striking', name_de: 'Stampftritt beim Aufstehen aus der Guard', name_en: 'Kicks: stomp downward while getting up from guard position (start with two knees still on ground)', desc: 'Stampftritt nach unten beim Aufstehen aus der Guard-Position (Start mit beiden Knien am Boden).', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_def_front_kick', code: 'P2D2', level: 'P2', category: 'striking', name_de: 'Defensiver Tritt nach vorne', name_en: 'Kicks: defensive kick forward', desc: 'Defensiver Tritt nach vorne.', cues: ['Oberkörper leicht zurücklehnen', 'Hüfte nach vorne stossen'], youtube: '', status: 0, notes: '' },
    { id: 'p2_roundhouse', code: 'P2D3', level: 'P2', category: 'striking', name_de: 'Roundhouse Kick (horizontal & diagonal)', name_en: 'Kicks: roundhouse kick – horizontal, diagonal', desc: 'Roundhouse Kick horizontal und diagonal.', cues: ['Standfuss ausdrehen', 'Hüfte voll eindrehen'], youtube: '', status: 0, notes: '' },

    // ---------- P2 ABWEHR GEGEN SCHLÄGE & TRITTE ----------
    { id: 'p2_inside_simultan', code: 'P2E1', level: 'P2', category: 'defense', name_de: 'Inside Defense mit simultanem Konter', name_en: 'Inside defense (with palm or forearm) against straight punches: simultaneous counterattack', desc: 'Innenabwehr (Handfläche oder Unterarm) gegen gerade Schläge mit gleichzeitigem Konter.', cues: ['Abwehr und Konter treffen gleichzeitig'], youtube: '', status: 0, notes: '' },
    { id: 'p2_inside_lean', code: 'P2E2', level: 'P2', category: 'defense', name_de: 'Inside Defense mit Zurücklehnen & diagonal', name_en: 'Inside defense against straight punches: with leaning back and diagonal', desc: 'Innenabwehr mit Zurücklehnen und diagonal.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_inside_same_side', code: 'P2E3', level: 'P2', category: 'defense', name_de: 'Inside Defense: vorne links gegen vorne links', name_en: 'Inside defense against straight punches: front left against front left', desc: 'Innenabwehr, wenn beide mit links vorne stehen.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_outside_hook', code: 'P2F1', level: 'P2', category: 'defense', name_de: 'Outside Defense gegen Haken', name_en: 'Outside defenses: defense vs. hook punch short distance thumb up', desc: 'Aussenabwehr gegen Haken auf kurze Distanz, Daumen oben. Ausgangsstellung: Kampfstellung.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_outside_defense', code: 'P2F2', level: 'P2', category: 'defense', name_de: 'Outside Defense gegen gerade Schläge', name_en: 'Outside defense vs. straight punches (upward and forward with diagonal forearm 4)', desc: 'Aussenabwehr gegen gerade Schläge, nach oben und vorne mit diagonalem Unterarm («4»). Ausgangsstellung: passiv.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_stopkick_heel', code: 'P2G1–G2', level: 'P2', category: 'defense', name_de: 'Stopptritt mit der Ferse (nach aussen / innen)', name_en: 'Leg defenses against kicks: stop kick with heel outwards, stop kick with heel inwards', desc: 'Beinabwehr gegen Tritte: Stopptritt mit der Ferse nach aussen und nach innen.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_shin_defense', code: 'P2G3–G4', level: 'P2', category: 'defense', name_de: 'Schienbein-Abwehr gegen Tritte', name_en: 'Leg defenses: deflection inside defense with the shin vs. regular kick; blocking defense with shin vs. low roundhouse kick', desc: 'Innenabwehr mit dem Schienbein gegen Front Kick, Block mit dem Schienbein gegen tiefen Roundhouse Kick.', cues: [], youtube: '', status: 0, notes: '' },

    // ---------- P2 MESSER-BEDROHUNG ----------
    { id: 'p2_knife_front', code: 'P2H1', level: 'P2', category: 'knife', name_de: 'Messer-Bedrohung von vorne', name_en: 'Defenses against knife threat: from the front – at medium range', desc: 'Messer-Bedrohung von vorne, auf mittlerer Höhe.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_knife_back', code: 'P2H2', level: 'P2', category: 'knife', name_de: 'Messer-Bedrohung von hinten', name_en: 'Defenses against knife threat: from the back – at medium range', desc: 'Messer-Bedrohung von hinten, auf mittlerer Höhe.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_knife_side', code: 'P2H3', level: 'P2', category: 'knife', name_de: 'Messer-Bedrohung von der Seite', name_en: 'Defenses against knife threat: from the side – at medium range (in front and behind the arm)', desc: 'Messer-Bedrohung von der Seite, auf mittlerer Höhe (vor und hinter dem Arm).', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_knife_high', code: 'P2H4', level: 'P2', category: 'knife', name_de: 'Messer-Bedrohung hoch (Seite / hinten)', name_en: 'Defenses against knife threat: from side or back – high (above the shoulder)', desc: 'Messer-Bedrohung von der Seite oder von hinten, hoch (über der Schulter).', cues: [], youtube: '', status: 0, notes: '' },

    // ---------- P2 BEFREIUNGEN & BODEN ----------
    { id: 'p2_rear_armbar_throat', code: 'P2I1', level: 'P2', category: 'release', name_de: 'Headlock von hinten: Arm vorne am Hals', name_en: 'Release from head locks from the rear: arm-bar to front of throat (pressure on the windpipe)', desc: 'Befreiung, wenn der Arm von hinten vorne auf den Hals drückt (Druck auf die Luftröhre).', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_rear_armbar_sides', code: 'P2I2', level: 'P2', category: 'release', name_de: 'Headlock von hinten: Druck seitlich am Hals', name_en: 'Release from head locks from the rear: arm-bar to both sides of the neck (carotid artery pressure)', desc: 'Befreiung bei Druck auf beide Halsseiten (Halsschlagader).', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_rear_mouth', code: 'P2I3', level: 'P2', category: 'release', name_de: 'Hand vor dem Mund von hinten', name_en: 'Release from hand covering mouth from the rear', desc: 'Befreiung, wenn von hinten eine Hand auf den Mund gedrückt wird.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_choke_ground', code: 'P2K1', level: 'P2', category: 'release', name_de: 'Würge-Befreiung am Boden (Mount)', name_en: 'Release while on the ground: release from chokes where the attacker is sitting on the defender (mount position)', desc: 'Befreiung aus Würgegriffen, wenn der Angreifer auf dir sitzt (Mount).', cues: ['Explosiver Beckenhub (Bridge)', 'Arm des Angreifers festklammern'], youtube: '', status: 0, notes: '' },

    // ---------- P2 FALLEN, STOCK & TAKTIK ----------
    { id: 'p2_breakfalls', code: 'P2J1–J2', level: 'P2', category: 'tactics', name_de: 'Fallschule vorwärts & rückwärts', name_en: 'Dealing with falls: forward soft break-fall to the floor, backward break-fall', desc: 'Weiches Abfangen vorwärts zum Boden, Fallschule rückwärts.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_rolls', code: 'P2J3–J4', level: 'P2', category: 'tactics', name_de: 'Rolle vorwärts & rückwärts', name_en: 'Dealing with falls: forward roll, backward roll', desc: 'Rolle vorwärts und Rolle rückwärts.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_stick_use', code: 'P2L1', level: 'P2', category: 'tactics', name_de: 'Stockähnliche Gegenstände benutzen', name_en: 'Using common objects: using stick type objects for self defense', desc: 'Stockähnliche Gegenstände selbst zur Verteidigung einsetzen.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_multiple_attackers', code: 'P2M1–M2', level: 'P2', category: 'tactics', name_de: 'Zwei Angreifer', name_en: 'Simulation and tactics: defense vs. 2 attackers circling and performing all previously taught attacks; striking combinations vs. 2 attackers holding a punch pad', desc: 'Verteidigung gegen 2 Angreifer, die kreisen und alle bisher gelernten Angriffe ausführen. Schlagkombinationen gegen 2 Angreifer mit Pratze.', cues: ['Niemals zwischen zwei Gegner geraten', 'Nach Konter sofort 360-Scan'], youtube: '', status: 0, notes: '' },
    { id: 'p2_slow_fighting', code: 'P2M3', level: 'P2', category: 'tactics', name_de: 'Slow Fighting', name_en: 'Simulation and tactics: slow fighting', desc: 'Kämpfen in langsamem Tempo.', cues: [], youtube: '', status: 0, notes: '' },
    { id: 'p2_fitness', code: 'P2 Fitness', level: 'P2', category: 'tactics', name_de: 'Fitness P2', name_en: 'Fitness: burpees over partner in plank', desc: 'Burpees über einen Partner, der in der Planke ist.', cues: [], youtube: '', status: 0, notes: '' }
];

// Frühere Standard-Techniken, die laut PDF nicht zu P1/P2 gehören.
// Bei bestehenden Daten bleiben sie als "Extra" erhalten (mit Status & Notizen).
const OBSOLETE_DEFAULT_IDS = ['p2_inside_forearm', 'p2_choke_wall', 'p2_headlock_ground', 'p2_bearhug_front', 'p2_bearhug_back', 'p2_stick_defense'];
const DEFAULT_TECHNIQUE_IDS = DEFAULT_TECHNIQUES.map(t => t.id);

// Techniken, die sinnvoll solo zuhause (Schatten/Luft/Matte) geübt werden können
const SOLO_TECHNIQUE_IDS = new Set([
    'p1_stance', 'p1_punches', 'p1_palm_elbow', 'p2_hammerfists', 'p1_kicks', 'p2_side_kick',
    'p1_combos', 'p1_360_outside', 'p1_inside', 'p1_fall_getup', 'p1_breakfall', 'p1_fitness',
    'p2_hooks', 'p2_uppercut', 'p2_vertical_elbows', 'p2_punch_movement', 'p2_stomp_getup',
    'p2_def_front_kick', 'p2_roundhouse', 'p2_inside_simultan', 'p2_inside_lean', 'p2_inside_same_side',
    'p2_outside_hook', 'p2_outside_defense', 'p2_stopkick_heel', 'p2_shin_defense',
    'p2_breakfalls', 'p2_rolls', 'p2_stick_use', 'p2_fitness'
]);

// 3–4 Schritt-Lernkarten (Lernhilfe / nicht offiziell IKMF – bei Abweichungen gilt das Trainer-Feedback)
// Struktur: [{ phase: '1. Setup', text: '...' }, ...]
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
    p1_kicks: [
        { phase: '1. Knie hoch', text: 'Knie explosiv gerade anheben, Deckung bleibt oben am Kopf.' },
        { phase: '2. Hüfte', text: 'Hüfte nach vorne schieben (Knie gerade hoch bzw. Front Kick durchstoßen).' },
        { phase: '3. Rückzug', text: 'Bein kontrolliert zurückschnappen und stabil absetzen.' },
        { phase: '4. Balance', text: 'Sofort wieder kampfbereit stehen, kein Zurückfallen.' }
    ],
    p2_side_kick: [
        { phase: '1. Eindrehen', text: 'Standfuß vom Ziel wegdrehen, Knie eng am Körper hochziehen.' },
        { phase: '2. Stoß', text: 'Ferse auf gerader Linie zur Seite herausdrücken, Fußkante horizontal.' },
        { phase: '3. Rückzug', text: 'Knie wieder anziehen, kontrolliert absetzen, Hände bleiben oben.' },
        { phase: '4. Scan', text: 'Gleichgewicht prüfen und Distanz kontrollieren.' }
    ],
    p1_360_outside: [
        { phase: '1. Linie brechen', text: 'Explosiv nach vorne in den Angriff gehen (Burst), nicht zurückweichen.' },
        { phase: '2. 360-Block', text: 'Unterarm wie 90°-Rahmen (Daumen innen) gegen den Angriffsarm setzen.' },
        { phase: '3. Simultan-Konter', text: 'Zeitgleich mit der freien Hand gerade kontern + Folgeschläge.' },
        { phase: '4. Scan', text: 'Lösen, Distanz schaffen, 360°-Umgebungsscan.' }
    ],
    p1_inside: [
        { phase: '1. Start', text: 'Aus halb-passiver Stellung auf geraden Angriff reagieren.' },
        { phase: '2. Umlenken', text: 'Angriffsarm knapp am eigenen Körper vorbeileiten (minimaler Weg).' },
        { phase: '3. 1½-Rhythmus', text: 'Direkt im Anschluss kontern und mit Kombination nachsetzen.' },
        { phase: '4. Scan', text: 'Deckung schließen, Raum gewinnen und scannen.' }
    ],
    p1_choke_pluck: [
        { phase: '1. Pluck', text: 'Mit Hakenhänden explosiv an der Hand/am Handgelenk des Angreifers zupfen.' },
        { phase: '2. Simultan', text: 'Gleichzeitig Knie/Tritt oder Konterschlag zur unmittelbaren Gegenwehr.' },
        { phase: '3. Finish', text: 'Sofortige Schlag-/Knieserie bis Gefahr gebrochen ist.' },
        { phase: '4. Scan', text: 'Absetzen, Kampfstellung einnehmen und 360°-Scan.' }
    ],
    p2_headlock_stand: [
        { phase: '1. Atemweg & Base', text: 'Kinn zur Schulter eindrehen, Schwerpunkt tief und stabil halten.' },
        { phase: '2. Konter', text: 'Weiche Ziele (Weichteile/Körper) sofort attackieren, Druck brechen.' },
        { phase: '3. Befreiung', text: 'Kopf kontrolliert lösen und Arm/Position sichern.' },
        { phase: '4. Scan', text: 'Nachsetzen, Distanz schaffen und Umgebung scannen.' }
    ],
    p1_fall_getup: [
        { phase: '1. Distanz sichern', text: 'Oberes Bein schützt Richtung Angreifer, freie Hand deckt Gesicht.' },
        { phase: '2. Stütze', text: 'Auf der freien Hand abstützen und Hüfte vom Boden anheben.' },
        { phase: '3. Aufstehen', text: 'Unteres Bein nach hinten durchziehen und direkt in Kampfstellung/Sprint.' },
        { phase: '4. Scan', text: 'Blick bleibt beim Gegner, dann 360°-Scan.' }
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
    p2_vertical_elbows: [
        { phase: '1. Distanz', text: 'Nahkampfdistanz schließen, Kinn schützen.' },
        { phase: '2. Bahn', text: 'Vertikal nach oben, unten oder hinten – Kraft aus Beinen & Hüfte.' },
        { phase: '3. Schutz', text: 'Freie Hand deckt jederzeit den Kopf.' },
        { phase: '4. Scan', text: 'Nach Serie lösen, Distanz schaffen, 360°-Scan.' }
    ],
    p2_punch_movement: [
        { phase: '1. Stellung', text: 'Aus halb-passiver oder Kampfstellung starten.' },
        { phase: '2. Vor/Zurück', text: 'Vorderen Fuß beim Vorrücken bzw. hinteren beim Rückzug synchron zum Schlag setzen.' },
        { phase: '3. Treffer', text: 'Schlag trifft mit dem Aufsetzen des Fußes (volle Körpermasse).' },
        { phase: '4. Balance', text: 'Deckung bleibt geschlossen, Beine nie kreuzen.' }
    ],
    p2_stomp_getup: [
        { phase: '1. Start', text: 'Aus der Guard-Position mit beiden Knien noch am Boden starten.' },
        { phase: '2. Stampftritt', text: 'Beim Aufrichten explosiv nach unten stampfen (Distanz/Wirkung).' },
        { phase: '3. Aufstehen', text: 'Kontrolliert und mit Deckung oben in die Kampfstellung kommen.' },
        { phase: '4. Scan', text: 'Sofort Raum gewinnen und Umgebung scannen.' }
    ],
    p2_def_front_kick: [
        { phase: '1. Timing', text: 'Heranstürmenden Gegner früh erkennen, Knie hochziehen.' },
        { phase: '2. Stoß', text: 'Oberkörper leicht zurücklehnen, Hüfte vorstoßen, Fußballen/Sohle stoppt.' },
        { phase: '3. Absetzen', text: 'Bein rasch zurückziehen, stabiles Gleichgewicht halten.' },
        { phase: '4. Folgeaktion', text: 'In Kampfstellung bleiben oder direkt nachsetzen.' }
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
    p2_inside_lean: [
        { phase: '1. Ausweichen', text: 'Oberkörper kontrolliert zurück/diagonal aus der Schlaglinie nehmen.' },
        { phase: '2. Innenabwehr', text: 'Angriffsarm eng ableiten, Schulter schützt das Kinn.' },
        { phase: '3. Konter', text: 'Aus der gespannten Position sofort explosiv nach vorne kontern.' },
        { phase: '4. Scan', text: 'Wieder stabil ausrichten und Umgebung prüfen.' }
    ],
    p2_inside_same_side: [
        { phase: '1. Spiegelbild', text: 'Beide stehen mit links vorne; kurzen Winkel zur Führhand beachten.' },
        { phase: '2. Abwehr', text: 'Innenabwehr sauber auf die Führhand, ohne zu weit auszuholen.' },
        { phase: '3. Konter', text: 'Sofortiger Konter auf der freien Linie + Kombination.' },
        { phase: '4. Scan', text: 'Deckung halten, Winkel schließen, 360°-Scan.' }
    ],
    p2_outside_hook: [
        { phase: '1. Nahdistanz', text: 'Aus Kampfstellung den kurzen Haken erkennen.' },
        { phase: '2. Block', text: 'Aussenabwehr mit Daumen oben als stabiler Schild gegen den Haken.' },
        { phase: '3. Konter', text: 'Sofortiger Gegenangriff (Schlag/Ellbogen/Knie) in die offene Linie.' },
        { phase: '4. Scan', text: 'Lösen, Distanz schaffen und scannen.' }
    ],
    p2_outside_defense: [
        { phase: '1. Passiv-Start', text: 'Aus passiver Stellung auf geraden Angriff reagieren.' },
        { phase: '2. Diagonal-4', text: 'Unterarm diagonal nach oben & vorne («4») in die Angriffslinie führen.' },
        { phase: '3. Konter', text: 'Direkter Gegenschlag und Vorwärtsdruck.' },
        { phase: '4. Scan', text: 'In Kampfstellung übergehen und 360°-Scan.' }
    ],
    p2_stopkick_heel: [
        { phase: '1. Ansatz lesen', text: 'Kick-Ansatz des Gegners früh erkennen, Hände bleiben oben.' },
        { phase: '2. Stopptritt', text: 'Mit der Ferse (nach aussen oder innen eingedreht) den Kick im Ansatz stoppen.' },
        { phase: '3. Konter', text: 'Bein stabil absetzen und sofort mit Hand/Kick-Kombi nachsetzen.' },
        { phase: '4. Scan', text: 'Gleichgewicht halten und Umgebung prüfen.' }
    ],
    p2_shin_defense: [
        { phase: '1. Ausrichtung', text: 'Standbein stabil, Deckung am Kopf – Blick zum Gegner.' },
        { phase: '2. Schienbein', text: 'Front Kick innen mit Schienbein ablenken / Low Kick mit angezogenen Zehen blocken.' },
        { phase: '3. Konter', text: 'Sofort nach dem Kontakt absetzen und mit Schlagserie kontern.' },
        { phase: '4. Scan', text: 'Distanz kontrollieren und 360°-Scan.' }
    ],
    p2_knife_front: [
        { phase: '1. Ruhe & Hände', text: 'Deeskalierende Haltung; Distanz & Waffenhand exakt erfassen (nur Trainingsmesser!).' },
        { phase: '2. Umleiten & Körper weg', text: 'Waffe von der Körperlinie wegführen + Körper aus der Gefahrenlinie drehen.' },
        { phase: '3. Kontrolle & Konter', text: 'Waffenarm fixieren und harte Konter bis zur Kontrolle/Entwaffnung.' },
        { phase: '4. Flucht & Scan', text: 'Distanz gewinnen, Waffe sichern/verlassen, 360°-Scan.' }
    ],
    p2_knife_back: [
        { phase: '1. Wahrnehmen', text: 'Position der Klinge spüren, nicht ruckartig in die Klinge drehen.' },
        { phase: '2. Drehen & Sichern', text: 'Körper aus der Stichlinie drehen und Waffenarm sofort kontrollieren.' },
        { phase: '3. Kontern', text: 'Explosive Nahkampfkonter (Ellbogen/Knie/Schläge) bei gehaltener Waffenkontrolle.' },
        { phase: '4. Scan', text: 'Lösen, Distanz gewinnen und 360°-Scan.' }
    ],
    p2_knife_side: [
        { phase: '1. Einschätzen', text: 'Prüfen, ob die Klinge vor oder hinter dem eigenen Arm anliegt.' },
        { phase: '2. Umlenken', text: 'Waffenhand gezielt vom Körper wegdrücken und Linie verlassen.' },
        { phase: '3. Fixieren & Kontern', text: 'Waffenarm fest kontrollieren und kompromisslos kontern.' },
        { phase: '4. Scan', text: 'Distanz aufbauen und Umgebung rundum prüfen.' }
    ],
    p2_knife_high: [
        { phase: '1. Schutz', text: 'Hals/Schulter schützen, Waffenposition über der Schulter lokalisieren.' },
        { phase: '2. Greifen & Eindrehen', text: 'Waffenhand greifen, aus der Linie drehen und Hebel/Kontrolle aufbauen.' },
        { phase: '3. Konter', text: 'Harte Konter zum Körper/Kopf bei durchgehender Waffenkontrolle.' },
        { phase: '4. Scan', text: 'Abstand gewinnen und 360°-Scan.' }
    ],
    p2_rear_armbar_throat: [
        { phase: '1. Sofort-Schutz', text: 'Beide Hände zum drückenden Arm, Kinn tief, Druck von der Luftröhre nehmen.' },
        { phase: '2. Platz & Konter', text: 'Schwerpunkt senken, Winkel schaffen und sofort zurückkontern.' },
        { phase: '3. Befreiung', text: 'Unter dem Arm herausdrehen und Position gegen den Angreifer gewinnen.' },
        { phase: '4. Scan', text: 'Nachsetzen, Distanz schaffen und 360°-Scan.' }
    ],
    p2_rear_armbar_sides: [
        { phase: '1. Zeit gewinnen', text: 'Sofort am würgenden Arm ziehen und Kinn eindrehen (Halsschlagader entlasten).' },
        { phase: '2. Base & Angriff', text: 'Tief stehen, seitlich ausrichten und harte Konter setzen.' },
        { phase: '3. Lösen', text: 'Griff aufbrechen, zum Gegner drehen und dominieren.' },
        { phase: '4. Scan', text: 'Absetzen und 360°-Umgebungsscan.' }
    ],
    p2_rear_mouth: [
        { phase: '1. Base & Griff', text: 'Schwerpunkt senken, Hand/Finger am Gesicht sofort fassen.' },
        { phase: '2. Lösen & Drehen', text: 'Hand weghebeln, Kopf freibekommen und zum Angreifer eindrehen.' },
        { phase: '3. Konter', text: 'Direkte Nahkampfkonter (Ellbogen/Knie/Schläge).' },
        { phase: '4. Scan', text: 'Distanz schaffen und 360°-Scan.' }
    ],
    p2_choke_ground: [
        { phase: '1. Pluck & Trap', text: 'Würgehand lösen/festklammern und gleichseitigen Fuß/Arm blockieren.' },
        { phase: '2. Bridge & Roll', text: 'Explosiver Beckenhub (Bridge) und über die Schulter abwerfen.' },
        { phase: '3. Konter & Aufstehen', text: 'Aus oberer Position kontern und taktisch aufstehen (P1N / P2D1).' },
        { phase: '4. Scan', text: 'Sofort Distanz aufbauen und 360°-Scan.' }
    ],
    p2_breakfalls: [
        { phase: '1. Tief gehen', text: 'Schwerpunkt absenken, Kinn fest zur Brust ziehen (Hinterkopf schützen!).' },
        { phase: '2. Abrollen / Abfangen', text: 'Vorwärts weich über Unterarme / rückwärts rund über den Rücken abfangen.' },
        { phase: '3. Energie verteilen', text: 'Arme im ~45°-Winkel abschlagen, niemals gestreckte Handgelenke.' },
        { phase: '4. Aufstehen', text: 'Direkt in Verteidigungsposition und taktisch aufstehen.' }
    ],
    p2_rolls: [
        { phase: '1. Ausrichten', text: 'Kinn zur Brust, runde Schulter-Diagonale wählen (nie über den Nacken!).' },
        { phase: '2. Rollen', text: 'Weich diagonal von Schulter zu gegenüberliegender Hüfte abrollen.' },
        { phase: '3. Auslauf', text: 'Schwung kontrolliert aufnehmen und stabil in Kampfstellung hochkommen.' },
        { phase: '4. Scan', text: 'Blick sofort zum potenziellen Angreifer + 360°-Scan.' }
    ],
    p2_stick_use: [
        { phase: '1. Griff & Distanz', text: 'Gegenstand fest greifen, stabile Kampfstellung, Distanzvorteil nutzen.' },
        { phase: '2. Schläge/Stöße', text: 'Kompakte Schläge und Stöße aus der Hüfte – keine weiten Schwinger.' },
        { phase: '3. Deckung', text: 'Freie Hand schützt Gesicht/Körper; Gegenstand nicht greifen lassen.' },
        { phase: '4. Scan', text: 'Raum kontrollieren und 360°-Scan.' }
    ],
    p2_multiple_attackers: [
        { phase: '1. Positionierung', text: 'Immer so bewegen, dass beide Angreifer in einer Linie vor dir stehen (Stacking).' },
        { phase: '2. Nie dazwischen', text: 'Niemals zwischen zwei Angreifer geraten – ständige Winkelwechsel.' },
        { phase: '3. Kurze Konter', text: 'Explosiv den nächsten Angreifer stoppen, ohne dich festzubeißen.' },
        { phase: '4. Dauer-Scan', text: 'Nach jeder Aktion sofort den zweiten Angreifer checken & Fluchtweg suchen.' }
    ],
    p2_slow_fighting: [
        { phase: '1. Kontrolle', text: 'Flüssige, langsame Bewegungen ohne Ruckeln – 100 % Balance.' },
        { phase: '2. Lücken sehen', text: 'Jede Deckungslücke erkennen, sauber abwehren und kontrolliert kontern.' },
        { phase: '3. Atmung', text: 'Ruhig weiteratmen, entspannte Schultern, konsequente Beinarbeit.' },
        { phase: '4. Übergänge', text: 'Alle P1/P2-Distanzen (Kick, Schlag, Clinch) nahtlos verbinden.' }
    ],
    p2_fitness: [
        { phase: '1. Setup', text: 'Partner hält stabile Planke (oder Solo: imaginäre Linie/Matte).' },
        { phase: '2. Burpee', text: 'Sauber runter, Brust zum Boden, explosiv hochdrücken.' },
        { phase: '3. Sprung', text: 'Kontrolliert über den Partner springen, sicher auf beiden Füßen landen.' },
        { phase: '4. Rhythmus', text: 'Gleichmäßig atmen und unter Ermüdung sauber bleiben.' }
    ]
};

function getVisualStepsForTechnique(tech) {
    if (!tech) return [];
    if (VISUAL_STEP_GUIDES[tech.id]) return VISUAL_STEP_GUIDES[tech.id];
    const cueText = Array.isArray(tech.cues) && tech.cues.length
        ? tech.cues.join(' · ')
        : 'Kompakte Deckung, Hüfteinsatz und saubere Balance beachten.';
    return [
        { phase: '1. Setup', text: 'Aus stabiler Stellung (passiv, halb-passiv oder Kampfstellung) starten.' },
        { phase: '2. Aktion', text: tech.desc || 'Technik sauber und ohne Ausholen ausführen.' },
        { phase: '3. Fokus', text: cueText },
        { phase: '4. Scan', text: 'Nach Abschluss Distanz gewinnen und 360°-Scan durchführen.' }
    ];
}

// Fremdvideos von YouTube (Stand Dez. 2026), nach Titel/Beschreibung ausgewählt – NICHT angeschaut.
// Meist andere Verbände/Schulen: Ausführung kann vom IKMF-Prüfungsstandard abweichen.
// Werden im Code gepflegt und nie in deinen gespeicherten Daten abgelegt.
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

// Standard Weekly Schedule Presets
const DEFAULT_SCHEDULE = {
    1: { active: true, title: 'IKMF Krav Maga Klasse', time: '19:00', duration: 60, type: 'ikmf', note: 'Fokus auf Partner-Drills & P2 Techniken' },
    2: { active: true, title: 'Technik & Biomechanik', time: '18:00', duration: 30, type: 'technik', note: 'Inside Defense & simultane Konter' },
    3: { active: true, title: 'Kombinationen & Flow', time: '18:00', duration: 30, type: 'kombis', note: 'Punches + Kicks + Taktisches Aufstehen' },
    4: { active: false, title: 'Regeneration / Ruhetag', time: '18:00', duration: 30, type: 'rest', note: 'Mobilisation & Mentale Visualisierung' },
    5: { active: true, title: 'Stress & Kondition', time: '18:00', duration: 30, type: 'stress', note: 'Prüfungs-Drills & Augen-Zu Generator' },
    6: { active: false, title: 'Wochenend-Sparring', time: '10:00', duration: 45, type: 'kombis', note: 'Leichtkontakt-Flow & Szenarien' },
    0: { active: false, title: 'Ruhetag', time: '10:00', duration: 30, type: 'rest', note: 'Erholung' }
};

// Standard Checklist Items
const DEFAULT_CHECKLIST = [
    { id: 'c1', label: 'Technische Präzision & Simultaneität (Inside Def + Punch)', done: false },
    { id: 'c2', label: 'Aggression & Fighting Spirit (Druck nach vorne)', done: false },
    { id: 'c3', label: 'Stabile Balance & Taktische Beinarbeit', done: false },
    { id: 'c4', label: 'Konsequenter Tactical Scan (360-Umgebungs-Blick)', done: false }
];

// Timer Exercise Cues
const TIMER_CUES = {
    technik: [
        { title: 'P2E – Inside Defense (alle 3 Varianten)', cue: 'Langsam & sauber beginnen, dann Tempo steigern.' },
        { title: 'P2F – Outside Defense gegen Haken & gerade Schläge', cue: 'Beide Seiten gleich oft üben.' },
        { title: 'P2G – Beinabwehr gegen Tritte', cue: 'Stopptritte und Schienbein-Abwehr abwechseln.' },
        { title: 'P2H – Messer-Bedrohung (vorne, hinten, Seite, hoch)', cue: 'Nur mit Trainingsmesser üben.' },
        { title: 'P2I – Headlocks von hinten', cue: 'Arm vorne, Druck seitlich, Hand vor dem Mund.' },
        { title: 'P2K – Würge-Befreiung aus dem Mount', cue: 'Danach direkt aufstehen (P2D1).' }
    ],
    kombis: [
        { title: 'P2A + P2B – Haken, Uppercut & vertikale Ellbogen', cue: 'Mit P1-Schlägen zu Serien verbinden.' },
        { title: 'P2C – Schläge mit Vor- & Rückwärtsbewegung', cue: 'Aus halb-passiver Stellung und aus Kampfstellung.' },
        { title: 'P2D – Defensiver Tritt & Roundhouse', cue: 'Roundhouse horizontal und diagonal.' },
        { title: 'P1H – Kombinationen in alle Richtungen', cue: 'Alle P1-Techniken einbauen.' }
    ],
    stress: [
        { title: 'P2M1 – Zwei Angreifer', cue: 'Angreifer kreisen und greifen mit allem Gelernten an.' },
        { title: 'P2M2 – Schlagkombis gegen 2 Pratzen', cue: 'Ständig zwischen beiden wechseln.' },
        { title: 'P2 Fitness – Burpees über Partner', cue: 'Partner hält die Planke.' }
    ],
    express: [
        { title: 'Express 1 – P1/P2 Schläge & Kicks (P2A–D)', cue: 'Kurze, explosive Serien mit Bewegung und Deckung.' },
        { title: 'Express 2 – Inside/Outside & Beinabwehr (P2E–G)', cue: 'Abwehr und Konter simultan auslösen.' },
        { title: 'Express 3 – Messer & Headlocks (P2H–I)', cue: 'Klare Kontrollpunkte, sofort Konter + 360-Scan.' },
        { title: 'Express 4 – Boden, Aufstehen & Finish (P2K/P2M)', cue: 'Explosiv aus dem Mount lösen und sicher aufstehen.' }
    ]
};

// Stress-Drill Angriffe (P1/P2-Lehrplan)
const DRILL_ATTACKS = [
    { name: 'Gerader Schlag!', cue: 'Inside Defense mit Konter (P1J / P2E)', cats: ['strikes'] },
    { name: 'Gerader Schlag – Outside!', cue: 'Outside Defense (P2F2)', cats: ['strikes'] },
    { name: 'Haken!', cue: 'Outside Defense gegen Haken (P2F1)', cats: ['strikes'] },
    { name: 'Rundschlag!', cue: '360°-Aussenabwehr (P1I)', cats: ['strikes'] },
    { name: 'Front Kick!', cue: 'Stopptritt oder Schienbein-Abwehr (P2G)', cats: ['strikes'] },
    { name: 'Low Kick!', cue: 'Schienbein-Block (P2G4)', cats: ['strikes'] },
    { name: 'Würgen von vorne!', cue: 'Plucking (P1L1)', cats: ['chokes'] },
    { name: 'Würgen von der Seite!', cue: 'Plucking (P1L2)', cats: ['chokes'] },
    { name: 'Würgen von hinten!', cue: 'Plucking (P1L3)', cats: ['chokes'] },
    { name: 'Headlock seitlich!', cue: 'Befreiung (P1M)', cats: ['chokes'] },
    { name: 'Arm von hinten am Hals!', cue: 'Befreiung Headlock von hinten (P2I1 / P2I2)', cats: ['chokes'] },
    { name: 'Hand vor dem Mund!', cue: 'Befreiung von hinten (P2I3)', cats: ['chokes'] },
    { name: 'Würgen am Boden – Mount!', cue: 'Befreiung aus dem Mount (P2K1)', cats: ['ground'] },
    { name: 'Würgen am Boden – Seite!', cue: 'Befreiung von der Seite (P1O)', cats: ['ground'] },
    { name: 'Aufstehen!', cue: 'Aufstehen vom Boden (P1N / P2D1)', cats: ['ground'] },
    { name: 'Messer-Angriff kreisförmig!', cue: '360°-Aussenabwehr mit Messer (P1I)', cats: ['knife'] },
    { name: 'Messer von vorne!', cue: 'Messer-Bedrohung mittlere Höhe (P2H1)', cats: ['knife'] },
    { name: 'Messer von hinten!', cue: 'Messer-Bedrohung mittlere Höhe (P2H2)', cats: ['knife'] },
    { name: 'Messer von der Seite!', cue: 'Messer-Bedrohung mittlere Höhe (P2H3)', cats: ['knife'] },
    { name: 'Messer hoch an der Schulter!', cue: 'Messer-Bedrohung hoch (P2H4)', cats: ['knife'] }
];
