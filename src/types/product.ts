// Un équipement du catalogue, tel que le site l'affiche.
// Les données viennent de l'admin (src/lib/catalogue.ts).

export type ProductModel = {
  name: string;
  power: number;
};
export type Product = {
  id: string;
  title: string;
  category: string;
  description: string;
  features: string[];
  image: string; // « /images/equipements/… » (dossier public du site) ou adresse Cloudinary
  techSheetUrl?: string; // fiche technique (facultative)
  badge?: {
    label: string;
    variant: "gold" | "navy" | "light";
  };
  calculator?: string; // ex. « /calculateurs/onduleur »
  unit: string; // unité de puissance des modèles : « Wc », « kW » ou « HP »
  models: ProductModel[];
};
