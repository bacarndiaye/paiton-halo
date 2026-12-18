FROM ghcr.io/eliovp/paiton-vllm-plugin:qwen4-35b-a3b-rocm10-vllm029-20261214-r2.4

LABEL org.opencontainers.image.title="paiton-halo: Qwen4-35B-A3B for AMD Strix Halo + Radeon AI PRO R9700" \
      org.opencontainers.image.description="Production-hardened Paiton overlay for Strix Halo (128 GB unified RAM) + R9700 dual-GPU workstations" \
      org.opencontainers.image.source="https://github.com/bacarndiaye/paiton-halo" \
      org.opencontainers.image.licenses="Apache-2.0"

COPY release/container_entrypoint.py /opt/paiton/release/container_entrypoint.py
COPY release/engine-profile.json /opt/paiton/release/engine-profile.json
