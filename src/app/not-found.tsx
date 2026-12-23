import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { Snowfall } from "@/components/snowfall";
import { reveal, textLink } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Page not found",
  description: "There is no page at this address.",
  // A missing page has no address of its own to share or index.
  alternates: null,
  openGraph: null,
};

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-[34rem] px-6 pt-20 pb-24 text-[15px] leading-relaxed sm:pt-32">
      {/* No live weather here; only the footer's Snow button or ?snow=1. */}
      <Snowfall snowing={false} raining={false} snowIntensity={null} rainIntensity={null} />
      <header className={reveal}>
        <Link href="/" className={`${textLink} text-muted-foreground`}>
          ← Home
        </Link>
        <h1 className="mt-10 -ml-[0.04em] text-[clamp(2.5rem,11vw,3.75rem)] leading-[0.95] font-light tracking-[-0.045em]">
          Page not found
        </h1>
        <p className="mt-4 text-muted-foreground">
          There’s no page at this address.
        </p>
      </header>
      <SiteFooter />
    </main>
  );
}
