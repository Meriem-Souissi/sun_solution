import { FormState } from "@/types/devis";
import { erreurEmail, erreurTelephone } from "@/lib/coordonnees";

// Le choix des listes qui affiche un champ à préciser
const AUTRE = "Autre à spécifier";

// Messages courts : le message s'affiche juste sous son champ
const OBLIGATOIRE = "Ce champ est obligatoire.";
const CHOISIR = "Choisissez une option.";
const FICHIER = "Ajoutez au moins un fichier.";

// Une erreur par champ : { tel: "Numéro de téléphone invalide." }. Vide = tout est bon.
export type ErreursDevis = Partial<Record<keyof FormState, string>>;

// "Trois étages" est proposé seulement en pompage,
// ou en autoproduction avec la moyenne tension
export const troisEtagesPossible = (formData: FormState): boolean =>
  formData.projectType === "pompage" ||
  (formData.projectType === "autoproduction" && formData.tensionType === "mt");

// Vérifie une étape du formulaire.
// Les erreurs sont ajoutées DANS L'ORDRE D'AFFICHAGE des champs :
// la première sert à placer le curseur dans le premier champ à corriger.
export const validerEtape = (
  step: 1 | 2 | 3,
  formData: FormState,
): ErreursDevis => {
  const { clientType, projectType, tensionType } = formData;
  const erreurs: ErreursDevis = {};

  // Petites aides : un texte vide (espaces seuls compris), une liste sans choix, aucun fichier
  const texte = (champ: keyof FormState, message = OBLIGATOIRE) => {
    if (String(formData[champ] ?? "").trim() === "") erreurs[champ] = message;
  };
  const liste = (champ: keyof FormState) => {
    if (!formData[champ]) erreurs[champ] = CHOISIR;
  };
  const fichiers = (champ: keyof FormState) => {
    const valeur = formData[champ];
    if (!Array.isArray(valeur) || valeur.length === 0) erreurs[champ] = FICHIER;
  };
  // Si « Autre à spécifier » est choisi dans la liste, la précision est obligatoire
  const precision = (champListe: keyof FormState, champ: keyof FormState, message: string) => {
    if (formData[champListe] === AUTRE) texte(champ, message);
  };

  // --- ÉTAPE 1 : le client ---
  if (step === 1) {
    texte("nom", "Indiquez votre nom.");
    const tel = erreurTelephone(formData.tel);
    if (tel) erreurs.tel = tel;
    const email = erreurEmail(formData.email);
    if (email) erreurs.email = email;
    texte("adresse", "Indiquez votre adresse.");
    if (clientType === "morale") texte("matricule", "Indiquez la matricule fiscale.");
  }

  // --- ÉTAPE 2 : autorisation ---
  if (step === 2 && projectType === "autorisation") {
    fichiers("aTitreFile");
    fichiers("aStegFile");
    fichiers("aAgriFile");
    texte("aPuissance");
    texte("aSurface");
    texte("aSite");
  }

  // --- ÉTAPE 2 : autoproduction, le site et la référence (basse ET moyenne tension) ---
  if (step === 2 && projectType === "autoproduction") {
    texte("pSite");
    texte("pReference");
  }

  // --- ÉTAPE 2 : autoproduction, basse tension (personne physique ou raison sociale) ---
  // (une personne physique a toujours tensionType = "bt")
  if (step === 2 && projectType === "autoproduction" && tensionType === "bt") {
    fichiers("btCompteurFile");
    fichiers("btDisjoncteurFile");
  }

  // --- ÉTAPE 2 : autoproduction, moyenne tension (raison sociale seulement) ---
  if (
    step === 2 &&
    projectType === "autoproduction" &&
    clientType === "morale" &&
    tensionType === "mt"
  ) {
    liste("mtSecteur");
    precision("mtSecteur", "mtSecteurSpecified", "Précisez votre secteur d'activité.");
    texte("mtConso");
    fichiers("mtFacturesFiles");
    if (formData.courbeCharge === "oui") fichiers("mtCourbeFile");
    texte("mtPuissance");
    liste("mtHoraire");
    texte("mtSuperficieToiture");
    texte("mtSuperficieTerrain");
  }

  // --- ÉTAPE 2 : pompage ---
  if (step === 2 && projectType === "pompage") {
    texte("pPuissanceMoteur");
    texte("pWaterLevel");
    texte("pSiteImplantation");
    liste("pEspaceModules");
    precision(
      "pEspaceModules",
      "pEspaceModulesSpecifier",
      "Précisez l'espace pour la fixation des modules.",
    );
    liste("pTypesCulture");
    precision("pTypesCulture", "pTypesCultureSpecifier", "Précisez votre type de culture.");
  }

  // --- ÉTAPE 3 : les dimensions ---
  if (step === 3) {
    if (projectType === "pompage") {
      texte("distance_pv_motopompe");
    } else {
      texte("d_pv_onduleur");
      texte("d_onduleur_compteur");
      texte("d_pv_regard");
      liste("roofType");
      precision("roofType", "roofTypeSpecified", "Précisez votre type de toiture.");
    }
  }

  return erreurs;
};
