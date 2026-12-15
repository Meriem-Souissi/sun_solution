import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Titre et description affichés dans l'onglet, dans Google et dans l'aperçu des liens partagés
export const metadata: Metadata = {
  title: {
    // Titre utilisé quand une page ne définit pas le sien (ex. : l'accueil)
    default: "Sun Solution — Énergie solaire photovoltaïque en Tunisie",
    // Modèle : une page avec title: "Équipements" affichera « Équipements | Sun Solution »
    template: "%s | Sun Solution",
  },
  description:
    "Sun Solution, EPC et fournisseur d'équipement photovoltaïque depuis 2018 : étude, fourniture et installation de solutions solaires pour particuliers et professionnels en Tunisie.",

  // Adresse du site : sert à construire les liens complets (ex. : l'image de l'aperçu).
  // À remplacer par le vrai domaine au lancement.
  metadataBase: new URL("https://sun-solution.vercel.app"),

  // Aperçu affiché quand on partage le lien (WhatsApp, Facebook, LinkedIn…)
  openGraph: {
    title: "Sun Solution — Énergie solaire photovoltaïque en Tunisie",
    description:
      "Étude, fourniture et installation de solutions solaires pour particuliers et professionnels en Tunisie.",
    siteName: "Sun Solution",
    locale: "fr_TN",
    type: "website",
    images: [
      {
        url: "/images/heroSection2.jpg", // même photo que la section d'accueil
        width: 1024,
        height: 683,
        alt: "Maison équipée de modules solaires, vue aérienne",
      },
    ],
  },

  // DÉMO : demande à Google de ne pas afficher le site dans ses résultats.
  // ⚠️ À SUPPRIMER au lancement officiel, sinon le site restera invisible sur Google.
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr" // le site est en français (Google, traduction automatique, lecteurs d'écran)
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
