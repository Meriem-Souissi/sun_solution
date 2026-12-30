import ContenuIndisponible from "@/components/ui/ContenuIndisponible";
import { lireCataloguePageEnCache, modelesDuCalculateur } from "@/lib/catalogue";
import BatteryCompatibility from "./components/BatteryCompatibility";
import BatteryOrderSection from "./components/BatteryOrderSection";

// Calculateur batterie : les modèles viennent du catalogue de l'admin (cache d'1 minute).
export default async function SimulatorPage() {
  const catalogue = await lireCataloguePageEnCache();
  const modeles = catalogue ? modelesDuCalculateur(catalogue, "batterie") : [];
  if (modeles.length === 0) return <ContenuIndisponible titre="Catalogue momentanément indisponible" />; // catalogue indisponible, ou aucune batterie en ligne

  return (
    <div className="py-12 px-5 sm:px-8 max-w-290 mx-auto space-y-8">
      <BatteryCompatibility battery_models={modeles} />
      <BatteryOrderSection battery_models={modeles} />
    </div>
  );
}
