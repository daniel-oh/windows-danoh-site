import { turnstileSiteKey } from "@/lib/turnstile";

// The site key is public, but it is read at runtime so switching the check
// on is a server setting, not a rebuild. Forms ask for it when they open.
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    { siteKey: turnstileSiteKey() },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
