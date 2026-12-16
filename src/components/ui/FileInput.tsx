import { ChangeEvent } from "react";

interface FileInputProps {
  label: string;
  required?: boolean;
  files: File[] | null;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: (index: number) => void;
}

// Champ de fichiers : on peut en choisir plusieurs et les supprimer un par un
const FileInput = ({
  label,
  required = false,
  files,
  onChange,
  onRemove,
}: FileInputProps) => {
  const filesArray = files ?? [];
  const hasFile = filesArray.length > 0;

  // Le texte dépend du nombre de fichiers choisis
  let text = "Choisir des fichiers — PDF, JPG, PNG";
  if (filesArray.length === 1) text = filesArray[0].name;
  if (filesArray.length > 1) text = `${filesArray.length} fichiers sélectionnés`;

  return (
    <div>
      <label className="block text-xs font-semibold text-(--ink) mb-2">
        {label}
      </label>
      <label
        className={`flex items-center gap-3 border rounded-lg p-3.5 cursor-pointer transition-all ${
          hasFile
            ? "border-(--forest) bg-(--sage)"
            : "border-dashed border-(--line) bg-(--cream) hover:border-(--forest)-soft"
        }`}
      >
        <svg
          className="w-4 h-4 text-forest shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M12 16V4M7 9l5-5 5 5" />
          <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
        <span
          className={`text-xs truncate ${hasFile ? "text-(--ink) font-semibold" : "text-slate-custom"}`}
        >
          {text}
        </span>

        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          required={required}
          multiple
          onChange={onChange}
          className="hidden"
        />
      </label>

      {/* La liste des fichiers, avec un bouton pour supprimer chacun */}
      {hasFile && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {filesArray.map((item, index) => (
            <li
              key={`${item.name}-${index}`}
              className="max-w-40 flex items-center justify-between gap-2 text-xs bg-(--cream) border border-(--line) rounded-md px-3 py-1.5"
            >
              <span className="truncate text-(--ink)">{item.name}</span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                title="Supprimer ce fichier"
                className="cursor-pointer text-(--ink) hover:text-(--terracotta) transition-colors shrink-0 p-0.5"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FileInput;
