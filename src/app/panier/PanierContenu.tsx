"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { envoyerDemandePanier } from "@/app/actions/devisPanier";
import { CartItem } from "@/types/panier";
import { Product } from "@/types/product";
import { enregistrerPanier } from "@/lib/panier";
import { usePanier } from "@/hooks/usePanier";
import MessageErreur from "@/components/ui/MessageErreur";
import { ERREUR_GENERALE } from "@/lib/messagesEnvoi";
import { verifierCommande, type ChampCommande, type ErreursCommande } from "./validation";

// Identifiant du champ de chaque erreur (pour placer le curseur dans le premier champ à corriger)
const ID_CHAMP: Record<ChampCommande, string> = {
  nom: "o-nom",
  telephone: "o-tel",
  email: "o-email",
  adresse: "o-adresse",
};

// Classes ajoutées à un champ en erreur : bordure et halo rouges, même quand le curseur y est
const CHAMP_ROUGE =
  " aria-invalid:border-(--terracotta) aria-invalid:focus:border-(--terracotta) aria-invalid:focus:shadow-[0_0_0_3px_rgba(217,33,21,0.10)]";

type OrderFormState = {
  nom: string;
  telephone: string;
  email: string;
  reception: "livraison" | "retrait";
  adresse: string;
  message: string;
};

const MAX_QTY = 10000;

// Le contenu du panier (dans le navigateur : il lit le panier du localStorage).
// « catalogue » : les produits en ligne, lus dans l'admin par page.tsx (pour l'image de chaque article).
export default function PanierContenu({ catalogue }: { catalogue: Product[] }) {
  const panierLu = usePanier(); // null tant que le panier n'est pas encore lu
  const panier = panierLu ?? [];
  // Demande acceptée par l'admin : ce qu'on affiche dans le message de succès
  const [orderDone, setOrderDone] = useState<{
    client: OrderFormState;
    articles: CartItem[];
    reference?: string; // « DP-2026-007 », donnée par l'admin
  } | null>(null);

  // Envoi à l'admin
  const [envoiEnCours, setEnvoiEnCours] = useState(false); // pour l'affichage (« Envoi… », bouton grisé)
  // Verrou d'envoi : un useRef change TOUT DE SUITE, alors qu'un état React n'est mis à jour
  // qu'au prochain affichage. Avec l'état seul, un double clic très rapide envoyait 2 fois.
  const verrouEnvoi = useRef(false);
  const [erreurGenerale, setErreurGenerale] = useState<string | null>(null); // admin injoignable, trop d'envois…
  const [indisponibles, setIndisponibles] = useState<string[]>([]); // produits refusés par l'admin

  // Heure d'affichage de la page : un robot envoie en moins de 3 s, un humain non
  const debut = useRef(0);
  useEffect(() => {
    debut.current = Date.now();
  }, []);

  // État de confirmation pour vider le panier en 2 temps
  const [isArmed, setIsArmed] = useState<boolean>(false);

  // Formulaire state
  const [formData, setFormData] = useState<OrderFormState>({
    nom: "",
    telephone: "",
    email: "",
    reception: "livraison",
    adresse: "",
    message: "",
  });
  const [erreurs, setErreurs] = useState<ErreursCommande>({}); // une erreur par champ

  // Modifie un champ, et efface son erreur : le message disparaît dès qu'on corrige
  const modifier = (champ: keyof OrderFormState, valeur: string) => {
    setFormData((prev) => ({ ...prev, [champ]: valeur }));
    setErreurs((prev) => ({ ...prev, [champ]: undefined }));
  };

  // Les attributs d'un champ vérifié : rouge si erreur, et relié à son message
  const attributsErreur = (champ: ChampCommande) => ({
    "aria-invalid": Boolean(erreurs[champ]),
    "aria-describedby": erreurs[champ] ? `${ID_CHAMP[champ]}-erreur` : undefined,
  });

  const handleQuantityChange = (id: string | number, delta: number) => {
    const updated = panier.map((item) => {
      if (String(item.id) === String(id)) {
        const newQty = Math.max(1, Math.min(MAX_QTY, item.quantite + delta));
        return { ...item, quantite: newQty };
      }
      return item;
    });
    enregistrerPanier(updated);
  };

  const handleRemove = (id: string | number) => {
    const updated = panier.filter((item) => String(item.id) !== String(id));
    enregistrerPanier(updated);
  };

  const handleClearCart = () => {
    if (!isArmed) {
      setIsArmed(true);
      setTimeout(() => setIsArmed(false), 3500);
      return;
    }
    setIsArmed(false);
    enregistrerPanier([]);
  };

  // Place le curseur dans le premier champ en erreur. Renvoie true s'il y en a un.
  const allerAuPremierChampEnErreur = (liste: ErreursCommande) => {
    const premier = (Object.keys(ID_CHAMP) as ChampCommande[]).find((champ) => liste[champ]);
    if (premier) document.getElementById(ID_CHAMP[premier])?.focus();
    return Boolean(premier);
  };

  // 1. Vérification dans le navigateur (messages sous les champs)
  // 2. Envoi à l'admin, qui revérifie tout, y compris chaque produit du panier.
  // Le panier n'est vidé QUE si l'admin a accepté la demande.
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (verrouEnvoi.current) return; // un seul envoi à la fois (voir verrouEnvoi)

    // Champ piège (invisible pour un humain), lu MAINTENANT : après un « await », e.currentTarget ne vaut plus rien
    const siteWeb = (e.currentTarget.elements.namedItem("siteWeb") as HTMLInputElement | null)?.value ?? "";

    // --- 1. Vérification avant l'envoi ---
    const nouvellesErreurs = verifierCommande(formData);
    setErreurs(nouvellesErreurs);
    setErreurGenerale(null);
    setIndisponibles([]);
    if (allerAuPremierChampEnErreur(nouvellesErreurs)) return;
    if (panier.length === 0) return;

    // Retrait en atelier : pas d'adresse (même si une adresse avait été tapée avant)
    const client = { ...formData, adresse: formData.reception === "livraison" ? formData.adresse : "" };
    const articles = [...panier];

    // --- 2. Envoi à l'admin ---
    verrouEnvoi.current = true;
    setEnvoiEnCours(true);
    let resultat: Awaited<ReturnType<typeof envoyerDemandePanier>>;
    try {
      resultat = await envoyerDemandePanier(
        {
          ...client,
          lignes: articles.map((a) => ({ produit: a.nom, quantite: a.quantite })),
          siteWeb,
        },
        Date.now() - debut.current,
      );
    } catch {
      // Le site lui-même n'a pas pu recevoir l'envoi (connexion coupée, site en redémarrage…)
      resultat = { ok: false, erreur: ERREUR_GENERALE };
    } finally {
      // Toujours déverrouiller, même après une erreur : le visiteur peut réessayer
      verrouEnvoi.current = false;
      setEnvoiEnCours(false);
    }

    if (resultat.ok) {
      setOrderDone({ client, articles, reference: resultat.reference });
      enregistrerPanier([]);
      return;
    }

    // Refusée : les champs et le panier sont gardés, le visiteur n'a rien à retaper
    const erreursAdmin = resultat.erreurs ?? {};
    setErreurs(erreursAdmin);
    allerAuPremierChampEnErreur(erreursAdmin);
    if (resultat.produitsIndisponibles && resultat.produitsIndisponibles.length > 0) {
      // Produits refusés : signalés dans la liste (le message suit la liste, voir plus bas)
      setIndisponibles(resultat.produitsIndisponibles);
    } else {
      setErreurGenerale(resultat.erreur);
    }
  };

  const isPanel = (nom: string) => /module|jonsol/i.test(nom);

  // Retrouve le produit d'un article du panier (par le nom du modèle, ou le titre du produit s'il n'a pas de modèle)
  const produitDe = (nom: string) =>
    catalogue.find(
      (p) => p.title === nom || p.models.some((m) => m.name === nom),
    );

  const totalArticles = panier.reduce((sum, it) => sum + it.quantite, 0);

  // Un article refusé par l'admin (même nom, sans tenir compte des majuscules ni des espaces)
  const estIndisponible = (nom: string) =>
    indisponibles.some((n) => n.trim().toLowerCase() === nom.trim().toLowerCase());
  // Les articles refusés encore dans le panier : le message disparaît quand ils sont tous retirés
  const indisponiblesRestants = panier.filter((it) => estIndisponible(it.nom));

  if (panierLu === null) return null; // Panier pas encore lu (affichage sur le serveur)

  return (
    <div>
      <section className="pt-27 pb-9">
        <div className="mx-auto px-[32px] max-[520px]:px-[20px] max-w-[760px]">
          <div className="section-title">Panier</div>
          <h1 className="font-serif text-(--ink) leading-[1.14] tracking-[-0.01em] font-medium text-[clamp(32px,4vw,46px)] max-w-[18ch]">
            Votre panier
          </h1>
          <p className="text-(--slate) text-[16.5px] mt-[16px] max-w-[56ch]">
            Vérifiez vos articles, ajustez les quantités puis validez votre
            demande de devis. Un conseiller vous recontacte sous 48h ouvrées
            pour confirmer le prix, la disponibilité et la livraison.
          </p>
        </div>
      </section>

      <section className="py-[20px] pb-[110px]">
        <div className="w-full max-w-[1160px] mx-auto px-[32px] max-[520px]:px-[20px]">
          {/* 1. PANIER REMPLI */}
          {panier.length > 0 && !orderDone && (
            <div className="grid grid-cols-[1.35fr_1fr] max-[960px]:grid-cols-1 gap-[32px] items-start">
              <div>
                <div className="bg-(--white) border border-(--line) rounded-[20px] p-[6px_30px_8px] max-[560px]:p-[4px_18px_6px]">
                  <div className="flex items-center justify-between gap-[16px] py-[22px] pb-[18px] border-b border-(--line)">
                    <h2 className="font-serif font-medium text-[20px] text-(--ink)">
                      Vos articles
                    </h2>
                    <button
                      type="button"
                      onClick={handleClearCart}
                      className={`bg-transparent border-none cursor-pointer p-[4px_0] text-[13.5px] font-semibold underline underline-offset-[3px] transition-colors duration-150 ${
                        isArmed
                          ? "text-(--terracotta)"
                          : "text-(--slate) hover:text-(--terracotta)"
                      }`}
                    >
                      {isArmed ? "Confirmer le vidage ?" : "Vider le panier"}
                    </button>
                  </div>

                  <div>
                    {panier.map((it, position) => {
                      const produit = produitDe(it.nom); // undefined si le nom n'existe plus dans le catalogue
                      return (
                        <article
                          key={it.id}
                          className="grid grid-cols-[64px_1fr_auto] max-[560px]:grid-cols-[56px_1fr] gap-[18px] max-[560px]:gap-[14px] items-center py-[22px] border-t border-(--line) first:border-t-0"
                        >
                          {produit ? (
                            // Image du produit, dans un cadre blanc arrondi (comme les cartes de la page Équipements)
                            <div className="relative w-[64px] h-[64px] max-[560px]:w-[56px] max-[560px]:h-[56px] rounded-[16px] overflow-hidden bg-(--white) border border-(--line)">
                              <Image
                                src={produit.image}
                                alt={produit.title}
                                fill
                                sizes="64px"
                                className="object-contain p-1.5"
                              />
                            </div>
                          ) : (
                            <div className="w-[64px] h-[64px] max-[560px]:w-[56px] max-[560px]:h-[56px] rounded-[16px] text-(--forest-soft) bg-gradient-to-br from-(--sage) to-(--cream) flex items-center justify-center">
                              {isPanel(it.nom) ? (
                                <svg
                                  width="30px"
                                  height="30px"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.4"
                                >
                                  <rect
                                    x="3"
                                    y="4"
                                    width="18"
                                    height="14"
                                    rx="1.2"
                                  />
                                  <path d="M3 9h18M3 14h18M9 4v14M15 4v14M8 21h8" />
                                </svg>
                              ) : (
                                <svg
                                  className="w-[30px] h-[30px]"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.4"
                                >
                                  <rect
                                    x="5"
                                    y="3"
                                    width="14"
                                    height="18"
                                    rx="2"
                                  />
                                  <path d="M13 7l-3 5h4l-3 5" />
                                </svg>
                              )}
                            </div>
                          )}

                          <div>
                            <div className="text-[12px] font-semibold text-(--gold-deep) mb-[3px]">
                              {/* Vraie catégorie du catalogue ; « Équipement » si le produit n'existe plus */}
                              {produit ? produit.category : "Équipement"}
                            </div>
                            <h3 className="font-serif font-medium text-[17.5px] text-(--ink) leading-[1.3]">
                              {it.nom}
                            </h3>
                            {/* Produit refusé par l'admin (supprimé ou masqué du catalogue) */}
                            {estIndisponible(it.nom) && (
                              <MessageErreur
                                id={`indisponible-${position}`} // la position : un nom de produit contient des espaces
                                message="Ce produit n'est plus disponible : retirez-le du panier."
                              />
                            )}
                          </div>

                          <div className="flex items-center gap-[14px] max-[560px]:col-span-full max-[560px]:justify-between">
                            <div className="inline-flex items-center gap-1 bg-(--cream) border border-(--line) rounded-full p-1">
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(it.id, -1)}
                                disabled={it.quantite <= 1}
                                aria-label={`Diminuer la quantité de ${it.nom}`}
                                className="w-[34px] h-[34px] rounded-full shrink-0 cursor-pointer flex items-center justify-center bg-(--white) border border-(--line) text-(--forest) hover:bg-(--forest) hover:border-(--forest) hover:text-(--cream) disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                              >
                                <svg
                                  className="w-[14px] h-[14px]"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                >
                                  <path d="M5 12h14" />
                                </svg>
                              </button>
                              <span className="min-w-[40px] text-center font-serif font-medium text-[19px]">
                                {it.quantite}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(it.id, 1)}
                                aria-label={`Augmenter la quantité de ${it.nom}`}
                                className="w-[34px] h-[34px] rounded-full shrink-0 cursor-pointer flex items-center justify-center bg-(--white) border border-(--line) text-(--forest) hover:bg-(--forest) hover:border-(--forest) hover:text-(--cream) transition-colors"
                              >
                                <svg
                                  className="w-[14px] h-[14px]"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                >
                                  <path d="M12 5v14M5 12h14" />
                                </svg>
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemove(it.id)}
                              aria-label={`Retirer ${it.nom} du panier`}
                              className="w-[40px] h-[40px] rounded-full shrink-0 cursor-pointer flex items-center justify-center bg-(--white) border border-(--line) text-(--slate) hover:text-(--terracotta) hover:border-(--terracotta) hover:bg-[#FDF3F1] transition-colors"
                            >
                              <svg
                                className="w-[17px] h-[17px]"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                              </svg>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>

                <Link
                  href="/equipements"
                  className="inline-flex items-center gap-[8px] my-[22px] mb-[18px] text-[14px] font-semibold text-(--forest) group"
                >
                  <svg
                    className="w-[15px] h-[15px] transition-transform duration-200 group-hover:-translate-x-[3px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5M11 6l-6 6 6 6" />
                  </svg>
                  Continuer mes achats
                </Link>
              </div>

              {/* SECTION SUMMARY & FORM */}
              <aside className="sticky top-[96px] bg-(--white) border border-(--line) rounded-[20px] p-[30px] max-[560px]:p-[24px_20px] shadow-[0_30px_60px_-36px_rgba(20,72,112,0.35)]">
                <h2 className="font-serif font-medium text-[22px] text-(--ink) mb-[6px]">
                  Demander votre devis
                </h2>
                <dl
                  className="my-[18px] mb-[6px] bg-(--cream) border border-(--line) rounded-[14px] p-[2px_20px]"
                  aria-live="polite"
                >
                  <div className="flex items-baseline justify-between gap-[12px] py-[14px]">
                    <dt className="text-[14px] text-(--slate)">
                      Articles au total
                    </dt>
                    <dd className="font-serif font-medium text-[26px] text-(--forest) leading-[1.1]">
                      {totalArticles}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-[12px] py-[14px] border-t border-(--line)">
                    <dt className="text-[14px] text-slate">Références</dt>
                    <dd className="font-serif font-medium text-[20px] text-(--ink) leading-[1.1]">
                      {panier.length}
                    </dd>
                  </div>
                </dl>
                <p className="text-[12.5px] text-(--slate) leading-[1.55] mb-[24px] sm:text-justify hyphens-auto">
                  Les prix vous sont communiqués sur devis, avec la
                  disponibilité et les frais de livraison.
                </p>

                <form onSubmit={handleSubmit} noValidate>
                  {/* Pot de miel : champ invisible pour les humains (hors écran, hors tabulation).
                      Les robots remplissent tous les champs : s'il est rempli, l'admin ignore la demande. */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label>
                      Site web (ne pas remplir)
                      <input name="siteWeb" type="text" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  <div className="mb-[16px]">
                    <label
                      htmlFor="o-nom"
                      className="block text-[13px] font-semibold text-(--ink) mb-[8px]"
                    >
                      Nom complet
                    </label>
                    <input
                      id="o-nom"
                      type="text"
                      placeholder="Votre nom"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={formData.nom}
                      onChange={(e) => modifier("nom", e.target.value)}
                      {...attributsErreur("nom")}
                      className={`w-full p-[13px_16px] border border-(--line) rounded-[12px] text-[14.5px] bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:shadow-[0_0_0_3px_rgba(20,72,112,0.10)] transition-all${CHAMP_ROUGE}`}
                    />
                    {erreurs.nom && (
                      <MessageErreur id="o-nom-erreur" message={erreurs.nom} />
                    )}
                  </div>

                  <div className="grid grid-cols-2 max-[560px]:grid-cols-1 gap-[14px] mb-[16px]">
                    <div>
                      <label
                        htmlFor="o-tel"
                        className="block text-[13px] font-semibold text-(--ink) mb-[8px]"
                      >
                        Téléphone
                      </label>
                      <input
                        id="o-tel"
                        type="tel"
                        placeholder="+216 ..."
                        autoComplete="tel"
                        required
                        maxLength={25}
                        value={formData.telephone}
                        onChange={(e) => modifier("telephone", e.target.value)}
                        {...attributsErreur("telephone")}
                        className={`w-full p-[13px_16px] border border-(--line) rounded-[12px] text-[14.5px] bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:shadow-[0_0_0_3px_rgba(20,72,112,0.10)] transition-all${CHAMP_ROUGE}`}
                      />
                      {erreurs.telephone && (
                        <MessageErreur id="o-tel-erreur" message={erreurs.telephone} />
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="o-email"
                        className="block text-[13px] font-semibold text-(--ink) mb-[8px]"
                      >
                        Email
                      </label>
                      <input
                        id="o-email"
                        type="email"
                        placeholder="vous@exemple.com"
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={formData.email}
                        onChange={(e) => modifier("email", e.target.value)}
                        {...attributsErreur("email")}
                        className={`w-full p-[13px_16px] border border-(--line) rounded-[12px] text-[14.5px] bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:shadow-[0_0_0_3px_rgba(20,72,112,0.10)] transition-all${CHAMP_ROUGE}`}
                      />
                      {erreurs.email && (
                        <MessageErreur id="o-email-erreur" message={erreurs.email} />
                      )}
                    </div>
                  </div>

                  <div className="mb-[16px]">
                    <span className="block text-[13px] font-semibold text-(--ink) mb-[8px]">
                      Mode de réception
                    </span>
                    <div className="flex gap-[10px] flex-wrap">
                      <label
                        className={`flex items-center gap-[8px] border border-(--line) rounded-full p-[10px_16px] cursor-pointer text-[13.5px] transition-all ${formData.reception === "livraison" ? "border-(--forest) bg-(--sage) text-(--ink) font-semibold" : "text-(--slate)"}`}
                      >
                        <input
                          type="radio"
                          name="reception"
                          value="livraison"
                          checked={formData.reception === "livraison"}
                          onChange={() => modifier("reception", "livraison")}
                          className="accent-forest m-0"
                        />
                        <span>Livraison</span>
                      </label>
                      <label
                        className={`flex items-center gap-[8px] border border-(--line) rounded-full p-[10px_16px] cursor-pointer text-[13.5px] transition-all ${formData.reception === "retrait" ? "border-(--forest) bg-(--sage) text-(--ink) font-semibold" : "text-(--slate)"}`}
                      >
                        <input
                          type="radio"
                          name="reception"
                          value="retrait"
                          checked={formData.reception === "retrait"}
                          onChange={() => {
                            modifier("reception", "retrait");
                            setErreurs((prev) => ({ ...prev, adresse: undefined })); // plus d'adresse à demander
                          }}
                          className="accent-forest m-0"
                        />
                        <span>Retrait en atelier</span>
                      </label>
                    </div>
                  </div>

                  {formData.reception === "livraison" && (
                    <div className="mb-[16px]">
                      <label
                        htmlFor="o-adresse"
                        className="block text-[13px] font-semibold text-(--ink) mb-[8px]"
                      >
                        Adresse de livraison
                      </label>
                      <input
                        id="o-adresse"
                        type="text"
                        placeholder="Adresse complète"
                        autoComplete="street-address"
                        required
                        maxLength={200}
                        value={formData.adresse}
                        onChange={(e) => modifier("adresse", e.target.value)}
                        {...attributsErreur("adresse")}
                        className={`w-full p-[13px_16px] border border-(--line) rounded-[12px] text-[14.5px] bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:shadow-[0_0_0_3px_rgba(20,72,112,0.10)] transition-all${CHAMP_ROUGE}`}
                      />
                      {erreurs.adresse && (
                        <MessageErreur id="o-adresse-erreur" message={erreurs.adresse} />
                      )}
                    </div>
                  )}

                  <div className="mb-[16px]">
                    <label
                      htmlFor="o-message"
                      className="block text-[13px] font-semibold text-(--ink) mb-[8px]"
                    >
                      Précisions (facultatif)
                    </label>
                    <textarea
                      id="o-message"
                      placeholder="Délai souhaité, question sur un produit..."
                      maxLength={3000}
                      value={formData.message}
                      onChange={(e) => modifier("message", e.target.value)}
                      className="w-full p-[13px_16px] border border-(--line) rounded-[12px] text-[14.5px] bg-(--cream) text-(--ink) focus:outline-none focus:border-(--forest) focus:bg-(--white) focus:shadow-[0_0_0_3px_rgba(20,72,112,0.10)] transition-all resize-vertical min-h-[80px]"
                    />
                  </div>

                  {/* Produits refusés par l'admin : ils sont signalés en rouge dans la liste */}
                  {indisponiblesRestants.length > 0 && (
                    <p
                      role="alert"
                      className="mb-4 rounded-[10px] border border-(--terracotta)/30 bg-(--terracotta)/5 px-4 py-3 text-[13.5px] text-(--terracotta)"
                    >
                      {indisponiblesRestants.length === 1
                        ? "Un produit de votre panier n'est plus disponible (signalé en rouge) : retirez-le, puis envoyez à nouveau."
                        : `${indisponiblesRestants.length} produits de votre panier ne sont plus disponibles (signalés en rouge) : retirez-les, puis envoyez à nouveau.`}
                    </p>
                  )}

                  {/* Erreur générale (admin injoignable, trop de demandes…) */}
                  {erreurGenerale && (
                    <p
                      role="alert"
                      className="mb-4 rounded-[10px] border border-(--terracotta)/30 bg-(--terracotta)/5 px-4 py-3 text-[13.5px] text-(--terracotta)"
                    >
                      {erreurGenerale}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={envoiEnCours}
                    className="blue-button disabled:cursor-wait disabled:opacity-70"
                  >
                    <span>{envoiEnCours ? "Envoi…" : "Demander un devis"}</span>
                    <svg
                      className="w-[15px] h-[15px] transition-transform duration-200 group-hover:translate-x-[3px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                  <div className="text-[12.5px] text-(--slate) mt-[14px] text-center">
                    Réponse sous 48h ouvrées, sans engagement.
                  </div>
                </form>
              </aside>
            </div>
          )}

          {/* 2. PANIER VIDE */}
          {panier.length === 0 && !orderDone && (
            <div className="max-w-[600px] mx-auto text-center bg-(--white) border border-(--line) rounded-[22px] p-[56px_40px] max-[560px]:p-[40px_22px] shadow-[0_30px_60px_-36px_rgba(20,72,112,0.3)]">
              <div className="w-[68px] h-[68px] rounded-full bg-(--sage) text-(--forest) flex items-center justify-center mx-auto mb-[24px]">
                <svg
                  className="w-[30px] h-[30px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6" />
                  <circle cx="9.5" cy="20" r="1.3" />
                  <circle cx="17" cy="20" r="1.3" />
                </svg>
              </div>
              <h2 className="font-serif font-medium text-[clamp(24px,3vw,30px)] text-(--ink) mb-[12px]">
                Votre panier est vide
              </h2>
              <p className="text-(--slate) text-[15.5px] max-w-[44ch] mx-auto mb-[28px]">
                Ajoutez des modules ou des onduleurs depuis la boutique, ils
                apparaîtront ici.
              </p>
              <Link
                href="/equipements"
                className="inline-flex items-center justify-center gap-[10px] bg-(--forest) text-(--cream) p-[16px_28px] rounded-full border-none font-bold text-[15px] cursor-pointer shadow-[0_14px_28px_-12px_rgba(20,72,112,0.5)] hover:bg-(--forest-deep) hover:-translate-y-[2px] transition-all group"
              >
                <span>Découvrir nos équipements</span>
                <svg
                  className="w-[15px] h-[15px] transition-transform duration-200 group-hover:translate-x-[3px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          )}

          {/* 3. COMMANDE ENVOYÉE (CONFIRMATION) */}
          {orderDone && (
            <div className="max-w-[600px] mx-auto text-center bg-(--white) border border-(--line) rounded-[22px] p-[56px_40px] max-[560px]:p-[40px_22px] shadow-[0_30px_60px_-36px_rgba(20,72,112,0.3)]">
              <div className="w-[68px] h-[68px] rounded-full bg-(--sage) text-(--forest) flex items-center justify-center mx-auto mb-[24px]">
                <svg
                  className="w-[30px] h-[30px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <h2 className="font-serif font-medium text-[clamp(24px,3vw,30px)] text-(--ink) mb-[12px]">
                Demande de devis envoyée
              </h2>
              <p className="text-(--slate) text-[15.5px] max-w-[44ch] mx-auto mb-[28px]">
                Merci {orderDone.client.nom}, votre demande
                {/* La référence donnée par l'admin : utile si le client nous appelle */}
                {orderDone.reference && (
                  <>
                    {" "}
                    <strong className="text-(--ink) whitespace-nowrap">{orderDone.reference}</strong>
                  </>
                )}{" "}
                a bien été reçue. Notre équipe vous recontacte sous 48h ouvrées pour confirmer le
                prix, la disponibilité et la{" "}
                {orderDone.client.reception === "livraison"
                  ? "livraison."
                  : "date de retrait en atelier."}
              </p>

              <ul className="list-none text-left bg-(--cream) border border-(--line) rounded-[14px] p-[6px_20px] mx-auto mb-[28px] max-w-[440px]">
                {orderDone.articles.map((a, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between gap-[16px] py-[12px] text-[14px] border-t border-(--line) first:border-t-0"
                  >
                    <span className="text-ink">{a.nom}</span>
                    <span className="font-serif font-medium text-(--forest) whitespace-nowrap">
                      × {a.quantite}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/equipements"
                className="inline-flex items-center justify-center gap-[10px] bg-(--forest) text-(--cream) p-[16px_28px] rounded-full border-none font-bold text-[15px] cursor-pointer shadow-[0_14px_28px_-12px_rgba(20,72,112,0.5)] hover:bg-(--forest-deep) hover:-translate-y-[2px] transition-all group"
              >
                <span>Retour à la boutique</span>
                <svg
                  className="w-[15px] h-[15px] transition-transform duration-200 group-hover:translate-x-[3px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
