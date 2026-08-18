export interface Article {
  slug: string;
  title: string;
  description: string;
  date: string;
  readMinutes: number;
  body: string[];
}

export const ARTICLES: Article[] = [
  {
    slug: "reforme-facturation-electronique-2026-2027",
    title: "Réforme de la facturation électronique 2026-2027 : le calendrier",
    description:
      "Dates d’obligation de réception et d’émission, rôle des Plateformes Agréées, et ce que doivent préparer TPE, PME et indépendants.",
    date: "2026-03-01",
    readMinutes: 6,
    body: [
      "À partir du 1er septembre 2026, toutes les entreprises assujetties à la TVA établies en France devront être en mesure de recevoir des factures électroniques via une Plateforme Agréée (PA).",
      "L’obligation d’émission suit un calendrier différé : grandes entreprises et ETI au 1er septembre 2026 ; TPE, PME et micro-entreprises au 1er septembre 2027. L’e-reporting des opérations hors e-invoicing (B2C, international) s’aligne sur la date d’émission.",
      "Factur-X (PDF/A-3 + XML CII EN 16931) est l’un des formats structurés acceptés. Il reste lisible par un humain tout en étant interprétable par les logiciels et les PA.",
      "eFacturePro vous aide à produire et contrôler ces fichiers. Nous ne remplaçons pas une Plateforme Agréée : le dépôt fiscal se fait auprès de la PA que vous choisissez.",
    ],
  },
  {
    slug: "quest-ce-que-factur-x",
    title: "Qu’est-ce que Factur-X ? PDF hybride et XML CII",
    description:
      "Comprendre le format Factur-X 1.09 : profils Minimum à Extended, XML CII, PDF/A-3 et usage avec les Plateformes Agréées.",
    date: "2026-03-08",
    readMinutes: 5,
    body: [
      "Factur-X est le standard franco-allemand de facture électronique hybride. Un même fichier contient un PDF lisible et un XML Cross Industry Invoice (CII) embarqué.",
      "Cinq profils existent : Minimum, Basic WL, Basic, EN 16931 et Extended. Plus le profil est riche, plus les lignes, la TVA et les références commerciales sont structurées. Les PA attendent généralement EN 16931.",
      "Le PDF doit être au format PDF/A-3, avec le XML déclaré comme pièce jointe associée (AFRelationship). C’est ce que produit le générateur eFacturePro.",
      "Un fichier valide au sens XSD n’est pas automatiquement accepté par toutes les PA. Conservez une validation métier (Schematron) et un contrôle visuel avant envoi.",
    ],
  },
];

export function getArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}
