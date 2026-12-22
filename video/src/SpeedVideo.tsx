import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/Archivo";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, Series, staticFile, useCurrentFrame } from "remotion";
import timelines from "./data/speed-timeline.json";
import type { Lang } from "./data/copy";
import { FONTS } from "./theme";

const { fontFamily } = loadFont("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

const C = { bg: "#101114", line: "#34363D", dim: "#A0A3AD", text: "#F4F2EE", hot: "#FF6B2C", cool: "#7FB4E6" };
const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const T = {
  fr: {
    unit: "tok/s",
    card: "Radeon AI PRO R9700, 32 Go",
    log: "Journal du serveur, 22 décembre, moyennes sur 10 secondes",
    limit: "500 tok/s",
    single: "Un passage, un token",
    several: "Un passage, plusieurs tokens",
    prompts: ["« Écris un cache LRU complet en Go, avec ses tests. »", "« Réécris ce fichier : CompanyID devient TenantID partout. »"],
    box: "Mini-PC",
    igpu: "Puce graphique intégrée",
    now: "à cet instant",
    peak: "pic du graphe",
    power: "sur 300 W autorisés",
    draft: "Le brouillon propose",
    check: "Le grand modèle vérifie",
    out: "Tokens écrits en un passage",
    checks: "vérifications par seconde",
    kept: "tokens gardés à chaque fois",
    total: "tokens par seconde",
    fresh: "Nouveau code",
    edit: "Réécriture d'un fichier",
    good: "de propositions gardées",
    req: ["1 requête", "2 requêtes", "4 requêtes"],
    benchNote: "Prompts courts, jusqu'à 1 500 tokens par réponse, médiane de 3 essais : bench/bench_speed.py",
    engine: "Moteur et brouillon : Paiton r2.4, par Eliovp",
    halo: ["Puce graphique intégrée acceptée", "Arbre de brouillons sur poids 3 bits", "Réserve en RAM : 48 → 12 Go"],
    pages: "pages à gérer",
    pagesLimit: "1 024 : limite des noyaux rapides",
    before: "48 Go",
    after: "12 Go",
    haloNote: "Le gain de chaque réglage n'a pas été mesuré séparément.",
    read: "lus",
    written: "écrits",
    readN: "7 milliards",
    writtenN: "18 millions",
    cached: "déjà en cache",
    resume: "Reprendre une session de 138 000 tokens",
    cold: "À froid",
    vram: "Depuis la carte",
    ram: "Depuis la mémoire vive",
    sec: (s: string) => `${s} s`,
    real: "au-dessus de 500 tok/s",
    realBig: "17 minutes",
    realOn: "sur presque 4 jours de service, du 18 au 22 décembre",
    cta: "Quel est votre chiffre ?",
    thumb: "1 seule carte AMD",
    asks: ["Un like", "Votre vitesse en commentaire", "Abonnez-vous"],
    next: "À voir aussi : la configuration complète",
  },
  en: {
    unit: "tok/s",
    card: "Radeon AI PRO R9700, 32 GB",
    log: "Server log, December 22nd, 10-second averages",
    limit: "500 tok/s",
    single: "One pass, one token",
    several: "One pass, several tokens",
    prompts: ["“Write a complete LRU cache in Go, with its tests.”", "“Rewrite this file: CompanyID becomes TenantID everywhere.”"],
    box: "Mini PC",
    igpu: "Integrated graphics chip",
    now: "at that moment",
    peak: "peak of the graph",
    power: "of the 300 W limit",
    draft: "The draft guesses",
    check: "The big model checks",
    out: "Tokens written in one pass",
    checks: "checks per second",
    kept: "tokens kept each time",
    total: "tokens per second",
    fresh: "New code",
    edit: "Rewriting a file",
    good: "of guesses kept",
    req: ["1 request", "2 requests", "4 requests"],
    benchNote: "Short prompts, up to 1,500 tokens per answer, median of 3 runs: bench/bench_speed.py",
    engine: "Engine and draft model: Paiton r2.4, by Eliovp",
    halo: ["Integrated graphics chip accepted", "Draft tree on the 3-bit weights", "Reserve in RAM: 48 → 12 GB"],
    pages: "pages to manage",
    pagesLimit: "1,024: limit of the fast kernels",
    before: "48 GB",
    after: "12 GB",
    haloNote: "The gain from each setting was not measured separately.",
    read: "read",
    written: "written",
    readN: "7 billion",
    writtenN: "18 million",
    cached: "already in the cache",
    resume: "Resuming a 138,000-token session",
    cold: "From cold",
    vram: "From the card",
    ram: "From system RAM",
    sec: (s: string) => `${s} s`,
    real: "above 500 tok/s",
    realBig: "17 minutes",
    realOn: "in almost 4 days of service, December 18 to 22",
    cta: "What's your number?",
    thumb: "1 AMD card",
    asks: ["Leave a like", "Comment your speed", "Subscribe"],
    next: "Watch next: the full setup",
  },
};

type SceneProps = { readonly lang: Lang; readonly at: readonly number[] };

const num = (n: number, lang: Lang, digits = 0) =>
  n.toLocaleString(lang === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Progress 0..1 from a frame. */
const useRise = () => {
  const frame = useCurrentFrame();
  return (from: number, length = 20) =>
    interpolate(frame, [from, from + length], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
};

const In: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, style, children }) => {
  const p = useRise()(at);
  return <div style={{ ...style, opacity: p, translate: `0px ${(1 - p) * 18}px` }}>{children}</div>;
};

const box = (left: number, top: number, width?: number): React.CSSProperties => ({ position: "absolute", left, top, width });
const label: React.CSSProperties = { fontSize: 34, fontWeight: 500, color: C.dim, lineHeight: 1.25 };
const figure = (size: number, color = C.text): React.CSSProperties => ({
  fontSize: size,
  fontWeight: 800,
  letterSpacing: "-0.035em",
  lineHeight: 1,
  color,
  fontVariantNumeric: "tabular-nums",
});

// 22 December, 06:03:35 to 06:06:25, one point every 10 s ("Avg generation throughput").
const TRACE = [33, 38.5, 56.8, 76.1, 81.3, 436.1, 874.9, 887.7, 881.4, 868.9, 854.4, 841.2, 309.8, 39.4, 39.9, 39.5, 41.3, 39.6];

const Hook: React.FC<SceneProps> = ({ lang, at }) => {
  const frame = useCurrentFrame();
  const rise = useRise();
  const t = T[lang];
  const W = 1720;
  const H = 400;
  const pts = TRACE.map((v, i) => [(i * W) / (TRACE.length - 1), H - (v / 900) * H] as const);
  const drawn = interpolate(frame, [0, 70], [0.3, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const speed = interpolate(frame, [0, 32], [436, 888], { extrapolateRight: "clamp", easing: EASE });
  const y500 = H - (500 / 900) * H;
  return (
    <>
      <div style={{ ...box(100, 70), display: "flex", alignItems: "baseline", gap: 30 }}>
        <span style={figure(330, C.hot)}>{num(speed, lang)}</span>
        <span style={figure(90)}>{t.unit}</span>
      </div>
      <In at={at[1]} style={{ ...box(1020, 150, 800), textAlign: "right" }}>
        <div style={{ ...figure(48), lineHeight: 1.1 }}>{t.card}</div>
      </In>
      <svg width={W} height={H + 4} style={{ ...box(100, 450), overflow: "visible" }}>
        <defs>
          <clipPath id="draw">
            <rect x={0} y={-20} width={W * drawn} height={H + 40} />
          </clipPath>
        </defs>
        <line x1={0} x2={W} y1={H} y2={H} stroke={C.line} strokeWidth={2} />
        <line x1={0} x2={W} y1={y500} y2={y500} stroke={C.dim} strokeWidth={2} strokeDasharray="4 10" />
        <text x={0} y={y500 - 14} fill={C.dim} fontSize={28}>{t.limit}</text>
        <g clipPath="url(#draw)">
          <path d={`M0,${H} ${pts.map((p) => `L${p[0]},${p[1]}`).join(" ")} L${W},${H} Z`} fill={C.hot} opacity={0.18} />
          <path d={`M${pts.map((p) => p.join(",")).join(" L")}`} fill="none" stroke={C.hot} strokeWidth={7} strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ ...box(100, 868), ...label, fontSize: 26, opacity: rise(at[1]) }}>{t.log}</div>
    </>
  );
};

// Pixel areas of public/dashboard-500.png (1334 x 1224).
const VIEWS = [
  { x: 100, y: 0, w: 1214 },
  { x: 106, y: 136, w: 600 },
  { x: 106, y: 324, w: 900 },
];

const Dash: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  const t = T[lang];
  const a = rise(at[1], 30);
  const b = rise(at[2], 30);
  const mix = (k: "x" | "y" | "w") => VIEWS[0][k] + (VIEWS[1][k] - VIEWS[0][k]) * a + (VIEWS[2][k] - VIEWS[1][k]) * b;
  const scale = 1160 / mix("w");
  const side = (show: number, hide: number): React.CSSProperties => ({ ...box(1340, 230, 500), opacity: show * (1 - hide) });
  return (
    <>
      <div style={{ ...box(100, 90, 1160), height: 800, overflow: "hidden", borderRadius: 10, backgroundColor: "#0F1013" }}>
        <Img
          src={staticFile("dashboard-500.png")}
          style={{ position: "absolute", width: 1334 * scale, left: -mix("x") * scale, top: -mix("y") * scale }}
        />
      </div>
      <div style={side(rise(at[0]), a)}>
        <div style={figure(200)}>2</div>
        <div style={label}>{t.req[1].slice(2)}</div>
        <div style={{ ...label, marginTop: 40, color: C.text }}>{t.card}</div>
      </div>
      <div style={side(a, b)}>
        <div style={figure(200)}>488</div>
        <div style={label}>{t.unit} {t.now}</div>
        <div style={{ ...figure(200, C.hot), marginTop: 60 }}>584</div>
        <div style={label}>{t.unit}, {t.peak}</div>
      </div>
      <div style={side(b, 0)}>
        <div style={{ ...figure(170), whiteSpace: "nowrap" }}>278 W</div>
        <div style={label}>{t.power}</div>
      </div>
    </>
  );
};

const GUESS = ["func", " Total", "(", "inv", " Invoice", ")", " string"];
const OWN = " int64";
const KEPT = 6;

const Rounds: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  const t = T[lang];
  const checked = rise(at[2] + 20, 14);
  const math = rise(at[3], 20);
  const token = (text: string, style: React.CSSProperties, key: React.Key) => (
    <div
      key={key}
      style={{
        fontFamily: FONTS.mono,
        fontSize: 40,
        fontWeight: 600,
        height: 104,
        padding: "0 26px",
        display: "flex",
        alignItems: "center",
        borderRadius: 8,
        ...style,
      }}
    >
      {text.trim()}
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - math }}>
        <In at={at[0]} style={{ ...box(100, 110, 1700), ...figure(92), lineHeight: 1.05 }}>{t.out}</In>
        {[t.single, t.several].map((text, k) => (
          <div key={text} style={{ ...box(100, 330 + k * 250), opacity: rise(at[0] + 15 + k * 45) * (1 - rise(at[1] - 6, 8)) }}>
            <div style={label}>{text}</div>
            <div style={{ display: "flex", gap: 14, marginTop: 20 }}>
              {Array.from({ length: k === 0 ? 1 : 7 }, (_, i) => (
                <div key={i} style={{ width: 150, height: 104, borderRadius: 8, backgroundColor: k === 0 ? C.dim : C.hot }} />
              ))}
            </div>
          </div>
        ))}
        <div style={{ ...box(100, 400), ...label, opacity: rise(at[1]) * (1 - rise(at[2])) }}>{t.draft}</div>
        <div style={{ ...box(100, 400), ...label, opacity: rise(at[2]) }}>{t.check}</div>
        <div style={{ ...box(100, 470), display: "flex", gap: 14 }}>
          {GUESS.map((g, i) => {
            const p = rise(at[1] + 12 + i * 5, 10);
            const ok = i < KEPT;
            return token(
              g,
              {
                opacity: p * (ok ? 1 : 1 - 0.55 * checked),
                border: `3px solid ${checked > 0.5 && ok ? C.hot : C.cool}`,
                backgroundColor: ok ? `rgba(255,107,44,${checked})` : "transparent",
                color: checked > 0.5 && ok ? C.bg : C.text,
                textDecoration: !ok && checked > 0.5 ? "line-through" : "none",
              },
              i,
            );
          })}
          {token(OWN, { opacity: rise(at[2] + 110, 12), backgroundColor: C.text, border: `3px solid ${C.text}`, color: C.bg }, "own")}
        </div>
        <div style={{ ...box(100, 640), opacity: rise(at[2] + 120), display: "flex", alignItems: "baseline", gap: 24 }}>
          <span style={figure(150, C.hot)}>6 + 1 = 7</span>
          <span style={label}>tokens</span>
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: math }}>
        {[
          { v: num(116, lang), l: t.checks, x: 100, c: C.text, d: 0 },
          { v: num(7.64, lang, 2), l: t.kept, x: 700, c: C.text, d: 70 },
          { v: num(888, lang), l: t.total, x: 1330, c: C.hot, d: 150 },
        ].map((m, i) => (
          <React.Fragment key={m.l}>
            <In at={at[3] + m.d} style={box(m.x, 330, 520)}>
              <div style={figure(230, m.c)}>{m.v}</div>
              <div style={{ ...label, marginTop: 24 }}>{m.l}</div>
            </In>
            {i > 0 ? (
              <In at={at[3] + m.d} style={{ ...box(m.x - 105, 395), ...figure(100, C.dim) }}>{i === 1 ? "×" : "="}</In>
            ) : null}
          </React.Fragment>
        ))}
      </div>
    </>
  );
};

// Median of 3 runs of bench/bench_speed.py on 22 December 2026.
const BENCH = [
  { key: "fresh", pct: "46–51 %", color: C.cool, runs: [347, 544, 831] },
  { key: "edit", pct: "96 %", color: C.hot, runs: [559, 904, 1296] },
] as const;

const Bench: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  const t = T[lang];
  const H = 480;
  const base = 790;
  const y = (v: number) => (v / 1300) * H;
  const last = rise(at[3]);
  return (
    <>
      <div style={{ ...box(100, base - y(500), 1720 * last), zIndex: 1, borderTop: `4px dashed ${C.text}` }} />
      <div style={{ ...box(862, base - y(500) - 42, 136), zIndex: 1, ...label, fontSize: 26, textAlign: "center", opacity: last }}>{t.limit}</div>
      {BENCH.map((b, k) => {
        const left = 100 + k * 900;
        return (
          <React.Fragment key={b.key}>
            <In at={at[0] + 20 + k * 25} style={box(left, 80, 820)}>
              <div style={{ ...figure(60), lineHeight: 1.1 }}>{t[b.key]}</div>
              <div style={{ ...label, marginTop: 10, opacity: rise(at[k + 1]) }}>
                <span style={{ color: b.color, fontWeight: 700 }}>{lang === "fr" ? b.pct : b.pct.replace(" ", "")}</span> {t.good}
              </div>
            </In>
            <div style={{ ...box(left, 380, 760), fontSize: 46, lineHeight: 1.35, opacity: rise(at[0] + 40 + k * 40) * (1 - rise(at[k + 1])) }}>
              {t.prompts[k]}
            </div>
            {b.runs.map((v, i) => {
              const p = rise(at[k + 1] + 60 + i * 45, 26);
              const over = v > 500;
              return (
                <React.Fragment key={v}>
                  <div
                    style={{
                      ...box(left + i * 270, base - y(v) * p, 220),
                      height: y(v) * p,
                      backgroundColor: b.color,
                      opacity: over ? 1 : 1 - 0.6 * last,
                    }}
                  />
                  <div style={{ ...box(left + i * 270, base - y(v) * p - 76, 220), zIndex: 2, ...figure(64), textAlign: "center", opacity: p }}>
                    <span style={{ backgroundColor: C.bg, padding: "0 10px" }}>{num(v, lang)}</span>
                  </div>
                  <div style={{ ...box(left + i * 270, base + 16, 220), ...label, fontSize: 30, textAlign: "center", opacity: p }}>{t.req[i]}</div>
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
      <div style={{ ...box(100, base, 1720), height: 2, backgroundColor: C.line }} />
      <div style={{ ...box(100, 880, 1720), ...label, fontSize: 26, opacity: rise(at[1]) }}>{t.benchNote}</div>
    </>
  );
};

// Illustration of a draft tree: x1, y1, x2, y2, on the path the big model keeps.
const TREE: readonly (readonly [number, number, number, number, boolean])[] = [
  [30, 200, 250, 90, false],
  [30, 200, 250, 270, true],
  [250, 90, 470, 30, false],
  [250, 90, 470, 130, false],
  [250, 270, 470, 220, true],
  [250, 270, 470, 350, false],
  [470, 220, 690, 170, false],
  [470, 220, 690, 270, true],
];

const Halo: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  const t = T[lang];
  const accepted = rise(at[1] + 30);
  const W = 760;
  const w = (pages: number) => (pages / 2557) * W;
  return (
    <>
      <div style={{ ...box(100, 90), ...figure(110), opacity: rise(at[0]) }}>paiton-halo</div>
      <div style={{ ...box(100, 220, 1700), ...label, opacity: rise(at[0] + 12) }}>{t.engine}</div>
      {t.halo.map((line, i) => (
        <In key={line} at={at[i + 1]} style={{ ...box(100, 390 + i * 150, 900), whiteSpace: "nowrap", display: "flex", gap: 34, alignItems: "baseline" }}>
          <span style={figure(80, C.hot)}>{i + 1}</span>
          <span style={{ ...figure(44), letterSpacing: "-0.02em", lineHeight: 1.15 }}>{line}</span>
        </In>
      ))}
      <div style={{ ...box(1060, 370, W), opacity: rise(at[0] + 40) * (1 - rise(at[2] - 6, 8)) }}>
        <div style={{ position: "absolute", width: 330, height: 330, border: `4px solid ${C.dim}`, borderRadius: 12, padding: 26, boxSizing: "border-box" }}>
          <div style={label}>{t.box}</div>
          <div
            style={{
              position: "absolute",
              left: 26,
              right: 26,
              bottom: 26,
              padding: "26px 18px",
              fontSize: 32,
              fontWeight: 700,
              lineHeight: 1.15,
              borderRadius: 8,
              border: `4px solid ${C.cool}`,
              color: accepted > 0.5 ? C.bg : C.text,
              backgroundColor: `rgba(127,180,230,${accepted})`,
            }}
          >
            {t.igpu}
          </div>
        </div>
        <div style={{ position: "absolute", left: 330, top: 163, width: 100, height: 4, backgroundColor: C.dim }} />
        <div
          style={{
            position: "absolute",
            left: 430,
            width: 330,
            height: 330,
            boxSizing: "border-box",
            padding: 30,
            borderRadius: 12,
            backgroundColor: C.hot,
            color: C.bg,
            fontSize: 44,
            fontWeight: 800,
            lineHeight: 1.1,
          }}
        >
          Radeon AI PRO R9700
        </div>
      </div>
      <svg width={W} height={420} style={{ ...box(1060, 370), overflow: "visible", opacity: rise(at[2] + 10) * (1 - rise(at[3] - 6, 8)) }}>
        {TREE.map(([x1, y1, x2, y2, kept], i) => {
          const p = rise(at[2] + 14 + i * 9, 14);
          const color = kept ? C.hot : C.cool;
          return (
            <g key={i} opacity={p}>
              <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={kept ? 10 : 4} />
              <circle cx={x2} cy={y2} r={24} fill={kept ? C.hot : C.bg} stroke={color} strokeWidth={5} />
            </g>
          );
        })}
        <circle cx={30} cy={200} r={28} fill={C.text} />
      </svg>
      <div style={{ ...box(1060, 370, W), opacity: rise(at[3] + 30) }}>
        {[
          { l: t.before, v: 2557, c: C.dim, d: 30 },
          { l: t.after, v: 980, c: C.hot, d: 100 },
        ].map((b, i) => (
          <div key={b.l} style={{ position: "absolute", top: i * 190, width: W, opacity: rise(at[3] + b.d) }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
              <span style={{ ...label, width: 110 }}>{b.l}</span>
              <span style={figure(56)}>{num(b.v, lang)}</span>
              {i === 0 ? <span style={label}>{t.pages}</span> : null}
            </div>
            <div style={{ marginTop: 14, height: 70, width: w(b.v) * rise(at[3] + b.d, 30), backgroundColor: b.c }} />
          </div>
        ))}
        <div style={{ position: "absolute", left: w(1024), top: 70, height: 310, borderLeft: `4px dashed ${C.text}`, opacity: rise(at[3] + 130) }} />
        <div style={{ position: "absolute", left: w(1024) - 60, top: 392, ...label, fontSize: 30, whiteSpace: "nowrap", opacity: rise(at[3] + 130) }}>
          {t.pagesLimit}
        </div>
      </div>
      <div style={{ ...box(100, 880, 1720), ...label, fontSize: 26, opacity: rise(at[3]) }}>{t.haloNote}</div>
    </>
  );
};

const Read: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  const t = T[lang];
  const swap = rise(at[2]);
  const W = 1720;
  const rows = [
    { l: t.cold, s: 14.13, at: at[2] + 20, c: C.cool },
    { l: t.vram, s: 1.09, at: at[3] + 20, c: C.hot },
    { l: t.ram, s: 1.66, at: at[3] + 60, c: C.hot },
  ];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - swap }}>
        <In at={at[0] + 60} style={box(100, 110)}>
          <div style={figure(200)}>{t.readN}</div>
          <div style={label}>tokens {t.read}</div>
        </In>
        <In at={at[0] + 130} style={box(1220, 110)}>
          <div style={{ ...figure(100, C.dim), marginTop: 100 }}>{t.writtenN}</div>
          <div style={label}>tokens {t.written}</div>
        </In>
        <div style={{ ...box(100, 520, W * rise(at[0] + 60, 40)), height: 120, backgroundColor: C.cool }} />
        <div style={{ ...box(100, 520, W * 0.85 * rise(at[1], 40)), height: 120, backgroundColor: C.hot }} />
        <In at={at[1] + 8} style={{ ...box(100, 670), display: "flex", alignItems: "baseline", gap: 24 }}>
          <span style={figure(110, C.hot)}>{lang === "fr" ? "85 %" : "85%"}</span>
          <span style={label}>{t.cached}</span>
        </In>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: swap }}>
        <div style={{ ...box(100, 100, 1720), ...figure(72), lineHeight: 1.1 }}>{t.resume}</div>
        {rows.map((r, i) => (
          <div key={r.l} style={{ ...box(100, 270 + i * 205, W), opacity: rise(r.at) }}>
            <div style={label}>{r.l}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 10 }}>
              <div style={{ height: 96, width: (r.s / 14.13) * 1400 * rise(r.at, r.s * 3 + 8), backgroundColor: r.c }} />
              <span style={figure(84)}>{t.sec(num(r.s, lang, 1))}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

const Real: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  const t = T[lang];
  return (
    <>
      <In at={at[0] + 30} style={{ ...box(100, 260, 1720), ...figure(270, C.hot) }}>{t.realBig}</In>
      <In at={at[0] + 40} style={{ ...box(108, 560, 1700), ...figure(76), lineHeight: 1.1 }}>{t.real}</In>
      <div style={{ ...box(108, 680, 1700), ...label, fontSize: 40, opacity: rise(at[0] + 60) }}>{t.realOn}</div>
    </>
  );
};

const Outro: React.FC<SceneProps> = ({ lang, at }) => (
  <>
    <In at={at[0]} style={{ ...box(100, 250, 1720), ...figure(150) }}>{T[lang].cta}</In>
    <In at={at[0] + 30} style={{ ...box(108, 500, 1720), fontFamily: FONTS.mono, fontSize: 56, fontWeight: 600, color: C.hot }}>
      github.com/bacarndiaye/paiton-halo
    </In>
    <In at={at[0] + 45} style={{ ...box(108, 610, 1720), fontFamily: FONTS.mono, fontSize: 36, color: C.dim }}>
      python3 bench/bench_speed.py
    </In>
  </>
);

// 48 x 48 outlines: thumb up, speech bubble, bell.
const ICONS = [
  "M8 21h8v20H8z M16 21l9-15c4 0 6 3 5 7l-2 6h11c3 0 4 2 4 5l-3 13c-1 3-2 4-5 4H16",
  "M6 8h36v26H22l-10 8v-8H6z",
  "M24 6c-8 0-12 6-12 13v9l-5 7h34l-5-7v-9c0-7-4-13-12-13z M19 39a5 5 0 0 0 10 0",
];

/** The poster and the logo sit where the clickable video and subscribe elements of YouTube's end screen go. */
const End: React.FC<SceneProps> = ({ lang, at }) => {
  const rise = useRise();
  const t = T[lang];
  return (
    <>
      {t.asks.map((ask, i) => (
        <In key={ask} at={at[i]} style={{ ...box(100, 150 + i * 220, 860), display: "flex", alignItems: "center", gap: 44 }}>
          <svg width={120} height={120} viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
            <path d={ICONS[i]} fill="none" stroke={C.hot} strokeWidth={3.4} strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <span style={{ ...figure(66), lineHeight: 1.08 }}>{ask}</span>
        </In>
      ))}
      <div style={{ ...box(1080, 120, 740), opacity: rise(at[0] + 20) }}>
        <div style={{ height: 416, overflow: "hidden", borderRadius: 10 }}>
          <Img src={staticFile(`poster-${lang}.jpg`)} style={{ width: 1130 }} />
        </div>
        <div style={{ ...label, fontSize: 32, marginTop: 18 }}>{t.next}</div>
      </div>
      <In at={at[2]} style={{ ...box(1080, 660, 740), display: "flex", alignItems: "center", gap: 36 }}>
        <Img src={staticFile("gaindetech.png")} style={{ width: 220, height: 220, borderRadius: "50%" }} />
        <span style={figure(66)}>Gaindetech</span>
      </In>
    </>
  );
};

const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: Hook,
  dash: Dash,
  rounds: Rounds,
  bench: Bench,
  halo: Halo,
  read: Read,
  real: Real,
  outro: Outro,
  end: End,
};

/** Splits a line in captions of similar length, each shown for its share of the characters. */
const chunks = (text: string) => {
  const target = text.length / Math.ceil(text.length / 88);
  const parts = [""];
  let seen = 0;
  for (const word of text.split(" ")) {
    // French puts a space before ":" and "%", which must not start a caption.
    if (seen + word.length / 2 > target * parts.length && !/^[:%?]/.test(word)) parts.push("");
    parts[parts.length - 1] = `${parts[parts.length - 1]} ${word}`.trim();
    seen += word.length + 1;
  }
  return parts;
};

const Caption: React.FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const frame = useCurrentFrame();
  const parts = chunks(text);
  let end = 0;
  const current = parts.find((p) => frame < (end += (p.length / parts.join("").length) * frames)) ?? parts[parts.length - 1];
  return (
    <div style={{ ...box(100, 962, 1720), textAlign: "center", fontSize: 38, fontWeight: 500, color: C.text }}>{current}</div>
  );
};

const page: React.CSSProperties = { backgroundColor: C.bg, color: C.text, fontFamily };

export const speedFrames = (lang: Lang) => timelines[lang].frames;

export const SpeedVideo: React.FC<{ readonly lang: Lang }> = ({ lang }) => (
  <AbsoluteFill style={page}>
    <Series>
      {timelines[lang].scenes.map((scene) => {
        const Scene = SCENES[scene.id];
        return (
          <Series.Sequence key={scene.id} name={scene.id} durationInFrames={scene.frames}>
            <Scene lang={lang} at={scene.lines.map((l) => l.from)} />
            {scene.lines.map((l) => (
              <Sequence key={l.audio} from={l.from} durationInFrames={l.frames} name={l.text.slice(0, 30)}>
                <Audio src={staticFile(l.audio)} />
                <Caption text={l.text} frames={l.frames} />
              </Sequence>
            ))}
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);

export const SpeedThumbnail: React.FC<{ readonly lang: Lang }> = ({ lang }) => (
  <AbsoluteFill style={page}>
    <div style={{ ...box(60, 70), ...figure(430, C.hot) }}>888</div>
    <div style={{ ...box(860, 330), ...figure(120) }}>{T[lang].unit}</div>
    <div style={{ ...box(66, 520, 1180), ...figure(110) }}>{T[lang].thumb}</div>
  </AbsoluteFill>
);
