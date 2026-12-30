import { ChangeEvent } from "react";
import MessageErreur from "@/components/ui/MessageErreur";

type TextFieldProps = {
  label?: string; // le titre du champ (facultatif)
  name: string; // le nom du champ dans formData (ex : "nom")
  type?: string; // "text", "tel" ou "email"
  value: string; // le texte saisi
  placeholder: string;
  required?: boolean;
  erreur?: string; // le message d'erreur, affiché sous le champ (facultatif)
  maxLength?: number; // longueur maximum (200 par défaut, comme la vérification de l'admin)
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

// Champ texte : un titre, un input, et un message rouge en cas d'erreur
const TextField = ({
  label,
  name,
  type = "text",
  value,
  placeholder,
  required = true,
  erreur,
  maxLength = 200,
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
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(erreur)}
        aria-describedby={erreur ? `${name}-erreur` : undefined}
        className="w-full px-4 py-3 border border-(--line) rounded-lg text-sm bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) transition-colors aria-invalid:border-(--terracotta) aria-invalid:focus:border-(--terracotta)"
      />
      {erreur && <MessageErreur id={`${name}-erreur`} message={erreur} />}
    </div>
  );
};

export default TextField;
