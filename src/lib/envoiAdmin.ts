/* ------------------------------------------------------------------
   Envoi d'un formulaire du site public vers l'ADMIN (partagé par les Server Actions
   du contact et du panier). L'admin vérifie, enregistre et prévient l'équipe.

   ⚠️ À importer SEULEMENT depuis un fichier « use server » (src/app/actions/…) :
   la clé secrète CLE_API_SITE_PUBLIC ne doit jamais aller dans le navigateur.
   (Sans « NEXT_PUBLIC_ » dans son nom, Next.js ne la donne de toute façon jamais au navigateur.)

   Variables du fichier .env.local :
   - URL_ADMIN            adresse de l'admin (ex. http://localhost:3001)
   - CLE_API_SITE_PUBLIC  la même clé que dans le .env de l'admin
------------------------------------------------------------------ */
import { headers } from "next/headers";

export const TELEPHONE = "+216 71 781 089";
export const ERREUR_GENERALE = `L'envoi est momentanément impossible. Réessayez dans quelques minutes ou appelez-nous au ${TELEPHONE}.`;
const DELAI_MAX_MS = 10_000; // si l'admin ne répond pas en 10 s, on abandonne

/**
 * Envoie `donnees` (en JSON) à une route de l'admin, ex. "/api/site/devis-panier".
 * Ajoute la clé secrète et l'adresse IP du visiteur.
 * Renvoie le code HTTP et la réponse de l'admin, ou null si l'admin est injoignable
 * (ou mal configuré) : l'appelant affiche alors ERREUR_GENERALE.
 */
export async function envoyerAAdmin(
  chemin: string,
  donnees: Record<string, unknown>,
): Promise<{ statut: number; corps: Record<string, unknown> | null } | null> {
  const urlAdmin = process.env.URL_ADMIN?.trim().replace(/\/+$/, "");
  const cle = process.env.CLE_API_SITE_PUBLIC;
  if (!urlAdmin || !cle) {
    console.error(`Envoi à l'admin (${chemin}) : URL_ADMIN ou CLE_API_SITE_PUBLIC manque dans .env.local`);
    return null;
  }

  // Adresse IP du visiteur : la première de « x-forwarded-for » (ajoutée par le serveur web).
  // L'admin n'en garde qu'une empreinte, pour limiter le nombre d'envois par visiteur.
  const entetes = await headers();
  const ip = entetes.get("x-forwarded-for")?.split(",")[0]?.trim() || entetes.get("x-real-ip") || "";

  try {
    const reponse = await fetch(`${urlAdmin}${chemin}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-cle-api": cle },
      body: JSON.stringify({ ...donnees, ip }),
      cache: "no-store",
      signal: AbortSignal.timeout(DELAI_MAX_MS),
    });
    // Réponse JSON de l'admin (ou null si elle est illisible)
    const corps = (await reponse.json().catch(() => null)) as Record<string, unknown> | null;
    return { statut: reponse.status, corps };
  } catch (erreur) {
    // Admin arrêté, injoignable ou trop lent
    console.error(`Envoi à l'admin (${chemin}) : l'admin ne répond pas.`, erreur);
    return null;
  }
}
