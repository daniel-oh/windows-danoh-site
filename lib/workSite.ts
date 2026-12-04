// The commercial practice lives on its own site. Every "Work with me" entry
// point on danoh.com goes through here, tagged with where it was pressed so
// the work site's (cookieless) analytics can tell them apart.
const WORK_SITE = "https://work.danoh.com/";

export type WorkEntry = "desktop" | "start-menu" | "welcome" | "resume" | "intro";

export const workUrl = (from: WorkEntry) => `${WORK_SITE}?ref=danoh-${from}`;

/** For entry points that are not real links (a desktop icon, a menu item). */
export function openWorkSite(from: WorkEntry): void {
  window.open(workUrl(from), "_blank", "noopener,noreferrer");
}
