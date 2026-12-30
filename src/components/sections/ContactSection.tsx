"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

import {
  type ChampContact,
  envoyerMessageContact,
} from "@/app/actions/contact";
import BigCheckIcon from "../icons/BigCheckIcon";
import BlueButton from "../ui/BlueButton";
import ContactInfos from "../ui/ContactInfos";

// Un titre et son champ : le champ est dans le label, donc les deux sont reliés.
// Si l'admin refuse le champ, son erreur s'affiche en dessous, en rouge.
const Field = ({
  label,
  erreur,
  children,
}: {
  label: string;
  erreur?: string;
  children: React.ReactNode;
}) => {
  return (
    <label className="mb-4.5 block">
      <span className="mb-2 block text-[13px] font-semibold text-[#17242E]">
        {label}
      </span>
      {children}
      {erreur && (
        <span className="mt-1.5 block text-[12.5px] text-(--terracotta)">
          {erreur}
        </span>
      )}
    </label>
  );
};

const ContactSection = () => {
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<Partial<Record<ChampContact, string>>>({});

  // Heure d'affichage du formulaire : un robot l'envoie en moins de 3 s, un humain non
  const debut = useRef(0);
  useEffect(() => {
    debut.current = Date.now();
  }, []);

  // Le navigateur vérifie les champs (required, email) avant d'appeler handleSubmit.
  // Les champs ne sont jamais vidés en cas d'erreur : le visiteur n'a rien à retaper.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (envoiEnCours) return; // un seul envoi à la fois

    setEnvoiEnCours(true);
    setErreur(null);
    setErreurs({});

    const resultat = await envoyerMessageContact(
      new FormData(event.currentTarget),
      Date.now() - debut.current,
    );

    setEnvoiEnCours(false);
    if (resultat.ok) {
      setSubmitted(true);
    } else {
      setErreur(resultat.erreur);
      setErreurs(resultat.erreurs ?? {});
    }
  };

  // « Envoyer un nouveau message » : nouveau formulaire vide, chronomètre relancé
  const resetForm = () => {
    debut.current = Date.now();
    setSubmitted(false);
  };

  return (
    <section id="contact" className="bg-(--cream) py-20 min-[961px]:py-[120px]">
      <div className="mx-auto grid w-full max-w-290 grid-cols-1 gap-12 px-5 min-[521px]:px-8 min-[961px]:grid-cols-[0.9fr_1.1fr] min-[961px]:gap-[70px]">
        {/* ==================== CONTACT INFO ==================== */}
        <div className="contact-info">
          <div className="section-title">Contactez-nous</div>
          <ContactInfos />
        </div>

        {/* ==================== CONTACT FORM ==================== */}
        {/* Le cadre blanc contient le formulaire, ou le message de succès */}
        <div className="w-full self-start rounded-[20px] border border-[#E3DFD3] bg-white p-6 shadow-[0_30px_60px_-32px_rgba(30,36,32,0.25)] min-[521px]:p-10">
          {!submitted ? (
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 min-[521px]:grid-cols-2">
                <Field label="Nom complet *" erreur={erreurs.nom}>
                  <input
                    name="nom"
                    type="text"
                    placeholder="Votre nom"
                    required
                    maxLength={100}
                    className="input-class"
                  />
                </Field>

                <Field label="Téléphone *" erreur={erreurs.telephone}>
                  <input
                    name="telephone"
                    type="tel"
                    placeholder="+216 ..."
                    required
                    maxLength={25}
                    className="input-class"
                  />
                </Field>
              </div>

              <Field label="Email *" erreur={erreurs.email}>
                <input
                  name="email"
                  type="email"
                  placeholder="vous@exemple.com"
                  required
                  maxLength={254}
                  className="input-class"
                />
              </Field>
              <Field label="Adresse *" erreur={erreurs.adresse}>
                <input
                  name="adresse"
                  type="text"
                  placeholder="Saisir votre adresse"
                  required
                  maxLength={200}
                  className="input-class"
                />
              </Field>

              <Field label="Votre message *" erreur={erreurs.message}>
                <textarea
                  name="message"
                  placeholder="Votre message"
                  required
                  minLength={10}
                  maxLength={3000}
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
