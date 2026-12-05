import { OS } from "@/components/OS";
import { StaticIntro } from "@/components/StaticIntro";
import { FlagsProvider } from "@/flags/context";
import { getFlagsForUser } from "@/flags/flags";
import { ActionsProvider } from "@/lib/actions/ActionsProvider";
import { login, logout } from "@/lib/auth/actions";
import { getUser } from "@/lib/auth/getUser";
import type { Metadata } from "next";

// Title/description/OG inherit from the root layout; the homepage only
// needs to pin its own canonical (blog posts emit theirs, `/` didn't).
export const metadata: Metadata = {
  alternates: { canonical: "https://danoh.com" },
};

// Entity anchor for the personal brand: blog posts' BlogPosting JSON-LD
// points author.sameAs at these profiles, but nothing declared the
// Person at the root. This is what ties "Daniel Oh" searches together.
const personLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://danoh.com/#person",
      name: "Daniel Oh",
      // The employment fact, and the same value /resume declares for this
      // @id (they disagreed: "Platform Engineer" here, "Sr." there).
      jobTitle: "Sr. Platform Engineer",
      // The same words as the Welcome window: the positioning, then the
      // bio. Employer and school live in worksFor/alumniOf below, not here.
      description:
        "Curator + Creative Technologist focused on design, craft, and the work of building things that last. Engineer, maker, and curious person who cares about how things work, how they feel, and the people who use them.",
      url: "https://danoh.com",
      email: "mailto:hello@danoh.com",
      // image/worksFor/alumniOf are what disambiguate an extremely
      // common name in the knowledge graph.
      image: "https://danoh.com/headshot.jpg",
      worksFor: { "@type": "Organization", name: "Nike" },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "University of Michigan",
      },
      sameAs: [
        "https://www.linkedin.com/in/daniel-oh/",
        "https://github.com/daniel-oh",
        "https://x.com/danohstudio",
        // the practice site names this same person as its founder, by this
        // record's id; listing it here closes the link from both sides
        "https://work.danoh.com",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://danoh.com/#website",
      name: "danoh.com",
      description:
        "The personal site of Daniel Oh, Curator + Creative Technologist: a retro Windows 98 desktop, a blog, and a few experiments.",
      url: "https://danoh.com",
      inLanguage: "en-US",
      publisher: { "@id": "https://danoh.com/#person" },
      // Sitelinks search box: the blog index reads ?q= on mount
      // (BlogIndexContent.tsx) so this target actually filters.
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: "https://danoh.com/blog?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default async function Home() {
  const user = await getUser();

  return (
    <FlagsProvider flags={getFlagsForUser(user)}>
      <ActionsProvider actions={{ login, logout }}>
        {/* Preload the cloud wallpaper so it's cached by the time the OS
         * mounts its parallax layer — otherwise the 58KB image is only
         * requested after hydration and visibly pops in over the teal
         * base (the first-load "jerky background"). Scoped to this route
         * (React 19 hoists it to <head>); the content pages don't use
         * the wallpaper, so the layout must not preload it globally. */}
        <link rel="preload" as="image" href="/bg.jpg" fetchPriority="high" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        <OS staticIntro={<StaticIntro />} />
      </ActionsProvider>
    </FlagsProvider>
  );
}
