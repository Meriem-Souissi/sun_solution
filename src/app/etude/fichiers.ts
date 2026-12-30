/* ------------------------------------------------------------------
   Les fichiers joints du formulaire d'étude : quels champs sont envoyés,
   et les limites vérifiées dès le choix des fichiers (sous le champ).

   Mêmes règles et mêmes messages que l'admin (sun-solution-admin : src/lib/documentsEtude.ts),
   qui revérifie tout. Ici, c'est pour le confort du client : il voit le problème
   tout de suite, avant d'attendre un long envoi.
------------------------------------------------------------------ */
import { FormState } from "@/types/etude";

const MO = 1024 * 1024;
const TAILLE_FICHIER_MAX = 5 * MO; // par fichier
const TAILLE_TOTALE_MAX = 40 * MO; // pour tous les fichiers envoyés
const NOMBRE_MAX = 5; // fichiers par champ…
const NOMBRE_MAX_FACTURES = 24; // …sauf les 12 dernières factures (recto et verso)

// Les 7 champs de fichiers du formulaire
export const CHAMPS_FICHIERS = [
  "aTitreFile",
  "aStegFile",
  "aAgriFile",
  "btCompteurFile",
  "btDisjoncteurFile",
  "mtFacturesFiles",
  "mtCourbeFile",
] as const;
export type ChampFichier = (typeof CHAMPS_FICHIERS)[number];

/**
 * Les champs de fichiers du projet choisi (ce sont les seuls envoyés).
 * Les fichiers choisis pour un autre projet, avant de changer d'avis, restent de côté.
 */
export function champsFichiersAttendus(formData: FormState): ChampFichier[] {
  const { projectType, clientType, tensionType } = formData;
  if (projectType === "autorisation") return ["aTitreFile", "aStegFile", "aAgriFile"];
  if (projectType !== "autoproduction") return []; // pompage : aucun fichier
  // Moyenne tension : seulement pour une raison sociale (une personne physique est en basse tension)
  if (clientType === "morale" && tensionType === "mt") {
    return formData.courbeCharge === "oui" ? ["mtFacturesFiles", "mtCourbeFile"] : ["mtFacturesFiles"];
  }
  return ["btCompteurFile", "btDisjoncteurFile"];
}

/** Les fichiers d'un champ (liste vide s'il n'y en a pas). */
export const fichiersDuChamp = (formData: FormState, champ: keyof FormState) =>
  (formData[champ] as File[] | null) ?? [];

// Nom raccourci pour les messages (comme l'admin)
const nomCourt = (nom: string) => (nom.length > 40 ? `${nom.slice(0, 37)}…` : nom);

/**
 * Trie les fichiers que le client vient de choisir pour un champ :
 * les bons sont gardés, les autres sont refusés avec un message (le premier refus est affiché).
 */
export function trierFichiers(
  champ: keyof FormState,
  choisis: File[],
  formData: FormState,
): { acceptes: File[]; erreur: string | null } {
  const max = champ === "mtFacturesFiles" ? NOMBRE_MAX_FACTURES : NOMBRE_MAX;
  let nombre = fichiersDuChamp(formData, champ).length;
  // Le total compte les fichiers qui seront envoyés (ceux du projet choisi)
  let total = champsFichiersAttendus(formData)
    .flatMap((c) => fichiersDuChamp(formData, c))
    .reduce((somme, f) => somme + f.size, 0);

  const acceptes: File[] = [];
  let erreur: string | null = null;
  for (const fichier of choisis) {
    let refus: string | null = null;
    if (!/\.(pdf|jpe?g|png)$/i.test(fichier.name)) refus = `« ${nomCourt(fichier.name)} » n'est pas un PDF, JPG ou PNG.`;
    else if (fichier.size === 0) refus = `« ${nomCourt(fichier.name)} » est vide.`;
    else if (fichier.size > TAILLE_FICHIER_MAX) refus = `« ${nomCourt(fichier.name)} » dépasse 5 Mo.`;
    else if (nombre >= max) refus = `${max} fichiers maximum.`;
    else if (total + fichier.size > TAILLE_TOTALE_MAX) refus = "40 Mo maximum pour l'ensemble des fichiers.";

    if (refus) {
      erreur ??= refus; // on garde le premier message
      continue;
    }
    acceptes.push(fichier);
    nombre++;
    total += fichier.size;
  }
  return { acceptes, erreur };
}
