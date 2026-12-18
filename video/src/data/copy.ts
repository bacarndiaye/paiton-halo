export type Lang = "en" | "fr";

export type Cue = {
  readonly start: number;
  readonly end: number;
  readonly text: string;
};

export type SceneTiming = {
  readonly id: string;
  readonly audioFile: string;
  readonly leadInFrames: number;
  readonly audioDurationSec: number;
  readonly durationInFrames: number;
  readonly cues: readonly Cue[];
};

export type TimelineData = {
  readonly lang: Lang;
  readonly fps: number;
  readonly transitionFrames: number;
  readonly totalDurationInFrames: number;
  readonly totalDurationSec: number;
  readonly scenes: readonly SceneTiming[];
};

export const COPY = {
  en: {
    chapters: [
      "Overview",
      "Dual-GPU Topology",
      "1,024-Page Threshold",
      "Engine Profile",
      "Entrypoint Patch",
      "Linux Hardening",
      "Telemetry & Proof",
      "Quick Start",
    ],
    s1: {
      eyebrow: "PRODUCTION OVERLAY FOR PAITON r2.4",
      title: "paiton-halo",
      subtitle:
        "Dual-GPU AMD Strix Halo (128 GB) + External Radeon AI PRO R9700 (32 GB OCuLink)",
      chips: [
        "Qwen4-35B-A3B · 3bit-lowrefusal",
        "12 GiB Host-RAM KV Pager",
        "Exact Prefill · Vision · Thinking",
        "Zero-Swap Vulkan iGPU Companion",
      ],
      kpis: [
        { value: "19.9s", label: "Avg E2E Latency", sub: "Down from 143.2s (-86%)", accent: "emerald" as const },
        { value: "0", label: "Preemptions", sub: "Down from 6,574 under 15 agents", accent: "emerald" as const },
        { value: "1.66s", label: "138K Host Resume", sub: "Bit-identical output from RAM", accent: "cyan" as const },
        { value: "3.33 GiB", label: "R9700 Free VRAM", sub: "+32% on-card KV (~833K tok)", accent: "crimson" as const },
      ],
    },
    s2: {
      title: "Two Isolated Inference Domains",
      subtitle: "Splitting 128 GB unified memory + 32 GB GDDR6 with zero cross-GPU interference",
      r9700Tag: "EXTERNAL eGPU · PORT 8000",
      r9700Title: "Radeon AI PRO R9700",
      r9700Sub: "32 GB GDDR6 · RDNA4 (gfx1201) · ROCm",
      r9700Bullets: [
        "Engine: Paiton r2.4 (vLLM plugin)",
        "Weights: Qwen4-35B-A3B (3bit-lowrefusal)",
        "Workloads: Coding agents, Vision, Thinking",
        "On-card KV: 407 blocks (~833K live tokens)",
      ],
      busLabel: "OCuLink PCIe Gen3 x4",
      busSub: "~2.2 GiB/s · Cold KV spill to 12 GiB Host Pool",
      igpuTag: "INTEGRATED iGPU · PORT 8001",
      igpuTitle: "AMD Strix Halo · 8060S",
      igpuSub: "128 GB Unified LPDDR5X · Vulkan",
      igpuBullets: [
        "Engine: llama.cpp Vulkan server",
        "Weights: Qwen4-35B-A3B (Q6_K · 34 GB GGUF)",
        "Workloads: Production chat & API services",
        "Isolation: MemorySwapMax=0 · VmSwap 0 kB",
      ],
      memBarTitle: "128 GB Unified Host RAM Budget (Live Allocation)",
      memSegments: [
        { label: "Vulkan iGPU GTT + RSS", size: "~34 GiB", pct: 26, color: "cyan" as const },
        { label: "Paiton KV", size: "12 GiB", pct: 15, color: "crimson" as const },
        { label: "OS + Coding Agents + Buffers", size: "~36 GiB", pct: 25, color: "violet" as const },
        { label: "MemAvailable Headroom", size: "46 GiB", pct: 34, color: "emerald" as const },
      ],
    },
    s3: {
      title: "The 1,024-Page Threshold",
      subtitle: "Why shrinking Host-RAM KV cache from 48 GiB to 12 GiB makes Paiton dramatically faster",
      thresholdLabel: "FAST ROW-KERNEL LIMIT: 1,024 TOTAL PAGES",
      badTitle: "48 GiB Host Pool (Before)",
      badBadge: "SLOW GENERAL PATH",
      badPages: "2,557 pages",
      badPagesSub: "273 card + 2,284 host (> 1,024)",
      goodTitle: "12 GiB Host Pool (paiton-halo)",
      goodBadge: "FAST ROW KERNELS ACTIVE",
      goodPages: "969 pages",
      goodPagesSub: "407 card + 562 host (< 1,024)",
      metrics: [
        { label: "R9700 Keys Arena (VRAM overhead)", before: "2,809 MiB", after: "703 MiB", delta: "-75%", beforePct: 100, afterPct: 25 },
        { label: "On-Card KV Blocks (GDDR6)", before: "273 blocks", after: "407 blocks", delta: "+32% (~833K tok)", beforePct: 67, afterPct: 100 },
        { label: "Free R9700 VRAM Headroom", before: "< 1.0 GiB", after: "3.33 GiB", delta: "OOM-safe", beforePct: 28, afterPct: 100 },
      ],
      takeaway: "Smaller Host Pool → Smaller Keys Arena → More GDDR6 KV Blocks + Fast Attention Kernels",
    },
    s4: {
      title: "Engine Profile & Exactness Flags",
      subtitle: "Fast speculative decoding without breaking upstream accuracy gates",
      codeHeader: "release/engine-profile.json  +  paiton-halo.container",
      cards: [
        {
          title: "3bit-lowrefusal + Q4 Draft Tree",
          badge: "QUALITY + SPEED",
          accent: "violet" as const,
          desc: "Uncensored weights with PAITON_Q4_TREE=1 and unlimited context (MAX_CTX=0) for speculative token acceleration.",
        },
        {
          title: "--exact-prefill (Never --fast-prefill)",
          badge: "UPSTREAM G5 GATE",
          accent: "emerald" as const,
          desc: "Upstream proved --fast-prefill alters answers when resuming blocks from host RAM and leaks +0.65 GiB VRAM in vision.",
        },
        {
          title: "COPY16 Disabled · 1024 MiB Headroom",
          badge: "STABILITY",
          accent: "amber" as const,
          desc: "Stays on the validated 7-draft / 16-row QSA ring with 0.95 alloc fraction and 1,024 MiB safety reserve.",
        },
        {
          title: "--max-num-seqs 4 on OCuLink",
          badge: "NO THRASHING",
          accent: "cyan" as const,
          desc: "Caps concurrent active decode slots so 15 coding agents queue cleanly without saturating PCIe Gen3 x4 transfers.",
        },
      ],
    },
    s5: {
      title: "Minimal 65-Line Entrypoint Overlay",
      subtitle: "Builds cleanly on top of upstream's r2.4 container without forking native kernels",
      codeHeader: "release/container_entrypoint.py  (overlay diff summary)",
      items: [
        {
          num: "01",
          title: "Strix Halo iGPU Recognition",
          code: 'STRIX_HALO_PCI_ID = "0x1002:0x1586"',
          desc: "Explicitly recognizes the integrated 8060S alongside the R9700 so preflight hardware checks pass.",
          accent: "cyan" as const,
        },
        {
          num: "02",
          title: "--extend-cache + --vision Allowed",
          code: "G5 exactness · SEATS_PC=8 · COPY16 guards KEPT",
          desc: "Unlocks host-RAM KV paging with multimodal vision while preserving every upstream correctness guard.",
          accent: "emerald" as const,
        },
        {
          num: "03",
          title: "ROCm UUID Pinning + Cold-Boot Wait",
          code: "HIP_VISIBLE_DEVICES=GPU-<R9700-UUID>",
          desc: "Never relies on volatile PCI index order; waits for the external OCuLink enclosure to enumerate at boot.",
          accent: "crimson" as const,
        },
        {
          num: "04",
          title: "Out-of-Git 0600 API Key",
          code: "EnvironmentFile=%h/.config/paiton-halo/api.env",
          desc: "Reads PAITON_API_KEY from a private local file. Zero credentials ever enter container layers or Git.",
          accent: "violet" as const,
        },
      ],
    },
    s6: {
      title: "Linux & Systemd Production Hardening",
      subtitle: "Three dedicated units eliminate silent GPU hangs, clock drops, and iGPU swap thrashing",
      units: [
        {
          name: "r9700-compute.service",
          role: "GPU DPM PROFILE",
          accent: "crimson" as const,
          lines: [
            "power_dpm_force_performance_level = manual",
            "pp_power_profile_mode = 5  # COMPUTE",
          ],
          desc: "Locks the external R9700 into sustained compute clocks at boot, eliminating power-state ramp latency on burst prompts.",
        },
        {
          name: "paiton-hsa-watch.service",
          role: "SILENT HANG WATCHDOG",
          accent: "amber" as const,
          lines: [
            "journalctl --user -fu paiton-halo",
            "match: HSA_STATUS_ERROR | Queue error",
            "action: systemctl --user restart paiton-halo",
          ],
          desc: "Essential safeguard: during an HSA illegal-instruction hang, HTTP /health keeps returning 200 OK while inference stalls.",
        },
        {
          name: "qwen4-igpu.container",
          role: "CGROUP V2 ZERO-SWAP",
          accent: "cyan" as const,
          lines: [
            "MemorySwapMax=0",
            "MemoryLow=16G",
            "PodmanArgs=--ulimit memlock=-1:-1",
          ],
          desc: "Drops Vulkan 8060S VmSwap from 7.5 GiB to 0 kB cleanly without duplicating the 34 GB GGUF model via --mlock.",
        },
      ],
    },
    s7: {
      title: "Measured Telemetry & Exactness Proof",
      subtitle: "Live 15-agent coding load + verify_correctness.py validation matrix",
      leftTitle: "Before vs After (15 Concurrent Agents)",
      bars: [
        { label: "Preemptions", before: "6,574", after: "0", beforePct: 100, afterPct: 2, badge: "-100%" },
        { label: "Avg E2E Latency", before: "143.2s", after: "19.9s", beforePct: 100, afterPct: 14, badge: "-86%" },
        { label: "Keys Arena VRAM", before: "2,809 MiB", after: "703 MiB", beforePct: 100, afterPct: 25, badge: "-75%" },
        { label: "iGPU VmSwap", before: "7.5 GiB", after: "0 kB", beforePct: 100, afterPct: 2, badge: "0 SWAP" },
      ],
      rightTitle: "verify_correctness.py (6/6 Passed)",
      checks: [
        { test: "138K Host-RAM Resume (no-think)", result: "Bit-identical · 1.66s · 66 host blocks" },
        { test: "138K Host-RAM Resume (thinking)", result: "Bit-identical · 1.87s · 66 host blocks" },
        { test: "Math & Python Reasoning", result: "4 / 4 exact with --thinking on" },
        { test: "103K Prompt Under 7 Decoders", result: "15.36s TTFT · Zero starvation" },
        { test: "2-PNG Multimodal Vision", result: "PASS in both no-think & thinking" },
        { test: "R9700 + 8060S Co-existence", result: "46 GiB MemAvailable · 3.33 GiB VRAM free" },
      ],
    },
    s8: {
      title: "Deploy in 4 Commands",
      subtitle: "Open source (Apache-2.0) · Built on upstream Eliovp-BV/paiton-vllm-plugin r2.4",
      termTitle: "bash — paiton-halo quick start",
      steps: [
        { comment: "# 1. Clone the repository", cmd: "git clone https://github.com/bacarndiaye/paiton-halo.git && cd paiton-halo" },
        { comment: "# 2. Store your API key out of Git (0700 dir / 0600 file)", cmd: "umask 077 && mkdir -p ~/.config/paiton-halo && echo 'PAITON_API_KEY=sk-...' > ~/.config/paiton-halo/api.env" },
        { comment: "# 3. Build overlay container & install systemd units", cmd: "./scripts/deploy.sh --uuid GPU-<YOUR-R9700-ROCM-UUID>" },
        { comment: "# 4. Verify bit-identical host-RAM resume on your codebase", cmd: "./bench/verify_correctness.py --src /path/to/your/repo" },
      ],
      repoUrl: "github.com/bacarndiaye/paiton-halo",
      docsUrl: "bacarndiaye.github.io/paiton-halo",
      license: "Apache-2.0 · Full attribution to ElioVP Paiton r2.4, vLLM, ROCm & llama.cpp",
    },
  },
  fr: {
    chapters: [
      "Vue d'ensemble",
      "Topologie Double GPU",
      "Seuil 1 024 Pages",
      "Profil Moteur",
      "Patch Entrypoint",
      "Durcissement Linux",
      "Télémétrie & Preuves",
      "Déploiement Rapide",
    ],
    s1: {
      eyebrow: "SURCOUCHE PRODUCTION POUR PAITON r2.4",
      title: "paiton-halo",
      subtitle:
        "Station AMD Strix Halo (128 Go) + Carte externe Radeon AI PRO R9700 (32 Go OCuLink)",
      chips: [
        "Qwen4-35B-A3B · 3bit-lowrefusal",
        "Cache KV RAM hôte 12 Go",
        "Exact Prefill · Vision · Réflexion",
        "Compagnon iGPU Vulkan zéro swap",
      ],
      kpis: [
        { value: "19,9s", label: "Latence moyenne E2E", sub: "Contre 143,2s avant (-86 %)", accent: "emerald" as const },
        { value: "0", label: "Préemptions", sub: "Contre 6 574 sous 15 agents", accent: "emerald" as const },
        { value: "1,66s", label: "Reprise 138K RAM", sub: "Réponse identique au bit près", accent: "cyan" as const },
        { value: "3,33 Go", label: "VRAM libre R9700", sub: "+32 % de KV sur carte (~833K tok)", accent: "crimson" as const },
      ],
    },
    s2: {
      title: "Deux Domaines d'Inférence Isolés",
      subtitle: "Partage propre de 128 Go de RAM unifiée et 32 Go de GDDR6 sans interférence",
      r9700Tag: "eGPU EXTERNE · PORT 8000",
      r9700Title: "Radeon AI PRO R9700",
      r9700Sub: "32 Go GDDR6 · RDNA4 (gfx1201) · ROCm",
      r9700Bullets: [
        "Moteur : Paiton r2.4 (plugin vLLM)",
        "Poids : Qwen4-35B-A3B (3bit-lowrefusal)",
        "Usages : Agents de code, Vision, Réflexion",
        "KV sur carte : 407 blocs (~833K tokens actifs)",
      ],
      busLabel: "OCuLink PCIe Gen3 x4",
      busSub: "~2,2 Go/s · Décharge KV froid vers 12 Go RAM hôte",
      igpuTag: "iGPU INTÉGRÉ · PORT 8001",
      igpuTitle: "AMD Strix Halo · 8060S",
      igpuSub: "128 Go LPDDR5X unifiée · Vulkan",
      igpuBullets: [
        "Moteur : serveur llama.cpp Vulkan",
        "Poids : Qwen4-35B-A3B (Q6_K · 34 Go GGUF)",
        "Usages : Chat et API de production",
        "Isolation : MemorySwapMax=0 · VmSwap 0 ko",
      ],
      memBarTitle: "Répartition de la RAM Unifiée (128 Go en production)",
      memSegments: [
        { label: "Vulkan iGPU GTT + RSS", size: "~34 Go", pct: 26, color: "cyan" as const },
        { label: "KV Paiton", size: "12 Go", pct: 15, color: "crimson" as const },
        { label: "OS + Agents de code + Buffers", size: "~36 Go", pct: 25, color: "violet" as const },
        { label: "Marge MemAvailable", size: "46 Go", pct: 34, color: "emerald" as const },
      ],
    },
    s3: {
      title: "Le Seuil des 1 024 Pages",
      subtitle: "Pourquoi réduire le cache KV hôte de 48 Go à 12 Go accélère fortement Paiton",
      thresholdLabel: "SEUIL NOYAUX RAPIDES : 1 024 PAGES TOTALES",
      badTitle: "Pool Hôte 48 Go (Avant)",
      badBadge: "CHEMIN GÉNÉRAL LENT",
      badPages: "2 557 pages",
      badPagesSub: "273 carte + 2 284 hôte (> 1 024)",
      goodTitle: "Pool Hôte 12 Go (paiton-halo)",
      goodBadge: "NOYAUX RAPIDES ACTIFS",
      goodPages: "969 pages",
      goodPagesSub: "407 carte + 562 hôte (< 1 024)",
      metrics: [
        { label: "Arène de clés R9700 (surcoût VRAM)", before: "2 809 Mio", after: "703 Mio", delta: "-75 %", beforePct: 100, afterPct: 25 },
        { label: "Blocs KV sur carte (GDDR6)", before: "273 blocs", after: "407 blocs", delta: "+32 % (~833K tok)", beforePct: 67, afterPct: 100 },
        { label: "Marge VRAM libre R9700", before: "< 1,0 Go", after: "3,33 Go", delta: "Zéro OOM", beforePct: 28, afterPct: 100 },
      ],
      takeaway: "Pool hôte réduit → Arène de clés divisée par 4 → +32 % de KV en GDDR6 + noyaux rapides",
    },
    s4: {
      title: "Profil Moteur & Gardes d'Exactitude",
      subtitle: "Décodage spéculatif rapide sans jamais compromettre la justesse des réponses",
      codeHeader: "release/engine-profile.json  +  paiton-halo.container",
      cards: [
        {
          title: "3bit-lowrefusal + Draft Tree Q4",
          badge: "QUALITÉ + VITESSE",
          accent: "violet" as const,
          desc: "Poids non censurés avec PAITON_Q4_TREE=1 et contexte illimité (MAX_CTX=0) pour le décodage spéculatif.",
        },
        {
          title: "--exact-prefill (Jamais --fast-prefill)",
          badge: "GARDE G5 UPSTREAM",
          accent: "emerald" as const,
          desc: "Upstream a prouvé que --fast-prefill altère les sorties après reprise RAM et ajoute +0,65 Go de fuite vision.",
        },
        {
          title: "COPY16 retiré · Marge 1 024 Mio",
          badge: "STABILITÉ",
          accent: "amber" as const,
          desc: "Reste sur l'anneau validé à 7 brouillons / 16 lignes QSA avec fraction 0,95 et réserve VRAM de 1 024 Mio.",
        },
        {
          title: "--max-num-seqs 4 sur OCuLink",
          badge: "ZÉRO SATURATION",
          accent: "cyan" as const,
          desc: "Plafonne le décodage simultané pour absorber 15 agents de code sans saturer le bus PCIe Gen3 x4.",
        },
      ],
    },
    s5: {
      title: "Patch Entrypoint Minimal (~65 lignes)",
      subtitle: "Surcouche propre sur l'image officielle r2.4 sans forker les noyaux natifs",
      codeHeader: "release/container_entrypoint.py  (résumé du patch)",
      items: [
        {
          num: "01",
          title: "Reconnaissance iGPU Strix Halo",
          code: 'STRIX_HALO_PCI_ID = "0x1002:0x1586"',
          desc: "Reconnaît explicitement la Radeon 8060S à côté de la R9700 pour valider les vérifications au démarrage.",
          accent: "cyan" as const,
        },
        {
          num: "02",
          title: "--extend-cache + --vision combinés",
          code: "Gardes G5 · SEATS_PC=8 · COPY16 INTACTES",
          desc: "Autorise la pagination KV en RAM hôte avec la vision multimodale tout en gardant intactes les gardes upstream.",
          accent: "emerald" as const,
        },
        {
          num: "03",
          title: "Épinglage UUID ROCm + Attente OCuLink",
          code: "HIP_VISIBLE_DEVICES=GPU-<UUID-R9700>",
          desc: "Ne dépend jamais d'un index PCI volatil ; attend l'énumération du boîtier OCuLink au démarrage à froid.",
          accent: "crimson" as const,
        },
        {
          num: "04",
          title: "Clé API hors Git (chmod 600)",
          code: "EnvironmentFile=%h/.config/paiton-halo/api.env",
          desc: "Charge PAITON_API_KEY depuis un fichier local privé. Aucun secret dans l'image conteneur ni dans Git.",
          accent: "violet" as const,
        },
      ],
    },
    s6: {
      title: "Durcissement Linux & Systemd",
      subtitle: "Trois unités dédiées suppriment les blocages HSA, baisses de fréquence et le swap iGPU",
      units: [
        {
          name: "r9700-compute.service",
          role: "PROFIL DPM COMPUTE",
          accent: "crimson" as const,
          lines: [
            "power_dpm_force_performance_level = manual",
            "pp_power_profile_mode = 5  # COMPUTE",
          ],
          desc: "Verrouille la R9700 sur les fréquences de calcul dès le boot, supprimant la latence de montée en charge.",
        },
        {
          name: "paiton-hsa-watch.service",
          role: "WATCHDOG BLOCAGE HSA",
          accent: "amber" as const,
          lines: [
            "journalctl --user -fu paiton-halo",
            "détection : HSA_STATUS_ERROR | Queue error",
            "action : systemctl --user restart paiton-halo",
          ],
          desc: "Indispensable : lors d'une erreur HSA silencieuse, /health continue de répondre 200 OK alors que l'inférence gèle.",
        },
        {
          name: "qwen4-igpu.container",
          role: "CGROUP V2 ZÉRO SWAP",
          accent: "cyan" as const,
          lines: [
            "MemorySwapMax=0",
            "MemoryLow=16G",
            "PodmanArgs=--ulimit memlock=-1:-1",
          ],
          desc: "Ramène le VmSwap Vulkan 8060S de 7,5 Go à 0 ko sans dupliquer le modèle GGUF de 34 Go via --mlock.",
        },
      ],
    },
    s7: {
      title: "Télémétrie Réelle & Preuves d'Exactitude",
      subtitle: "Mesures sous 15 agents de codage + matrice verify_correctness.py",
      leftTitle: "Avant vs Après (15 agents simultanés)",
      bars: [
        { label: "Préemptions", before: "6 574", after: "0", beforePct: 100, afterPct: 2, badge: "-100 %" },
        { label: "Latence moy. E2E", before: "143,2s", after: "19,9s", beforePct: 100, afterPct: 14, badge: "-86 %" },
        { label: "VRAM Arène Clés", before: "2 809 Mio", after: "703 Mio", beforePct: 100, afterPct: 25, badge: "-75 %" },
        { label: "VmSwap iGPU", before: "7,5 Go", after: "0 ko", beforePct: 100, afterPct: 2, badge: "0 SWAP" },
      ],
      rightTitle: "verify_correctness.py (6/6 validés)",
      checks: [
        { test: "Reprise 138K RAM hôte (sans réflexion)", result: "Identique au bit près · 1,66s · 66 blocs" },
        { test: "Reprise 138K RAM hôte (réflexion)", result: "Identique au bit près · 1,87s · 66 blocs" },
        { test: "Calculs Math & Python", result: "4 / 4 exacts avec --thinking on" },
        { test: "Prompt 103K sous 7 décodeurs", result: "TTFT 15,36s · Aucune famine" },
        { test: "Vision multimodale 2 PNG", result: "PASS avec et sans réflexion" },
        { test: "Cohabitation R9700 + 8060S", result: "46 Go MemAvailable · 3,33 Go VRAM libre" },
      ],
    },
    s8: {
      title: "Déploiement en 4 Commandes",
      subtitle: "Open source (Apache-2.0) · Basé sur Eliovp-BV/paiton-vllm-plugin r2.4",
      termTitle: "bash — installation rapide paiton-halo",
      steps: [
        { comment: "# 1. Cloner le dépôt", cmd: "git clone https://github.com/bacarndiaye/paiton-halo.git && cd paiton-halo" },
        { comment: "# 2. Enregistrer la clé API hors Git (dossier 0700 / fichier 0600)", cmd: "umask 077 && mkdir -p ~/.config/paiton-halo && echo 'PAITON_API_KEY=sk-...' > ~/.config/paiton-halo/api.env" },
        { comment: "# 3. Construire le conteneur et installer systemd", cmd: "./scripts/deploy.sh --uuid GPU-<VOTRE-UUID-ROCM-R9700>" },
        { comment: "# 4. Vérifier la reprise exacte depuis la RAM hôte", cmd: "./bench/verify_correctness.py --src /chemin/vers/votre/code" },
      ],
      repoUrl: "github.com/bacarndiaye/paiton-halo",
      docsUrl: "bacarndiaye.github.io/paiton-halo",
      license: "Apache-2.0 · Crédit complet à ElioVP Paiton r2.4, vLLM, ROCm & llama.cpp",
    },
  },
} as const;
