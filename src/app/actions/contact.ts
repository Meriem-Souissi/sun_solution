"use server";

/* ------------------------------------------------------------------
   Formulaire « Contactez-nous » : transmet le message à l'ADMIN,
   qui le vérifie, l'enregistre dans la base et prévient l'équipe.

   Cette fonction tourne sur le serveur du site public (jamais dans le navigateur) :
   la clé secrète CLE_API_SITE_PUBLIC n'est donc jamais visible par le visiteur.

   Variables du fichier .env.local :
   - URL_ADMIN            adresse de l'admin (ex. http://localhost:3001)
   - CLE_API_SITE_PUBLIC  la même clé que dans le .env de l'admin
------------------------------------------------------------------ */
import { headers } from "next/headers";

const TELEPHONE = "+216 71 781 089";
const ERREUR_GENERALE = `L'envoi est momentanément impossible. Réessayez dans quelques minutes ou appelez-nous au ${TELEPHONE}.`;
const DELAI_MAX_MS = 10_000; // si l'admin ne répond pas en 10 s, on abandonne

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
  const urlAdmin = process.env.URL_ADMIN?.trim().replace(/\/+$/, "");
  const cle = process.env.CLE_API_SITE_PUBLIC;
  if (!urlAdmin || !cle) {
    console.error("Formulaire de contact : URL_ADMIN ou CLE_API_SITE_PUBLIC manque dans .env.local");
    return { ok: false, erreur: ERREUR_GENERALE };
  }

  // Adresse IP du visiteur : la première de « x-forwarded-for » (ajoutée par le serveur web).
  // L'admin n'en garde qu'une empreinte, pour limiter le nombre de messages par visiteur.
  const entetes = await headers();
  const ip = entetes.get("x-forwarded-for")?.split(",")[0]?.trim() || entetes.get("x-real-ip") || "";

  let reponse: Response;
  try {
    reponse = await fetch(`${urlAdmin}/api/site/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-cle-api": cle },
      body: JSON.stringify({
        nom: champ(formData, "nom"),
        telephone: champ(formData, "telephone"),
        email: champ(formData, "email"),
        adresse: champ(formData, "adresse"),
        message: champ(formData, "message"),
        siteWeb: champ(formData, "siteWeb"), // pot de miel : vide pour un humain
        dureeMs,
        ip,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(DELAI_MAX_MS),
    });
  } catch (erreur) {
    // Admin arrêté, injoignable ou trop lent
    console.error("Formulaire de contact : l'admin ne répond pas.", erreur);
    return { ok: false, erreur: ERREUR_GENERALE };
  }

  if (reponse.ok) return { ok: true };

  // Champs refusés par l'admin : on affiche l'erreur sous chaque champ
  if (reponse.status === 422) {
    const corps = await reponse.json().catch(() => null);
    return { ok: false, erreur: "Certains champs sont à corriger.", erreurs: corps?.erreurs ?? {} };
  }
  if (reponse.status === 429) {
    return { ok: false, erreur: `Trop de messages envoyés. Réessayez plus tard ou appelez-nous au ${TELEPHONE}.` };
  }

  // 401 (mauvaise clé), 500, 503… : problème de notre côté, pas du visiteur
  console.error(`Formulaire de contact : l'admin a répondu ${reponse.status}.`);
  return { ok: false, erreur: ERREUR_GENERALE };
}
