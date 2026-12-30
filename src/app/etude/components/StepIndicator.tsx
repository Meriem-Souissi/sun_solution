import { Fragment } from "react";

type StepIndicatorProps = {
  step: 1 | 2 | 3; // l'étape actuelle
};

const ETAPES = [
  "Vos informations",
  "Détails du projet",
  "Dimensions de l'installation",
];

// Les ronds 1 - 2 - 3 au-dessus du formulaire
const StepIndicator = ({ step }: StepIndicatorProps) => {
  return (
    <div className="flex items-center gap-3 sm:gap-4 mb-7">
      {ETAPES.map((titre, index) => {
        const numero = index + 1; // index commence à 0

        return (
          <Fragment key={titre}>
            {/* Une ligne avant chaque étape, sauf la première */}
            {numero > 1 && (
              <div className="flex-1 max-[460px]:min-w-3 max-w-11.5 h-px bg-(--line)"></div>
            )}

            <div
              className={`flex items-center gap-2.5 text-sm font-semibold transition-colors ${step === numero ? "text-(--ink)" : "text-(--slate)"}`}
            >
              {/* Le rond est rempli si l'étape est atteinte */}
              <b
                className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center font-serif text-xs border transition-colors ${
                  step >= numero
                    ? "bg-(--forest) border-(--forest) text-(--cream)"
                    : "bg-(--sage) border-(--forest) text-(--forest)"
                }`}
              >
                {numero}
              </b>
              {/* Sous 460px, seul le titre de l'étape actuelle est visible */}
              <span className={step === numero ? "" : "max-[460px]:sr-only"}>
                {titre}
              </span>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
};

export default StepIndicator;
