import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { getMessages } from "@/lib/i18n";

export function Footer() {
  const t = getMessages();
  const cols = [
    {
      title: t.footer.tools,
      links: [
        { href: "/generateur", label: "Générateur Factur-X" },
        { href: "/validateur", label: "Validateur" },
        { href: "/convertisseur", label: "Convertisseur" },
        { href: "/comparateur-pa", label: "Comparateur PA" },
        { href: "/simulateur", label: "Simulateur" },
      ],
    },
    {
      title: t.footer.product,
      links: [
        { href: "/pricing", label: "Tarifs" },
        { href: "/blog", label: "Guide" },
        { href: "/inscription", label: "Premium" },
        { href: "/dashboard", label: "Tableau de bord" },
      ],
    },
    {
      title: t.footer.legal,
      links: [
        { href: "/mentions-legales", label: "Mentions légales" },
        { href: "/cgu", label: "CGU" },
        { href: "/confidentialite", label: "Confidentialité" },
      ],
    },
  ];

  return (
    <footer className="border-t bg-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-7 text-muted-foreground">{t.footer.blurb}</p>
        </div>
        {cols.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t bg-slate-50/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs leading-5 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {t.brand}. {t.footer.rights}
          </p>
          <p>{t.footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
