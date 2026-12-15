import { Project } from "@/types/project";

export const PROJECTS: Project[] = [
  {
    id: "centrale-sidi-bouzid",
    category: "Centrale",
    kwc: 1000,
    gov: "Sidi Bouzid",
    title: "Centrale Photovoltaïque",
    description: "Réalisation d'une centrale en régime d'autorisation.",
    image: "/images/projets/centrale.jpg",
  },
  {
    id: "res-tunis",
    category: "Résidentiel",
    kwc: 2.2,
    gov: "Tunis",
    title: "Autoconsommation Résidentielle",
    description: "Installation en toiture plate avec revente du surplus.",
    image: "/images/projets/residentiel.jpg",
  },
  {
    id: "eclairage-zaghouan",
    category: "Collectivité",
    kwc: 11,
    gov: "Zaghouan",
    title: "Éclairage Public Solaire",
    description: "Système autonome de luminaires LED par modules solaires.",
    image: "/images/projets/eclairage-public.jpg",
  },
  {
    id: "pompage-gafsa",
    category: "Agriculture",
    kwc: 52,
    gov: "Gafsa",
    title: "Pompage Solaire Photovoltaïque",
    description:
      "Extraction et distribution d'eau automatisée pour l'irrigation.",
    image: "/images/projets/pompage.jpg",
  },
  {
    id: "tertiaire-mahdia",
    category: "Off-Grid",
    kwc: 5.5,
    gov: "Mahdia",
    title: "Toiture Solaire Tertiaire",
    description:
      "Système autonome d’alimentation électrique d’une habitation par modules solaires photovoltaïques Off-Grid.",
    image: "/images/projets/installation-off-grid.jpg",
  },

  {
    id: "centrale-palma",
    category: "Centrale",
    kwc: 504,
    gov: "Gafsa",
    title: "Centrale Photovoltaïque",
    description:
      "Réalisation et accompagnement des projets de centrales photovoltaïques sous le régime d’autoproduction, de l’étude à la mise en service.",
    image: "/images/projets/centrale-gafsa.jpg",
  },
  {
    id: "centrale-mecano",
    category: "Centrale",
    kwc: 165,
    gov: "Zaghouan",
    title: "Centrale Solaire Photovoltaïque",
    description:
      "Réalisation et accompagnement des projets de centrales photovoltaïques sous le régime d’autoproduction, de l’étude à la mise en service.",
    image: "/images/projets/centrale-zaghouan.jpg",
  },
];
