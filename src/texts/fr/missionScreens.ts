import { MISSION_COUNT, STAR_MAX } from '../../gameConstants.ts';

export const clipboardUnavailable = 'clipboard unavailable';
export const codeCopie = 'Code copié.';
export const leDepartAChangeCopieSonNouveauCode = 'Le départ a changé ; copie son nouveau code.';
export const codeSelectionneCopieLeAvecLeMenuDe =
  'Code sélectionné : copie-le avec le menu de ton appareil.';
export const ceCodeUtiliseUneAutreVersionDes =
  'Ce code utilise une autre version des règles. Vérifie la version du jeu.';
export const codeIncompletOuIncorrectVerifieLes =
  'Code incomplet ou incorrect. Vérifie les lettres et les chiffres.';
export const cetteMissionEstEncoreVerrouillee =
  'Cette mission est encore verrouillée. Termine d’abord la précédente.';
export const jouerUnCaprice = 'Jouer un caprice';
export const jouer = 'Jouer';
export const prochaineMissionN = 'Prochaine mission : {0}';
export const rejouerLaMissionN = 'Rejouer la mission : {0}';
export const rejouer = 'Rejouer';
export const preparer = 'Préparer';
export const preparerEncore = 'Préparer encore';
export const n18Etoiles = `{0} / ${MISSION_COUNT * STAR_MAX} étoiles`;
/** The same count without its word, on the plaque of the missions (the star is drawn). */
export const nSur18 = `{0} / ${MISSION_COUNT * STAR_MAX}`;
export const detours = 'Détours';
export const meandres = 'Méandres';
export const carrefour = 'Carrefour';
export const arriveesRegulieres = 'Les serpents arrivent l’un après l’autre';
export const petitsGroupesRapides = 'Petits groupes rapides';
export const avanceesGroupees = 'Avancées groupées';
export const eclosionsDecalees = 'Les œufs éclosent l’un après l’autre';
export const couveeGroupee = 'Couvée groupée';
export const nPiecesNVaguesNouveauxAllies = '{0} pièces · {1} vagues · nouveaux alliés';
export const verrouilleeTermineLaPrecedente = 'Verrouillée · termine la précédente';
export const termineeRejouer = 'Terminée · rejouer';
export const prochaineMission = 'Prochaine mission';
export const missionOuverte = 'Mission ouverte';
export const nEtoileNSur3 = `{0} étoile{1} sur ${STAR_MAX}`;
export const nNVagues = '{0} · {1} vagues';
export const capriceReussi = 'Caprice réussi !';
export const missionReussieN = 'Mission réussie ! {0}';
export const lesSixMissionsSontTermineesRejoue =
  'Les six missions sont terminées. Rejoue-les autrement !';
export const prochaineMissionDisponibleSurLa = 'Prochaine mission disponible sur la carte.';
/** After a mission won, how to earn one more star: the lowest the crystal went, then the aim. */
export const tonCristalEstDescenduAN =
  'Cristal descendu à {0}\u00a0%. Garde-le à {2}\u00a0% ou plus pour {1}\u00a0étoiles.';
export const lesSixMissionsSontTermineesPourNEtoiles =
  'Six missions terminées ! Pour {0}\u00a0étoiles, garde ton cristal à {1}\u00a0% ou plus.';
/** On the Missions page, the button that goes back to the mission under way. */
export const reprendreNVagueN = 'Reprendre\u00a0: {0}, vague\u00a0{1}';
export const tesAllies = 'Tes alliés';
export const resume = 'Résumé';
export const caprices = 'Caprices';
export const copains = 'Copains';
export const reperage = 'Dangers';
export const options = 'Options';
export const carnetDeCetteNouvellePartie = 'Carnet de cette nouvelle partie';
export const troisVoiesVisiblesPremiereVagueN =
  'Trois voies visibles. Première vague : {0}. Antres à gauche, cristal à droite.';
/** Between the names of two lanes: « Haut et Bas ». */
export const et = ' et ';
export const nAutresN = '{0} autres {1}';
export const desVolantsArriverontDansCette =
  'Des volants arriveront dans cette mission : prévois des archers, un dragon ou un tank.';
export const desVolantsArriverontDansCette2 = 'Des volants arriveront dans cette mission.';
export const desVolantsArriverontDansCette3 =
  'Des volants arriveront dans cette mission : alliés possibles, {0}.';
export const invalidPreparationFriendChoice = 'Invalid preparation friend choice';
/** The preparation of a mission could not load (a web page that lost its network). */
export const missionsIndisponibles =
  'Missions indisponibles. Recharge la page quand la connexion revient.';
