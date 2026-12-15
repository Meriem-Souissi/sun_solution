import type { Metadata } from "next";
import { PROJECTS } from "@/data/projets";
import ProjectCard from "./components/ProjectCard";

// Titre de l'onglet : « Nos réalisations | Sun Solution » (grâce au modèle défini dans layout.tsx)
export const metadata: Metadata = {
  title: "Nos réalisations",
  description:
    "Centrales photovoltaïques, installations résidentielles, pompage solaire, éclairage public et systèmes Off-Grid réalisés par Sun Solution en Tunisie.",
};

const ProjectPage = () => {
  return (
    <main className="min-h-screen bg-(--cream) text-(--ink)">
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
            <div className="grid grid-cols-3 max-[960px]:grid-cols-2 max-[640px]:grid-cols-1 gap-[24px]">
              {PROJECTS.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>
      </section>
    </main>
  );
};

export default ProjectPage;
