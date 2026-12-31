import { ChangeEvent } from "react";
import SelectField from "@/components/ui/SelectField";
import TextField from "@/components/ui/TextField";
import { TYPES_CULTURE } from "@/data/formEtude";
import { FormState } from "@/types/etude";
import type { ErreursEtude } from "../validation";

type EtapePompageProps = {
  formData: FormState; // les réponses, gardées dans EtudeForm
  erreurs: ErreursEtude; // une erreur par champ, affichée sous le champ
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
};

// Étape 2 (pompage) : la moto pompe, l'espace des modules et la culture
const EtapePompage = ({
  formData,
  erreurs,
  handleChange,
}: EtapePompageProps) => {
  return (
    <div className="space-y-4">
      <TextField
        label="Puissance de la motopompe *"
        name="pPuissanceMoteur"
        erreur={erreurs.pPuissanceMoteur}
        placeholder="En chevaux (HP)"
        value={formData.pPuissanceMoteur}
        onChange={handleChange}
      />

      <TextField
        label="Niveau de l'eau HMT *"
        name="pWaterLevel"
        erreur={erreurs.pWaterLevel}
        placeholder="Ex: 2m"
        value={formData.pWaterLevel}
        onChange={handleChange}
      />

      <TextField
        label="Site d'implantation *"
        name="pSiteImplantation"
        erreur={erreurs.pSiteImplantation}
        placeholder="Localisation ..."
        value={formData.pSiteImplantation}
        onChange={handleChange}
      />

      {/* Espace pour les modules */}
      <div>
        <SelectField
          label="Espace pour la fixation des modules *"
          name="pEspaceModules"
          erreur={erreurs.pEspaceModules}
          placeholder="Choisir ..."
          value={formData.pEspaceModules}
          options={["Au sol", "Sur toiture", "Autre à spécifier"]}
          onChange={handleChange}
        />
        {formData.pEspaceModules === "Autre à spécifier" && (
          <div className="mt-4">
            <TextField
              name="pEspaceModulesSpecifier"
              erreur={erreurs.pEspaceModulesSpecifier}
              placeholder="Spécifier l'espace pour fixation des modules"
              value={formData.pEspaceModulesSpecifier}
              onChange={handleChange}
            />
          </div>
        )}
      </div>

      {/* Type de culture */}
      <div>
        <SelectField
          label="Type de culture *"
          name="pTypesCulture"
          erreur={erreurs.pTypesCulture}
          placeholder="Sélectionnez le type de culture"
          value={formData.pTypesCulture}
          options={TYPES_CULTURE}
          onChange={handleChange}
        />
        {formData.pTypesCulture === "Autre à spécifier" && (
          <div className="mt-4">
            <TextField
              name="pTypesCultureSpecifier"
              erreur={erreurs.pTypesCultureSpecifier}
              placeholder="Spécifier votre type de culture"
              value={formData.pTypesCultureSpecifier}
              onChange={handleChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default EtapePompage;
