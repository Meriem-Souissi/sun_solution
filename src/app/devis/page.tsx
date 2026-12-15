"use client";
import React, { useState, ChangeEvent, FormEvent } from "react";
import BlueButton from "@/components/ui/BlueButton";
import ConatctInfos from "@/components/ui/ConatctInfos";
import DemandeEnvoyee from "./components/DemandeEnvoyee";
import EtapeAutorisation from "./components/EtapeAutorisation";
import EtapeAutoproduction from "./components/EtapeAutoproduction";
import EtapeClient from "./components/EtapeClient";
import EtapeDimensions from "./components/EtapeDimensions";
import EtapePompage from "./components/EtapePompage";
import StepIndicator from "./components/StepIndicator";
import { FORM_INITIAL } from "@/data/formDevis";
import { FormState } from "@/types/devis";

const Devis = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const [formData, setFormData] = useState(FORM_INITIAL);

  // Modificateurs de champs textes / select
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { id, name, value } = e.target;
    const key = (name || id.replace("s1-", "")) as keyof FormState;
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // Modificateurs de fichiers
  const handleFileChange = (
    key: keyof FormState,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files) {
      if (e.target.multiple) {
        const dt = new DataTransfer();
        // 1. Conserver les fichiers déjà présents
        const existingFiles = formData[key] as FileList | null;
        if (existingFiles) {
          Array.from(existingFiles).forEach((f) => dt.items.add(f));
        }
        // 2. Ajouter les nouveaux fichiers sélectionnés
        Array.from(e.target.files).forEach((f) => dt.items.add(f));

        setFormData((prev) => ({ ...prev, [key]: dt.files }));
      } else {
        setFormData((prev) => ({
          ...prev,
          [key]: e.target.files?.[0] || null,
        }));
      }
    }
  };

  // Supprime un fichier du formulaire
  const supprimerFichier = (key: keyof FormState) => {
    setFormData((prev) => ({ ...prev, [key]: null }));
  };

  // Supprime une seule facture de la liste
  const supprimerFacture = (indexASupprimer?: number) => {
    setFormData((prev) => {
      if (!prev.mtFacturesFiles) return prev;

      // On garde toutes les factures, sauf celle à supprimer
      const dt = new DataTransfer();
      Array.from(prev.mtFacturesFiles).forEach((file, index) => {
        if (index !== indexASupprimer) dt.items.add(file);
      });

      // Si la liste est vide, on remet null pour la validation
      return {
        ...prev,
        mtFacturesFiles: dt.files.length > 0 ? dt.files : null,
      };
    });
  };

  // Validation et passage à l'étape suivante (Étape 1 -> 2 -> 3)
  const handleNextStep = (e: React.MouseEvent) => {
    e.preventDefault();

    // --- VALIDATION ÉTAPE 1 ---
    if (step === 1) {
      if (
        !formData.nom ||
        !formData.tel ||
        !formData.email ||
        !formData.adresse
      ) {
        alert("Veuillez remplir tous les champs obligatoires de l'étape 1.");
        return;
      }
      if (formData.clientType === "morale" && !formData.matricule) {
        alert("Veuillez renseigner la matricule fiscale.");
        return;
      }
      setStep(2);
    }

    // --- VALIDATION ÉTAPE 2 ---
    else if (step === 2) {
      if (formData.projectType === "autorisation") {
        if (
          !formData.aPuissance ||
          !formData.aSurface ||
          !formData.aSite ||
          !formData.aTitreFile ||
          !formData.aStegFile ||
          !formData.aAgriFile
        ) {
          alert("Veuillez remplir tous les champs de vos informations.");
          return;
        }
      } else if (
        formData.projectType === "autoproduction" &&
        formData.clientType === "physique"
      ) {
        if (
          !formData.tensionType ||
          !formData.pSite ||
          !formData.pReference ||
          !formData.btCompteurFile ||
          !formData.btDisjoncteurFile
        ) {
          alert("Veuillez remplir tous les détails du projet.");
          return;
        }
      } else if (
        formData.projectType === "autoproduction" &&
        formData.clientType === "morale"
      ) {
        if (
          formData.tensionType === "bt" &&
          (!formData.pSite ||
            !formData.pReference ||
            !formData.btCompteurFile ||
            !formData.btDisjoncteurFile)
        ) {
          alert("Veuillez remplir tous les détails pour la basse tension.");
          return;
        }
        if (
          formData.tensionType === "mt" &&
          (!formData.mtSecteur ||
            !formData.mtConso ||
            !formData.mtFacturesFiles ||
            !formData.courbeCharge ||
            // !formData.mtCourbeFile ||
            !formData.mtPuissance ||
            !formData.mtHoraire ||
            !formData.mtTypeSuperficie ||
            !formData.mtSuperficieToiture ||
            !formData.mtSuperficieTerrain)
        ) {
          alert("Veuillez remplir tous les détails pour la moyenne tension.");
          return;
        }
      } else if (formData.projectType === "pompage") {
        if (
          !formData.pPuissanceMoteur ||
          !formData.pWaterLevel ||
          !formData.pSiteImplimentation ||
          !formData.pEspaceModules ||
          !formData.pTypesCulture
        ) {
          alert("Veuillez remplir tous les champs pour le pompage.");
          return;
        }
      }
      setStep(3);
    }

    // Défilement doux vers le haut du formulaire après changement d'étape
    window.scrollTo({ top: 200, behavior: "smooth" });
  };

  //Retour à l'étape précedente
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
    if (formData.projectType === "pompage") {
      if (
        !formData.distnace_pv_motopompe ||
        !formData.localPump ||
        !formData.typeSpring ||
        !formData.pumpingNeed ||
        !formData.structureType
      ) {
        alert(
          "Veuillez remplir tous les détails pour les dimensions de l'installation.",
        );
        return;
      }
    } else {
      if (
        !formData.d_pv_onduleur ||
        !formData.d_onduleur_compteur ||
        !formData.d_pv_regard ||
        !formData.roofType ||
        !formData.structureType
      ) {
        alert(
          "Veuillez remplir tous les détails pour les dimensions de l'installation.",
        );
        return;
      }
    }

    console.log("Formulaire soumis :", formData);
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
    <main className="min-h-screen bg-(--cream) text-(--ink)">
      {/* PAGE HERO */}
      <section className="pt-16 pb-9">
        <div className="max-w-180 mx-auto px-8">
          <div className="section-title">Etude sans engagement</div>
          <h1 className="text-(--ink) font-serif text-3xl sm:text-4xl md:text-5xl font-medium leading-tight">
            Passez à l'Energie Solaire en Toute Sérénité
          </h1>
          <p className="text-(--slate) text-base sm:text-lg mt-4 max-w-[54ch]">
            Obtenez une analyse personnalisée et découvrez instantanément vos
            économies d'électricité grâce à nos solutions photovoltaïques sur
            mesure
          </p>
        </div>
      </section>

      {/* CONTACT MAIN SECTION */}
      <section className="pt-5 pb-28">
        <div className="max-w-290 mx-auto px-8 grid grid-cols-1 lg:grid-cols-[0.78fr_1.22fr] gap-12 lg:gap-16 items-start">
          {/* INFOS DE CONTACT (STICKY ON DESKTOP) */}
          <div className="lg:sticky lg:top-24 space-y-6">
            <h2 className="text-(--ink) font-serif text-2xl font-medium mb-2.5">
              Nous contacter
            </h2>
            <p className="text-(--slate) text-sm sm:text-base max-w-[40ch]">
              Une question avant de remplir le formulaire ? Contactez-nous
              directement.
            </p>

            <div className="space-y-4">
              <ConatctInfos />
            </div>
          </div>

          {/* FORMULAIRE MULTI-ÉTAPES */}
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
                          supprimerFacture={supprimerFacture}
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
        </div>
      </section>
    </main>
  );
};

export default Devis;
