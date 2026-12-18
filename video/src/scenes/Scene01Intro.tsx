import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneShell, accentColor } from "../components/SceneChrome";

export const Scene01Intro: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const frame = useCurrentFrame();
  const c = COPY[lang].s1;

  const badgePulse = interpolate(Math.sin(frame * 0.08), [-1, 1], [0.65, 1]);

  return (
    <SceneShell lang={lang} chapterIndex={0} cues={cues} glowColor={COLORS.crimson}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          paddingTop: 14,
          paddingBottom: 14,
        }}
      >
        {/* Hero Block */}
        <div>
          <Reveal delayFrames={4} durationFrames={18}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 18px",
                borderRadius: 999,
                backgroundColor: COLORS.crimsonSoft,
                border: `1px solid ${COLORS.crimson}55`,
                fontFamily: FONTS.mono,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: COLORS.crimson,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: COLORS.crimson,
                  opacity: badgePulse,
                }}
              />
              {c.eyebrow}
            </div>
          </Reveal>

          <Reveal delayFrames={12} durationFrames={22} yOffset={30}>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 104,
                fontWeight: 800,
                letterSpacing: "-0.04em",
                lineHeight: 1.02,
                marginTop: 18,
                background: `linear-gradient(95deg, ${COLORS.text} 0%, ${COLORS.text} 52%, ${COLORS.cyan} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {c.title}
            </div>
          </Reveal>

          <Reveal delayFrames={22} durationFrames={22} yOffset={20}>
            <div
              style={{
                fontSize: 32,
                fontWeight: 500,
                color: COLORS.textSoft,
                marginTop: 14,
                maxWidth: 1450,
                lineHeight: 1.32,
              }}
            >
              {c.subtitle}
            </div>
          </Reveal>

          {/* Hardware / feature chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 26 }}>
            {c.chips.map((chip, idx) => (
              <Reveal key={chip} delayFrames={36 + idx * 10} durationFrames={18} yOffset={14}>
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 20,
                    fontWeight: 600,
                    color: COLORS.text,
                    backgroundColor: COLORS.card,
                    border: `1px solid ${COLORS.borderStrong}`,
                    borderRadius: 12,
                    padding: "11px 20px",
                  }}
                >
                  {chip}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 4 Hero KPI Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 22,
            marginTop: 24,
          }}
        >
          {c.kpis.map((kpi, idx) => {
            const { fg, bg } = accentColor(kpi.accent);
            const startFrame = 180 + idx * 28;
            const scaleVal = interpolate(frame, [startFrame, startFrame + 24], [0.92, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            const opacityVal = interpolate(frame, [startFrame, startFrame + 20], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={kpi.label}
                style={{
                  opacity: opacityVal,
                  scale: `${scaleVal}`,
                  backgroundColor: COLORS.card,
                  border: `1px solid ${fg}55`,
                  borderRadius: 20,
                  padding: "28px 28px 26px",
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: "0 16px 36px rgba(0,0,0,0.35)",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 5,
                    backgroundColor: fg,
                  }}
                />
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 64,
                    fontWeight: 800,
                    color: fg,
                    lineHeight: 1.05,
                    letterSpacing: "-0.03em",
                  }}
                >
                  {kpi.value}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: COLORS.text,
                    marginTop: 12,
                  }}
                >
                  {kpi.label}
                </div>
                <div
                  style={{
                    display: "inline-block",
                    marginTop: 10,
                    fontFamily: FONTS.mono,
                    fontSize: 17,
                    fontWeight: 600,
                    color: fg,
                    backgroundColor: bg,
                    padding: "5px 12px",
                    borderRadius: 8,
                  }}
                >
                  {kpi.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
