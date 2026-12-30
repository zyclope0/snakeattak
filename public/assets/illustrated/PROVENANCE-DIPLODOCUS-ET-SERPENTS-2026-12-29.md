# Provenance : le Diplodocus et trois serpents (29 décembre 2026)

- **Personnages** : le Diplodocus allié, le serpent poison, le serpent hypnotiseur et le serpent
  marcheur. Les trois serpents viennent des dessins du créateur, le Diplodocus d’une figurine
  familiale au foulard. Les photos et les dessins restent hors du dépôt.
- **Images** : deux poses par personnage (repos et action), générées ensemble avec ImageGen, l’outil
  intégré à Codex, le 29 décembre 2026. Aucun crédit Magnific utilisé. L’œil de l’hypnotiseur a
  été agrandi dans une seconde passe pour rester lisible sur téléphone.
- **Interprétations à confirmer avec le créateur** : le nombre et la forme des pics noirs, la
  spirale agrandie, les deux paires de pattes à trois doigts et les gestes d’action.
- **Assemblage** : `python scripts/assemble-four-creations.py <dossier des huit PNG> src/assets/illustrated`
  écrit `diplodocus-serpents.webp` et `diplodocus-serpents-attack.webp` (1 024 px, cases de 512 px,
  dans l’ordre des personnages ci-dessus). Il efface un voile presque transparent laissé autour des figures par le
  générateur. Les PNG et les demandes complètes au générateur sont conservés chez le parent.
- **Orientation** : le Diplodocus regarde à gauche, comme les autres alliés. Les serpents
  regardent à droite.
- **Usage** : la planche est déclarée dans `src/art.ts`, mais aucun personnage ne l’emploie encore.
