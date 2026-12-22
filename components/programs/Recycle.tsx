"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { alert } from "@/lib/alert";

import { useAtom } from "jotai";
import { recycleBinAtom, type RecycleBinEntry } from "@/state/recycleBin";
import { createWindow } from "@/lib/createWindow";
import { useMotionAllowed } from "@/lib/useMotionAllowed";
import type { Sheet } from "@/components/fx/Shredder";

const loadShredder = () => import("@/components/fx/Shredder").then((m) => m.Shredder);
const Shredder = dynamic(loadShredder, { ssr: false, loading: () => null });

function relTime(ms: number): string {
  const diff = Date.now() - ms;
  const min = 60 * 1000;
  const hr = 60 * min;
  const day = 24 * hr;
  if (diff < min) return "just now";
  if (diff < hr) return `${Math.floor(diff / min)}m ago`;
  if (diff < day) return `${Math.floor(diff / hr)}h ago`;
  return `${Math.floor(diff / day)}d ago`;
}

export function Recycle() {
  const [entries, setEntries] = useAtom(recycleBinAtom);
  const motion = useMotionAllowed();
  // What the shredder shows: a copy, because the entries are gone by then.
  const [sheets, setSheets] = useState<Sheet[] | null>(null);
  const shredded = useCallback(() => setSheets(null), []);

  const restore = (entry: RecycleBinEntry) => {
    createWindow({
      title: entry.title,
      program: entry.program,
      size: entry.size,
      icon: entry.icon,
    });
    // Remove the restored entry from the bin
    setEntries((prev) => prev.filter((e) => e.binId !== entry.binId));
  };

  const remove = (binId: string) => {
    setEntries((prev) => prev.filter((e) => e.binId !== binId));
  };

  // Same shape as deleting a program from the desktop: a titled Win98
  // dialog with Cancel first. Emptying is the one thing here that
  // cannot be undone.
  const empty = () => {
    const n = entries.length;
    // Fetched while the question is on screen, so Delete doesn't wait for it.
    if (motion) void loadShredder().catch(() => {});
    alert({
      alertId: "EMPTY_RECYCLE_BIN",
      title: "Confirm Empty Recycle Bin",
      message: `Are you sure you want to permanently delete ${n === 1 ? "this 1 item" : `these ${n} items`}?`,
      actions: [
        { label: "Cancel", callback: (close) => close() },
        {
          label: "Delete",
          callback: (close) => {
            close();
            const copy = entries.map((e) => ({ id: e.binId, title: e.title, icon: e.icon }));
            // If the code can't be fetched, the bin just empties.
            if (motion) loadShredder().then(() => setSheets(copy)).catch(() => {});
            setEntries([]);
          },
        },
      ],
    });
  };

  return (
    <div
      style={{
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        flex: 1,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderBottom: "1px solid #808080",
          paddingBottom: 6,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/recycle-bin.png"
          alt=""
          width={24}
          height={24}
          style={{ imageRendering: "pixelated", flexShrink: 0 }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: "bold" }}>Recycle Bin</div>
          <div style={{ fontSize: 11, color: "#444" }}>
            Recently closed windows. Restore to bring them back.
          </div>
        </div>
        <button
          type="button"
          onClick={empty}
          disabled={entries.length === 0}
          aria-label="Empty the recycle bin"
        >
          Empty
        </button>
      </div>

      <div
        style={{
          overflow: "auto",
          flex: 1,
          minHeight: 80,
          position: "relative",
        }}
        aria-live="polite"
      >
        {sheets && <Shredder sheets={sheets} onDone={shredded} />}
        {entries.length === 0 ? (
          <div
            style={{
              // Still read out at once; shown when the paper is through.
              opacity: sheets ? 0 : 1,
              padding: "24px 8px",
              fontSize: 12,
              color: "#444",
              textAlign: "center",
            }}
          >
            The recycle bin is empty.
          </div>
        ) : (
          <ul
            style={{ listStyle: "none", padding: 0, margin: 0 }}
            role="list"
            aria-label="Recently closed windows"
          >
            {entries.map((entry) => (
              <li
                key={entry.binId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 4px",
                  borderBottom: "1px dashed #aaa",
                }}
              >
                {entry.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.icon}
                    alt=""
                    width={20}
                    height={20}
                    style={{
                      imageRendering: "pixelated",
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    style={{
                      width: 20,
                      height: 20,
                      flexShrink: 0,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                    }}
                  >
                    📄
                  </span>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {entry.title}
                  </div>
                  <div style={{ fontSize: 11, color: "#444" }}>
                    closed {relTime(entry.closedAt)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => restore(entry)}
                  aria-label={`Restore ${entry.title}`}
                >
                  Restore
                </button>
                <button
                  type="button"
                  onClick={() => remove(entry.binId)}
                  aria-label={`Delete ${entry.title} permanently`}
                  title="Delete permanently"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
