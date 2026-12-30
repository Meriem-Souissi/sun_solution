"use client";

import { FormEvent, useState } from "react";

import BigCheckIcon from "../icons/BigCheckIcon";
import BlueButton from "../ui/BlueButton";
import ContactInfos from "../ui/ContactInfos";
import MessageErreur from "../ui/MessageErreur";
import {
  type ChampFormulaireContact,
  type ErreursContact,
  verifierContact,
} from "@/lib/validationContact";

// L'ordre des champs à l'écran : sert à placer le curseur dans le premier champ à corriger
const CHAMPS: ChampFormulaireContact[] = ["nom", "telephone", "email", "adresse", "message"];

// Un titre et son champ : le champ est dans le label, donc les deux sont reliés.
// En cas d'erreur, le message rouge s'affiche sous le champ (id = "contact-<champ>-erreur").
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

const ContactSection = () => {
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [erreurs, setErreurs] = useState<ErreursContact>({}); // une erreur par champ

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

  // Vérification des champs (plus de bulles du navigateur : nos messages sous les champs)
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const donnees = new FormData(form);
    const valeur = (champ: ChampFormulaireContact) => String(donnees.get(champ) ?? "");

    const nouvellesErreurs = verifierContact({
      nom: valeur("nom"),
      telephone: valeur("telephone"),
      email: valeur("email"),
      adresse: valeur("adresse"),
      message: valeur("message"),
    });
    setErreurs(nouvellesErreurs);

    // Curseur dans le premier champ à corriger
    const premier = CHAMPS.find((champ) => nouvellesErreurs[champ]);
    if (premier) {
      (form.elements.namedItem(premier) as HTMLElement | null)?.focus();
      return;
    }

    // À faire avec le back-end : envoyer le message ici
    setSubmitted(true);
  };

  // « Envoyer un nouveau message » : nouveau formulaire vide, sans message d'erreur
  const resetForm = () => {
    setErreurs({});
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

              <BlueButton type="submit">Envoyer</BlueButton>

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
