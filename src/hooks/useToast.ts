"use client";

import { useEffect, useRef, useState } from "react";

// Durée d'affichage du toast
const DUREE_TOAST = 3000; // 3 secondes

/*
  Petit message de confirmation qui disparaît tout seul (ex. « Succès ! … ajouté au panier »).
  Utilisation :
    const { message, visible, afficher } = useToast();
    afficher("Succès !");                         // dans un clic
    <Toast message={message} visible={visible} /> // dans le rendu
*/
export function useToast() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  // Minuterie en cours : gardée pour pouvoir l'annuler
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);

  function afficher(texte: string) {
    // Deux ajouts rapides : on annule la minuterie du premier,
    // sinon elle cacherait le second message trop tôt
    if (minuterie.current) clearTimeout(minuterie.current);

    setMessage(texte);
    setVisible(true);
    minuterie.current = setTimeout(() => setVisible(false), DUREE_TOAST);
  }

  // Le composant disparaît (changement de page) : on arrête la minuterie
  useEffect(() => {
    return () => {
      if (minuterie.current) clearTimeout(minuterie.current);
    };
  }, []);

  return { message, visible, afficher };
}
