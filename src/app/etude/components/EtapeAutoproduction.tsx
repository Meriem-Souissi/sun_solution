import { ChangeEvent } from "react";
import FileInput from "@/components/ui/FileInput";
import RadioGroup from "@/components/ui/RadioGroup";
import SelectField from "@/components/ui/SelectField";
import TextField from "@/components/ui/TextField";
import { FormState } from "@/types/etude";
import type { ErreursEtude } from "../validation";

type EtapeAutoproductionProps = {
  formData: FormState; // les réponses, gardées dans EtudeForm
  erreurs: ErreursEtude; // une erreur par champ, affichée sous le champ
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  handleFileChange: (
    key: keyof FormState,
    e: ChangeEvent<HTMLInputElement>,
  ) => void;
  supprimerFichier: (key: keyof FormState, index: number) => void;
};

// Étape 2 (autoproduction) : le site, puis la basse ou la moyenne tension
const EtapeAutoproduction = ({
  formData,
  erreurs,
  handleChange,
  handleFileChange,
  supprimerFichier,
}: EtapeAutoproductionProps) => {
  return (
    <div className="space-y-4">
      {/* Une personne physique a seulement la basse tension */}
      {formData.clientType === "morale" ? (
        <RadioGroup
          label="Type de projet *"
          name="tensionType"
          value={formData.tensionType}
          options={[
            { value: "bt", label: "Basse tension" },
            { value: "mt", label: "Moyenne tension" },
          ]}
          onChange={handleChange}
        />
      ) : (
        <span className="block text-xs font-semibold text-(--gold-deep) tracking-wider uppercase mb-3">
          Basse tension
        </span>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Site d'implantation *"
          name="pSite"
          erreur={erreurs.pSite}
          placeholder="Localisation du site"
          value={formData.pSite}
          onChange={handleChange}
        />
        <TextField
          label="Référence *"
          name="pReference"
          erreur={erreurs.pReference}
          placeholder="Référence"
          value={formData.pReference}
          onChange={handleChange}
        />
      </div>

      {/* Basse tension */}
      {formData.tensionType === "bt" && (
        <div className="animate-step-in mt-4 pt-4 border-t border-dashed border-(--line) space-y-4">
          {formData.clientType === "morale" ? (
            <span className="block text-xs font-semibold text-(--gold-deep) tracking-wider uppercase mb-3">
              Basse tension
            </span>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FileInput
              label="Le compteur *"
              required={true}
              name="btCompteurFile"
              files={formData.btCompteurFile}
              erreur={erreurs.btCompteurFile}
              onChange={(e) => handleFileChange("btCompteurFile", e)}
              onRemove={(index) => supprimerFichier("btCompteurFile", index)}
            />
            <FileInput
              label="Le disjoncteur *"
              required={true}
              name="btDisjoncteurFile"
              files={formData.btDisjoncteurFile}
              erreur={erreurs.btDisjoncteurFile}
              onChange={(e) => handleFileChange("btDisjoncteurFile", e)}
              onRemove={(index) => supprimerFichier("btDisjoncteurFile", index)}
            />
          </div>
        </div>
      )}

      {/* Moyenne tension */}
      {formData.tensionType === "mt" && (
        <div className="animate-step-in mt-4 pt-4 border-t border-dashed border-(--line) space-y-4">
          <span className="block text-xs font-semibold text-(--gold-deep) tracking-wider uppercase mb-3">
            Moyenne tension
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <SelectField
                label="Secteur d'activité *"
                name="mtSecteur"
                erreur={erreurs.mtSecteur}
                value={formData.mtSecteur}
                options={["Industrie", "Hôtel", "Autre à spécifier"]}
                onChange={handleChange}
              />
              {formData.mtSecteur === "Autre à spécifier" && (
                <div className="mt-4">
                  <TextField
                    name="mtSecteurSpecified"
                    erreur={erreurs.mtSecteurSpecified}
                    placeholder="Ex : agroalimentaire, textile..."
                    value={formData.mtSecteurSpecified}
                    onChange={handleChange}
                  />
                </div>
              )}
            </div>
            <TextField
              label="Consommation annuelle d'électricité *"
              name="mtConso"
              erreur={erreurs.mtConso}
              placeholder="Ex : 1 200 kWh/an"
              value={formData.mtConso}
              onChange={handleChange}
            />
          </div>

          <FileInput
            label="Les 12 dernières factures *"
            required={true}
            name="mtFacturesFiles"
            files={formData.mtFacturesFiles}
            erreur={erreurs.mtFacturesFiles}
            onChange={(e) => handleFileChange("mtFacturesFiles", e)}
            onRemove={(index) => supprimerFichier("mtFacturesFiles", index)}
          />

          <RadioGroup
            label="Courbe de charge disponible ? *"
            name="courbeCharge"
            value={formData.courbeCharge}
            options={[
              { value: "oui", label: "Oui" },
              { value: "non", label: "Non" },
            ]}
            onChange={handleChange}
            optionClassName="py-2"
          />

          {formData.courbeCharge === "oui" && (
            <div className="animate-step-in">
              <FileInput
                label="La courbe de charge *"
                required
                name="mtCourbeFile"
                files={formData.mtCourbeFile}
                erreur={erreurs.mtCourbeFile}
                onChange={(e) => handleFileChange("mtCourbeFile", e)}
                onRemove={(index) => supprimerFichier("mtCourbeFile", index)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Puissance souscrite *"
              name="mtPuissance"
              erreur={erreurs.mtPuissance}
              placeholder="Ex : 500 kVA"
              value={formData.mtPuissance}
              onChange={handleChange}
            />
            <SelectField
              label="Horaire de fonctionnement *"
              name="mtHoraire"
              erreur={erreurs.mtHoraire}
              value={formData.mtHoraire}
              options={[
                "De jour (6h - 18h)",
                "De nuit (18h - 6h)",
                "En continu (24h/24h)",
                "Horaires variables selon la saison",
              ]}
              onChange={handleChange}
            />
          </div>

          <RadioGroup
            label="Type de surfaces disponibles pour les PV *"
            name="mtTypeSuperficie"
            value={formData.mtTypeSuperficie}
            options={[
              {
                value: "Toiture plate (terrasse)",
                label: "Toiture plate (terrasse)",
              },
              {
                value: "Toiture inclinée (charpente)",
                label: "Toiture inclinée (charpente)",
              },
              {
                value: "Terrain au sol (parking, champ)",
                label: "Terrain au sol (parking, champ)",
              },
              {
                value: "Ombrière de parking",
                label: "Ombrière de parking",
              },
            ]}
            onChange={handleChange}
            optionClassName="py-2 w-58"
          />

          <div>
            <label className="block text-xs font-semibold text-(--ink) mb-2">
              Superficie approximative disponible *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Surface de toiture *"
                name="mtSuperficieToiture"
                erreur={erreurs.mtSuperficieToiture}
                placeholder="Votre surface de toiture (m²)"
                value={formData.mtSuperficieToiture}
                onChange={handleChange}
              />
              <TextField
                label="Surface de terrain *"
                name="mtSuperficieTerrain"
                erreur={erreurs.mtSuperficieTerrain}
                placeholder="Votre surface de terrain (m²)"
                value={formData.mtSuperficieTerrain}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EtapeAutoproduction;
