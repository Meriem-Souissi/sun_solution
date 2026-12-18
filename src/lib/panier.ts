import { CartItem } from "@/types/panier";

export const KEY = "panierSolaire";

// Enregistre le panier, puis prévient les composants qui l'affichent
export function enregistrerPanier(panier: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(panier));
  window.dispatchEvent(new CustomEvent("cartUpdated"));
}

// Ajoute un modèle au panier (enregistré dans le localStorage)
export function ajouterAuPanier(modele: string, quantite: number) {
  const panier: CartItem[] = JSON.parse(localStorage.getItem(KEY) || "[]");
  const article = panier.find((item) => item.id === modele);

  if (article) {
    // Déjà dans le panier : on augmente seulement la quantité
    article.quantite += quantite;
  } else {
    panier.push({ id: modele, nom: modele, quantite });
  }

  enregistrerPanier(panier);
}
