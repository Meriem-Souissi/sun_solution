import { Suspense } from "react";
import CalculatorContent from "./components/CalculatorContent";
import Chargement from "@/app/loading";

export const dynamic = "force-dynamic";

export default function SimulatorPage() {
  return (
    // Pendant l'attente : le même squelette que les autres pages (et non un simple texte)
    <Suspense fallback={<Chargement />}>
      <CalculatorContent />
    </Suspense>
  );
}
