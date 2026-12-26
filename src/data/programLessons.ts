// Testo delle lezioni. Solo server, come le schede: lo serve /api/programs/[id]/plan.
import { getSkillNames } from './curriculum';
import type { Locale } from './programs';

type Text = [it: string, en: string];

interface SkillContent {
  /** Muscoli e leve */
  mechanics: Text;
  technique: Text;
  mistakes: Text;
  /** Scala delle propedeutiche con i criteri per avanzare */
  ladder: Text;
  tip: Text;
}

const SKILLS: Record<string, SkillContent> = {
  Piegamenti: {
    mechanics: ['Lavorano petto, tricipiti e deltoide anteriore; il core tiene il corpo in linea. Rialzare le mani riduce il carico, rialzare i piedi lo aumenta.', 'Chest, triceps and front delts do the work while your core keeps the body in line. Raising your hands lowers the load, raising your feet increases it.'],
    technique: ['Mani poco più larghe delle spalle, gomiti a 45° dal busto. Contrai glutei e addome, scendi in 2-3 secondi finché il petto è vicino a terra, poi spingi via il pavimento fino a protrarre le scapole.', 'Hands slightly wider than your shoulders, elbows 45° from your torso. Squeeze glutes and abs, lower for 2-3 seconds until your chest is close to the floor, then push the floor away until your shoulder blades protract.'],
    mistakes: ['Bacino che cede, gomiti aperti a 90°, mezze ripetizioni. Se succede, rialza le mani su un appoggio e riparti da lì.', 'Sagging hips, elbows flared to 90°, half reps. If that happens, raise your hands on a support and restart from there.'],
    ladder: ['Mani rialzate 3×12 → a terra 3×10 → piedi rialzati 3×10 → archer 3×6 per lato. Avanza quando completi tutte le serie con 2 ripetizioni di margine.', 'Hands elevated 3×12 → floor 3×10 → feet elevated 3×10 → archer 3×6 per side. Move up once you complete every set with 2 reps in reserve.'],
    tip: ['Filmati di lato una volta a settimana: il bacino che scende si vede subito, ma non si sente.', 'Film yourself from the side once a week: sagging hips are easy to see but hard to feel.'],
  },
  Trazioni: {
    mechanics: ['Gran dorsale e bicipiti tirano, le scapole danno la partenza. Più la presa è larga, più lavora il dorso e meno il braccio.', 'Your lats and biceps pull, while your shoulder blades start the movement. The wider the grip, the more your back works and the less your arms do.'],
    technique: ['Parti appeso a braccia tese. Prima abbassa le scapole, poi porta i gomiti verso i fianchi finché il mento supera la sbarra. Scendi in 2-3 secondi fino a distendere le braccia.', 'Start from a dead hang with straight arms. First set your shoulder blades down, then drive your elbows to your hips until your chin clears the bar. Lower for 2-3 seconds to full extension.'],
    mistakes: ['Slancio con le gambe, discesa lasciata andare, braccia mai tese. Fai meno ripetizioni, ma complete.', 'Kicking with the legs, dropping on the way down, never straightening the arms. Do fewer reps, but full ones.'],
    ladder: ['Australian 3×10 → negative 4×4 da 5 secondi → trazioni complete 4×4 → 3×8 → zavorrate. Passa alle complete quando controlli ogni negativa fino in fondo.', 'Australian pull-ups 3×10 → 5-second negatives 4×4 → full pull-ups 4×4 → 3×8 → weighted. Move to full reps once you control every negative to the bottom.'],
    tip: ['Se sei fermo alle prime ripetizioni, fai più serie brevi: 6×2 pulite valgono più di 2×4 sporche.', 'If you are stuck on your first reps, do more short sets: six clean doubles beat two sloppy sets of four.'],
  },
  'Hollow Body': {
    mechanics: ['Retto dell\'addome e trasverso impediscono alla zona lombare di inarcarsi. Più allunghi braccia e gambe, più la leva è lunga e l\'esercizio difficile.', 'Your rectus and transverse abdominis stop your lower back from arching. The further you extend arms and legs, the longer the lever and the harder the exercise.'],
    technique: ['Sdraiato, schiaccia la zona lombare a terra. Stacca le scapole e le gambe tese, braccia oltre la testa. Tieni la forma e respira con il diaframma, senza lasciare che la schiena si stacchi.', 'Lie down and press your lower back into the floor. Lift your shoulder blades and straight legs, arms overhead. Hold the shape and breathe with your diaphragm, never letting your back come off the floor.'],
    mistakes: ['Schiena che si stacca, mento sul petto, respiro trattenuto. Alza un po\' le gambe o piega le ginocchia finché la schiena torna a terra.', 'Lower back lifting, chin on chest, holding your breath. Raise your legs a little or bend your knees until your back is flat again.'],
    ladder: ['Dead bug → hollow a ginocchia raccolte 3×20" → una gamba tesa → completo 3×30" → oscillazioni 3×15.', 'Dead bug → tucked hollow 3×20" → one leg straight → full 3×30" → rocks 3×15.'],
    tip: ['È la stessa forma che userai in front lever, verticale e planche. Ripassala nel riscaldamento.', 'It\'s the same shape you will use in the front lever, handstand and planche. Rehearse it in every warm-up.'],
  },
  'Plank avanzato': {
    mechanics: ['Il plank allena il core a resistere all\'estensione e alla rotazione. Allontanare i gomiti o togliere un appoggio aumenta la leva senza allungare i tempi.', 'The plank trains your core to resist extension and rotation. Moving your elbows forward or removing a support makes it harder without longer holds.'],
    technique: ['Gomiti sotto le spalle, bacino in retroversione, glutei contratti. Tira i gomiti verso i piedi senza muoverli: sentirai l\'addome accendersi.', 'Elbows under your shoulders, pelvis tucked, glutes tight. Pull your elbows toward your toes without moving them: you will feel your abs switch on.'],
    mistakes: ['Bacino troppo alto o che cede, spalle alle orecchie, tenute lunghissime fatte male. Meglio 30 secondi intensi che 2 minuti molli.', 'Hips too high or sagging, shoulders shrugged, very long sloppy holds. Thirty intense seconds beat two loose minutes.'],
    ladder: ['Plank 4×30" → gomiti più avanti 3×20" → side plank 3×30" per lato → plank a tre appoggi. Avanza quando mantieni la retroversione fino alla fine.', 'Plank 4×30" → elbows further forward 3×20" → side plank 3×30" per side → three-point plank. Move up when you can keep the pelvic tuck until the end.'],
    tip: ['Quando superi i 45 secondi facili, cambia variante invece di aggiungere tempo.', 'Once 45 seconds is easy, change variation instead of adding time.'],
  },
  'Dip alle parallele': {
    mechanics: ['Petto basso, tricipiti e deltoide anteriore spingono; le scapole restano abbassate. Più inclini il busto, più lavora il petto.', 'Lower chest, triceps and front delts push while your shoulder blades stay down. The more you lean, the more your chest works.'],
    technique: ['Parti a braccia tese e spalle basse. Scendi inclinando leggermente il busto finché le braccia sono parallele a terra, poi risali fino a distendere i gomiti.', 'Start with straight arms and shoulders down. Lower with a slight forward lean until your upper arms are parallel to the floor, then press to full extension.'],
    mistakes: ['Spalle che salgono alle orecchie, discesa troppo profonda, rimbalzo in basso. Accorcia l\'escursione se senti la parte anteriore della spalla.', 'Shoulders rising to your ears, going too deep, bouncing at the bottom. Shorten the range if you feel the front of your shoulder.'],
    ladder: ['Tenuta in appoggio 3×20" → negative 3×5 da 4 secondi → dip 4×5 → 4×10 → zavorrati.', 'Support hold 3×20" → 4-second negatives 3×5 → dips 4×5 → 4×10 → weighted.'],
    tip: ['Fissa la posizione di appoggio prima di ogni serie: se tremi lì, il dip non è pronto.', 'Lock in the support position before every set: if you shake there, you are not ready to dip.'],
  },
  'Front Lever': {
    mechanics: ['Il dorso tiene le braccia tese vicino ai fianchi contro la gravità, il core tiene il corpo rigido. Raccogliere le gambe avvicina il peso alle spalle e accorcia la leva.', 'Your lats hold your straight arms close to your hips against gravity while your core keeps the body rigid. Tucking your legs brings the weight closer to your shoulders and shortens the lever.'],
    technique: ['Appenditi, abbassa e retrai le scapole. Spingi la sbarra verso i fianchi a braccia tese finché la schiena è parallela al suolo. Guarda le ginocchia, non il soffitto, e respira corto.', 'Hang, then depress and retract your shoulder blades. Push the bar toward your hips with straight arms until your back is parallel to the floor. Look at your knees, not the ceiling, and take short breaths.'],
    mistakes: ['Gomiti piegati, bacino più basso delle spalle, tenute a metà forma. Conta solo i secondi con la schiena orizzontale.', 'Bent elbows, hips lower than shoulders, holding a half position. Count only the seconds with a horizontal back.'],
    ladder: ['Tuck 3×12" → advanced tuck 3×10" → una gamba 3×8" per lato → straddle 3×6" → full. Passa oltre solo quando tutte le serie sono pulite.', 'Tuck 3×12" → advanced tuck 3×10" → one leg 3×8" per side → straddle 3×6" → full. Move up only when every set is clean.'],
    tip: ['Allenalo a inizio seduta, da fresco, almeno due volte a settimana.', 'Train it at the start of the session, while fresh, at least twice a week.'],
  },
  'Trazioni zavorrate': {
    mechanics: ['Il carico extra alza la forza massima di dorso e bicipiti: una skill isometrica diventa una percentuale più bassa del tuo massimo.', 'Added load raises the maximum strength of your lats and biceps, so an isometric skill becomes a smaller percentage of your max.'],
    technique: ['Zavorra stabile tra le gambe o in giubbotto. Stessa tecnica della trazione libera: scapole basse, salita decisa, discesa di 3 secondi. Recupera almeno 2 minuti.', 'Keep the weight stable between your legs or use a vest. Same technique as a bodyweight pull-up: shoulder blades down, strong pull, 3-second descent. Rest at least 2 minutes.'],
    mistakes: ['Aumentare il peso ogni seduta, accorciare la discesa, partire senza almeno 8-10 trazioni libere pulite.', 'Adding weight every session, cutting the descent short, starting before you own 8-10 clean bodyweight reps.'],
    ladder: ['4×6 con 2,5-5 kg → 4×5 → 4×3 più pesanti. Aggiungi 1-2,5 kg quando completi tutte le serie con una ripetizione di margine.', '4×6 with 2.5-5 kg → 4×5 → heavier 4×3. Add 1-2.5 kg once you complete all sets with one rep in reserve.'],
    tip: ['Mettile dopo il lavoro sulla skill, mai prima.', 'Do them after your skill work, never before.'],
  },
  'Straddle Front Lever': {
    mechanics: ['Divaricare le gambe avvicina il loro peso al bacino. Più le apri, più la leva si accorcia: la larghezza è il tuo regolatore di difficoltà.', 'Opening your legs brings their weight closer to your hips. The wider you go, the shorter the lever: width is your difficulty dial.'],
    technique: ['Entra dall\'advanced tuck, distendi le gambe all\'indietro e poi in fuori. Glutei contratti, punte tese, bacino alla stessa altezza delle spalle.', 'Enter from the advanced tuck, extend your legs back and then out. Glutes tight, toes pointed, hips level with your shoulders.'],
    mistakes: ['Anche flesse a V, gomiti che si piegano, apertura che si chiude quando sei stanco. Riparti dalla variante a una gamba.', 'Hips bent in a V, elbows bending, legs closing as you tire. Go back to the one-leg variation.'],
    ladder: ['Una gamba 3×8" per lato → full con elastico 4×10" → straddle larga 5×5" → straddle stretta 4×8".', 'One leg 3×8" per side → full with band 4×10" → wide straddle 5×5" → narrow straddle 4×8".'],
    tip: ['La mobilità degli adduttori aiuta: ogni grado in più di apertura è forza risparmiata.', 'Adductor mobility helps: every extra degree of straddle is strength you save.'],
  },
  'Muscle-Up': {
    mechanics: ['È una trazione esplosiva che diventa un dip. Conta l\'altezza a cui arriva la sbarra: se si ferma al petto, la transizione è quasi impossibile.', 'It is an explosive pull that turns into a dip. What matters is how high you pull: if the bar stops at your chest, the transition is almost impossible.'],
    technique: ['Tira con un leggero arco, allontanandoti dalla sbarra e puntando a portarla sotto il petto. Quando sei alto, porta i gomiti dietro e il petto sopra la sbarra, poi spingi.', 'Pull in a slight arc away from the bar, aiming to bring it below your chest. Once high, turn your elbows back and bring your chest over the bar, then press.'],
    mistakes: ['Un gomito che sale prima dell\'altro, slancio eccessivo, provarlo senza la forza di base.', 'One elbow going over before the other, too much swing, trying it without base strength.'],
    ladder: ['12 trazioni di fila e 12 dip → trazioni esplosive 5×4 alte al petto → dip alla sbarra 4×8 → muscle-up con elastico → muscle-up 4×2.', '12 pull-ups and 12 dips in a row → explosive pull-ups to the chest 5×4 → straight bar dips 4×8 → band muscle-ups → muscle-ups 4×2.'],
    tip: ['Fermati quando le trazioni rallentano: qui conta la velocità, non la fatica.', 'Stop as soon as your pulls slow down: here speed matters, not fatigue.'],
  },
  'Full Front Lever': {
    mechanics: ['A gambe unite la leva è massima: il dorso regge tutto il corpo a braccia tese. La forza dipende dall\'angolo, quindi serve lavoro proprio in quella posizione.', 'With legs together the lever is at its longest: your lats support the whole body with straight arms. Strength is angle-specific, so you need work in that exact position.'],
    technique: ['Entra dall\'alto con una negativa oppure dalla straddle chiudendo le gambe. Scapole basse e retratte, corpo in leggera forma hollow, glutei e quadricipiti duri.', 'Enter from the top with a negative, or from the straddle by closing your legs. Shoulder blades down and back, slight hollow shape, glutes and quads locked.'],
    mistakes: ['Bacino che scende negli ultimi secondi, massimali ogni seduta, saltare il lavoro con elastico.', 'Hips dropping in the last seconds, maxing out every session, skipping band work.'],
    ladder: ['Straddle 5×8" → full con elastico 5×10" → negative 4×5 → full 5×3" → full 4×6" → front lever pull-up.', 'Straddle 5×8" → full with band 5×10" → negatives 4×5 → full 5×3" → full 4×6" → front lever pull-ups.'],
    tip: ['Unisci tre lavori nella settimana: tenute, dinamica e forza di base zavorrata.', 'Combine three types of work each week: holds, dynamics and weighted base strength.'],
  },
  'Tuck Planche': {
    mechanics: ['Le spalle devono stare davanti alle mani per bilanciare il bacino. Lavorano deltoide anteriore, dentato e bicipite in allungamento; i polsi reggono molto carico.', 'Your shoulders must sit in front of your hands to balance your hips. Front delts, serratus and the stretched biceps do the work, and your wrists carry a lot of load.'],
    technique: ['Mani a terra o su parallele basse, braccia tese e scapole protratte. Porta le spalle avanti finché i piedi si staccano da soli, ginocchia al petto e bacino alto come le spalle.', 'Hands on the floor or low parallettes, straight arms and protracted shoulder blades. Lean forward until your feet lift on their own, knees to chest, hips at shoulder height.'],
    mistakes: ['Saltare in posizione, gomiti piegati, bacino basso. Se i piedi non si staccano, serve più planche lean.', 'Jumping into position, bent elbows, low hips. If your feet won\'t lift, you need more planche lean.'],
    ladder: ['Planche lean 4×20" → tuck con piedi che sfiorano terra → tuck 5×8" → tuck 4×12" → advanced tuck.', 'Planche lean 4×20" → tuck with toes brushing the floor → tuck 5×8" → tuck 4×12" → advanced tuck.'],
    tip: ['Se i polsi si lamentano, usa le parallele basse e riduci il volume a terra.', 'If your wrists complain, use low parallettes and reduce floor volume.'],
  },
  'Planche Lean': {
    mechanics: ['È un plank a braccia tese con il peso spostato avanti. Ogni centimetro di inclinazione aumenta il carico su spalle e polsi, quindi puoi dosarlo con precisione.', 'It is a straight-arm plank with your weight shifted forward. Every centimetre of lean adds load to shoulders and wrists, so you can dose it precisely.'],
    technique: ['Mani ruotate leggermente in fuori, scapole protratte, bacino in retroversione. Scivola in avanti sulle punte finché le spalle superano le mani e tieni senza piegare i gomiti.', 'Hands turned slightly out, shoulder blades protracted, pelvis tucked. Slide forward on your toes until your shoulders pass your hands and hold without bending your elbows.'],
    mistakes: ['Schiena inarcata, bacino alto a compensare, gomiti morbidi.', 'Arched back, hips piked to cheat, soft elbows.'],
    ladder: ['15" con poca inclinazione → 4×20" → piedi rialzati → lean push-up 4×8. Segna a terra dove arrivano le spalle per misurare i progressi.', '15" with a small lean → 4×20" → feet elevated → lean push-ups 4×8. Mark on the floor where your shoulders reach to measure progress.'],
    tip: ['Chiudi le sedute di spinta con 2-3 serie: costa poco e costruisce molto.', 'Finish pushing sessions with 2-3 sets: low cost, big return.'],
  },
  'Straddle Planche': {
    mechanics: ['Le gambe tese spostano il peso lontano dalle mani: servono più inclinazione e più forza nel deltoide anteriore. L\'apertura delle gambe riduce la leva.', 'Straight legs move weight away from your hands, so you need more lean and more front-delt strength. Opening your legs shortens the lever.'],
    technique: ['Parti da advanced tuck o da verticale scendendo piano. Spalle molto avanti, scapole protratte, gambe tese e divaricate, glutei contratti per tenere il bacino in linea.', 'Start from an advanced tuck or lower slowly from a handstand. Shoulders far forward, protracted, legs straight and apart, glutes tight to keep your hips in line.'],
    mistakes: ['Bacino alto, schiena inarcata, elastico troppo forte che fa tutto il lavoro.', 'High hips, arched back, a band so strong it does all the work.'],
    ladder: ['Advanced tuck 5×10" → una gamba 5×8" per lato → straddle con elastico 5×8" → straddle libera 5×3".', 'Advanced tuck 5×10" → one leg 5×8" per side → band straddle 5×8" → free straddle 5×3".'],
    tip: ['Se la straddle libera non è pulita per 3 secondi, torna a una gamba o a un elastico leggero per quella seduta.', 'If your free straddle isn\'t clean for 3 seconds, go back to one leg or a light band for that session.'],
  },
  'Planche Push-up': {
    mechanics: ['Aggiunge la flessione dei gomiti alla leva della planche: petto e tricipiti aiutano, ma le spalle devono restare avanti per tutta la ripetizione.', 'It adds elbow bend to the planche lever: chest and triceps help, but your shoulders must stay forward for the whole rep.'],
    technique: ['Parti dalla tenuta, scendi in 2 secondi mantenendo bacino e schiena alla stessa altezza, risali fino a distendere i gomiti e protrarre le scapole.', 'Start from the hold, lower for 2 seconds with hips and back at the same height, then press to straight elbows and full protraction.'],
    mistakes: ['Spalle che tornano indietro in salita, bacino che si alza, ripetizioni a metà.', 'Shoulders drifting back on the way up, hips rising, half reps.'],
    ladder: ['Planche lean push-up 4×10 → tuck 4×8 → advanced tuck 5×6 → straddle con elastico 4×3.', 'Planche lean push-ups 4×10 → tuck 4×8 → advanced tuck 5×6 → band straddle 4×3.'],
    tip: ['Una variante più facile fatta pulita trasferisce più di una difficile fatta male.', 'An easier variation done cleanly transfers more than a hard one done badly.'],
  },
  'Full Planche': {
    mechanics: ['Gambe unite e tese: è la leva più lunga della spinta. Contano altezza, peso e lunghezza delle gambe, quindi i tempi cambiano molto da persona a persona.', 'Legs together and straight: the longest pushing lever. Height, weight and leg length matter, so timelines vary a lot between people.'],
    technique: ['Entra dalla straddle chiudendo le gambe senza alzare il bacino, oppure dalla tuck distendendole. Spingi il pavimento, spalle avanti, corpo rigido fino alle punte.', 'Enter from the straddle by closing your legs without lifting your hips, or from the tuck by extending. Push the floor away, shoulders forward, body rigid to the toes.'],
    mistakes: ['Provarla ogni giorno, trascurare i lavori con elastico, ignorare i fastidi a gomiti e bicipiti.', 'Attempting it every day, neglecting band work, ignoring elbow or biceps discomfort.'],
    ladder: ['Straddle 5×8" → straddle stretta 5×5" → full con elastico 5×6" → full 5×2" → full 4×5".', 'Straddle 5×8" → narrow straddle 5×5" → full with band 5×6" → full 5×2" → full 4×5".'],
    tip: ['Ragiona per cicli: accumulo, intensificazione, picco, scarico. Poi riparti con numeri più alti.', 'Think in cycles: accumulation, intensification, peak, deload. Then restart with higher numbers.'],
  },
  'Handstand libera': {
    mechanics: ['Le spalle completamente aperte allineano il corpo sopra le mani. L\'equilibrio si corregge con dita e polsi: dita se cadi in avanti, palmo se torni indietro.', 'Fully open shoulders stack your body over your hands. Balance comes from fingers and wrists: press the fingers if you tip over, the heel of the palm if you fall back.'],
    technique: ['Mani larghe quanto le spalle, dita aperte. Slancio piccolo, spalle spinte verso le orecchie, costole chiuse e glutei contratti. Sguardo tra le mani.', 'Hands shoulder-width, fingers spread. Small kick, push your shoulders up to your ears, ribs closed and glutes tight. Eyes between your hands.'],
    mistakes: ['Schiena inarcata, slancio troppo forte, allenarsi solo con la schiena verso il muro.', 'Arched back, kicking too hard, only practising with your back to the wall.'],
    ladder: ['Verticale petto al muro 3×40" → stacco di un piede → slanci 5×5 con 2-3" di tenuta → verticale libera 5×10".', 'Chest-to-wall handstand 3×40" → one foot off → 5×5 kick-ups with 2-3" holds → freestanding 5×10".'],
    tip: ['Meglio 10 minuti al giorno che un\'ora a settimana. Impara prima a uscire ruotando di lato.', 'Ten minutes a day beats one hour a week. First learn to bail out by turning to the side.'],
  },
  'Handstand Push-up': {
    mechanics: ['Spalle e tricipiti spingono quasi tutto il peso del corpo. La testa scende davanti alle mani: la traiettoria è un triangolo, non una linea dritta.', 'Shoulders and triceps press almost your whole bodyweight. Your head travels in front of your hands: the path is a triangle, not a straight line.'],
    technique: ['Al muro, corpo compatto. Scendi in 3 secondi portando la testa davanti alle mani, gomiti a 45°, tocca appena e risali tornando sotto le spalle.', 'Against the wall, body tight. Lower for 3 seconds bringing your head in front of your hands, elbows at 45°, touch lightly and press back under your shoulders.'],
    mistakes: ['Cadere sulla testa, inarcare la schiena, gomiti larghi. Metti un cuscino spesso finché non controlli tutta la discesa.', 'Dropping onto your head, arching your back, flared elbows. Use a thick pad until you control the full descent.'],
    ladder: ['Pike 4×8 → pike con piedi rialzati 4×6 → negative al muro 4×4 → HSPU al muro 4×3 → 4×6.', 'Pike 4×8 → feet-elevated pike 4×6 → wall negatives 4×4 → wall HSPU 4×3 → 4×6.'],
    tip: ['Il pike push-up fatto con la testa davanti alle mani è già metà del lavoro.', 'A pike push-up with your head in front of your hands is already half the work.'],
  },
  'Back Lever': {
    mechanics: ['Le braccia sono dietro il corpo: dorso, petto e bicipite in allungamento reggono la leva. I gomiti ricevono molto stress, quindi si avanza piano.', 'Your arms are behind you: lats, chest and stretched biceps hold the lever. Your elbows take a lot of stress, so progress slowly.'],
    technique: ['Dalla verticale capovolta scendi piano, braccia tese e scapole abbassate. Corpo in linea, glutei contratti, sguardo a terra. Presa prona se il gomito dà fastidio.', 'From inverted, lower slowly with straight arms and shoulder blades down. Body in line, glutes tight, eyes on the floor. Use an overhand grip if your elbows complain.'],
    mistakes: ['Schiena inarcata, passare alla variante dopo per impazienza, ignorare il dolore interno al gomito.', 'Arched back, rushing to the next variation, ignoring pain on the inside of the elbow.'],
    ladder: ['German hang 3×20" → tuck 5×10" → advanced tuck → straddle 5×8" → full 5×5".', 'German hang 3×20" → tuck 5×10" → advanced tuck → straddle 5×8" → full 5×5".'],
    tip: ['Bastano due sedute a settimana. I tendini si adattano più lentamente dei muscoli.', 'Two sessions a week are enough. Tendons adapt more slowly than muscles.'],
  },
  'German Hang': {
    mechanics: ['Porta la spalla in estensione completa e allunga petto, bicipiti e parte anteriore della spalla. È la base di mobilità per back lever e skin the cat.', 'It takes the shoulder into full extension and stretches chest, biceps and front shoulder. It is the mobility base for the back lever and skin the cat.'],
    technique: ['Da una sbarra bassa o dagli anelli passa le gambe tra le braccia e scendi piano. Tieni i piedi vicino a terra per scaricare peso e respira lentamente.', 'From a low bar or rings, pass your legs between your arms and lower slowly. Keep your feet close to the floor to take weight off and breathe slowly.'],
    mistakes: ['Scendere di colpo, tenere a spalle passive quando fa male, farlo a freddo.', 'Dropping in, hanging passively through pain, doing it cold.'],
    ladder: ['Con i piedi a terra 3×15" → una gamba sollevata → completo 3×15" → 3×30".', 'Feet on the floor 3×15" → one leg lifted → full 3×15" → 3×30".'],
    tip: ['Deve sembrare un allungamento intenso, mai una fitta. Al primo dolore, piedi a terra.', 'It should feel like a strong stretch, never a sharp pain. At the first pain, put your feet down.'],
  },
  'Human Flag': {
    mechanics: ['Il braccio basso spinge, quello alto tira, obliqui e gluteo medio tengono il corpo orizzontale. Avrai quasi sempre un lato più forte.', 'The bottom arm pushes, the top arm pulls, obliques and glute medius keep the body horizontal. You will almost always have a stronger side.'],
    technique: ['Presa più larga delle spalle, braccio basso teso con le dita verso il basso. Porta il bacino in alto, poi apri le gambe tenendo il petto rivolto in avanti.', 'Grip wider than your shoulders, bottom arm straight with fingers pointing down. Lift your hips high, then open your legs keeping your chest facing forward.'],
    mistakes: ['Braccio basso piegato, busto che ruota verso terra, allenare solo il lato forte.', 'Bent bottom arm, torso rotating to the floor, training only your strong side.'],
    ladder: ['Side plank 3×40" → tuck 5×8" per lato → straddle 5×6" → full 5×3".', 'Side plank 3×40" → tuck 5×8" per side → straddle 5×6" → full 5×3".'],
    tip: ['Inizia sempre dal lato debole e pareggia il volume dell\'altro.', 'Always start with your weak side and match its volume on the other.'],
  },
  Maltese: {
    mechanics: ['È una planche a braccia larghe: allontanare le mani moltiplica il carico su spalle, petto e bicipiti. È tra le skill più dure e richiede anni, non settimane.', 'It is a planche with wide arms: moving your hands out multiplies the load on shoulders, chest and biceps. It is one of the hardest skills and takes years, not weeks.'],
    technique: ['Nel maltese lean ruota le mani in fuori e allargale poco oltre la planche. Gomiti tesi, scapole protratte, spalle avanti. Usa un elastico forte per le prime tenute a corpo sollevato.', 'In the maltese lean, turn your hands out and place them slightly wider than your planche. Elbows straight, shoulder blades protracted, shoulders forward. Use a strong band for your first holds off the floor.'],
    mistakes: ['Allargare troppo in fretta, gomiti morbidi, allenarla senza una straddle planche solida.', 'Going wide too fast, soft elbows, training it without a solid straddle planche.'],
    ladder: ['Straddle planche 5×5" → maltese lean 5×20" → mani più larghe di 5 cm alla volta → con elastico 5×5" → elastico più leggero.', 'Straddle planche 5×5" → maltese lean 5×20" → hands 5 cm wider at a time → with band 5×5" → lighter band.'],
    tip: ['Una sola seduta a settimana basta. Il fastidio al bicipite vicino al gomito è il segnale per fermarti.', 'One session a week is enough. Discomfort in the biceps near the elbow is your signal to stop.'],
  },
  'Dragon Flag': {
    mechanics: ['Le spalle fanno da perno e l\'addome impedisce al corpo di piegarsi. Raccogliere le gambe accorcia la leva, distenderle la allunga.', 'Your shoulders act as the pivot and your abs stop the body from folding. Tucking your legs shortens the lever, straightening them lengthens it.'],
    technique: ['Sdraiato su una panca, afferra il bordo dietro la testa. Solleva il corpo appoggiandoti sulle scapole, poi scendi in 3-4 secondi come un blocco unico e fermati prima di toccare.', 'Lie on a bench and grip the edge behind your head. Lift your body onto your shoulder blades, then lower for 3-4 seconds in one piece and stop just before touching.'],
    mistakes: ['Peso sul collo, bacino che si piega, risalita di slancio.', 'Weight on your neck, hips folding, swinging back up.'],
    ladder: ['Tuck 4×8 → advanced tuck 4×6 → straddle 4×4 → solo negative complete 3×3 → full 3×3.', 'Tuck 4×8 → advanced tuck 4×6 → straddle 4×4 → full negatives only 3×3 → full 3×3.'],
    tip: ['Lavora sulla discesa: quando la controlli tutta, la salita arriva da sola.', 'Work on the descent: once you control all of it, the way up follows.'],
  },
  'Prehab spalle': {
    mechanics: ['La cuffia dei rotatori centra la testa dell\'omero, trapezio basso e dentato guidano la scapola. Se restano indietro rispetto a petto e dorso, la spalla si irrita.', 'The rotator cuff centres the humeral head while lower traps and serratus guide the shoulder blade. If they lag behind chest and lats, the shoulder gets irritated.'],
    technique: ['Extrarotazioni con gomito al fianco, face pull a gomiti alti, wall slide con schiena al muro. Carichi leggeri, 12-15 ripetizioni lente, senza arrivare al cedimento.', 'External rotations with the elbow at your side, high-elbow face pulls, wall slides with your back on the wall. Light loads, 12-15 slow reps, never to failure.'],
    mistakes: ['Usare elastici troppo forti, farli in fretta, lavorare sul dolore.', 'Using bands that are too strong, rushing, working through pain.'],
    ladder: ['Extrarotazioni e wall slide → face pull e scapular pull-up → tenute in appoggio e german hang assistito.', 'External rotations and wall slides → face pulls and scapular pull-ups → support holds and assisted german hang.'],
    tip: ['Due serie nel riscaldamento di ogni seduta valgono più di una lunga seduta al mese.', 'Two sets in every warm-up are worth more than one long session a month.'],
  },
  'Prehab gomiti e polsi': {
    mechanics: ['I tendini rispondono a carichi lenti e progressivi, ma si adattano più piano dei muscoli. Aumentare di colpo trazioni o verticali è la causa più comune dei fastidi.', 'Tendons respond to slow, progressive loading but adapt more slowly than muscles. Suddenly increasing pull-ups or handstands is the most common cause of trouble.'],
    technique: ['Discese lente di 4 secondi per flessori ed estensori del polso, curl controllati, carico graduale sui palmi. Un fastidio leggero che sparisce entro il giorno dopo è accettabile.', 'Slow 4-second lowering for wrist flexors and extensors, controlled curls, gradual loading on your palms. Mild discomfort that is gone by the next day is acceptable.'],
    mistakes: ['Stare completamente fermi per settimane, oppure continuare come se niente fosse. Riduci il volume, non azzerarlo.', 'Resting completely for weeks, or carrying on as if nothing happened. Reduce volume, don\'t drop it to zero.'],
    ladder: ['Mobilità senza carico → eccentriche leggere 3×12 → eccentriche più pesanti 4×12 → planche lean breve.', 'Unloaded mobility → light eccentrics 3×12 → heavier eccentrics 4×12 → short planche lean.'],
    tip: ['Se il dolore è forte, notturno o dura più di due settimane, fatti vedere da un medico o da un fisioterapista.', 'If pain is strong, present at night or lasts more than two weeks, see a doctor or physiotherapist.'],
  },
  'Ipertrofia Push': {
    mechanics: ['Il muscolo cresce soprattutto con la tensione meccanica: serie vicine al cedimento, ampiezza completa e volume che aumenta nel tempo.', 'Muscle grows mainly through mechanical tension: sets close to failure, full range and volume that rises over time.'],
    technique: ['Resta tra 6 e 20 ripetizioni con 1-3 di margine. Scendi in 3 secondi, fermati un istante in basso, risali deciso. Quando superi il limite alto, passa a una variante più difficile.', 'Stay between 6 and 20 reps with 1-3 in reserve. Lower for 3 seconds, pause briefly at the bottom, press with intent. When you pass the top of the range, move to a harder variation.'],
    mistakes: ['Serie infinite di push-up facili, recuperi troppo corti, nessun diario delle ripetizioni.', 'Endless sets of easy push-ups, rests that are too short, not logging your reps.'],
    ladder: ['Push-up 4×12 → piedi rialzati 4×12 → archer 4×8 per lato. Dip negativi → dip 4×8 → 4×12 → zavorrati.', 'Push-ups 4×12 → feet elevated 4×12 → archer 4×8 per side. Negative dips → dips 4×8 → 4×12 → weighted.'],
    tip: ['Punta a 10-15 serie dure a settimana per petto e tricipiti, contando anche i dip.', 'Aim for 10-15 hard weekly sets for chest and triceps, counting dips too.'],
  },
  'Ipertrofia Pull': {
    mechanics: ['Le tirate verticali danno ampiezza, quelle orizzontali spessore. I bicipiti lavorano in entrambe, ma crescono meglio con un esercizio dedicato.', 'Vertical pulls build width, horizontal pulls build thickness. Your biceps work in both, but grow better with a dedicated exercise.'],
    technique: ['Alterna trazioni e australian. Petto alla sbarra, pausa di 1 secondo, discesa di 3. Se non arrivi a 6 trazioni, usa le negative e completa il volume con le australian.', 'Alternate pull-ups and Australian pull-ups. Chest to the bar, 1-second pause, 3-second descent. If you can\'t reach 6 pull-ups, use negatives and complete the volume with Australian pull-ups.'],
    mistakes: ['Tirare solo di braccia, saltare le tirate orizzontali, slancio nelle ultime ripetizioni.', 'Pulling only with your arms, skipping horizontal pulls, swinging through the last reps.'],
    ladder: ['Negative 4×5 → trazioni 4×6 → 4×8 → presa larga → archer. Australian 4×12 → piedi rialzati 4×12.', 'Negatives 4×5 → pull-ups 4×6 → 4×8 → wide grip → archer. Australian pull-ups 4×12 → feet elevated 4×12.'],
    tip: ['Mangia abbastanza: senza un leggero surplus calorico e 1,6-2 g di proteine per kg, la crescita rallenta.', 'Eat enough: without a small calorie surplus and 1.6-2 g of protein per kg, growth slows down.'],
  },
  'Support agli anelli': {
    mechanics: ['Tricipiti e petto tengono i gomiti tesi, dorso e trapezio basso tengono giù le spalle. A differenza delle parallele, gli anelli scappano in fuori: devi stringerli al corpo per tutta la tenuta.', 'Your triceps and chest keep your elbows locked while your lats and lower traps hold your shoulders down. Unlike parallel bars, rings drift outward: you have to squeeze them in for the whole hold.'],
    technique: ['Regola gli anelli all\'altezza dei fianchi e sali con un piccolo salto. Blocca i gomiti, abbassa le spalle, tieni gli anelli a contatto con le cosce e il corpo in leggera hollow. Quando sei stabile, ruotali in fuori finché i palmi guardano avanti.', 'Set the rings at hip height and hop up. Lock your elbows, push your shoulders down, keep the rings touching your thighs and your body slightly hollow. Once you are steady, turn them out until your palms face forward.'],
    mistakes: ['Gomiti piegati, spalle alle orecchie, braccia appoggiate alle cinghie. Se succede scendi: 10 secondi puliti valgono più di 30 storti.', 'Bent elbows, shoulders at your ears, arms resting on the straps. If that happens, step down: 10 clean seconds beat 30 crooked ones.'],
    ladder: ['Piedi a terra 3×20" → support 5×15" → 3×30" → anelli ruotati in fuori 5×8" → 5×15". Non passare ai dip prima di tenere 20 secondi fermi.', 'Feet down 3×20" → support 5×15" → 3×30" → rings turned out 5×8" → 5×15". Don\'t start dips before you can hold 20 steady seconds.'],
    tip: ['Il tremolio diminuisce in due o tre settimane di pratica frequente. Chiudi ogni riscaldamento con due tenute brevi.', 'The shaking fades after two or three weeks of frequent practice. Finish every warm-up with two short holds.'],
  },
  'L-sit agli anelli': {
    mechanics: ['Flessori dell\'anca e quadricipiti alzano le gambe, l\'addome tiene il bacino, tricipiti e dorso reggono il support. Gambe tese vuol dire leva più lunga: piegare le ginocchia la dimezza quasi.', 'Your hip flexors and quads lift your legs, your abs hold your pelvis, your triceps and lats hold the support. Straight legs mean a longer lever: bending your knees cuts it almost in half.'],
    technique: ['Parti da un support fermo con gli anelli ruotati in fuori. Porta le ginocchia al petto, stabilizza, poi distendi una gamba e infine l\'altra. Punte tese, spalle basse, respiri corti.', 'Start from a steady support with the rings turned out. Bring your knees to your chest, settle, then extend one leg and finally the other. Toes pointed, shoulders down, short breaths.'],
    mistakes: ['Spalle che salgono, busto che cade indietro, gambe che calano senza che te ne accorga. Torna alla tuck appena le gambe scendono sotto l\'orizzontale.', 'Shoulders rising, torso falling back, legs dropping without you noticing. Go back to the tuck as soon as your legs fall below horizontal.'],
    ladder: ['Tuck alle parallele 4×10" → tuck agli anelli 4×10" → una gamba tesa 4×8" per lato → L-sit agli anelli 4×6" → 4×12".', 'Tuck on bars 4×10" → tuck on rings 4×10" → one leg straight 4×8" per side → ring L-sit 4×6" → 4×12".'],
    tip: ['Se i crampi ai quadricipiti ti fermano, fai due serie di sollevamenti a gambe tese da seduto prima delle tenute.', 'If quad cramps stop you, do two sets of seated straight-leg lifts before your holds.'],
  },
  'Muscle-up agli anelli': {
    mechanics: ['È una trazione alta che diventa un dip. Il punto duro è la transizione: la false grip accorcia il tragitto del polso e ti fa passare sopra le mani senza slancio.', 'It is a high pull-up that becomes a dip. The hard part is the transition: the false grip shortens the path of your wrist and lets you get over your hands without swinging.'],
    technique: ['Prendi la false grip con le braccia tese. Tira gli anelli allo sterno tenendoli vicini, porta il petto in avanti e i gomiti indietro, poi spingi come in un dip fino a braccia tese.', 'Take a false grip with straight arms. Pull the rings to your sternum keeping them close, bring your chest forward and your elbows back, then press like a dip to straight arms.'],
    mistakes: ['Presa che si perde a metà, anelli lontani dal corpo, calcio con le gambe, un gomito che passa prima dell\'altro. Quest\'ultimo irrita la spalla: torna alla transizione con i piedi a terra.', 'Losing the grip halfway, rings far from your body, kicking, one elbow going over before the other. The last one irritates your shoulder: go back to the transition with your feet down.'],
    ladder: ['False grip 4×15" → rematore in false grip 4×8 → transizione con piedi a terra 4×6 → negative 4×3 da 5 secondi → muscle-up 5×1. Prima della ripetizione completa servono circa 12 trazioni di fila e 8 dip agli anelli.', 'False grip 4×15" → false grip rows 4×8 → feet-assisted transition 4×6 → 5-second negatives 4×3 → muscle-up 5×1. Before the full rep you need about 12 pull-ups in a row and 8 ring dips.'],
    tip: ['La false grip dà fastidio ai polsi nelle prime settimane: tienila per poco e spesso, e usa la magnesite.', 'The false grip feels uncomfortable on your wrists for the first weeks: hold it briefly and often, and use chalk.'],
  },
  'Iron Cross': {
    mechanics: ['Petto e dorso tirano le braccia tese verso il basso con la leva più lunga possibile. Il gomito riceve un carico enorme, e i tendini si adattano in mesi: per questo il corso arriva alla croce con elastico, non a quella libera.', 'Your chest and lats pull your straight arms down with the longest possible lever. Your elbows take a huge load, and tendons adapt over months: that is why this course gets you to the band-assisted cross, not the free one.'],
    technique: ['Passa l\'elastico negli anelli e appoggiaci i piedi. Dal support ruota i palmi verso il basso, apri le braccia tese fino all\'altezza delle spalle e tieni. Spalle basse, petto aperto, corpo fermo. Per uscire riporta le mani ai fianchi, non lasciarti cadere.', 'Loop the band through the rings and stand on it. From support turn your palms down, open your straight arms to shoulder height and hold. Shoulders down, chest open, body still. To come out bring your hands back to your hips, don\'t drop.'],
    mistakes: ['Gomiti piegati, elastico troppo leggero, allenarla più di una volta a settimana, continuare con il gomito che tira.', 'Bent elbows, a band that is too light, training it more than once a week, carrying on with a sore elbow.'],
    ladder: ['Support con anelli in fuori 5×15" → croce con piedi a terra 4×10" → con elastico forte 4×8" → elastico più leggero 5×8". La croce libera viene dopo, con mesi di lavoro su questo schema.', 'Rings-turned-out support 5×15" → feet-assisted cross 4×10" → strong band 4×8" → lighter band 5×8". The free cross comes later, after months on this scheme.'],
    tip: ['Cambia elastico solo quando completi tutte le serie per due settimane senza fastidi il giorno dopo.', 'Change band only after completing every set for two weeks with no discomfort the next day.'],
  },
};

// ─── Lezioni comuni a tutti i programmi ───
const SHARED: Record<string, Text[]> = {
  l01: [
    ['Questo programma ha un obiettivo preciso e una scheda per ogni seduta. Segui le settimane in ordine: ogni fase prepara la successiva.', 'This program has a clear goal and a table for every session. Follow the weeks in order: each phase prepares the next.'],
    ['Prima di iniziare annota i tuoi numeri di partenza sugli esercizi principali e filma una serie. Serviranno alla fine per misurare i progressi.', 'Before you start, write down your starting numbers on the main exercises and film a set. You will need them at the end to measure progress.'],
  ],
  l02: [
    ['Nella scheda Workout scegli la settimana e il giorno. Ogni esercizio indica serie, ripetizioni o secondi, recupero, tempo e un\'indicazione tecnica. Un tempo come 3/1/1/0 vuol dire: 3 secondi in discesa, 1 di pausa, 1 in salita, 0 in alto.', 'In the Workout tab choose the week and day. Each exercise shows sets, reps or seconds, rest, tempo and a technical cue. A tempo like 3/1/1/0 means: 3 seconds down, 1 pause, 1 up, 0 at the top.'],
    ['Se una variante è troppo difficile usa quella più facile indicata nell\'esercizio. Se è troppo facile, prima completa la settimana e poi avanza.', 'If a variation is too hard, use the easier one listed in the exercise. If it is too easy, finish the week first and then move up.'],
  ],
  l03: [
    ['L\'allenamento crea due effetti insieme: forma e fatica. La tua prestazione è la differenza tra i due. Migliori quando lo stimolo basta a farti adattare e il recupero basta a smaltire la fatica.', 'Training creates two effects at once: fitness and fatigue. Your performance is the difference between the two. You improve when the stimulus is enough to make you adapt and recovery is enough to clear the fatigue.'],
    ['La regola è allenarsi nel modo più specifico, intenso e frequente possibile, restando in grado di recuperare. Il corpo si adatta a quello che fai: per una skill serve allenare quella skill.', 'The rule is to train as specifically, intensely and frequently as you can while still recovering. Your body adapts to what you do: to get a skill, you must train that skill.'],
  ],
  l04: [
    ['La forza dipende da due cose: quanto muscolo hai e quanto bene il sistema nervoso lo usa. Le skill migliorano prima per via nervosa, quindi rispondono a pratica frequente, da freschi, lontano dal cedimento.', 'Strength depends on two things: how much muscle you have and how well your nervous system uses it. Skills improve through the nervous system first, so they respond to frequent practice, while fresh and away from failure.'],
    ['La massa richiede tensione meccanica: serie a 1-3 ripetizioni dal cedimento e volume che cresce. Per questo ogni seduta parte con la skill e finisce con il lavoro muscolare.', 'Muscle needs mechanical tension: sets 1-3 reps from failure and growing volume. That is why each session starts with the skill and ends with muscular work.'],
  ],
  l06: [
    ['Il RIR è il numero di ripetizioni che ti restano a fine serie. Per le skill fermati a RIR 2-3, per la forza e gli esercizi complementari a RIR 1-2. Nelle tenute conta i secondi puliti che avresti ancora.', 'RIR is the number of reps you have left at the end of a set. For skills stop at RIR 2-3, for strength and accessory work at RIR 1-2. For holds, count the clean seconds you had left.'],
    ['Scrivi ogni seduta: esercizio, serie, ripetizioni, RIR. Se un giorno sei stanco togli una serie per esercizio invece di saltare. Se i numeri calano per due sedute di fila, anticipa lo scarico.', 'Log every session: exercise, sets, reps, RIR. If you are tired one day, remove one set per exercise instead of skipping. If your numbers drop two sessions in a row, deload early.'],
  ],
  l09: [
    ['A parità di forza, chi è più alto, più pesante o ha gambe lunghe trova le leve più difficili. Braccia lunghe aiutano il front lever e complicano la planche e i dip.', 'At equal strength, taller or heavier people and those with long legs find levers harder. Long arms help the front lever and make the planche and dips tougher.'],
    ['Confronta i tuoi numeri solo con i tuoi di un mese fa. La forza a braccia tese richiede mesi anche a chi è già forte nelle trazioni e nei dip.', 'Compare your numbers only with your own from a month ago. Straight-arm strength takes months even if you are already strong at pull-ups and dips.'],
  ],
  l13: [
    ['Isometrie: tenute di 5-15 secondi, danno forza nell\'angolo esatto che alleni. Eccentriche: discese lente, utili quando la variante completa non riesce ancora. Elastico: la posizione completa con meno carico.', 'Isometrics: 5-15 second holds that build strength at the exact angle you train. Eccentrics: slow descents, useful when you can\'t do the full variation yet. Bands: the full position with less load.'],
    ['Zavorra: alza la forza generale. Volume: ripetizioni pulite in più serie, costruisce muscolo e resistenza. Nella settimana servono più metodi, ma nella stessa seduta ne basta uno principale.', 'Added weight: raises general strength. Volume: clean reps across more sets, builds muscle and endurance. You need several methods across the week, but one main method per session is enough.'],
  ],
  l16: [
    ['Ordine: riscaldamento di 10-20 minuti, skill da freschi, dinamica, forza, complementari. Le skill vogliono 2-3 minuti di recupero, i complementari 60-90 secondi.', 'Order: 10-20 minute warm-up, skill while fresh, dynamic work, strength, accessories. Skills need 2-3 minutes of rest, accessories 60-90 seconds.'],
    ['Se hai poco tempo, tieni i primi tre esercizi e taglia dal fondo. Chiudi con 5 minuti di defaticamento.', 'If you are short on time, keep the first three exercises and cut from the bottom. Finish with a 5-minute cool-down.'],
  ],
  l17: [
    ['Lo scarico dimezza le serie e lascia gli stessi esercizi. Serve a sistema nervoso e tendini, che recuperano più lentamente dei muscoli. Spesso i progressi si vedono la settimana dopo.', 'A deload halves the sets and keeps the same exercises. It helps your nervous system and tendons, which recover more slowly than muscles. Progress often shows up the following week.'],
    ['Priorità del recupero: 7-9 ore di sonno, poi alimentazione, poi gestione dello stress. Calo di prestazione, dolori articolari, sonno peggiore e irritabilità insieme vogliono dire 2-3 giorni di stop.', 'Recovery priorities: 7-9 hours of sleep, then nutrition, then stress management. A performance drop, joint pain, worse sleep and irritability together mean 2-3 days off.'],
    ['Un dolore acuto, che aumenta o che dura oltre due settimane va valutato da un medico o da un fisioterapista.', 'Pain that is sharp, getting worse or lasting more than two weeks should be assessed by a doctor or physiotherapist.'],
  ],
  l18: [
    ['Le schede sono divise in fasi. Il primo giorno prova la variante indicata: se completi tutte le serie con 2 ripetizioni di margine, è il tuo livello. Altrimenti usa la variante più facile e mantieni serie e recuperi.', 'The tables are split into phases. On day one try the listed variation: if you complete every set with 2 reps in reserve, it is your level. Otherwise use the easier variation and keep sets and rest the same.'],
    ['Non serve essere allo stesso livello in tutto: puoi usare una variante più facile in un esercizio e quella prevista negli altri.', 'You don\'t need to be at the same level in everything: you can use an easier variation for one exercise and the listed one for the others.'],
  ],
  l19: [
    ['Prima fase: volume e tecnica. Le serie restano uguali e ogni settimana aggiungi una ripetizione o un secondo. Se non completi una serie, ripeti gli stessi numeri la settimana dopo.', 'First phase: volume and technique. Sets stay the same and each week you add one rep or one second. If you miss a set, repeat the same numbers the following week.'],
  ],
  l20: [
    ['Seconda fase: varianti più difficili e meno ripetizioni. È normale che le tenute si accorcino. Recupera di più tra le serie e torna alla variante precedente quando perdi la forma.', 'Second phase: harder variations and fewer reps. Shorter holds are normal. Rest longer between sets and return to the previous variation when your form breaks.'],
  ],
  l21: [
    ['Terza fase: intensità massima, poco volume, recuperi pieni. Interrompi l\'esercizio quando due serie di fila non sono pulite. L\'ultima settimana scarichi e poi fai il test.', 'Third phase: maximum intensity, low volume, full rest. Stop an exercise when two sets in a row aren\'t clean. In the last week you deload and then test.'],
  ],
  l22: [
    ['Non mettere mai più di due sedute dure di fila. Con 4 sedute: lunedì, martedì, giovedì, sabato. Con 5: lunedì, martedì, mercoledì, venerdì, sabato. Lo stesso gruppo muscolare vuole 48-72 ore prima di un\'altra seduta intensa.', 'Avoid stacking more than two or three hard sessions in a row. With 4 sessions: Monday, Tuesday, Thursday, Saturday. With 5: Monday, Tuesday, Wednesday, Friday, Saturday. The same muscle group needs 48-72 hours before another intense session.'],
    ['Nei giorni liberi cammina o fai mobilità leggera. Se salti una seduta, riprendi da quella: non accorparne due.', 'On rest days walk or do light mobility. If you miss a session, pick up from that one: don\'t merge two.'],
  ],
  t2: [
    ['Finito il programma ripeti il test iniziale e confronta i video. Se hai raggiunto l\'obiettivo passa al programma successivo dello stesso percorso; altrimenti ripeti le ultime quattro settimane con i numeri nuovi.', 'When you finish, repeat your starting test and compare the videos. If you reached the goal, move to the next program in the same path; otherwise repeat the last four weeks with your new numbers.'],
    ['Tra un programma e l\'altro prenditi una settimana leggera. Puoi chiedere a Sthenox come adattare un esercizio, ma decidi tu in base a come ti senti.', 'Take a light week between programs. You can ask Sthenox how to adapt an exercise, but decide based on how you feel.'],
  ],
};

/** Paragrafi di ogni lezione, per id (`201-l03`). */
export function getLessonBodies(programId: number, locale: Locale): Record<string, string[]> {
  const lang = locale === 'en' ? 1 : 0;
  const { skill1, skill2, more = [] } = getSkillNames(programId);
  const skills = [skill1, skill2, ...more.map(([it]) => it)].map((name) => SKILLS[name]);
  const [first, second, ...others] = skills;

  const bodies: Record<string, Text[]> = {
    ...SHARED,
    l08: skills.map((s) => s.mechanics),
    l10: [first.technique],
    l11: [second.technique],
    l12: skills.map((s) => s.mistakes),
    l14: [first.ladder],
    l15: [second.ladder],
    t1: skills.map((s) => s.tip),
    ...Object.fromEntries(others.flatMap((s, i) => [[`l11-${i + 3}`, [s.technique]], [`l15-${i + 3}`, [s.ladder]]])),
  };
  return Object.fromEntries(
    Object.entries(bodies).map(([id, body]) => [`${programId}-${id}`, body.map((paragraph) => paragraph[lang])]),
  );
}
