import type { Metadata } from "next";
import ContactInfos from "@/components/ui/ContactInfos";
import { COORDONNEES_SECOURS, lireContenuPageEnCache } from "@/lib/contenu";
import EtudeForm from "./components/EtudeForm";

// Titre de l'onglet : « Demander une étude | Sun Solution » (grâce au modèle défini dans layout.tsx)
export const metadata: Metadata = {
  title: "Demander une étude",
  description:
    "Demandez votre étude photovoltaïque sans engagement en Tunisie : autorisation, autoproduction en basse ou moyenne tension, et pompage solaire.",
};

// Les coordonnées affichées à côté du formulaire viennent de l'admin (cache d'1 minute)
const Etude = async () => {
  const contenu = await lireContenuPageEnCache();
  return (
    <div className="min-h-screen bg-(--cream) text-(--ink)">
      {/* PAGE HERO */}
      <section className="pt-16 pb-9">
        <div className="max-w-180 mx-auto px-8">
          <div className="section-title">Étude sans engagement</div>
          <h1 className="text-(--ink) font-serif text-3xl sm:text-4xl md:text-5xl font-medium leading-tight">
            Passez à l&apos;Énergie Solaire en Toute Sérénité
          </h1>
          <p className="text-(--slate) text-base sm:text-lg mt-4 max-w-[54ch]">
            Obtenez une analyse personnalisée et découvrez instantanément vos
            économies d&apos;électricité grâce à nos solutions photovoltaïques
            sur mesure
          </p>
        </div>
      </section>

      {/* CONTACT MAIN SECTION */}
      <section className="pt-5 pb-28">
        <div className="max-w-290 mx-auto px-8 grid grid-cols-1 lg:grid-cols-[0.78fr_1.22fr] gap-12 lg:gap-16 items-start">
          {/* INFOS DE CONTACT (STICKY ON DESKTOP) */}
          <div className="lg:sticky lg:top-24 space-y-6">
            <h2 className="text-(--ink) font-serif text-2xl font-medium mb-2.5">
              Nous contacter
            </h2>
            <p className="text-(--slate) text-sm sm:text-base max-w-[40ch]">
              Une question avant de remplir le formulaire ? Contactez-nous
              directement.
            </p>

            <div className="space-y-4">
              <ContactInfos coordonnees={contenu?.coordonnees ?? COORDONNEES_SECOURS} />
            </div>
          </div>

          {/* FORMULAIRE MULTI-ÉTAPES */}
          <EtudeForm />
        </div>
      </section>
    </div>
  );
};

export default Etude;
