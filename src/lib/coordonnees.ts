// Vérification du téléphone et de l'e-mail, partagée par le panier et le formulaire d'étude.
// Mêmes règles et mêmes messages que le formulaire de contact vérifié par l'admin.
// Chaque fonction renvoie le message d'erreur, ou undefined si tout est bon.

// Format simple d'un e-mail : texte@texte.texte, sans espace
const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Téléphone : chiffres, espaces, +, -, points et parenthèses ; entre 8 et 15 chiffres
// (8 chiffres en Tunisie, plus l'indicatif +216 ou un indicatif étranger)
const TELEPHONE_CARACTERES = /^[0-9+\-.() ]+$/;

export function erreurTelephone(valeur: string): string | undefined {
  const telephone = valeur.trim();
  const chiffres = telephone.replace(/\D/g, "").length;
  if (telephone === "") return "Indiquez votre numéro de téléphone.";
  if (!TELEPHONE_CARACTERES.test(telephone) || chiffres < 8 || chiffres > 15) {
    return "Numéro de téléphone invalide.";
  }
  return undefined;
}

export function erreurEmail(valeur: string): string | undefined {
  const email = valeur.trim();
  if (email === "") return "Indiquez votre adresse e-mail.";
  if (!FORMAT_EMAIL.test(email)) {
    return "Adresse e-mail invalide (ex : vous@exemple.com).";
  }
  return undefined;
}
