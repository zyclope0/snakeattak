# Conseil du 31 décembre 2026 : accueillir beaucoup de serpents

Analyse demandée par le parent. **Rien n’est décidé ni codé.** Quatre rôles indépendants :
équilibrage, lisibilité et fidélité, mode survivor, technique. Aucun avis d’enfant n’a été recueilli.
Scripts et parties brutes : `artifacts/conseil-serpents-2026-12-31/`, hors Git.

## Constat

Les vagues 1 à 4 montrent 1 à 3 sortes de serpents, les vagues 8 à 12 en montrent 11 à 13. Les
vagues 8, 10, 11 et 12 n’ont plus de place simple ([tableau](CADRAGE-0.45.0.md#la-place-dans-les-vagues)).

## Recommandation

1. **Garder 12 vagues et le même nombre de serpents**, avec des places d’invités : une par vague de
   4 à 7, deux par vague de 8 à 12. Jusqu’à quatre nouveaux, tous viennent à chaque partie.
   Ensuite, la graine en choisit quatre et le dernier créé est toujours là.
2. **Une première rencontre fixe et tôt** pour chaque création, un seul nouveau par vague.
3. **Vagues à thème du sans-fin** ensuite ([backlog 7.5](BACKLOG.md)), où une création est la vedette.
4. **Mode survivor : sujet séparé.** Un prototype jetable après la 0.45.0, avant tout engagement.

Les places d’invités retirent, dans la version mesurée, un parapluie par vague de 8 à 12, un vif en
vague 9 et un zombie aux vagues 8, 10, 11 et 12. Le parent a validé la fréquence des zombies : son
accord est nécessaire. Prendre des ressorts là où ils sont en double (vagues 9 et 10) n’est pas mesuré.

## Mesures

Vrai moteur, révision 12, 100 graines pour quatre joueurs simulés : enfant, parent et expert en
Facile, fils en Normal. Écart de victoires sur 400 parties par option, à ±5 ou 6 points. Les nouveaux
sont des **doublures** prises parmi les serpents existants : ces chiffres comparent des façons de les
placer, pas les vrais pouvoirs.

| Option                             | Nouveaux | Écart de victoires | Combat, minutes |
| ---------------------------------- | -------: | -----------------: | --------------: |
| Aujourd’hui                        |        0 |                  0 |       7,0 à 7,7 |
| Plus tôt                           |        3 |                 −5 |       7,1 à 7,5 |
| Invités                            |        3 |                 +8 |       6,9 à 7,5 |
| Invités                            |       10 |                 −9 |       7,2 à 7,7 |
| Invités, doublures fortes (zombie) |        3 |                −18 |       7,2 à 8,0 |
| Vagues plus grosses                |        3 |                −11 |       7,3 à 8,4 |
| Vagues plus grosses                |        8 |                 −8 |       8,8 à 9,5 |
| 15 vagues, 3 intercalées           |        3 |                +18 |       8,4 à 9,2 |
| 15 vagues, 3 plus dures à la fin   |        2 |                −11 |       9,1 à 9,9 |
| Tirage de toute la troupe spéciale |       10 |                +10 |       6,9 à 7,3 |

- Le pouvoir compte plus que la place : mesurer chaque vrai serpent seul.
- Tirer toute la troupe rend les parties inégales : 45 % de victoires avec le zombie, 68 % sans.
- Quinze vagues n’offrent que trois ou quatre places de plus et touchent sauvegardes, étoiles,
  cadeaux et records. En changeant seulement les constantes, 89 tests échouent.
- Moteur seul, sur PC : 0,44 à 0,47 ms par pas (p95) à 40 serpents, 1,16 à 1,36 à 150. L’affichage sur
  téléphone n’est pas mesuré.

**Désaccord non tranché.** Le rôle lisibilité voudrait au plus huit sortes par vague. Les places
d’invités gardent l’ancienne troupe et n’atteignent pas ce plafond. À observer avec un enfant.

## Mode survivor

Forme proposée : le héros se guide au doigt dans une arène, ses alliés le suivent et combattent seuls,
une carte à choisir sur trois à chaque niveau, environ cinq minutes, King Snake à la fin. Autre forme, plus
proche des règles : le camp assiégé, sans pilotage.

- Guider le héros est une **exception à « aucun ordre manuel de déplacement »** : accord du créateur et
  du parent nécessaire.
- Il ne libère aucune place dans l’aventure et ajoute un équilibrage à entretenir.
- Prototype : une page jetable, hors du jeu, 3 minutes, 4 serpents, 6 cartes, 25 serpents au plus, avec le
  choix héros guidé ou autonome. Continuer seulement si le créateur relance une partie de lui-même,
  comprend ce qui l’a touché, préfère guider le héros, et si l’image reste fluide sur son téléphone.
- S’inspirer des principes du genre seulement. Just Dying n’a pas été ouvert ni décompilé : les
  conditions de Steam l’interdisent sauf accord écrit ou exception légale.
