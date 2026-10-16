import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Funnel_Display, Faculty_Glyphic } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import { cn } from "#/lib/utils";
import { Providers } from "#/lib/providers";
import { site } from "#/lib/site";
import { ThemeProvider } from "#/components/theme-provider";
import { PwaShell } from "#/components/pwa-shell";
import { TutorFab } from "#/components/tutor-fab";

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

const funnel = Funnel_Display({ subsets: ["latin"], variable: "--font-sans" });
const swanky = Faculty_Glyphic({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-faculty-glyphic",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - ${site.tagline}`,
    template: `%s - ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: ["STEM tutorials", "JAMB", "WAEC", "maths practice", "online learning", "study app"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    url: site.url,
    title: `${site.name} - ${site.tagline}`,
    description: site.description,
    locale: "en_NG",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: site.name }],
  },
  twitter: {
    card: "summary",
    title: `${site.name} - ${site.tagline}`,
    description: site.description,
    images: ["/icons/icon-512.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "dark",
  // standalone shell, so let it draw into the notch area. zoom stays on -
  // pinching out of a maths diagram is the whole point of some of these
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full antialiased",
        funnel.variable,
        swanky.variable,
        "font-sans",
      )}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <ClerkProvider
            publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!}
          >
            <Providers>
              <PwaShell />
              {children}
            </Providers>
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
