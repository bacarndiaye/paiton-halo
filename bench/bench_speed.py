#!/usr/bin/env python3
"""Total generation speed at 1, 2 and 4 requests at once: new code vs rewriting a file (median of --reps runs)."""

import argparse
import concurrent.futures
import os
import statistics
import time

from bench_code import SAMPLE_GO, call_stream, detect_model, fetch_metrics

DRAFTED = "vllm:spec_decode_num_draft_tokens_total"
ACCEPTED = "vllm:spec_decode_num_accepted_tokens_total"

SOURCE = "\n".join(f"// Section {i}\n{SAMPLE_GO.replace('Invoice', f'Invoice{i}')}" for i in range(1, 5))
WORKLOADS = {
    "new": [
        f"Write a complete production-ready Go package: {topic}. Include unit tests. Output only Go code."
        for topic in (
            "LRU cache with TTL",
            "HTTP token bucket rate limiter middleware",
            "CSV invoice importer with validation",
            "worker pool with retries and backoff",
            "sliding-window circuit breaker with metrics",
            "bounded priority queue with context cancellation",
            "SQL migration runner with advisory locks",
            "idempotency key HTTP middleware with TTL store",
        )
    ],
    "edit": [
        f"Here is a Go file:\n```go\n{SOURCE}\n```\n"
        f"Rewrite the whole file, renaming the field {rename} everywhere. Output only the full Go code."
        for rename in (
            "CompanyID to TenantID",
            "Description to Label",
            "Currency to CurrencyCode",
            "DueAt to DeadlineAt",
            "TaxRate to VATRate",
            "InvoiceNumber to DocumentRef",
            "Quantity to Units",
            "UnitPrice to PriceCents",
        )
    ],
}


def run(url: str, key: str, prompts: list[str], model: str, reasoning_effort: str | None = None) -> tuple[float, float]:
    """Tokens per second over the wall clock (reading the prompt included) and % of drafted tokens accepted."""
    before = fetch_metrics(url)
    start = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(len(prompts)) as pool:
        answers = list(
            pool.map(
                lambda p: call_stream(
                    url,
                    key,
                    [{"role": "user", "content": p}],
                    1500,
                    model=model,
                    reasoning_effort=reasoning_effort,
                ),
                prompts,
            )
        )
    wall = time.perf_counter() - start
    after = fetch_metrics(url)
    drafted = after.get(DRAFTED, 0) - before.get(DRAFTED, 0)
    acc_pct = 100 * (after.get(ACCEPTED, 0) - before.get(ACCEPTED, 0)) / drafted if drafted > 0 else 0.0
    return sum(a["completion_tokens"] for a in answers) / wall, acc_pct


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--base-url", default="http://127.0.0.1:8000")
    ap.add_argument("--api-key", default=os.environ.get("PAITON_API_KEY") or os.environ.get("VLLM_API_KEY", ""))
    ap.add_argument("--model", default=None)
    ap.add_argument("--reasoning-effort", default="low")
    ap.add_argument("--reps", type=int, default=3)
    ap.add_argument("--concurrencies", default="1,2,4,8")
    args = ap.parse_args()
    concs = [int(x) for x in args.concurrencies.split(",") if x.strip()]
    model = args.model or detect_model(args.base_url, args.api_key)
    print(f"Benchmarking model={model} on {args.base_url}", flush=True)
    for name, prompts in WORKLOADS.items():
        for n in concs:
            runs = [run(args.base_url, args.api_key, prompts[:n], model, args.reasoning_effort) for _ in range(args.reps)]
            speeds = [r[0] for r in runs]
            print(
                f"{name:5} {n} at once: {statistics.median(speeds):7.1f} tok/s, "
                f"{statistics.median(r[1] for r in runs):5.1f} % drafts accepted, runs {[round(s) for s in speeds]}",
                flush=True,
            )


if __name__ == "__main__":
    main()
