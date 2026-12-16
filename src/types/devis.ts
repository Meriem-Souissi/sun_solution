type ClientType = "physique" | "morale";
type ProjectType = "autorisation" | "autoproduction" | "pompage";
type TensionType = "bt" | "mt";
type CourbeChargeType = "oui" | "non";
type MtTypeSuperficie =
  | "Toiture plate (terrasse)"
  | "Toiture inclinée (charpente)"
  | "Terrain au sol (parking, champ)"
  | "Ombrière de parking"
  | "Aucune surface disponible";
type TypeDeStructure = "un étage" | "deux étages" | "trois étages";
type LocalPump = "oui" | "non";
type TypeSpring = "puits" | "forage";
type PumpingNeed = "saisonnier" | "annuel";

export type FormState = {
  // Étape 1
  nom: string;
  tel: string;
  email: string;
  adresse: string;
  clientType: ClientType;
  matricule: string;
  projectType: ProjectType;

  // Étape 2 - Branche Autorisation
  aPuissance: string;
  aSurface: string;
  aSite: string;
  aTitreFile: File[] | null;
  aStegFile: File[] | null;
  aAgriFile: File[] | null;

  // Étape 2 - Branche Autoproduction
  tensionType: TensionType;
  pSite: string;
  pReference: string;

  // Sous-branche BT
  btCompteurFile: File[] | null;
  btDisjoncteurFile: File[] | null;

  // Sous-branche MT
  mtSecteur: string;
  mtSecteurSpecified: string;
  mtConso: string;
  mtFacturesFiles: File[] | null;
  courbeCharge: CourbeChargeType;
  mtCourbeFile: File[] | null;
  mtPuissance: string;
  mtHoraire: string;
  mtTypeSuperficie: MtTypeSuperficie;
  mtSuperficieToiture: string;
  mtSuperficieTerrain: string;

  // Étape 2 - Branche Pompage
  pPuissanceMoteur: string;
  pWaterLevel: string;
  pSiteImplantation: string;
  pEspaceModules: string;
  pEspaceModulesSpecifier: string;
  pTypesCulture: string;
  pTypesCultureSpecifier: string;

  // Étape 3 - Branche Dimensions de l'installation (Autorisation et Autoproduction)
  d_pv_onduleur: string;
  d_onduleur_compteur: string;
  d_pv_regard: string;
  roofType: string;
  roofTypeSpecified: string;
  structureType: TypeDeStructure;

  // Étape 3 - Branche Dimensions de l'installation (Pompage)
  distance_pv_motopompe: string;
  localPump: LocalPump;
  pumpingNeed: PumpingNeed;
  typeSpring: TypeSpring;
};
