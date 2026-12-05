"use client";

import { useEffect, useRef } from "react";

interface TurnstileApi {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id?: string): void;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * The Turnstile check for a form. It asks the server whether the check is
 * switched on; if not, it renders nothing and the form works as before.
 * When on it is invisible unless Cloudflare decides to ask the visitor.
 * A token works once, so bump `again` after every submit attempt.
 */
export function Turnstile({
  onToken,
  again = 0,
}: {
  onToken: (token: string) => void;
  again?: number;
}) {
  const el = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);
  const cb = useRef(onToken);
  useEffect(() => {
    cb.current = onToken;
  }, [onToken]);

  useEffect(() => {
    let gone = false;
    const mount = (siteKey: string) => {
      if (gone || !el.current || !window.turnstile || id.current) return;
      id.current = window.turnstile.render(el.current, {
        sitekey: siteKey,
        appearance: "interaction-only",
        callback: (t: string) => cb.current(t),
        "expired-callback": () => cb.current(""),
        "error-callback": () => cb.current(""),
      });
    };
    fetch("/api/turnstile")
      .then((r) => r.json())
      .then(({ siteKey }: { siteKey: string | null }) => {
        if (gone || !siteKey) return;
        if (window.turnstile) return mount(siteKey);
        let s = document.querySelector<HTMLScriptElement>("script[data-turnstile]");
        if (!s) {
          s = document.createElement("script");
          s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
          s.async = true;
          s.dataset.turnstile = "1";
          document.head.appendChild(s);
        }
        s.addEventListener("load", () => mount(siteKey));
      })
      .catch(() => {
        // The check could not be set up. The server lets a form through
        // only when the check is off, so nothing is weakened by this.
      });
    return () => {
      gone = true;
      if (id.current && window.turnstile) window.turnstile.remove(id.current);
      id.current = null;
    };
  }, []);

  useEffect(() => {
    if (again && id.current && window.turnstile) {
      cb.current("");
      window.turnstile.reset(id.current);
    }
  }, [again]);

  return <div ref={el} />;
}
