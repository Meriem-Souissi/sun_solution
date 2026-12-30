import React from "react";

const ServicesSection = () => {
  const servicesTab = [
    {
      index: "01",
      title: "Étude technique",
      text: "Analyse de votre toiture et de votre consommation pour un dimensionnement rentable, sans surdimensionnement.",
    },
    {
      index: "02",
      title: "Fourniture",
      text: "Fourniture des équipements nécessaires à l'installation photovoltaïque : modules solaires, onduleurs, coffrets DC/AC, câblage et accessoires.",
    },
    {
      index: "03",
      title: "Installation",
      text: "Pose de modules en toiture, ombrière ou au sol, dimensionnée selon votre consommation et l'exposition de votre site.",
    },
    {
      index: "04",
      title: "Maintenance et service après-vente",
      text: "Entretien préventif, nettoyage, contrôle des rendements et intervention rapide en cas d'anomalie.",
    },
  ];
  return (
    <>
      <section id="services" className="pt-18 pb-20 bg-(--sage)">
        <div className="max-w-290 mx-auto px-8">
          <div className="section-title">Nos services</div>
          {/* À partir de 960 px (md) : même grille que les lignes 01 à 04 ci-dessous,
              pour que la phrase commence au même endroit que les descriptions */}
          <div className="flex justify-between items-end gap-10 mb-16 flex-wrap md:grid md:grid-cols-[80px_1fr_1.6fr] md:gap-8">
            {/* Le titre occupe les 2 premières colonnes (numéro + titre du service) */}
            <h2 className="font-serif text-3xl md:text-4xl font-medium max-w-xs md:col-span-2">
              Tout ce qu&apos;il faut, du toit au compteur
            </h2>
            {/* La phrase occupe la colonne des descriptions.
                text-balance : 2 lignes de longueur proche (pas de mot seul sur la 2e ligne) */}
            <p className="text-slateCustom text-base max-w-sm md:max-w-none text-balance">
              Quatre expertises complémentaires, mobilisées selon les besoins de
              votre projet.
            </p>
          </div>
          <div className="flex flex-col">
            {servicesTab.map((serv, i) => (
              <div
                key={i}
                className="grid grid-cols-[50px_1fr] md:grid-cols-[80px_1fr_1.6fr] gap-4 md:gap-8 items-center py-9 border-t border-(--ink)/12 last:border-b"
              >
                <span className="font-serif text-3xl md:text-4xl font-medium text-(--gold-deep)">
                  {serv.index}
                </span>
                <h3 className="font-serif text-xl font-medium">{serv.title}</h3>
                <p className="text-slateCustom text-sm md:text-base col-span-2 md:col-span-1 sm:text-justify hyphens-auto">
                  {serv.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default ServicesSection;
