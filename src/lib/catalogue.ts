/* ------------------------------------------------------------------
   Le catalogue des équipements, lu dans l'ADMIN (route /api/site/catalogue),
   pour la page /equipements, les calculateurs et le panier.

   ⚠️ À utiliser SEULEMENT dans du code serveur (pages sans « use client ») :
   la clé secrète CLE_API_SITE_PUBLIC ne doit jamais aller dans le navigateur.

   Cache d'1 minute : le site demande le catalogue à l'admin au plus une fois par minute,
   quel que soit le nombre de visiteurs. Si l'admin ne répond pas, le site garde
   la dernière bonne version (voir lireCataloguePageEnCache).
------------------------------------------------------------------ */
import type { Product } from "@/types/product";

const CACHE_SECONDES = 60; // durée du cache (validée : 1 minute)
const DELAI_MAX_MS = 10_000; // si l'admin ne répond pas en 10 s, on abandonne

// Un produit tel que l'admin l'envoie (noms des champs de l'admin)
type ProduitAdmin = {
  id: string;
  nom: string;
  categorie: string;
  description: string;
  caracteristiques: string[];
  image: string;
  ficheTechnique: string | null;
  badge: string | null;
  calculateur: string | null; // « module », « onduleur », « batterie » ou « variateur »
  unite: string;
  modeles: { nom: string; puissance: number }[];
};

/** Un produit de l'admin → un produit du site (noms des champs du site). */
function versProduit(p: ProduitAdmin): Product {
  return {
    id: p.id,
    title: p.nom,
    category: p.categorie,
    description: p.description,
    features: p.caracteristiques,
    image: p.image,
    techSheetUrl: p.ficheTechnique ?? undefined,
    // Couleur du badge (règle validée) : « Top Vente » en doré, les autres en clair
    badge: p.badge ? { label: p.badge, variant: p.badge === "Top Vente" ? "gold" : "light" } : undefined,
    calculator: p.calculateur ? `/calculateurs/${p.calculateur}` : undefined,
    unit: p.unite,
    models: p.modeles.map((m) => ({ name: m.nom, power: m.puissance })),
  };
}

/**
 * Les produits en ligne, dans l'ordre choisi dans l'admin.
 * Renvoie null si le catalogue est indisponible (admin injoignable et aucune version en cache) :
 * la page affiche alors un message avec le téléphone.
 */
export async function lireCatalogue(): Promise<Product[] | null> {
  const urlAdmin = process.env.URL_ADMIN?.trim().replace(/\/+$/, "");
  const cle = process.env.CLE_API_SITE_PUBLIC;
  if (!urlAdmin || !cle) {
    console.error("Catalogue : URL_ADMIN ou CLE_API_SITE_PUBLIC manque dans .env.local");
    return null;
  }

  try {
    const reponse = await fetch(`${urlAdmin}/api/site/catalogue`, {
      headers: { "x-cle-api": cle },
      next: { revalidate: CACHE_SECONDES }, // cache d'1 minute
      signal: AbortSignal.timeout(DELAI_MAX_MS),
    });
    if (!reponse.ok) {
      console.error(`Catalogue : l'admin a répondu ${reponse.status}.`);
      return null;
    }
    const corps = (await reponse.json()) as { produits?: ProduitAdmin[] };
    return Array.isArray(corps.produits) ? corps.produits.map(versProduit) : null;
  } catch (erreur) {
    console.error("Catalogue : l'admin ne répond pas.", erreur);
    return null;
  }
}

/**
 * Pour les pages gardées en cache 1 minute (équipements, calculateurs batterie,
 * variateur et module, panier).
 * - Site en marche et admin injoignable : on LANCE une erreur. Next.js garde alors
 *   la dernière bonne version de la page, et réessaie à la visite suivante.
 *   (Renvoyer null remplacerait la bonne page par le message « indisponible ».)
 * - Pendant le build ou en développement : il n'y a pas d'ancienne version,
 *   on renvoie null et la page affiche le message avec le téléphone.
 */
export async function lireCataloguePageEnCache(): Promise<Product[] | null> {
  const catalogue = await lireCatalogue();
  if (catalogue) return catalogue;

  const pendantLeBuild = process.env.NEXT_PHASE === "phase-production-build";
  if (pendantLeBuild || process.env.NODE_ENV === "development") return null;

  throw new Error("Catalogue indisponible : la dernière version de la page est gardée.");
}

/**
 * Les modèles des produits liés à un calculateur (ex. tous les modèles de batterie),
 * pour les listes des calculateurs.
 */
export function modelesDuCalculateur(catalogue: Product[], calculateur: "module" | "onduleur" | "batterie" | "variateur") {
  return catalogue
    .filter((p) => p.calculator === `/calculateurs/${calculateur}`)
    .flatMap((p) => p.models);
}
