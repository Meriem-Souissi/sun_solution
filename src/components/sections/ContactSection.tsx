"use client";

import { FormEvent, useState } from "react";

import BigCheckIcon from "../icons/BigCheckIcon";
import BlueButton from "../ui/BlueButton";
import ContactInfos from "../ui/ContactInfos";

// Un titre et son champ : le champ est dans le label, donc les deux sont reliés
const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => {
  return (
    <label className="mb-4.5 block">
      <span className="mb-2 block text-[13px] font-semibold text-[#17242E]">
        {label}
      </span>
      {children}
    </label>
  );
};

const ContactSection = () => {
  const [submitted, setSubmitted] = useState<boolean>(false);

  // Le navigateur vérifie les champs (required, email) avant d'appeler handleSubmit
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // À faire avec le back-end : envoyer le message ici
    setSubmitted(true);
  };

  const resetForm = () => {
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
                <Field label="Nom complet *">
                  <input
                    name="nom"
                    type="text"
                    placeholder="Votre nom"
                    required
                    className="input-class"
                  />
                </Field>

                <Field label="Téléphone *">
                  <input
                    name="telephone"
                    type="tel"
                    placeholder="+216 ..."
                    required
                    className="input-class"
                  />
                </Field>
              </div>

              <Field label="Email *">
                <input
                  name="email"
                  type="email"
                  placeholder="vous@exemple.com"
                  required
                  className="input-class"
                />
              </Field>
              <Field label="Adresse *">
                <input
                  name="adresse"
                  type="text"
                  placeholder="Saisir votre adresse"
                  required
                  className="input-class"
                />
              </Field>

              <Field label="Votre message *">
                <textarea
                  name="message"
                  placeholder="Votre message"
                  required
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
