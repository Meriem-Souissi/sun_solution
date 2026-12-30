import ToastIcon from "@/components/icons/ToastIcon";

/*
  Bandeau vert en bas de l'écran, utilisé avec le hook useToast.
  Il reste TOUJOURS dans la page (invisible quand il n'y a rien à dire) :
  - l'animation d'apparition et de disparition peut donc se jouer ;
  - les lecteurs d'écran annoncent le message (role="status").
  Centrage : 16 px de marge de chaque côté (inset-x-4) + largeur du texte (w-fit) + mx-auto,
  pour que le bandeau puisse prendre toute la largeur sur téléphone.
*/
export default function Toast({
  message,
  visible,
}: {
  message: string;
  visible: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-x-4 bottom-7 z-100 mx-auto flex w-fit items-center gap-2.5 rounded-full bg-(--forest-deep) px-5 py-3.25 text-[14px] font-medium text-(--cream) shadow-[0_18px_36px_-14px_rgba(14,53,85,0.6)] pointer-events-none transition-all duration-250 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      {message && (
        <>
          <ToastIcon />
          {message}
        </>
      )}
    </div>
  );
}
