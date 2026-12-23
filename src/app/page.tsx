import { BoiseStateLink } from "@/components/boise-state-link";
import { OrderDeskLink } from "@/components/order-desk-link";
import { Portrait } from "@/components/portrait";
import { Profiles } from "@/components/profiles";
import { ShipEgg } from "@/components/ship-egg";
import { SiteFooter } from "@/components/site-footer";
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
  // Month and year in Boise. The page revalidates about every 10 minutes so
  // the weather line stays current.
  const updated = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "America/Boise",
  });

  return (
    <main className="mx-auto w-full max-w-[34rem] px-6 pt-20 pb-24 text-[15px] leading-relaxed sm:pt-32">
      <Snowfall
        snowing={Boolean(weather?.snowing)}
        raining={Boolean(weather?.raining)}
        snowIntensity={weather?.snowIntensity ?? null}
        rainIntensity={weather?.rainIntensity ?? null}
      />
      <header className={reveal}>
        <div className="mb-8">
          <Portrait />
        </div>
        <h1 className="-ml-[0.04em] text-[clamp(2.5rem,11vw,3.75rem)] leading-[0.95] font-light tracking-[-0.045em]">
          Cole Hollander
        </h1>
        <p className="mt-4 text-muted-foreground">
          Updated {updated}
          {weather ? (
            <>
              {/* Phones are too narrow for one line, so the weather gets its own. */}
              <span aria-hidden className="mx-2 text-foreground/25 max-sm:hidden">
                ·
              </span>
              <span className="max-sm:block">{weather.line}</span>
            </>
          ) : null}
        </p>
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
            target="_blank"
            rel="noopener noreferrer"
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
      <SiteFooter />
      <ShipEgg />
      <Toaster position="bottom-center" />
    </main>
  );
}
