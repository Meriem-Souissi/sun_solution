import { ChangeEvent } from "react";

type TextFieldProps = {
  label?: string; // le titre du champ (facultatif)
  name: string; // le nom du champ dans formData (ex : "nom")
  type?: string; // "text", "tel" ou "email"
  value: string; // le texte saisi
  placeholder: string;
  required?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

// Champ texte : un titre et un input
const TextField = ({
  label,
  name,
  type = "text",
  value,
  placeholder,
  required = true,
  onChange,
}: TextFieldProps) => {
  return (
    <div>
      {label && (
        <label
          htmlFor={name}
          className="block text-xs font-semibold text-(--ink) mb-2"
        >
          {label}
        </label>
      )}

      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-3 border border-(--line) rounded-lg text-sm bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) transition-colors"
      />
    </div>
  );
};

export default TextField;
