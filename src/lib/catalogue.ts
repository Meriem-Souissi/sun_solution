/* ------------------------------------------------------------------
   Le catalogue des équipements, lu dans l'ADMIN (route /api/site/catalogue),
   pour la page /equipements, les calculateurs et le panier.

   Lecture, cache d'1 minute et admin injoignable : voir lectureAdmin.ts.
   ⚠️ À utiliser SEULEMENT dans du code serveur (pages sans « use client »).
------------------------------------------------------------------ */
import { indisponiblePourPageEnCache, lireDepuisAdmin } from "@/lib/lectureAdmin";
import type { Product } from "@/types/product";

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
  const corps = (await lireDepuisAdmin("/api/site/catalogue", "Catalogue")) as { produits?: ProduitAdmin[] } | null;
  return Array.isArray(corps?.produits) ? corps.produits.map(versProduit) : null;
}

/**
 * Pour les pages gardées en cache 1 minute (équipements, calculateurs batterie,
 * variateur et module, panier) : voir indisponiblePourPageEnCache.
 */
export async function lireCataloguePageEnCache(): Promise<Product[] | null> {
  return (await lireCatalogue()) ?? indisponiblePourPageEnCache("Catalogue");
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
