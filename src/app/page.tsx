import BandImage from "@/components/sections/BandImage";
import ContactSection from "@/components/sections/ContactSection";
import HeroSection from "@/components/sections/HeroSection";
import ProcedureSection from "@/components/sections/ProcedureSection";
import ServicesSection from "@/components/sections/ServicesSection";
import NewsSection from "@/components/sections/NewsSection";
import { CHIFFRES_SECOURS, COORDONNEES_SECOURS, lireContenuPageEnCache } from "@/lib/contenu";

// Accueil : nouveautés, chiffres et coordonnées viennent de l'admin (cache d'1 minute).
// Contenu jamais reçu : pas de carrousel, chiffres et coordonnées de secours.
export default async function Home() {
  const contenu = await lireContenuPageEnCache();
  const chiffres = contenu?.chiffres ?? CHIFFRES_SECOURS;

  return (
    <>
      <HeroSection chiffres={chiffres} />
      <ServicesSection />
      <NewsSection nouveautes={contenu?.nouveautes ?? []} />
      <ProcedureSection />
      <BandImage chiffres={chiffres} />
      <ContactSection coordonnees={contenu?.coordonnees ?? COORDONNEES_SECOURS} />
    </>
  );
}
