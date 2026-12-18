"use client";

import { usePanier } from "./usePanier";

// Nombre total d'articles, affiché sur l'icône du panier dans le header
export const useShoopingCartCount = () => {
  const panier = usePanier() ?? [];
  return panier.reduce((total, item) => total + item.quantite, 0);
};
