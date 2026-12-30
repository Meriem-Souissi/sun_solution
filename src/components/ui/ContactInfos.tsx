import React from "react";
import MailIcon from "../icons/MailIcon";
import MapsIcon from "../icons/MapsIcon";
import PhoneIcon from "../icons/PhoneIcon";
import ArrowTiltedIcon from "../icons/ArrowTiltedIcon";
import type { Coordonnees } from "@/types/contenu";

// « coordonnees » : saisies dans la page Paramètres de l'admin
const ContactInfos = ({ coordonnees }: { coordonnees: Coordonnees }) => {
  const infosArray = [
    {
      icon: <MailIcon />,
      title: "Email",
      info: coordonnees.email,
    },
    {
      icon: <PhoneIcon />,
      title: "Téléphone",
      info: coordonnees.telephone,
    },
    {
      icon: <MapsIcon />,
      title: coordonnees.adresse,
      // Lien Google Maps seulement s'il est renseigné dans l'admin
      info: coordonnees.lienMaps ? (
        <a
          className="inline-flex items-center gap-1.5 font-semibold text-(--gold) hover:text-[#F2B15A] transition-colors"
          href={coordonnees.lienMaps}
          target="_blank"
          rel="noopener noreferrer"
        >
          Voir sur Google Maps
          <ArrowTiltedIcon />
        </a>
      ) : null,
    },
  ];
  return (
    <>
      {infosArray.map((elt, index) => (
        <div className="flex gap-4 border-t border-(--line) py-5" key={index}>
          {elt.icon}
          <div>
            <b className="mb-0.5 block text-sm font-semibold text-[#17242E]">
              {elt.title}
            </b>
            <span className="text-[14.5px] text-(--slate)">{elt.info}</span>
          </div>
        </div>
      ))}
    </>
  );
};

export default ContactInfos;
