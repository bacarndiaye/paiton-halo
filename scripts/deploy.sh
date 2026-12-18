#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMAGE_TAG="${IMAGE_TAG:-localhost/paiton-halo:r2.4}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:8000/health}"
QUADLET_SRC="${QUADLET_SRC:-${HOME}/.config/containers/systemd/paiton.container}"

echo "=== 1. Building ${IMAGE_TAG} ==="
podman build -f "${REPO_ROOT}/Containerfile" -t "${IMAGE_TAG}" "${REPO_ROOT}"

echo "=== 2. Installing R9700 COMPUTE DPM profile ==="
sudo install -m 0755 "${REPO_ROOT}/scripts/set-r9700-compute.sh" /usr/local/bin/set-r9700-compute.sh
sudo install -m 0644 "${REPO_ROOT}/systemd/r9700-compute.service" /etc/systemd/system/r9700-compute.service
sudo systemctl daemon-reload
sudo systemctl enable --now r9700-compute.service

echo "=== 3. Checking ~/.config/paiton-halo/api.env ==="
if [ ! -f "${HOME}/.config/paiton-halo/api.env" ]; then
    echo "ERROR: ${HOME}/.config/paiton-halo/api.env is missing." >&2
    echo "Create it with: mkdir -p ~/.config/paiton-halo && printf 'PAITON_API_KEY=your-secret\n' > ~/.config/paiton-halo/api.env && chmod 600 ~/.config/paiton-halo/api.env" >&2
    exit 1
fi

echo "=== 4. Installing HSA watchdog ==="
mkdir -p "${HOME}/.config/containers/systemd" "${HOME}/.config/systemd/user"
install -m 0644 "${REPO_ROOT}/systemd/paiton-hsa-watch.service" "${HOME}/.config/systemd/user/paiton-hsa-watch.service"

if [ ! -f "${QUADLET_SRC}" ]; then
    echo "No existing ${QUADLET_SRC} found. Copy systemd/paiton-halo.container, set your R9700 ROCm UUID, and rerun." >&2
    exit 1
fi

if grep -q "GPU-<YOUR-R9700-ROCM-UUID>" "${QUADLET_SRC}"; then
    echo "ERROR: Replace GPU-<YOUR-R9700-ROCM-UUID> in ${QUADLET_SRC} before starting." >&2
    exit 1
fi

echo "=== 5. Reloading systemd and restarting paiton.service ==="
systemctl --user daemon-reload
systemctl --user enable --now paiton-hsa-watch.service
systemctl --user restart paiton.service

echo "=== 6. Waiting for ${HEALTH_URL} ==="
for i in $(seq 1 180); do
    if curl -sf "${HEALTH_URL}" >/dev/null 2>&1; then
        echo "paiton.service healthy after $((i * 2))s."
        exit 0
    fi
    if ! systemctl --user is-active --quiet paiton.service; then
        echo "ERROR: paiton.service failed!" >&2
        journalctl --user -u paiton.service -n 60 --no-pager >&2
        exit 1
    fi
    sleep 2
done

echo "ERROR: timed out waiting for ${HEALTH_URL}" >&2
exit 1
