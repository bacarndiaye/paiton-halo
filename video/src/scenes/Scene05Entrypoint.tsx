import React from "react";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneHeader, SceneShell, accentColor } from "../components/SceneChrome";

export const Scene05Entrypoint: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const c = COPY[lang].s5;

  return (
    <SceneShell lang={lang} chapterIndex={4} cues={cues} glowColor={COLORS.crimson}>
      <SceneHeader title={c.title} subtitle={c.subtitle} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
          flex: 1,
          alignItems: "stretch",
        }}
      >
        {c.items.map((item, idx) => {
          const { fg, bg } = accentColor(item.accent);
          return (
            <Reveal
              key={item.num}
              delayFrames={55 + idx * 170}
              durationFrames={24}
              yOffset={24}
              style={{
                backgroundColor: COLORS.card,
                border: `1px solid ${fg}55`,
                borderRadius: 22,
                padding: "28px 30px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  backgroundColor: fg,
                }}
              />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 22,
                      fontWeight: 800,
                      color: fg,
                      backgroundColor: bg,
                      border: `1px solid ${fg}55`,
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {item.num}
                  </span>
                  <span style={{ fontSize: 29, fontWeight: 800, color: COLORS.text }}>
                    {item.title}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 18,
                    backgroundColor: "#0B0F17",
                    border: `1px solid ${COLORS.borderStrong}`,
                    borderRadius: 12,
                    padding: "14px 18px",
                    fontFamily: FONTS.mono,
                    fontSize: 20,
                    fontWeight: 600,
                    color: fg,
                  }}
                >
                  {item.code}
                </div>
              </div>

              <div
                style={{
                  fontSize: 22,
                  color: COLORS.textSoft,
                  lineHeight: 1.45,
                  marginTop: 16,
                }}
              >
                {item.desc}
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};
