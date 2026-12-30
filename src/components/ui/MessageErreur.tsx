/*
  Petit message d'erreur rouge, affiché SOUS le champ à corriger.
  - `id` : relie le message au champ (aria-describedby sur le champ) ;
  - role="alert" : les lecteurs d'écran l'annoncent dès qu'il apparaît.
*/
export default function MessageErreur({
  id,
  message,
}: {
  id: string;
  message: string;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-(--terracotta)"
    >
      {/* Icône « ! » dans un cercle */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5M12 16h.01" />
      </svg>
      {message}
    </p>
  );
}
