import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const mono = loadJetBrainsMono("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const FONTS = {
  sans: `${inter.fontFamily}, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  mono: `${mono.fontFamily}, ui-monospace, SFMono-Regular, Menlo, monospace`,
};

export const COLORS = {
  bg: "#080A0F",
  bgElevated: "#10141D",
  card: "#141925",
  cardAlt: "#1A2030",
  border: "#252E42",
  borderStrong: "#35425E",
  text: "#F8FAFC",
  textSoft: "#CBD5E1",
  muted: "#94A3B8",
  dim: "#64748B",
  crimson: "#E63946",
  crimsonSoft: "rgba(230, 57, 70, 0.16)",
  cyan: "#38BDF8",
  cyanSoft: "rgba(56, 189, 248, 0.15)",
  emerald: "#10B981",
  emeraldSoft: "rgba(16, 185, 129, 0.16)",
  amber: "#F59E0B",
  amberSoft: "rgba(245, 158, 11, 0.16)",
  violet: "#A78BFA",
  violetSoft: "rgba(167, 139, 250, 0.16)",
} as const;
