/*
  Écran de chargement du site (squelette), comme dans l'espace admin.
  Next.js l'affiche AUTOMATIQUEMENT à la place du contenu pendant qu'une page se charge
  (utile avec une connexion lente). Le menu du haut et le pied de page restent affichés.
  Squelette STANDARD, valable pour toutes les pages : un en-tête (petit titre, grand titre,
  texte d'introduction), puis un grand cadre de contenu (sous-titre, texte, deux champs, un bouton).
  Il sert aussi pendant l'attente du calculateur d'onduleur (voir calculateurs/onduleur/page.tsx).
*/

// Un bloc gris : la taille est donnée par className
function Bloc({ className }: { className: string }) {
  return <div className={`rounded-lg bg-(--line) ${className}`} />;
}

export default function Chargement() {
  return (
    // role="status" + texte caché : annonce « Chargement de la page… » aux lecteurs d'écran.
    // min-h-screen : le squelette remplit l'écran, le pied de page reste hors de vue pendant le chargement.
    <div
      role="status"
      className="animate-pulse max-w-290 mx-auto px-5 sm:px-8 py-12 min-h-screen"
    >
      <span className="sr-only">Chargement de la page…</span>

      {/* ----- En-tête : petit titre, grand titre, texte d'introduction ----- */}
      <Bloc className="h-3 w-32" />
      <Bloc className="mt-4 h-10 w-full max-w-md" />
      <Bloc className="mt-5 h-3.5 w-full max-w-xl" />
      <Bloc className="mt-2.5 h-3.5 w-2/3 max-w-sm" />

      {/* ----- Cadre de contenu : sous-titre, texte, deux champs, un bouton ----- */}
      <div className="mt-10 rounded-2xl border border-(--line) bg-(--white) p-6 sm:p-10">
        <Bloc className="h-3 w-40" />
        <Bloc className="mt-4 h-7 w-full max-w-xs" />
        <Bloc className="mt-5 h-3 w-full" />
        <Bloc className="mt-2.5 h-3 w-full" />
        <Bloc className="mt-2.5 h-3 w-3/5" />

        {/* Deux champs côte à côte (l'un sous l'autre sur téléphone) */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n}>
              <Bloc className="h-3 w-28" />
              <Bloc className="mt-2.5 h-12 w-full rounded-xl" />
            </div>
          ))}
        </div>

        {/* Bouton */}
        <Bloc className="mt-8 h-12 w-48 rounded-full" />
      </div>
    </div>
  );
}
