import "@/app/globals.css";
import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import { Providers } from "./providers";

const font = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: {
    default: "KIAME — Localização de Documentos Perdidos e Achados em Luanda",
    template: "%s",
  },
  description:
    "Plataforma de localização de documentos perdidos e achados em Luanda, com protecção de dados pessoais.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt">
      <body className={font.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
