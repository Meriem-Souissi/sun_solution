import ContenuIndisponible from "@/components/ui/ContenuIndisponible";
import { lireCatalogue } from "@/lib/catalogue";
import InverterCompatibility from "./components/InverterCompatibility";
import InverterOrderSection from "./components/InverterOrderSection";

// Calculateur onduleur : ouvert depuis une carte de /equipements (« ?equipement=<id du produit> »).
// Les modèles viennent du catalogue de l'admin (cache d'1 minute).
export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: Promise<{ [cle: string]: string | string[] | undefined }>;
}) {
  const { equipement } = await searchParams;
  // Page calculée à chaque visite (à cause de « ?equipement= ») : pas de page en cache à garder.
  // Le cache de la demande à l'admin garde la dernière bonne réponse ; null = jamais reçue.
  const catalogue = await lireCatalogue();
  if (!catalogue) return <ContenuIndisponible titre="Catalogue momentanément indisponible" />;

  // Le produit demandé s'il est bien un onduleur en ligne, sinon le premier onduleur du catalogue
  const onduleurs = catalogue.filter((p) => p.calculator === "/calculateurs/onduleur");
  const produit = onduleurs.find((p) => p.id === equipement) ?? onduleurs[0];
  if (!produit) return <ContenuIndisponible titre="Catalogue momentanément indisponible" />; // aucun onduleur en ligne

  return (
    <div className="py-12 px-5 sm:px-8 max-w-290 mx-auto space-y-8">
      <InverterCompatibility inverter_models={produit.models} />
      <InverterOrderSection inverter_models={produit.models} />
    </div>
  );
}
