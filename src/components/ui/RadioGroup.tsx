import { ChangeEvent } from "react";

type RadioGroupProps = {
  label: string; // le titre du groupe
  name: string; // le nom du champ dans formData (ex : "clientType")
  value: string; // la valeur choisie actuellement
  options: { value: string; label: string }[];
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  optionClassName?: string; // la taille des boutons (ex : "py-2 w-58")
};

// Groupe de boutons radio : un titre et un bouton par option
const RadioGroup = ({
  label,
  name,
  value,
  options,
  onChange,
  optionClassName = "py-2.5",
}: RadioGroupProps) => {
  return (
    <div>
      <label className="block text-xs font-semibold text-(--ink) mb-2">
        {label}
      </label>
      <div className="flex gap-2.5 flex-wrap">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex items-center gap-2 border rounded-full px-4 cursor-pointer text-xs transition-all ${optionClassName} ${
              value === option.value
                ? "border-(--forest) bg-(--sage) text-(--ink) font-semibold"
                : "border-(--line) text-(--slate)"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              className="accent-forest"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default RadioGroup;
