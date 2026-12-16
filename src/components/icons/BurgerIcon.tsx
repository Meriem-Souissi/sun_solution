type BurgerIconProps = {
  menuOpen: boolean;
};

// Chaque ligne tourne autour de son propre centre (fill-box), en douceur
const LIGNE =
  "origin-center [transform-box:fill-box] transition-all duration-250 ease-in-out";

const BurgerIcon = (props: BurgerIconProps) => {
  return (
    <svg
      className="burger-icon"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {/* Menu ouvert : la ligne du haut descend au centre et tourne */}
      <line
        className={`${LIGNE} ${props.menuOpen ? "translate-y-1.5 rotate-45" : ""}`}
        x1="4"
        y1="6"
        x2="20"
        y2="6"
      />
      {/* La ligne du milieu disparaît */}
      <line
        className={`${LIGNE} ${props.menuOpen ? "opacity-0" : ""}`}
        x1="4"
        y1="12"
        x2="20"
        y2="12"
      />
      {/* La ligne du bas monte au centre et tourne */}
      <line
        className={`${LIGNE} ${props.menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`}
        x1="4"
        y1="18"
        x2="20"
        y2="18"
      />
    </svg>
  );
};

export default BurgerIcon;
