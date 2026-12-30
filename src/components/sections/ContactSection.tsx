"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

import { envoyerMessageContact } from "@/app/actions/contact";
import { ERREUR_GENERALE } from "@/lib/messagesEnvoi";
import BigCheckIcon from "../icons/BigCheckIcon";
import BlueButton from "../ui/BlueButton";
import ContactInfos from "../ui/ContactInfos";
import type { Coordonnees } from "@/types/contenu";
import MessageErreur from "../ui/MessageErreur";
import {
  type ChampFormulaireContact,
  type ErreursContact,
  verifierContact,
} from "@/lib/validationContact";

// L'ordre des champs à l'écran : sert à placer le curseur dans le premier champ à corriger
const CHAMPS: ChampFormulaireContact[] = ["nom", "telephone", "email", "adresse", "message"];

// Un titre et son champ : le champ est dans le label, donc les deux sont reliés.
// En cas d'erreur (vérification du navigateur OU refus de l'admin),
// le message rouge s'affiche sous le champ (id = "contact-<champ>-erreur").
const Field = ({
  label,
  champ,
  erreur,
  children,
}: {
  label: string;
  champ: ChampFormulaireContact;
  erreur?: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="mb-4.5">
      <label className="block">
        <span className="mb-2 block text-[13px] font-semibold text-[#17242E]">
          {label}
        </span>
        {children}
      </label>
      {erreur && <MessageErreur id={`contact-${champ}-erreur`} message={erreur} />}
    </div>
  );
};

// « coordonnees » : lues dans l'admin par la page d'accueil (affichées à gauche du formulaire)
const ContactSection = ({ coordonnees }: { coordonnees: Coordonnees }) => {
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [envoiEnCours, setEnvoiEnCours] = useState(false); // pour l'affichage (« Envoi… », bouton grisé)
  // Verrou d'envoi : un useRef change TOUT DE SUITE, alors qu'un état React n'est mis à jour
  // qu'au prochain affichage. Avec l'état seul, un double clic très rapide envoyait 2 fois.
  const verrouEnvoi = useRef(false);
  const [erreur, setErreur] = useState<string | null>(null); // erreur générale (admin injoignable…)
  const [erreurs, setErreurs] = useState<ErreursContact>({}); // une erreur par champ

  // Heure d'affichage du formulaire : un robot l'envoie en moins de 3 s, un humain non
  const debut = useRef(0);
  useEffect(() => {
    debut.current = Date.now();
  }, []);

  // Les attributs d'un champ : rouge si erreur (aria-invalid), et relié à son message
  const attributsErreur = (champ: ChampFormulaireContact) => ({
    "aria-invalid": Boolean(erreurs[champ]),
    "aria-describedby": erreurs[champ] ? `contact-${champ}-erreur` : undefined,
  });

  // Un champ est modifié : son message disparaît
  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    const champ = (event.target as HTMLInputElement).name as ChampFormulaireContact;
    setErreurs((prev) => ({ ...prev, [champ]: undefined }));
  };

  // Place le curseur dans le premier champ qui a une erreur. Renvoie true s'il y en a un.
  const allerAuPremierChampEnErreur = (form: HTMLFormElement, liste: ErreursContact) => {
    const premier = CHAMPS.find((champ) => liste[champ]);
    if (premier) (form.elements.namedItem(premier) as HTMLElement | null)?.focus();
    return Boolean(premier);
  };

  // 1. Vérification dans le navigateur (nos messages sous les champs, pas les bulles du navigateur)
  // 2. Envoi à l'admin, qui revérifie tout : s'il refuse un champ, son erreur s'affiche au même endroit.
  // Les champs ne sont jamais vidés en cas d'erreur : le visiteur n'a rien à retaper.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (verrouEnvoi.current) return; // un seul envoi à la fois (voir verrouEnvoi)

    // On garde le formulaire maintenant : après un « await », event.currentTarget ne vaut plus rien
    const form = event.currentTarget;
    const donnees = new FormData(form);
    const valeur = (champ: ChampFormulaireContact) => String(donnees.get(champ) ?? "");

    // --- 1. Vérification avant l'envoi ---
    const nouvellesErreurs = verifierContact({
      nom: valeur("nom"),
      telephone: valeur("telephone"),
      email: valeur("email"),
      adresse: valeur("adresse"),
      message: valeur("message"),
    });
    setErreurs(nouvellesErreurs);
    setErreur(null);
    if (allerAuPremierChampEnErreur(form, nouvellesErreurs)) return;

    // --- 2. Envoi à l'admin ---
    verrouEnvoi.current = true;
    setEnvoiEnCours(true);
    let resultat: Awaited<ReturnType<typeof envoyerMessageContact>>;
    try {
      resultat = await envoyerMessageContact(donnees, Date.now() - debut.current);
    } catch {
      // Le site lui-même n'a pas pu recevoir l'envoi (connexion coupée, site en redémarrage…)
      resultat = { ok: false, erreur: ERREUR_GENERALE };
    } finally {
      // Toujours déverrouiller, même après une erreur : le visiteur peut réessayer
      verrouEnvoi.current = false;
      setEnvoiEnCours(false);
    }

    if (resultat.ok) {
      setSubmitted(true);
    } else {
      setErreur(resultat.erreur);
      const erreursAdmin = resultat.erreurs ?? {};
      setErreurs(erreursAdmin);
      allerAuPremierChampEnErreur(form, erreursAdmin);
    }
  };

  // « Envoyer un nouveau message » : nouveau formulaire vide, sans message d'erreur, chronomètre relancé
  const resetForm = () => {
    debut.current = Date.now();
    setErreurs({});
    setSubmitted(false);
  };

  return (
    <section id="contact" className="bg-(--cream) py-20 min-[961px]:py-[120px]">
      <div className="mx-auto grid w-full max-w-290 grid-cols-1 gap-12 px-5 min-[521px]:px-8 min-[961px]:grid-cols-[0.9fr_1.1fr] min-[961px]:gap-[70px]">
        {/* ==================== CONTACT INFO ==================== */}
        <div className="contact-info">
          <div className="section-title">Contactez-nous</div>
          <ContactInfos coordonnees={coordonnees} />
        </div>

        {/* ==================== CONTACT FORM ==================== */}
        {/* Le cadre blanc contient le formulaire, ou le message de succès */}
        <div className="w-full self-start rounded-[20px] border border-[#E3DFD3] bg-white p-6 shadow-[0_30px_60px_-32px_rgba(30,36,32,0.25)] min-[521px]:p-10">
          {!submitted ? (
            <form onSubmit={handleSubmit} onChange={handleChange} noValidate>
              <div className="grid grid-cols-1 gap-4 min-[521px]:grid-cols-2">
                <Field label="Nom complet *" champ="nom" erreur={erreurs.nom}>
                  <input
                    name="nom"
                    type="text"
                    placeholder="Votre nom"
                    required
                    maxLength={100}
                    {...attributsErreur("nom")}
                    className="input-class"
                  />
                </Field>

                <Field label="Téléphone *" champ="telephone" erreur={erreurs.telephone}>
                  <input
                    name="telephone"
                    type="tel"
                    placeholder="+216 ..."
                    required
                    maxLength={25}
                    {...attributsErreur("telephone")}
                    className="input-class"
                  />
                </Field>
              </div>

              <Field label="Email *" champ="email" erreur={erreurs.email}>
                <input
                  name="email"
                  type="email"
                  placeholder="vous@exemple.com"
                  required
                  maxLength={254}
                  {...attributsErreur("email")}
                  className="input-class"
                />
              </Field>
              <Field label="Adresse *" champ="adresse" erreur={erreurs.adresse}>
                <input
                  name="adresse"
                  type="text"
                  placeholder="Saisir votre adresse"
                  required
                  maxLength={200}
                  {...attributsErreur("adresse")}
                  className="input-class"
                />
              </Field>

              <Field label="Votre message *" champ="message" erreur={erreurs.message}>
                <textarea
                  name="message"
                  placeholder="Votre message"
                  required
                  minLength={10}
                  maxLength={3000}
                  {...attributsErreur("message")}
                  className="input-class min-h-24 resize-y"
                />
              </Field>

              {/* Pot de miel : champ invisible pour les humains (hors écran, hors tabulation).
                  Les robots remplissent tous les champs : s'il est rempli, l'admin ignore le message. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Site web (ne pas remplir)
                  <input name="siteWeb" type="text" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {/* Erreur générale (admin injoignable, trop de messages…) */}
              {erreur && (
                <p
                  role="alert"
                  className="mb-4 rounded-[10px] border border-(--terracotta)/30 bg-(--terracotta)/5 px-4 py-3 text-[13.5px] text-(--terracotta)"
                >
                  {erreur}
                </p>
              )}

              <BlueButton type="submit" disabled={envoiEnCours}>
                {envoiEnCours ? "Envoi…" : "Envoyer"}
              </BlueButton>

              <p className="mt-3.5 text-center text-[12.5px] text-(--slate)">
                Réponse sous 48h ouvrées, sans engagement.
              </p>
            </form>
          ) : (
            <SuccessMessage
              id="success-message"
              title="Message envoyé"
              message="Merci, votre message a bien été reçu. Notre équipe vous recontacte sous 48h ouvrées."
              onReset={resetForm}
            />
          )}
        </div>
      </div>
    </section>
  );
};

function SuccessMessage({
  id,
  title,
  message,
  onReset,
}: {
  id: string;
  title: string;
  message: string;
  onReset: () => void;
}) {
  return (
    <div
      id={id}
      className="flex flex-col items-center px-2.5 pb-2.5 pt-6.5 text-center"
    >
      <div className="mb-5.5 flex h-15 w-15 items-center justify-center rounded-full bg-(--sage) text-[#144870]">
        <BigCheckIcon />
      </div>

      <h3 className="mb-2.5 font-serif text-[22px] font-medium leading-[1.14] text-(--ink)">
        {title}
      </h3>

      <p className="mb-7 max-w-[36ch] text-[15px] leading-[1.6] text-(--slate)">
        {message}
      </p>

      <BlueButton type="button" onClick={onReset}>
        Envoyer un nouveau message
      </BlueButton>
    </div>
  );
}

export default ContactSection;
