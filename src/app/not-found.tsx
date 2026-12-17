import type { Metadata } from "next";
import Link from "next/link";
import ArrowIcon from "@/components/icons/ArrowIcon";

// Titre de l'onglet : « Page introuvable | Sun Solution »
export const metadata: Metadata = {
  title: "Page introuvable",
};

// Quelques pages utiles pour continuer la visite
const liens = [
  { name: "Nos projets", href: "/projets" },
  { name: "Nos équipements", href: "/equipements" },
  { name: "Nous contacter", href: "/#contact" },
];

// Page affichée quand l'adresse n'existe pas (erreur 404)
export default function NotFound() {
  return (
    <section className="bg-(--cream) py-24 md:py-32">
      <div className="mx-auto max-w-180 px-8 text-center">
        <div className="section-title justify-center">Erreur 404</div>

        {/* Le grand « 404 », en orange comme les chiffres de l'accueil */}
        <p className="font-serif text-7xl md:text-8xl font-medium leading-none text-(--gold-deep)">
          404
        </p>

        <h1 className="mt-6 font-serif text-3xl md:text-4xl font-medium leading-tight text-(--ink)">
          Cette page est introuvable
        </h1>
        <p className="mx-auto mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-(--slate)">
          La page que vous cherchez n&apos;existe pas ou a été déplacée.
          Retournez à l&apos;accueil ou continuez votre visite.
        </p>

        {/* Les deux boutons, mêmes styles que ceux de l'accueil */}
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-(--forest) px-6 py-4 text-sm font-bold text-(--cream) shadow-[0_10px_22px_-10px_rgba(20,72,112,0.45)] transition-colors hover:bg-(--forest-deep)"
          >
            Retour à l&apos;accueil
            <ArrowIcon />
          </Link>
          <Link
            href="/devis"
            className="inline-flex items-center rounded-full border border-(--line) px-6 py-4 text-sm font-semibold text-(--ink) transition-colors hover:border-(--forest) hover:bg-(--forest)/5"
          >
            Demander une étude
          </Link>
        </div>

        {/* Liens vers les autres pages */}
        {/* <nav className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-(--line) pt-7 text-sm">
          {liens.map((lien) => (
            <Link
              key={lien.href}
              href={lien.href}
              className="font-medium text-(--forest) hover:text-(--gold-deep) transition-colors"
            >
              {lien.name}
            </Link>
          ))}
        </nav> */}
      </div>
    </section>
  );
}
