"use client";

import { useState } from "react";

import { Project } from "@/types/project";
import Image from "next/image";

const ProjectCard = ({ project }: { project: Project }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <article
      data-category={project.category}
      className="flex flex-col bg-(--white) border border-(--line) rounded-[18px] overflow-hidden transition-all duration-250 hover:-translate-y-1 hover:border-[#E8951A8C] hover:shadow-[0_26px_44px_-26px_rgba(23,36,46,0.35)] animate-[cardIn_.45s_ease_both]"
    >
      {/* MEDIA CONTAINER */}
      <div className="relative overflow-hidden bg-gradient-to-br from-sage to-cream-2 flex items-center grow justify-center h-[220px]">
        <span className="absolute top-4 left-4 z-10 px-3 py-[7px] bg-[rgba(255,255,255,0.96)] text-(--forest) border border-(--line) text-[11.5px] font-bold leading-none rounded-full">
          {project.category}
        </span>

        {/* Fallback SVG Placeholder */}
        <div className="text-(--forest-soft) opacity-[0.85]">
          {!imageError ? (
            <Image
              src={project.image}
              alt={`${project.title} — ${project.gov}`}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="absolute inset-0 object-cover transition-transform duration-600 hover:scale-106"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex flex-col items-center gap-3 text-(--forest-soft) text-center px-5">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="14" rx="1.2" />
                <path d="M3 9h18M3 14h18M9 4v14M15 4v14M8 21h8" />
              </svg>
              <span className="text-[12.5px] font-medium text-(--slate-custom)">
                {project.title}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* BODY CONTAINER */}
      <div className="flex flex-col grow p-[24px_24px_26px]">
        <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-(--gold-deep) mb-[10px]">
          <svg
            className="w-3.5 h-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          {project.gov}
        </div>

        <h3 className="font-serif font-medium leading-[1.25] text-(--ink) mb-2.5 text-[20px]">
          {project.title}
        </h3>

        <p className="text-slate leading-[1.6] grow mb-5.5 text-[14px] sm:text-justify hyphens-auto">
          {project.description}
        </p>

        <div className="flex items-baseline justify-between gap-3 pt-4 border-t border-(--line)">
          <span className="text-[13px] text-(--slate)">Puissance</span>
          <b className="font-serif font-medium text-(--forest) text-[24px]">
            {project.kwc >= 1000
              ? `${project.kwc / 1000} MWc`
              : `${project.kwc.toString().replace(".", ",")} kWc`}
          </b>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
