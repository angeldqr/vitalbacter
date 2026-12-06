import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Young_Serif } from "next/font/google";
import { SITE_URL } from "@/data/site";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";


const youngSerif = Young_Serif({
  variable: "--font-young-serif",
  weight: "400",
  subsets: ["latin"],
});

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});

const description =
  "Agua iónicamente fortalecida con plata coloidal, hecha en Barranquilla. Envíos a toda Colombia por InterRapidísimo. Producto de uso externo.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vital Bacter H2O | Agua iónicamente fortalecida con plata coloidal",
    template: "%s | Vital Bacter H2O",
  },
  description,
  applicationName: "Vital Bacter H2O",
  icons: { icon: "/icon.png" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Vital Bacter H2O",
    title: "Vital Bacter H2O",
    description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Logo de Vital Bacter H2O" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#eef2f3" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={cn("h-full antialiased font-sans", youngSerif.variable, atkinson.variable)}>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
