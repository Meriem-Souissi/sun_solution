import { lireCataloguePageEnCache } from "@/lib/catalogue";
import PanierContenu from "./PanierContenu";

// Page du panier : lit le catalogue dans l'admin (cache d'1 minute), puis affiche le panier.
// Si le catalogue est indisponible, le panier fonctionne quand même (une icône remplace l'image).
export default async function CartPage() {
  const catalogue = await lireCataloguePageEnCache();
  return <PanierContenu catalogue={catalogue ?? []} />;
}
