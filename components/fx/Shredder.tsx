"use client";

import { useEffect, type CSSProperties } from "react";
import styles from "./Shredder.module.css";

// What you see after confirming "Empty" in the Recycle Bin: the newest few
// items go through a shredder. Decoration only. The entries are already gone
// when this mounts, so closing the window half way through loses nothing and
// keeps nothing.
//
// The idea is from React Bits' Shredder; this one shares no code with it. Each
// sheet is drawn once above the slot and again below it cut into strips, and
// both halves run on the same clock, so the paper looks like it passes through.

export type Sheet = { id: string; title: string; icon?: string };

const MAX_SHEETS = 3;
const STRIPS = 13;
const STAGGER = 260; // ms between sheets
const RUN = 1050; // ms for one sheet, feed and fall (see the keyframes)

function Paper({ sheet }: { sheet: Sheet }) {
  return (
    <span className={styles.paper}>
      {sheet.icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={sheet.icon} alt="" width={32} height={32} />
      ) : (
        <span className={styles.noIcon}>📄</span>
      )}
      <span className={styles.title}>{sheet.title}</span>
      <span className={styles.lines} />
    </span>
  );
}

export function Shredder({ sheets, onDone }: { sheets: Sheet[]; onDone: () => void }) {
  const shown = sheets.slice(0, MAX_SHEETS);
  const total = RUN + STAGGER * (shown.length - 1);

  // A timer, not animationend: it still fires if the tab was hidden.
  useEffect(() => {
    const t = setTimeout(onDone, total);
    return () => clearTimeout(t);
  }, [onDone, total]);

  return (
    <div className={styles.machine} aria-hidden="true" data-testid="shredder">
      <div className={styles.above}>
        {shown.map((s, i) => (
          <span key={s.id} className={styles.feed}
            // the first one in is on top of the pile
            style={{ animationDelay: `${i * STAGGER}ms`, zIndex: MAX_SHEETS - i }}>
            <Paper sheet={s} />
          </span>
        ))}
      </div>
      <div className={styles.slot}>
        <span className={styles.light} />
      </div>
      <div className={styles.below}>
        {shown.map((s, i) => (
          <span key={s.id} className={styles.sheet} style={{ zIndex: MAX_SHEETS - i }}>
            {Array.from({ length: STRIPS }, (_, j) => (
              <span
                key={j}
                className={styles.strip}
                style={
                  {
                    "--j": j,
                    "--n": STRIPS,
                    // fixed spread, so a render is the same every time
                    "--turn": `${((j * 7 + i * 5) % 11) * 3 - 15}deg`,
                    "--drop": `${150 + ((j * 5 + i * 3) % 7) * 18}px`,
                    animationDelay: `${i * STAGGER}ms`,
                  } as CSSProperties
                }
              >
                <Paper sheet={s} />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
