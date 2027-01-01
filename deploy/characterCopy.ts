import * as FR from '../src/texts/fr/page.ts';
import * as EN from '../src/texts/en/page.ts';

/**
 * What the card of each character says, in three short scenes. The facts come from the rules
 * (`GAME_DESIGN.md`, `src/unitRules.ts`, `src/ui/threatPreview.ts`); numbers stay in the game.
 * A snake: what it does, the sign to watch, a real answer. An ally: its job, its strength,
 * where to place it. The third scene shows the character named by `with` and links to it.
 */
export type Scene = readonly [title: string, text: string];
export type CardCopy = { tagline: string; scenes: readonly [Scene, Scene, Scene] };
export type CopyEntry = { with: string; fr: CardCopy; en: CardCopy };

const card = (tagline: string, ...scenes: [Scene, Scene, Scene]): CardCopy => ({
  tagline,
  scenes,
});

export const SNAKE_COPY = {
  normal: {
    with: 'club',
    fr: card(
      'Le plus courant de tous.',
      ['Il suit le chemin', 'Il avance droit vers ton cristal.'],
      ['Il mord ce qui le bloque', 'S’il rencontre un allié, il s’arrête pour le mordre.'],
      ['Une massue l’attend', 'Un allié au contact le retient sur le passage.'],
    ),
    en: card(
      'The most common of all.',
      ['It follows the path', 'It heads straight for your crystal.'],
      ['It bites what blocks it', 'When it meets an ally, it stops to bite.'],
      ['A clubber waits for it', 'A close fighter holds it on the path.'],
    ),
  },
  runner: {
    with: 'wall',
    fr: card(
      'Petit, léger et très pressé.',
      ['Il court très vite', 'Il arrive avant les autres serpents.'],
      ['Il est fragile', 'Il a peu de vie : un ou deux coups suffisent.'],
      ['Une palissade le freine', 'Elle le retient pendant que tes alliés frappent.'],
    ),
    en: card(
      'Small, light and in a hurry.',
      ['It runs very fast', 'It arrives before the other snakes.'],
      ['It is fragile', 'It has little life: one or two hits are enough.'],
      ['A palisade slows it down', 'It holds the snake while your allies strike.'],
    ),
  },
  rattlesnake: {
    with: 'archer',
    fr: card(
      'Sa queue fait du bruit.',
      ['Il secoue sa sonnette', 'Les alliés tout près de lui hésitent.'],
      [
        'Ils s’arrêtent un instant',
        'Ils oublient leur cible. Il ne les fait pas se battre entre eux.',
      ],
      ['Frappe-le de loin', 'Un archer ne l’entend pas depuis sa place.'],
    ),
    en: card(
      'Its tail makes a noise.',
      ['It shakes its rattle', 'Allies close to it hesitate.'],
      [
        'They freeze for a moment',
        'They forget their target. It never makes them fight each other.',
      ],
      ['Hit it from afar', 'An archer stays out of earshot.'],
    ),
  },
  armored: {
    with: 'dino',
    fr: card(
      'Lent, lourd et bien protégé.',
      ['Il avance lentement', 'Sa carapace couvre tout son dos.'],
      ['Elle réduit les dégâts', 'Chaque coup lui fait moins mal qu’aux autres.'],
      [
        'Tiens bon et frappe souvent',
        'Un allié solide le retient pendant que les autres frappent.',
      ],
    ),
    en: card(
      'Slow, heavy and well protected.',
      ['It walks slowly', 'Its shell covers its whole back.'],
      ['The shell reduces damage', 'Each hit hurts it less than other snakes.'],
      ['Hold on and keep hitting', 'A sturdy ally holds it while the others strike.'],
    ),
  },
  clockwork: {
    with: 'club',
    fr: card(
      'Un serpent mécanique.',
      ['Il porte une plaque', 'Elle le protège des coups au début.'],
      ['La plaque casse', 'À la moitié de sa vie, elle tombe.'],
      ['Continue de frapper', 'Sans sa plaque, il devient plus facile à battre.'],
    ),
    en: card(
      'A mechanical snake.',
      ['It wears a plate', 'At first, the plate protects it from hits.'],
      ['The plate breaks', 'At half its life, the plate falls off.'],
      ['Keep hitting it', 'Without its plate, it is easier to beat.'],
    ),
  },
  zombie: {
    with: 'medic',
    fr: card(
      'Il transforme les alliés qu’il mord.',
      ['Il mord comme les autres', 'Mais il a beaucoup plus de vie.'],
      [
        'Un allié mordu se relève',
        'S’il tombe dans la même vague, il revient en serpent. Un archer devient un cracheur.',
      ],
      ['Soigne les alliés mordus', 'Un bandage efface la morsure.'],
    ),
    en: card(
      'It turns the allies it bites.',
      ['It bites like the others', 'But it has much more life.'],
      [
        'A bitten ally gets up',
        'If it falls in the same wave, it comes back as a snake. An archer becomes a spitter.',
      ],
      ['Heal bitten allies', 'A bandage removes the bite.'],
    ),
  },
  umbrella: {
    with: 'mutantStretch',
    fr: card(
      'Il se cache sous une feuille.',
      ['Sa feuille est ouverte', 'Elle arrête une partie des flèches de face.'],
      ['Il la referme pour mordre', 'Quand il s’arrête, la feuille ne le protège plus.'],
      ['Frappe sans flèche', 'Le mutant élastique le touche avec ses bras.'],
    ),
    en: card(
      'It hides under a leaf.',
      ['Its leaf is open', 'It stops some of the arrows from the front.'],
      ['It closes it to bite', 'When it stops, the leaf no longer protects it.'],
      ['Strike without arrows', 'The stretch mutant hits it with its arms.'],
    ),
  },
  shadow: {
    with: 'twohead',
    fr: card(
      'Rapide et plein de ruse.',
      ['Il arrive vite', 'Il glisse sur le chemin sans bruit.'],
      ['Il esquive le premier coup', 'Il disparaît et réapparaît derrière celui qui l’attaque.'],
      ['Garde deux alliés ensemble', 'Il esquive une fois. Le coup suivant le touche.'],
    ),
    en: card(
      'Fast and full of tricks.',
      ['It arrives fast', 'It slides along the path without a sound.'],
      ['It dodges the first hit', 'It vanishes and reappears behind its attacker.'],
      ['Keep two allies together', 'It dodges once. The next hit lands.'],
    ),
  },
  flying: {
    with: 'archer',
    fr: card(
      'Il passe au-dessus de tout le monde.',
      ['Il vole', 'Il passe au-dessus des alliés qui frappent au contact.'],
      [
        'Peu d’alliés l’atteignent',
        'Seuls les archers, les bébés dragons et les tanks le touchent.',
      ],
      ['Prépare un archer', `Quand « ${FR.dangers} » annonce des volants, place-en un.`],
    ),
    en: card(
      'It flies over everyone.',
      ['It flies', 'It passes over allies who fight up close.'],
      ['Few allies reach it', 'Only archers, baby dragons and tanks can hit it.'],
      ['Get an archer ready', `When “${EN.dangers}” shows flyers, place one.`],
    ),
  },
  grasshopper: {
    with: 'ninja',
    fr: card(
      'Il a des pattes pour sauter.',
      ['Il marche vers tes alliés', 'Au début, il avance comme les autres.'],
      ['Il saute une fois', 'Il bondit par-dessus la ligne de tes alliés.'],
      ['Protège l’arrière', 'Un ninja revient défendre le cristal.'],
    ),
    en: card(
      'It has legs for jumping.',
      ['It walks toward your allies', 'At first, it moves like the others.'],
      ['It jumps once', 'It leaps over the line of your allies.'],
      ['Guard the back', 'A ninja rushes back to defend the crystal.'],
    ),
  },
  spitter: {
    with: 'ninja',
    fr: card(
      'Il attaque de loin.',
      ['Il reste en retrait', 'Il n’a pas besoin de s’approcher.'],
      ['Il crache', 'Chaque crachat touche une seule fois.'],
      ['Envoie un ninja', 'Le ninja chasse les cracheurs à découvert.'],
    ),
    en: card(
      'It attacks from afar.',
      ['It stays back', 'It does not need to come close.'],
      ['It spits', 'Each spit hits only once.'],
      ['Send a ninja', 'The ninja hunts spitters in the open.'],
    ),
  },
  royal: {
    with: 'nurse',
    fr: card(
      'Un cobra avec un grand capuchon.',
      ['Il ouvre son capuchon', 'Il avance et mord comme un serpent.'],
      ['En tombant, il se venge', 'Il blesse un peu l’allié qui l’a battu.'],
      ['Soigne tes blessés', 'C’est peu pour un allié en forme. Un soigneur répare le reste.'],
    ),
    en: card(
      'A cobra with a big hood.',
      ['It opens its hood', 'It moves and bites like a snake.'],
      ['When it falls, it strikes back', 'It hurts the ally who beat it a little.'],
      ['Heal the wounded', 'It is little for a healthy ally. A healer fixes the rest.'],
    ),
  },
  fang: {
    with: 'shield',
    fr: card(
      'Des crocs immenses.',
      ['Il montre ses crocs', 'On les voit de loin.'],
      ['Sa morsure fait très mal', 'Un allié fragile ne tient pas longtemps.'],
      ['Mets un bouclier devant', 'Le bouclier reçoit moins de dégâts.'],
    ),
    en: card(
      'Huge fangs.',
      ['It shows its fangs', 'You can see them from far away.'],
      ['Its bite hurts a lot', 'A fragile ally does not last long.'],
      ['Put a shield guard in front', 'The shield guard takes less damage.'],
    ),
  },
  rare: {
    with: 'archer',
    fr: card(
      'On le voit rarement. Il dit « KSSS ».',
      ['Il est très fragile', 'Un seul coup peut le battre.'],
      ['Sa morsure est terrible', 'Elle fait tomber un petit allié d’un coup.'],
      ['Arrête-le de loin', 'Un archer le bat avant qu’il arrive.'],
    ),
    en: card(
      'You rarely see it. It says “KSSS”.',
      ['It is very fragile', 'One hit can beat it.'],
      ['Its bite is terrible', 'It can knock out a small ally in one go.'],
      ['Stop it from afar', 'An archer beats it before it arrives.'],
    ),
  },
  spring: {
    with: 'mutantStretch',
    fr: card(
      'Un ressort à la place du corps.',
      ['Il se ramasse', 'Il se tasse sur son ressort.'],
      ['Il bondit', 'Il avance par à-coups.'],
      ['Attrape-le de loin', 'Le mutant élastique frappe loin avec ses bras.'],
    ),
    en: card(
      'A spring instead of a body.',
      ['It squeezes down', 'It sinks onto its spring.'],
      ['It bounces', 'It moves forward in jumps.'],
      ['Catch it from afar', 'The stretch mutant reaches far with its arms.'],
    ),
  },
  mamba: {
    with: 'knight',
    fr: card(
      'Noir, rapide et rancunier.',
      ['Il avance', 'Il mord comme un serpent.'],
      ['En tombant, il se venge', 'Il blesse l’allié qui l’a battu, un peu plus que le cobra.'],
      ['Un allié solide s’en charge', 'Un chevalier en forme ne craint pas sa vengeance.'],
    ),
    en: card(
      'Black, fast and holding a grudge.',
      ['It moves forward', 'It bites like a snake.'],
      [
        'When it falls, it strikes back',
        'It hurts the ally who beat it, a bit more than the cobra.',
      ],
      ['A sturdy ally handles it', 'A healthy knight does not fear its revenge.'],
    ),
  },
  courtHealer: {
    with: 'hero',
    fr: card(
      'Il accompagne King Snake.',
      ['Il reste avec le roi', 'Il suit la garde de King Snake.'],
      ['Il soigne', 'Il redonne de la vie au roi et à ses gardes.'],
      ['Ses soins s’épuisent', 'Tiens bon : il ne peut pas soigner sans fin.'],
    ),
    en: card(
      'It travels with King Snake.',
      ['It stays with the king', 'It follows King Snake’s guards.'],
      ['It heals', 'It gives life back to the king and his guards.'],
      ['Its healing runs out', 'Hold on: it cannot heal forever.'],
    ),
  },
  king: {
    with: 'twohead',
    fr: card(
      'Le roi à trois têtes.',
      [
        'Trois têtes, trois façons d’attaquer',
        'Une mord, une crache de loin, la dernière fait les deux.',
      ],
      ['Ses tirs sont annoncés', 'Une marque au sol montre où le crachat va tomber.'],
      ['Casse ses protections', 'Les coups au contact les cassent mieux que les flèches.'],
    ),
    en: card(
      'The three-headed king.',
      ['Three heads, three attacks', 'One bites, one spits from afar, the last one does both.'],
      ['Its shots are announced', 'A mark on the ground shows where the spit will land.'],
      ['Break its protections', 'Close hits break them better than arrows.'],
    ),
  },
  classicSnake: {
    with: 'medic',
    fr: card(
      'Le boss caché.',
      ['Il se cache bien', 'Trouve douze pommes pour l’affronter.'],
      ['Il grandit', 'Il avale tes alliés tombés et le miel. Un anneau de plus à chaque fois.'],
      ['Garde tes alliés debout', 'Soigne-les et casse ses anneaux.'],
    ),
    en: card(
      'The hidden boss.',
      ['It hides well', 'Find twelve apples to face it.'],
      ['It grows', 'It swallows your fallen allies and the honey. One more ring each time.'],
      ['Keep your allies standing', 'Heal them and break its rings.'],
    ),
  },
  rhino: {
    with: 'wall',
    fr: card(
      'Il charge une fois avec sa corne.',
      ['Il avance tout doux', 'Sa faiblesse, c’est sa lenteur. Mais garde un œil sur sa corne…'],
      ['Il a vu quelqu’un !', 'Il s’enroule pendant une seconde. C’est le moment de le frapper.'],
      [
        'Il fonce !',
        'Il traverse même la palissade, sans la casser. Gros dégâts dans tout l’ovale ! Puis il ralentit et mord normalement.',
      ],
    ),
    en: card(
      'It charges once with its horn.',
      ['It moves slowly', 'Its weakness is how slow it is. But keep an eye on its horn…'],
      ['It saw someone!', 'It coils up for one second. That is the moment to hit it.'],
      [
        'It charges!',
        'It even goes through the palisade without breaking it. Big damage in the whole oval! Then it slows down and bites like any snake.',
      ],
    ),
  },
  poison: {
    with: 'nurse',
    fr: card(
      'Sa morsure empoisonne.',
      ['Des pics tout noirs', 'Ils sont là pour faire peur. Méfie-toi plutôt de sa morsure.'],
      ['Le poison continue', 'Ton allié mordu perd de la vie, encore et encore.'],
      [
        'Soigne deux fois',
        'Il faut deux bandages pour enlever le poison. Il s’arrête aussi à la fin de la vague.',
      ],
    ),
    en: card(
      'Its bite is poisonous.',
      ['Pitch-black spikes', 'They are just there to scare you. Watch out for its bite.'],
      ['The poison keeps going', 'Your bitten ally loses life again and again.'],
      [
        'Heal twice',
        'It takes two bandages to clear the poison. It also stops when the wave ends.',
      ],
    ),
  },
  hypnotist: {
    with: 'trex',
    fr: card(
      '« Écoute-moi ! »',
      ['Ses yeux tournent', 'Il hypnotise un allié proche de lui, un seul à la fois.'],
      ['Ton allié se retourne', 'Il attaque ses amis ! Bats le serpent pour le libérer.'],
      ['Les dinosaures n’écoutent pas', 'Le tank non plus. Place-les devant lui.'],
    ),
    en: card(
      '“Écoute-moi !” means “Listen to me!”',
      ['Its eyes spin', 'It hypnotizes an ally close to it, just one at a time.'],
      ['Your ally turns around', 'It attacks its friends! Beat the snake to free it.'],
      ['Dinosaurs don’t listen', 'Neither does the Tank. Place them in front of it.'],
    ),
  },
  walker: {
    with: 'club',
    fr: card(
      'Un serpent avec des pattes !',
      ['Il marche très vite', 'Deux fois plus vite qu’un serpent simple.'],
      ['Il quitte le chemin', 'Il traverse le terrain pour aller vers le chemin le moins gardé.'],
      [
        'Garde tous les chemins',
        'Il se bat comme un serpent simple : un allié sur sa route l’arrête.',
      ],
    ),
    en: card(
      'A snake with legs!',
      ['It walks very fast', 'Twice as fast as a plain snake.'],
      ['It leaves the path', 'It cuts across the ground to the least guarded path.'],
      ['Guard every path', 'It fights like a plain snake: an ally in its way stops it.'],
    ),
  },
} as const satisfies Record<string, CopyEntry>;

export const ALLY_COPY = {
  hero: {
    with: 'club',
    fr: card(
      'Le chef de ton camp.',
      ['Épée et bouclier', 'Il défend le camp tout seul.'],
      ['Le plus solide au départ', 'Tu peux l’entraîner entre les vagues.'],
      ['Place-le où ça chauffe', 'Mets-le sur le passage le plus attaqué, avec une massue.'],
    ),
    en: card(
      'The leader of your camp.',
      ['Sword and shield', 'He defends the camp on his own.'],
      ['The toughest at the start', 'You can train him between waves.'],
      ['Place him where it’s busy', 'Put him on the busiest path, with a clubber.'],
    ),
  },
  club: {
    with: 'normal',
    fr: card(
      'Solide et courageux.',
      ['Il garde son secteur', 'Il combat au contact, puis revient à sa place.'],
      ['Il retient les serpents', 'Tant qu’il est debout, ils doivent s’arrêter.'],
      ['Près d’un passage attaqué', 'Pose-le là où les serpents arrivent.'],
    ),
    en: card(
      'Sturdy and brave.',
      ['He guards his area', 'He fights up close, then goes back to his spot.'],
      ['He holds snakes back', 'While he stands, they must stop.'],
      ['Near a path under attack', 'Place him where the snakes arrive.'],
    ),
  },
  shield: {
    with: 'archer',
    fr: card(
      'Un grand bouclier rond.',
      ['Il encaisse', 'Son bouclier réduit les dégâts qu’il reçoit.'],
      ['Il protège un voisin', 'Il arrête une partie d’un crachat qui vise un allié proche.'],
      ['À côté d’un archer', 'Il protège ceux qui tirent derrière lui.'],
    ),
    en: card(
      'A big round shield.',
      ['He takes the hits', 'His shield reduces the damage he takes.'],
      ['He protects a neighbor', 'He stops part of a spit aimed at an ally close by.'],
      ['Next to an archer', 'He protects the allies shooting behind him.'],
    ),
  },
  bat: {
    with: 'shield',
    fr: card(
      'Une batte et de gros coups.',
      ['Il frappe fort', 'Ses coups au contact font très mal.'],
      ['Mais il est peu protégé', 'Il tombe plus vite qu’un bouclier.'],
      ['Derrière un allié solide', 'Un bouclier devant lui, et il frappe tranquille.'],
    ),
    en: card(
      'A bat and big hits.',
      ['He hits hard', 'His close hits hurt a lot.'],
      ['But he has little protection', 'He falls faster than a shield guard.'],
      ['Behind a sturdy ally', 'With a shield guard in front, he can hit in peace.'],
    ),
  },
  archer: {
    with: 'flying',
    fr: card(
      'Il tire à distance.',
      ['Il tire de loin', 'Ses flèches touchent avant que les serpents arrivent.'],
      ['Il touche les volants', 'Les serpents volants ne lui échappent pas.'],
      ['Derrière tes combattants', 'Il est fragile : garde-le loin des morsures.'],
    ),
    en: card(
      'He shoots from a distance.',
      ['He shoots from afar', 'His arrows hit before the snakes arrive.'],
      ['He hits flyers', 'Flying snakes cannot escape him.'],
      ['Behind your fighters', 'He is fragile: keep him away from bites.'],
    ),
  },
  nurse: {
    with: 'club',
    fr: card(
      'Il soigne les petits bobos.',
      ['Il soigne autour de lui', 'Il redonne de la vie aux alliés proches.'],
      ['Ses bandages s’épuisent', 'Il retourne au fort en chercher, puis revient.'],
      ['Juste derrière la mêlée', 'Il ne bloque pas les serpents : protège-le.'],
    ),
    en: card(
      'He fixes small scrapes.',
      ['He heals around him', 'He gives life back to allies close by.'],
      ['His bandages run out', 'He goes back to the fort for more, then returns.'],
      ['Just behind the fight', 'He does not block snakes: keep him safe.'],
    ),
  },
  medic: {
    with: 'zombie',
    fr: card(
      'Le grand soigneur.',
      ['Il soigne plus fort', 'Il soigne plus et garde plus de bandages que l’infirmier.'],
      ['Ses bandages s’épuisent', 'Il retourne au fort en chercher, puis revient.'],
      ['Contre le zombie', 'Un bandage efface la morsure du serpent zombie.'],
    ),
    en: card(
      'The great healer.',
      ['He heals more', 'He heals more and carries more bandages than the nurse.'],
      ['His bandages run out', 'He goes back to the fort for more, then returns.'],
      ['Against the zombie', 'A bandage removes the zombie snake’s bite.'],
    ),
  },
  ninja: {
    with: 'spitter',
    fr: card(
      'Notre allié le plus rapide.',
      ['Il court partout', 'Il rejoint vite une bagarre.'],
      ['Il chasse les cracheurs', 'Il va chercher ceux qui crachent à découvert.'],
      ['Il protège le cristal', 'Quand un serpent s’approche du cristal, il y court en premier.'],
    ),
    en: card(
      'Our fastest ally.',
      ['He runs everywhere', 'He quickly joins a fight.'],
      ['He hunts spitters', 'He goes after spitters in the open.'],
      ['He protects the crystal', 'When a snake gets near the crystal, he runs there first.'],
    ),
  },
  knight: {
    with: 'fang',
    fr: card(
      'Une armure qui brille.',
      ['Il garde son secteur', 'Il combat au contact, puis revient à sa place.'],
      ['Son armure le protège', 'Il reçoit moins de dégâts.'],
      ['Face aux grosses morsures', 'Il tient longtemps contre les grands crocs.'],
    ),
    en: card(
      'Shiny armor.',
      ['He guards his area', 'He fights up close, then goes back to his spot.'],
      ['His armor protects him', 'He takes less damage.'],
      ['Against big bites', 'He lasts a long time against big fangs.'],
    ),
  },
  cavalry: {
    with: 'runner',
    fr: card(
      'À cheval sur les trois voies.',
      ['Il galope partout', 'Il aide sur les trois voies.'],
      ['Il charge', 'Après une course, son premier coup fait beaucoup plus mal.'],
      ['Au milieu du camp', 'De là, il rejoint vite chaque voie.'],
    ),
    en: card(
      'On horseback across three lanes.',
      ['He gallops everywhere', 'He helps on all three lanes.'],
      ['He charges', 'After a run, his first hit hurts much more.'],
      ['In the middle of the camp', 'From there, he quickly reaches every lane.'],
    ),
  },
  twohead: {
    with: 'normal',
    fr: card(
      'Deux têtes, deux épées.',
      ['Il est très solide', 'Il garde son secteur au contact.'],
      ['Il frappe deux serpents', 'Ses deux têtes visent deux serpents voisins.'],
      ['Là où ils arrivent groupés', 'Plus il y a de serpents, plus il est utile.'],
    ),
    en: card(
      'Two heads, two swords.',
      ['He is very sturdy', 'He guards his area up close.'],
      ['He hits two snakes', 'His two heads aim at two snakes side by side.'],
      ['Where they come in groups', 'The more snakes, the more useful he is.'],
    ),
  },
  tank: {
    with: 'flying',
    fr: card(
      'Un canon sur des chenilles.',
      ['Il tire très loin', 'Son obus touche la cible et les serpents autour.'],
      ['Il est blindé', 'Son blindage réduit les dégâts. Il touche aussi les volants.'],
      ['Loin derrière', 'Sa grande portée couvre le chemin depuis l’arrière.'],
    ),
    en: card(
      'A cannon on tracks.',
      ['He shoots very far', 'His shell hits the target and the snakes around it.'],
      ['He is armored', 'His armor reduces damage. He also hits flyers.'],
      ['Far behind', 'His long range covers the path from the back.'],
    ),
  },
  dragon: {
    with: 'flying',
    fr: card(
      'Petit, mais il crache du feu.',
      ['Il souffle', 'Il touche les serpents regroupés autour de sa cible.'],
      ['Il touche les volants', 'Les serpents volants ne lui échappent pas.'],
      ['Derrière tes combattants', 'Il tire de loin, protégé par la mêlée.'],
    ),
    en: card(
      'Small, but it breathes fire.',
      ['It breathes', 'It hits the snakes grouped around its target.'],
      ['It hits flyers', 'Flying snakes cannot escape it.'],
      ['Behind your fighters', 'It shoots from afar, protected by the fight.'],
    ),
  },
  dino: {
    with: 'armored',
    fr: card(
      'Un petit dinosaure très costaud.',
      ['Il est robuste', 'Il a beaucoup de vie.'],
      ['Il bloque le passage', 'Il retient les serpents au contact.'],
      ['Devant les serpents lents', 'Il tient pendant que les autres frappent.'],
    ),
    en: card(
      'A little but very tough dinosaur.',
      ['It is sturdy', 'It has lots of life.'],
      ['It blocks the path', 'It holds the snakes up close.'],
      ['In front of slow snakes', 'It holds on while the others strike.'],
    ),
  },
  wall: {
    with: 'runner',
    fr: card(
      'Des rondins bien attachés.',
      ['Elle ne bouge pas', 'Elle reste là où tu la poses.'],
      ['Elle retient les serpents', 'Ils doivent la casser pour passer.'],
      ['Devant tes alliés', 'Elle freine les serpents pendant que tes alliés frappent.'],
    ),
    en: card(
      'Logs tied together.',
      ['It does not move', 'It stays where you put it.'],
      ['It holds snakes back', 'They must break it to get through.'],
      ['In front of your allies', 'It slows the snakes while your allies strike.'],
    ),
  },
  raptor: {
    with: 'runner',
    fr: card(
      'Rapide et léger.',
      ['Il court sur trois voies', 'Il va aider là où il faut.'],
      ['Il frappe au contact', 'Il renforce la voie attaquée.'],
      ['Contre les serpents pressés', 'Il rattrape les vifs.'],
    ),
    en: card(
      'Fast and light.',
      ['It runs on three lanes', 'It goes to help where it’s needed.'],
      ['It fights up close', 'It reinforces the lane under attack.'],
      ['Against hurried snakes', 'It catches up with swift snakes.'],
    ),
  },
  triceratops: {
    with: 'armored',
    fr: card(
      'Trois cornes et une grosse tête.',
      ['Il court sur trois voies', 'Il va aider là où il faut.'],
      ['Il charge', 'Après une course, son premier coup fait beaucoup plus mal.'],
      ['Laisse-lui de l’élan', 'Il frappe plus fort quand il arrive en courant.'],
    ),
    en: card(
      'Three horns and a big head.',
      ['It runs on three lanes', 'It goes to help where it’s needed.'],
      ['It charges', 'After a run, its first hit hurts much more.'],
      ['Give it room to run', 'It hits harder when it arrives running.'],
    ),
  },
  stegosaurus: {
    with: 'fang',
    fr: card(
      'Des plaques sur le dos.',
      ['Il garde son secteur', 'Il combat au contact, puis revient à sa place.'],
      ['Ses plaques le protègent', 'Il reçoit moins de dégâts.'],
      ['Là où ça mord fort', 'Il tient longtemps face aux grosses morsures.'],
    ),
    en: card(
      'Plates on its back.',
      ['It guards its area', 'It fights up close, then goes back to its spot.'],
      ['Its plates protect it', 'It takes less damage.'],
      ['Where the bites are big', 'It lasts a long time against big bites.'],
    ),
  },
  trex: {
    with: 'armored',
    fr: card(
      'Le roi des dinosaures.',
      ['Il garde son secteur', 'Il combat au contact.'],
      ['Une morsure énorme', 'Elle fait très mal, mais il met du temps à la préparer.'],
      ['Face aux gros serpents', 'Chaque morsure compte contre ceux qui ont beaucoup de vie.'],
    ),
    en: card(
      'The king of dinosaurs.',
      ['It guards its area', 'It fights up close.'],
      ['A huge bite', 'It hurts a lot, but takes time to prepare.'],
      ['Against big snakes', 'Every bite counts against snakes with lots of life.'],
    ),
  },
  spinosaurus: {
    with: 'normal',
    fr: card(
      'Une voile sur le dos. Il sait nager.',
      ['Il mord fort', 'Sa voile touche aussi les serpents autour de lui.'],
      ['Il nage', 'De temps en temps, il plonge pour mordre un serpent sur un pont.'],
      ['Près de la rivière', 'Place-le près d’un pont.'],
    ),
    en: card(
      'A sail on its back. It can swim.',
      ['It bites hard', 'Its sail also hits the snakes around it.'],
      ['It swims', 'From time to time, it dives in to bite a snake on a bridge.'],
      ['Near the river', 'Place it near a bridge.'],
    ),
  },
  diplodocus: {
    with: 'flying',
    fr: card(
      'Un très long cou.',
      ['Il est lent', 'Place-le bien : il met du temps à arriver.'],
      [
        'Il frappe fort',
        'Sa tête fait de gros dégâts, un peu plus loin que les autres dinosaures.',
      ],
      ['Il touche les volants', 'Son long cou les attrape, et il leur fait encore plus mal.'],
    ),
    en: card(
      'A very long neck.',
      ['It is slow', 'Choose its spot well: it takes time to get there.'],
      ['It hits hard', 'Its head deals big damage, a little further than the other dinosaurs.'],
      ['It reaches flying snakes', 'Its long neck catches them, and hurts them even more.'],
    ),
  },
  mutantRock: {
    with: 'fang',
    fr: card(
      'Une peau en pierre.',
      ['Il garde son secteur', 'Il combat au contact, puis revient à sa place.'],
      ['Sa peau le protège', 'Il reçoit moins de dégâts.'],
      ['En première ligne', 'Il encaisse les morsures à la place des plus fragiles.'],
    ),
    en: card(
      'Skin made of stone.',
      ['He guards his area', 'He fights up close, then goes back to his spot.'],
      ['His skin protects him', 'He takes less damage.'],
      ['On the front line', 'He takes the bites instead of more fragile allies.'],
    ),
  },
  mutantStretch: {
    with: 'umbrella',
    fr: card(
      'Des bras qui s’allongent.',
      ['Il frappe de plus loin', 'Ses bras atteignent les serpents à distance.'],
      [
        'Sans flèche',
        'Ses bras ne sont pas des flèches : la feuille du serpent parapluie ne l’arrête pas.',
      ],
      ['Derrière la mêlée', 'Son allonge protège son secteur.'],
    ),
    en: card(
      'Arms that stretch.',
      ['He hits from further away', 'His arms reach snakes at a distance.'],
      ['No arrows', 'His arms are not arrows: the umbrella snake’s leaf cannot stop them.'],
      ['Behind the fight', 'His reach protects his area.'],
    ),
  },
} as const satisfies Record<string, CopyEntry>;
