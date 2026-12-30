/* ------------------------------------------------------------------
   Lecture des données du site dans l'ADMIN (routes GET /api/site/…),
   partagée par le catalogue (catalogue.ts) et le contenu (contenu.ts).

   ⚠️ À utiliser SEULEMENT dans du code serveur (pages sans « use client ») :
   la clé secrète CLE_API_SITE_PUBLIC ne doit jamais aller dans le navigateur.

   Cache d'1 minute : le site demande chaque route à l'admin au plus une fois
   par minute, quel que soit le nombre de visiteurs. Seule une réponse 200
   remplace le cache : si l'admin ne répond pas, la dernière bonne réponse reste.
------------------------------------------------------------------ */

const CACHE_SECONDES = 60; // durée du cache (validée : 1 minute)
const DELAI_MAX_MS = 10_000; // si l'admin ne répond pas en 10 s, on abandonne

/**
 * Lit une route de l'admin (ex. « /api/site/catalogue ») et renvoie son JSON.
 * Renvoie null si l'admin ne répond pas, ou répond une erreur.
 * « nom » sert seulement aux messages du journal (ex. « Catalogue »).
 */
export async function lireDepuisAdmin(chemin: string, nom: string): Promise<unknown> {
  const urlAdmin = process.env.URL_ADMIN?.trim().replace(/\/+$/, "");
  const cle = process.env.CLE_API_SITE_PUBLIC;
  if (!urlAdmin || !cle) {
    console.error(`${nom} : URL_ADMIN ou CLE_API_SITE_PUBLIC manque dans .env.local`);
    return null;
  }

  try {
    const reponse = await fetch(`${urlAdmin}${chemin}`, {
      headers: { "x-cle-api": cle },
      next: { revalidate: CACHE_SECONDES }, // cache d'1 minute
      signal: AbortSignal.timeout(DELAI_MAX_MS),
    });
    if (!reponse.ok) {
      console.error(`${nom} : l'admin a répondu ${reponse.status}.`);
      return null;
    }
    return await reponse.json();
  } catch (erreur) {
    console.error(`${nom} : l'admin ne répond pas.`, erreur);
    return null;
  }
}

/**
 * Pour les pages gardées en cache 1 minute, quand les données n'ont pas pu être lues :
 * - Site en marche : on LANCE une erreur. Next.js garde alors la dernière bonne
 *   version de la page, et réessaie à la visite suivante.
 *   (Renvoyer null remplacerait la bonne page par le message « indisponible ».)
 * - Pendant le build ou en développement : il n'y a pas d'ancienne version,
 *   on renvoie null et la page affiche son message ou ses valeurs de secours.
 */
export function indisponiblePourPageEnCache(nom: string): null {
  const pendantLeBuild = process.env.NEXT_PHASE === "phase-production-build";
  if (pendantLeBuild || process.env.NODE_ENV === "development") return null;

  throw new Error(`${nom} indisponible : la dernière version de la page est gardée.`);
}
