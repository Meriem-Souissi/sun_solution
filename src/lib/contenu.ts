/* ------------------------------------------------------------------
   Le contenu du site géré dans l'ADMIN (route /api/site/contenu) :
   projets publiés (/projets), nouveautés publiées (carrousel de l'accueil),
   coordonnées (section Contact, page /etude) et chiffres (accueil).

   Lecture, cache d'1 minute et admin injoignable : voir lectureAdmin.ts.
   ⚠️ À utiliser SEULEMENT dans du code serveur (pages sans « use client »).
------------------------------------------------------------------ */
import { indisponiblePourPageEnCache, lireDepuisAdmin } from "@/lib/lectureAdmin";
import { TELEPHONE } from "@/lib/messagesEnvoi";
import type { Chiffres, Coordonnees, NewsSlide } from "@/types/contenu";
import type { Project } from "@/types/project";

// Le contenu tel que l'admin l'envoie (noms des champs de l'admin)
type ContenuAdmin = {
  projets: {
    id: string;
    titre: string;
    description: string;
    gouvernorat: string;
    puissanceKwc: number;
    image: string;
    categorie: string;
  }[];
  nouveautes: {
    id: string;
    badge: string;
    titre: string;
    description: string;
    image: string;
    boutonTexte: string;
    lien: string;
  }[];
  coordonnees: Coordonnees;
  chiffres: Chiffres;
};

// Le contenu au format du site
export type Contenu = {
  projets: Project[];
  nouveautes: NewsSlide[];
  coordonnees: Coordonnees;
  chiffres: Chiffres;
};

// Valeurs de SECOURS : utilisées seulement si le contenu n'a jamais pu être lu
// (admin injoignable pendant le build ou en développement).
// La section Contact et les chiffres de l'accueil ne sont ainsi jamais vides.
export const COORDONNEES_SECOURS: Coordonnees = {
  email: "contact@sun-sol.tn",
  telephone: TELEPHONE,
  adresse: "3 Rue Riadh, Mutuelleville, 1082 El Menzah, Tunis",
  lienMaps: "https://www.google.com/maps/place/CCDH+Training/@36.8348083,10.165009,17z",
};
export const CHIFFRES_SECOURS: Chiffres = {
  anneesExperience: 8,
  garantiePanneaux: 15,
  clientsSatisfaits: 98,
};

/** Le contenu de l'admin → le contenu du site (noms des champs du site). */
function versContenu(c: ContenuAdmin): Contenu {
  return {
    projets: c.projets.map((p) => ({
      id: p.id,
      category: p.categorie,
      kwc: p.puissanceKwc,
      gov: p.gouvernorat,
      title: p.titre,
      description: p.description,
      image: p.image,
    })),
    nouveautes: c.nouveautes.map((n) => ({
      id: n.id,
      badge: n.badge,
      title: n.titre,
      description: n.description,
      ctaText: n.boutonTexte,
      ctaLink: n.lien,
      image: n.image,
    })),
    // On recopie champ par champ : seulement ce que le site affiche
    coordonnees: {
      email: c.coordonnees.email,
      telephone: c.coordonnees.telephone,
      adresse: c.coordonnees.adresse,
      lienMaps: c.coordonnees.lienMaps,
    },
    chiffres: {
      anneesExperience: c.chiffres.anneesExperience,
      garantiePanneaux: c.chiffres.garantiePanneaux,
      clientsSatisfaits: c.chiffres.clientsSatisfaits,
    },
  };
}

/**
 * Pour les pages gardées en cache 1 minute (accueil, /projets, /etude).
 * Renvoie null si le contenu n'a jamais pu être lu (build ou développement) :
 * la page utilise alors ses valeurs de secours ou affiche un message.
 * Site en marche et admin injoignable : la dernière version de la page est gardée
 * (voir indisponiblePourPageEnCache).
 */
export async function lireContenuPageEnCache(): Promise<Contenu | null> {
  const corps = (await lireDepuisAdmin("/api/site/contenu", "Contenu")) as ContenuAdmin | null;
  const valide = Array.isArray(corps?.projets) && Array.isArray(corps?.nouveautes) && corps?.coordonnees && corps?.chiffres;
  return valide ? versContenu(corps) : indisponiblePourPageEnCache("Contenu");
}
