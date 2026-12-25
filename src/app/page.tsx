import type { Metadata } from "next";

import { BoiseStateLink } from "@/components/boise-state-link";
import { SantaHat } from "@/components/holiday";
import { OrderDeskLink } from "@/components/order-desk-link";
import { Portrait } from "@/components/portrait";
import { Profiles } from "@/components/profiles";
import { ShipEgg } from "@/components/ship-egg";
import { Snowfall } from "@/components/snowfall";
import { Toaster } from "@/components/ui/sonner";
import { ReadingStrip } from "@/components/reading-strip";

import { readingStrip } from "@/lib/books/records";
import { loadBooks } from "@/lib/books/store";
import { getContributions, getGitHubProfile, GITHUB_URL } from "@/lib/github";
import { LINKEDIN_URL, X_URL } from "@/lib/profile-urls";
import { reveal, textLink } from "@/lib/styles";
import { getBoiseWeather } from "@/lib/weather";

// Keep in sync with WEATHER_REVALIDATE_SECONDS in src/lib/weather.ts.
// Next requires this to be a literal so the segment config can be analyzed.
export const revalidate = 600;

// The layout's "./" turns into "/index" here when Vercel refreshes the page, so
// the homepage gives its address in full.
export const metadata: Metadata = {
  alternates: { canonical: "https://colehollander.com" },
  openGraph: { url: "https://colehollander.com", siteName: "Cole Hollander" },
};

// Tells search engines whose site this is and which profiles are the same Cole.
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Cole Hollander",
  url: "https://colehollander.com",
  image: "https://colehollander.com/cole.jpg",
  jobTitle: "AI Operations Specialist",
  worksFor: {
    "@type": "Organization",
    name: "Order Desk",
    url: "https://www.orderdesk.com",
  },
  sameAs: [X_URL, LINKEDIN_URL, GITHUB_URL],
};

export default async function Home() {
  const [github, contributions, books, weather] = await Promise.all([
    getGitHubProfile(),
    getContributions(),
    loadBooks(),
    getBoiseWeather(),
  ]);

  return (
    <main className="mx-auto w-full max-w-[34rem] px-6 pt-20 pb-24 text-[15px] leading-relaxed sm:pt-32">
      <Snowfall
        snowing={Boolean(weather?.snowing)}
        raining={Boolean(weather?.raining)}
        snowIntensity={weather?.snowIntensity ?? null}
        rainIntensity={weather?.rainIntensity ?? null}
      />
      <header className={reveal}>
        <div className="relative mb-8 w-fit">
          <Portrait />
          <SantaHat className="absolute -top-[26px] left-[6px] w-[84px] -rotate-3" />
        </div>
        <h1 className="-ml-[0.04em] text-[clamp(2.5rem,11vw,3.75rem)] leading-[0.95] font-light tracking-[-0.045em]">
          Cole Hollander
        </h1>
        {weather ? (
          <p className="mt-4 text-muted-foreground">{weather.line}</p>
        ) : null}
      </header>

      <section
        className={`${reveal} mt-12 space-y-4 motion-safe:delay-150`}
        aria-label="About"
      >
        <p>
          I’m an AI Operations Specialist at{" "}
          <OrderDeskLink className={textLink} />, where we help
          merchants automate order management.
        </p>
        <p>
          I build the{" "}
          <a
            href="https://help.orderdesk.com"
            className={textLink}
          >
            knowledge base
          </a>
          , internal AI tools, and the systems behind how the team works.
        </p>
        <p>
          I’m also a senior at <BoiseStateLink className={textLink} />,
          studying business.
        </p>
        <ReadingStrip books={readingStrip(books)} />
        <p>
          You can find me on{" "}
          <Profiles
            github={github}
            contributions={contributions}
            linkClassName={textLink}
          />
        </p>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
      />
      <ShipEgg />
      <Toaster position="bottom-center" />
    </main>
  );
}
