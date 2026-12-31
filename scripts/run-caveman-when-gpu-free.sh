#!/usr/bin/env bash
# Run the caveman benchmark when the local model endpoint is up.
#
# The caveman claims need a live LLM. On this box the model is a vLLM container
# on 127.0.0.1:18020. If the endpoint is down, this script starts a text-only
# instance with a smaller GPU budget when about 22 GB of the card is free.
# It never stops or changes other GPU processes.
#
# Usage: bash scripts/run-caveman-when-gpu-free.sh
set -euo pipefail
cd "$(dirname "$0")/.."

ENDPOINT="${SKILLCLAIM_MODEL_URL:-http://127.0.0.1:18020}"
Q4_DIR="${QWEN4_DIR:-/home/joe/hyperqwen/qwen4}"
CONTAINER="${QWEN4_CONTAINER:-qwen4-caveman}"

healthy() { [ "$(curl -s -m 3 -o /dev/null -w '%{http_code}' "$ENDPOINT/health" || true)" = "200" ]; }

if ! healthy; then
  free_mib="$(nvidia-smi --query-gpu=memory.free --format=csv,noheader,nounits | head -1 | tr -d ' ')"
  if [ "${free_mib:-0}" -lt 20000 ]; then
    echo "Local model is down and only ${free_mib:-?} MiB of GPU memory is free (need about 20000 MiB)."
    echo "The caveman voice claims still have no verdict. Try again when the sweeps are done."
    exit 1
  fi
  echo "Local model is down; GPU has ${free_mib} MiB free. Starting a text-only qwen4 on ${ENDPOINT} ..."
  if ! docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER"; then
    : # nothing to reuse
  else
    docker rm -f "$CONTAINER" >/dev/null
  fi
  docker run -d --name "$CONTAINER" --gpus all --ipc host --init --env-file "$Q4_DIR/.env" \
    -e VISION=0 -e MML=16384 -e KVM=400000000 \
    -v "${MODELS_DIR:-/home/joe/hyperqwen/models}:/models" \
    -v qwen4_qwen4-cache:/cache \
    -p 127.0.0.1:18020:18020 \
    ghcr.io/syv-ai/hyperqwen-qwen4@sha256:a13f7bb8df3486838e518b0f722dbdad406ae06ddacf1d1a78156fac7c665750 \
    serve --gpu-memory-utilization 0.92 >/dev/null
  for _ in $(seq 1 60); do
    healthy && break
    sleep 5
  done
fi

if ! healthy; then
  echo "Local model did not become healthy. The caveman voice claims still have no verdict."
  exit 1
fi

if [ -z "${VLLM_API_KEY:-}" ] && [ -f "$Q4_DIR/.env" ]; then
  VLLM_API_KEY="$(grep '^VLLM_API_KEY=' "$Q4_DIR/.env" | cut -d= -f2-)"
  export VLLM_API_KEY
fi

node dist/cli.js benchmark caveman
node dist/cli.js verify results/caveman-openai.json
