# Game design — Snake Attack TD

Le jeu s’appelle Snake Attack TD dans les deux langues depuis le 20 décembre 2026,
anciennement « La Conquête des Serpents » en français.

Référence stable des règles et de la direction approuvées. Le travail en cours et les
idées à décider sont dans [le plan actuel](docs/PLAN-ACTUEL.md), sans second backlog ici.
La [chronologie intégrale avant cette synthèse](https://github.com/zyclope0/snakeattak/blob/2f20f108328afcc0e95c54f8d8f35d5ca140e6f6/GAME_DESIGN.md)
conserve les demandes du créateur, les choix du parent et les réalisations successives.
Les valeurs et versions exécutables sont dans le code ; les mesures sont dans les bilans
référencés par [l’index documentaire](docs/README.md).

## Vision et boucle

Un tower defense familial accessible, chaleureux et expressif, inventé sur papier par un
enfant. L’antre des serpents est à gauche, le camp à défendre et son cristal à droite.
Préparer ses alliés → lancer une vague → les alliés combattent seuls → gagner des pièces
→ renforcer le camp → lancer la vague suivante.

Le départ comprend un héros avec épée et bouclier et deux combattants à massue. Le joueur
choisit ses recrutements et leur placement, utilise le miel, répare le cristal et peut
entraîner son héros. Les commandes doivent rester lisibles sur téléphone en paysage.

## Invariants approuvés

- Les soldats sont autonomes : aucun ordre manuel de déplacement. Ils cherchent leurs
  cibles et contournent les obstacles ; les ninjas sont particulièrement rapides.
- Les pièces gagnées en combattant permettent d’acheter alliés et défenses. Aucun achat
  payant, hasard payant, récompense de retour quotidien ni classement entre enfants.
- Un allié mort ne revient pas. Les soins agissent avant la mort ; une tête du roi tombée
  ne revient pas non plus.
- Au moins trois voies sont interconnectées. Les serpents peuvent changer de voie aux
  jonctions et privilégient progressivement les passages moins défendus.
- Des œufs éclosent et ajoutent des serpents. Leur présence, quantité et délai dépendent
  du mode et de la version de la partie.
- Bébés dragons, dinosaures et mutants sont des alliés. Pas de licornes.
- Le jeu et ses sauvegardes sont locaux, sans compte de jeu ni serveur de gameplay. La
  sauvegarde entre les vagues garde le dernier camp préparé, pas un combat en cours.
- Une nouvelle règle ou valeur ne réécrit pas une partie déjà commencée : anciens camps
  et codes restent lisibles et conservent leurs règles.

## Règles précises à préserver

Les cracheurs infligent un dégât direct unique par impact, sans poison périodique. Le
serpent à sonnette fait hésiter les alliés proches ; il ne les fait pas s’attaquer entre
eux. À sa mort, le cobra royal ordinaire retire exactement **2 PV à son tueur**, le mamba
noir exactement **3 PV à son tueur**. Le serpent rare reste rare, fragile et annoncé ; sa
morsure peut faire tomber une Massue d’un coup. Il dit **« KSSS »**, en majuscules.

Le serpent ninja esquive le premier coup en se téléportant une fois derrière l’allié qui
l’attaque, sans mot affiché. Le serpent sauterelle saute une fois derrière la ligne des
alliés de sa route, puis marche et attaque normalement vers le cristal. Le spinosaure
mord, frappe aussi autour de lui avec sa voile et peut nager pour attaquer sur un pont ;
la fréquence de cette nage reste limitée par son réglage approuvé. L’intention du
créateur est qu’il soit la meilleure unité du jeu ; son équilibrage reste mesuré.

Le serpent zombie mord comme les autres. Un allié qu’il a mordu et qui tombe dans la même
vague se relève en serpent de sa classe : un archer devient un cracheur. Un soin
efface la morsure ; le héros et la palissade ne se relèvent jamais. Depuis la révision 11
(souhait du créateur, 18 décembre 2026), le relèvement est certain et le zombie a 2,5 fois la vie
d’un serpent simple ; la révision 10 gardait une chance sur deux et une vie ×1,5.

Le serpent rhinocéros (idée du créateur, « On peut pas l’arrêter. ») a la vie d’un serpent
simple et marche à moitié de son pas. Une seule fois, il vise l’allié le mieux entouré à
180 de trajet au plus, sur sa voie ou la voisine ; une palissade seule ne le déclenche pas.
Il s’enroule une seconde, vulnérable, puis fonce cinq fois plus vite, invincible et
insensible au miel, à travers les palissades qu’il n’abîme pas. Son ovale de 140 × 56
frappe chaque allié une fois, 105 avant protections, et il s’arrête 40 plus loin, jamais à
moins de 60 du cristal. Ensuite il marche et mord comme un serpent simple. Depuis la
révision 12 (fréquence choisie par le parent, 22 décembre 2026), il vient une fois par
vague à partir de la vague 8 et deux fois aux vagues 11 et 12.

Les quatre créations suivantes du créateur viennent ensemble avec la révision 13 (règles
acceptées par le parent le 1er janvier 2027), en aventure classique et sans fin seulement :

- **Diplodocus** : allié lent aux gros dégâts, dès la vague 6. Son long cou touche aussi les
  serpents volants, moitié plus fort. Le spinosaure reste la meilleure unité.
- **Serpent poison** : l’allié mordu perd 4 PV toutes les 2 secondes, jusqu’à deux soins ou la
  fin de la vague. Le cracheur, lui, reste sans poison.
- **Serpent hypnotiseur** (« Écoute-moi ! ») : il tient un allié à la fois, qui attaque ses amis.
  Seule la chute du serpent, son arrivée au cristal ou la fin de la vague le libère. Les
  dinosaures, le tank et la palissade sont insensibles. Les alliés le visent en priorité.
- **Serpent marcheur** : deux fois plus rapide qu’un serpent simple, il coupe à travers le
  terrain vers la voie la moins gardée. Il se bat comme un serpent simple.

Ils prennent la place de zombies, de parapluies et d’un vif, sans allonger les vagues.

Dans les nouveaux départs de mission et des 36 défis (choix du parent, 22 décembre 2026),
le zombie vient dans l’avant-dernière vague et le rhinocéros dans la dernière, chacun à la
place d’un serpent simple, à défaut d’un vif puis d’une carapace, au plus près du milieu de
la vague ; le zombie y suit les règles de la révision 11. Les noms et annonces des défis ne
changent pas. Dans la Grande Expédition version 9, le rhinocéros vient au premier carrefour
de chaque tableau, le zombie au deuxième et les deux au troisième ; la première bataille et
le gardien gardent leurs vagues. Les départs plus anciens, leurs codes et leurs camps restent
sans ces serpents.

Les médecins et infirmiers ont un stock fini de bandages et retournent au fort se
ravitailler. Ils soignent mais ne bloquent pas le passage. Les serpents volants passent
au-dessus de la mêlée ; les alliés capables de les toucher sont définis par le catalogue.

**King Snake** est un cobra royal à trois têtes, avec capuchons ouverts et couronne sur la
tête du milieu. Il reste distinct du cobra royal ordinaire. Ses têtes ont des rôles de
contact, de tir et mixte ; ses protections sont finies et cassables, la mêlée les brise
mieux que les projectiles. Ses tirs sont annoncés au sol puis frappent une seule fois.
Sa garde et son soigneur à stock limité dépendent du mode et de sa version. Un cristal
sans vie fait perdre la partie. Si un roi atteint le cristal, la partie est perdue, même
avec une protection du cristal.

Un seul pot de miel par vague : **Attirer** agit au départ et aux jonctions sans
téléporter les serpents ni interrompre leur combat ; **Ralentir** freine ceux qui
traversent sa flaque. Le roi résiste davantage au miel. Les valeurs de durée et de
résistance sont versionnées avec les règles.

## Modes et progression

- **Missions** : six missions, chacune avec dix-huit configurations de terrain, d’attaque
  et de couvée. Un nouveau détachement et un budget propre à chaque mission ; survivants
  et blessures restent entre ses vagues. Les étoiles ouvrent la suite et les caprices,
  sans renforcer l’armée.
- **Aventure classique** : douze vagues en trois chapitres, jusqu’à King Snake. Après les
  vagues 4 et 8, un bonus au choix parmi trois offres déterministes et sauvegardées ; il
  est possible de continuer sans bonus.
- **Caprices** : deux rangées de trois défis par mission, ouverts après la victoire,
  puis à deux et trois étoiles. Les trente-six noms **et annonces** restent mot pour mot
  en français, même dans l’interface anglaise. Catalogue et compatibilité :
  [CAPRICES.md](docs/CAPRICES.md).
- **La Grande Expédition** : trois tableaux de cinq batailles, avec chemins et haltes.
  Le camp suit le joueur dans un tableau ; les morts ne reviennent pas. Chaque étape a
  son défi fixe. L’expédition remplace le voyage court, que les anciennes sauvegardes
  peuvent encore terminer.
- **L’aventure sans fin** s’ouvre après King Snake dans l’aventure classique. Ses rois,
  cadeaux et records personnels suivent les règles de la version commencée.
- **Classic Snake** est un combat distinct, découvert avec douze pommes trouvées en
  jouant, sans minuteur de retour. Il grandit en mangeant ; détruire ses anneaux le
  raccourcit. Quitter ou recharger ce combat ramène à l’accueil.

## Vocabulaire et interface

**Cristal** désigne la jauge endommagée par les serpents ; **camp** désigne le lieu de
placement. Garder **King Snake** et **Classic Snake** en français comme en anglais.
Tutoiement, phrases courtes et mots compréhensibles par un enfant. Les textes du jeu ont
leur source FR/EN dans `src/texts/` ; les noms et annonces du créateur font exception à
la traduction, pas à leur conservation exacte.

## Direction artistique

**Décision du parent — 8 novembre 2026 : l’icône Magnific retenue fait foi pour
la direction artistique de tout le projet.** Référence visuelle principale :
[original conservé](docs/resources-2026-11/assets/icone-source.png) et
[aperçu de l’icône intégrée](docs/captures-0.32.4/rounded-square.png).

Figurines et décors en **pâte à modeler et papier mâché** : volumes arrondis, matière
visible, relief et aspect fait main, chaleureux et expressif. Cette référence couvre
alliés, ennemis, terrains, constructions, accessoires, illustrations et interface.
Le rendu reste en 2D/2.5D, lisible en mouvement et sur téléphone ; la matière ne doit pas
brouiller les silhouettes, voies ou commandes. Préserver les repères fonctionnels :
contour rouge-orangé des ennemis et vert foncé des alliés.

L’accueil « la clairière », approuvé par le parent, donne la direction de l’habillage
modelé des menus. Les références antérieures de `public/references` restent conservées ;
leur présence ne vaut pas approbation automatique de leur style. Cette référence ne
lance ni refonte générale ni génération payante.

## Rôle du créateur et du parent

Le fils invente le jeu, ses règles, noms et annonces. Leur modification demande son
accord et celui du parent. Le développeur propose l’implémentation et les réglages ;
toute nouvelle valeur d’équilibrage est mesurée sur le vrai moteur, puis acceptée par
le parent et introduite dans une nouvelle révision. Les simulations ne remplacent pas
les essais des enfants. Toute dépense, notamment un nouveau dessin, demande l’accord
du parent. Les décisions et qualifications encore nécessaires restent dans le
[plan actuel](docs/PLAN-ACTUEL.md).
