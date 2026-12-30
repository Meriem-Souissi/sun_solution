"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import type { NewsSlide } from "@/types/contenu";

// Les nouveautés PUBLIÉES dans l'admin, dans l'ordre du carrousel (lues par la page d'accueil).
// Aucune nouveauté (ou contenu jamais reçu) : la section n'est pas affichée.
const NewsSection = ({ nouveautes }: { nouveautes: NewsSlide[] }) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByStep = (direction: number) => {
    if (!trackRef.current) return;
    const card = trackRef.current.querySelector(".project-card");
    const step = card ? card.clientWidth + 24 : 340;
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
        const card = track.querySelector(".project-card");
        const step = card ? card.clientWidth + 24 : 340;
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
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-8 max-w-290 mx-auto no-scrollbar"
      >
        {nouveautes.map((slide) => (
          <div
            key={slide.id}
            className="new-card flex-none container snap-start bg-(--white) rounded-2xl overflow-hidden border border-(--line) shadow-md group"
          >
            {/* w-70 md:w-85 */}
            <div className="h-95 relative">
              {/* overflow-hidden */}
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            {/* <div className="p-6"> */}
            {/* <span className="inline-block text-[11.5px] font-bold tracking-wider text-(--gold-deep) bg-(--sage) px-3 py-1 rounded-full mb-3">
                {slide.badge}
              </span> */}
            {/* <span className="absolute top-4 left-4 z-10 text-[11.5px] font-bold leading-none px-3 py-1.5 rounded-full text-(--gold-deep) bg-(--sage) mb-3">
                {slide.badge}
              </span> */}
            {/* <h3 className="font-serif text-lg font-medium mb-2">
                {slide.title}
              </h3> */}
            {/* <p className="text-slateCustom text-sm leading-relaxed">
                {slide.description}
              </p> */}
            {/* </div> */}
          </div>
        ))}
      </div>
    </section>
  );
};

export default NewsSection;
