"use server";

/* ------------------------------------------------------------------
   Panier « Demander un devis » : transmet la demande à l'ADMIN,
   qui vérifie les champs ET chaque produit (il doit être en ligne dans le catalogue),
   l'enregistre avec une référence (DP-2026-007) et prévient l'équipe.

   Cette fonction tourne sur le serveur du site public (jamais dans le navigateur) :
   la clé secrète n'est jamais visible par le visiteur. Envoi : src/lib/envoiAdmin.ts
------------------------------------------------------------------ */
import { ERREUR_GENERALE, TELEPHONE, envoyerAAdmin } from "@/lib/envoiAdmin";

/** Champs du formulaire que l'admin peut refuser. */
export type ChampDemandePanier = "nom" | "telephone" | "email" | "adresse";

export type ResultatDemandePanier =
  | { ok: true; reference?: string } // reference : « DP-2026-007 »
  | {
      ok: false;
      erreur: string; // message général, affiché au-dessus du bouton
      erreurs?: Partial<Record<ChampDemandePanier, string>>; // une erreur sous chaque champ refusé
      produitsIndisponibles?: string[]; // produits du panier refusés (supprimés ou masqués)
    };

/** Ce que le panier envoie. */
export type DemandePanier = {
  nom: string;
  telephone: string;
  email: string;
  reception: "livraison" | "retrait";
  adresse: string; // ignorée par l'admin pour un retrait
  message: string; // « Précisions » (facultatif)
  lignes: { produit: string; quantite: number }[]; // nom du modèle + quantité
  siteWeb: string; // pot de miel : vide pour un humain
};

/** Garde seulement les textes d'une liste reçue de l'admin. */
function textes(valeur: unknown): string[] {
  return Array.isArray(valeur) ? valeur.filter((v): v is string => typeof v === "string") : [];
}

/**
 * Envoie la demande de devis du panier à l'admin.
 * @param demande  les champs du formulaire et les articles du panier
 * @param dureeMs  temps passé sur la page avant l'envoi (anti-robots)
 */
export async function envoyerDemandePanier(demande: DemandePanier, dureeMs: number): Promise<ResultatDemandePanier> {
  const reponse = await envoyerAAdmin("/api/site/devis-panier", { ...demande, dureeMs });
  if (!reponse) return { ok: false, erreur: ERREUR_GENERALE }; // admin injoignable

  // Acceptée : l'admin renvoie la référence (pas de référence si l'envoi a été pris pour un robot)
  if (reponse.statut >= 200 && reponse.statut < 300) {
    const reference = reponse.corps?.reference;
    return { ok: true, reference: typeof reference === "string" ? reference : undefined };
  }

  // Refusée : champs à corriger, panier vide, quantité, ou produits plus disponibles.
  // Le message de l'admin est déjà rédigé pour le visiteur : on l'affiche tel quel.
  if (reponse.statut === 422) {
    const erreur = reponse.corps?.erreur;
    return {
      ok: false,
      erreur: typeof erreur === "string" ? erreur : "Certains champs sont à corriger.",
      erreurs: (reponse.corps?.erreurs ?? {}) as Partial<Record<ChampDemandePanier, string>>,
      produitsIndisponibles: textes(reponse.corps?.produitsIndisponibles),
    };
  }
  if (reponse.statut === 429) {
    return { ok: false, erreur: `Trop de demandes envoyées. Réessayez plus tard ou appelez-nous au ${TELEPHONE}.` };
  }

  // 401 (mauvaise clé), 413, 500, 503… : problème de notre côté, pas du visiteur
  console.error(`Demande de devis (panier) : l'admin a répondu ${reponse.statut}.`);
  return { ok: false, erreur: ERREUR_GENERALE };
}
