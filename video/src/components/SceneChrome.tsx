import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../theme";
import type { Cue, Lang } from "../data/copy";
import { COPY } from "../data/copy";

export const accentColor = (
  accent: "crimson" | "cyan" | "emerald" | "amber" | "violet"
) => {
  switch (accent) {
    case "crimson":
      return { fg: COLORS.crimson, bg: COLORS.crimsonSoft };
    case "cyan":
      return { fg: COLORS.cyan, bg: COLORS.cyanSoft };
    case "emerald":
      return { fg: COLORS.emerald, bg: COLORS.emeraldSoft };
    case "amber":
      return { fg: COLORS.amber, bg: COLORS.amberSoft };
    case "violet":
      return { fg: COLORS.violet, bg: COLORS.violetSoft };
  }
};

type SplitCue = { start: number; end: number; text: string };

const splitCuesIntoShortLines = (cues: readonly Cue[]): SplitCue[] => {
  const out: SplitCue[] = [];
  for (const cue of cues) {
    const words = cue.text.trim().split(/\s+/);
    const maxChars = 76;
    const chunks: string[] = [];
    let current = "";
    for (const w of words) {
      if (current && (current + " " + w).length > maxChars) {
        chunks.push(current);
        current = w;
      } else {
        current = current ? `${current} ${w}` : w;
      }
    }
    if (current) chunks.push(current);
    const totalLen = chunks.reduce((s, c) => s + c.length, 0) || 1;
    let cursor = cue.start;
    const span = Math.max(0.2, cue.end - cue.start);
    for (let i = 0; i < chunks.length; i++) {
      const partDur = span * (chunks[i].length / totalLen);
      const nextCursor = i === chunks.length - 1 ? cue.end : cursor + partDur;
      out.push({ start: cursor, end: nextCursor, text: chunks[i] });
      cursor = nextCursor;
    }
  }
  return out;
};

export const CaptionBar: React.FC<{ readonly cues: readonly Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = React.useMemo(() => splitCuesIntoShortLines(cues), [cues]);
  const active = chunks.find((c) => t >= c.start - 0.05 && t <= c.end + 0.15);

  if (!active) return null;

  const fadeIn = interpolate(t, [active.start - 0.05, active.start + 0.12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        right: 96,
        bottom: 26,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity: fadeIn,
          backgroundColor: "rgba(8, 10, 15, 0.88)",
          border: `1px solid ${COLORS.borderStrong}`,
          borderRadius: 14,
          padding: "12px 26px",
          maxWidth: 1520,
          textAlign: "center",
          fontFamily: FONTS.sans,
          fontSize: 27,
          fontWeight: 500,
          lineHeight: 1.32,
          color: COLORS.text,
          boxShadow: "0 12px 32px rgba(0,0,0,0.55)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

export const SceneShell: React.FC<{
  readonly lang: Lang;
  readonly chapterIndex: number; // 0..7
  readonly cues: readonly Cue[];
  readonly glowColor?: string;
  readonly chapters?: readonly string[];
  readonly children: React.ReactNode;
}> = ({ lang, chapterIndex, cues, glowColor = COLORS.cyan, chapters, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const chapterList = chapters ?? COPY[lang].chapters;
  const chapterName = chapterList[chapterIndex];
  const progress = Math.min(1, frame / Math.max(1, durationInFrames));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily: FONTS.sans,
        color: COLORS.text,
        overflow: "hidden",
      }}
    >
      {/* Subtle architectural grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(to right, rgba(148,163,184,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.045) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />
      {/* Corner ambient glows */}
      <div
        style={{
          position: "absolute",
          top: -220,
          right: -180,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${glowColor}22 0%, transparent 68%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -260,
          left: -180,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.crimson}16 0%, transparent 68%)`,
        }}
      />

      {/* Top bar */}
      <div
        style={{
          position: "absolute",
          top: 32,
          left: 80,
          right: 80,
          height: 54,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 4,
              background: `linear-gradient(135deg, ${COLORS.crimson}, ${COLORS.cyan})`,
              boxShadow: `0 0 14px ${COLORS.crimson}88`,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: COLORS.text,
            }}
          >
            paiton-halo
          </span>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 16,
              color: COLORS.muted,
              padding: "4px 10px",
              borderRadius: 999,
              border: `1px solid ${COLORS.border}`,
              backgroundColor: COLORS.bgElevated,
            }}
          >
            r2.4 · Strix Halo + R9700
          </span>
        </div>

        {/* Chapter pills & lang badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {chapterList.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === chapterIndex ? 36 : 10,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor:
                    i < chapterIndex
                      ? COLORS.emerald
                      : i === chapterIndex
                        ? COLORS.cyan
                        : COLORS.border,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {i === chapterIndex ? (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${Math.round(progress * 100)}%`,
                      backgroundColor: COLORS.text,
                      opacity: 0.45,
                    }}
                  />
                ) : null}
              </div>
            ))}
          </div>

          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 17,
              fontWeight: 600,
              color: COLORS.cyan,
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: COLORS.cyanSoft,
              border: `1px solid ${COLORS.cyan}44`,
            }}
          >
            0{chapterIndex + 1}/0{chapterList.length} · {chapterName}
          </span>

          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              fontWeight: 700,
              color: COLORS.textSoft,
              padding: "6px 12px",
              borderRadius: 8,
              border: `1px solid ${COLORS.borderStrong}`,
              backgroundColor: COLORS.card,
            }}
          >
            {lang.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Main safe content area */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 80,
          right: 80,
          bottom: 112,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </div>

      {/* Synchronized bottom caption pill */}
      <CaptionBar cues={cues} />
    </AbsoluteFill>
  );
};

export const Reveal: React.FC<{
  readonly delayFrames?: number;
  readonly durationFrames?: number;
  readonly yOffset?: number;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ delayFrames = 0, durationFrames = 20, yOffset = 24, style, children }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delayFrames, delayFrames + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        ...style,
        opacity: progress,
        translate: `0px ${Math.round((1 - progress) * yOffset)}px`,
      }}
    >
      {children}
    </div>
  );
};

export const SceneHeader: React.FC<{
  readonly title: string;
  readonly subtitle: string;
}> = ({ title, subtitle }) => (
  <Reveal delayFrames={0} durationFrames={18} yOffset={18} style={{ marginBottom: 26 }}>
    <div
      style={{
        fontSize: 54,
        fontWeight: 800,
        letterSpacing: "-0.03em",
        lineHeight: 1.08,
        color: COLORS.text,
      }}
    >
      {title}
    </div>
    <div
      style={{
        fontSize: 24,
        fontWeight: 400,
        color: COLORS.muted,
        marginTop: 8,
      }}
    >
      {subtitle}
    </div>
  </Reveal>
);
