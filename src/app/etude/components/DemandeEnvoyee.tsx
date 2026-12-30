import BlueButton from "@/components/ui/BlueButton";

type DemandeEnvoyeeProps = {
  reference?: string; // « ET-2026-017 », donnée par l'admin (utile si le client nous appelle)
  handleReset: () => void;
};

// Message affiché quand la demande est envoyée
const DemandeEnvoyee = ({ reference, handleReset }: DemandeEnvoyeeProps) => {
  return (
    <div className="bg-(--white) border border-(--line) rounded-2xl p-8 sm:p-10 shadow-xl flex flex-col items-center text-center animate-step-in">
      <div className="w-15 h-15 rounded-full bg-(--sage) text-forest flex items-center justify-center mb-5">
        <svg
          className="w-7 h-7"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <h3 className="font-serif text-2xl font-medium mb-2.5">
        Demande envoyée
      </h3>
      <p className="text-(--slate) text-sm sm:text-base max-w-[38ch] leading-relaxed mb-7">
        Merci, votre demande
        {reference && (
          <>
            {" "}
            <strong className="text-(--ink) whitespace-nowrap">{reference}</strong>
          </>
        )}{" "}
        a bien été reçue. Notre équipe l&apos;étudie et vous recontacte sous
        48h ouvrées.
      </p>
      {/* Vide le formulaire et revient à l'étape 1 */}
      <BlueButton type="button" onClick={handleReset}>
        Envoyer une nouvelle demande
      </BlueButton>
    </div>
  );
};

export default DemandeEnvoyee;
