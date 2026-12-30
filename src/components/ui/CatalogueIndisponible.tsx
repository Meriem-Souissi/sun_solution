import { TELEPHONE } from "@/lib/messagesEnvoi";

// Affiché quand le catalogue n'a pas pu être lu dans l'admin (et qu'aucune version n'est en cache)
const CatalogueIndisponible = () => {
  return (
    <div
      role="alert"
      className="max-w-xl mx-auto my-10 rounded-2xl border border-(--line) bg-(--white) px-6 py-8 text-center"
    >
      <p className="font-serif text-xl font-medium text-(--ink) mb-2">
        Catalogue momentanément indisponible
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

export default CatalogueIndisponible;
