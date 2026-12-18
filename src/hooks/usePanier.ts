"use client";

import { useSyncExternalStore } from "react";
import { KEY } from "@/lib/panier";
import { CartItem } from "@/types/panier";

// 1. Comment savoir que le panier a changé ?
function abonner(prevenir: () => void) {
  window.addEventListener("storage", prevenir); // changement dans un autre onglet
  window.addEventListener("cartUpdated", prevenir); // changement dans cet onglet
  return () => {
    window.removeEventListener("storage", prevenir);
    window.removeEventListener("cartUpdated", prevenir);
  };
}

// 2. Quelle est sa valeur actuelle ? (du texte, pour que React puisse comparer)
function lire() {
  try {
    return localStorage.getItem(KEY) || "[]";
  } catch {
    return "[]"; // localStorage bloqué par le navigateur
  }
}

// 3. Sur le serveur, localStorage n'existe pas : on ne connaît pas encore le panier
const lireServeur = () => null;

// Donne le panier, ou null tant qu'il n'est pas encore lu
export function usePanier(): CartItem[] | null {
  const texte = useSyncExternalStore(abonner, lire, lireServeur);
  if (texte === null) return null;

  try {
    const panier: CartItem[] = JSON.parse(texte);
    // On ignore les articles sans nom ou sans quantité
    return panier.filter((it) => it && it.nom && it.quantite > 0);
  } catch {
    return []; // contenu illisible : panier vide
  }
}
