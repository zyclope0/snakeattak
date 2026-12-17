# Serpent zombie — fiche de conception

État : validée par le parent le 17 décembre 2026.

## Intention

Nouvelle idée du créateur. Ses mots, à garder tels quels dans l’annonce du jeu :

> Il y a un nouveau serpent zombie qui transforme nos alliés. C’est trop fun.

Nom : **Serpent zombie**. Le parent trouve aussi le jeu devenu très facile et accepte un peu
plus de difficulté. Réussi : le créateur reconnaît son dessin et sa règle, un enfant comprend
pourquoi son allié s’est transformé et sait quoi faire.

À éviter : une transformation qui semble injuste ou inexpliquée, une vague qui s’emballe, du
sang ou un serpent qui fait vraiment peur.

## Décidé avec le parent le 17 décembre 2026

1. Le serpent zombie mord un allié : l’allié est « mordu » jusqu’à la fin de la vague.
2. Un allié mordu qui meurt, quel que soit le serpent qui l’achève, a **50 %** de chance de se
   relever en serpent zombie.
3. Un soin de médecin ou d’infirmier guérit la morsure. Une nouvelle morsure la remet.
4. Un allié transformé ne contamine pas les autres.
5. Le héros ne se transforme jamais.
6. Chaque allié garde son rôle :

| Allié                                                                | Serpent, version zombie |
| -------------------------------------------------------------------- | ----------------------- |
| Archer, bébé dragon                                                  | Cracheur                |
| Ninja                                                                | Serpent ninja           |
| Vélociraptor, cavalier                                               | Vif                     |
| Bouclier, chevalier, mutant roc, tricératops, stégosaure             | Carapace                |
| Batteur, chevalier à deux têtes, petit dinosaure, T. rex, spinosaure | Grands crocs            |
| Tank                                                                 | Serpent à rouages       |
| Mutant élastique                                                     | Serpent à ressort       |
| Médecin, infirmier                                                   | Serpent soigneur        |
| Massue                                                               | Serpent simple          |

7. Modes : Aventure classique et sans fin. Missions, caprices, défis et Expédition ne changent pas.
8. Dessins : le Serpent zombie est dessiné avec Magnific ; les neuf autres sont adaptés des
   images actuelles. Coût exact et envoi du dessin de l’enfant à Magnific : accord séparé.
9. Ensuite, dans un lot à part : les niveaux de difficulté (backlog 7.3), qui devront aussi
   durcir le sans-fin après le premier roi.

## Approches examinées

- **Zombie seul** : le plus court ; un bon joueur gagne encore environ 85 % de ses parties.
- **Zombie, puis niveau Difficile au choix** : retenu par le parent ; les plus jeunes gardent un
  jeu accessible.
- **Zombie et serpents renforcés pour tous** : écarté ; avec 25 % de vie en plus, le joueur
  automatique « enfant » tombe à environ 50 % de victoires.

## Réglages proposés (choix de l’agent)

- Serpent zombie : vie ×1,5, vitesse ×0,75, morsure ×1,5 d’un serpent simple.
- Arrivée : un par vague dès la vague 5, deux dès la 8, trois dès la 10. Places, comptées comme
  `variantFor` : vagues 5, 6 et 7 : 5 ; vague 8 : 11 et 5 ; vague 9 : 15 et 8 ; vague 10 : 15, 14
  et 1 ; vague 11 : 16, 15 et 1 ; vague 12 : 19, 15 et 14. Ils remplacent des serpents simples,
  Vifs ou Carapaces, et quelques serpents à ressort aux vagues 10 et 11. Les nouveautés du
  créateur et les volants gardent leur place ; le zombie ne devient jamais volant.
- L’allié tombé reste au sol 2,5 secondes, puis le serpent se lève au même endroit et marche vers
  le cristal. La vague attend ce réveil avant de finir. S’il est tombé à moins de 60 unités du
  cristal (la marge du serpent ninja), dans la rivière ou sur un obstacle, le serpent se lève au
  point libre le plus proche de son chemin.
- L’annonce du créateur s’affiche en jeu, mot pour mot, quand un Serpent zombie arrive pour la
  première fois. Elle reste en français dans la version anglaise, comme les annonces de ses défis ;
  l’aperçu et l’index expliquent la règle dans chaque langue.
- Le serpent levé a la vie d’un serpent de sa classe dans cette vague et rapporte 12 pièces comme
  les autres.
- La palissade ne se transforme jamais.
- Un allié mordu porte un signe visible, qui ne repose pas seulement sur la couleur. Le soin
  l’efface.
- Les anciennes parties, sauvegardes et codes gardent leurs règles : révision d’équilibrage 10 et
  version 5 du sans-fin. Le tirage passe par `nextRandom(game)`, seulement à la mort d’un allié
  mordu. Rien n’est à sauvegarder en plus : le jeu n’enregistre pas pendant une vague et les
  morsures s’effacent à la fin.

### Le serpent soigneur

Aujourd’hui, ce serpent ne soigne que dans la cour du roi ; ailleurs, il marche sans mordre ni
soigner. Sa version zombie garde cette marche et rend 20 PV toutes les 3 secondes au serpent blessé
le plus proche, à 110 unités au plus. Il ne soigne jamais le roi ni sa cour. Entre 0, 20 et 35 PV,
les mesures ne changent pas : il garde le rôle du médecin sans peser sur la difficulté.

## Apparence

Dessin du créateur : `artifacts/zombie/` (hors Git). Tenu avec l’œil en haut, le serpent regarde
vers la gauche. À garder :

- long corps mince vert, qui fait un coude, queue pointue ;
- très grande gueule ouverte, pleine de dents noires en zigzag ;
- un gros œil rond qui dépasse au-dessus de la tête ;
- trois carrés rouges : sur la tête, sur le cou et près de la queue ;
- des traits noirs en zigzag, à la joue et au coude.

Proposition : les carrés rouges deviennent des pièces de pâte rouge collées et les zigzags des
coutures. Pâte à modeler craquelée et usée, sans sang. La figurine regarde vers la droite, comme
les planches actuelles ; le jeu la retourne. Repos et attaque.

Les neuf serpents adaptés reçoivent une pâte vert pâle et au moins une pièce rouge cousue : c’est
le signe commun des zombies. L’essai de couleur seul se fond dans l’herbe, il ne suffit pas.

## Mesures

Prototype jetable, moteur copié hors du dépôt, Aventure classique, 150 parties par case, réglages
ci-dessus, guérison comprise :

| Joueur automatique | Victoires sans zombie | Avec zombie |
| ------------------ | --------------------- | ----------- |
| Enfant             | 89 %                  | 85 %        |
| Parent             | 75 %                  | 60 %        |
| Expert             | 99 %                  | 85 %        |
| Fils               | 99 %                  | 99 %        |

Les premiers chiffres montrés au parent (86, 69, 84 et 98 %) venaient de places erronées aux
vagues 9 et 12 ; ceux-ci les remplacent.

Sans-fin, mêmes réglages, 48 parties par case, arrêt au troisième roi :

| Joueur automatique | Premier roi battu, sans → avec | Trois rois battus, sans → avec |
| ------------------ | ------------------------------ | ------------------------------ |
| Enfant             | 41 → 45 sur 48                 | 41 → 44 sur 48                 |
| Parent             | 37 → 35 sur 48                 | 31 → 30 sur 48                 |

Ces écarts restent dans le hasard des parties : le zombie ne change pas nettement le sans-fin.

Ce sont des robots : une partie du créateur reste nécessaire.

## Terminé quand

- Les mesures sont refaites sur le vrai moteur. Les réglages reviennent au parent si, par rapport à
  la révision 9, « enfant » perd plus de 8 points, « parent » ou « expert » plus de 20 en Aventure
  classique, ou si « enfant » bat le premier roi du sans-fin 15 points moins souvent.
- Les traces des anciennes révisions sont inchangées ; une partie et un code de la révision 10 se
  rejouent à l’identique.
- Des tests couvrent la morsure, la guérison, le tirage, chaque ligne du tableau, le héros, la
  palissade, l’absence de contagion et la fin de vague pendant un réveil.
- Le Serpent zombie figure dans l’annonce d’arrivée, l’aperçu des menaces et l’index, en français
  et en anglais.
- Allié mordu, réveil et zombies sont lisibles à 780×360, 812×375 et 1280×800.
- Le créateur reconnaît son serpent.

## Laissé au développeur

Forme du signe « mordu », sons (réutiliser les signaux existants), textes d’aide courts, organisation du code et des planches.
