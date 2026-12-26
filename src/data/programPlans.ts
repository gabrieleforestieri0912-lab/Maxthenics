// Schede dei programmi. Solo server: chi non ha comprato non deve trovarle nel bundle.
// Le legge /api/programs/[id]/plan, che controlla l'accesso.
import type { Locale } from './programs';

export interface PlanEntry {
  exerciseId: string;
  sets: number;
  reps: string;
  rest: string;
  tempo: string;
  notes: string;
}

export interface PlanDay {
  day: number;
  focus: string;
  exercises: PlanEntry[];
}

export interface PlanWeek {
  week: number;
  theme: string;
  note: string;
  days: PlanDay[];
}

export interface ProgramPlan {
  tagline: string;
  warmUp: string[];
  coolDown: string[];
  weeks: PlanWeek[];
}

type Text = [it: string, en: string];
type Phase = 'A' | 'I' | 'P';

// ─── Periodizzazione: A accumulo, I intensificazione, P picco, D scarico, T scarico con test ───
const SCHEDULE: Record<number, string> = {
  3: 'AAA',
  4: 'AAAT',
  6: 'AADIIT',
  8: 'AAADIIIT',
  10: 'AAADIIDPPT',
  12: 'AAADIIIDPPPT',
  14: 'AAADIIIDIIDPPT',
};

const PHASES: Record<string, { theme: Text; note: Text }> = {
  A: {
    theme: ['Accumulo', 'Accumulation'],
    note: [
      'Volume e tecnica. Chiudi ogni serie con 2-3 ripetizioni o secondi di margine. Se completi tutte le serie, passa ai valori della settimana dopo; altrimenti ripeti questi.',
      'Volume and technique. End every set with 2-3 reps or seconds in reserve. If you complete all sets, move on to next week\'s numbers; otherwise repeat these.',
    ],
  },
  I: {
    theme: ['Intensificazione', 'Intensification'],
    note: [
      'Varianti più difficili, margine di 1-2 ripetizioni o secondi. Se perdi la forma torna alla variante della fase precedente per quella serie.',
      'Harder variations, 1-2 reps or seconds in reserve. If your form breaks, go back to the previous phase\'s variation for that set.',
    ],
  },
  P: {
    theme: ['Picco', 'Peak'],
    note: [
      'Poco volume e massima qualità. Recuperi completi e solo serie pulite: quando la posizione cede, la serie è finita.',
      'Low volume, top quality. Full rests and clean sets only: when the position breaks, the set is over.',
    ],
  },
  D: {
    theme: ['Scarico', 'Deload'],
    note: [
      'Stessi esercizi, metà delle serie. Serve a recuperare: non aggiungere lavoro anche se ti senti bene.',
      'Same exercises, half the sets. This week is for recovery: don\'t add work even if you feel good.',
    ],
  },
  T: { theme: ['Scarico e test', 'Deload and test'], note: ['Metà delle serie. Fai il test dopo il riscaldamento, prima degli altri esercizi. ', 'Half the sets. Test after the warm-up, before the other exercises. '] },
};

// ─── Ruolo dell'esercizio: recupero e tempo di esecuzione ───
const ROLES: Record<string, { rest: string; tempo: string }> = {
  S: { rest: '2-3 min', tempo: '2/1/2/1' }, // skill
  F: { rest: '2 min', tempo: '3/1/1/0' }, // forza
  C: { rest: '60-90s', tempo: '2/0/1/1' }, // complementare
  M: { rest: '30s', tempo: '3/1/3/1' }, // mobilità e controllo
};

const WARM_UPS: Record<'base' | 'pull' | 'push' | 'handstand' | 'rings', { it: string[]; en: string[] }> = {
  base: {
    it: ['Corda o jumping jack: 2 min', 'Cat-Cow: 10 respiri lenti', 'Cerchi di polsi e braccia: 10 per direzione', 'Scapular push-up: 2×10', 'Squat lento: 2×8', 'Respirazione diaframmatica da supino: 10 respiri'],
    en: ['Jump rope or jumping jacks: 2 min', 'Cat-Cow: 10 slow breaths', 'Wrist and arm circles: 10 each way', 'Scapular push-ups: 2×10', 'Slow squats: 2×8', 'Diaphragmatic breathing lying down: 10 breaths'],
  },
  pull: {
    it: ['Corda: 2 min', 'Cerchi di polsi e gomiti: 10 per direzione', 'Dislocazioni con elastico: 2×10', 'Extrarotazioni con elastico: 2×12 per lato', 'Curl con elastico leggero: 2×15', 'Pulldown a braccia tese con elastico: 2×12', 'Sospensione attiva: 2×15"', 'Scapular pull-up: 2×8', 'Hollow body: 2×20"', 'Prima serie facile della skill del giorno: 2×5"'],
    en: ['Jump rope: 2 min', 'Wrist and elbow circles: 10 each way', 'Band dislocates: 2×10', 'Band external rotations: 2×12 per side', 'Light band curls: 2×15', 'Straight-arm band pulldowns: 2×12', 'Active hang: 2×15"', 'Scapular pull-ups: 2×8', 'Hollow body: 2×20"', 'Easy set of the day\'s skill: 2×5"'],
  },
  push: {
    it: ['Corda o jumping jack: 2 min', 'Cerchi di polsi: 10 per direzione', 'Oscillazioni a terra, dita avanti: 2×10', 'Oscillazioni a terra, dita verso di te: 2×10', 'Sollevamenti del palmo: 2×10', 'Dislocazioni con elastico: 2×10', 'Extrarotazioni con elastico: 2×12 per lato', 'Scapular push-up: 2×12', 'Hollow body: 2×20"', 'Planche lean leggera: 2×10"'],
    en: ['Jump rope or jumping jacks: 2 min', 'Wrist circles: 10 each way', 'Wrist rocks on the floor, fingers forward: 2×10', 'Wrist rocks on the floor, fingers toward you: 2×10', 'Palm raises: 2×10', 'Band dislocates: 2×10', 'Band external rotations: 2×12 per side', 'Scapular push-ups: 2×12', 'Hollow body: 2×20"', 'Light planche lean: 2×10"'],
  },
  handstand: {
    it: ['Corda o jumping jack: 2 min', 'Cerchi di polsi: 10 per direzione', 'Oscillazioni a terra, dita avanti e indietro: 2×10', 'Sollevamenti del palmo: 2×10', 'Dislocazioni con bastone o elastico: 2×10', 'Wall slides: 2×10', 'Hollow body: 2×20"', 'Verticale al muro facile: 2×15"'],
    en: ['Jump rope or jumping jacks: 2 min', 'Wrist circles: 10 each way', 'Wrist rocks, fingers forward and back: 2×10', 'Palm raises: 2×10', 'Stick or band dislocates: 2×10', 'Wall slides: 2×10', 'Hollow body: 2×20"', 'Easy wall handstand: 2×15"'],
  },
  rings: {
    it: ['Corda o jumping jack: 2 min', 'Cerchi di polsi e gomiti: 10 per direzione', 'Dislocazioni con elastico: 2×10', 'Extrarotazioni con elastico: 2×12 per lato', 'Curl con elastico leggero: 2×15', 'Pulldown a braccia tese con elastico: 2×12', 'Scapular pull-up: 2×8', 'Scapular push-up: 2×12', 'Hollow body: 2×20"', 'Support agli anelli con i piedi a terra: 2×15"'],
    en: ['Jump rope or jumping jacks: 2 min', 'Wrist and elbow circles: 10 each way', 'Band dislocates: 2×10', 'Band external rotations: 2×12 per side', 'Light band curls: 2×15', 'Straight-arm band pulldowns: 2×12', 'Scapular pull-ups: 2×8', 'Scapular push-ups: 2×12', 'Hollow body: 2×20"', 'Ring support with feet on the floor: 2×15"'],
  },
};

const COOL_DOWN = {
  it: ['Respirazione lenta da sdraiato: 1 min', 'Polsi e avambracci: 30" per posizione', 'Petto e spalle alla parete: 45" per lato', 'Deep squat hold: 1 min', 'Pigeon stretch: 45" per lato'],
  en: ['Slow breathing lying down: 1 min', 'Wrists and forearms: 30" per position', 'Chest and shoulders on the wall: 45" per side', 'Deep squat hold: 1 min', 'Pigeon stretch: 45" per side'],
};

// ─── Indicazione tecnica per ogni esercizio usato nelle schede ───
const CUES: Record<string, Text> = {
  'bw-001': ['Corpo in linea, gomiti a 45° dal busto, petto vicino a terra.', 'Body in line, elbows 45° from the torso, chest close to the floor.'],
  'bw-002': ['Talloni a terra e ginocchia in linea con i piedi.', 'Heels down, knees tracking over the feet.'],
  'bw-003': ['Glutei e addome contratti, bacino in retroversione.', 'Glutes and abs tight, pelvis tucked.'],
  'bw-004': ['Parti da braccia tese, abbassa le scapole e porta il petto alla sbarra.', 'Start with straight arms, set the shoulder blades down, pull your chest to the bar.'],
  'bw-005': ['Passo lungo, busto alto, ginocchio dietro vicino a terra.', 'Long step, tall torso, back knee close to the floor.'],
  'bw-007': ['Ritmo costante, atterra morbido sugli avampiedi.', 'Steady rhythm, soft landings on the balls of your feet.'],
  'bw-008': ['Braccia tese, schiena piatta, spingi la sbarra verso i fianchi.', 'Straight arms, flat back, push the bar toward your hips.'],
  'bw-008-adv': ['Anche aperte a 90°, schiena piatta. Non piegare i gomiti.', 'Hips open to 90°, flat back. Don\'t bend your elbows.'],
  'bw-008-touch': ['Porta la sbarra al bacino e resta fermo, scapole retratte.', 'Bring the bar to your hips and hold, shoulder blades retracted.'],
  'bw-008-one-leg': ['Gamba tesa in linea con il busto, bacino fermo. Cambia lato a ogni serie.', 'Straight leg in line with the torso, hips still. Switch sides every set.'],
  'bw-009': ['Glutei contratti, gambe tese: apri quanto basta per tenere la linea.', 'Glutes tight, legs straight: open them just enough to keep the line.'],
  'bw-009-full': ['Gambe unite, corpo orizzontale. Conta solo i secondi in linea.', 'Legs together, body horizontal. Count only the seconds in line.'],
  'bw-010': ['Braccia tese, scapole protratte, bacino alto come le spalle.', 'Straight arms, protracted shoulder blades, hips at shoulder height.'],
  'bw-011': ['Spingi il pavimento, spalle avanti, gambe tese e glutei contratti.', 'Push the floor away, shoulders forward, legs straight, glutes tight.'],
  'bw-012': ['Correggi con le dita, non con la schiena. Corpo compatto.', 'Correct with your fingers, not your back. Stay tight.'],
  'bw-013': ['Passi corti, addome attivo, scendi con lo stesso controllo.', 'Short steps, abs on, come down with the same control.'],
  'bw-014': ['Tira alto ed esplosivo, poi porta il petto sopra la sbarra senza slancio.', 'Pull high and fast, then bring your chest over the bar without swinging.'],
  'bw-015': ['Gambe tese, spalle basse, spingi le mani a terra.', 'Straight legs, shoulders down, press your hands into the floor.'],
  'bw-016': ['Ginocchia al petto, braccia tese, spalle lontane dalle orecchie.', 'Knees to chest, straight arms, shoulders away from your ears.'],
  'bw-018': ['Scendi in un blocco unico: se il bacino cede, accorcia l\'escursione.', 'Lower in one piece: if your hips sag, shorten the range.'],
  'bw-018-tuck': ['Ginocchia raccolte, appoggio sulle scapole e mai sul collo. Discesa di 3".', 'Knees tucked, weight on the shoulder blades, never on the neck. 3" descent.'],
  'bw-019': ['Braccio basso teso che spinge, braccio alto che tira, bacino in linea.', 'Bottom arm straight and pushing, top arm pulling, hips in line.'],
  'bw-019-tuck': ['Ginocchia raccolte, spinge il braccio basso. Alterna i lati.', 'Knees tucked, push with the bottom arm. Alternate sides.'],
  'bw-020': ['Braccia tese, corpo in linea, glutei contratti. Esci appena senti dolore al gomito.', 'Straight arms, body in line, glutes tight. Come out as soon as your elbow hurts.'],
  'bw-020-tuck': ['Ginocchia raccolte, braccia tese, schiena parallela al suolo.', 'Knees tucked, straight arms, back parallel to the floor.'],
  'bw-020-german': ['Scendi piano e ferma prima del dolore, piedi pronti a toccare terra.', 'Lower slowly, stop before pain, feet ready to touch down.'],
  'bw-021': ['Piedi rialzati, corpo rigido, scendi controllando.', 'Feet elevated, rigid body, controlled descent.'],
  'bw-022': ['Mani vicine sotto il petto, gomiti stretti al busto.', 'Hands close under your chest, elbows tight to the torso.'],
  'bw-023': ['Bacino alto, testa davanti alle mani a formare un triangolo.', 'Hips high, head in front of your hands to form a triangle.'],
  'bw-024': ['Al muro: scendi in 3", testa davanti alle mani, risali senza inarcare.', 'Against the wall: 3" down, head in front of your hands, press up without arching.'],
  'bw-025': ['Scendi lento, tallone a terra. Usa un supporto se il ginocchio cede verso l\'interno.', 'Lower slowly, heel down. Use a support if your knee caves in.'],
  'bw-026': ['Frena la discesa il più a lungo possibile, risali aiutandoti con le mani.', 'Resist the descent as long as you can, push back up with your hands.'],
  'bw-027': ['Spalle basse, scendi finché le braccia sono parallele al suolo.', 'Shoulders down, lower until your upper arms are parallel to the floor.'],
  'bw-028': ['Sbarra dietro la schiena, scendi solo fin dove la spalla è comoda.', 'Bar behind your back, lower only as far as your shoulder is comfortable.'],
  'bw-029': ['Presa più larga delle spalle, gomiti verso i fianchi.', 'Grip wider than shoulders, elbows driving to your hips.'],
  'bw-030': ['Corpo orizzontale, tira la sbarra al bacino senza perdere la linea.', 'Body horizontal, pull the bar to your hips without losing the line.'],
  'bw-031': ['Cosce parallele al suolo, schiena contro il muro.', 'Thighs parallel to the floor, back against the wall.'],
  'bw-032': ['Spingi dai talloni, pausa di 1" in alto, costole basse.', 'Drive through your heels, 1" pause at the top, ribs down.'],
  'bw-033': ['Bacino dritto: non lasciarlo ruotare verso la gamba sollevata.', 'Level hips: don\'t let them rotate toward the lifted leg.'],
  'bw-034': ['Zona lombare a terra, oscilla come un blocco unico.', 'Lower back on the floor, rock in one piece.'],
  'bw-035': ['Glutei contratti, sguardo a terra, sali senza forzare il collo.', 'Glutes tight, eyes down, lift without straining your neck.'],
  'bw-036': ['Tira la sbarra alla pancia e arrotola il corpo, discesa lenta.', 'Pull the bar to your stomach and roll over it, slow descent.'],
  'bw-037': ['Passi corti, spalle spinte in alto, sguardo tra le mani.', 'Short steps, shoulders pushed tall, eyes between your hands.'],
  'bw-038': ['Alza le gambe con i glutei, non con la schiena.', 'Lift your legs with your glutes, not your back.'],
  'bw-039': ['Gambe tese, mani vicino alle ginocchia, stacca i talloni.', 'Straight legs, hands near your knees, lift your heels.'],
  'bw-040': ['Presa supina larga quanto le spalle, discesa completa.', 'Underhand grip at shoulder width, full descent.'],
  'cd-001': ['Spalle sopra le mani, bacino basso, ritmo controllato.', 'Shoulders over your hands, hips low, controlled pace.'],
  'cd-002': ['Ginocchia all\'altezza delle anche, busto alto.', 'Knees to hip height, tall torso.'],
  'mob-004': ['Talloni a terra, spingi le ginocchia in fuori con i gomiti.', 'Heels down, push your knees out with your elbows.'],
  'mob-005': ['Schiena, polsi e gomiti a contatto con il muro.', 'Back, wrists and elbows in contact with the wall.'],
  'mob-006': ['Carico leggero, movimento completo, nessun dolore.', 'Light load, full range, no pain.'],
  'mob-007': ['Ruota la schiena alta, bacino fermo.', 'Rotate your upper back, hips still.'],
  'mob-008': ['Bacino dritto, inclina il busto solo se non senti il ginocchio.', 'Square hips, lean forward only if you don\'t feel it in your knee.'],
  'mob-010': ['Braccia tese, presa larga. Stringi solo se resta comodo.', 'Straight arms, wide grip. Narrow it only if it stays comfortable.'],
  'sk-001': ['Braccia tese, spalle oltre le mani, bacino in retroversione.', 'Straight arms, shoulders past your hands, pelvis tucked.'],
  'sk-002': ['Tieni le spalle avanti per tutta la ripetizione.', 'Keep your shoulders forward for the whole rep.'],
  'sk-003': ['Bacino alto come le spalle in salita e in discesa.', 'Hips level with your shoulders on the way up and down.'],
  'sk-004': ['Schiena piatta, anche a 90°, scapole protratte.', 'Flat back, hips at 90°, protracted shoulder blades.'],
  'sk-005': ['Scendi solo finché la schiena resta piatta.', 'Lower only while your back stays flat.'],
  'sk-006': ['Gamba tesa in linea con la schiena. Stesso tempo per lato.', 'Straight leg in line with your back. Same time per side.'],
  'sk-007': ['Scegli un elastico che ti lasci tenere la linea per tutta la serie.', 'Pick a band that lets you hold the line for the whole set.'],
  'sk-008': ['Gambe unite, corpo orizzontale. Se non è pulita, usa l\'elastico.', 'Legs together, body horizontal. If it isn\'t clean, use a band.'],
  'sk-010': ['Spalle avanti, bacino fermo, escursione corta e pulita.', 'Shoulders forward, hips still, short clean range.'],
  'sk-011': ['Dalla verticale capovolta scendi in 4-5", fermati quando perdi la linea.', 'From inverted, lower for 4-5", stop when you lose the line.'],
  'sk-012': ['Braccia tese: il movimento parte dalle scapole.', 'Straight arms: the movement starts from the shoulder blades.'],
  'sk-013': ['Tira la sbarra al bacino con la schiena parallela al suolo.', 'Pull the bar to your hips with your back parallel to the floor.'],
  'sk-014': ['Elastico più leggero possibile, linea completa.', 'Lightest band you can manage, full line.'],
  'sk-015': ['Aggiungi 1-2,5 kg solo quando completi tutte le serie.', 'Add 1-2.5 kg only once you complete every set.'],
  'sk-016': ['Gomiti tesi: si muovono solo le scapole.', 'Elbows straight: only the shoulder blades move.'],
  'sk-017': ['Gomiti tesi, spingi il pavimento a fine movimento.', 'Elbows straight, push the floor away at the top.'],
  'sk-018': ['Corpo in linea, petto alla sbarra, pausa di 1".', 'Body in line, chest to the bar, 1" pause.'],
  'sk-019': ['Mani larghe e ruotate in fuori, gomiti tesi. Aumenta la distanza poco per volta.', 'Hands wide and turned out, elbows straight. Widen a little at a time.'],
  'sk-020': ['Gomito fermo al fianco, ritorno lento.', 'Elbow pinned to your side, slow return.'],
  'sk-021': ['Gomiti alti, porta le mani ai lati del viso.', 'Elbows high, bring your hands to the sides of your face.'],
  'sk-022': ['Braccia tese, gambe divaricate, bacino in linea.', 'Straight arms, legs apart, hips in line.'],
  'sk-023': ['Gambe divaricate e tese, bacino aperto, spinta dal braccio basso.', 'Legs apart and straight, hips open, push from the bottom arm.'],
  'sk-024': ['Gambe divaricate, corpo rigido, discesa di 3-4".', 'Legs apart, rigid body, 3-4" descent.'],
  'sk-025': ['Anche distese, ginocchia a 90°, addome sempre contratto.', 'Hips extended, knees at 90°, abs always tight.'],
  'sk-026': ['Bacino alto, spalla sopra il gomito.', 'Hips high, shoulder over your elbow.'],
  'sk-027': ['Braccia tese, porta l\'elastico ai fianchi con il dorso.', 'Straight arms, pull the band to your hips with your lats.'],
  'sk-028': ['Pausa di 1" in alto, discesa completa.', '1" pause at the top, full descent.'],
  'sk-029': ['Peso sul tallone davanti, busto leggermente inclinato.', 'Weight on the front heel, torso slightly leaning.'],
  'sk-030': ['Espira mentre allunghi, zona lombare a terra.', 'Breathe out as you extend, lower back on the floor.'],
  'sk-031': ['Bacino fermo, pausa di 2" a braccio e gamba tesi.', 'Hips still, 2" pause with arm and leg extended.'],
  'sk-032': ['Scendi in 4-5" fino a braccia tese.', 'Lower for 4-5" to straight arms.'],
  'sk-033': ['Sali più veloce possibile, scendi controllando. Fermati quando rallenti.', 'Go up as fast as you can, control the descent. Stop when you slow down.'],
  'sk-034': ['Scendi in 4", aiutati con l\'altra mano per risalire.', 'Lower for 4", use the other hand to come back up.'],
  'sk-035': ['Discesa di 3", ginocchio in linea con il secondo dito del piede.', '3" descent, knee in line with your second toe.'],
  'sk-036': ['Sbarra vicino al corpo, gomiti indietro.', 'Bar close to your body, elbows back.'],
  'sk-037': ['Petto verso il muro, spalle alle orecchie, costole chiuse.', 'Chest to the wall, shoulders to your ears, ribs closed.'],
  'sk-038': ['Sposta il peso prima di staccare la mano, bacino fermo.', 'Shift your weight before lifting the hand, hips still.'],
  'sk-039': ['Slancio piccolo, sempre dallo stesso punto. Conta i tentativi, non le cadute.', 'Small kick, always from the same spot. Count attempts, not falls.'],
  'sk-040': ['Arrotola il bacino a fine movimento, niente slancio.', 'Curl your pelvis at the top, no swing.'],
  'sk-041': ['Sposta il peso su un braccio, l\'altro resta teso.', 'Shift your weight onto one arm, keep the other straight.'],
  'sk-042': ['Tira verso una mano, l\'altro braccio si distende.', 'Pull toward one hand while the other arm extends.'],
  'sk-043': ['Corpo in linea, si muovono solo i gomiti.', 'Body in line, only the elbows move.'],
  'sk-044': ['Gomiti fermi, corpo in linea, discesa di 3".', 'Elbows still, body in line, 3" descent.'],
  'sk-046': ['Elastico robusto, gomiti tesi. Interrompi se senti tirare il bicipite.', 'Strong band, elbows straight. Stop if you feel your biceps pulling.'],
  'sk-047': ['Braccia tese, spalle basse, corpo fermo.', 'Straight arms, shoulders down, body still.'],
  'sk-048': ['Scendi in 4", risali con i piedi a terra.', 'Lower for 4", step back up with your feet.'],
  'sk-049': ['Scapole abbassate, corpo fermo, respira.', 'Shoulder blades down, body still, keep breathing.'],
  'sk-050': ['Mani rialzate, corpo in linea. Abbassa l\'appoggio quando diventa facile.', 'Hands elevated, body in line. Lower the support when it gets easy.'],
  'sk-051': ['Tallone a terra, ginocchio al muro senza ruotare il piede.', 'Heel down, knee to the wall without turning your foot.'],
  'sk-053': ['Un respiro per posizione, muovi tutta la colonna.', 'One breath per position, move your whole spine.'],
  'ring-001': ['Gomiti bloccati, spalle basse, anelli che sfiorano i fianchi. Se tremano è normale: accorcia la tenuta, non piegare le braccia.', 'Elbows locked, shoulders down, rings brushing your hips. Shaking is normal: shorten the hold, don\'t bend your arms.'],
  'ring-002': ['Ruota gli anelli in fuori finché i palmi guardano avanti, poi allontanali di poco dai fianchi. Gomiti tesi.', 'Turn the rings out until your palms face forward, then move them slightly off your hips. Elbows straight.'],
  'ring-003': ['Corpo in linea, porta gli anelli alle costole e stringi le scapole per 1".', 'Body in line, bring the rings to your ribs and squeeze your shoulder blades for 1".'],
  'ring-004': ['Anelli bassi, gomiti vicini al busto. In alto ruota gli anelli in fuori.', 'Rings low, elbows close to your torso. Turn the rings out at the top.'],
  'ring-005': ['Palmi avanti dall\'inizio alla fine. Se gli anelli si chiudono, torna alla versione normale.', 'Palms forward from start to finish. If the rings turn in, go back to the regular version.'],
  'ring-006': ['Anelli attaccati al corpo, scendi con le spalle appena sotto i gomiti, chiudi ogni ripetizione a braccia tese.', 'Rings tight to your body, lower until your shoulders are just below your elbows, lock out every rep.'],
  'ring-007': ['Scendi in 4-5" con gli anelli vicini, risali con i piedi a terra.', 'Lower for 4-5" with the rings close, step back up with your feet.'],
  'ring-008': ['Prima fissa il support, poi alza le gambe. Se gli anelli si aprono, piega le ginocchia.', 'Lock the support first, then lift your legs. If the rings drift apart, bend your knees.'],
  'ring-009': ['La base del palmo poggia sull\'anello, polso piegato. Con i piedi a terra scarichi quanto serve.', 'The heel of your palm sits on the ring, wrist bent. Keep your feet down to take off as much weight as you need.'],
  'ring-010': ['Porta gli anelli al petto senza perdere la presa. Quando il polso scivola, la serie è finita.', 'Pull the rings to your chest without losing the grip. When your wrist slips, the set is over.'],
  'ring-011': ['Tira gli anelli verso lo sterno, non verso il mento. Scendi fin dove tieni la presa.', 'Pull the rings to your sternum, not your chin. Lower as far as you can keep the grip.'],
  'ring-012': ['Anelli all\'altezza del petto, false grip. Porta il petto sopra le mani tenendo gli anelli attaccati al corpo.', 'Rings at chest height, false grip. Bring your chest over your hands with the rings tight to your body.'],
  'ring-013': ['Dal support scendi in 5". Rallenta nella transizione e finisci con la false grip ancora salda.', 'Lower from support for 5". Slow down through the transition and finish with the false grip still solid.'],
  'ring-014': ['Tira gli anelli allo sterno, porta avanti il petto e spingi. Se non fai ancora 12 trazioni di fila, resta sulle negative.', 'Pull to your sternum, bring your chest forward and press. If you can\'t do 12 pull-ups in a row yet, stay on negatives.'],
  'ring-015': ['Ginocchia raccolte, braccia tese, giro lento. Fermati prima se la spalla tira.', 'Knees tucked, straight arms, slow rotation. Stop earlier if your shoulder pulls.'],
  'ring-016': ['Anelli all\'altezza delle spalle, piedi a terra. Apri le braccia tese e carica poco per volta: niente dolore al gomito.', 'Rings at shoulder height, feet down. Open your straight arms and load little by little: no elbow pain.'],
  'ring-017': ['Elastico robusto, braccia tese all\'altezza delle spalle, palmi verso il basso. Al primo fastidio al gomito la seduta di croce è finita.', 'Strong band, straight arms at shoulder height, palms down. At the first elbow discomfort your cross work is done for the day.'],
  'ring-018': ['Gomiti appena piegati e fermi. Apri solo quanto riesci a richiudere senza slancio.', 'Elbows slightly bent and still. Open only as far as you can close without momentum.'],
  'ring-019': ['Braccia tese, bacino in retroversione. Torna indietro prima che la schiena si inarchi.', 'Straight arms, pelvis tucked. Come back before your lower back arches.'],
  'ring-020': ['Gomiti alti, mani ai lati della fronte, discesa di 3".', 'Elbows high, hands beside your forehead, 3" descent.'],
  'ring-021': ['Bacino alto per tutta la serie, tira i talloni verso i glutei.', 'Hips high for the whole set, pull your heels toward your glutes.'],
};

interface DayDef {
  focus: Text;
  /** Una riga per esercizio: "ruolo id serie×quantità | intensificazione | picco". `s` = secondi, `/l` = per lato. */
  rows: string;
}

interface PlanDef {
  weeks: number;
  tagline: Text;
  warmUp: keyof typeof WARM_UPS;
  test: Text;
  days: DayDef[];
}

const LEGS: DayDef = {
  focus: ['Gambe e prehab spalle', 'Legs and shoulder prehab'],
  rows: `
    F sk-029 4x8/l | bw-025 4x4/l
    F bw-026 3x4 | bw-026 4x4
    C sk-028 3x15
    C sk-021 3x15
    M sk-020 2x12/l
    M mob-010 2x10`,
};

const PLANS: Record<number, PlanDef> = {
  101: {
    weeks: 4,
    tagline: ['Quattro settimane per imparare i movimenti base e abituarti ad allenarti.', 'Four weeks to learn the basic movements and get used to training.'],
    warmUp: 'base',
    test: ['Nell\'ultima seduta prova il massimo di push-up puliti e di secondi in plank, e confrontali con il primo giorno.', 'In the last session test your max clean push-ups and plank seconds, and compare them with day one.'],
    days: [
      { focus: ['Spinta e core', 'Push and core'], rows: `
        F sk-050 3x8
        F bw-003 3x20s
        C sk-030 3x8/l
        C sk-017 2x10
        C bw-007 3x30s` },
      { focus: ['Gambe e mobilità', 'Legs and mobility'], rows: `
        F bw-002 3x10
        C bw-032 3x12
        C bw-031 3x20s
        C sk-028 3x12
        M mob-004 2x30s` },
      { focus: ['Tirata e postura', 'Pull and posture'], rows: `
        F sk-018 3x6
        C sk-049 3x10s
        C bw-035 3x10
        C sk-031 3x8/l
        M mob-005 2x10` },
      { focus: ['Circuito completo', 'Full-body circuit'], rows: `
        F bw-002 3x12
        F sk-050 3x8
        C bw-005 3x8/l
        C cd-001 3x20s
        C cd-002 3x20s` },
    ],
  },
  102: {
    weeks: 3,
    tagline: ['Core profondo, respirazione e tenute: la base di ogni skill.', 'Deep core, breathing and holds: the base of every skill.'],
    warmUp: 'base',
    test: ['', ''],
    days: [
      { focus: ['Anti-estensione', 'Anti-extension'], rows: `
        F bw-003 4x30s
        C sk-030 4x8/l
        C bw-034 3x12
        F bw-016 4x8s
        M sk-053 2x8` },
      { focus: ['Laterale e anti-rotazione', 'Lateral and anti-rotation'], rows: `
        F sk-026 3x20s/l
        C sk-031 3x8/l
        C cd-001 3x20s
        C bw-033 3x8/l
        M mob-007 2x8/l` },
      { focus: ['Catena posteriore', 'Posterior chain'], rows: `
        C bw-035 3x12
        C bw-032 3x15
        C bw-038 3x10
        C sk-031 3x10/l
        M mob-004 2x30s` },
      { focus: ['Integrazione', 'Integration'], rows: `
        F bw-003 3x40s
        F sk-040 3x8
        C bw-034 3x15
        C sk-026 2x25s/l
        C sk-049 3x15s` },
    ],
  },
  103: {
    weeks: 6,
    tagline: ['Trazioni, piegamenti e dip: dalla tecnica alle prime serie complete.', 'Pull-ups, push-ups and dips: from technique to your first full sets.'],
    warmUp: 'base',
    test: ['Nell\'ultima seduta prova il massimo di trazioni, dip e push-up puliti, con 5 minuti di pausa tra un test e l\'altro.', 'In the last session test your max clean pull-ups, dips and push-ups, resting 5 minutes between tests.'],
    days: [
      { focus: ['Spinta', 'Push'], rows: `
        F bw-001 4x8 | bw-021 4x8
        F sk-048 3x4 | bw-027 3x5
        F bw-023 3x6 | bw-023 3x8
        C sk-017 3x10
        C bw-003 3x30s` },
      { focus: ['Tirata', 'Pull'], rows: `
        F sk-032 4x3 | bw-004 4x4
        F sk-018 4x8 | sk-018 4x10
        C sk-016 3x6
        C sk-044 3x8
        C sk-049 3x20s` },
      { focus: ['Gambe e core', 'Legs and core'], rows: `
        F bw-002 4x12 | sk-029 4x8/l
        F bw-005 3x10/l
        C bw-032 3x15 | bw-033 3x10/l
        C sk-028 3x15
        C bw-034 3x12` },
      { focus: ['Tecnica dei tre pilastri', 'Technique of the three pillars'], rows: `
        F bw-040 4x3 | bw-040 4x4
        F sk-048 3x4 | bw-027 4x4
        F bw-001 3x10
        C sk-047 3x15s
        M mob-005 2x10` },
    ],
  },
  201: {
    weeks: 8,
    tagline: ['Scapole e dorso forti per arrivare a un advanced tuck front lever solido.', 'Strong shoulder blades and back to build a solid advanced tuck front lever.'],
    warmUp: 'pull',
    test: ['Nell\'ultima seduta misura la tenuta massima in advanced tuck front lever. Con 10" puliti sei pronto per il programma Dinamiche Straddle Lever.', 'In the last session measure your max advanced tuck front lever hold. With 10 clean seconds you are ready for Straddle Lever Dynamics.'],
    days: [
      { focus: ['Front lever, tenute', 'Front lever, holds'], rows: `
        S bw-008 5x8s | bw-008-adv 5x6s
        S sk-012 4x5 | sk-012 4x7
        F bw-004 4x6 | sk-015 4x5
        C sk-016 3x8
        C sk-027 3x12
        C bw-034 3x15` },
      { focus: ['Spinta e core', 'Push and core'], rows: `
        F bw-027 4x8
        F bw-001 3x12 | bw-021 3x12
        S bw-016 4x10s | bw-015 4x8s
        C sk-017 3x12
        M sk-020 2x12/l` },
      { focus: ['Front lever, dinamica', 'Front lever, dynamic'], rows: `
        S sk-011 4x3 | sk-011 4x4
        S bw-008 4x10s | sk-013 4x3
        F sk-018 4x10 | bw-029 4x6
        C bw-036 3x4
        C sk-044 3x10` },
      LEGS,
    ],
  },
  202: {
    weeks: 10,
    tagline: ['Dall\'advanced tuck allo straddle front lever, con le prime ripetizioni di muscle-up.', 'From advanced tuck to straddle front lever, with your first muscle-up reps.'],
    warmUp: 'pull',
    test: ['Nell\'ultima seduta misura la tenuta massima in straddle front lever e la serie massima di trazioni. Con 8" di straddle passa al programma Elite.', 'In the last session measure your max straddle front lever hold and your max set of pull-ups. With an 8" straddle move on to the Elite program.'],
    days: [
      { focus: ['Front lever, tenute', 'Front lever, holds'], rows: `
        S bw-008-adv 5x10s | bw-008-one-leg 5x8s/l | bw-009 5x5s
        S sk-014 4x10s | sk-014 4x10s | sk-014 4x8s
        S sk-011 3x3 | sk-011 4x3 | sk-011 3x4
        F sk-015 4x6 | sk-015 4x5 | sk-015 4x3
        C sk-027 3x12` },
      { focus: ['Muscle-up e spinta', 'Muscle-up and push'], rows: `
        F sk-033 4x4 | sk-033 5x4 | bw-014 4x2
        F sk-036 4x8
        F bw-023 3x8
        S bw-015 4x12s
        C bw-034 3x15` },
      { focus: ['Front lever, dinamica', 'Front lever, dynamic'], rows: `
        S sk-013 4x5 | sk-013 5x5 | bw-030 4x2
        S bw-008-touch 4x4s | bw-008-touch 4x5s | bw-008-touch 4x6s
        F bw-029 4x8
        C sk-012 3x8
        C sk-044 3x12` },
      LEGS,
    ],
  },
  203: {
    weeks: 12,
    tagline: ['Full front lever e trazioni in leva, con forza zavorrata e muscle-up.', 'Full front lever and front lever pull-ups, with weighted strength and muscle-ups.'],
    warmUp: 'pull',
    test: ['Nell\'ultima seduta misura la tenuta massima in full front lever, poi la serie massima di front lever pull-up.', 'In the last session measure your max full front lever hold, then your max set of front lever pull-ups.'],
    days: [
      { focus: ['Front lever, tenute', 'Front lever, holds'], rows: `
        S bw-009 5x6s | bw-009 5x9s | bw-009-full 5x3s
        S bw-008-one-leg 4x8s/l | sk-014 4x10s | bw-009 4x8s
        S sk-013 4x5 | sk-013 4x7 | bw-030 4x3
        S sk-011 3x4 | sk-011 4x4 | sk-011 4x5
        F bw-004 3x10 | bw-004 3x12 | bw-004 3x10` },
      { focus: ['Muscle-up e spinta', 'Muscle-up and push'], rows: `
        S bw-014 4x3 | bw-014 5x3 | bw-014 5x4
        F sk-036 4x8
        F bw-027 4x10
        S bw-015 4x15s
        M sk-020 2x12/l` },
      { focus: ['Front lever, dinamica', 'Front lever, dynamic'], rows: `
        S sk-014 5x8s | bw-030 4x2 | bw-030 5x3
        S bw-008-touch 4x5s | bw-008-touch 4x6s | bw-009-full 4x3s
        F sk-015 5x5 | sk-015 5x4 | sk-015 5x3
        F sk-042 3x5/l
        C sk-044 3x15` },
      { focus: ['Gambe e core', 'Legs and core'], rows: `
        F bw-025 4x6/l
        F bw-026 4x5
        S bw-018-tuck 3x6 | bw-018 3x3 | bw-018 3x4
        C sk-028 3x15
        C sk-021 3x15
        M mob-010 2x10` },
    ],
  },
  301: {
    weeks: 8,
    tagline: ['Polsi, dentato e planche lean per arrivare a una tuck planche di 10-12 secondi.', 'Wrists, serratus and planche lean to reach a 10-12 second tuck planche.'],
    warmUp: 'push',
    test: ['Nell\'ultima seduta misura la tenuta massima in tuck planche. Con 12" puliti sei pronto per Periodizzazione Ipertrofica Push.', 'In the last session measure your max tuck planche hold. With 12 clean seconds you are ready for Hypertrophic Push Periodization.'],
    days: [
      { focus: ['Planche, tenute', 'Planche, holds'], rows: `
        S sk-001 5x15s | bw-010 5x8s
        S bw-010 5x5s | sk-001 4x20s
        F sk-002 4x6 | sk-002 4x8
        F bw-027 4x8
        C sk-017 3x12` },
      { focus: ['Tirata e polsi', 'Pull and wrists'], rows: `
        F bw-004 4x6 | bw-004 4x8
        F sk-018 3x10
        C sk-021 3x15
        C bw-034 3x15
        C sk-034 3x12/l` },
      { focus: ['Planche, dinamica', 'Planche, dynamic'], rows: `
        S bw-010 4x6s | bw-010 4x9s
        S sk-002 4x8 | sk-003 4x3
        F bw-023 4x6 | bw-023 4x8
        S bw-016 4x10s | bw-015 4x8s
        M sk-020 2x12/l` },
      { focus: ['Gambe, polsi e spalle', 'Legs, wrists and shoulders'], rows: `
        F sk-029 4x8/l
        F bw-026 3x4
        C sk-028 3x15
        M mob-006 2x10
        M mob-010 2x10` },
    ],
  },
  302: {
    weeks: 10,
    tagline: ['Dall\'advanced tuck alla prima straddle planche, con il volume di spinta che serve a reggerla.', 'From advanced tuck to your first straddle planche, with the pushing volume to support it.'],
    warmUp: 'push',
    test: ['Nell\'ultima seduta misura la tenuta massima in straddle planche libera. Se non tieni 3" puliti, ripeti la fase di intensificazione con un elastico più leggero.', 'In the last session measure your max free straddle planche hold. If you can\'t hold 3 clean seconds, repeat the intensification phase with a lighter band.'],
    days: [
      { focus: ['Planche, tenute', 'Planche, holds'], rows: `
        S sk-004 5x8s | sk-006 5x7s/l | sk-007 5x6s
        S sk-005 4x4 | sk-005 4x6 | sk-010 4x2
        F sk-002 4x8 | sk-002 4x10 | sk-002 4x6
        S sk-001 4x20s
        C sk-017 3x12` },
      { focus: ['Tirata', 'Pull'], rows: `
        F sk-015 4x6 | sk-015 4x5 | sk-015 4x4
        F bw-029 4x8
        C sk-021 3x15
        C sk-044 3x10
        C bw-034 3x15` },
      { focus: ['Planche, dinamica', 'Planche, dynamic'], rows: `
        S sk-006 4x6s/l | sk-007 5x6s | bw-011 5x3s
        S sk-003 4x6 | sk-003 4x8 | sk-005 4x6
        F bw-027 4x10
        F bw-023 3x8 | bw-024 3x3 | bw-024 3x4
        M sk-020 2x12/l` },
      LEGS,
    ],
  },
  303: {
    weeks: 14,
    tagline: ['Dalla straddle alla full planche: blocchi di accumulo, intensificazione e picco.', 'From straddle to full planche: accumulation, intensification and peak blocks.'],
    warmUp: 'push',
    test: ['Riposa due giorni, poi misura la tenuta massima in straddle e in full planche. La full richiede spesso più cicli: se non arriva, riparti dall\'accumulo con le nuove tenute.', 'Rest two days, then measure your max straddle and full planche holds. The full often takes several cycles: if it isn\'t there yet, restart from accumulation with your new numbers.'],
    days: [
      { focus: ['Planche, tenute', 'Planche, holds'], rows: `
        S sk-006 5x9s/l | sk-007 5x8s | bw-011 5x5s
        S sk-005 5x6 | sk-010 4x3 | sk-010 4x5
        F sk-002 4x10
        S sk-001 4x20s | bw-011 4x3s | sk-007 4x8s
        F bw-028 3x6` },
      { focus: ['Tirata', 'Pull'], rows: `
        F sk-015 4x6 | sk-015 5x4 | sk-015 4x3
        S bw-014 3x3
        F bw-029 4x8
        C sk-021 3x15
        C sk-044 3x12` },
      { focus: ['Planche, dinamica', 'Planche, dynamic'], rows: `
        S sk-007 4x8s | bw-011 5x3s | sk-008 5x2s
        S sk-006 4x8s/l | sk-006 4x10s/l | bw-011 4x4s
        F bw-024 4x4 | bw-024 4x5 | bw-024 3x5
        C sk-019 3x20s
        M sk-020 2x12/l` },
      LEGS,
    ],
  },
  401: {
    weeks: 8,
    tagline: ['Dal muro alla verticale libera, con le basi degli handstand push-up.', 'From the wall to the freestanding handstand, with the basics of handstand push-ups.'],
    warmUp: 'handstand',
    test: ['Nell\'ultima seduta fai 10 tentativi di verticale libera e segna il più lungo. Con 10" costanti puoi lavorare su camminata e HSPU libero.', 'In the last session take 10 freestanding attempts and note the longest. With a consistent 10" you can work on walking and freestanding HSPU.'],
    days: [
      { focus: ['Linea e forza', 'Line and strength'], rows: `
        S sk-037 5x20s | sk-037 5x30s
        S sk-039 4x5 | bw-012 5x8s
        S bw-013 3x3
        F bw-023 4x6 | bw-024 4x3
        C bw-039 3x10` },
      { focus: ['Tirata e compressione', 'Pull and compression'], rows: `
        F bw-004 4x6
        F sk-018 3x10
        S bw-016 4x10s | bw-015 4x8s
        C sk-021 3x15
        C bw-034 3x15` },
      { focus: ['Equilibrio', 'Balance'], rows: `
        S sk-039 5x5 | bw-012 5x10s
        S sk-037 3x25s | sk-038 4x5/l
        S bw-013 3x3 | bw-037 4x8s
        F bw-023 3x8
        C sk-017 3x12` },
      { focus: ['Gambe, polsi e spalle', 'Legs, wrists and shoulders'], rows: `
        F sk-029 4x8/l
        F bw-026 3x4
        C sk-028 3x15
        M mob-006 2x10
        M mob-010 2x10
        M mob-005 2x10` },
    ],
  },
  402: {
    weeks: 10,
    tagline: ['German hang, tuck, straddle e full back lever, con spalle e gomiti preparati con calma.', 'German hang, tuck, straddle and full back lever, with shoulders and elbows prepared gradually.'],
    warmUp: 'pull',
    test: ['Nell\'ultima seduta misura la tenuta massima in back lever. Fermati prima se senti tirare il gomito o il bicipite.', 'In the last session measure your max back lever hold. Stop early if you feel your elbow or biceps pulling.'],
    days: [
      { focus: ['Back lever, tenute', 'Back lever, holds'], rows: `
        S bw-020-german 4x15s | bw-020-german 3x20s | bw-020-german 3x20s
        S bw-020-tuck 5x8s | sk-022 5x6s | bw-020 5x5s
        F bw-004 4x6 | bw-004 4x8 | sk-015 4x5
        C bw-035 3x15
        C sk-021 3x15` },
      { focus: ['Spinta e core', 'Push and core'], rows: `
        F bw-027 4x8
        F bw-021 3x10
        S bw-016 4x10s | bw-015 4x8s | bw-015 4x12s
        C sk-017 3x12
        C bw-034 3x15` },
      { focus: ['Back lever, controllo', 'Back lever, control'], rows: `
        S bw-020-tuck 4x10s | sk-022 4x6s | sk-022 4x10s
        F bw-040 4x6
        C bw-036 3x4
        C bw-038 3x12
        C sk-044 3x10
        M mob-007 2x8/l` },
      LEGS,
    ],
  },
  403: {
    weeks: 12,
    tagline: ['Human flag su entrambi i lati e le progressioni verso la maltese.', 'Human flag on both sides and the progressions toward the maltese.'],
    warmUp: 'push',
    test: ['Nell\'ultima seduta misura la human flag per lato e la maltese con elastico. La maltese libera richiede mesi: usa il test per scegliere l\'elastico del prossimo ciclo.', 'In the last session measure your human flag per side and your band maltese. The free maltese takes many months: use the test to choose the band for your next cycle.'],
    days: [
      { focus: ['Human flag', 'Human flag'], rows: `
        S bw-019-tuck 5x6s/l | sk-023 5x5s/l | bw-019 5x3s/l
        F sk-042 3x5/l
        F bw-023 4x8 | bw-024 4x3 | bw-024 4x5
        C sk-026 3x30s/l
        C sk-040 3x12` },
      { focus: ['Maltese e planche', 'Maltese and planche'], rows: `
        S sk-019 5x15s | sk-019 5x20s | sk-046 5x5s
        S sk-007 4x6s | bw-011 4x3s | bw-011 4x5s
        F sk-002 4x10
        F bw-028 3x6
        M sk-020 3x12/l` },
      { focus: ['Flag e tirata', 'Flag and pull'], rows: `
        S bw-019-tuck 4x8s/l | bw-019-tuck 4x10s/l | sk-023 4x6s/l
        F sk-015 4x6 | sk-015 4x5 | sk-015 4x4
        F bw-029 3x8
        C sk-044 3x12
        C sk-021 3x15` },
      LEGS,
    ],
  },
  404: {
    weeks: 6,
    tagline: ['Tuck, advanced tuck, straddle e le prime dragon flag complete.', 'Tuck, advanced tuck, straddle and your first full dragon flags.'],
    warmUp: 'pull',
    test: ['Nell\'ultima seduta prova il massimo di dragon flag pulite, con discesa di 3". Se il bacino cede, il tuo livello è la variante precedente.', 'In the last session test your max clean dragon flags with a 3" descent. If your hips sag, your level is the previous variation.'],
    days: [
      { focus: ['Dragon flag, tecnica', 'Dragon flag, technique'], rows: `
        S bw-018-tuck 5x5 | sk-024 4x3
        S sk-025 3x3 | bw-018 3x2
        F bw-004 4x6
        C bw-034 3x15
        C sk-026 3x25s/l` },
      { focus: ['Spinta', 'Push'], rows: `
        F bw-027 4x8
        F bw-021 3x10
        S bw-016 4x10s | bw-015 4x8s
        C sk-017 3x12
        C sk-030 3x10/l` },
      { focus: ['Dragon flag e front lever', 'Dragon flag and front lever'], rows: `
        S bw-018-tuck 4x6 | sk-025 4x5
        S bw-008 4x8s | bw-008-adv 4x6s
        F sk-018 3x10
        C sk-040 3x10
        C bw-035 3x15` },
      { focus: ['Gambe e recupero', 'Legs and recovery'], rows: `
        F sk-029 4x8/l
        F bw-026 3x4
        C bw-038 3x12
        C sk-028 3x15
        M mob-007 2x8/l
        M mob-008 2x30s/l` },
    ],
  },
  405: {
    weeks: 12,
    tagline: ['Dodici flussi: spalle, gomiti e polsi, gambe, schiena, in tre blocchi di difficoltà crescente.', 'Twelve flows: shoulders, elbows and wrists, legs, back, across three blocks of increasing difficulty.'],
    warmUp: 'base',
    test: ['Nell\'ultima seduta ripeti i movimenti del primo giorno e annota cosa è diventato più facile e cosa dà ancora fastidio.', 'In the last session repeat the movements from day one and note what got easier and what still bothers you.'],
    days: [
      { focus: ['Spalle', 'Shoulders'], rows: `
        C sk-020 3x12/l | sk-021 3x15 | sk-021 3x20
        C sk-017 3x10 | sk-016 3x6 | sk-016 3x10
        M mob-005 2x10 | mob-005 2x12 | mob-010 2x12
        M mob-010 2x10 | sk-020 3x15/l | sk-047 3x20s
        C sk-049 3x15s | sk-049 3x25s | bw-020-german 3x10s` },
      { focus: ['Gomiti e polsi', 'Elbows and wrists'], rows: `
        C sk-034 3x10/l | sk-034 3x12/l | sk-034 4x12/l
        M mob-006 3x10 | sk-044 3x8 | sk-044 3x12
        C sk-050 3x10 | sk-043 3x8 | sk-043 3x12
        C sk-049 3x20s | mob-006 3x12 | sk-001 3x15s
        M sk-053 2x8 | mob-007 2x8/l | mob-006 3x15` },
      { focus: ['Anche, ginocchia e caviglie', 'Hips, knees and ankles'], rows: `
        C bw-031 3x25s | sk-035 3x8/l | sk-029 3x8/l
        C bw-032 3x12 | bw-033 3x8/l | bw-026 3x4
        C sk-028 3x12 | sk-028 3x15 | sk-035 3x10/l
        M mob-004 2x30s | sk-051 2x10/l | mob-004 2x60s
        M mob-008 2x30s/l | mob-008 2x40s/l | sk-051 2x12/l` },
      { focus: ['Schiena e core', 'Back and core'], rows: `
        C sk-031 3x8/l | bw-035 3x12 | bw-038 3x12
        C sk-030 3x8/l | sk-026 3x20s/l | sk-026 3x30s/l
        C bw-003 3x20s | bw-034 3x12 | sk-040 3x8
        M sk-053 2x8 | mob-007 2x10/l | bw-035 3x15
        M mob-007 2x8/l | sk-053 2x10 | mob-007 2x12/l` },
    ],
  },
  406: {
    weeks: 12,
    tagline: ['Cinque sedute a settimana per aumentare la massa muscolare a corpo libero.', 'Five sessions a week to build muscle with bodyweight training.'],
    warmUp: 'base',
    test: ['Nell\'ultima seduta ripeti gli esercizi principali della prima settimana e confronta le ripetizioni. Misura anche circonferenze e peso.', 'In the last session repeat the main exercises from week one and compare your reps. Also take your measurements and weight.'],
    days: [
      { focus: ['Push', 'Push'], rows: `
        F bw-001 4x10 | bw-021 4x10 | sk-041 4x6/l
        F sk-048 3x5 | bw-027 4x8 | bw-027 4x10
        F bw-023 3x8 | bw-023 4x8 | bw-023 4x10
        C bw-022 3x8 | sk-043 3x8 | sk-043 3x10
        C sk-017 2x12` },
      { focus: ['Pull', 'Pull'], rows: `
        F sk-032 4x4 | bw-004 4x6 | bw-029 4x6
        F sk-018 4x10 | sk-018 4x12 | sk-042 3x4/l
        C sk-044 3x10 | sk-044 4x10 | sk-044 4x12
        C sk-021 3x15
        C sk-016 2x8 | sk-016 3x8 | sk-016 3x10` },
      { focus: ['Legs', 'Legs'], rows: `
        F bw-002 4x15 | sk-029 4x10/l | bw-025 4x5/l
        F bw-005 3x10/l | bw-005 4x12/l | sk-029 3x12/l
        C bw-032 3x15 | bw-033 3x12/l | bw-026 3x5
        C sk-028 4x15
        C bw-034 3x12 | sk-040 3x10 | sk-040 3x12` },
      { focus: ['Upper', 'Upper'], rows: `
        F bw-040 4x5 | bw-040 4x7 | sk-033 4x5
        F sk-050 4x12 | bw-001 4x15 | bw-024 3x3
        F sk-018 3x12 | bw-029 3x6 | sk-018 4x15
        C sk-047 3x20s | sk-036 3x8 | sk-036 4x10
        C sk-027 3x12 | sk-027 3x15 | sk-020 3x15/l` },
      { focus: ['Lower e core', 'Lower and core'], rows: `
        F sk-035 3x10/l | sk-035 4x10/l | sk-029 4x10/l
        C bw-038 3x12 | bw-038 3x15 | bw-026 3x6
        C bw-031 3x30s | bw-031 3x40s | bw-002 3x20
        C bw-003 3x30s | sk-026 3x30s/l | bw-016 4x12s
        C sk-030 3x10/l | cd-001 3x30s | bw-035 3x15` },
    ],
  },
  407: {
    weeks: 12,
    tagline: ['Dal primo support stabile al muscle-up agli anelli, con L-sit, dip e le prime croci con l\'elastico.', 'From your first steady support to the ring muscle-up, with L-sits, dips and your first band-assisted crosses.'],
    warmUp: 'rings',
    test: ['Nell\'ultima seduta misura i secondi di support con gli anelli ruotati in fuori, i secondi di L-sit agli anelli e i muscle-up puliti di fila. La croce libera richiede molti mesi, spesso anni: usa il test per scegliere l\'elastico del prossimo ciclo.', 'In the last session measure your seconds of support with the rings turned out, your ring L-sit seconds and your clean muscle-ups in a row. The free cross takes many months, often years: use the test to choose the band for your next cycle.'],
    days: [
      { focus: ['Support e L-sit', 'Support and L-sit'], rows: `
        S ring-001 5x15s | ring-002 5x8s | ring-002 5x12s
        S bw-016 4x10s | ring-008 4x6s | ring-008 4x10s
        F ring-007 4x3 | ring-006 4x4 | ring-006 4x6
        F ring-004 3x8 | ring-005 3x5 | ring-005 3x8
        C ring-019 3x6
        M sk-020 2x12/l` },
      { focus: ['Muscle-up', 'Muscle-up'], rows: `
        S ring-009 4x10s | ring-009 4x15s | ring-009 3x20s
        S ring-012 4x4 | ring-013 4x2 | ring-014 5x1
        F ring-010 4x6 | ring-011 4x3 | ring-011 4x5
        F bw-004 3x6 | sk-033 4x4 | sk-015 4x4
        C bw-034 3x15
        M mob-006 2x12` },
      { focus: ['Iron cross e spalle', 'Iron cross and shoulders'], rows: `
        S ring-015 3x3
        S ring-016 4x8s | ring-017 4x5s | ring-017 5x7s
        F ring-003 4x8
        C ring-018 3x6
        C ring-020 3x12
        C sk-044 3x12` },
      { focus: ['Gambe e recupero', 'Legs and recovery'], rows: `
        F sk-029 4x8/l | bw-025 4x4/l
        F ring-021 3x6
        C sk-028 3x15
        S ring-001 3x15s | ring-002 3x10s
        M bw-020-german 3x15s
        M mob-010 2x10` },
    ],
  },
};

const PHASE_ORDER: Phase[] = ['A', 'I', 'P'];

function buildEntry(row: string, phase: Phase, step: number, deload: boolean, locale: Locale): PlanEntry {
  const columns = row.trim().split('|').map((c) => c.trim());
  const role = columns[0][0];
  columns[0] = columns[0].slice(1).trim();
  const wanted = PHASE_ORDER.indexOf(phase);
  const column = Math.min(wanted, columns.length - 1);

  const match = /^(\S+) (\d+)x(\d+)(s?)(\/l)?$/.exec(columns[column]);
  if (!match) throw new Error(`Riga non valida: ${row}`);
  const [, exerciseId, sets, base, seconds, perSide] = match;

  // Se la fase non cambia esercizio, si riparte un gradino più in alto invece che da zero
  const steps = deload ? 0 : step + (wanted - column);
  const increment = !seconds || Number(base) <= 15 ? 1 : Number(base) < 30 ? 2 : 5;
  const amount = Number(base) + steps * increment;
  const side = perSide ? (locale === 'en' ? ' per side' : ' per lato') : '';

  return {
    exerciseId,
    sets: deload ? Math.ceil(Number(sets) / 2) : Number(sets),
    reps: `${amount}${seconds ? '"' : ''}${side}`,
    rest: ROLES[role].rest,
    tempo: seconds ? (locale === 'en' ? 'Hold' : 'Tenuta') : ROLES[role].tempo,
    notes: CUES[exerciseId][locale === 'en' ? 1 : 0],
  };
}

export function getProgramPlan(programId: number, locale: Locale): ProgramPlan | undefined {
  const def = PLANS[programId];
  if (!def) return undefined;
  const lang = locale === 'en' ? 1 : 0;

  let phase: Phase = 'A';
  let step = 0;
  const weeks = [...SCHEDULE[def.weeks]].map((code, i, all): PlanWeek => {
    const deload = code === 'D' || code === 'T';
    if (!deload) {
      step = code === phase && i > 0 ? step + (all[i - 1] === 'D' ? 0 : 1) : 0;
      phase = code as Phase;
    }
    const info = PHASES[code];
    return {
      week: i + 1,
      theme: info.theme[lang],
      note: info.note[lang] + (code === 'T' ? def.test[lang] : ''),
      days: def.days.map((day, d) => ({
        day: d + 1,
        focus: day.focus[lang],
        exercises: day.rows
          .trim()
          .split('\n')
          .map((row) => buildEntry(row, phase, step, deload, locale)),
      })),
    };
  });

  return {
    tagline: def.tagline[lang],
    warmUp: WARM_UPS[def.warmUp][locale === 'en' ? 'en' : 'it'],
    coolDown: COOL_DOWN[locale === 'en' ? 'en' : 'it'],
    weeks,
  };
}
