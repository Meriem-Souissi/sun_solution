This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## ⚠️ Avant le lancement officiel

Le site est actuellement une **démo** (lien Vercel partagé, pas encore en production).
Avant de le mettre en ligne sur le vrai domaine, ne pas oublier :

### Obligatoire

- [ ] **Supprimer le bloc `robots`** dans `src/app/layout.tsx`
      (`robots: { index: false, follow: false }`).
      Il empêche Google d'afficher la démo. S'il reste, le vrai site sera **invisible sur Google**.
- [ ] **Remplacer l'adresse de `metadataBase`** dans `src/app/layout.tsx`
      (`https://sun-solution.vercel.app` → le vrai domaine, ex. : `https://www.sun-sol.tn`).
      Elle sert à construire les liens complets, comme l'image de l'aperçu WhatsApp / Facebook.

### Conseillé (référencement Google)

- [ ] Ajouter `src/app/sitemap.ts` (liste des pages du site pour Google).
- [ ] Ajouter `src/app/robots.ts` (règles pour les robots des moteurs de recherche).
- [ ] Inscrire le site dans **Google Search Console** et y envoyer le sitemap.
- [ ] Vérifier l'aperçu du lien avec le *Sharing Debugger* de Facebook
      (developers.facebook.com/tools/debug).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
