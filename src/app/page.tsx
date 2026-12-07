import { OrderDeskLink } from "@/components/order-desk-link";
import { Portrait } from "@/components/portrait";
import { Profiles } from "@/components/profiles";
import { ShipEgg } from "@/components/ship-egg";
import { Toaster } from "@/components/ui/sonner";
import { ReadingStrip } from "@/components/reading-strip";
import { SiteNav } from "@/components/site-nav";

import { readingStrip } from "@/lib/books/records";
import { loadBooks } from "@/lib/books/store";
import { getContributions, getGitHubProfile } from "@/lib/github";
import { reveal, textLink } from "@/lib/styles";

const work = [
  {
    name: "Support Agent",
    blurb:
      "Helps the support team dig into technical tickets by pulling the ticket, docs, and code together, so nobody has to hunt through five systems.",
  },
  {
    name: "Otto Rabbit",
    blurb:
      "Reviews the engineering team’s pull requests and comments when it finds a real problem.",
  },
  {
    name: "Support Skills Test",
    blurb:
      "Writes the practice tickets used in support hiring, checked so a model that hasn’t read the help docs gets them wrong.",
  },
  {
    name: "Weekday Support digests",
    blurb:
      "Lists stores with failing integrations or appointment booking, so support can follow up before a merchant’s customers notice.",
  },
] as const;

export default async function Home() {
  const [github, contributions, books] = await Promise.all([
    getGitHubProfile(),
    getContributions(),
    loadBooks(),
  ]);
  // The page is prerendered, so this is the date of the last deploy. The
  // reading strip is from then too; /books itself updates within a minute.
  const updated = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "America/Boise",
  });

  return (
    <main className="mx-auto w-full max-w-[34rem] px-6 pt-20 pb-24 text-[15px] leading-relaxed sm:text-sm sm:pt-32">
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
        <p className="mt-4 text-muted-foreground">Updated {updated}</p>
      </header>

      <section
        className={`${reveal} mt-12 space-y-4 motion-safe:delay-150`}
        aria-label="About"
      >
        <p>
          I’m an AI Operations Specialist at{" "}
          <OrderDeskLink className={textLink} />, where we help
          merchants automate order management across hundreds of ecommerce
          services.
        </p>
        <p>I build the AI tools our teams use at work.</p>
        <ul className="space-y-5 pt-2">
          {work.map((item) => (
            <li key={item.name}>
              <p>{item.name}</p>
              <p className="text-muted-foreground">{item.blurb}</p>
            </li>
          ))}
        </ul>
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
