// Le contenu du site géré dans l'admin (src/lib/contenu.ts) : nouveautés, coordonnées, chiffres.

// Une carte du carrousel « Nos nouveautés » de l'accueil
export type NewsSlide = {
  id: string;
  badge: string;
  title: string;
  description: string;
  ctaText: string; // texte du bouton (vide = pas de bouton)
  ctaLink: string; // page du site, adresse https:// ou document PDF
  image: string;
};

// Coordonnées de l'entreprise (page Paramètres de l'admin)
export type Coordonnees = {
  email: string;
  telephone: string;
  adresse: string;
  lienMaps: string; // vide = pas de lien « Voir sur Google Maps »
};

// Chiffres de l'accueil (page Paramètres de l'admin)
export type Chiffres = {
  anneesExperience: number;
  garantiePanneaux: number; // en années
  clientsSatisfaits: number; // en %
};
