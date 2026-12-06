import { createWindow } from "@/lib/createWindow";
import type { WindowState } from "@/state/window";

// Single source of truth for the standard program windows — the ones
// the Start menu, the desktop icons, and the Welcome links all open.
// These definitions used to be copy-pasted across OS.tsx, Desktop.tsx,
// and Welcome.tsx, where the title / size / icon literals could drift.
//
// This module is a leaf: it imports only createWindow + a type, never a
// program component, so the components can import openProgram() from
// here without a circular dependency.
//
// Out of scope (context-specific, not standard menu/icon opens): the
// generated-app iframe opener (Run), File>New actions (WindowMenuBar),
// and the Recycle re-open path.

export const WELCOME_WIDTH = 700;
export const SETTINGS_WIDTH = 420;
export const SETTINGS_HEIGHT = 520;

// One size for the Run dialog however it is opened. It used to fall back to
// the 300px minimum window width (and the first-visit path asked for 200),
// where the two sign-in forms wrap into a tall, cramped column. 360 is what
// the shared-link path already used. Height stays "auto": the dialog has
// three different states and should always fit its content exactly.
export const RUN_SIZE: WindowState["size"] = { width: 360, height: "auto" };

export type ProgramKey =
  | "welcome"
  | "blog"
  | "resume"
  | "run"
  | "mail"
  | "guestbook"
  | "minesweeper"
  | "explorer"
  | "settings"
  | "shortcuts"
  | "recycle"
  | "glass"
  | "plasma"
  | "camera"
  | "sampler";

type ProgramDef = {
  title: string;
  program: WindowState["program"];
  size?: WindowState["size"];
  /** Window icon (taskbar / title bar). Distinct from the desktop-icon
   * image, which lives in Desktop.tsx. */
  icon?: string;
};

export const PROGRAMS: Record<ProgramKey, ProgramDef> = {
  welcome: {
    title: "Welcome to danoh.com",
    program: { type: "welcome" },
    size: { width: WELCOME_WIDTH, height: "auto" },
  },
  blog: {
    title: "Blog",
    program: { type: "blog" },
    size: { width: 700, height: 500 },
  },
  resume: {
    title: "Resume - Daniel Oh",
    program: { type: "resume" },
    size: { width: 700, height: 550 },
  },
  run: { title: "Run", program: { type: "run" }, size: RUN_SIZE },
  mail: {
    title: "New Message",
    program: { type: "mail" },
    // Tall enough that Send is visible without scrolling the form.
    size: { width: 460, height: 520 },
  },
  guestbook: {
    title: "Guestbook",
    program: { type: "guestbook" },
    size: { width: 440, height: 520 },
  },
  minesweeper: {
    title: "Minesweeper",
    program: { type: "minesweeper" },
    size: { width: 320, height: 440 },
    icon: "/icons/pirate-playing.png",
  },
  explorer: {
    title: "Explorer",
    program: { type: "explorer" },
    size: { width: 480, height: 400 },
  },
  settings: {
    title: "Settings",
    program: { type: "settings" },
    size: { width: SETTINGS_WIDTH, height: SETTINGS_HEIGHT },
  },
  shortcuts: {
    title: "Keyboard Shortcuts",
    program: { type: "shortcuts" },
    size: { width: 440, height: 380 },
  },
  recycle: {
    title: "Recycle Bin",
    program: { type: "recycle" },
    size: { width: 420, height: 420 },
    icon: "/icons/recycle-bin.png",
  },
  glass: {
    title: "Glass",
    program: { type: "glass" },
    size: { width: 360, height: 240 },
    icon: "/icons/glass.png",
  },
  plasma: {
    title: "Plasma",
    program: { type: "plasma" },
    // square glass plus the toolbar and status bar
    size: { width: 400, height: 470 },
    icon: "/icons/plasma.png",
  },
  camera: {
    title: "Camera",
    program: { type: "camera" },
    size: { width: 380, height: "auto" },
    icon: "/icons/camera.png",
  },
  sampler: {
    title: "Sampler",
    program: { type: "sampler" },
    // Wide enough for the pad grid beside the waveform, tall enough that the
    // sixteen step row is on screen: the bar is the point, so it does not
    // live below the fold.
    size: { width: 560, height: 548 },
    icon: "/icons/sampler.png",
  },
};

/** Open one of the standard program windows. Returns the new window id. */
export function openProgram(key: ProgramKey): string {
  return createWindow({ ...PROGRAMS[key] });
}
