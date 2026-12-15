import { FormState } from "@/types/devis";

// Le choix des listes qui affiche un champ à préciser
const AUTRE = "Autre à spécifier";

// Format simple d'un email : texte@texte.texte, sans espace
const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "Trois étages" est proposé seulement en pompage,
// ou en autoproduction avec la moyenne tension
export const troisEtagesPossible = (formData: FormState): boolean =>
  formData.projectType === "pompage" ||
  (formData.projectType === "autoproduction" && formData.tensionType === "mt");

// Vérifie une étape du formulaire.
// Renvoie le message d'erreur, ou null si tout est bon.
export const validerEtape = (
  step: 1 | 2 | 3,
  formData: FormState,
): string | null => {
  const { clientType, projectType, tensionType } = formData;

  // --- ÉTAPE 1 : le client ---
  if (step === 1) {
    if (
      !formData.nom ||
      !formData.tel ||
      !formData.email ||
      !formData.adresse
    ) {
      return "Veuillez remplir tous les champs obligatoires de l'étape 1.";
    }
    if (!FORMAT_EMAIL.test(formData.email)) {
      return "Veuillez saisir un email valide (ex : vous@exemple.com).";
    }
    if (clientType === "morale" && !formData.matricule) {
      return "Veuillez renseigner la matricule fiscale.";
    }
  }

  // --- ÉTAPE 2 : autorisation ---
  if (step === 2 && projectType === "autorisation") {
    if (
      !formData.aPuissance ||
      !formData.aSurface ||
      !formData.aSite ||
      !formData.aTitreFile ||
      !formData.aStegFile ||
      !formData.aAgriFile
    ) {
      return "Veuillez remplir tous les champs de vos informations.";
    }
  }

  // --- ÉTAPE 2 : autoproduction, personne physique (basse tension) ---
  if (
    step === 2 &&
    projectType === "autoproduction" &&
    clientType === "physique"
  ) {
    if (
      !formData.pSite ||
      !formData.pReference ||
      !formData.btCompteurFile ||
      !formData.btDisjoncteurFile
    ) {
      return "Veuillez remplir tous les détails du projet.";
    }
  }

  // --- ÉTAPE 2 : autoproduction, raison sociale (basse ou moyenne tension) ---
  if (
    step === 2 &&
    projectType === "autoproduction" &&
    clientType === "morale"
  ) {
    if (
      tensionType === "bt" &&
      (!formData.pSite ||
        !formData.pReference ||
        !formData.btCompteurFile ||
        !formData.btDisjoncteurFile)
    ) {
      return "Veuillez remplir tous les détails pour la basse tension.";
    }
    if (
      tensionType === "mt" &&
      (!formData.mtSecteur ||
        !formData.mtConso ||
        !formData.mtFacturesFiles ||
        !formData.mtPuissance ||
        !formData.mtHoraire ||
        !formData.mtSuperficieToiture ||
        !formData.mtSuperficieTerrain)
    ) {
      return "Veuillez remplir tous les détails pour la moyenne tension.";
    }
    if (
      tensionType === "mt" &&
      formData.mtSecteur === AUTRE &&
      !formData.mtSecteurSpecified
    ) {
      return "Veuillez préciser votre secteur d'activité.";
    }
    if (
      tensionType === "mt" &&
      formData.courbeCharge === "oui" &&
      !formData.mtCourbeFile
    ) {
      return "Veuillez ajouter la courbe de charge.";
    }
  }

  // --- ÉTAPE 2 : pompage ---
  if (step === 2 && projectType === "pompage") {
    if (
      !formData.pPuissanceMoteur ||
      !formData.pWaterLevel ||
      !formData.pSiteImplantation ||
      !formData.pEspaceModules ||
      !formData.pTypesCulture
    ) {
      return "Veuillez remplir tous les champs pour le pompage.";
    }
    if (
      formData.pEspaceModules === AUTRE &&
      !formData.pEspaceModulesSpecifier
    ) {
      return "Veuillez préciser l'espace pour la fixation des modules.";
    }
    if (formData.pTypesCulture === AUTRE && !formData.pTypesCultureSpecifier) {
      return "Veuillez préciser votre type de culture.";
    }
  }

  // --- ÉTAPE 3 : les dimensions ---
  if (step === 3) {
    const pompageIncomplet =
      projectType === "pompage" && !formData.distance_pv_motopompe;

    const installationIncomplete =
      projectType !== "pompage" &&
      (!formData.d_pv_onduleur ||
        !formData.d_onduleur_compteur ||
        !formData.d_pv_regard ||
        !formData.roofType);

    if (pompageIncomplet || installationIncomplete) {
      return "Veuillez remplir tous les détails pour les dimensions de l'installation.";
    }
    if (
      projectType !== "pompage" &&
      formData.roofType === AUTRE &&
      !formData.roofTypeSpecified
    ) {
      return "Veuillez préciser votre type de toiture.";
    }
  }

  return null;
};
