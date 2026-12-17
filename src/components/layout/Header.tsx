"use client";

import Link from "next/link";
import Image from "next/image";
import BlueButton from "../ui/BlueButton";
import BurgerIcon from "../icons/BurgerIcon";
import ArrowIcon from "../icons/ArrowIcon";
import logo from "./../../../public/images/logo.png";
import { useState } from "react";
import { useShoopingCartCount } from "../../hooks/useShoppingCartCounter";
import PanierIcon from "../icons/PanierIcon";

const navLinks = [
  { name: "Accueil", href: "/" },
  { name: "Projets", href: "/projets" },
  { name: "Équipements", href: "/equipements" },
  { name: "Contactez-nous", href: "/#contact" },
];

export default function Navbar() {
  const [menuOpen, isMenuOpen] = useState(false);
  const count = useShoopingCartCount();
  const displayCount = count > 99 ? "99+" : count;
  const hasItems = count > 0;

  return (
    <header className="sticky top-0 z-50 bg-(--cream) backdrop-blur-md border-b border-(--line)">
      <div className="flex items-center justify-between py-3.5 px-8 max-w-290 mx-auto gap-4">
        {/* Logo & Titre */}
        <Link href="/#accueil" className="flex items-center gap-3 shrink-0">
          <div className="relative w-14 h-14">
            <Image
              src={logo}
              alt="Sun Solution"
              fill
              className="object-contain"
            />
          </div>
          {/* Slogan : caché sous 500px, sur 2 lignes entre 960 et 1100px */}
          <span className="hidden min-[500px]:block font-medium text-lg text-ink leading-tight">
            <i className="block not-italic font-medium text-[10.5px] text-slateCustom tracking-wider mt-0.5 md:max-[1100px]:max-w-30">
              Votre satisfaction est notre engagement
            </i>
          </span>
        </Link>

        {/* Menu central arrondi (liens plus serrés entre 960 et 1100px) */}
        <nav className="hidden md:flex items-center gap-0.5 bg-(--white) border border-(--line) rounded-full p-1.5 shadow-sm">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-(--slate-custom) px-4 md:max-[1100px]:px-2.75 py-2 rounded-full hover:text-(--ink) hover:bg-(--sage) transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Panier et menu côte à côte à droite (md:contents : sans effet sur ordinateur) */}
        <div className="flex items-center gap-4 md:contents">
          <Link
            href="/panier"
            className="cart-link"
            aria-current="page"
            id="cartLink"
            aria-label={
              hasItems
                ? `Voir le panier (${count} article${count > 1 ? "s" : ""})`
                : "Voir le panier"
            }
          >
            <PanierIcon />
            <span
              className="absolute -top-1.5 -right-1.5 min-w-4.75 h-4.75 rounded-full p-[0_5px] bg-(--gold) text-(--ink) text-xs font-bold leading-4.75 text-center"
              id="cartItemCount"
            >
              {displayCount}
            </span>
          </Link>
          <Link href="/devis" className="hidden md:block">
            <BlueButton icon={<ArrowIcon />}>Demander une étude</BlueButton>
          </Link>
          <button
            className="flex items-center justify-center shrink-0 cursor-pointer w-10.5 h-10.5 bg-(--white) border border-(--line) rounded-full md:hidden"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            onClick={() => isMenuOpen(!menuOpen)}
          >
            <BurgerIcon menuOpen={menuOpen} />
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="bg-(--cream) border-t border-(--line) max-h-130">
          <nav className="flex flex-col pt-3.5 pb-1.5 px-8">
            {navLinks.map((link) => (
              <Link
                onClick={() => isMenuOpen(!menuOpen)}
                key={link.name}
                href={link.href}
                className="text-base font-medium text-(--slate) py-3.75 border-b border-(--line) cursor-pointer"
              >
                {link.name}
              </Link>
            ))}
            <Link href="/devis">
              <BlueButton
                icon={<ArrowIcon />}
                className="my-3.75"
                onClick={() => isMenuOpen(!menuOpen)}
              >
                Demander une étude
              </BlueButton>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
