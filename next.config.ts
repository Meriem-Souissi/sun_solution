import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,

  experimental: {
    serverActions: {
      // Taille maximum d'un envoi vers une Server Action (1 Mo par défaut).
      // Le formulaire d'étude envoie jusqu'à 40 Mo de fichiers + les réponses :
      // même limite que l'admin (41 Mo), qui revérifie tout.
      bodySizeLimit: "41mb",
    },
  },

  // Anciennes adresses : la page « Demander une étude » s'appelait /devis.
  // permanent: true = redirection définitive (code 308) : les navigateurs et Google
  // retiennent la nouvelle adresse, et un ancien lien partagé mène toujours à la bonne page.
  async redirects() {
    return [{ source: "/devis", destination: "/etude", permanent: true }];
  },
};

export default nextConfig;
