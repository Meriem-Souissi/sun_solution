// Vérification du formulaire « Contactez-nous », avant l'envoi.
// Mêmes règles et mêmes messages que l'admin, qui revérifie tout à la réception.
import { erreurEmail, erreurTelephone } from "@/lib/coordonnees";

// Les champs du formulaire (leur attribut name)
export type ChampFormulaireContact = "nom" | "telephone" | "email" | "adresse" | "message";

// Une erreur par champ : { email: "Adresse e-mail invalide." }. Vide = tout est bon.
export type ErreursContact = Partial<Record<ChampFormulaireContact, string>>;

// Longueur du message (comme dans l'admin)
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 3000;

export function verifierContact(donnees: Record<ChampFormulaireContact, string>): ErreursContact {
  const erreurs: ErreursContact = {};

  if (donnees.nom.trim() === "") erreurs.nom = "Indiquez votre nom.";

  // Téléphone et e-mail : règles partagées avec le panier et le formulaire d'étude
  const telephone = erreurTelephone(donnees.telephone);
  if (telephone) erreurs.telephone = telephone;
  const email = erreurEmail(donnees.email);
  if (email) erreurs.email = email;

  if (donnees.adresse.trim() === "") erreurs.adresse = "Indiquez votre adresse.";

  const message = donnees.message.trim();
  if (message === "") erreurs.message = "Écrivez votre message.";
  else if (message.length < MESSAGE_MIN) {
    erreurs.message = `Votre message est trop court (${MESSAGE_MIN} caractères minimum).`;
  } else if (message.length > MESSAGE_MAX) {
    erreurs.message = `Votre message est trop long (${MESSAGE_MAX} caractères maximum).`;
  }

  return erreurs;
}
