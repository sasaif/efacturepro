# Protocole de test eFacturePro

Ordre à respecter. Ne passez à l’étape suivante que si la précédente est OK.

Environnement : http://localhost:3000  
Compte test : celui déjà créé (ex. mahdi.naddari92@gmail.com)  
Carte Stripe test : `4242 4242 4242 4242` · date future · CVC `123`

---

## 0. Prérequis (5 min)

- [ ] `npm run dev` tourne, page d’accueil s’affiche
- [ ] SQL `schema.sql` exécuté (Success)
- [ ] Compte confirmé (plus d’erreur « Email not confirmed »)
- [ ] Profil Premium `active` dans Supabase → Table `profiles`
- [ ] Pas d’erreur rouge dans la console (F12) sur l’accueil

---

## 1. Pages publiques (sans se déconnecter)

| # | Page | Vérifier |
|---|---|---|
| 1.1 | `/` | Titre eFacturePro, CTA générateur, disclaimer visible |
| 1.2 | `/pricing` | Free + Premium, prix 12 € / 108 € |
| 1.3 | `/blog` | 2 articles s’ouvrent |
| 1.4 | `/mentions-legales` `/cgu` `/confidentialite` | Textes lisibles |
| 1.5 | Mobile (F12 → 390px) | Menu hamburger, pas de débordement |

---

## 2. Outils Free — **fenêtre privée** (sans compte)

Ouvrez une **navigation privée** pour tester vraiment le Free.

| # | Action | Résultat attendu |
|---|---|---|
| 2.1 | `/generateur` | Formulaire utilisable, **pubs** visibles, pas de login forcé |
| 2.2 | SIREN `130025265` | DINUM : nom, adresse, NAF, forme juridique |
| 2.3 | SIRET `12345678901234` | Erreur « SIRET invalide » |
| 2.4 | Générer profil **EN 16931** | PDF + XML téléchargeables |
| 2.5 | Profil **Extended** | Bloqué / Premium |
| 2.6 | Générer 9 fois | La 9ᵉ refuse (quota 8/jour) |
| 2.7 | `/validateur` | Déposer un XML généré → résultat affiché |
| 2.8 | `/convertisseur` | Import PDF puis génération |
| 2.9 | `/simulateur` | 4 questions → dates 2026/2027 + disclaimer « indicatif » |
| 2.10 | `/comparateur-pa` | Cartes + tableau |
| 2.11 | `/dashboard` | Redirige vers `/connexion` |

**Sensible :** en Free, aucune ligne nouvelle dans Supabase `invoices`.

---

## 3. Auth

| # | Action | Résultat |
|---|---|---|
| 3.1 | Inscription nouvel e-mail | Compte créé (Confirm email off en local) |
| 3.2 | Déconnexion puis connexion | Arrive sur `/dashboard` |
| 3.3 | Mot de passe faux | Message d’erreur clair |

---

## 4. Premium (compte déjà payé)

| # | Page / action | Résultat |
|---|---|---|
| 4.1 | `/dashboard` | Badge **Premium**, plus de bandeau « acheter » |
| 4.2 | Header | « Tableau de bord », pas « Espace Premium » |
| 4.3 | Outils | **Aucune pub** |
| 4.4 | `/generateur` Extended | Autorisé |
| 4.5 | Générer une facture | Toast succès + fichiers |
| 4.6 | `/dashboard/historique` | La facture apparaît, liens **PDF** et **XML** |
| 4.7 | `/dashboard/profil` | Enregistrer SIREN vendeur → recharger le générateur pré-rempli |
| 4.8 | `/dashboard/clients` | Ajouter un client INSEE |
| 4.9 | Générateur → « Réutiliser un client » | Destinataire pré-rempli |
| 4.10 | `/dashboard/batch` | JSON `[]` → erreur claire ; 1 facture valide → ZIP |
| 4.11 | `/dashboard/facturation` | Statut Premium actif, plan mensuel, date de fin |
| 4.12 | `/dashboard/support` | Page support, pas de PremiumGate |

---

## 5. Stripe (ne pas re-payer si déjà actif)

| # | Action | Résultat |
|---|---|---|
| 5.1 | `/pricing` connecté Premium | Bouton « Gérer mon abonnement » |
| 5.2 | Nouveau paiement (autre compte test) | Retour `/dashboard/facturation?success=1` → badge Premium **sans** attendre un webhook |

Carte test uniquement. Ne jamais utiliser une vraie CB.

---

## 6. Contrôles sensibles (conformité)

| # | Contrôle | OK si |
|---|---|---|
| 6.1 | Disclaimer générateur / simulateur | Texte « simulation indicative » visible |
| 6.2 | XML généré | Balises `CrossIndustryInvoice`, SIRET, totaux |
| 6.3 | Free | Table `invoices` inchangée |
| 6.4 | Premium | Ligne dans `invoices` + fichiers bucket `invoices` |
| 6.5 | RLS | En SQL Editor (rôle anon, sans login) `select * from invoices` → 0 ligne |
| 6.6 | `.env.local` | Jamais commité (service_role, sk_test) |

---

## 7. Recette finale (go / no-go)

Cochez seulement si tout ce qui précède est vert :

- [ ] Free utilisable sans compte, pubs, quota, pas de stockage
- [ ] SIREN officiel + erreurs SIRET / fermée
- [ ] Auth + Premium visible partout
- [ ] Historique PDF/XML OK
- [ ] Clients + profil entreprise OK
- [ ] Batch ZIP OK
- [ ] Disclaimers présents
- [ ] Mobile lisible

Si un point casse : noter **numéro du test** + capture + message d’erreur.
