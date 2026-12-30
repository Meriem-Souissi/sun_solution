"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/*
  Barre de progression en haut de l'écran, pendant le changement de page
  (même fonctionnement que dans l'espace admin).
  - Elle DÉMARRE au clic sur un lien interne (menu, cartes, boutons-liens…).
  - Elle avance toute seule vers 90 %, puis passe à 100 % et disparaît quand la nouvelle page
    s'affiche (= quand l'adresse change).
  Next.js ne prévient pas quand une navigation commence : c'est pour ça qu'on écoute les clics nous-mêmes.
*/
export default function BarreProgression() {
  const pathname = usePathname();
  // null = barre cachée ; sinon largeur en % (0 à 100)
  const [progression, setProgression] = useState<number | null>(null);
  const minuterie = useRef<number | null>(null);

  /* ---------- Démarrage : clic sur un lien vers une autre page du site ---------- */
  useEffect(() => {
    function auClic(e: MouseEvent) {
      // Ctrl/Cmd/Maj + clic ou clic molette = ouverture dans un nouvel onglet : la page actuelle ne change pas
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const lien = (e.target as HTMLElement).closest("a");
      if (!lien || lien.target === "_blank" || lien.hasAttribute("download")) return;
      const url = new URL(lien.href, window.location.href);
      if (url.origin !== window.location.origin) return; // autre site, mailto:, tel:…
      if (url.pathname === window.location.pathname) return; // même page (ex. ancre #contact) : pas de chargement

      if (minuterie.current) window.clearInterval(minuterie.current);
      setProgression(10);
      // Toutes les 200 ms, on avance de 10 % de ce qu'il reste jusqu'à 90 % (de plus en plus lentement)
      minuterie.current = window.setInterval(() => {
        // (au-delà de 90 %, la page est arrivée : on ne touche plus à la barre)
        setProgression((p) => (p === null || p >= 90 ? p : p + (90 - p) * 0.1));
      }, 200);
    }

    // « true » = on écoute le clic AVANT les composants (le <Link> de Next.js annule le clic normal du navigateur)
    document.addEventListener("click", auClic, true);
    return () => document.removeEventListener("click", auClic, true);
  }, []);

  /* ---------- Fin : l'adresse a changé, la nouvelle page est affichée ---------- */
  // On compare avec la page précédente PENDANT l'affichage (méthode conseillée par React,
  // plutôt qu'un setState dans un useEffect) : la barre passe tout de suite à 100 %.
  const [pageAffichee, setPageAffichee] = useState(pathname);
  if (pageAffichee !== pathname) {
    setPageAffichee(pathname);
    if (progression !== null) setProgression(100);
  }

  // Puis on arrête la minuterie et on cache la barre après un court instant
  useEffect(() => {
    if (minuterie.current) window.clearInterval(minuterie.current);
    minuterie.current = null;
    const t = window.setTimeout(() => setProgression(null), 300);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (progression === null) return null;

  return (
    <div
      role="progressbar"
      aria-label="Chargement de la page"
      aria-valuenow={Math.round(progression)}
      className="fixed inset-x-0 top-0 z-[100] h-[3px] print:hidden"
    >
      <div
        className="h-full bg-(--gold) shadow-[0_0_8px_var(--gold)] transition-[width] duration-200 ease-out"
        style={{ width: `${progression}%` }}
      />
    </div>
  );
}
