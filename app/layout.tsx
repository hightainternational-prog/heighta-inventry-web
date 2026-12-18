import type { Metadata } from "next";

import Providers from "@/components/providers/ReactQueryProvider";
import { COMPANY_INFO } from "@/lib/config/company";
import { templateConfig } from "@/lib/config/template.config";

import "./globals.css";
import "@/public/icons.css";

export const metadata: Metadata = {
  title: {
    default: `${COMPANY_INFO.shortName} — Chemical Inventory System`,
    template: `%s | ${COMPANY_INFO.shortName}`,
  },
  description: templateConfig.appDescription,
  icons: {
    icon: templateConfig.logos.tabIcon,
    shortcut: templateConfig.logos.tabIcon,
    apple: templateConfig.logos.tabIcon,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
