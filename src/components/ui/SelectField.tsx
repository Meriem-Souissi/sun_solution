import { ChangeEvent } from "react";
import MessageErreur from "@/components/ui/MessageErreur";

type SelectFieldProps = {
  label: string; // le titre de la liste
  name: string; // le nom du champ dans formData (ex : "roofType")
  value: string; // l'option choisie actuellement
  options: string[]; // les textes de la liste
  placeholder?: string; // la première ligne, sans valeur
  required?: boolean;
  erreur?: string; // le message d'erreur, affiché sous la liste (facultatif)
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
};

// Liste déroulante : un titre, un select, et un message rouge en cas d'erreur
const SelectField = ({
  label,
  name,
  value,
  options,
  placeholder = "Choisir...",
  required = true,
  erreur,
  onChange,
}: SelectFieldProps) => {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-xs font-semibold text-(--ink) mb-2"
      >
        {label}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(erreur)}
        aria-describedby={erreur ? `${name}-erreur` : undefined}
        className="w-full px-4 py-3 border border-(--line) rounded-lg text-sm bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) transition-colors aria-invalid:border-(--terracotta) aria-invalid:focus:border-(--terracotta)"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {erreur && <MessageErreur id={`${name}-erreur`} message={erreur} />}
    </div>
  );
};

export default SelectField;
