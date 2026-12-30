import { ChangeEvent } from "react";
import FileInput from "@/components/ui/FileInput";
import TextField from "@/components/ui/TextField";
import { FormState } from "@/types/devis";
import type { ErreursDevis } from "../validation";

type EtapeAutorisationProps = {
  formData: FormState; // les réponses, gardées dans DevisForm
  erreurs: ErreursDevis; // une erreur par champ, affichée sous le champ
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleFileChange: (
    key: keyof FormState,
    e: ChangeEvent<HTMLInputElement>,
  ) => void;
  supprimerFichier: (key: keyof FormState, index: number) => void;
};

// Étape 2 (autorisation) : les documents, la puissance, la surface et le site
const EtapeAutorisation = ({
  formData,
  erreurs,
  handleChange,
  handleFileChange,
  supprimerFichier,
}: EtapeAutorisationProps) => {
  return (
    <div className="space-y-4">
      {/* Les documents */}
      <FileInput
        required={true}
        label="Titre *"
        name="aTitreFile"
        files={formData.aTitreFile}
        erreur={erreurs.aTitreFile}
        onChange={(e) => handleFileChange("aTitreFile", e)}
        onRemove={(index) => supprimerFichier("aTitreFile", index)}
      />
      <FileInput
        required={true}
        label="Étude préliminaire de raccordement à la STEG *"
        name="aStegFile"
        files={formData.aStegFile}
        erreur={erreurs.aStegFile}
        onChange={(e) => handleFileChange("aStegFile", e)}
        onRemove={(index) => supprimerFichier("aStegFile", index)}
      />
      <FileInput
        required={true}
        label="Accord du ministère de l'Agriculture *"
        name="aAgriFile"
        files={formData.aAgriFile}
        erreur={erreurs.aAgriFile}
        onChange={(e) => handleFileChange("aAgriFile", e)}
        onRemove={(index) => supprimerFichier("aAgriFile", index)}
      />

      {/* Le projet */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Puissance *"
          name="aPuissance"
          erreur={erreurs.aPuissance}
          placeholder="Ex : 250 kWc"
          value={formData.aPuissance}
          onChange={handleChange}
        />
        <TextField
          label="Surface *"
          name="aSurface"
          erreur={erreurs.aSurface}
          placeholder="Ex : 3 000 m²"
          value={formData.aSurface}
          onChange={handleChange}
        />
      </div>

      <TextField
        label="Site d'implantation *"
        name="aSite"
        erreur={erreurs.aSite}
        placeholder="Localisation du site"
        value={formData.aSite}
        onChange={handleChange}
      />
    </div>
  );
};

export default EtapeAutorisation;
