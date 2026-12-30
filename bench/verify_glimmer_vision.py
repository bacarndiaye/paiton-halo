#!/usr/bin/env python3
"""Verify Muse-Glimmer-1.5-30B fast-vision correctness, mixed text+vision concurrency, prefix cache, and tool calling."""

import argparse
import base64
import concurrent.futures
import json
import os
import struct
import time
import urllib.request
import zlib

from bench_code import SAMPLE_GO, call_stream, detect_model

# Minimal 5x7 bitmap font for crisp synthetic OCR test images (zero external deps).
FONT = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "B": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    "C": ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
    "D": ["11100", "10010", "10001", "10001", "10001", "10010", "11100"],
    "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    "F": ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    "G": ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
    "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    "I": ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
    "K": ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    "M": ["10001", "11011", "10101", "10001", "10001", "10001", "10001"],
    "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    "U": ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    "W": ["10001", "10001", "10001", "10001", "10101", "11011", "10001"],
    "X": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    "Y": ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
}


def make_text_png(lines: list[str], scale: int = 8, bg=(250, 250, 250), fg=(15, 23, 42)) -> str:
    """Render lines of uppercase ASCII into a base64 PNG data URL."""
    margin = 40
    max_cols = max(len(line) for line in lines)
    w = margin * 2 + max_cols * 6 * scale
    h = margin * 2 + len(lines) * 10 * scale
    buf = bytearray(bg * (w * h))
    for li, line in enumerate(lines):
        y0 = margin + li * 10 * scale
        for ci, ch in enumerate(line.upper()):
            glyph = FONT.get(ch, FONT[" "])
            x0 = margin + ci * 6 * scale
            for gy, row in enumerate(glyph):
                for gx, bit in enumerate(row):
                    if bit == "1":
                        for dy in range(scale):
                            py = y0 + gy * scale + dy
                            base = (py * w + x0 + gx * scale) * 3
                            for dx in range(scale):
                                idx = base + dx * 3
                                buf[idx : idx + 3] = bytes(fg)
    raw = bytearray()
    row_bytes = w * 3
    for y in range(h):
        raw.append(0)
        raw.extend(buf[y * row_bytes : (y + 1) * row_bytes])

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 6)) + chunk(b"IEND", b"")
    return "data:image/png;base64," + base64.b64encode(png).decode()


def chat(url: str, key: str, payload: dict) -> tuple[dict, float]:
    headers = {"Content-Type": "application/json"}
    if key:
        headers["Authorization"] = f"Bearer {key}"
    req = urllib.request.Request(f"{url}/v1/chat/completions", data=json.dumps(payload).encode(), headers=headers)
    t0 = time.perf_counter()
    with urllib.request.urlopen(req, timeout=300) as resp:
        data = json.loads(resp.read())
    return data, time.perf_counter() - t0


def test_vision_ocr(url: str, key: str, model: str) -> None:
    img1 = make_text_png(["INVOICE: INV-492817", "TOTAL: 845000 XOF", "STATUS: PAID"])
    img2 = make_text_png(["INVOICE: INV-492817", "TOTAL: 912300 XOF", "STATUS: PENDING"])

    # Single image OCR
    res, dt = chat(
        url,
        key,
        {
            "model": model,
            "reasoning_effort": "low",
            "temperature": 0.0,
            "max_tokens": 1024,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "image_url", "image_url": {"url": img1}},
                        {"type": "text", "text": "Read the exact invoice number, total amount, and status shown in this image."},
                    ],
                }
            ],
        },
    )
    txt = res["choices"][0]["message"]["content"] or ""
    assert "492817" in txt and "845000" in txt and "PAID" in txt.upper(), f"OCR mismatch: {txt!r}"
    print(f"[PASS] Single-image OCR ({dt:.2f}s): {txt.strip()[:120]}")

    # Two-image diff
    res2, dt2 = chat(
        url,
        key,
        {
            "model": model,
            "reasoning_effort": "low",
            "temperature": 0.0,
            "max_tokens": 1024,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "image_url", "image_url": {"url": img1}},
                        {"type": "image_url", "image_url": {"url": img2}},
                        {"type": "text", "text": "What changed between the first image and the second image? Give the exact numbers and status."},
                    ],
                }
            ],
        },
    )
    txt2 = res2["choices"][0]["message"]["content"] or ""
    assert "912300" in txt2 and "PENDING" in txt2.upper(), f"Multi-image diff mismatch: {txt2!r}"
    print(f"[PASS] Two-image diff ({dt2:.2f}s): {txt2.strip()[:120]}")


def test_mixed_concurrency(url: str, key: str, model: str) -> None:
    """Run 4 text coding requests + 2 image OCR requests simultaneously."""
    img_a = make_text_png(["ERROR CODE: E-7731", "PORT: 8089"])
    img_b = make_text_png(["BUILD TAG: R2-9042", "TESTS: 128 PASS"])

    def text_job(i: int):
        return call_stream(
            url,
            key,
            [{"role": "user", "content": f"Write a Go function Worker{i} with context cancellation and a unit test. Output Go code only."}],
            1000,
            model=model,
            reasoning_effort="low",
        )

    def img_job(img: str, expected: str):
        res, dt = chat(
            url,
            key,
            {
                "model": model,
                "reasoning_effort": "low",
                "temperature": 0.0,
                "max_tokens": 512,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {"type": "image_url", "image_url": {"url": img}},
                            {"type": "text", "text": "Transcribe every line of text in this image verbatim."},
                        ],
                    }
                ],
            },
        )
        txt = res["choices"][0]["message"]["content"] or ""
        assert expected in txt, f"Mixed-batch OCR failed ({expected} not in {txt!r})"
        return dt

    t0 = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        tfuts = [pool.submit(text_job, i) for i in range(4)]
        ifuts = [pool.submit(img_job, img_a, "7731"), pool.submit(img_job, img_b, "9042")]
        t_res = [f.result() for f in tfuts]
        i_res = [f.result() for f in ifuts]
    wall = time.perf_counter() - t0
    tot_tok = sum(r["completion_tokens"] for r in t_res)
    print(f"[PASS] Mixed concurrency (4 text + 2 vision in {wall:.2f}s): text={tot_tok/wall:.1f} tok/s, vision={i_res[0]:.2f}s/{i_res[1]:.2f}s")


def test_prefix_cache_long_session(url: str, key: str, model: str) -> None:
    """Simulate a ~28K-token coding session: cold prefill, then hot prefix-cache follow-up."""
    chunks = [f"// Module {i}\n{SAMPLE_GO.replace('Invoice', f'Invoice{i}')}\n" for i in range(1, 130)]
    chunks[60] += "\n// SECRET_NEEDLE_ALPHA = 739104\n"
    corpus = "\n".join(chunks)

    res_cold, dt_cold = chat(
        url,
        key,
        {
            "model": model,
            "reasoning_effort": "low",
            "temperature": 0.0,
            "max_tokens": 2048,
            "messages": [
                {"role": "system", "content": "You are a precise Go code assistant."},
                {"role": "user", "content": f"Codebase:\n{corpus}\n\nWhat is the value of SECRET_NEEDLE_ALPHA? Answer with the number only."},
            ],
        },
    )
    txt_cold = res_cold["choices"][0]["message"]["content"] or ""
    assert "739104" in txt_cold, f"Cold needle failed ({res_cold['choices'][0].get('finish_reason')}): {txt_cold!r}"
    ptok = res_cold["usage"]["prompt_tokens"]

    # Second turn reusing the exact same prefix
    res_hot, dt_hot = chat(
        url,
        key,
        {
            "model": model,
            "reasoning_effort": "low",
            "temperature": 0.0,
            "max_tokens": 2048,
            "messages": [
                {"role": "system", "content": "You are a precise Go code assistant."},
                {"role": "user", "content": f"Codebase:\n{corpus}\n\nWhat is the value of SECRET_NEEDLE_ALPHA? Answer with the number only."},
                {"role": "assistant", "content": txt_cold},
                {"role": "user", "content": "And which Module number contains SECRET_NEEDLE_ALPHA? Answer with the module number only."},
            ],
        },
    )
    txt_hot = res_hot["choices"][0]["message"]["content"] or ""
    cached = (res_hot.get("usage", {}).get("prompt_tokens_details") or {}).get("cached_tokens", 0)
    assert "61" in txt_hot, f"Hot follow-up needle failed ({res_hot['choices'][0].get('finish_reason')}): {txt_hot!r}"
    assert cached > ptok * 0.9, f"Expected prefix cache hit >90%, got {cached}/{ptok}"
    print(f"[PASS] Long-session prefix cache ({ptok} tok): cold={dt_cold:.2f}s -> hot={dt_hot:.2f}s ({cached}/{ptok} cached)")


def test_tool_calling(url: str, key: str, model: str) -> None:
    """Verify r2 tool-call schema type preservation (numeric string stays str)."""
    res, dt = chat(
        url,
        key,
        {
            "model": model,
            "reasoning_effort": "low",
            "temperature": 0.0,
            "max_tokens": 512,
            "tools": [
                {
                    "type": "function",
                    "function": {
                        "name": "read_ticket",
                        "description": "Read a support ticket by exact string code.",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "ticket_id": {"type": "string"},
                                "include_logs": {"type": "boolean"},
                                "limit": {"type": "integer"},
                            },
                            "required": ["ticket_id", "include_logs", "limit"],
                        },
                    },
                }
            ],
            "messages": [
                {"role": "user", "content": "Call read_ticket with ticket_id '00123', include_logs true, and limit 5."}
            ],
        },
    )
    msg = res["choices"][0]["message"]
    calls = msg.get("tool_calls") or []
    assert calls, f"No tool call returned: {msg!r}"
    args = json.loads(calls[0]["function"]["arguments"])
    assert args["ticket_id"] == "00123" and isinstance(args["ticket_id"], str), f"String type broken: {args!r}"
    assert args["include_logs"] is True and args["limit"] == 5, f"Args mismatch: {args!r}"
    print(f"[PASS] Tool calling type preservation ({dt:.2f}s): {args}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--base-url", default="http://127.0.0.1:8000")
    ap.add_argument("--api-key", default=os.environ.get("PAITON_API_KEY") or os.environ.get("VLLM_API_KEY", ""))
    ap.add_argument("--model", default=None)
    args = ap.parse_args()
    model = args.model or detect_model(args.base_url, args.api_key)
    print(f"Verifying {model} on {args.base_url}", flush=True)
    test_vision_ocr(args.base_url, args.api_key, model)
    test_tool_calling(args.base_url, args.api_key, model)
    test_prefix_cache_long_session(args.base_url, args.api_key, model)
    test_mixed_concurrency(args.base_url, args.api_key, model)
    print("ALL VERIFICATIONS PASSED.", flush=True)


if __name__ == "__main__":
    main()
