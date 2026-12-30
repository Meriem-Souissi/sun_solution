"use server";

/* ------------------------------------------------------------------
   Formulaire « Contactez-nous » : transmet le message à l'ADMIN,
   qui le vérifie, l'enregistre dans la base et prévient l'équipe.

   Cette fonction tourne sur le serveur du site public (jamais dans le navigateur) :
   la clé secrète CLE_API_SITE_PUBLIC n'est donc jamais visible par le visiteur.
   L'envoi lui-même (adresse de l'admin, clé, IP, délai) : src/lib/envoiAdmin.ts
------------------------------------------------------------------ */
import { ERREUR_GENERALE, TELEPHONE, envoyerAAdmin } from "@/lib/envoiAdmin";

export type ChampContact = "nom" | "telephone" | "email" | "adresse" | "message";

export type ResultatContact =
  | { ok: true }
  | { ok: false; erreur: string; erreurs?: Partial<Record<ChampContact, string>> };

/** Lit un champ du formulaire (texte, ou "" s'il est absent). */
function champ(formData: FormData, nom: string) {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur : "";
}

/**
 * Envoie le message du formulaire à l'admin.
 * @param formData  les champs du formulaire (dont le champ caché « siteWeb »)
 * @param dureeMs   temps passé sur la page avant l'envoi (anti-robots)
 */
export async function envoyerMessageContact(formData: FormData, dureeMs: number): Promise<ResultatContact> {
  const reponse = await envoyerAAdmin("/api/site/messages", {
    nom: champ(formData, "nom"),
    telephone: champ(formData, "telephone"),
    email: champ(formData, "email"),
    adresse: champ(formData, "adresse"),
    message: champ(formData, "message"),
    siteWeb: champ(formData, "siteWeb"), // pot de miel : vide pour un humain
    dureeMs,
  });
  if (!reponse) return { ok: false, erreur: ERREUR_GENERALE }; // admin injoignable

  if (reponse.statut >= 200 && reponse.statut < 300) return { ok: true };

  // Champs refusés par l'admin : on affiche l'erreur sous chaque champ
  if (reponse.statut === 422) {
    const erreurs = (reponse.corps?.erreurs ?? {}) as Partial<Record<ChampContact, string>>;
    return { ok: false, erreur: "Certains champs sont à corriger.", erreurs };
  }
  if (reponse.statut === 429) {
    return { ok: false, erreur: `Trop de messages envoyés. Réessayez plus tard ou appelez-nous au ${TELEPHONE}.` };
  }

  // 401 (mauvaise clé), 500, 503… : problème de notre côté, pas du visiteur
  console.error(`Formulaire de contact : l'admin a répondu ${reponse.statut}.`);
  return { ok: false, erreur: ERREUR_GENERALE };
}
