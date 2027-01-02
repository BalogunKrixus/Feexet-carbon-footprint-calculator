import type { Metadata, Viewport } from "next";
import { SITE } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "GreenPrint by Feexet",
  /** Proves to Google Search Console that Feexet owns this site. Keep it, or access is lost. */
  verification: { google: "4hkk_7jDaPBxfB5qgcpwxXNFij5g_IZBwoCwhheSD6o" },
};

export const viewport: Viewport = { themeColor: "#FFCB4F" };

/** Ad tools add text such as ?_gl=… or ?fbclid=… to links. We remember only which campaign a link came from (utm_source), then tidy the calculator’s address before anything is drawn. */
const TIDY = `try{if(location.pathname==="/"&&(location.search||location.hash)){var u=new URLSearchParams(location.search).get("utm_source");if(u&&/^[\\w.-]{1,40}$/.test(u))sessionStorage.setItem("gp-source",u);history.replaceState(null,"",location.pathname)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className="h-full">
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
