import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneHeader, SceneShell, accentColor } from "../components/SceneChrome";

export const Scene02Topology: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const frame = useCurrentFrame();
  const c = COPY[lang].s2;

  // Animated packets flowing across OCuLink bridge
  const packet1 = (frame * 2.6) % 240;
  const packet2 = (frame * 2.6 + 120) % 240;

  const memReveal = interpolate(frame, [520, 580], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <SceneShell lang={lang} chapterIndex={1} cues={cues} glowColor={COLORS.cyan}>
      <SceneHeader title={c.title} subtitle={c.subtitle} />

      {/* Dual-GPU Topology Diagram */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 270px 1fr",
          gap: 20,
          alignItems: "stretch",
          flex: 1,
        }}
      >
        {/* LEFT: External R9700 */}
        <Reveal
          delayFrames={24}
          durationFrames={24}
          style={{
            backgroundColor: COLORS.card,
            border: `2px solid ${COLORS.crimson}66`,
            borderRadius: 22,
            padding: 30,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                fontFamily: FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                color: COLORS.crimson,
                backgroundColor: COLORS.crimsonSoft,
                padding: "6px 14px",
                borderRadius: 999,
              }}
            >
              {c.r9700Tag}
            </div>
            <div style={{ fontSize: 38, fontWeight: 800, marginTop: 14, color: COLORS.text }}>
              {c.r9700Title}
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 19, color: COLORS.crimson, marginTop: 6 }}>
              {c.r9700Sub}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 20 }}>
            {c.r9700Bullets.map((b, i) => (
              <Reveal key={b} delayFrames={80 + i * 24} durationFrames={18} yOffset={12}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    backgroundColor: COLORS.bgElevated,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 12,
                    padding: "13px 16px",
                    fontSize: 21,
                    color: COLORS.textSoft,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: COLORS.crimson,
                      flexShrink: 0,
                    }}
                  />
                  {b}
                </div>
              </Reveal>
            ))}
          </div>
        </Reveal>

        {/* CENTER: OCuLink Bridge SVG */}
        <Reveal
          delayFrames={160}
          durationFrames={24}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              fontWeight: 700,
              color: COLORS.amber,
              backgroundColor: COLORS.amberSoft,
              border: `1px solid ${COLORS.amber}55`,
              padding: "8px 16px",
              borderRadius: 12,
              textAlign: "center",
            }}
          >
            {c.busLabel}
          </div>

          <svg width="260" height="120" viewBox="0 0 260 120">
            <line
              x1="10"
              y1="42"
              x2="250"
              y2="42"
              stroke={COLORS.crimson}
              strokeWidth="4"
              strokeDasharray="10 8"
              opacity="0.7"
            />
            <line
              x1="10"
              y1="78"
              x2="250"
              y2="78"
              stroke={COLORS.cyan}
              strokeWidth="4"
              strokeDasharray="10 8"
              opacity="0.7"
            />
            <circle cx={10 + packet1} cy="42" r="8" fill={COLORS.crimson} />
            <circle cx={10 + packet2} cy="42" r="6" fill={COLORS.amber} />
            <circle cx={250 - packet1} cy="78" r="8" fill={COLORS.cyan} />
            <circle cx={250 - packet2} cy="78" r="6" fill={COLORS.emerald} />
            <text
              x="130"
              y="22"
              textAnchor="middle"
              fill={COLORS.textSoft}
              fontSize="14"
              fontFamily={FONTS.mono}
            >
              KV SPILL → HOST RAM
            </text>
            <text
              x="130"
              y="108"
              textAnchor="middle"
              fill={COLORS.cyan}
              fontSize="14"
              fontFamily={FONTS.mono}
            >
              ← 1.66s RESUME (66 BLK)
            </text>
          </svg>

          <div
            style={{
              fontSize: 18,
              color: COLORS.muted,
              textAlign: "center",
              lineHeight: 1.4,
              padding: "0 8px",
            }}
          >
            {c.busSub}
          </div>
        </Reveal>

        {/* RIGHT: Integrated Strix Halo 8060S */}
        <Reveal
          delayFrames={290}
          durationFrames={24}
          style={{
            backgroundColor: COLORS.card,
            border: `2px solid ${COLORS.cyan}66`,
            borderRadius: 22,
            padding: 30,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                fontFamily: FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                color: COLORS.cyan,
                backgroundColor: COLORS.cyanSoft,
                padding: "6px 14px",
                borderRadius: 999,
              }}
            >
              {c.igpuTag}
            </div>
            <div style={{ fontSize: 38, fontWeight: 800, marginTop: 14, color: COLORS.text }}>
              {c.igpuTitle}
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 19, color: COLORS.cyan, marginTop: 6 }}>
              {c.igpuSub}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 20 }}>
            {c.igpuBullets.map((b, i) => (
              <Reveal key={b} delayFrames={340 + i * 24} durationFrames={18} yOffset={12}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    backgroundColor: COLORS.bgElevated,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 12,
                    padding: "13px 16px",
                    fontSize: 21,
                    color: COLORS.textSoft,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: COLORS.cyan,
                      flexShrink: 0,
                    }}
                  />
                  {b}
                </div>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Bottom 128 GB Unified Memory Budget Bar */}
      <div
        style={{
          marginTop: 24,
          backgroundColor: COLORS.card,
          border: `1px solid ${COLORS.borderStrong}`,
          borderRadius: 18,
          padding: "20px 26px",
          opacity: memReveal,
          translate: `0px ${Math.round((1 - memReveal) * 20)}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>
            {c.memBarTitle}
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 18, color: COLORS.emerald, fontWeight: 700 }}>
            128 GiB LPDDR5X · 0 kB Swap
          </span>
        </div>

        <div
          style={{
            display: "flex",
            height: 44,
            borderRadius: 12,
            overflow: "hidden",
            gap: 4,
            backgroundColor: COLORS.bg,
          }}
        >
          {c.memSegments.map((seg) => {
            const { fg } = accentColor(seg.color);
            return (
              <div
                key={seg.label}
                style={{
                  width: `${seg.pct * memReveal}%`,
                  backgroundColor: `${fg}33`,
                  borderTop: `3px solid ${fg}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "0 10px",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                }}
              >
                <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 700, color: fg }}>
                  {seg.size}
                </span>
                <span style={{ fontSize: 15, color: COLORS.textSoft }}>{seg.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
