"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import type { NewsSlide } from "@/types/contenu";

// Un document PDF ou un autre site s'ouvre dans un nouvel onglet ; une page du site, dans le même onglet
const ouvreNouvelOnglet = (lien: string) =>
  lien.startsWith("http") || lien.toLowerCase().endsWith(".pdf");

// Les nouveautés PUBLIÉES dans l'admin, dans l'ordre du carrousel (lues par la page d'accueil).
// Aucune nouveauté (ou contenu jamais reçu) : la section n'est pas affichée.
const NewsSection = ({ nouveautes }: { nouveautes: NewsSlide[] }) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByStep = (direction: number) => {
    if (!trackRef.current) return;
    // Un pas = la largeur d'une carte + l'espace entre deux cartes (gap-4 = 16 px)
    const card = trackRef.current.querySelector(".new-card");
    const step = card ? card.clientWidth + 16 : 340;
    trackRef.current.scrollBy({ left: step * direction, behavior: "smooth" });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const AUTOPLAY_DELAY = 4500;
    let timer: NodeJS.Timeout;

    const advance = () => {
      const isEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (isEnd) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const card = track.querySelector(".new-card");
        const step = card ? card.clientWidth + 16 : 340;
        track.scrollBy({ left: step, behavior: "smooth" });
      }
    };

    const startAutoplay = () => {
      clearInterval(timer);
      timer = setInterval(advance, AUTOPLAY_DELAY);
    };

    const stopAutoplay = () => clearInterval(timer);

    startAutoplay();

    track.addEventListener("mouseenter", stopAutoplay);
    track.addEventListener("mouseleave", startAutoplay);
    track.addEventListener("touchstart", stopAutoplay, { passive: true });

    return () => {
      stopAutoplay();
      track.removeEventListener("mouseenter", stopAutoplay);
      track.removeEventListener("mouseleave", startAutoplay);
      track.removeEventListener("touchstart", stopAutoplay);
    };
  }, []);

  if (nouveautes.length === 0) return null;

  return (
    <section id="nouveautés" className="pt-20 pb-20">
      <div className="max-w-290 mx-auto px-8">
        <div className="flex justify-between items-end gap-8 mb-10 flex-wrap">
          <div>
            <div className="section-title">Nos nouveautés</div>
            <h2 className="font-serif text-3xl md:text-4xl font-medium max-w-md">
              À la Une chez Sun Solution
            </h2>
            <p className="text-slateCustom text-base max-w-xl mt-2.5">
              Découvrez l&apos;actualité de notre entreprise : lancements de
              matériel solaire haute performance, offres d&apos;accompagnement
              STEG et nouvelles solutions de stockage.
            </p>
          </div>
          <div className="flex gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              className="cursor-pointer w-11.5 h-11.5 rounded-full border border-line bg-white text-ink flex items-center justify-center hover:bg-forest hover:text-cream hover:border-forest transition-colors"
              aria-label="Nouveauté précédente"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              className="cursor-pointer w-11.5 h-11.5 rounded-full border border-line bg-white text-ink flex items-center justify-center hover:bg-forest hover:text-cream hover:border-forest transition-colors"
              aria-label="Nouveauté suivante"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-8 px-8 max-w-290 mx-auto no-scrollbar"
      >
        {nouveautes.map((slide) => (
          <article
            key={slide.id}
            className="new-card flex-none container snap-start bg-(--white) rounded-2xl overflow-hidden border border-(--line) shadow-md group"
          >
            {/* Téléphone : image en haut, texte dessous. Ordinateur (md) : image à gauche, texte à droite */}
            <div className="flex flex-col md:flex-row h-full">
              {/* Image */}
              <div className="relative h-56 sm:h-72 md:h-auto md:min-h-95 md:w-[58%] shrink-0 overflow-hidden">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 680px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Texte : badge, titre, description, bouton */}
              <div className="flex flex-col justify-center items-start gap-4 p-6 md:p-10 grow">
                {slide.badge && (
                  <span className="text-[11.5px] font-bold leading-none px-3 py-1.5 rounded-full text-(--gold-deep) bg-(--sage)">
                    {slide.badge}
                  </span>
                )}
                <h3 className="font-serif text-2xl md:text-[28px] font-medium leading-tight text-(--ink)">
                  {slide.title}
                </h3>
                {slide.description && (
                  <p className="text-(--slate) text-[15px] leading-relaxed sm:text-justify hyphens-auto">
                    {slide.description}
                  </p>
                )}
                {/* Bouton : seulement si un texte ET un lien sont remplis */}
                {slide.ctaText && slide.ctaLink && (
                  <Link
                    href={slide.ctaLink}
                    className="blue-button w-auto! flex-none! mt-2"
                    {...(ouvreNouvelOnglet(slide.ctaLink) && {
                      target: "_blank",
                      rel: "noopener noreferrer",
                    })}
                  >
                    <span>{slide.ctaText}</span>
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default NewsSection;
