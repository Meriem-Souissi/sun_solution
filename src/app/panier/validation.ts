// Vérification du formulaire « Demander un devis » du panier.
// Mêmes règles et mêmes messages que le formulaire de contact vérifié par l'admin.
import { erreurEmail, erreurTelephone } from "@/lib/coordonnees";

// Les champs vérifiés (le message « Précisions » est facultatif)
export type ChampCommande = "nom" | "telephone" | "email" | "adresse";

// Une erreur par champ : { email: "Adresse e-mail invalide." }. Vide = tout est bon.
export type ErreursCommande = Partial<Record<ChampCommande, string>>;

export function verifierCommande(donnees: {
  nom: string;
  telephone: string;
  email: string;
  reception: "livraison" | "retrait";
  adresse: string;
}): ErreursCommande {
  const erreurs: ErreursCommande = {};

  if (donnees.nom.trim() === "") erreurs.nom = "Indiquez votre nom.";

  // Téléphone et e-mail : règles partagées avec le formulaire d'étude
  const telephone = erreurTelephone(donnees.telephone);
  if (telephone) erreurs.telephone = telephone;
  const email = erreurEmail(donnees.email);
  if (email) erreurs.email = email;

  // L'adresse n'est demandée QUE pour une livraison (pas pour un retrait en atelier)
  if (donnees.reception === "livraison" && donnees.adresse.trim() === "") {
    erreurs.adresse = "Indiquez l'adresse de livraison.";
  }

  return erreurs;
}
