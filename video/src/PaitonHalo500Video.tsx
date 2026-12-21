import React from "react";
import { Audio } from "@remotion/media";
import { Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { COLORS, FONTS } from "./theme";
import { Reveal, SceneHeader, SceneShell } from "./components/SceneChrome";
import type { Cue } from "./data/copy";
import timelineFr from "./data/timeline_500_fr.json";
import timelineEn from "./data/timeline_500_en.json";

export type Lang500 = "fr" | "en";

const TIMELINES = { fr: timelineFr, en: timelineEn } as const;

const COPY = {
  fr: {
    chapters: ["Le chiffre", "Trois décisions", "Les journaux", "Sortie"],
    hookTitle: "584 tok/s sur une seule carte AMD",
    hookSub: "Radeon AI PRO R9700 · station 128 Go · deux requêtes actives",
    genLabel: "tok/s générés, 2 requêtes",
    peakLabel: "tok/s, pic sur le graphe",
    whyTitle: "Trois décisions portent le chiffre",
    whySub: "paiton-halo contre le profil naïf 48 GiB + 8 séquences",
    why: [
      { n: "12 GiB", t: "réserve KV dans la RAM hôte", d: "carte + hôte sous 969 pages, le seuil rapide de 1 024" },
      { n: "703 MiB", t: "arène de clés sur la carte", d: "au lieu de 2 809 MiB : +98 blocs KV sur la carte" },
      { n: "4 seqs", t: "séquences actives, pas 8", d: "zéro préemption, zéro délestage sur le Gen3 x4" },
    ],
    logsTitle: "Les journaux du serveur, seconde par seconde",
    logsSub: "podman logs paiton · moteur vLLM sur la R9700",
    stats: [
      { n: "1318", t: "tok/s de lecture de prompt" },
      { n: "98 %", t: "de tokens servis par la mémoire préfixe" },
      { n: "517", t: "tok/s draftés, 43 % acceptés" },
    ],
    outroSub: "une surcouche de 40 lignes de Python sur Paiton r2.4",
    outroLine: "Une carte AMD · 128 Go de RAM unifiée · plus de 500 tok/s",
  },
  en: {
    chapters: ["The number", "Three decisions", "The logs", "Outro"],
    hookTitle: "584 tok/s on a single AMD card",
    hookSub: "Radeon AI PRO R9700 · 128 GB station · two live requests",
    genLabel: "tok/s generated, 2 requests",
    peakLabel: "tok/s, peak on the graph",
    whyTitle: "Three decisions carry the number",
    whySub: "paiton-halo against the naive 48 GiB + 8 sequences profile",
    why: [
      { n: "12 GiB", t: "KV reserve hosted in system RAM", d: "card + host under 969 pages, below the 1,024 fast threshold" },
      { n: "703 MiB", t: "keys arena on the card", d: "down from 2,809 MiB: +98 KV blocks on card" },
      { n: "4 seqs", t: "active sequences, not 8", d: "zero preemptions, zero spill over Gen3 x4" },
    ],
    logsTitle: "The server logs, second by second",
    logsSub: "podman logs paiton · vLLM engine on the R9700",
    stats: [
      { n: "1318", t: "tok/s of prompt reading" },
      { n: "98 %", t: "of tokens served by prefix memory" },
      { n: "517", t: "tok/s drafted, 43 % accepted" },
    ],
    outroSub: "a forty-line Python overlay on Paiton r2.4",
    outroLine: "One AMD card · 128 GB unified RAM · more than 500 tok/s",
  },
} as const;

const LOGS = [
  "Avg prompt throughput: 1318.0 tokens/s, Avg generation throughput: 56.3 tokens/s",
  "Avg prompt throughput: 825.5 tokens/s, Avg generation throughput: 159.8 tokens/s",
  "Avg prompt throughput: 954.8 tokens/s, Avg generation throughput: 159.0 tokens/s",
  "SpecDecoding: Drafted throughput: 517.13 tokens/s, Avg Draft acceptance: 43.1%",
];

type SceneTiming = (typeof timelineFr.scenes)[number];
type Cues = readonly Cue[];

const card: React.CSSProperties = {
  backgroundColor: COLORS.card,
  border: `1px solid ${COLORS.borderStrong}`,
  borderRadius: 22,
  padding: "24px 26px",
};

const big: React.CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: 64,
  fontWeight: 700,
  letterSpacing: "-0.03em",
};

const SceneHook: React.FC<{ lang: Lang500; cues: Cues }> = ({ lang, cues }) => {
  const frame = useCurrentFrame();
  const c = COPY[lang];
  const pop = interpolate(frame, [20, 46], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <SceneShell lang={lang} chapterIndex={0} cues={cues} chapters={c.chapters} glowColor={COLORS.cyan}>
      <SceneHeader title={c.hookTitle} subtitle={c.hookSub} />
      <div style={{ display: "flex", gap: 26, flex: 1, alignItems: "stretch" }}>
        <Reveal delayFrames={30} style={{ ...card, flex: "0 0 420px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ ...big, color: COLORS.emerald, scale: pop }}>488</div>
          <div style={{ fontSize: 22, color: COLORS.muted, marginTop: 6 }}>{c.genLabel}</div>
          <div style={{ ...big, color: COLORS.cyan, marginTop: 26, scale: pop }}>584</div>
          <div style={{ fontSize: 22, color: COLORS.muted, marginTop: 6 }}>{c.peakLabel}</div>
        </Reveal>
        <Reveal delayFrames={44} style={{ ...card, flex: 1, padding: 14, display: "flex", alignItems: "center" }}>
          <Img src={staticFile("dashboard-500.png")} style={{ width: "100%", borderRadius: 12 }} />
        </Reveal>
      </div>
    </SceneShell>
  );
};

const SceneWhy: React.FC<{ lang: Lang500; cues: Cues }> = ({ lang, cues }) => {
  const c = COPY[lang];
  return (
    <SceneShell lang={lang} chapterIndex={1} cues={cues} chapters={c.chapters} glowColor={COLORS.amber}>
      <SceneHeader title={c.whyTitle} subtitle={c.whySub} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, flex: 1 }}>
        {c.why.map((w, i) => (
          <Reveal key={w.n} delayFrames={24 + i * 26} style={{ ...card, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ ...big, color: COLORS.amber }}>{w.n}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: COLORS.text, marginTop: 14 }}>{w.t}</div>
            <div style={{ fontSize: 21, color: COLORS.muted, marginTop: 10, lineHeight: 1.4 }}>{w.d}</div>
          </Reveal>
        ))}
      </div>
    </SceneShell>
  );
};

const SceneLogs: React.FC<{ lang: Lang500; cues: Cues }> = ({ lang, cues }) => {
  const c = COPY[lang];
  const statColors = [COLORS.cyan, COLORS.emerald, COLORS.amber];
  return (
    <SceneShell lang={lang} chapterIndex={2} cues={cues} chapters={c.chapters} glowColor={COLORS.emerald}>
      <SceneHeader title={c.logsTitle} subtitle={c.logsSub} />
      <div style={{ ...card, fontFamily: FONTS.mono, fontSize: 21, color: COLORS.textSoft, lineHeight: 1.9, flex: "0 0 auto" }}>
        {LOGS.map((l, i) => (
          <Reveal key={i} delayFrames={20 + i * 22} durationFrames={14} yOffset={10}>
            <div><span style={{ color: COLORS.dim }}>$ </span>{l}</div>
          </Reveal>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, marginTop: 24 }}>
        {c.stats.map((s, i) => (
          <Reveal key={s.n} delayFrames={110 + i * 20} style={{ ...card }}>
            <div style={{ ...big, fontSize: 52, color: statColors[i] }}>{s.n}</div>
            <div style={{ fontSize: 20, color: COLORS.muted, marginTop: 8 }}>{s.t}</div>
          </Reveal>
        ))}
      </div>
    </SceneShell>
  );
};

const SceneOutro: React.FC<{ lang: Lang500; cues: Cues }> = ({ lang, cues }) => {
  const c = COPY[lang];
  return (
    <SceneShell lang={lang} chapterIndex={3} cues={cues} chapters={c.chapters} glowColor={COLORS.crimson}>
      <SceneHeader title="paiton-halo" subtitle={c.outroSub} />
      <Reveal delayFrames={26} style={{ ...card, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 40, color: COLORS.cyan }}>github.com/bacarndiaye/paiton-halo</div>
        <div style={{ fontSize: 26, color: COLORS.textSoft }}>{c.outroLine}</div>
      </Reveal>
    </SceneShell>
  );
};

const VISUALS: Record<string, React.FC<{ lang: Lang500; cues: Cues }>> = {
  "01_hook": SceneHook,
  "02_why": SceneWhy,
  "03_logs": SceneLogs,
  "04_outro": SceneOutro,
};

export type PaitonHalo500Props = { readonly lang: Lang500 };

export const PaitonHalo500Video: React.FC<PaitonHalo500Props> = ({ lang }) => {
  const timeline = TIMELINES[lang];
  return (
    <TransitionSeries>
      {timeline.scenes.map((scene: SceneTiming, idx) => {
        const Visual = VISUALS[scene.id];
        return (
          <React.Fragment key={scene.id}>
            <TransitionSeries.Sequence name={scene.id} durationInFrames={scene.durationInFrames}>
              <Visual lang={lang} cues={scene.cues as Cues} />
              <Sequence from={scene.leadInFrames}>
                <Audio src={staticFile(scene.audioFile)} />
              </Sequence>
            </TransitionSeries.Sequence>
            {idx < timeline.scenes.length - 1 ? (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: timeline.transitionFrames })}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </TransitionSeries>
  );
};