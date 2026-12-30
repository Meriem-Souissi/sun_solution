import ContenuIndisponible from "@/components/ui/ContenuIndisponible";
import { lireCataloguePageEnCache, modelesDuCalculateur } from "@/lib/catalogue";
import PanelCompatibility from "./components/PanelCompatibility";
import PanelOrderSection from "./components/PanelOrderSection";

// Calculateur module : le panneau et les modèles viennent du catalogue de l'admin (cache d'1 minute).
export default async function SimulatorPage() {
  const catalogue = await lireCataloguePageEnCache();
  const modeles = catalogue ? modelesDuCalculateur(catalogue, "module") : [];
  if (modeles.length === 0) return <ContenuIndisponible titre="Catalogue momentanément indisponible" />; // catalogue indisponible, ou aucun module en ligne

  return (
    <div className="py-12 px-5 sm:px-8 max-w-290 mx-auto space-y-8">
      {/* Le calcul utilise le premier module du catalogue (sa puissance en Wc) */}
      <PanelCompatibility panneau={modeles[0]} />
      <PanelOrderSection panel_models={modeles} />
    </div>
  );
}
