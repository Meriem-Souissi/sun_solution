"use server";

/* ------------------------------------------------------------------
   Formulaire « Demander une étude » (/etude) : transmet la demande à l'ADMIN,
   qui vérifie les réponses du projet choisi, rédige la fiche, l'enregistre
   avec une référence (ET-2026-017) et prévient l'équipe.

   Le navigateur envoie un FormData :
   - « reponses » : les réponses en JSON (+ siteWeb, dureeMs),
   - les fichiers, chacun dans le champ de son formulaire (aTitreFile, mtFacturesFiles…).
   La taille maximum de cet envoi est réglée dans next.config.ts (serverActions.bodySizeLimit).

   Cette fonction tourne sur le serveur du site public (jamais dans le navigateur) :
   la clé secrète n'est jamais visible par le visiteur. Envoi : src/lib/envoiAdmin.ts
------------------------------------------------------------------ */
import { CHAMPS_FICHIERS } from "@/app/etude/fichiers";
import { ERREUR_GENERALE, TELEPHONE, envoyerAAdmin, ipDuVisiteur } from "@/lib/envoiAdmin";

const DELAI_MAX_MS = 120_000; // jusqu'à 40 Mo de fichiers : on laisse 2 minutes à l'admin

export type ResultatEtude =
  | { ok: true; reference?: string } // reference : « ET-2026-017 »
  | {
      ok: false;
      erreur: string; // message général
      erreurs?: Record<string, string>; // une erreur par champ (mêmes noms que le formulaire : tel, aPuissance…)
    };

/**
 * Envoie la demande d'étude (réponses + fichiers) à l'admin.
 * On construit un NOUVEL envoi avec seulement ce qui est attendu : les réponses
 * (avec l'adresse IP du visiteur, ajoutée ici) et les fichiers des 7 champs connus.
 * Tout le reste est vérifié par l'admin.
 */
export async function envoyerEtude(formulaire: FormData): Promise<ResultatEtude> {
  // 1. Les réponses (JSON), avec l'adresse IP du visiteur (celle du navigateur ne compte pas)
  let reponses: Record<string, unknown>;
  try {
    const brut = formulaire.get("reponses");
    reponses = JSON.parse(typeof brut === "string" ? brut : "");
  } catch {
    return { ok: false, erreur: ERREUR_GENERALE }; // envoi trafiqué : rien à transmettre
  }
  const envoi = new FormData();
  envoi.append("reponses", JSON.stringify({ ...reponses, ip: await ipDuVisiteur() }));

  // 2. Les fichiers, champ par champ
  for (const champ of CHAMPS_FICHIERS) {
    for (const fichier of formulaire.getAll(champ)) {
      if (fichier instanceof File) envoi.append(champ, fichier, fichier.name);
    }
  }

  // 3. Envoi à l'admin
  const reponse = await envoyerAAdmin("/api/site/etudes", envoi, DELAI_MAX_MS);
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
