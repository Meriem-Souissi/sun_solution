import { CartItem } from "@/types/panier";

const KEY = "panierSolaire";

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

  localStorage.setItem(KEY, JSON.stringify(panier));
  // Prévient le compteur du header
  window.dispatchEvent(new CustomEvent("cartUpdated"));
}
