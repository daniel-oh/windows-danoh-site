import Link from "next/link";
import { buildMetadata } from "@/lib/buildMetadata";
import { ExternalArrow } from "@/components/ExternalArrow";
import { SkipLink } from "@/components/SkipLink";
import { BreadcrumbLd } from "@/components/BreadcrumbLd";
import { isLocal } from "@/lib/isLocal";
import { PRIVACY_LAST_UPDATED } from "@/lib/legal";
import { CaptionIcon } from "../blog/CaptionIcon";
import styles from "../blog/blog.module.css";

export const metadata = buildMetadata({
  title: "Privacy · Daniel Oh",
  description:
    "Exactly what danoh.com collects, why, and how to opt out. Plain language, no boilerplate.",
  url: "https://danoh.com/privacy",
});

// The page follows the configuration, so it can't describe tracking that is
// switched off: it spent months saying PostHog set cookies while its key was
// blank. The value is inlined at build time, like the client's own check.
const POSTHOG_ON = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);

// Intentionally short. A legal wall of text on a personal site is a
// signal that no one reads it — so I read it. If you want more detail
// on any of this, the Mail program is a click away. The "last updated"
// date lives in lib/legal.ts so the sitemap can't drift from it.

export default function Privacy() {
  return (
    <div className={styles.page}>
      <SkipLink />
      <BreadcrumbLd trail={[{ name: "Privacy" }]} />
      <div className={`${styles.shell} ${styles.shellWide}`}>
        <nav aria-label="Window" className={styles.titleBar}>
          <CaptionIcon />
          <div className={styles.titleBarText}>privacy.txt · danoh.com</div>
          <Link href="/" className={styles.titleBarLink}>
            Open the desktop<ExternalArrow />
          </Link>
        </nav>
        <main id="main" className={`${styles.body} ${styles.bodyProse}`}>
          <h1 className={styles.postHeading} style={{ fontSize: 22 }}>
            Privacy
          </h1>
          <p className={styles.indexSummary}>
            Here&apos;s exactly what this site stores, why, and how to opt out.
            No legal jargon. No dark patterns.
          </p>

          <Section title="What&rsquo;s stored in your browser">
            <ul>
              <li>
                <code>danoh_visitor</code> (localStorage + cookie): a random
                anonymous ID so reactions, the guestbook, visit count, and AI
                rate limits remember you across tabs. Not linked to anything
                identifying.
              </li>
              <li>
                <code>lr_session</code> and <code>lr_has_session</code>{" "}
                (cookies): only if you enter an access or invite code for the
                AI programs. They keep you signed in for 24 hours.
              </li>
              <li>
                Your desktop: icon positions, settings, and any files or apps
                you make. They stay in this browser. If you add your own
                Anthropic key it stays here too, is sent only with your AI
                requests, and is forgotten when you close the tab unless you
                ask Settings to remember it.
              </li>
              {!isLocal() && (
                <li>
                  Supabase session cookie: only set if you sign in with
                  Google. Clears the moment you log off.
                </li>
              )}
            </ul>
          </Section>

          <Section title="Analytics">
            <ul>
              <li>
                <strong>Plausible</strong> (self-hosted): aggregate pageview
                counts. No cookies, no individual tracking.
              </li>
              <li>
                <strong>Cloudflare Web Analytics</strong>: page load speed and
                pageview counts, measured by a small script Cloudflare adds.
                No cookies.
              </li>
              {POSTHOG_ON && (
                <li>
                  <strong>PostHog</strong>: event tracking (reactions,
                  guestbook submits, AI endpoint usage, client errors). Uses
                  cookies. You appear anonymous unless you log in.
                </li>
              )}
            </ul>
            <p>
              They exist so I can tell whether pages are useful and whether
              something is slow or broken.{" "}
              {POSTHOG_ON && (
                <>
                  The toggle in <strong>Settings &rarr; Analytics</strong>{" "}
                  turns PostHog off for you on the spot.{" "}
                </>
              )}
              Neither Plausible nor Cloudflare&rsquo;s counter sets a cookie.
              If you&rsquo;d rather block them, any standard ad blocker does
              it, and nothing on the site stops working.
            </p>
          </Section>

          <Section title="Third parties that see your data">
            <ul>
              <li>
                <strong>Anthropic</strong>: prompts and responses when you use
                the Run, Chat, or Help programs, and guestbook messages, which an
                AI check reads before they appear.
              </li>
              {!isLocal() && (
                <li>
                  <strong>Supabase</strong>: sign-in sessions. No visitor data
                  unless you sign in.
                </li>
              )}
              <li>
                <strong>Resend</strong>: the contents of the Mail program form
                and the guestbook notification, to deliver email to me.
              </li>
              <li>
                <strong>Cloudflare</strong>: DNS + edge proxy; sees every
                request.
              </li>
            </ul>
          </Section>

          <Section title="What I don&rsquo;t do">
            <ul>
              <li>No ad networks or retargeting pixels.</li>
              <li>
                No selling your data. There is literally no commercial
                incentive for this site to move your information anywhere.
              </li>
              <li>
                No selling anything, currently. If paid tokens ever go live,
                Stripe handles checkout and never shares your card details
                with me.
              </li>
              <li>
                No reading guestbook messages to the public until they pass an
                AI moderation check. You can see the whole rule set in{" "}
                <code>app/api/guestbook/route.ts</code>.
              </li>
              <li>
                No camera without a click, and never off your device. The
                Camera program asks the browser for your camera only when
                you press &ldquo;Turn on camera&rdquo;, draws the feed
                locally, and stops it when the window closes, is minimised,
                or the tab is hidden. Nothing is uploaded. A picture is kept
                only when you press Save, and then only as a download and a
                copy in this site&rsquo;s in-browser filesystem. Apps
                generated with Run cannot use the camera at all.
              </li>
              <li>
                No microphone without a press, either. The Sampler program
                opens the microphone only while you hold &ldquo;Sample&rdquo;,
                records into that pad inside your browser, and drops the
                microphone the moment you let go, or when the window closes,
                is minimised, or the tab is hidden. Recordings are never
                uploaded; they exist in the page until you export a loop,
                which downloads a WAV and saves a copy to My Samples in this
                site&rsquo;s in-browser filesystem. Generated apps cannot use
                the microphone.
              </li>
            </ul>
          </Section>

          <Section title="Your options">
            <ul>
              <li>
                Clear your <code>danoh_visitor</code> ID: DevTools &rarr;
                Application &rarr; Storage &rarr; Clear site data.
              </li>
              <li>
                Opt out of analytics:{" "}
                {POSTHOG_ON && (
                  <>
                    flip the toggle in{" "}
                    <strong>Settings &rarr; Analytics</strong>, or{" "}
                  </>
                )}
                block <code>analytics.wuxiamaxxing.com</code> (my Plausible
                server) and <code>static.cloudflareinsights.com</code> with a
                content blocker such as uBlock Origin.
              </li>
              <li>
                Delete a guestbook entry or request your data: open Mail and
                tell me. I&rsquo;ll handle it within a week.
              </li>
            </ul>
          </Section>

          <Section title="Contact">
            <p>
              Questions, corrections, or deletion requests: open the Mail
              program on the desktop, or email{" "}
              <a href="mailto:hello@danoh.com">hello@danoh.com</a>
              .
            </p>
          </Section>

          <p className={styles.indexMeta} style={{ marginTop: 24 }}>
            Last updated {PRIVACY_LAST_UPDATED}
          </p>

          <div className={styles.footer}>
            <Link href="/" className={styles.footerLink}>
              ← Back to the desktop
            </Link>
            <span>
              <Link href="/terms" className={styles.footerLink}>
                Terms
              </Link>
              {" · "}
              <Link href="/blog" className={styles.footerLink}>
                Blog<ExternalArrow />
              </Link>
            </span>
          </div>
        </main>
        <footer className={styles.statusBar}>
          <span className={`${styles.statusCell} ${styles.grow}`}>
            Last updated {PRIVACY_LAST_UPDATED}
          </span>
          <span className={styles.statusCell}>danoh.com</span>
        </footer>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.privacySection}>
      <h2 className={styles.privacySectionHeading}>{title}</h2>
      <div className={styles.privacySectionBody}>{children}</div>
    </section>
  );
}
