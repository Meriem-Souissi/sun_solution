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
import { troisEtagesPossible, validerEtape } from "../validation";
import { FORM_INITIAL } from "@/data/formDevis";
import { FormState } from "@/types/devis";

// Le formulaire de devis : garde les réponses et gère les 3 étapes
const DevisForm = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const [formData, setFormData] = useState(FORM_INITIAL);

  // Modificateurs de champs textes / select
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { id, name, value } = e.target;
    const key = (name || id.replace("s1-", "")) as keyof FormState;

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

    const erreur = validerEtape(step, formData);
    if (erreur) {
      alert(erreur);
      return;
    }
    setStep(step === 1 ? 2 : 3);

    // Défilement doux vers le haut du formulaire après changement d'étape
    window.scrollTo({ top: 200, behavior: "smooth" });
  };

  // Retour à l'étape précédente
  const handlePrevStep = (e: React.MouseEvent) => {
    e.preventDefault();
    if (step > 1) {
      setStep((prev) => (prev - 1) as 1 | 2 | 3);
      window.scrollTo({ top: 200, behavior: "smooth" });
    }
  };

  // Soumission du formulaire
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const erreur = validerEtape(3, formData);
    if (erreur) {
      alert(erreur);
      return;
    }

    // À faire avec le back-end : envoyer formData ici
    setSubmitted(true);
    window.scrollTo({ top: 200, behavior: "smooth" });
  };

  // Réinitialisation du formulaire
  const handleReset = () => {
    setFormData(FORM_INITIAL);
    setStep(1);
    setSubmitted(false);
  };

  return (
    <div id="form-container">
      {!submitted ? (
        <>
          <StepIndicator step={step} />

          {/* FORM CARD */}
          <form
            onSubmit={handleSubmit}
            className="bg-(--white) border border-(--line) rounded-2xl p-6 sm:p-10 shadow-xl"
          >
            {/* ÉTAPE 1 */}
            {step === 1 && (
              <EtapeClient
                formData={formData}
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
                    handleChange={handleChange}
                    handleFileChange={handleFileChange}
                    supprimerFichier={supprimerFichier}
                  />
                )}

                {/* BRANCHE : AUTOPRODUCTION */}
                {formData.projectType === "autoproduction" && (
                  <EtapeAutoproduction
                    formData={formData}
                    handleChange={handleChange}
                    handleFileChange={handleFileChange}
                    supprimerFichier={supprimerFichier}
                  />
                )}

                {/* BRANCHE : POMPAGE */}
                {formData.projectType === "pompage" && (
                  <EtapePompage
                    formData={formData}
                    handleChange={handleChange}
                  />
                )}
              </div>
            )}

            {/* ÉTAPE 3 */}
            {step === 3 && (
              <EtapeDimensions
                formData={formData}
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
