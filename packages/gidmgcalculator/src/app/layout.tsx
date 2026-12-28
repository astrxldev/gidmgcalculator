import type { ReactNode } from "react";
import Script from "next/script";
import "../style.css";

export const metadata = {
  title: "GI Damage Calculator",
  description: "Build, compare, and manage your Genshin Impact teams.",
  icons: { icon: "/favicon.png?v=g" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/api/app-data" as="fetch" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;500;600;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-R5DD6YHFPR"
          strategy="afterInteractive"
        />
        <Script
          id="analytics"
          strategy="afterInteractive"
        >{`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-R5DD6YHFPR');`}</Script>
      </body>
    </html>
  );
}
