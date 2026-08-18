/**
 * Chaînes FR centralisées — prêt pour i18n (swap `locale` plus tard).
 * Ne pas concaténer côté UI : interpoler ici.
 */
export const fr = {
  brand: "eFacturePro",
  tagline: "La facturation électronique, enfin simple.",
  nav: {
    generator: "Générateur",
    validator: "Validateur",
    converter: "Convertisseur",
    platforms: "Plateformes",
    simulator: "Suis-je concerné ?",
    pricing: "Tarifs",
    blog: "Guide",
    login: "Connexion",
    signup: "Passer Premium",
    dashboard: "Tableau de bord",
    premiumSpace: "Espace Premium",
    menu: "Ouvrir le menu",
    close: "Fermer le menu",
    home: "Accueil eFacturePro",
  },
  footer: {
    blurb:
      "La facturation électronique française, claire et conforme. Pour TPE, PME, auto-entrepreneurs et freelances.",
    tools: "Outils",
    product: "Produit",
    legal: "Légal",
    rights: "Tous droits réservés.",
    disclaimer:
      "Outil d’aide à la conformité — simulation indicative, ne remplace pas un conseil fiscal ou juridique.",
  },
  disclaimers: {
    short:
      "Simulation indicative. eFacturePro n’est pas une Plateforme Agréée et ne dépose pas vos factures auprès de l’administration.",
    generator:
      "Les fichiers Free sont générés dans votre navigateur et ne sont pas stockés. Vérifiez toujours le XML avant envoi à une PA.",
    validator:
      "Un contrôle XSD / Schematron réussi n’est pas une garantie d’acceptation par une Plateforme Agréée.",
    simulator:
      "Résultat indicatif fondé sur le calendrier officiel 2026 / 2027. Confirmez votre catégorie d’entreprise avec votre expert-comptable.",
    pricing:
      "Prix HT. TVA applicable selon votre situation. Résiliation à tout moment via le portail Stripe.",
  },
  home: {
    badge: "Réforme 2026 / 2027 · Factur-X 1.09 · EN 16931",
    title: "La facturation électronique, enfin simple.",
    subtitle:
      "Générez, validez et convertissez vos factures Factur-X. Gratuit, sans inscription, pensé pour les TPE, PME, auto-entrepreneurs et freelances français.",
    ctaGenerate: "Générer une facture",
    ctaSimulator: "Suis-je concerné ?",
    noAccount: "Sans compte obligatoire",
    hybrid: "PDF/A-3 + XML CII",
    siren: "Autocomplétion SIREN / SIRET",
    gdpr: "RGPD · fichiers Free non stockés",
  },
  ads: {
    label: "Publicité",
    hint: "Espace AdSense — masqué avec Premium.",
  },
} as const;

export type Messages = typeof fr;
