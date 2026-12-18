import React from "react";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneHeader, SceneShell, accentColor } from "../components/SceneChrome";

export const Scene06Systemd: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const c = COPY[lang].s6;

  return (
    <SceneShell lang={lang} chapterIndex={5} cues={cues} glowColor={COLORS.amber}>
      <SceneHeader title={c.title} subtitle={c.subtitle} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
          flex: 1,
          alignItems: "stretch",
        }}
      >
        {c.units.map((unit, idx) => {
          const { fg, bg } = accentColor(unit.accent);
          return (
            <Reveal
              key={unit.name}
              delayFrames={60 + idx * 210}
              durationFrames={24}
              yOffset={28}
              style={{
                backgroundColor: COLORS.card,
                border: `1px solid ${fg}55`,
                borderRadius: 22,
                padding: "28px 28px",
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
                  height: 5,
                  backgroundColor: fg,
                }}
              />
              <div>
                <div
                  style={{
                    display: "inline-block",
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    color: fg,
                    backgroundColor: bg,
                    padding: "6px 12px",
                    borderRadius: 999,
                  }}
                >
                  {unit.role}
                </div>

                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 27,
                    fontWeight: 800,
                    color: COLORS.text,
                    marginTop: 14,
                    wordBreak: "break-word",
                  }}
                >
                  {unit.name}
                </div>

                <div
                  style={{
                    marginTop: 22,
                    backgroundColor: "#0B0F17",
                    border: `1px solid ${COLORS.borderStrong}`,
                    borderRadius: 14,
                    padding: "18px 18px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  {unit.lines.map((line) => (
                    <div
                      key={line}
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 18,
                        color: fg,
                        lineHeight: 1.4,
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  fontSize: 21,
                  color: COLORS.textSoft,
                  lineHeight: 1.5,
                  marginTop: 20,
                  paddingTop: 18,
                  borderTop: `1px solid ${COLORS.border}`,
                }}
              >
                {unit.desc}
              </div>
            </Reveal>
          );
        })}
      </div>
    </SceneShell>
  );
};
