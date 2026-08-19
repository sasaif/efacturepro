# eFacturePro

SaaS français de **facturation électronique Factur-X** — [e-facturepro.com](https://e-facturepro.com).

Pour TPE, PME, auto-entrepreneurs et freelances. Réforme 2026 / 2027.

**Free = sans compte.** Premium = compte + Stripe,  **sans publicité**.

## Démarrage

```bash
cd facturxfacile
cp .env.example .env.local
npm install
npm run dev
```

http://localhost:3000 — les outils gratuits marchent **sans** Supabase ni Stripe.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui · typo Geist
- Supabase (Auth, Postgres, Storage) + RLS
- Stripe Checkout + Customer Portal + Webhooks
- `@stafyniaksacha/facturx` + `pdf-lib`
- API Recherche d’entreprises (SIRENE)

## Freemium

| | Free | Premium |
| --- | --- | --- |
| Compte | Non | Oui |
| Publicités | AdSense | Aucune |
| Fichiers stockés | Jamais | Historique chiffré |
| Générations | 8 / jour | Illimitées |
| Profils | Minimum, Basic WL, Basic, **EN 16931** | + **Extended** |
| Clients fréquents / batch / ZIP | Non | Oui |

États Stripe : `free` · `active` · `canceled` · `past_due`

## Stripe

1. Price mensuel 12 € → `STRIPE_PRICE_PREMIUM_MONTHLY`
2. Price annuel 108 € → `STRIPE_PRICE_PREMIUM_YEARLY`
3. Webhook `https://e-facturepro.com/api/webhooks/stripe`
4. Customer Portal activé

Local : `stripe listen --forward-to localhost:3000/api/webhooks/stripe`

## Supabase

1. Exécuter `supabase/schema.sql` (profiles, invoices, **clients**, RLS `is_premium`)
2. Bucket privé `invoices`
3. Redirect auth : `/auth/callback`

## Architecture

```
app/(marketing)     Accueil, tarifs, blog, légal, auth
app/(outils)        Générateur, validateur, convertisseur, comparateur, simulateur
app/dashboard       Premium : historique, batch, clients, profil, facturation, support
app/api/facturx     generate / validate / convert / batch
app/api/clients     Carnet clients (Premium + RLS)
app/api/siren
app/api/stripe      checkout + portal
app/api/webhooks/stripe
```

## Avertissement

Outil d’aide à la conformité. **Simulation indicative.** Ne remplace pas un expert-comptable, une Plateforme Agréée, ni une validation officielle de l’administration fiscale.
