# Thème de Noël du site — King Snake en bonnets, 13 décembre 2026

Fichiers : `src/assets/illustrated/serpents-roi-volant-noel.webp` (repos) et
`serpents-roi-volant-attack-noel.webp` (attaque). Copies des planches du 26 novembre
(`PROVENANCE-ROI-VOLANT-2026-11-26.md`) avec un bonnet de Noël sur chacune des trois têtes ;
la couronne de la tête du milieu est cachée dessous. King Snake est réduit à 93 % autour de ses pieds, qui restent sur leur ombre, pour que le bonnet du milieu tienne sous le bord de la case. La case 0 (serpent volant) ne change pas.
L’accueil reçoit de même `src/assets/home/clairiere-antre-noel.webp`, posé par
`styles/21-noel.css` ; la petite icône `menu-classique.webp` de l’expédition reste couronnée.

**Les planches d'origine ne sont pas modifiées.** Le site affiche les copies tant que
`CHRISTMAS` vaut vrai dans `src/art.ts` ; l'application Android garde les originales.
Après les fêtes : `CHRISTMAS = false` (ou retirer les deux imports), retirer la classe `noel`
de `src/main.ts` et l’import de `styles/21-noel.css` dans `src/style.css`. La neige s’arrête avec « Effets légers » (classe `effets-legers`, `src/ui/visualSettings.ts`) et ne s’affiche pas si le système demande moins d’animations.

## Comment

Demande du parent le 13 décembre 2026 (« le boss final en bonnet de Noël », bonnets sur les
trois têtes, dépense Magnific validée). Compte Magnific Premium, projet Personal,
`images_generate` en mode auto, fond transparent, deux variantes, 270 crédits en tout.
Retenue : la première. Invite : « A single Christmas Santa hat made of modelling clay
(plasticine), handmade claymation style, red with a white fluffy rim and a white pompom,
slightly floppy tip bending to the side, soft studio lighting, seen from the front, isolated,
no background ».

Le bonnet retenu, réduit à 512 px, est `scripts/noel/bonnet.webp`. `scripts/noel/bonnets.py`
coupe son halo, le pose sur les têtes et écrit les deux copies :
`python scripts/noel/bonnets.py scripts/noel/bonnet.webp`.
