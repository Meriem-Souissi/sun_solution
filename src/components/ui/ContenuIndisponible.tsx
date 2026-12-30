import { TELEPHONE } from "@/lib/messagesEnvoi";

// Affiché quand des données de l'admin (catalogue, projets) n'ont pas pu être lues
// et qu'aucune version n'est en cache. « titre » : ex. « Catalogue momentanément indisponible ».
const ContenuIndisponible = ({ titre }: { titre: string }) => {
  return (
    <div
      role="alert"
      className="max-w-xl mx-auto my-10 rounded-2xl border border-(--line) bg-(--white) px-6 py-8 text-center"
    >
      <p className="font-serif text-xl font-medium text-(--ink) mb-2">
        {titre}
      </p>
      <p className="text-sm text-(--slate) leading-relaxed">
        Réessayez dans quelques minutes, ou appelez-nous au{" "}
        <a href={`tel:${TELEPHONE.replace(/\s/g, "")}`} className="font-semibold text-(--forest) whitespace-nowrap">
          {TELEPHONE}
        </a>
        .
      </p>
    </div>
  );
};

export default ContenuIndisponible;
