import type { Metadata, Viewport } from "next";
import { Literata, Roboto } from "next/font/google";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SnackbarProvider } from "@/components/ui/snackbar";
import { buildScheme, buildThemeCss } from "@/lib/theme/scheme";
import { themeInitScript } from "@/lib/theme/theme-script";
import "./globals.css";

// Interface text: Roboto, Material 3's own typeface.
const roboto = Roboto({
  variable: "--font-ui",
  subsets: ["latin"],
  display: "swap",
});

// Story text and headings: Literata, a serif designed for long reading.
const literata = Literata({
  variable: "--font-reading",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Fractals of Iris", template: "%s · Fractals of Iris" },
  description: "Stories from the twelve worlds of Fractals of Iris.",
};

export const viewport: Viewport = {
  themeColor: [
    // Colours the browser's own toolbar on phones to match the top bar.
    { media: "(prefers-color-scheme: light)", color: buildScheme(false)["surface-container"] },
    { media: "(prefers-color-scheme: dark)", color: buildScheme(true)["surface-container"] },
  ],
};

// Built once when the site is built, from lib/theme/source-colors.ts.
const themeCss = buildThemeCss();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      // The inline script below changes data-theme before React loads.
      suppressHydrationWarning
      className={`${roboto.variable} ${literata.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SnackbarProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
            {children}
          </main>
          <SiteFooter />
        </SnackbarProvider>
      </body>
    </html>
  );
}
