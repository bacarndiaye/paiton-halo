import React from "react";
import { COLORS, FONTS } from "../theme";
import { COPY, type Cue, type Lang } from "../data/copy";
import { Reveal, SceneHeader, SceneShell, accentColor } from "../components/SceneChrome";

const PROFILE_LINES = [
  { text: "# systemd/paiton-halo.container (Exec flags)", kind: "comment" },
  { text: "Exec=--weights 3bit-lowrefusal \\", kind: "violet", group: 0 },
  { text: "     --vision --thinking on \\", kind: "violet", group: 0 },
  { text: "     --extend-cache ram --host-cache-gib 12 \\", kind: "cyan", group: 3 },
  { text: "     --exact-prefill \\", kind: "emerald", group: 1 },
  { text: "     --max-num-seqs 4", kind: "cyan", group: 3 },
  { text: "", kind: "blank" },
  { text: "# release/engine-profile.json", kind: "comment" },
  { text: '{', kind: "plain" },
  { text: '  "3bit-lowrefusal": {', kind: "violet", group: 0 },
  { text: '    "PAITON_Q4_TREE": "1",', kind: "violet", group: 0 },
  { text: '    "PAITON_Q4_TREE_MAX_CTX": "0",', kind: "violet", group: 0 },
  { text: '    "gpu_memory_utilization": 0.95,', kind: "amber", group: 2 },
  { text: '    "vram_headroom_mib": 1024,', kind: "amber", group: 2 },
  { text: '    "copy16_prefix_cache": false', kind: "amber", group: 2 },
  { text: '  }', kind: "plain" },
  { text: '}', kind: "plain" },
] as const;

export const Scene04EngineProfile: React.FC<{
  readonly lang: Lang;
  readonly cues: readonly Cue[];
}> = ({ lang, cues }) => {
  const c = COPY[lang].s4;

  return (
    <SceneShell lang={lang} chapterIndex={3} cues={cues} glowColor={COLORS.violet}>
      <SceneHeader title={c.title} subtitle={c.subtitle} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.05fr 1fr",
          gap: 26,
          flex: 1,
          alignItems: "stretch",
        }}
      >
        {/* Left: Live annotated config panel */}
        <Reveal
          delayFrames={16}
          durationFrames={20}
          style={{
            backgroundColor: "#0B0F17",
            border: `1px solid ${COLORS.borderStrong}`,
            borderRadius: 20,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              backgroundColor: COLORS.cardAlt,
              borderBottom: `1px solid ${COLORS.border}`,
              padding: "14px 22px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: COLORS.crimson }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: COLORS.amber }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: COLORS.emerald }} />
            <span style={{ fontFamily: FONTS.mono, fontSize: 17, color: COLORS.muted, marginLeft: 10 }}>
              {c.codeHeader}
            </span>
          </div>

          <div
            style={{
              padding: "16px 24px",
              fontFamily: FONTS.mono,
              fontSize: 18,
              lineHeight: 1.44,
              flex: 1,
            }}
          >
            {PROFILE_LINES.map((line, i) => {
              let color: string = COLORS.textSoft;
              let bg = "transparent";
              if (line.kind === "comment") color = COLORS.dim;
              else if (line.kind === "violet") {
                color = COLORS.violet;
                bg = COLORS.violetSoft;
              } else if (line.kind === "emerald") {
                color = COLORS.emerald;
                bg = COLORS.emeraldSoft;
              } else if (line.kind === "amber") {
                color = COLORS.amber;
                bg = COLORS.amberSoft;
              } else if (line.kind === "cyan") {
                color = COLORS.cyan;
                bg = COLORS.cyanSoft;
              }
              return (
                <div
                  key={i}
                  style={{
                    color,
                    backgroundColor: bg,
                    padding: bg !== "transparent" ? "2px 10px" : "2px 0",
                    borderRadius: 6,
                    marginBottom: 2,
                    minHeight: line.kind === "blank" ? 16 : undefined,
                    whiteSpace: "pre",
                  }}
                >
                  {line.text}
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Right: 4 Engineering Rationale Cards */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
          {c.cards.map((card, idx) => {
            const { fg, bg } = accentColor(card.accent);
            return (
              <Reveal
                key={card.title}
                delayFrames={60 + idx * 140}
                durationFrames={22}
                yOffset={18}
                style={{
                  backgroundColor: COLORS.card,
                  border: `1px solid ${fg}55`,
                  borderLeft: `6px solid ${fg}`,
                  borderRadius: 16,
                  padding: "20px 24px",
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 22, fontWeight: 700, color: COLORS.text }}>
                    {card.title}
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 14,
                      fontWeight: 700,
                      color: fg,
                      backgroundColor: bg,
                      padding: "4px 10px",
                      borderRadius: 8,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {card.badge}
                  </span>
                </div>
                <div style={{ fontSize: 19, color: COLORS.textSoft, marginTop: 8, lineHeight: 1.4 }}>
                  {card.desc}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};
