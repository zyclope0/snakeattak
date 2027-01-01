import { CONTACT_EMAIL, PRIVACY_FOLDER } from '../src/site.ts';
// The words of the game's own buttons, so that a page never names a button that changed.
import * as FR from '../src/texts/fr/page.ts';
import * as EN from '../src/texts/en/page.ts';
import * as ALLY_FR from '../src/texts/fr/allies.ts';
import * as ALLY_EN from '../src/texts/en/allies.ts';
import * as CAMPAIGN_FR from '../src/texts/fr/adventure.ts';
import * as CAMPAIGN_EN from '../src/texts/en/adventure.ts';
import * as CAMP_FR from '../src/texts/fr/camp.ts';
import * as CAMP_EN from '../src/texts/en/camp.ts';
import * as SNAKE_FR from '../src/texts/fr/snakes.ts';
import * as SNAKE_EN from '../src/texts/en/snakes.ts';
// The child's words for the zombie snake, kept in French in every language.
import { ilYAUnNouveauSerpentZombie as ZOMBIE_WORDS } from '../src/texts/fr/board.ts';
import { WEB_AD_DELIVERY } from '../src/ui/webAds/contract.ts';
import { NEWCOMERS, RHINO_PLACES, ZOMBIE_PLACES } from '../src/waves.ts';
import {
  PLAY_COUNTRIES,
  PLAY_MIN_ANDROID,
  PLAY_TEST_DAYS,
  PLAY_TESTERS,
  siteFeatures,
  type AndroidTest,
  type SiteFeatures,
  type Story,
} from './siteFeatures.ts';
import { unlockWave } from '../src/data.ts';
import { POISON } from '../src/engine/poison.ts';
import { RHINO_NAME, RHINO_WORDS, slugify } from './characters.ts';
import { TOTAL_WAVES } from '../src/gameConstants.ts';
import { BOON_MAX_LEVEL, BOON_PLACES } from '../src/boons.ts';
import * as EXP_FR from '../src/texts/fr/expedition.ts';
import * as EXP_EN from '../src/texts/en/expedition.ts';
import {
  BATTLES_PER_TABLEAU,
  CURRENT_EXPEDITION_VERSION,
  EXPEDITION_BATTLES,
  EXPEDITION_TUNINGS,
} from '../src/expedition.ts';

// The rhinoceros snake, with a link to its card.
const rhinoCard = {
  fr: `/fr/personnages/${slugify(RHINO_NAME.fr)}/`,
  en: `/en/characters/${slugify(RHINO_NAME.en)}/`,
};
// « La Grande Expédition » took the voyage's place (decision of the parent, 21 November 2026).
const TABLEAUX = EXPEDITION_TUNINGS[CURRENT_EXPEDITION_VERSION].tableaux.length;
const FIRST_ZOMBIE_WAVE = Math.min(...Object.keys(ZOMBIE_PLACES).map(Number));
const FIRST_RHINO_WAVE = Math.min(...Object.keys(RHINO_PLACES).map(Number));
const FIRST_CAMP_FIGURE = { asset: 'firstCamp', width: 864, height: 487 } as const;

/** Public editorial copy, independent from the game and its translation catalogue. */
export type DiscoveryKey =
  'home' | 'story' | 'guide' | 'characters' | 'updates' | 'parents' | 'test';
export type DiscoveryPage = {
  key: DiscoveryKey;
  lang: 'fr' | 'en';
  path: string;
  title: string;
  description: string;
  heading: string;
  /** Temporary reassurance for families who still see the former title. */
  renameNotice?: string;
  lead: string;
  preparation?: string;
  blocks: readonly {
    heading: string;
    text: string;
    beforeLink?: string;
    link?: {
      href: string;
      label: string;
      button?: true;
      /** New tabs always offer the same destination in the current tab as a fallback. */
      newTab?: {
        summary: string;
        sameTabLabel: string;
        returnTip: string;
        accountTip: string;
      };
    };
    hint?: string;
    /** A figure of the characters beside the block, decorative: the text says it all. */
    picture?: string;
  }[];
  /** A web-only illustration with its own localized description. */
  figure?: {
    asset: 'drawing' | 'firstCamp';
    width: number;
    height: number;
    alt: string;
    caption: string;
  };
};

const BASE_PAGES: readonly DiscoveryPage[] = [
  {
    key: 'home',
    lang: 'fr',
    path: '/fr/',
    title: 'Snake Attack TD, tower defense gratuit pour enfants',
    description:
      'Protège le cristal avec des ninjas, des dinosaures et des bébés dragons. Un jeu de tower defense gratuit pour enfants, à jouer en famille dans le navigateur.',
    heading: 'Un cristal. Trois chemins. Toute une bande de copains.',
    lead: 'Un petit jeu imaginé avec un enfant : prépare tes alliés, surveille les serpents et protège ton cristal dans un monde de pâte à modeler et de papier mâché.',
    blocks: [
      {
        heading: `Nouveau : le ${SNAKE_FR.serpentZombie.toLowerCase()}`,
        text: `Inventé par l’enfant, il mord tes alliés. Un allié mordu peut se relever en serpent. Tu peux aussi choisir ton niveau : « ${FR.facile} », « ${FR.normal} » ou « ${FR.difficile} ».`,
      },
      {
        heading: 'Tu prépares, tes alliés agissent',
        text: 'Choisis tes alliés et pose-les dans ton camp. Ils marchent et se battent tout seuls. Les trois chemins se rejoignent : regarde par où les serpents passent, puis pose du miel pour les attirer ou les ralentir.',
      },
      {
        heading: 'Une aventure à ton rythme',
        text: `Six missions t’attendent. Rejoue-les avec un caprice : c’est un défi des serpents. Pars pour « ${EXP_FR.laGrandeExpedition} » : ${TABLEAUX} tableaux de ${BATTLES_PER_TABLEAU} étapes, et des cadeaux à choisir en chemin. Dans l’« ${FR.aventureClassique} », douze vagues mènent à King Snake, le roi à trois têtes.`,
      },
      {
        heading: 'Un jeu à partager en famille',
        text: 'Les figurines ont l’air faites à la main ; les ninjas, les soigneurs et les petits dinosaures ont chacun leur rôle. Le jeu se joue sans compte, en français ou en anglais.',
      },
    ],
  },
  {
    key: 'home',
    lang: 'en',
    path: '/en/',
    title: 'Snake Attack TD — free tower defense game for kids',
    description:
      'Defend the crystal with ninjas, dinosaurs and baby dragons. A free tower defense game for kids and families, played in your browser.',
    heading: 'One crystal. Three paths. A whole team of friends.',
    lead: 'A small game imagined with a child: prepare your allies, watch the snakes and protect your crystal in a world of modelling clay and papier-mâché.',
    blocks: [
      {
        heading: `New: the ${SNAKE_EN.serpentZombie}`,
        text: `Invented by the child, it bites your allies. A bitten ally can get up as a snake. You can also choose your level: “${EN.facile}”, “${EN.normal}” or “${EN.difficile}”.`,
      },
      {
        heading: 'You prepare. Your allies take action.',
        text: 'Choose reinforcements and place them in your area. They move and fight on their own. The three lanes connect: watch the weak passages, then use honey to attract or slow the snakes.',
      },
      {
        heading: 'An adventure at your pace',
        text: `Six missions are waiting. Replay them with a caprice: a challenge from the snakes. Set off on “${EXP_EN.laGrandeExpedition}”: ${TABLEAUX} lands of ${BATTLES_PER_TABLEAU} stages, with gifts to choose along the way. In the “${EN.aventureClassique}”, twelve waves lead to King Snake, the three-headed king.`,
      },
      {
        heading: 'Made to share with your family',
        text: 'The figures look handmade. Ninjas, healers and little dinosaurs each have a role. Play without an account, in English or in French.',
      },
    ],
  },
  {
    key: 'guide',
    lang: 'fr',
    path: '/fr/comment-jouer/',
    title: 'Comment jouer — Snake Attack TD',
    description:
      'Prépare ton camp, recrute des alliés, observe les trois voies et utilise le miel. Les premiers pas dans Snake Attack TD.',
    heading: 'Prépare ton camp, puis lance la vague.',
    lead: `Sur téléphone, tourne l’écran en largeur. Si tu débutes, touche « ${FR.jouer} » pour entrer dans « ${CAMPAIGN_FR.leRefuge} ». Ton cristal doit tenir trois vagues.`,
    figure: {
      ...FIRST_CAMP_FIGURE,
      alt: 'Plateau du Refuge. À gauche, seule la voie du milieu porte le signal des serpents. À droite, une massue tient cette voie, avec un archer derrière elle, près du cristal.',
      caption:
        'Le camp avant la première vague du Refuge. Les trois chemins sont visibles. L’indicateur jaune au centre montre par où les serpents arrivent.',
    },
    blocks: [
      {
        heading: '1. Repère le chemin attaqué',
        text: `Ouvre « ${FR.dangers} » pour voir les serpents annoncés et les voies ouvertes. Au Refuge, la première vague arrive au centre. La deuxième ouvre un autre chemin, et la troisième en ouvre trois. Regarde les annonces entre deux vagues pour savoir où renforcer ton camp.`,
      },
      {
        heading: '2. Essaie une massue et un archer',
        text: `Ton héros et deux massues sont déjà au camp. Pour soutenir le centre, choisis « ${ALLY_FR.massue} » dans tes favoris et pose-la à droite du pont du milieu. Pose un « ${ALLY_FR.archer} » un peu en retrait, vers le cristal. La massue accueille les serpents au contact pendant que l’archer peut tirer de plus loin. Garde des pièces pour aider une autre voie à la vague suivante.`,
        link: { href: '/fr/personnages/', label: 'Comparer les rôles des alliés' },
      },
      {
        heading: '3. Lance la vague et observe',
        text: `Touche « ${FR.lancerLaVague} ». Tes alliés se déplacent et se battent tout seuls. Si des serpents passent, regarde par quel chemin ils ont atteint le cristal. Tu peux mettre le jeu en pause pour regarder le plateau et recruter d’autres alliés une fois la bataille reprise.`,
      },
      {
        heading: '4. Choisis ton miel pendant le combat',
        text: `Si des serpents débordent la massue, choisis « ${CAMP_FR.ralentir} » puis touche le chemin attaqué pour freiner ceux qui traversent la flaque. « ${CAMP_FR.attirer} » aide plutôt quand plusieurs voies sont ouvertes et qu’une est mieux défendue. Il attire les gourmands vers cette voie au départ et aux jonctions. Tu as un pot par vague : choisis l’effet qui t’aide sur le moment.`,
      },
      {
        heading: 'Reprendre ou partir ailleurs',
        text: `Le jeu garde ton camp entre les vagues. Si tu fermes la page en plein combat, tu rejoueras la vague depuis le dernier camp préparé. Remporte « ${CAMPAIGN_FR.leRefuge} » pour débloquer la mission suivante. Plus tard, un caprice ajoute un défi à une mission et « ${EXP_FR.laGrandeExpedition} » enchaîne ${EXPEDITION_BATTLES} étapes.`,
        link: { href: '/fr/parents/', label: 'Garder une copie de ton aventure' },
      },
    ],
  },
  {
    key: 'guide',
    lang: 'en',
    path: '/en/how-to-play/',
    title: 'How to play — Snake Attack TD',
    description:
      'Prepare your camp, recruit allies, watch three lanes and use honey. Your first steps in the Snake Attack TD family defense game.',
    heading: 'Prepare your camp. Then start the wave.',
    lead: `Turn your phone sideways to play. If this is your first time, tap “${EN.jouer}” to enter “${CAMPAIGN_EN.leRefuge}”. Keep your crystal safe for three waves.`,
    figure: {
      ...FIRST_CAMP_FIGURE,
      alt: `The Refuge board. On the left, the snake warning marks only the middle lane. On the right, a ${ALLY_EN.massue} stands in that lane with an ${ALLY_EN.archer} behind it, near the crystal.`,
      caption:
        'Your camp before the first wave of The Refuge. All three paths are visible. The yellow marker in the middle shows where the snakes will come from.',
    },
    blocks: [
      {
        heading: '1. Find the lane under attack',
        text: `Open “${EN.dangers}” to see the snakes and open lanes. In The Refuge, the first wave comes through the middle. The second opens another lane, and the third opens all three. Check the warning between waves to see where your camp needs help.`,
      },
      {
        heading: `2. Try a ${ALLY_EN.massue} and an ${ALLY_EN.archer}`,
        text: `Your hero and two ${ALLY_EN.massue}s are already in camp. To help defend the middle, choose “${ALLY_EN.massue}” from your favorites and place it to the right of the middle bridge. Place an “${ALLY_EN.archer}” a little farther back, toward the crystal. The ${ALLY_EN.massue} meets snakes up close while the ${ALLY_EN.archer} fires from a distance. Save a few coins to help a different lane in the next wave.`,
        link: { href: '/en/characters/', label: 'Compare the allies’ roles' },
      },
      {
        heading: '3. Start the wave and watch',
        text: `Tap “${EN.lancerLaVague}”. Your allies move and fight on their own. If snakes get through, watch which path they took to the crystal. You can pause to take a look at the board and recruit more allies once you resume the fight.`,
      },
      {
        heading: '4. Choose your honey in battle',
        text: `If snakes are slipping past your ${ALLY_EN.massue}, choose “${CAMP_EN.ralentir}” and tap the lane under attack to slow the snakes that cross the puddle. Try “${CAMP_EN.attirer}” when several lanes are open and one is better defended. It draws hungry snakes toward that lane where they enter or reach a junction. You get one pot per wave, so pick the effect you need now.`,
      },
      {
        heading: 'Come back or try another adventure',
        text: `The game saves your camp between waves. If you close the page during a fight, you’ll replay the wave from your last prepared camp. Win “${CAMPAIGN_EN.leRefuge}” to unlock the next mission. Later, a caprice adds a challenge to a mission and “${EXP_EN.laGrandeExpedition}” links ${EXPEDITION_BATTLES} stages.`,
        link: { href: '/en/parents/', label: 'Keep a copy of your adventure' },
      },
    ],
  },
  {
    key: 'characters',
    lang: 'fr',
    path: '/fr/personnages/',
    title: 'Alliés, dinosaures et serpents — Snake Attack TD',
    description:
      'Découvre les alliés et les serpents du jeu : massues, ninjas, archers, soigneurs, dinosaures et roi à trois têtes, dans un univers fait main.',
    heading: 'Des copains très différents. Des serpents pleins d’idées.',
    lead: 'Les bébés dragons et les petits dinosaures sont de ton côté. En face, les serpents ont chacun leurs surprises.',
    blocks: [
      {
        heading: 'Massues et ninjas',
        text: 'Les massues défendent au contact. Pose-en une près d’un passage attaqué pour retenir les serpents. Les ninjas courent vite pour rejoindre une mêlée. Quand une seconde voie s’ouvre, essaie de placer un allié près de cette voie pour que la première ligne reste en place.',
      },
      {
        heading: 'Archers et soigneurs',
        text: 'Les archers atteignent les ennemis à distance, y compris les volants. Pose-les derrière tes combattants de mêlée pour les protéger. Un infirmier ou un médecin peut soigner ces combattants tant qu’ils sont debout. Quand ses bandages sont épuisés, il retourne au fort en chercher.',
      },
      {
        heading: 'Dragons, dinosaures et gros renforts',
        text: 'Bébés dragons, petits dinosaures, chevaliers et tanks rejoignent ton équipe quand tu avances dans le jeu. Choisis celui qui aide le chemin que tu veux protéger.',
      },
      {
        heading: 'Sonnette, carapaces et trois têtes',
        text: 'Le serpent à sonnette fait hésiter les alliés proches. Les volants passent au-dessus des combattants de mêlée. Si « Dangers » en annonce, prépare un archer, un bébé dragon ou un tank selon les alliés débloqués. Dans l’aventure classique, King Snake, le roi à trois têtes, arrive avec ses gardes, dont un soigneur.',
      },
    ],
  },
  {
    key: 'characters',
    lang: 'en',
    path: '/en/characters/',
    title: 'Allies, dinosaurs and snakes — Snake Attack TD',
    description: `Meet ${ALLY_EN.massue}s, ninjas, archers, healers, dinosaurs and King Snake, the three-headed king, in a handmade family tower defense world.`,
    heading: 'Very different friends. Snakes full of surprises.',
    lead: 'Baby dragons and little dinosaurs are on your side. Across the paths, every kind of snake brings a different surprise.',
    blocks: [
      {
        heading: `${ALLY_EN.massue}s and ninjas`,
        text: `${ALLY_EN.massue}s fight up close. Place one near a lane under attack to hold the snakes back. Ninjas run fast to join a fight. When a second lane opens, try placing an ally near that lane to keep your first line in place.`,
      },
      {
        heading: 'Archers and healers',
        text: `Archers reach enemies at a distance, including flying snakes. Place them behind your close fighters to keep them safe. A ${ALLY_EN.medecin} or ${ALLY_EN.infirmier} can heal those fighters while they’re still standing. When they run out of bandages, they return to the fort for more.`,
      },
      {
        heading: 'Dragons, dinosaurs and bigger allies',
        text: 'Baby dragons, little dinosaurs, knights and tanks join your team as you progress. Choose the one that helps the path you want to protect.',
      },
      {
        heading: `Rattles, ${SNAKE_EN.carapace}s and three heads`,
        text: `The ${SNAKE_EN.serpentASonnette} makes nearby allies hesitate. Flying snakes pass over close fighters. If “${EN.dangers}” shows flyers, prepare an Archer, a Baby Dragon or a Tank, depending on which allies you’ve unlocked. In the classic adventure, King Snake, the three-headed king, arrives with his guards, including a healer.`,
      },
    ],
  },
  {
    key: 'updates',
    lang: 'fr',
    path: '/fr/nouveautes/',
    title: 'Nouveautés du jeu — Snake Attack TD',
    description:
      'Les nouveautés de Snake Attack TD : le Diplodocus, les serpents poison, hypnotiseur et marcheur, le serpent rhinocéros, le serpent zombie, trois niveaux, La Grande Expédition, l’aventure sans fin, le spinosaure, quatre nouveaux serpents, un joueur pour chacun.',
    heading: 'Le camp continue de grandir.',
    lead: 'Voici ce qui vient d’arriver dans le jeu. Beaucoup d’idées viennent de l’enfant qui l’a inventé.',
    blocks: [
      {
        heading: 'Janvier 2027 : trois serpents et un dinosaure',
        text: `L’enfant qui a inventé le jeu a imaginé quatre personnages. Le ${SNAKE_FR.serpentPoison.toLowerCase()} empoisonne l’allié qu’il mord : soigne-le ${POISON.heals} fois. Le ${SNAKE_FR.serpentHypnotiseur.toLowerCase()} retourne un allié contre ses amis : bats le serpent pour le libérer. Le ${SNAKE_FR.serpentMarcheur.toLowerCase()} a des pattes, marche très vite et coupe à travers le terrain. Et le ${ALLY_FR.diplodocus} rejoint ton camp à la vague ${unlockWave.diplodocus} : il est lent, mais son long cou touche même les serpents volants. Ils viennent dans une nouvelle « ${FR.aventureClassique} » et dans « ${FR.laventureSansFin} ». Ses dessins des trois serpents sont sur leurs fiches. Ils sont tous les quatre dans le jeu du site. L’application Android les aura à partir de la version 0.45.0.`,
        link: { href: '/fr/personnages/', label: 'Voir tous les personnages' },
        picture: 'hypnotist',
      },
      {
        heading: `22 décembre 2026 : le ${RHINO_NAME.fr.toLowerCase()}`,
        text: `« ${RHINO_WORDS} » C’est l’enfant qui a inventé ce serpent, et ce sont ses mots. Il avance tout doux. Quand il voit un allié, il s’enroule une seconde, puis il fonce une seule fois, même à travers la palissade. Frappe-le pendant qu’il s’enroule : quand il fonce, rien ne l’arrête. Dans une nouvelle « ${FR.aventureClassique} », il arrive à la vague ${FIRST_RHINO_WAVE}. Il vient aussi dans « ${FR.laventureSansFin} », les missions, les défis et « ${EXP_FR.laGrandeExpedition} », avec le serpent zombie. Il est dans le jeu du site, et dans l’application Android à partir de la version 0.44.0.`,
        link: { href: rhinoCard.fr, label: 'Voir sa fiche' },
        picture: 'rhino-charge',
      },
      {
        heading: `18 décembre 2026 : le ${SNAKE_FR.serpentZombie.toLowerCase()}`,
        text: `« ${ZOMBIE_WORDS} » C’est l’enfant qui a inventé ce serpent, et ce sont ses mots. Dans une nouvelle « ${FR.aventureClassique} », il arrive à la vague ${FIRST_ZOMBIE_WAVE}. Il vient aussi dans « ${FR.laventureSansFin} ». Un allié qu’il a mordu et qui tombe pendant la même vague se relève en serpent : un ${ALLY_FR.archer.toLowerCase()} devient un ${SNAKE_FR.cracheur.toLowerCase()}. Garde un soigneur près de tes alliés : un bandage efface la morsure. Le héros et la palissade ne se relèvent jamais.`,
      },
      {
        heading: 'Choisis ton niveau',
        text: `Sur la page « ${FR.aventureClassique} », choisis « ${FR.facile} », « ${FR.normal} » ou « ${FR.difficile} » avant de partir. Le niveau vaut pour la grande aventure et pour « ${FR.laventureSansFin} ». En « ${FR.normal} » et en « ${FR.difficile} », les serpents tiennent plus longtemps et mordent plus fort. Chaque niveau garde ses étoiles et ses records.`,
      },
      {
        heading: '3 décembre 2026 · Deux nouveaux défis sur le Web',
        text: `Dans une nouvelle expédition, « ${EXP_FR.doubleCouronne} » conclut « ${EXP_FR.leMaraisGlouglou} ». Le jumeau de ${EXP_FR.madameGloups} arrive sur une autre voie à la fin de la dernière vague. Garde des pièces pour renforcer ce passage. La troisième étape de « ${EXP_FR.laValleeDesSifflements} », sur « ${EXP_FR.leCheminTranquille} », accueille « ${EXP_FR.serpentsVitamines} ». Les serpents y avancent plus vite et tiennent plus longtemps. Surveille la distance qui les sépare du cristal avant de poser ton miel.`,
      },
      {
        heading: EXP_FR.laGrandeExpedition,
        text: `${TABLEAUX} tableaux de ${BATTLES_PER_TABLEAU} étapes sur une route qui se sépare en deux : « ${EXP_FR.leCheminTranquille} » ou « ${EXP_FR.leCheminDesBraves} », avec un cadeau rare au bout. En chemin, des haltes : ${EXP_FR.leFeuDeCamp}, ${EXP_FR.laRoulotteDeMamiePistache}, ${EXP_FR.lOeufMystere}. Tes alliés encore debout te suivent d’une étape à l’autre, et tu gardes tes cadeaux jusqu’au bout. King Snake attend à la fin. Chaque étape a son défi, toujours le même : à toi de le connaître. Si tu perds une étape, tu la rejoues depuis le même camp.`,
      },
      {
        heading: 'Un camp plus solide',
        text: 'Dans une nouvelle mission ou une nouvelle expédition, tes alliés font le tour des rochers au lieu de rester collés devant. Si ton doigt touche deux fois le même bouton, tu ne prends plus un cadeau sans l’avoir choisi. Et la sauvegarde familiale garde aussi ton expédition et tes records.',
      },
      {
        heading: FR.laventureSansFin,
        text: `Une fois King Snake battu dans la « ${FR.aventureClassique} », une nouvelle porte s’ouvre : « ${FR.laventureSansFin} ». Toutes les ${TOTAL_WAVES} vagues, King Snake revient, un peu plus fort, et la partie continue. Après chaque roi, tu choisis un cadeau qui dure : ${BOON_PLACES} places, et chaque cadeau monte jusqu’au niveau ${BOON_MAX_LEVEL}. Chaque joueur garde son record, rien que pour lui.`,
      },
      {
        heading: `Le ${ALLY_FR.spinosaure.toLowerCase()}`,
        text: `Un nouvel allié inventé par l’enfant ! Dans une nouvelle « ${FR.aventureClassique} », le ${ALLY_FR.spinosaure.toLowerCase()} arrive à la vague ${unlockWave.spinosaurus}. Sa morsure est très forte, et sa voile touche aussi les serpents autour de lui. De temps en temps, il plonge dans la rivière pour mordre un serpent sur un pont, puis il revient.`,
      },
      {
        heading: 'Le serpent sauterelle',
        text: `Dans une nouvelle « ${FR.aventureClassique} », à partir de la vague ${NEWCOMERS.grasshopper.fromWave}, un serpent sauterelle saute une fois par-dessus tes alliés et retombe derrière eux. Ensuite, il marche vers le cristal. Garde un allié près du cristal pour l’attendre.`,
      },
      {
        heading: 'Trois nouveaux serpents',
        text: `Pour les voir, commence une nouvelle partie : touche « ${FR.aventureClassique} », puis « ${FR.laGrandeAventure12Vagues} ». Ils arrivent à partir de la vague ${NEWCOMERS.ninja.fromWave}. Le serpent ninja court vite : au premier coup, il disparaît et revient derrière celui qui l’a frappé. Les grands crocs mordent deux fois plus fort : pose un ${ALLY_FR.bouclier} devant. Le serpent rare tombe vite, mais sa morsure fait tomber une ${ALLY_FR.massue} d’un coup. Pose un ${ALLY_FR.archer} : il peut le toucher avant qu’il morde.`,
      },
      {
        heading: 'Des œufs en plus',
        text: `Dans une nouvelle « ${FR.aventureClassique} », quand une vague dure longtemps, un œuf de plus apparaît chez les serpents. Puis un deuxième. Deux serpents sortent de chaque œuf.`,
      },
      {
        heading: 'Un joueur pour chacun',
        text: 'Sur le même appareil, jusqu’à quatre joueurs ont chacun leur aventure. Ton carnet garde les autocollants que tu gagnes en réussissant les caprices.',
      },
    ],
  },
  {
    key: 'updates',
    lang: 'en',
    path: '/en/updates/',
    title: 'Game updates — Snake Attack TD',
    description:
      'What is new in Snake Attack TD: the Diplodocus, the Poison, Hypnotist and Walking Snakes, the Rhino Snake, the Zombie Snake, three levels, The Great Expedition, the endless adventure, the Spinosaurus, four new snakes, a player for everyone.',
    heading: 'The camp keeps growing.',
    lead: 'Here is what just arrived in the game. Many of the ideas come from the child who invented it.',
    blocks: [
      {
        heading: 'January 2027: three snakes and a dinosaur',
        text: `The child who invented the game came up with four characters. The ${SNAKE_EN.serpentPoison} poisons the ally it bites: heal that ally ${POISON.heals} times. The ${SNAKE_EN.serpentHypnotiseur} turns an ally against its friends: beat the snake to free it. The ${SNAKE_EN.serpentMarcheur} has legs, walks very fast and cuts across the ground. And the ${ALLY_EN.diplodocus} joins your camp at wave ${unlockWave.diplodocus}: it is slow, but its long neck even reaches flying snakes. They come in a new “${EN.aventureClassique}” and in “${EN.laventureSansFin}”. The child’s drawings of the three snakes are on their cards. All four are in the game on this site. The Android app will have them from version 0.45.0 on.`,
        link: { href: '/en/characters/', label: 'See all the characters' },
        picture: 'hypnotist',
      },
      {
        heading: `December 22, 2026: the ${RHINO_NAME.en}`,
        text: `“${RHINO_WORDS}” The child who invented this snake said it in French: you can’t stop it. It moves slowly. When it sees an ally, it coils up for one second, then charges just once, even through the palisade. Hit it while it coils: once it charges, nothing stops it. In a new “${EN.aventureClassique}”, it arrives at wave ${FIRST_RHINO_WAVE}. It also comes in “${EN.laventureSansFin}”, the missions, the challenges and “${EXP_EN.laGrandeExpedition}”, along with the Zombie Snake. It is in the game on this site, and in the Android app from version 0.44.0 on.`,
        link: { href: rhinoCard.en, label: 'See its card' },
        picture: 'rhino-charge',
      },
      {
        heading: `December 18, 2026: the ${SNAKE_EN.serpentZombie}`,
        text: `“${ZOMBIE_WORDS}” The child who invented this snake said it in French: there is a new zombie snake that transforms our allies, and it is so much fun. In a new “${EN.aventureClassique}”, it arrives at wave ${FIRST_ZOMBIE_WAVE}. It also comes in “${EN.laventureSansFin}”. An ally it has bitten that falls in the same wave gets up as a snake: an ${ALLY_EN.archer} becomes a ${SNAKE_EN.cracheur}. Keep a healer near your allies: a bandage clears the bite. The hero and the palisade never get up.`,
      },
      {
        heading: 'Choose your level',
        text: `On the “${EN.aventureClassique}” page, choose “${EN.facile}”, “${EN.normal}” or “${EN.difficile}” before you set off. The level counts for the great adventure and for “${EN.laventureSansFin}”. In “${EN.normal}” and “${EN.difficile}”, snakes last longer and bite harder. Each level keeps its own stars and records.`,
      },
      {
        heading: 'December 3, 2026 · Two new challenges on the web',
        text: `On a new expedition, “${EXP_EN.doubleCouronne}” closes out ${EXP_EN.leMaraisGlouglou}. ${EXP_EN.madameGloups}’s twin arrives on a different lane at the end of the last wave. Save some coins to reinforce that lane. The third stage of “${EXP_EN.laValleeDesSifflements}” on “${EXP_EN.leCheminTranquille}” brings “${EXP_EN.serpentsVitamines}”. These snakes move faster and take longer to defeat. Watch how close they are to the crystal before using your honey.`,
      },
      {
        heading: EXP_EN.laGrandeExpedition,
        text: `${TABLEAUX} lands of ${BATTLES_PER_TABLEAU} stages on a road that splits in two: “${EXP_EN.leCheminTranquille}” or “${EXP_EN.leCheminDesBraves}”, with a rare gift at the end. Along the way, stops: ${EXP_EN.leFeuDeCamp}, ${EXP_EN.laRoulotteDeMamiePistache}, ${EXP_EN.lOeufMystere}. Your allies still standing follow you from one stage to the next, and you keep your gifts to the very end. King Snake waits at the finish. Each stage has its own challenge, always the same: learn it. If you lose a stage, you play it again from the same camp.`,
      },
      {
        heading: 'A sturdier camp',
        text: 'In a new mission or a new expedition, your allies walk around rocks instead of standing stuck in front of them. If your finger taps the same button twice, you no longer take a gift without choosing it. And the family save now keeps your expedition and your records too.',
      },
      {
        heading: EN.laventureSansFin,
        text: `Once King Snake is beaten in the “${EN.aventureClassique}”, a new door opens: “${EN.laventureSansFin}”. Every ${TOTAL_WAVES} waves, King Snake comes back a little stronger, and the game goes on. After each king, you choose a gift that lasts: ${BOON_PLACES} spots, and each gift goes up to level ${BOON_MAX_LEVEL}. Each player keeps their own record, just for them.`,
      },
      {
        heading: `The ${ALLY_EN.spinosaure}`,
        text: `A new ally invented by the child! In a new “${EN.aventureClassique}”, the ${ALLY_EN.spinosaure} arrives at wave ${unlockWave.spinosaurus}. Its bite is very strong, and its sail also hits the snakes around it. Now and then, it dives into the river to bite a snake on a bridge, then comes back.`,
      },
      {
        heading: 'The Grasshopper Snake',
        text: `In a new “${EN.aventureClassique}”, from wave ${NEWCOMERS.grasshopper.fromWave} on, a Grasshopper Snake leaps once over your allies and lands behind them. Then it walks on to the crystal. Keep an ally near the crystal to wait for it.`,
      },
      {
        heading: 'Three new snakes',
        text: `To see them, start a new game: tap “${EN.aventureClassique}”, then “${EN.laGrandeAventure12Vagues}”. They show up from wave ${NEWCOMERS.ninja.fromWave} on. The Ninja Snake runs fast: on the first hit, it vanishes and comes back behind whoever struck it. Big Fangs bites twice as hard: place a ${ALLY_EN.bouclier} in front. The Rare Snake falls fast, but its bite knocks out a ${ALLY_EN.massue} in one go. Place an ${ALLY_EN.archer}: it can hit the snake before it bites.`,
      },
      {
        heading: 'Extra eggs',
        text: `In a new “${EN.aventureClassique}”, when a wave runs long, one more egg appears on the snakes’ side. Then a second one. Two snakes hatch from each egg.`,
      },
      {
        heading: 'A player for everyone',
        text: 'On one device, up to four players each have their own adventure. Your sticker book keeps the stickers you win by beating caprices. The child who invented the game chose the caprice names and announcements: they stay in French, even when you play in English.',
      },
    ],
  },
  {
    key: 'parents',
    lang: 'fr',
    path: '/fr/parents/',
    title: 'Pour les parents — Snake Attack TD',
    description:
      'Un jeu familial sans compte ni achat intégré. Comprendre les sauvegardes locales et accompagner les premiers pas.',
    heading: 'Une petite aventure à découvrir ensemble.',
    lead: 'Le jeu vient d’une idée d’enfant. Une première partie à deux permet de découvrir les trois voies, les alliés et le rythme des vagues.',
    blocks: [
      {
        heading: 'Jouer sans compte',
        text: `Le jeu est gratuit, sans achat intégré. Aucun compte n’est demandé pour jouer. Les profils et les sauvegardes restent sur l’appareil. ${WEB_AD_DELIVERY === 'enabled' ? 'Sur grand écran, le site peut afficher un seul encart publicitaire non personnalisé, que l’on peut couper dans « Pour les parents » du jeu.' : 'Le site ne diffuse actuellement aucune publicité.'} Aucune mesure d’audience ajoutée.`,
      },
      {
        heading: 'Sur le Web et sur Android',
        text: 'Le site reçoit les nouveautés dès leur publication. L’application Android embarque ses fichiers pour jouer hors ligne et reçoit les nouveautés lors d’une mise à jour. Les anciennes sauvegardes et les anciens codes gardent les règles du départ.',
      },
      {
        heading: 'Ce que contient le fichier familial',
        text: 'Le navigateur et l’application Android gardent chacun leur propre sauvegarde. L’espace parents propose une sauvegarde familiale ; elle porte l’aventure du joueur en cours, avec son expédition, son voyage et ses records ; elle ne porte pas les autres joueurs.',
      },
      {
        heading: 'Conserver une aventure',
        text: `Sur le Web, avant de changer de navigateur ou d’effacer ses données, choisis le joueur à sauvegarder. Depuis l’accueil, ouvre « ${FR.pourLesParents} », puis « ${FR.sauvegardeFamiliale} » et « ${FR.exporterMonAventure} ». Garde le fichier JSON dans un endroit où tu le retrouveras. Il contient aussi ton dernier camp préparé, tes favoris et tes autocollants. Fais une copie par joueur.`,
      },
      {
        heading: 'Retrouver une aventure',
        text: `Ouvre « ${FR.sauvegardeFamiliale} » dans le navigateur de destination et touche « ${FR.choisirUnFichier} ». Lis l’aperçu. Si tu veux remplacer l’aventure du joueur actif par celle du fichier, confirme avec « ${FR.remplacerMonAventure} ». Si une vague était en cours à l’export, elle repart de son début.`,
      },
      {
        heading: 'Lire les informations utiles',
        text: 'La politique de confidentialité explique le stockage local, les journaux techniques de l’hébergeur, la publicité sur le site, le soutien facultatif et les contacts d’assistance. Elle est disponible en français et en anglais, sans compte, depuis le lien en bas de chaque page.',
      },
      {
        heading: 'Qui a fait ce jeu ?',
        text: `Un enfant a inventé ce jeu sur papier : ses règles, ses alliés et ses serpents. Son parent le réalise et le publie sous le nom zyclope. Pour toute question : ${CONTACT_EMAIL}.`,
        link: { href: `/${PRIVACY_FOLDER}/`, label: 'Lire la politique de confidentialité' },
      },
    ],
  },
  {
    key: 'parents',
    lang: 'en',
    path: '/en/parents/',
    title: 'For parents — Snake Attack TD',
    description:
      'A family game with no account and no in-app purchases. Understand local saves and help with the first steps.',
    heading: 'A little adventure to discover together.',
    lead: 'The game grew from a child’s idea. Playing the first session together helps introduce the three lanes, the allies and the rhythm of the waves.',
    blocks: [
      {
        heading: 'Play without an account',
        text: `The game is free, with no in-app purchases. No account is required to play. Profiles and saves stay on the device. ${WEB_AD_DELIVERY === 'enabled' ? 'On a large screen, the website may show a single non-personalised ad box, which can be turned off in “For parents” in the game.' : 'The website currently runs without ads.'} No audience analytics added.`,
      },
      {
        heading: 'On the Web and Android',
        text: 'The website gets updates as soon as they are published. The Android app includes the files needed to play offline, and new content arrives through app updates. Older saves and setup codes keep their original rules.',
      },
      {
        heading: 'What the family file contains',
        text: 'The browser and the Android app store their own saves. You can export a family save from “For parents”. The file holds the active player’s adventure, including their expedition, voyage and records. Each other player needs a separate file.',
      },
      {
        heading: 'Keep an adventure',
        text: `On the web, choose the player you want to back up before you switch browsers or clear browsing data. From the home screen, open “${EN.pourLesParents}”, then “${EN.sauvegardeFamiliale}” and “${EN.exporterMonAventure}”. Keep the JSON file somewhere you can find it. It also holds your last prepared camp, favorites and stickers. Make a copy for each player.`,
      },
      {
        heading: 'Restore an adventure',
        text: `Open “${EN.sauvegardeFamiliale}” in the destination browser and tap “${EN.choisirUnFichier}”. Read the preview. If you want to replace the active player’s adventure with the one in the file, confirm with “${EN.remplacerMonAventure}”. If a wave was in progress when you exported the file, it restarts from the beginning.`,
      },
      {
        heading: 'Read the useful information',
        text: 'The privacy policy explains local storage, the host’s technical logs, advertising on the website, optional support and support contacts. Read it in French or English without an account, using the link at the foot of every page.',
      },
      {
        heading: 'Who made this game?',
        text: `A child invented this game on paper: its rules, its allies and its snakes. Their parent builds it and publishes it under the name zyclope. Any question: ${CONTACT_EMAIL}.`,
        link: { href: `/${PRIVACY_FOLDER}/#en`, label: 'Read the privacy policy' },
      },
    ],
  },
];

/** The page of the story: the child's drawing and his age, nothing else about him. */
function storyPages(story: Story): DiscoveryPage[] {
  const figure = { asset: 'drawing', width: story.width, height: story.height } as const;
  return [
    {
      key: 'story',
      lang: 'fr',
      path: '/fr/histoire/',
      title: 'L’histoire du jeu — Snake Attack TD',
      description: `Un enfant de ${story.age} ans a dessiné ce jeu sur papier. Ses règles, ses alliés et ses serpents sont devenus un jeu gratuit, construit en famille.`,
      heading: 'Un jeu né sur une feuille de papier.',
      lead: `Un enfant de ${story.age} ans a dessiné ce jeu au feutre : l’antre des serpents, les chemins et le camp à défendre. On l’a construit en famille, en gardant ses règles.`,
      figure: {
        ...figure,
        alt: 'Le dessin d’origine du jeu, au feutre, sur une grande feuille.',
        caption: 'Le dessin d’origine.',
      },
      blocks: [
        {
          heading: 'Ses règles',
          text: 'Les serpents arrivent par vagues depuis leur antre, à gauche. Tes alliés défendent le camp, à droite, tout seuls : tu ne les déplaces pas. Tu les achètes avec les pièces gagnées en combattant. Des œufs éclosent parfois, un roi à trois têtes vient à la fin, et un allié tombé ne revient pas.',
        },
        {
          heading: 'Ses idées depuis',
          text: 'Il continue d’inventer : King Snake, le serpent ninja qui se téléporte, le serpent sauterelle qui saute par-dessus les alliés, le spinosaure qui nage. Chaque idée est essayée, puis ajoutée quand elle rend le jeu plus amusant.',
          link: { href: '/fr/nouveautes/', label: 'Voir les nouveautés' },
        },
        {
          heading: 'Ce que le jeu ne fait pas',
          text: 'Pas de compte, rien à acheter, pas de minuteur qui oblige à revenir. Les parties restent sur l’appareil.',
          link: { href: '/fr/parents/', label: 'Lire la page pour les parents' },
        },
        {
          heading: 'Nous écrire',
          text: `Une question, une idée ? ${CONTACT_EMAIL}. N’écris pas le prénom de ton enfant dans ton premier message.`,
        },
      ],
    },
    {
      key: 'story',
      lang: 'en',
      path: '/en/story/',
      title: 'The story of the game — Snake Attack TD',
      description: `A ${story.age}-year-old child drew this game on paper. His rules, allies and snakes became a free game, built as a family.`,
      heading: 'A game born on a sheet of paper.',
      lead: `A ${story.age}-year-old child drew this game in felt pen: the snakes’ den, the paths and the camp to defend. We built it as a family, keeping his rules.`,
      figure: {
        ...figure,
        alt: 'The original drawing of the game, in felt pen, on a large sheet.',
        caption: 'The original drawing.',
      },
      blocks: [
        {
          heading: 'His rules',
          text: 'Snakes come in waves from their den, on the left. Your allies defend the camp, on the right, on their own: you do not move them. You buy them with the coins won in battle. Eggs sometimes hatch, a three-headed king comes at the end, and a fallen ally does not come back.',
        },
        {
          heading: 'His ideas since',
          text: 'He keeps inventing: King Snake, the Ninja Snake that teleports, the Grasshopper Snake that leaps over your allies, the Spinosaurus that swims. Each idea is tried, then added when it makes the game more fun.',
          link: { href: '/en/updates/', label: 'See the updates' },
        },
        {
          heading: 'What the game does not do',
          text: 'No account, nothing to buy, no timer that makes you come back. Games stay on the device.',
          link: { href: '/en/parents/', label: 'Read the page for parents' },
        },
        {
          heading: 'Write to us',
          text: `A question, an idea? ${CONTACT_EMAIL}. Please leave your child’s name out of your first message.`,
        },
      ],
    },
  ];
}

function playCountries(language: DiscoveryPage['lang']): string {
  const names = new Intl.DisplayNames(language, { type: 'region' });
  return new Intl.ListFormat(language, { type: 'disjunction' }).format(
    PLAY_COUNTRIES.map((code) => names.of(code) ?? code),
  );
}

/** Two Google destinations, no form, nothing collected here. */
function testPages(test: AndroidTest): DiscoveryPage[] {
  const groupName = new URL(test.group).pathname.match(/\/g\/([^/]+)/)?.[1] ?? test.group;
  return [
    {
      key: 'test',
      lang: 'fr',
      path: '/fr/tester-android/',
      title: 'Tester l’application Android — Snake Attack TD',
      description:
        'Rejoins le groupe Google, puis accepte le test sur Google Play pour installer gratuitement Snake Attack TD sur Android.',
      heading: 'Teste le jeu sur Android',
      renameNotice:
        'La Conquête des Serpents s’appelle maintenant Snake Attack TD. C’est le même jeu !',
      lead: `Le jeu est gratuit. Pour ce test fermé, reste inscrit au moins ${PLAY_TEST_DAYS} jours. Le jeu n’apparaît pas dans la recherche du Play Store.`,
      preparation: `Depuis Facebook ou Instagram, ouvre cette page dans Chrome. Il te faut Android ${PLAY_MIN_ANDROID} ou plus récent et un compte adulte enregistré sur Google Play (${playCountries('fr')}).`,
      blocks: [
        {
          heading: '1. Rejoins le groupe Google',
          text: 'Si besoin, touche « Connexion ». Utilise le compte Google de ton Play Store. Touche « Rejoindre le groupe » et confirme. Reviens ici pour l’étape 2.',
          link: {
            href: test.group,
            label: 'Ouvrir le groupe (nouvel onglet)',
            button: true,
            newTab: {
              summary: 'Rien ne s’ouvre ou mauvais compte ?',
              sameTabLabel: 'Ouvrir le groupe dans cet onglet',
              returnTip:
                'Une fois membre, utilise le bouton Retour de ton navigateur pour revenir ici.',
              accountTip: `Dans Google Groupes, touche ta photo ou ton initiale et choisis le compte du Play Store. Si « Mes groupes » apparaît, reste dans cet onglet. Dans la recherche, choisis « Tous les groupes et messages » et cherche ${groupName}. Ouvre le groupe du jeu, puis « À propos ».`,
            },
          },
          hint: 'Tu vois « Quitter le groupe » ? Ce compte est déjà membre. Garde ton adhésion et passe à l’étape 2.',
        },
        {
          heading: '2. Accepte le test et installe le jeu',
          text: 'Le groupe seul ne suffit pas. Sur la page du test, touche ta photo ou ton initiale pour vérifier le compte. Choisis celui du Play Store, puis « Devenir testeur » ou « Become a tester ».',
          beforeLink:
            '« You are a tester » ? Tu es inscrit. Touche le lien « download it on Google Play », puis « Installer ».',
          link: { href: test.optIn, label: 'Ouvrir le test Google Play', button: true },
          hint: 'Jeu introuvable ? Vérifie que le groupe, la page du test et le Play Store utilisent le même compte. Si tu viens de rejoindre le groupe, réessaie un peu plus tard.',
        },
        {
          heading: 'Tu préfères jouer sur le site ?',
          text: 'Si ton appareil ou ton pays Google Play ne permet pas le test, tu peux jouer dans le navigateur sur Android, iPhone ou ordinateur. Ton enfant peut jouer sans compte de jeu.',
          link: { href: '/', label: 'Jouer sur le site' },
        },
        {
          heading: `Reste inscrit ${PLAY_TEST_DAYS} jours`,
          text: `Google demande au moins ${PLAY_TESTERS} testeurs inscrits pendant ${PLAY_TEST_DAYS} jours de suite. Garde le jeu installé et joue quelques fois par semaine pour nous aider à l’améliorer.`,
        },
        {
          heading: 'Un souci, un avis ?',
          text: `Depuis Facebook ou Instagram, copie l’adresse de cette page dans Chrome si rien ne s’ouvre. Si ça bloque encore, indique l’étape et le message affiché à ${CONTACT_EMAIL}. Garde le prénom de ton enfant et tes codes de connexion pour toi.`,
          link: { href: `mailto:${CONTACT_EMAIL}`, label: 'Nous écrire' },
        },
        {
          heading: 'Tes données',
          text: 'Le parent qui publie le jeu, zyclope, voit ton adresse pour gérer le test et répondre à tes retours. Seuls les responsables du groupe voient la liste des membres et les conversations. Tu peux quitter le groupe quand tu veux. Il sera supprimé après la sortie de l’application.',
          link: { href: `/${PRIVACY_FOLDER}/`, label: 'Lire la politique de confidentialité' },
        },
      ],
    },
    {
      key: 'test',
      lang: 'en',
      path: '/en/test-android/',
      title: 'Test the Android app — Snake Attack TD',
      description:
        'Join the Google group, then accept the Google Play invitation to install Snake Attack TD for free on Android.',
      heading: 'Test the game on Android',
      renameNotice: 'La Conquête des Serpents is now called Snake Attack TD. It’s the same game!',
      lead: `The game is free. For this closed test, stay signed up for at least ${PLAY_TEST_DAYS} days. The game won’t appear in Play Store search results.`,
      preparation: `Coming from Facebook or Instagram? Open this page in Chrome. You’ll need Android ${PLAY_MIN_ANDROID} or later and an adult’s Google Play account registered in ${playCountries('en')}.`,
      blocks: [
        {
          heading: '1. Join the Google group',
          text: 'Tap “Sign in” if needed. Choose your Play Store account. Tap “Join group” and confirm. Come back here for step 2.',
          link: {
            href: test.group,
            label: 'Open the group (new tab)',
            button: true,
            newTab: {
              summary: 'Nothing opens or wrong account?',
              sameTabLabel: 'Open the group in this tab',
              returnTip: 'After joining, use your browser’s Back button to come back here.',
              accountTip: `In Google Groups, tap your photo or initial and choose your Play Store account. If you see “My groups”, stay in that tab. In the search menu, choose “All groups and messages” and search for ${groupName}. Open the game’s group, then “About”.`,
            },
          },
          hint: 'See “Leave group”? This account is already a member. Stay in the group and go to step 2.',
        },
        {
          heading: '2. Join the test and install the game',
          text: 'Joining the group is only the first step. On the test page, tap your photo or initial to check your account. Choose your Play Store account, then tap “Become a tester”.',
          beforeLink:
            'See “You are a tester”? You’re in. Tap “download it on Google Play”, then “Install”.',
          link: { href: test.optIn, label: 'Open the Google Play test', button: true },
          hint: 'Can’t find the game? Check that Google Groups, the test page and the Play Store all show the same account. If you just joined the group, try again later.',
        },
        {
          heading: 'Prefer to play on the website?',
          text: 'If your device or Google Play country isn’t eligible for the test, you can play in your browser on Android, iPhone or a computer. Your child can play without a game account.',
          link: { href: '/', label: 'Play on the website' },
        },
        {
          heading: `Stay in the test for ${PLAY_TEST_DAYS} days`,
          text: `Google requires at least ${PLAY_TESTERS} testers to stay signed up for ${PLAY_TEST_DAYS} days in a row. Keep the game installed and play a few times a week to help us improve it.`,
        },
        {
          heading: 'Stuck, or any feedback?',
          text: `If nothing opens in Facebook or Instagram, copy this page’s address into Chrome. If you still need help, email ${CONTACT_EMAIL} with the step and the message you see. Keep your child’s name and your sign-in codes private.`,
          link: { href: `mailto:${CONTACT_EMAIL}`, label: 'Write to us' },
        },
        {
          heading: 'Your data',
          text: 'The parent who publishes the game, zyclope, can see your email to manage the test and respond to feedback. Only group owners and managers can view the member list and conversations. You can leave at any time. The group will be deleted after release.',
          link: { href: `/${PRIVACY_FOLDER}/#en`, label: 'Read the privacy policy' },
        },
      ],
    },
  ];
}

/**
 * The public pages for these features: the five of each language, the story after the home
 * page once the parent has given the drawing and the age, the Android test last once its two
 * links exist.
 */
export function discoveryPages(features: SiteFeatures): readonly DiscoveryPage[] {
  const story = features.story ? storyPages(features.story) : [];
  const test = features.androidTest ? testPages(features.androidTest) : [];
  const pages = BASE_PAGES.map((page) => {
    const testPage = page.key === 'parents' && test.find((item) => item.lang === page.lang);
    if (!testPage) return page;
    const block =
      page.lang === 'fr'
        ? {
            heading: 'Participer au test Android',
            text: 'L’application est proposée sur Google Play dans le cadre d’un test fermé. La page du test explique comment rejoindre le groupe et demander l’accès.',
            link: { href: testPage.path, label: 'Voir comment tester sur Android' },
          }
        : {
            heading: 'Take part in the Android test',
            text: 'The app is available on Google Play through a closed test. The test page explains how to join the group and request access.',
            link: { href: testPage.path, label: 'See how to test on Android' },
          };
    return { ...page, blocks: [...page.blocks, block] };
  });
  return [
    ...pages.filter((p) => p.key === 'home'),
    ...story,
    ...pages.filter((p) => p.key !== 'home'),
    ...test,
  ];
}
/** What the website publishes today: the values of `deploy/siteFeatures.ts`. */
export const SITE_FEATURES = siteFeatures();
export const DISCOVERY_PAGES = discoveryPages(SITE_FEATURES);
