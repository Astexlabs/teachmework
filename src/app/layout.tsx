import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Funnel_Display, Faculty_Glyphic } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import { cn } from "#/lib/utils";
import { Providers } from "#/lib/providers";
import { ThemeProvider } from "#/components/theme-provider";
import { PwaShell } from "#/components/pwa-shell";
import { TutorFab } from "#/components/tutor-fab";

const funnel = Funnel_Display({ subsets: ["latin"], variable: "--font-sans" });
const swanky = Faculty_Glyphic({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-faculty-glyphic",
});

export const metadata: Metadata = {
  title: "TeachMeWork",
  description:
    "Study with calm guidance, timed practice, and progress that feels easier to trust.",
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
