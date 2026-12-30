"use client";
import React, { useEffect, useRef, useState, ChangeEvent, FormEvent } from "react";
import { envoyerEtude } from "@/app/actions/etude";
import BlueButton from "@/components/ui/BlueButton";
import { ERREUR_GENERALE } from "@/lib/messagesEnvoi";
import DemandeEnvoyee from "./DemandeEnvoyee";
import EtapeAutorisation from "./EtapeAutorisation";
import EtapeAutoproduction from "./EtapeAutoproduction";
import EtapeClient from "./EtapeClient";
import EtapeDimensions from "./EtapeDimensions";
import EtapePompage from "./EtapePompage";
import StepIndicator from "./StepIndicator";
import { champsFichiersAttendus, fichiersDuChamp, trierFichiers } from "../fichiers";
import { troisEtagesPossible, validerEtape, type ErreursEtude } from "../validation";
import { FORM_INITIAL } from "@/data/formEtude";
import { FormState } from "@/types/etude";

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

// L'étape de chaque champ (les autres sont à l'étape 2) : si l'admin refuse un champ,
// le formulaire revient à son étape pour afficher le message sous le champ
const CHAMPS_ETAPE_1: string[] = ["nom", "tel", "email", "adresse", "clientType", "matricule", "projectType"];
const CHAMPS_ETAPE_3: string[] = [
  "d_pv_onduleur", "d_onduleur_compteur", "d_pv_regard", "roofType", "roofTypeSpecified",
  "structureType", "distance_pv_motopompe", "localPump", "pumpingNeed", "typeSpring",
];
const etapeDuChamp = (champ: string): 1 | 2 | 3 =>
  CHAMPS_ETAPE_1.includes(champ) ? 1 : CHAMPS_ETAPE_3.includes(champ) ? 3 : 2;

// Le formulaire d'étude : garde les réponses et gère les 3 étapes
const EtudeForm = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [reference, setReference] = useState<string | undefined>(); // « ET-2026-017 », donnée par l'admin

  const [formData, setFormData] = useState(FORM_INITIAL);
  const [erreurs, setErreurs] = useState<ErreursEtude>({}); // une erreur par champ

  // Envoi à l'admin
  const [envoiEnCours, setEnvoiEnCours] = useState(false); // pour l'affichage (« Envoi… », bouton grisé)
  // Verrou d'envoi : un useRef change TOUT DE SUITE (un état React attend le prochain affichage),
  // donc un double clic très rapide ne peut pas envoyer 2 fois
  const verrouEnvoi = useRef(false);
  const [erreurGenerale, setErreurGenerale] = useState<string | null>(null); // admin injoignable, trop d'envois…
  // Champ à corriger après un refus de l'admin : on y place le curseur une fois son étape affichée.
  // Un useRef (et pas un état) : le changer ne provoque pas de nouvel affichage.
  const champAFocaliser = useRef<string | null>(null);

  // Heure d'affichage du formulaire : un robot l'envoie en moins de 3 s, un humain non
  const debut = useRef(0);
  useEffect(() => {
    debut.current = Date.now();
  }, []);

  // Le champ n'existe dans la page qu'APRÈS l'affichage de son étape : d'où cet effet,
  // qui s'exécute après chaque affichage où l'étape ou les erreurs ont changé
  useEffect(() => {
    if (!champAFocaliser.current) return;
    document.getElementById(champAFocaliser.current)?.focus();
    champAFocaliser.current = null;
  }, [step, erreurs]);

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

  // Ajoute les fichiers choisis à ceux déjà présents.
  // Chaque fichier est vérifié (type, taille, nombre, total) : les bons sont ajoutés,
  // les autres sont refusés avec un message sous le champ.
  const handleFileChange = (
    key: keyof FormState,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const choisis = Array.from(e.target.files ?? []);
    // On vide le champ pour pouvoir choisir à nouveau un fichier supprimé
    e.target.value = "";
    if (choisis.length === 0) return;

    const { acceptes, erreur } = trierFichiers(key, choisis, formData);
    if (erreur) setErreurs((prev) => ({ ...prev, [key]: erreur }));
    else effacerErreur(key);

    if (acceptes.length === 0) return;
    setFormData((prev) => {
      const existants = (prev[key] as File[] | null) ?? [];
      return { ...prev, [key]: [...existants, ...acceptes] };
    });
  };

  // Supprime un seul fichier de la liste.
  // Le message du champ disparaît aussi (ex. « 24 fichiers maximum. », ou un fichier refusé par l'admin)
  const supprimerFichier = (key: keyof FormState, indexASupprimer: number) => {
    effacerErreur(key);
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

  // Soumission du formulaire :
  // 1. vérification de l'étape 3 dans le navigateur (les étapes 1 et 2 l'ont été avec « Continuer »)
  // 2. envoi des réponses et des fichiers à l'admin, qui revérifie tout
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (verrouEnvoi.current) return; // un seul envoi à la fois (voir verrouEnvoi)

    // Champ piège (invisible pour un humain), lu MAINTENANT : après un « await », e.currentTarget ne vaut plus rien
    const siteWeb = (e.currentTarget.elements.namedItem("siteWeb") as HTMLInputElement | null)?.value ?? "";

    setErreurGenerale(null);
    if (!verifier(3)) return;

    // L'envoi (FormData) : les réponses texte en JSON dans « reponses »,
    // puis les fichiers des champs du projet choisi (pas ceux d'un projet abandonné)
    const reponses: Record<string, unknown> = { siteWeb, dureeMs: Date.now() - debut.current };
    for (const [champ, valeur] of Object.entries(formData)) {
      if (typeof valeur === "string") reponses[champ] = valeur;
    }
    const envoi = new FormData();
    envoi.append("reponses", JSON.stringify(reponses));
    for (const champ of champsFichiersAttendus(formData)) {
      for (const fichier of fichiersDuChamp(formData, champ)) envoi.append(champ, fichier, fichier.name);
    }

    verrouEnvoi.current = true;
    setEnvoiEnCours(true);
    let resultat: Awaited<ReturnType<typeof envoyerEtude>>;
    try {
      resultat = await envoyerEtude(envoi);
    } catch {
      // Le site lui-même n'a pas pu recevoir l'envoi (connexion coupée, envoi trop gros…)
      resultat = { ok: false, erreur: ERREUR_GENERALE };
    } finally {
      // Toujours déverrouiller, même après une erreur : le client peut réessayer
      verrouEnvoi.current = false;
      setEnvoiEnCours(false);
    }

    if (resultat.ok) {
      setReference(resultat.reference);
      setSubmitted(true);
      window.scrollTo({ top: 200, behavior: "smooth" });
      return;
    }

    // Champs refusés par l'admin : retour à l'étape du premier champ, message sous le champ.
    // Les réponses sont gardées : le visiteur n'a rien à retaper.
    const erreursAdmin = resultat.erreurs ?? {};
    const champs = Object.keys(erreursAdmin);
    if (champs.length > 0) {
      const etape = Math.min(...champs.map(etapeDuChamp)) as 1 | 2 | 3;
      const premier = champs.find((champ) => etapeDuChamp(champ) === etape)!;
      setErreurs(erreursAdmin as ErreursEtude);
      setStep(etape);
      champAFocaliser.current = premier;
      window.scrollTo({ top: 200, behavior: "smooth" });
    } else {
      setErreurGenerale(resultat.erreur);
    }
  };

  // Réinitialisation du formulaire (« Envoyer une nouvelle demande »)
  const handleReset = () => {
    setFormData(FORM_INITIAL);
    setErreurs({});
    setErreurGenerale(null);
    setReference(undefined);
    setStep(1);
    setSubmitted(false);
    debut.current = Date.now(); // nouveau formulaire : le chronomètre repart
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

            {/* Pot de miel : champ invisible pour les humains (hors écran, hors tabulation).
                Les robots remplissent tous les champs : s'il est rempli, l'admin ignore la demande. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Site web (ne pas remplir)
                <input name="siteWeb" type="text" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            {/* Erreur générale (admin injoignable, trop de demandes…) */}
            {erreurGenerale && (
              <p
                role="alert"
                className="mt-5 rounded-[10px] border border-(--terracotta)/30 bg-(--terracotta)/5 px-4 py-3 text-[13.5px] text-(--terracotta)"
              >
                {erreurGenerale}
              </p>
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
                /* Bouton final de soumission à l'étape 3 (le formulaire appelle handleSubmit) */
                <BlueButton type="submit" disabled={envoiEnCours}>
                  {envoiEnCours ? "Envoi…" : "Envoyer ma demande"}
                </BlueButton>
              )}
            </div>
          </form>
        </>
      ) : (
        <DemandeEnvoyee reference={reference} handleReset={handleReset} />
      )}
    </div>
  );
};

export default EtudeForm;
