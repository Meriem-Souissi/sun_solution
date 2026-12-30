"use client";

import React, { useState, useMemo } from "react";
import { ProductModel } from "@/types/product";

// Le panneau utilisé pour le calcul : le module du catalogue de l'admin (sa puissance en Wc)
const PanelCompatibility = ({ panneau }: { panneau: ProductModel }) => {
  const puissancePanneau = panneau.power; // en Wc (ex. 550)
  const [kwcInput, setKwcInput] = useState<string>("");

  // Convertit la valeur saisie en nombre valide
  const numericKwc = useMemo(() => {
    const parsed = parseFloat(kwcInput.replace(",", "."));
    return isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [kwcInput]);

  // Calcul du nombre de modules requis (arrondi à l'entier supérieur)
  const panelCount = useMemo(() => {
    if (numericKwc <= 0) return 0;
    return Math.ceil((numericKwc * 1000) / puissancePanneau - 1e-9);
  }, [numericKwc, puissancePanneau]);

  // Calcul de la puissance totale estimée
  const estimatedPower = useMemo(() => {
    const totalKwc = (panelCount * puissancePanneau) / 1000;
    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(totalKwc);
  }, [panelCount, puissancePanneau]);

  // Accepte seulement un nombre en cours de saisie : chiffres, avec au plus une virgule ou un point (ex. 12,5)
  const handleChange = (valeur: string) => {
    if (/^\d*[.,]?\d*$/.test(valeur)) setKwcInput(valeur);
  };

  return (
    <div className="max-w-140 mx-auto bg-(--white) border border-(--line) rounded-[22px] p-6 sm:p-11 shadow-[0_30px_60px_-34px_rgba(20,72,112,0.35)]">
      <div className="section-title"> Simulateur solaire</div>
      {/* Titre */}
      <h2 className="font-serif text-(--ink) text-2xl sm:text-3xl md:text-[34px] font-medium leading-[1.14] tracking-tight mb-3 max-w-[15ch]">
        Calculez vos modules sur mesure
      </h2>

      <p className="text-(--slate-custom) text-[15.5px] mb-7.5 sm:text-justify hyphens-auto">
        Entrez la puissance crête à installer (kWc) :
      </p>

      <label
        htmlFor="calcKwc"
        className="block text-xs font-semibold text-(--slate-custom) mb-2.5"
      >
        Puissance crête (kWc)
      </label>

      {/* Champ de saisie (même style que le champ « Puissance Crête PV » du calculateur d'onduleur) */}
      <input
        id="calcKwc"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="Ex. : 12,5"
        value={kwcInput}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full px-4 py-3 bg-(--cream) border border-(--line) rounded-xl font-serif text-[22px] font-medium text-(--ink) placeholder:text-[#b4b9bd] focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:ring-3 focus:ring-(--forest)/10 transition-all"
      />

      {/* Résultats du calcul */}
      <dl
        className="mt-6.5 bg-(--cream) border border-(--line) rounded-2xl px-4.5 sm:px-6.5 py-0.5"
        aria-live="polite"
      >
        <div className="flex items-baseline justify-between gap-4 py-5 border-b border-(--line)">
          <dt className="text-[14.5px] text-(--slate-custom)">
            Nombre de modules requis :
          </dt>
          <dd className="font-serif font-medium text-2xl sm:text-[28px] text-(--forest) text-right leading-none">
            {panelCount} {panelCount > 1 ? "modules" : "module"}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4 py-5">
          <dt className="text-[14.5px] text-(--slate-custom)">
            Puissance totale estimée :
          </dt>
          <dd className="font-serif font-medium text-2xl sm:text-[28px] text-(--ink) text-right leading-none">
            {estimatedPower} kWc
          </dd>
        </div>
      </dl>

      <p className="mt-4.5 text-[12.5px] text-(--slate-custom) leading-normal sm:text-justify hyphens-auto">
        Calcul basé sur des modules de {panneau.power} Wc ({panneau.name}).
        Estimation indicative, sujette à étude technique.
      </p>
    </div>
  );
};

export default PanelCompatibility;
