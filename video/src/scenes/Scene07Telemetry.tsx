import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneHeader, SceneShell } from "../components/SceneChrome";

export const Scene07Telemetry: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const frame = useCurrentFrame();
  const c = COPY[lang].s7;

  return (
    <SceneShell lang={lang} chapterIndex={6} cues={cues} glowColor={COLORS.emerald}>
      <SceneHeader title={c.title} subtitle={c.subtitle} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.08fr",
          gap: 26,
          flex: 1,
          alignItems: "stretch",
        }}
      >
        {/* LEFT: Before / After Bars */}
        <Reveal
          delayFrames={18}
          durationFrames={22}
          style={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.borderStrong}`,
            borderRadius: 22,
            padding: "26px 28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 25, fontWeight: 800, color: COLORS.text, marginBottom: 14 }}>
            {c.leftTitle}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22, flex: 1, justifyContent: "space-around" }}>
            {c.bars.map((bar, idx) => {
              const startF = 60 + idx * 75;
              const prog = interpolate(frame, [startF, startF + 32], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              });
              return (
                <div key={bar.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span style={{ fontSize: 21, fontWeight: 700, color: COLORS.textSoft }}>{bar.label}</span>
                    <span
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 16,
                        fontWeight: 700,
                        color: COLORS.emerald,
                        backgroundColor: COLORS.emeraldSoft,
                        padding: "4px 10px",
                        borderRadius: 8,
                      }}
                    >
                      {bar.badge}
                    </span>
                  </div>

                  {/* Before bar */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 7 }}>
                    <div style={{ flex: 1, height: 18, borderRadius: 8, backgroundColor: COLORS.bgElevated, overflow: "hidden" }}>
                      <div style={{ width: `${bar.beforePct * prog}%`, height: "100%", backgroundColor: COLORS.crimson }} />
                    </div>
                    <span style={{ width: 115, textAlign: "right", fontFamily: FONTS.mono, fontSize: 18, fontWeight: 700, color: COLORS.crimson }}>
                      {bar.before}
                    </span>
                  </div>

                  {/* After bar */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ flex: 1, height: 18, borderRadius: 8, backgroundColor: COLORS.bgElevated, overflow: "hidden" }}>
                      <div style={{ width: `${bar.afterPct * prog}%`, height: "100%", backgroundColor: COLORS.emerald }} />
                    </div>
                    <span style={{ width: 115, textAlign: "right", fontFamily: FONTS.mono, fontSize: 18, fontWeight: 700, color: COLORS.emerald }}>
                      {bar.after}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* RIGHT: verify_correctness.py Matrix */}
        <Reveal
          delayFrames={360}
          durationFrames={24}
          style={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.emerald}55`,
            borderRadius: 22,
            padding: "26px 28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 23, fontWeight: 800, color: COLORS.emerald }}>
              {c.rightTitle}
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                color: COLORS.emerald,
                backgroundColor: COLORS.emeraldSoft,
                padding: "5px 12px",
                borderRadius: 999,
              }}
            >
              100% EXACT
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 13, flex: 1, justifyContent: "space-between" }}>
            {c.checks.map((chk, idx) => (
              <Reveal
                key={chk.test}
                delayFrames={440 + idx * 95}
                durationFrames={20}
                yOffset={14}
                style={{
                  backgroundColor: COLORS.bgElevated,
                  border: `1px solid ${COLORS.border}`,
                  borderLeft: `5px solid ${COLORS.emerald}`,
                  borderRadius: 12,
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>{chk.test}</div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 17, color: COLORS.cyan, marginTop: 4 }}>
                    {chk.result}
                  </div>
                </div>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 800,
                    color: COLORS.emerald,
                    backgroundColor: COLORS.emeraldSoft,
                    padding: "6px 12px",
                    borderRadius: 8,
                    flexShrink: 0,
                  }}
                >
                  PASS
                </span>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </div>
    </SceneShell>
  );
};
