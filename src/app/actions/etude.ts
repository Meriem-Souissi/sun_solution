"use server";

/* ------------------------------------------------------------------
   Formulaire « Demander une étude » (/etude) : transmet la demande à l'ADMIN,
   qui vérifie les réponses du projet choisi, rédige la fiche, l'enregistre
   avec une référence (ET-2026-017) et prévient l'équipe.

   Seules les RÉPONSES sont envoyées : les fichiers joints arriveront à l'étape S3.
   Cette fonction tourne sur le serveur du site public (jamais dans le navigateur) :
   la clé secrète n'est jamais visible par le visiteur. Envoi : src/lib/envoiAdmin.ts
------------------------------------------------------------------ */
import { ERREUR_GENERALE, TELEPHONE, envoyerAAdmin } from "@/lib/envoiAdmin";

export type ResultatEtude =
  | { ok: true; reference?: string } // reference : « ET-2026-017 »
  | {
      ok: false;
      erreur: string; // message général
      erreurs?: Record<string, string>; // une erreur par champ (mêmes noms que le formulaire : tel, aPuissance…)
    };

/**
 * Envoie la demande d'étude à l'admin.
 * @param reponses  les réponses du formulaire (textes seulement, sans les fichiers),
 *                  plus le champ caché « siteWeb »
 * @param dureeMs   temps passé sur la page avant l'envoi (anti-robots)
 */
export async function envoyerEtude(reponses: Record<string, string>, dureeMs: number): Promise<ResultatEtude> {
  const reponse = await envoyerAAdmin("/api/site/etudes", { ...reponses, dureeMs });
  if (!reponse) return { ok: false, erreur: ERREUR_GENERALE }; // admin injoignable

  // Acceptée : l'admin renvoie la référence (pas de référence si l'envoi a été pris pour un robot)
  if (reponse.statut >= 200 && reponse.statut < 300) {
    const reference = reponse.corps?.reference;
    return { ok: true, reference: typeof reference === "string" ? reference : undefined };
  }

  // Champs refusés par l'admin : le formulaire revient à l'étape du champ et affiche le message dessous
  if (reponse.statut === 422) {
    return {
      ok: false,
      erreur: "Certains champs sont à corriger.",
      erreurs: (reponse.corps?.erreurs ?? {}) as Record<string, string>,
    };
  }
  if (reponse.statut === 429) {
    return { ok: false, erreur: `Trop de demandes envoyées. Réessayez plus tard ou appelez-nous au ${TELEPHONE}.` };
  }

  // 401 (mauvaise clé), 413, 500, 503… : problème de notre côté, pas du visiteur
  console.error(`Demande d'étude : l'admin a répondu ${reponse.statut}.`);
  return { ok: false, erreur: ERREUR_GENERALE };
}
