# paiton-halo

**Presentation page:** [bacarndiaye.github.io/paiton-halo](https://bacarndiaye.github.io/paiton-halo/)

**Detailed explainer videos (1080p, 8 chapters):**

| English (6 min 09 s) | Français (5 min 09 s) |
| :---: | :---: |
| [![Watch paiton-halo walkthrough in English](docs/poster-en.jpg)](https://www.youtube.com/watch?v=ngh4bO3mEFI) | [![Voir la présentation paiton-halo en français](docs/poster-fr.jpg)](https://www.youtube.com/watch?v=byq1GkrYECQ) |
| [Watch on YouTube](https://www.youtube.com/watch?v=ngh4bO3mEFI) · [Download MP4](https://github.com/bacarndiaye/paiton-halo/releases/download/v1.0.0/paiton-halo-explainer-en.mp4) | [Voir sur YouTube](https://www.youtube.com/watch?v=byq1GkrYECQ) · [Télécharger MP4](https://github.com/bacarndiaye/paiton-halo/releases/download/v1.0.0/paiton-halo-explainer-fr.mp4) |

**Where 888 tok/s on one card comes from:** [English (3 min 10 s)](https://www.youtube.com/watch?v=rcMbw9fxGgA) · [Français (2 min 59 s)](https://www.youtube.com/watch?v=E_BDHf0bw3k) · MP4: [en](https://github.com/bacarndiaye/paiton-halo/releases/download/v1.1.0/paiton-halo-speed-en.mp4), [fr](https://github.com/bacarndiaye/paiton-halo/releases/download/v1.1.0/paiton-halo-speed-fr.mp4)

`paiton-halo` is a small, production-hardened overlay on top of [Eliovp-BV/paiton-vllm-plugin](https://github.com/Eliovp-BV/paiton-vllm-plugin) (`r2.4`) built specifically for dual-GPU **AMD Strix Halo + Radeon AI PRO R9700** Linux workstations (tested on a Minisforum MS-S1 MAX with Ryzen AI MAX+ 395, 128 GB unified LPDDR5X, Radeon 8060S iGPU, and an external Radeon AI PRO R9700 32 GB over OCuLink/PCIe Gen3 x4).

Stock Paiton assumes a single R9700 with no iGPU visible and blocks combining `--extend-cache` with `--vision`. On a Strix Halo host that also runs a second Vulkan inference worker on the 8060S iGPU, naive tuning runs straight into three failure modes: a 1,024-page kernel slowdown threshold in the KV pager, PCIe Gen3 x4 block thrashing under 10+ coding agents, and host RAM exhaustion that pushes the iGPU worker into swap.

`paiton-halo` fixes those issues in roughly 40 lines of Python and systemd configuration while keeping every upstream exactness guard intact.

## Target hardware

- **Host:** Minisforum MS-S1 MAX (or any AMD Strix Halo Ryzen AI MAX+ 395 / 128 GB unified RAM box on Linux)
- **Primary GPU (Paiton, port 8000):** AMD Radeon AI PRO R9700 (`gfx1201`, 32 GB GDDR6, PCI `1002:7551`)
- **Secondary GPU (optional Vulkan worker, port 8001):** AMD Radeon 8060S iGPU (`gfx1151`, PCI `1002:1586`) running `llama.cpp` Vulkan

## What changes over upstream r2.4

1. **Dual-GPU ROCr compatibility:** `release/container_entrypoint.py` allows the Strix Halo iGPU (`0x1002:0x1586`) to stay visible for ROCr initialization while `ROCR_VISIBLE_DEVICES` pins vLLM to the R9700 by UUID.
2. **Vision + host RAM hibernation together:** enables `--extend-cache ram` alongside `--vision` (`kv_pager.py` already accounts for `VISION_RESERVE = 2 GiB`; only the entrypoint CLI blocked it).
3. **Host pool sized under the 1,024-page fast-kernel threshold (`--host-cache-gib 12`):** at 48 GiB, the combined pool spans 2,557 pages (`> 1024`), forcing slower general row kernels, burning 2,809 MiB of card VRAM on the keys arena, and starving host RAM. At 12 GiB, card + host stays at **969 pages (< 1,024)**, keys arena drops to **703 MiB**, and the R9700 recovers **+98 KV blocks (+32% on-card capacity)**.
4. **Bounded active concurrency (`--max-num-seqs 4`):** four 158K-token coding sessions fit inside the 407 on-card blocks (~833K tokens) without spilling active requests over PCIe Gen3 x4. Extra requests queue with zero KV cost instead of triggering preemption cascades.
5. **Draft Tree on `3bit-lowrefusal`:** enables `PAITON_Q4_TREE=1` and `PAITON_Q4_TREE_MAX_CTX=0` on the low-refusal 3-bit weights (same compiled `3bit` kernels, verified bit-identical on host-RAM resume with thinking both on and off; instant fallback via `Environment=PAITON_Q4_TREE=0`).
6. **Upstream safety guards preserved:** keeps `--exact-prefill` mandatory with `--extend-cache` (upstream G5 guard and avoids the documented +0.65 GiB `--fast-prefill` + `--vision` VRAM retention), drops `PAITON_Q4_COPY16` with prefix caching (7 drafts, 16-row QSA ring), keeps 1,024 MiB VRAM headroom, and reads `PAITON_API_KEY` from a `0600` environment file outside git.
7. **Operational hardening:** persistent R9700 `COMPUTE` DPM profile (`r9700-compute.service`), an HSA queue watchdog (`paiton-hsa-watch.service`, because `/health` continues returning HTTP 200 after a silent `HSA_STATUS_ERROR` hang), and a reference `qwen4-igpu.container` unit with cgroup v2 `MemorySwapMax=0` + `MemoryLow=16G`.

## Measured numbers on MS-S1 MAX (128 GB RAM + R9700 + 8060S Vulkan)

### Production switchover (under concurrent coding agents + live Vulkan iGPU worker)

| Metric | Naive 48 GiB + COPY16 + 8 seqs | paiton-halo (12 GiB + 7 drafts + 4 seqs) |
| --- | ---: | ---: |
| On-card R9700 KV blocks | 309 (~632K tok) | **407 (~833K tok, +32%)** |
| On-card keys arena | 2,809 MiB | **703 MiB (-75%)** |
| Total pool pages (`card + host`, fast threshold 1,024) | 2,557 (slow path) | **969 (< 1,024 fast path)** |
| QSA ring size | 32 rows (15 drafts) | **16 rows (7 drafts)** |
| R9700 free VRAM headroom | 1.12 to 1.59 GiB | **3.33 GiB** |
| Host `MemAvailable` (with Vulkan iGPU running) | 9.5 GiB | **46 GiB** |
| Vulkan iGPU worker `VmSwap` | 7.5 GiB | **0 kB** (`MemorySwapMax=0`) |
| Preemptions | 6,574 over 4,741 reqs (1.39/req) | **0** |
| Average E2E latency under multi-agent load | 143.2 s | **19.9 s** |

### Generation speed (`bench/bench_speed.py`, 22 December 2026)

Total tok/s over the wall clock, median of 3 runs, idle server, short prompts, up to 1,500 tokens per answer, `3bit-lowrefusal`, thinking off, temperature 0:

| Requests at once | New Go code | Rewriting a file (one field renamed) |
| ---: | ---: | ---: |
| 1 | 347 | **559** |
| 2 | **544** | **904** |
| 4 | **831** | **1,296** |
| Drafted tokens accepted | 46 to 51 % | 96 to 97 % |

Speed follows how predictable the text is: each check by the main model keeps the accepted draft tokens plus one of its own. The best 10 seconds in the production log so far: 116 checks/s x 7.64 tokens = 888 tok/s, with two requests. Such peaks are rare under real agents: 101 ten-second windows above 500 tok/s between 18 and 22 December.

```bash
python3 bench/bench_speed.py --base-url http://127.0.0.1:8000 --api-key "$PAITON_API_KEY"
```

### Correctness and host-RAM resume verification (`bench/verify_correctness.py`)

Tested on `3bit-lowrefusal` + Draft Tree + `--exact-prefill` + `--extend-cache ram` + `--vision` + `--thinking on`:

| Check | Result | Measured detail |
| --- | --- | --- |
| 138K Go corpus, 5 needles + first file (`thinking=False`) | **5/5 + file OK, bit-identical** | Cold `14.13 s` -> Card `1.09 s` -> Host RAM resume `1.66 s` (`135,168` tok = 98.0% hit, `66 in the host pool` in logs) |
| 138K Go corpus, 5 needles + first file (`thinking=True`) | **5/5 + file OK, bit-identical** | Cold `15.85 s` (`157` tok) -> Card `1.38 s` -> Host RAM resume `1.87 s` (`135,168` tok, same `157` tok) |
| Arithmetic and mental Python execution (`thinking=True`) | **4/4 single, 4/4 concurrent** | Exact outputs in 0.13 to 0.27 s |
| 103K prompt while 7 decoders run | **Needle exact, no starvation** | TTFT `15.36 s` (~1.3x solo), background decoders at 111 to 169 tok/s each |
| Multi-image vision (2 PNGs after 1.5M tokens stress) | **Pass (`thinking=False` and `True`)** | `0.163 s` (no thinking) / `0.346 s` (with thinking) |

## Quick start

1. Find your R9700 ROCm UUID (so PCI bus renumbering on reboot cannot pick the iGPU):
   ```bash
   podman run --rm --device /dev/kfd --device /dev/dri --security-opt label=disable \
     ghcr.io/eliovp/paiton-vllm-plugin:qwen4-35b-a3b-rocm10-vllm029-20261214-r2.4 \
     python3 -c "import subprocess; print(subprocess.check_output(['amd-smi','list'], text=True))"
   ```
2. Create your API key file outside git:
   ```bash
   mkdir -p ~/.config/paiton-halo && chmod 700 ~/.config/paiton-halo
   printf 'PAITON_API_KEY=%s\n' "$(openssl rand -hex 24)" > ~/.config/paiton-halo/api.env
   chmod 600 ~/.config/paiton-halo/api.env
   ```
3. Clone, configure the Quadlet with your R9700 UUID, and deploy:
   ```bash
   git clone https://github.com/bacarndiaye/paiton-halo.git
   cd paiton-halo
   mkdir -p ~/.config/containers/systemd
   cp systemd/paiton-halo.container ~/.config/containers/systemd/paiton.container
   # Edit ~/.config/containers/systemd/paiton.container to set ROCR_VISIBLE_DEVICES and PublishPort
   ./scripts/deploy.sh
   ```
4. Verify correctness (including forced host-RAM hibernation resume):
   ```bash
   set -a && source ~/.config/paiton-halo/api.env && set +a
   python3 bench/verify_correctness.py --api-key "$PAITON_API_KEY" --src /path/to/any/go/repo
   ```

## Muse-Glimmer-1.5-30B overlay (`glimmer-r1.1`)

`paiton-halo` also includes a Strix Halo + R9700 overlay for Meta's dense 30B multimodal model **Muse-Glimmer-1.5-30B** (`ghcr.io/eliovp/paiton-vllm-plugin:muse-glimmer-1.5-30b-rocm10-vllm033-20261225-r1.1`, 4-bit or 3-bit + DFlash-2 drafter):

- **Files:** `Containerfile.glimmer`, `release/glimmer/container_entrypoint.py`, `systemd/paiton-halo-glimmer.container`, `scripts/deploy-glimmer.sh`.
- **Dual-GPU ROCr compatibility:** `check_gpu()` ignores the Strix Halo 8060S iGPU (`0x1002:0x1586`) and returns only the R9700 (`0x1002:0x7551`) to `card_fit()`, keeping `ROCR_VISIBLE_DEVICES` UUID pinning immune to `/dev/dri/renderD*` renumbering across reboots.
- **`PAITON_API_KEY` + `VLLM_API_KEY`:** accepts either env var from the `0600` env file, plus optional `--gpu-memory-utilization` override.
- **No host RAM KV pool needed:** Muse Glimmer's hybrid sliding-window architecture (39 local 2K layers + 13 full-context layers) keeps the full KV cache on the R9700 (~4 GiB host RAM vs 40+ GiB with Qwen4 extend-cache).
- **Bounded concurrency (`--max-num-seqs 4`):** keeps the DFlash-2 drafter at full 15 drafts/step, captures only 4 CUDA graph sizes (`[16, 32, 48, 64]`), cuts warm-up to 8 s, and raises 4-bit + `--vision` on-card KV cache from 595,295 to **675,596 tokens** (`2.58x` 262K contexts) with zero preemptions.

Measured on MS-S1 MAX (R9700 32 GB, `--weights 4bit --vision --metrics --max-num-seqs 4`, `reasoning_effort=low`, `bench/bench_speed.py`):

| Requests at once | New Go code | Rewriting a file |
| ---: | ---: | ---: |
| 1 | **189.0 tok/s** (33.0% drafts) | **402.7 tok/s** (89.5% drafts) |
| 2 | **371.5 tok/s** (35.6% drafts) | **788.4 tok/s** (87.0% drafts) |
| 4 | **575.7 tok/s** (33.8% drafts) | **1,152.8 tok/s** (82.5% drafts) |

## Hardware constraints worth knowing

- On external OCuLink docks wired through a chipset PCIe Gen3 x4 port (~3.1 GB/s), keep `--max-num-seqs 4` and `--host-cache-gib 12` (or `10` if your boot log ever prints `above 1024`). Moving the R9700 to a direct CPU Gen4 x4 slot doubles host-pool resume speed, though it is a physical change.
- Paiton's native `.so` kernels in the upstream image target `gfx1201` (RDNA 4) only. To use the Strix Halo 8060S (`gfx1151`) at the same time, run a separate Vulkan engine (`systemd/qwen4-igpu.container`) with its own cache and cgroup `MemorySwapMax=0`.

## Credits and license

Built on [Eliovp-BV/paiton-vllm-plugin](https://github.com/Eliovp-BV/paiton-vllm-plugin) (`Apache-2.0`), vLLM, AMD ROCm, and llama.cpp. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
