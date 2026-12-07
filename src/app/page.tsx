import { BoiseStateLink } from "@/components/boise-state-link";
import { OrderDeskLink } from "@/components/order-desk-link";
import { Portrait } from "@/components/portrait";
import { Profiles } from "@/components/profiles";
import { ShipEgg } from "@/components/ship-egg";
import { Snowfall } from "@/components/snowfall";
import { Toaster } from "@/components/ui/sonner";
import { ReadingStrip } from "@/components/reading-strip";
import { SiteNav } from "@/components/site-nav";

import { readingStrip } from "@/lib/books/records";
import { loadBooks } from "@/lib/books/store";
import { getContributions, getGitHubProfile } from "@/lib/github";
import { reveal, textLink } from "@/lib/styles";
import { getBoiseWeather, isWinterSeason } from "@/lib/weather";

// Keep in sync with WEATHER_REVALIDATE_SECONDS in src/lib/weather.ts.
// Next requires this to be a literal so the segment config can be analyzed.
export const revalidate = 600;

export default async function Home() {
  const winter = isWinterSeason();
  const [github, contributions, books, weather] = await Promise.all([
    getGitHubProfile(),
    getContributions(),
    loadBooks(),
    winter ? getBoiseWeather() : Promise.resolve(null),
  ]);
  // Month and year in Boise. The page revalidates about every 10 minutes so
  // the December weather line stays current and turns off in January.
  const updated = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "America/Boise",
  });

  return (
    <main className="mx-auto w-full max-w-[34rem] px-6 pt-20 pb-24 text-[15px] leading-relaxed sm:text-sm sm:pt-32">
      <Snowfall
        snowing={Boolean(winter && weather?.snowing)}
        intensity={weather?.intensity ?? null}
      />
      <header className={reveal}>
        <div className="mb-10">
          <SiteNav current="/" />
        </div>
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
              <span aria-hidden className="mx-2 text-foreground/25">
                ·
              </span>
              {weather.line}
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

      <ShipEgg />
      <Toaster position="bottom-center" />
    </main>
  );
}
