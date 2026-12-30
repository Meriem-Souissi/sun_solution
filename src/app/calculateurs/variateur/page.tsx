import ContenuIndisponible from "@/components/ui/ContenuIndisponible";
import { lireCataloguePageEnCache, modelesDuCalculateur } from "@/lib/catalogue";
import VariatorCompatibility from "./components/VariatorCompatibility";
import VariatorOrderSection from "./components/VariatorOrderSection";

// Calculateur variateur : les modèles à commander viennent du catalogue de l'admin (cache d'1 minute).
export default async function SimulatorPage() {
  const catalogue = await lireCataloguePageEnCache();
  const modeles = catalogue ? modelesDuCalculateur(catalogue, "variateur") : [];
  if (modeles.length === 0) return <ContenuIndisponible titre="Catalogue momentanément indisponible" />; // catalogue indisponible, ou aucun variateur en ligne

  return (
    <div className="py-12 px-5 sm:px-8 max-w-290 mx-auto space-y-8">
      {/* La compatibilité garde sa propre règle (variateur ↔ motopompe), écrite dans le composant */}
      <VariatorCompatibility />
      <VariatorOrderSection variator_models={modeles} />
    </div>
  );
}
