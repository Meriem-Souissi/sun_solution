import type { Metadata } from "next";
import { PRODUCTS } from "@/data/products";
import ProductCard from "./components/ProductCard";
import TrustBar from "./components/TrustBar";

// Titre de l'onglet : « Équipements | Sun Solution » (grâce au modèle défini dans layout.tsx)
export const metadata: Metadata = {
  title: "Équipements",
  description:
    "Modules photovoltaïques, onduleurs, batteries de stockage et variateurs certifiés, compatibles STEG. Fiches techniques et calculateurs de compatibilité.",
};

const Products = () => {
  return (
    <main className="bg-(--cream) min-h-screen text-(--ink)">
      {/* SECTION NOS ÉQUIPEMENTS */}
      <section className="py-20 bg-(--cream)">
        {/* HERO SECTION */}
        <section className="pt-7 pb-9">
          <div className="mx-auto px-8 max-w-180">
            <div className="section-title">
              Équipements de haute performance
            </div>
            <h1 className="font-serif text-3xl md:text-5xl font-medium leading-tight text-(--ink) max-w-[18ch]">
              Nos équipements photovoltaïques
            </h1>
            <p className="text-slate-custom text-[16.5px] mt-4 max-w-[56ch] leading-relaxed">
              Fournisseur de référence en équipements solaires certifiés. De la
              fourniture de modules haute efficacité aux onduleurs et batteries
              de stockage, nous accompagnons les particuliers et professionnels
              vers une autonomie énergétique rentable.
            </p>
          </div>
        </section>

        {/* PRODUITS GRID */}
        <section className="pt-6 pb-28">
          <div className="max-w-[1160px] mx-auto px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 items-stretch">
              {PRODUCTS.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      </section>

      {/* TRUST STRIP SECTION */}
      <TrustBar />
    </main>
  );
};
export default Products;
