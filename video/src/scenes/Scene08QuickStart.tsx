import React from "react";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneHeader, SceneShell } from "../components/SceneChrome";

export const Scene08QuickStart: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const c = COPY[lang].s8;

  return (
    <SceneShell lang={lang} chapterIndex={7} cues={cues} glowColor={COLORS.cyan}>
      <SceneHeader title={c.title} subtitle={c.subtitle} />

      {/* Terminal Block */}
      <Reveal
        delayFrames={16}
        durationFrames={20}
        style={{
          backgroundColor: "#0B0F17",
          border: `1px solid ${COLORS.borderStrong}`,
          borderRadius: 20,
          overflow: "hidden",
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.cardAlt,
            borderBottom: `1px solid ${COLORS.border}`,
            padding: "13px 22px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: COLORS.crimson }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: COLORS.amber }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: COLORS.emerald }} />
          <span style={{ fontFamily: FONTS.mono, fontSize: 17, color: COLORS.muted, marginLeft: 10 }}>
            {c.termTitle}
          </span>
        </div>

        <div
          style={{
            padding: "24px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            flex: 1,
            gap: 14,
          }}
        >
          {c.steps.map((step, idx) => (
            <Reveal
              key={step.comment}
              delayFrames={50 + idx * 145}
              durationFrames={22}
              yOffset={14}
              style={{
                backgroundColor: COLORS.bgElevated,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: "15px 20px",
              }}
            >
              <div style={{ fontFamily: FONTS.mono, fontSize: 17, color: COLORS.dim }}>
                {step.comment}
              </div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 19,
                  fontWeight: 600,
                  color: idx === 3 ? COLORS.emerald : COLORS.cyan,
                  marginTop: 6,
                  overflowWrap: "anywhere",
                }}
              >
                <span style={{ color: COLORS.crimson, marginRight: 10 }}>$</span>
                {step.cmd}
              </div>
            </Reveal>
          ))}
        </div>
      </Reveal>

      {/* Outro Links & License Bar */}
      <Reveal
        delayFrames={680}
        durationFrames={24}
        style={{
          marginTop: 22,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.cyan}66`,
            borderRadius: 16,
            padding: "18px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 16, color: COLORS.muted, fontWeight: 600 }}>GITHUB REPOSITORY</div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 24, fontWeight: 800, color: COLORS.cyan, marginTop: 4 }}>
              {c.repoUrl}
            </div>
          </div>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              fontWeight: 700,
              color: COLORS.emerald,
              backgroundColor: COLORS.emeraldSoft,
              padding: "6px 12px",
              borderRadius: 8,
            }}
          >
            APACHE-2.0
          </span>
        </div>

        <div
          style={{
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.crimson}66`,
            borderRadius: 16,
            padding: "18px 24px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div style={{ fontSize: 16, color: COLORS.muted, fontWeight: 600 }}>LIVE DOCUMENTATION</div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 24, fontWeight: 800, color: COLORS.text, marginTop: 4 }}>
            {c.docsUrl}
          </div>
        </div>
      </Reveal>
    </SceneShell>
  );
};
