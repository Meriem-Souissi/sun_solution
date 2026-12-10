import React from "react";
import MailIcon from "../icons/MailIcon";
import MapsIcon from "../icons/MapsIcon";
import PhoneIcon from "../icons/PhoneIcon";
import ArrowTiltedIcon from "../icons/ArrowTiltedIcon";

const ConatctInfos = () => {
  const infosArray = [
    {
      icon: <MailIcon />,
      title: "Email",
      info: "info@sun-sol.tn",
    },
    {
      icon: <PhoneIcon />,
      title: "Téléphone",
      info: "+216 71 781 089",
    },
    {
      icon: <MapsIcon />,
      title: "3 Rue De Riadh, Mutuelleville, 1082 El Menzah, Tunisie",
      info: (
        <a
          className="inline-flex items-center gap-1.5 font-semibold text-(--gold) hover:text-[#F2B15A] transition-colors"
          href="https://www.google.com/maps/place/CCDH+Training/@36.8348083,10.165009,17z/data=!3m1!4b1!4m6!3m5!1s0x12fd336182427403:0xf1a29571490b9d22!8m2!3d36.834804!4d10.1675839!16s%2Fg%2F11g8_6x8y4?entry=ttu&g_ep=EgoyMDI2MDkyMy4wIKXMDSoASAFQAw%3D%3D"
          target="_blank"
          rel="noopener noreferrer"
        >
          Voir sur Google Maps
          <ArrowTiltedIcon />
        </a>
      ),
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

export default ConatctInfos;
