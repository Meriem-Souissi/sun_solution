import { ChangeEvent } from "react";

type SelectFieldProps = {
  label: string; // le titre de la liste
  name: string; // le nom du champ dans formData (ex : "roofType")
  value: string; // l'option choisie actuellement
  options: string[]; // les textes de la liste
  placeholder?: string; // la première ligne, sans valeur
  required?: boolean;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
};

// Liste déroulante : un titre et un select
const SelectField = ({
  label,
  name,
  value,
  options,
  placeholder = "Choisir...",
  required = true,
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
        className="w-full px-4 py-3 border border-(--line) rounded-lg text-sm bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) transition-colors"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SelectField;
