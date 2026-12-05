import { turnstileSiteKey, verifyTurnstile } from "@/lib/turnstile";

describe("turnstile", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
  });

  it("is off, and lets everything through, without both keys", async () => {
    delete process.env.TURNSTILE_SITE_KEY;
    delete process.env.TURNSTILE_SECRET_KEY;
    expect(turnstileSiteKey()).toBeNull();
    expect(await verifyTurnstile(undefined, null)).toBe(true);
    process.env.TURNSTILE_SITE_KEY = "site";
    expect(turnstileSiteKey()).toBeNull();
  });

  it("refuses a missing or malformed token when on, without calling out", async () => {
    process.env.TURNSTILE_SITE_KEY = "site";
    process.env.TURNSTILE_SECRET_KEY = "secret";
    // the test environment has no fetch of its own, so stand one in and
    // check it is never reached: a bad token is refused before any call
    const g = global as unknown as { fetch?: unknown };
    const before = g.fetch;
    const called = jest.fn();
    g.fetch = called;
    expect(await verifyTurnstile(undefined, "1.2.3.4")).toBe(false);
    expect(await verifyTurnstile("short", "1.2.3.4")).toBe(false);
    expect(called).not.toHaveBeenCalled();
    g.fetch = before;
  });
});
