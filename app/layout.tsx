import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://carbon-calculator.feexet.com"),
  title: "GreenPrint: Know your carbon footprint",
  description: "Meet Patsy. Answer a few questions about an ordinary Nigerian day and work out your carbon footprint together. By Feexet.",
  openGraph: { type: "website", siteName: "GreenPrint by Feexet", locale: "en_NG", url: "/", title: "What’s your carbon footprint?", description: "Meet Patsy. Answer a few questions about your ordinary day and find out in about 4 minutes." },
  twitter: { card: "summary_large_image" },
  keywords: ["carbon footprint", "Nigeria", "climate", "sustainability", "Feexet"],
};

export const viewport: Viewport = { themeColor: "#FFCB4F" };

/** Ad tools add text such as ?_gl=… or ?fbclid=… to links. We remember only which campaign a link came from (utm_source), then tidy the calculator’s address before anything is drawn. */
const TIDY = `try{if(location.pathname==="/"&&(location.search||location.hash)){var u=new URLSearchParams(location.search).get("utm_source");if(u&&/^[\\w.-]{1,40}$/.test(u))sessionStorage.setItem("gp-source",u);history.replaceState(null,"",location.pathname)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: TIDY }} />
        <link
          rel="preload"
          href="/fonts/geist-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full font-body antialiased">
        {children}
      </body>
    </html>
  );
}
