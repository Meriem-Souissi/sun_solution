import type { Metadata } from "next";
import ContenuIndisponible from "@/components/ui/ContenuIndisponible";
import { lireContenuPageEnCache } from "@/lib/contenu";
import ProjectCard from "./components/ProjectCard";

// Titre de l'onglet : « Nos réalisations | Sun Solution » (grâce au modèle défini dans layout.tsx)
export const metadata: Metadata = {
  title: "Nos réalisations",
  description:
    "Centrales photovoltaïques, installations résidentielles, pompage solaire, éclairage public et systèmes Off-Grid réalisés par Sun Solution en Tunisie.",
};

// Les projets PUBLIÉS dans l'admin, le plus récent en premier (cache d'1 minute)
const ProjectPage = async () => {
  const contenu = await lireContenuPageEnCache(); // null = contenu jamais reçu
  return (
    <div className="min-h-screen bg-(--cream) text-(--ink)">
      <section className="py-20 bg-(--cream)">
        <section className="pt-7 pb-9">
          <div className="mx-auto px-8 max-w-180">
            <div className="section-title">Nos références & succès</div>
            <h1 className="font-serif text-3xl md:text-5xl font-medium leading-tight text-(--ink) max-w-[18ch]">
              Ils font confiance à notre expertise solaire
            </h1>
            <p className="text-(--slate-custom) text-[16.5px] mt-4 max-w-[56ch] leading-relaxed">
              Découvrez quelques-unes de nos réalisations phares en Tunisie.
            </p>
          </div>
        </section>

        <section className="pb-[110px]">
          <div className="w-full max-w-[1160px] mx-auto px-[32px] max-[520px]:px-[20px]">
            {!contenu ? (
              <ContenuIndisponible titre="Projets momentanément indisponibles" />
            ) : contenu.projets.length === 0 ? (
              // Aucun projet publié dans l'admin
              <p className="text-center text-(--slate)">
                Nos réalisations seront bientôt présentées ici.
              </p>
            ) : (
              <div className="grid grid-cols-3 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-[24px]">
                {contenu.projets.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        </section>
      </section>
    </div>
  );
};

export default ProjectPage;
