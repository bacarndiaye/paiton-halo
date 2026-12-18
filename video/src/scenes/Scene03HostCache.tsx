import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneHeader, SceneShell } from "../components/SceneChrome";

export const Scene03HostCache: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const frame = useCurrentFrame();
  const c = COPY[lang].s3;

  // Bar animations timed with narration
  const badFill = interpolate(frame, [110, 175], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // 969 / 2557 = 37.9%, threshold 1024 / 2557 = 40.05%
  const goodFill = interpolate(frame, [460, 525], [0, 37.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const metricProg = interpolate(frame, [620, 700], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <SceneShell lang={lang} chapterIndex={2} cues={cues} glowColor={COLORS.amber}>
      <SceneHeader title={c.title} subtitle={c.subtitle} />

      {/* Top Page-Count Threshold Visual */}
      <Reveal
        delayFrames={24}
        durationFrames={22}
        style={{
          backgroundColor: COLORS.card,
          border: `1px solid ${COLORS.borderStrong}`,
          borderRadius: 22,
          padding: "26px 32px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 19,
              fontWeight: 700,
              color: COLORS.amber,
              backgroundColor: COLORS.amberSoft,
              border: `1px solid ${COLORS.amber}55`,
              padding: "6px 16px",
              borderRadius: 999,
            }}
          >
            {c.thresholdLabel}
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 18, color: COLORS.muted }}>
            PAITON_FN_KV_HOST = card_blocks + host_blocks
          </span>
        </div>

        {/* Bars container with vertical 1,024 threshold line at 40% */}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 22 }}>
          {/* Vertical dashed 1,024 limit marker */}
          <div
            style={{
              position: "absolute",
              left: "40%",
              top: -8,
              bottom: -8,
              width: 3,
              borderLeft: `3px dashed ${COLORS.amber}`,
              zIndex: 10,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -28,
                left: -58,
                fontFamily: FONTS.mono,
                fontSize: 16,
                fontWeight: 800,
                color: COLORS.amber,
                backgroundColor: COLORS.bg,
                padding: "2px 8px",
                borderRadius: 6,
                whiteSpace: "nowrap",
              }}
            >
              1,024 LIMIT
            </div>
          </div>

          {/* 48 GiB row */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontSize: 24, fontWeight: 700, color: COLORS.text }}>{c.badTitle}</span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: COLORS.crimson,
                    backgroundColor: COLORS.crimsonSoft,
                    padding: "4px 12px",
                    borderRadius: 8,
                  }}
                >
                  {c.badBadge}
                </span>
              </div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 22, fontWeight: 700, color: COLORS.crimson }}>
                {c.badPages} <span style={{ fontSize: 17, color: COLORS.muted }}>({c.badPagesSub})</span>
              </div>
            </div>
            <div
              style={{
                height: 38,
                backgroundColor: COLORS.bgElevated,
                borderRadius: 10,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${badFill}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${COLORS.crimson}cc, ${COLORS.crimson})`,
                  borderRadius: 10,
                }}
              />
            </div>
          </div>

          {/* 12 GiB row */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontSize: 24, fontWeight: 700, color: COLORS.text }}>{c.goodTitle}</span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: COLORS.emerald,
                    backgroundColor: COLORS.emeraldSoft,
                    padding: "4px 12px",
                    borderRadius: 8,
                  }}
                >
                  {c.goodBadge}
                </span>
              </div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 22, fontWeight: 700, color: COLORS.emerald }}>
                {c.goodPages} <span style={{ fontSize: 17, color: COLORS.muted }}>({c.goodPagesSub})</span>
              </div>
            </div>
            <div
              style={{
                height: 38,
                backgroundColor: COLORS.bgElevated,
                borderRadius: 10,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${goodFill}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${COLORS.emerald}cc, ${COLORS.cyan})`,
                  borderRadius: 10,
                }}
              />
            </div>
          </div>
        </div>
      </Reveal>

      {/* Bottom 3 Impact Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 20,
          marginTop: 22,
          flex: 1,
        }}
      >
        {c.metrics.map((m, i) => (
          <Reveal
            key={m.label}
            delayFrames={540 + i * 40}
            durationFrames={22}
            style={{
              backgroundColor: COLORS.card,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 18,
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.textSoft }}>{m.label}</span>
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
                {m.delta}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTS.mono, fontSize: 17, marginBottom: 5 }}>
                  <span style={{ color: COLORS.muted }}>48 GiB</span>
                  <span style={{ color: COLORS.crimson, fontWeight: 700 }}>{m.before}</span>
                </div>
                <div style={{ height: 14, borderRadius: 7, backgroundColor: COLORS.bgElevated, overflow: "hidden" }}>
                  <div style={{ width: `${m.beforePct * metricProg}%`, height: "100%", backgroundColor: COLORS.crimson }} />
                </div>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONTS.mono, fontSize: 17, marginBottom: 5 }}>
                  <span style={{ color: COLORS.text }}>12 GiB</span>
                  <span style={{ color: COLORS.emerald, fontWeight: 700 }}>{m.after}</span>
                </div>
                <div style={{ height: 14, borderRadius: 7, backgroundColor: COLORS.bgElevated, overflow: "hidden" }}>
                  <div style={{ width: `${m.afterPct * metricProg}%`, height: "100%", backgroundColor: COLORS.emerald }} />
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Takeaway Banner */}
      <Reveal
        delayFrames={740}
        durationFrames={20}
        style={{
          marginTop: 18,
          backgroundColor: COLORS.emeraldSoft,
          border: `1px solid ${COLORS.emerald}55`,
          borderRadius: 14,
          padding: "13px 22px",
          fontFamily: FONTS.mono,
          fontSize: 20,
          fontWeight: 700,
          color: COLORS.emerald,
          textAlign: "center",
        }}
      >
        {c.takeaway}
      </Reveal>
    </SceneShell>
  );
};
