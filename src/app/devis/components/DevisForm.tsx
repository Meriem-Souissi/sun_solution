"use client";
import React, { useState, ChangeEvent, FormEvent } from "react";
import BlueButton from "@/components/ui/BlueButton";
import DemandeEnvoyee from "./DemandeEnvoyee";
import EtapeAutorisation from "./EtapeAutorisation";
import EtapeAutoproduction from "./EtapeAutoproduction";
import EtapeClient from "./EtapeClient";
import EtapeDimensions from "./EtapeDimensions";
import EtapePompage from "./EtapePompage";
import StepIndicator from "./StepIndicator";
import { troisEtagesPossible, validerEtape, type ErreursDevis } from "../validation";
import { FORM_INITIAL } from "@/data/formDevis";
import { FormState } from "@/types/devis";

// Champs qui apparaissent selon un choix : quand le choix change,
// leurs erreurs sont effacées aussi (sinon elles réapparaîtraient avec le champ)
const CHAMPS_LIES: Partial<Record<keyof FormState, (keyof FormState)[]>> = {
  clientType: ["matricule"],
  courbeCharge: ["mtCourbeFile"],
  mtSecteur: ["mtSecteurSpecified"],
  pEspaceModules: ["pEspaceModulesSpecifier"],
  pTypesCulture: ["pTypesCultureSpecifier"],
  roofType: ["roofTypeSpecified"],
};

// Le formulaire de devis : garde les réponses et gère les 3 étapes
const DevisForm = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const [formData, setFormData] = useState(FORM_INITIAL);
  const [erreurs, setErreurs] = useState<ErreursDevis>({}); // une erreur par champ

  // Efface l'erreur d'un champ modifié : son message disparaît dès qu'on le corrige
  const effacerErreur = (key: keyof FormState) => {
    setErreurs((prev) => {
      // Basse ↔ moyenne tension : toute la suite de l'étape change, on repart de zéro
      if (key === "tensionType") return {};
      const suite = { ...prev, [key]: undefined };
      for (const lie of CHAMPS_LIES[key] ?? []) suite[lie] = undefined;
      return suite;
    });
  };

  // Affiche les erreurs de l'étape et place le curseur dans le premier champ à corriger.
  // Renvoie true si l'étape est valide.
  const verifier = (etape: 1 | 2 | 3): boolean => {
    const nouvelles = validerEtape(etape, formData);
    setErreurs(nouvelles);
    const premier = Object.keys(nouvelles)[0]; // les erreurs suivent l'ordre d'affichage
    if (premier) {
      document.getElementById(premier)?.focus(); // l'id d'un champ = son nom dans formData
      return false;
    }
    return true;
  };

  // Modificateurs de champs textes / select
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { id, name, value } = e.target;
    const key = (name || id.replace("s1-", "")) as keyof FormState;
    effacerErreur(key);

    setFormData((prev) => {
      const nouveau = { ...prev, [key]: value };
      // Une personne physique a seulement la basse tension
      if (nouveau.clientType === "physique") nouveau.tensionType = "bt";
      // Si "Trois étages" n'est plus proposé, on revient à "Un étage"
      if (
        nouveau.structureType === "trois étages" &&
        !troisEtagesPossible(nouveau)
      ) {
        nouveau.structureType = "un étage";
      }
      return nouveau;
    });
  };

  // Ajoute les fichiers choisis à ceux déjà présents
  const handleFileChange = (
    key: keyof FormState,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const nouveaux = Array.from(e.target.files ?? []);
    if (nouveaux.length === 0) return;
    effacerErreur(key);

    setFormData((prev) => {
      const existants = (prev[key] as File[] | null) ?? [];
      return { ...prev, [key]: [...existants, ...nouveaux] };
    });

    // On vide le champ pour pouvoir choisir à nouveau un fichier supprimé
    e.target.value = "";
  };

  // Supprime un seul fichier de la liste
  const supprimerFichier = (key: keyof FormState, indexASupprimer: number) => {
    setFormData((prev) => {
      const existants = (prev[key] as File[] | null) ?? [];
      const restants = existants.filter((_, i) => i !== indexASupprimer);

      // Si la liste est vide, on remet null pour la validation
      return { ...prev, [key]: restants.length > 0 ? restants : null };
    });
  };

  // Vérifie l'étape, puis passe à la suivante (1 -> 2 -> 3)
  const handleNextStep = (e: React.MouseEvent) => {
    e.preventDefault();

    // Pas d'alerte : les messages s'affichent sous les champs à corriger
    if (!verifier(step)) return;
    setStep(step === 1 ? 2 : 3);

    // Défilement doux vers le haut du formulaire après changement d'étape
    window.scrollTo({ top: 200, behavior: "smooth" });
  };

  // Retour à l'étape précédente
  const handlePrevStep = (e: React.MouseEvent) => {
    e.preventDefault();
    if (step > 1) {
      setErreurs({}); // on repart sans message sur l'étape précédente
      setStep((prev) => (prev - 1) as 1 | 2 | 3);
      window.scrollTo({ top: 200, behavior: "smooth" });
    }
  };

  // Soumission du formulaire
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!verifier(3)) return;

    // À faire avec le back-end : envoyer formData ici
    setSubmitted(true);
    window.scrollTo({ top: 200, behavior: "smooth" });
  };

  // Réinitialisation du formulaire
  const handleReset = () => {
    setFormData(FORM_INITIAL);
    setErreurs({});
    setStep(1);
    setSubmitted(false);
  };

  return (
    <div id="form-container">
      {!submitted ? (
        <>
          <StepIndicator step={step} />

          {/* FORM CARD */}
          {/* noValidate : nos messages sous les champs, pas les bulles du navigateur */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-(--white) border border-(--line) rounded-2xl p-6 sm:p-10 shadow-xl"
          >
            {/* ÉTAPE 1 */}
            {step === 1 && (
              <EtapeClient
                formData={formData}
                erreurs={erreurs}
                handleChange={handleChange}
              />
            )}

            {/* ÉTAPE 2 */}
            {step === 2 && (
              <div className="animate-step-in space-y-5">
                {/* BRANCHE : AUTORISATION */}
                {formData.projectType === "autorisation" && (
                  <EtapeAutorisation
                    formData={formData}
                    erreurs={erreurs}
                    handleChange={handleChange}
                    handleFileChange={handleFileChange}
                    supprimerFichier={supprimerFichier}
                  />
                )}

                {/* BRANCHE : AUTOPRODUCTION */}
                {formData.projectType === "autoproduction" && (
                  <EtapeAutoproduction
                    formData={formData}
                    erreurs={erreurs}
                    handleChange={handleChange}
                    handleFileChange={handleFileChange}
                    supprimerFichier={supprimerFichier}
                  />
                )}

                {/* BRANCHE : POMPAGE */}
                {formData.projectType === "pompage" && (
                  <EtapePompage
                    formData={formData}
                    erreurs={erreurs}
                    handleChange={handleChange}
                  />
                )}
              </div>
            )}

            {/* ÉTAPE 3 */}
            {step === 3 && (
              <EtapeDimensions
                formData={formData}
                erreurs={erreurs}
                handleChange={handleChange}
              />
            )}

            {/* Boutons d'Actions  */}
            <div className="pt-4 flex gap-3.5">
              {/* Bouton de retour (affiché uniquement à partir de l'étape 2) */}
              {step > 1 && (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="cursor-pointer flex-1 px-6 py-3.5 rounded-full font-semibold text-sm text-ink border border-line hover:border-forest hover:bg-forest/5 transition-colors"
                >
                  Retour
                </button>
              )}

              {/* Bouton suivant (affiché aux étapes 1 et 2) */}
              {step < 3 ? (
                <BlueButton type="button" onClick={handleNextStep}>
                  Continuer
                </BlueButton>
              ) : (
                /* Bouton final de soumission à l'étape 3 */
                <BlueButton type="submit" onClick={handleSubmit}>
                  Envoyer ma demande
                </BlueButton>
              )}
            </div>
          </form>
        </>
      ) : (
        <DemandeEnvoyee handleReset={handleReset} />
      )}
    </div>
  );
};

export default DevisForm;
