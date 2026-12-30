"use client";

import PanierIcon from "@/components/icons/PanierIcon";
import { ajouterAuPanier } from "@/lib/panier";
import Toast from "@/components/ui/Toast";
import MessageErreur from "@/components/ui/MessageErreur";
import { useToast } from "@/hooks/useToast";
import { useRef, useState } from "react";

const VARIATOR_MODELS = [
  { name: "INVT GD100-PV (5 HP)", power: 5 },
  { name: "INVT GD100-PV (7.5 HP)", power: 7.5 },
  { name: "INVT GD100-PV (10 HP)", power: 10 },
  { name: "INVT GD100-PV (15 HP)", power: 15 },
  { name: "INVT GD100-PV (20 HP)", power: 20 },
  { name: "INVT GD100-PV (25 HP)", power: 25 },
  { name: "INVT GD100-PV (30 HP)", power: 30 },
  { name: "INVT GD100-PV (35 HP)", power: 35 },
  { name: "INVT GD100-PV (40 HP)", power: 40 },
  { name: "INVT GD100-PV (45 HP)", power: 45 },
  { name: "INVT GD100-PV (50 HP)", power: 50 },
];

const VariatorOrderSection = () => {
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const { message, visible, afficher } = useToast(); // message de confirmation
  const [erreurModele, setErreurModele] = useState(false); // true = « Ajouter » cliqué sans modèle
  const champModele = useRef<HTMLSelectElement>(null); // pour placer le curseur dans le champ

  // Gestion de la quantité
  const modifierQuantite = (valeur: number) => {
    setQuantity((prev) => Math.max(1, prev + valeur));
  };

  // Clic sur le bouton : on vérifie le modèle, on ajoute, puis on confirme
  const handleAjouter = () => {
    if (!selectedModel) {
      // Pas d'alerte : le champ passe en rouge, un message apparaît dessous, et le curseur y est placé
      setErreurModele(true);
      champModele.current?.focus();
      return;
    }

    ajouterAuPanier(selectedModel, quantity);
    // Confirmation : le même toast que sur la page Équipements
    afficher(
      `Succès ! ${quantity} unité(s) de "${selectedModel}" ajoutée(s) au panier.`,
    );
  };

  return (
    <div className="bg-(--white) border border-(--line) rounded-[22px] p-6 sm:p-11 max-w-140 mx-auto shadow-[0_30px_60px_-34px_rgba(20,72,112,0.35)]">
      <div className="mb-7">
        <div className="section-title"> Passez votre commande</div>
        <p className="text-(--slate-custom) text-[15.5px] sm:text-justify hyphens-auto">
          Sélectionnez votre produit
        </p>
      </div>

      {/* Select Type d'onduleur commande */}
      <div className="mb-5.5">
        <label
          htmlFor="modeleVariateurCommande"
          className="block text-xs font-semibold text-(--ink) mb-2.5"
        >
          Puissance de variateur
        </label>
        <select
          id="modeleVariateurCommande"
          ref={champModele}
          aria-invalid={erreurModele}
          aria-describedby={erreurModele ? "modeleVariateurCommande-erreur" : undefined}
          value={selectedModel}
          onChange={(e) => {
            setSelectedModel(e.target.value);
            setErreurModele(false); // un modèle est choisi : l'erreur disparaît
          }}
          className="w-full px-4 py-3.5 bg-(--cream) border border-(--line) rounded-xl text-[15px] font-medium text-(--ink) cursor-pointer focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:ring-3 focus:ring-(--forest)/10 transition-all appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23144870\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'><path d=\'M6 9l6 6 6-6\'/></svg>')] bg-no-repeat bg-[position:right_16px_center] bg-[size:16px] pr-12 aria-invalid:border-(--terracotta) aria-invalid:focus:border-(--terracotta) aria-invalid:focus:ring-(--terracotta)/10"
        >
          <option value="">Sélectionnez un modèle</option>
          {VARIATOR_MODELS.map((model, idx) => (
            <option key={idx} value={model.name}>
              {model.name}
            </option>
          ))}
        </select>
        {erreurModele && (
          <MessageErreur id="modeleVariateurCommande-erreur" message="Veuillez choisir un modèle." />
        )}
      </div>

      {/* Sélecteur de quantité */}
      <div className="mb-7">
        <label
          htmlFor="quantiteArticle"
          className="block text-xs font-semibold text-(--ink) mb-2.5"
        >
          Quantité à commander / réserver :
        </label>

        <div className="inline-flex items-center gap-1.5 bg-(--cream) border border-(--line) rounded-full p-1.5 transition-colors focus-within:border-(--forest) focus-within:bg-(--white)">
          <button
            type="button"
            onClick={() => modifierQuantite(-1)}
            className="w-10.5 h-10.5 rounded-full flex items-center justify-center bg-(--white) border border-(--line) text-(--forest) hover:bg-(--forest) hover:border-(--forest) hover:text-(--cream) transition-colors cursor-pointer shrink-0"
            aria-label="Diminuer la quantité"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M5 12h14" />
            </svg>
          </button>

          <input
            type="number"
            id="quantiteArticle"
            value={quantity}
            min="1"
            max="10000"
            onChange={(e) =>
              setQuantity(Math.max(1, parseInt(e.target.value) || 1))
            }
            className="w-18 py-1 text-center border-none bg-transparent font-serif text-[22px] font-medium text-(--ink) focus:outline-none"
          />

          <button
            type="button"
            onClick={() => modifierQuantite(1)}
            className="w-10.5 h-10.5 rounded-full flex items-center justify-center bg-(--white) border border-(--line) text-(--forest) hover:bg-(--forest) hover:border-(--forest) hover:text-(--cream) transition-colors cursor-pointer shrink-0"
            aria-label="Augmenter la quantité"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bouton d'ajout au panier */}
      <button
        type="button"
        onClick={handleAjouter}
        className="flex items-center justify-center gap-2.5 w-full py-4 px-7 bg-(--forest) text-(--cream) rounded-full font-bold text-[15px] shadow-[0_14px_28px_-12px_rgba(20,72,112,0.5)] hover:bg-(--forest-deep) hover:-translate-y-0.5 transition-all cursor-pointer"
      >
        <PanierIcon />
        <span>Ajouter au panier</span>
      </button>

      <Toast message={message} visible={visible} />
    </div>
  );
};
export default VariatorOrderSection;
