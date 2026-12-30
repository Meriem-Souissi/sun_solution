"use client";

import ArrowIcon from "@/components/icons/ArrowIcon";
import BlueButton from "@/components/ui/BlueButton";
import React, { useState } from "react";

const MOTO_POMPE_POWER = [
  { name: "5 HP", value: 5 },
  { name: "7.5 HP", value: 7.5 },
  { name: "10 HP", value: 10 },
  { name: "15 HP", value: 15 },
  { name: "20 HP", value: 20 },
  { name: "25 HP", value: 25 },
  { name: "30 HP", value: 30 },
  { name: "35 HP", value: 35 },
  { name: "40 HP", value: 40 },
];

// Règle donnée par le client : chaque variateur avec LA puissance de motopompe (en HP) qui lui convient.
// Si le client change d'avis, il suffit de modifier cette liste.
const VARIATOR_MODELS = [
  { name: "INVT GD100-PV (5 HP)", motopompe: 5 },
  { name: "INVT GD100-PV (7.5 ou 10 HP)", motopompe: 7.5 },
  { name: "INVT GD100-PV (10 ou 15 HP)", motopompe: 10 },
  { name: "INVT GD100-PV (15 ou 20 HP)", motopompe: 15 },
  { name: "INVT GD100-PV (20 ou 25 HP)", motopompe: 20 },
  { name: "INVT GD100-PV (25 ou 30 HP)", motopompe: 25 },
  { name: "INVT GD100-PV (30 ou 35 HP)", motopompe: 30 },
  { name: "INVT GD100-PV (35 ou 40 HP)", motopompe: 35 },
  { name: "INVT GD100-PV (45 ou 50 HP)", motopompe: 40 },
];

// Vérifie si le variateur choisi est compatible avec la puissance de la motopompe.
// Fonction simple, hors du composant : elle reçoit tout ce dont elle a besoin en paramètres.
function verifierCompatibilite(puissanceMotopompe: string, variateur: string) {
  if (puissanceMotopompe === "") {
    return {
      status: "Sélectionner la puissance de la motopompe",
      state: "pending", // pending, ok, bad
    };
  }

  // On retrouve le modèle choisi dans la liste
  const modele = VARIATOR_MODELS.find((m) => m.name === variateur);
  if (!modele) {
    return {
      status: "Sélectionner un modèle de variateur.",
      state: "pending",
    };
  }

  const puissance = parseFloat(puissanceMotopompe);

  // Compatible : le modèle choisi est celui prévu pour cette motopompe
  if (modele.motopompe === puissance) {
    return {
      status: `✅ Compatible ! Le variateur ${variateur} convient parfaitement à une motopompe de ${puissance} HP.`,
      state: "ok",
    };
  }

  // Incompatible : on cherche le bon modèle pour le proposer au visiteur
  const bonModele = VARIATOR_MODELS.find((m) => m.motopompe === puissance);
  return {
    status: `❌ Incompatible. Pour une motopompe de ${puissance} HP, choisissez le variateur ${bonModele?.name}.`,
    state: "bad",
  };
}

// Message affiché tant que l'utilisateur n'a pas cliqué sur « Vérifier la compatibilité »
const RESULTAT_INITIAL = {
  status:
    "Choisissez la puissance de la motopompe et un modèle, puis cliquez sur « Vérifier la compatibilité »",
  state: "pending",
};

const VariatorCompatibility = () => {
  const [motoPompePower, setmotoPompePower] = useState<string>("");
  const [selectedVariator, setSelectedVariator] = useState<string>("");

  // Résultat mémorisé : il ne change qu'au clic sur le bouton
  const [compatibilityResult, setCompatibilityResult] =
    useState(RESULTAT_INITIAL);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedVariator(e.target.value);
    setCompatibilityResult(RESULTAT_INITIAL); // la sélection a changé : l'ancien résultat n'est plus valable
  };

  // Clic sur « Vérifier la compatibilité » : on calcule puis on enregistre le résultat
  const handleVerifier = () => {
    setCompatibilityResult(
      verifierCompatibilite(motoPompePower, selectedVariator),
    );
  };

  return (
    <div className="bg-(--white) border border-(--line) rounded-[22px] p-6 sm:p-11 max-w-140 mx-auto mb-7 shadow-[0_30px_60px_-34px_rgba(20,72,112,0.35)]">
      <div className="mb-7">
        <div className="section-title"> Vérification Technique</div>
        <h2 className="font-serif text-2xl sm:text-[32px] font-medium text-(--ink) mb-3 leading-tight">
          Compatibilité{" "}
          <span className="italic text-(--forest)">Motopompe / Variateur</span>
        </h2>
        <p className="text-(--slate-custom) text-[15.5px] sm:text-justify hyphens-auto">
          Testez le dimensionnement de votre installation de pompage :
        </p>
      </div>

      {/* Sélectionner la puissance de la motopompe */}
      <div className="mb-5.5">
        <label
          htmlFor="puissanceMotopompe"
          className="block text-xs font-semibold text-(--ink) mb-2.5"
        >
          Puissance de la motopompe (HP)
        </label>
        <select
          id="puissanceMotopompe"
          value={motoPompePower}
          onChange={(e) => {
            setmotoPompePower(e.target.value);
            setCompatibilityResult(RESULTAT_INITIAL); // idem : on efface l'ancien résultat
          }}
          className="w-full px-4 py-3.5 bg-(--cream) border border-(--line) rounded-xl text-[15px] font-medium text-(--ink) cursor-pointer focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:ring-3 focus:ring-(--forest)/10 transition-all appearance-none bg-no-repeat bg-[position:right_16px_center] bg-[size:16px] pr-12"
        >
          <option value="">Sélectionnez la puissance de la motopompe</option>
          {MOTO_POMPE_POWER.map((power, index) => (
            <option key={index} value={power.value}>
              {power.name}
            </option>
          ))}
        </select>
      </div>

      {/* Select Type de variateur */}
      <div className="mb-5.5">
        <label
          htmlFor="typeVariateur"
          className="block text-xs font-semibold text-(--ink) mb-2.5"
        >
          Modèle du variateur (HP)
        </label>
        <select
          id="typeVariateur"
          value={selectedVariator}
          onChange={handleSelectChange}
          className="w-full px-4 py-3.5 bg-(--cream) border border-(--line) rounded-xl text-[15px] font-medium text-(--ink) cursor-pointer focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:ring-3 focus:ring-(--forest)/10 transition-all appearance-none bg-no-repeat bg-[position:right_16px_center] bg-[size:16px] pr-12"
        >
          <option value="">Sélectionnez un modèle</option>
          {VARIATOR_MODELS.map((model, index) => (
            <option key={index} value={model.name}>
              {model.name}
            </option>
          ))}
        </select>
      </div>

      {/* Bouton de test */}
      <BlueButton
        type="button"
        icon={<ArrowIcon />}
        onClick={handleVerifier}
        className="mb-6.5"
      >
        Vérifier la compatibilité
      </BlueButton>

      {/* Résultats dynamiques */}
      <div
        className="bg-(--cream) border border-(--line) rounded-2xl px-6.5 py-1"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 py-4.5">
          <span className="text-[14px] text-(--slate-custom)">Statut :</span>
          <span
            className={`font-semibold text-[15px] ml-auto leading-relaxed ${
              compatibilityResult.state === "ok"
                ? "text-ok"
                : compatibilityResult.state === "bad"
                  ? "text-(--terracotta)"
                  : "text-(--slate-custom) font-medium"
            }`}
          >
            {compatibilityResult.status}
          </span>
        </div>
      </div>
    </div>
  );
};
export default VariatorCompatibility;
