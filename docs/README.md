# Documents du projet

Commence par [le plan actuel](PLAN-ACTUEL.md) pour la version réellement publiée,
les fonctionnalités disponibles, les travaux ouverts et leur ordre. Le [backlog](BACKLOG.md)
détaille chaque tâche ouverte, son responsable et son critère de fin. Les
procédures ci-dessous servent au travail quotidien. Les bilans et décisions
datées gardent les preuves et le contexte de chaque lot.

| Besoin                                                               | Document                                                                                               |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Comprendre le projet et ce que le jeu doit préserver                 | [Conception et direction artistique](../GAME_DESIGN.md) · [Instructions de contribution](../AGENTS.md) |
| Comprendre le moteur, les écrans, les données et les builds          | [Architecture](ARCHITECTURE.md)                                                                        |
| Relire les noms, annonces et règles des défis                        | [Caprices](CAPRICES.md)                                                                                |
| Retrouver les règles mesurées et validées de chaque révision         | [Équilibrage](equilibrage/)                                                                            |
| Préparer les quatre créations de la 0.45.0                           | [Cadrage](CADRAGE-0.45.0.md)                                                                           |
| Accueillir beaucoup de nouveaux serpents, mode survivor              | [Conseil du 31 décembre](CONSEIL-SERPENTS-2026-12-31.md)                                               |
| Compiler et qualifier Android                                        | [Guide Android](ANDROID.md)                                                                            |
| Publier le site, vérifier les fichiers publics ou revenir en arrière | [Guide du site](SITE.md)                                                                               |
| Préparer un passage dans Google Play                                 | [Dossier Play](publication/README.md)                                                                  |
| Produire les Shorts et suivre la communication                       | [Plan de communication](publication/COMMUNICATION.md)                                                  |
| Retrouver les preuves de la version et les recherches passées        | [Bilans et archives](archive/README.md)                                                                |

### Ressources et licences

- [Ressources graphiques et provenance](resources-2026-11/PROVENANCE.md) ·
  [Icône Android](../resources/android-icon/README.md)
- [Licences des sons](AUDIO-LICENCES.md) · [Mentions des composants tiers](../THIRD_PARTY_NOTICES.md)
- [Audit d’origine et pièces fournies](audit-source-2026-11/README.md)

### Où ranger un document

- La racine de `docs/` garde les références vivantes et les décisions que le code cite.
- `equilibrage/` garde un bilan par révision des règles.
- `archive/` garde les bilans, audits et plans terminés, avec les lots de novembre dans
  `archive/lots-2026-11/`.
- `npm test` refuse un lien relatif cassé dans `docs/` ou à la racine du dépôt.
