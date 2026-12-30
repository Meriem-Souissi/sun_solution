import { ChangeEvent } from "react";
import RadioGroup from "@/components/ui/RadioGroup";
import TextField from "@/components/ui/TextField";
import { FormState } from "@/types/etude";
import type { ErreursEtude } from "../validation";

type EtapeClientProps = {
  formData: FormState; // les réponses, gardées dans EtudeForm
  erreurs: ErreursEtude; // une erreur par champ, affichée sous le champ
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

// Étape 1 : les coordonnées du client et le type de projet
const EtapeClient = ({ formData, erreurs, handleChange }: EtapeClientProps) => {
  return (
    <div className="animate-step-in space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Nom complet *"
          name="nom"
          maxLength={100}
          erreur={erreurs.nom}
          placeholder="Votre nom"
          value={formData.nom}
          onChange={handleChange}
        />
        <TextField
          label="Téléphone *"
          name="tel"
          maxLength={25}
          erreur={erreurs.tel}
          type="tel"
          placeholder="+216 ..."
          value={formData.tel}
          onChange={handleChange}
        />
      </div>

      <TextField
        label="Email *"
        name="email"
        maxLength={254}
        erreur={erreurs.email}
        type="email"
        placeholder="vous@exemple.com"
        value={formData.email}
        onChange={handleChange}
      />

      <TextField
        label="Adresse *"
        name="adresse"
        erreur={erreurs.adresse}
        placeholder="Adresse du site concerné"
        value={formData.adresse}
        onChange={handleChange}
      />

      {/* Type de client */}
      <RadioGroup
        label="Type de client *"
        name="clientType"
        value={formData.clientType}
        options={[
          { value: "physique", label: "Personne physique" },
          { value: "morale", label: "Raison sociale" },
        ]}
        onChange={handleChange}
      />

      {/* Matricule Fiscale (conditionnelle) */}
      {formData.clientType === "morale" && (
        <div className="animate-step-in pt-1">
          <TextField
            label="Matricule fiscale *"
            name="matricule"
            maxLength={50}
            erreur={erreurs.matricule}
            placeholder="Ex : 1234567/A/M/000"
            value={formData.matricule}
            onChange={handleChange}
          />
        </div>
      )}

      {/* Type de projet */}
      <div className="pt-2">
        <RadioGroup
          label="Type de projet *"
          name="projectType"
          value={formData.projectType}
          options={[
            { value: "autorisation", label: "Autorisation" },
            { value: "autoproduction", label: "Autoproduction" },
            { value: "pompage", label: "Pompage" },
          ]}
          onChange={handleChange}
        />
      </div>
    </div>
  );
};

export default EtapeClient;
