import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,

  // Anciennes adresses : la page « Demander une étude » s'appelait /devis.
  // permanent: true = redirection définitive (code 308) : les navigateurs et Google
  // retiennent la nouvelle adresse, et un ancien lien partagé mène toujours à la bonne page.
  async redirects() {
    return [{ source: "/devis", destination: "/etude", permanent: true }];
  },
};

export default nextConfig;
