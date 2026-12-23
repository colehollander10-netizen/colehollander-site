import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Each page's own title and description also fill its link preview, and "./"
// resolves to the page's own address.
export const metadata: Metadata = {
  metadataBase: new URL("https://colehollander.com"),
  title: { default: "Cole Hollander", template: "%s · Cole Hollander" },
  description: "AI Operations Specialist at Order Desk. I build the knowledge base, internal AI tools, and the systems behind how the team works.",
  alternates: { canonical: "./" },
  openGraph: { url: "./", siteName: "Cole Hollander" },
  // The image itself comes from opengraph-image.tsx; X needs the large card.
  twitter: { card: "summary_large_image" },
  verification: {
    google: "wpr6R1JxWMZTzcgRE0suPdIOPmUHk-ZggK4tpCt_BiM",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      // next-themes sets the theme class on <html> before React hydrates.
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider attribute="class" disableTransitionOnChange>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
