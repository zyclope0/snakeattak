// Empreintes produites par le moteur de la 0.37.0 (commit 9558aff), avant le découpage de game.ts.
// Ne les régénère pas pour faire passer un test : une empreinte différente est une partie différente.
// 15 novembre 2026 : le roi s'appelle « King Snake » (nom donné par le fils). Les messages du
// moteur qui le nomment font partie de l'empreinte : trois parties classiques changent de
// hachage, sans rien d'autre (même issue, même vague, mêmes pièces, mêmes pas). Avec les
// trois anciens messages, toutes les empreintes d'avant repassent.
export const expectedTraces: Readonly<Record<string, string>> = Object.freeze({
  'classique r1': 'won w12 b100 g442 k200 s11655 ce7dadc68c0211af17e04fc7',
  'classique r2': 'won w12 b100 g460 k184 s13983 9b41755417b58e00d40b4a9d',
  // Third revision (15 November 2026): the same departure and player as r2. The eggs of the
  // waves that drag on cost 18 points of crystal and 37 seconds; the game is still won.
  'classique r3': 'won w12 b82 g391 k177 s15092 a85967571a3222d9018ae89a',
  // Fourth revision (16 November 2026): the same departure and player again. With the three
  // newcomers in the waves, this player falls before the king.
  'classique r4': 'lost w12 b0 g91 k164 s15221 77b7d6fecda87bab798652cd',
  'classique r5': 'lost w12 b0 g54 k158 s13535 c9fddf06f42f2d9db877e231',
  'classique r6': 'won w12 b55 g427 k190 s16337 e98658da611e0a45c19ce252',
  'classique r7': 'won w12 b100 g374 k186 s13301 168d4dbb07a00f7c5c821c25',
  // Ninth revision, recorded on 17 December 2026 and the same on the code before the tenth.
  'classique r9': 'won w12 b100 g627 k205 s12938 c4cebafda89d0e8a7c72ddb9',
  // Tenth revision: the same departure and player. With the zombie snake, this player falls.
  'classique r10': 'lost w12 b0 g167 k192 s11655 7f5bf05ebda3eb6407abbc59',
  // The levels (18 December 2026): the same departure, sturdier snakes.
  'classique r10 normal': 'lost w8 b0 g20 k88 s10674 a787d1bd355315e24a267ac7',
  'classique r10 difficile': 'lost w8 b0 g38 k82 s10386 0c623bbd22a8cbc3cd3ed7fb',
  // Eleventh revision (18 December 2026): every bitten ally gets up, the zombie is sturdier.
  'classique r11': 'lost w10 b0 g58 k144 s9250 51dbcd4f0450aaec46a81463',
  'classique r11 difficile': 'lost w7 b0 g50 k71 s8045 9162145cc01c11a39a6c8589',
  // Twelfth revision (22 December 2026): the rhinoceros snake. The hard game falls at wave 7,
  // before the first rhinoceros: the same trace as the eleventh.
  'classique r12': 'lost w12 b0 g91 k189 s14054 38440d89ebc5816a5db80597',
  'classique r12 difficile': 'lost w7 b0 g50 k71 s8045 9162145cc01c11a39a6c8589',
  // Thirteenth revision (1 January 2027): the Diplodocus and the poison, hypnotist and walking
  // snakes of the child.
  'classique r13': 'lost w11 b0 g98 k154 s11534 68655f1319e6b2c8a855392f',
  'classique r13 difficile': 'lost w6 b0 g62 k61 s7418 1b5dfc040fb511caeec3f009',
  'classique r7 spinosaure': 'lost w12 b0 g78 k165 s15996 f6cf23e0cc93e24fb9827f39',
  'classique sans règles tactiques': 'won w12 b100 g567 k200 s13873 3eeda8696186b90a12ead3ce',
  // The endless adventure, rules version 1 (26 November 2026, lot A of the council report):
  // the strength of the waves is a product, not `**`, whose last digit differed between
  // Node 22 and Node 24 (and so between phones). Three kings beaten, the game falls at the
  // fourth; the same fingerprint on both versions of Node.
  'sans fin v1': 'lost w12 rois3 b0 g120 k810 s60458 77182d93b01f41fd9d10af34',
  // Version 2 (28 November 2026, « OK r4 b »): rounds start from the fifth wave, the crystal
  // feels the kings. The same fingerprint on Node 22 and Node 24.
  'sans fin v2': 'lost w11 rois3 b0 g23 k871 s68491 369aa34ffdd4dcd1ea8a3d3e',
  // Version 5 (17 December 2026): the zombie snake of the tenth revision.
  'sans fin v5': 'lost w6 rois7 b0 g5481 k1705 s93114 ea92314ec1597b63c413fef0',
  // Version 6 (18 December 2026): the sturdier zombie snake of the eleventh revision.
  'sans fin v6': 'lost w12 rois0 b0 g37 k197 s16678 fe77aa4e2d495a2483fa0fd3',
  // Version 7 (22 December 2026): the rhinoceros snake of the twelfth revision.
  'sans fin v7': 'lost w11 rois0 b0 g32 k156 s13949 c6c2855118da8c4dc9431c77',
  // Version 8 (1 January 2027): the four creations of the thirteenth revision.
  'sans fin v8': 'lost w11 rois0 b0 g40 k155 s17049 9f642e31d40c6bc831169ee0',
  'mission refuge': 'won w3 b100 g323 k25 s1838 ba997879695c6fcf0aa1a91d',
  'défi refuge-moyen r2': 'won w3 b100 g401 k44 s2568 bc0c8fb2412a1402f1b8aae1',
  'défi refuge-createur-moyen r1': 'won w3 b100 g313 k25 s3276 27780a3d968e5a7921f42b10',
  'mission trois-ponts': 'won w3 b100 g344 k31 s2579 4f726e055353dc269382470b',
  'défi trois-ponts-grand r1': 'lost w3 b0 g8 k19 s3022 8573506586257c9d3bcdd7a1',
  'défi trois-ponts-createur-grand r2': 'lost w2 b0 g6 k5 s1545 cce7e58fa7cdf336f13ebc16',
  'mission course': 'won w3 b100 g280 k37 s2478 58966af3a51e0ef587389490',
  'défi course-petit r2': 'won w3 b100 g370 k37 s2032 4691a0fa1a8d48692c1415ff',
  'défi course-createur-petit r1': 'won w3 b100 g635 k37 s2603 c78523acf1038675052e6ae6',
  'mission coquilles': 'won w3 b100 g436 k43 s3113 00ff678ee11aa8710a4289be',
  'défi coquilles-moyen r1': 'won w3 b100 g257 k71 s3931 040d0789b9a5df4919167665',
  'défi coquilles-createur-moyen r2': 'won w3 b100 g284 k42 s4170 c9936ad4725a23d1d19e0588',
  'mission sonnette': 'won w3 b78 g347 k39 s3422 0a9604b47cb2f956311f4193',
  'défi sonnette-grand r2': 'won w3 b94 g278 k37 s3412 4673ae7ecd7b276ef816415e',
  'défi sonnette-createur-grand r1': 'won w3 b55 g315 k38 s3143 8614390bf38d95c4d2bca622',
  'mission carrefour': 'won w4 b55 g359 k58 s5192 9ba78a2231c41bee638ef70e',
  'défi carrefour-petit r1': 'won w4 b100 g372 k62 s5114 eed991e24b2d009f9126136c',
  'défi carrefour-createur-petit r2': 'won w4 b100 g801 k64 s4553 9565c5d568586826fc40990f',
  // Second path rules (21 November 2026): the same departures of the second balance revision,
  // played by the same player. A walker no longer plans across a rock, so an ally no longer
  // stands against one. Produced when these rules were written; the lines above did not move.
  'mission refuge chemins 2': 'won w3 b100 g323 k25 s1838 3eb8d8979f0f21699a32a26c',
  'défi refuge-moyen chemins 2': 'won w3 b100 g401 k44 s2568 50c329052c9645a1f883ec7f',
  'mission trois-ponts chemins 2': 'won w3 b100 g349 k31 s2595 92b1ac76b97fdc7b4b8512e5',
  'défi trois-ponts-createur-grand chemins 2': 'lost w2 b0 g6 k5 s1545 1210f806ae7781d42cc38123',
  'mission course chemins 2': 'won w3 b100 g280 k37 s2478 237966852449908d3b611f38',
  'défi course-petit chemins 2': 'won w3 b100 g370 k37 s2032 c5ad58c37fc785e5f37fd334',
  'mission coquilles chemins 2': 'won w3 b100 g421 k43 s3290 655a64d76c5cde4ad28a50ff',
  'défi coquilles-createur-moyen chemins 2': 'won w3 b100 g284 k42 s4170 76bf9e76eeb2a8529b3ea2e4',
  'mission sonnette chemins 2': 'won w3 b78 g347 k39 s3422 02b510e0c73c0934f4c12925',
  'défi sonnette-grand chemins 2': 'won w3 b55 g311 k36 s3445 3ddf2745c50f799092f4d046',
  'mission carrefour chemins 2': 'won w4 b28 g330 k56 s4764 8be0e24b9664619a8982eff5',
  'défi carrefour-createur-petit chemins 2': 'won w4 b100 g801 k64 s4553 87c70698126e5029acfcd37e',
  // New departures of the missions with the fourth path rules, where the rhinoceros comes in
  // the last wave and the zombie in the one before (22 December 2026). The lines above did not
  // move.
  'mission refuge rhinocéros et zombie': 'won w3 b100 g233 k25 s2537 8506631ada6f3c4c72f53b8f',
  'mission trois-ponts rhinocéros et zombie': 'won w3 b100 g349 k31 s2580 bfce4f119f265b90673e3ce7',
  'mission course rhinocéros et zombie': 'won w3 b100 g264 k39 s2850 b1334c2e80da0d956b78692a',
  'mission coquilles rhinocéros et zombie': 'won w3 b100 g311 k43 s2733 6df9d869de092a5c3c73eeda',
  'mission sonnette rhinocéros et zombie': 'won w3 b100 g309 k45 s3170 c684e428548fa52c392c4a58',
  'mission carrefour rhinocéros et zombie': 'won w4 b96 g328 k60 s5549 19764974006e42ba8f195aff',
});
