import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenPrint: Know your carbon footprint",
  description: "Meet Patsy. Answer a few questions about an ordinary Nigerian day and work out your carbon footprint together. By Feexet.",
  keywords: ["carbon footprint", "Nigeria", "climate", "sustainability", "Feexet"],
};

export const viewport: Viewport = { themeColor: "#FFCB4F" };

/** Ad and analytics tools add text such as ?_gl=… or ?fbclid=… to links. The app never uses it, so the address is tidied before anything is drawn. */
const TIDY = `try{if(location.search||location.hash)history.replaceState(null,"",location.pathname)}catch(e){}`;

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
