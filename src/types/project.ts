// Un projet réalisé, tel que la page /projets l'affiche.
// Les données viennent de l'admin (src/lib/contenu.ts).
export type Project = {
  id: string;
  category: string; // catégorie choisie dans l'admin (ex. « Résidentiel »)
  kwc: number; // puissance en kWc (1 MWc = 1 000 kWc)
  gov: string; // gouvernorat
  title: string;
  description: string;
  image: string; // « /images/projets/… » (dossier public du site) ou adresse Cloudinary
};
