import Link from "next/link";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

const NAV_GROUPS = [
  {
    title: "Plataforma",
    links: [
      { href: "/", label: "Início" },
      { href: "/achados", label: "Achados" },
      { href: "/perdidos", label: "Perdidos" },
      { href: "/pesquisa", label: "Pesquisa" },
    ],
  },
  {
    title: "Institucional",
    links: [
      { href: "/sobre", label: "Sobre nós" },
      { href: "/faq", label: "Perguntas frequentes" },
      { href: "/entrar", label: "Entrar" },
      { href: "/registar", label: "Criar conta" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/termos", label: "Termos e condições" },
      { href: "/privacidade", label: "Política de privacidade" },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="border-t border-border/70 bg-secondary/50">
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-2">
            <Link href="/">
              <span className="text-lg font-bold">Findster</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Quem perde encontra. Quem encontra devolve.
            </p>
            <div className="flex gap-2">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <span
                  key={i}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-card border border-border text-muted-foreground"
                >
                  <Icon size="16" />
                </span>
              ))}
            </div>
          </div>
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <h4 className="text-sm font-semibold">{group.title}</h4>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-border/70 pt-8 space-y-2">
          <p className="text-xs text-muted-foreground">
            Contactos: geral@findster.ao · +244 923 000 000 · Luanda, Angola
          </p>
          <p className="text-xs text-muted-foreground">
            © 2026 Findster. Protótipo demonstrativo — âmbito inicial: província
            de Luanda. Sem parcerias institucionais formalmente confirmadas.
          </p>
        </div>
      </div>
    </footer>
  );
}
