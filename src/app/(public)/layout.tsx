import { Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteHeaderConStock } from "@/components/site-header-con-stock";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { FACEBOOK_URL, SITE_NAME, SITE_URL } from "@/data/site";

const organizacion = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo-vital-bacter.webp`,
  address: { "@type": "PostalAddress", addressLocality: "Barranquilla", addressCountry: "CO" },
  ...(FACEBOOK_URL ? { sameAs: [FACEBOOK_URL] } : {}),
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-sol focus:px-4 focus:py-3 focus:font-bold focus:text-marino"
      >
        Saltar al contenido
      </a>
      <Suspense fallback={<SiteHeader />}>
        <SiteHeaderConStock />
      </Suspense>
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <Suspense fallback={null}>
        <WhatsAppButton />
      </Suspense>
      <JsonLd data={organizacion} />
    </>
  );
}
