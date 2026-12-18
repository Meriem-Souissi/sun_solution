// Un article du panier, tel qu'il est enregistré dans le localStorage
export type CartItem = {
  id: string; // le nom du modèle sert d'identifiant
  nom: string;
  quantite: number;
};
