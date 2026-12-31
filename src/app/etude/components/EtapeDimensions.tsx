import { ChangeEvent } from "react";
import RadioGroup from "@/components/ui/RadioGroup";
import SelectField from "@/components/ui/SelectField";
import TextField from "@/components/ui/TextField";
import { FormState } from "@/types/etude";
import { troisEtagesPossible, type ErreursEtude } from "../validation";

type EtapeDimensionsProps = {
  formData: FormState; // les réponses, gardées dans EtudeForm
  erreurs: ErreursEtude; // une erreur par champ, affichée sous le champ
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
};

// Étape 3 : les distances, la toiture ou la source, et la structure
const EtapeDimensions = ({
  formData,
  erreurs,
  handleChange,
}: EtapeDimensionsProps) => {
  // Options du type de structure
  const optionsStructure = [
    { value: "un étage", label: "Un étage" },
    { value: "deux étages", label: "Deux étages" },
  ];
  if (troisEtagesPossible(formData)) {
    optionsStructure.push({ value: "trois étages", label: "Trois étages" });
  }

  return (
    <div className="animate-step-in space-y-4">
      {/* Pompage, sinon autorisation et autoproduction */}
      {formData.projectType === "pompage" ? (
        <>
          <TextField
            label="Distance entre le champ PV et le local de la motopompe *"
            name="distance_pv_motopompe"
            erreur={erreurs.distance_pv_motopompe}
            placeholder="Ex: 10 m"
            value={formData.distance_pv_motopompe}
            onChange={handleChange}
          />

          <RadioGroup
            label="Disponibilité de local motopompe *"
            name="localPump"
            value={formData.localPump}
            options={[
              { value: "oui", label: "Oui" },
              { value: "non", label: "Non" },
            ]}
            onChange={handleChange}
            optionClassName="py-2"
          />

          <RadioGroup
            label="Type de source *"
            name="typeSpring"
            value={formData.typeSpring}
            options={[
              { value: "puits", label: "Puits" },
              { value: "forage", label: "Forage" },
            ]}
            onChange={handleChange}
            optionClassName="py-2"
          />

          <RadioGroup
            label="Besoin *"
            name="pumpingNeed"
            value={formData.pumpingNeed}
            options={[
              { value: "saisonnier", label: "Saisonnier" },
              { value: "annuel", label: "Annuel" },
            ]}
            onChange={handleChange}
            optionClassName="py-2"
          />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Distance entre le champ PV (Structure) et l'onduleur *"
              name="d_pv_onduleur"
              erreur={erreurs.d_pv_onduleur}
              placeholder="Ex: 5m"
              value={formData.d_pv_onduleur}
              onChange={handleChange}
            />
            <TextField
              label="Distance entre l'onduleur et le compteur STEG *"
              name="d_onduleur_compteur"
              erreur={erreurs.d_onduleur_compteur}
              placeholder="Ex : 10m "
              value={formData.d_onduleur_compteur}
              onChange={handleChange}
            />
          </div>

          <TextField
            label="Distance entre le champ PV (Structure) et le regard de terre *"
            name="d_pv_regard"
            erreur={erreurs.d_pv_regard}
            placeholder="Ex: 10 m"
            value={formData.d_pv_regard}
            onChange={handleChange}
          />

          <div>
            <SelectField
              label="Type de toiture *"
              name="roofType"
              erreur={erreurs.roofType}
              value={formData.roofType}
              options={["Béton", "Auvent", "Charpente", "Autre à spécifier"]}
              onChange={handleChange}
            />
            {formData.roofType === "Autre à spécifier" && (
              <div className="mt-4">
                <TextField
                  name="roofTypeSpecified"
                  erreur={erreurs.roofTypeSpecified}
                  placeholder="Spécifier votre type de toiture"
                  value={formData.roofTypeSpecified}
                  onChange={handleChange}
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Pour tous les projets */}
      <RadioGroup
        label="Type de Structure *"
        name="structureType"
        value={formData.structureType}
        options={optionsStructure}
        onChange={handleChange}
        optionClassName="py-2"
      />
    </div>
  );
};

export default EtapeDimensions;
