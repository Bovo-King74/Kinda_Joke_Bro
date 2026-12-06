"""Rigenera in locale le battute di Leati dai tre vocali e dai copioni italiani."""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path

import mlx.core as mx
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

ROOT = Path(__file__).resolve().parents[2]
RATE = 24000
MODEL = "mlx-community/Qwen3-TTS-12Hz-0.6B-Base-4bit"
# Frammenti con parole complete, usati insieme per tutte le battute.
REFERENCES = [
    ("15.00.28", 4.06, 6.03, "Per toglierti qualsiasi dubbio."),
    ("16.55.31", 12.32, 14.22, "Puoi stare sicuro, stare tranquillo."),
    ("16.55.39", 2.16, 5.34, "Ma sta un po’ a te vedere cosa fare."),
]


def script():
    def content(path):
        return json.loads((ROOT / "content" / path).read_text())

    story = content("dialogues/it/story.json")
    lines = {k: story[k]["text"] for k in ("intro", "leati", "revelation", "ending")}
    lines.update(content("audio.json")["guide"])
    for quest in content("quests.json"):
        for n, line in enumerate(quest["hint"], 1):
            lines[f'{quest["id"]}-{n}'] = line
    return lines


def conditioning(directory):
    chunks = []
    for stamp, start, end, _ in REFERENCES:
        path = directory / f"WhatsApp Audio 2026-07-16 at {stamp}.opus"
        raw = subprocess.check_output([
            "ffmpeg", "-v", "error", "-ss", str(start), "-t", str(end-start),
            "-i", path, "-af", "highpass=f=65", "-ac", "1", "-ar", str(RATE),
            "-f", "f32le", "-",
        ])
        chunk = np.frombuffer(raw, dtype="<f4").copy()
        fade = np.linspace(0, 1, 120)
        chunk[:len(fade)] *= fade
        chunk[-len(fade):] *= fade[::-1]
        chunks.extend([chunk, np.zeros(3000, dtype=np.float32)])
    return np.concatenate(chunks[:-1]), " ".join(entry[3] for entry in REFERENCES)


def spoken_text(line):
    replacements = {
        "KJB": "cappa gei bi", "JB": "gei bi", "HorcRox": "orcròcs",
        "___": "spazio vuoto", "S T A I": "esse di Savona, ti di Torino, a di Ancona, i di Imola",
        "CHILL": "cil. Ci di Como, acca, i di Imola e due elle", "BALDI": "Baldi. Bi, a, elle, di, i",
        "un quadro, un libro, una pentola": "un quadro. Un libro. Una pentola",
        "2–1–12–4–9 con A=1": "due, uno, dodici, quattro, nove, con A uguale a uno",
    }
    for written, spoken in replacements.items():
        line = line.replace(written, spoken)
    return line


def record(args):
    lines = script()
    model = load_model(args.model)
    reference, transcript = conditioning(args.reference)
    args.output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output) as tmp:
        tmp = Path(tmp)
        prompt = tmp / "prompt.wav"
        sf.write(prompt, reference, RATE)
        for key in args.clips or lines:
            line = spoken_text(lines[key])
            seed = int.from_bytes(hashlib.sha256(key.encode()).digest()[:4], "big")
            mx.random.seed((seed + args.seed_offset) % 2**32)
            # Lunghe sequenze possono ripetere l'ultima frase o saltare una voce di un elenco.
            segments = re.split(r"(?<=[.!?])\s+", line) if key in {"intro", "revelation"} else [line]
            chunks = []
            for segment in segments:
                if chunks:
                    chunks.append(np.zeros(RATE // 4, dtype=np.float32))
                chunks.extend(np.asarray(result.audio).flatten() for result in model.generate(
                    text=segment, lang_code="italian", ref_audio=str(prompt),
                    ref_text=transcript, temperature=.7, max_tokens=max(120, len(segment)*2),
                ))
            sf.write(tmp / "raw.wav", np.concatenate(chunks), RATE)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp / "raw.wav",
                            "-af", "highpass=f=55,loudnorm=I=-18:TP=-2:LRA=7",
                            "-ar", str(RATE), "-ac", "1", tmp / "master.wav"], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp / "master.wav",
                            "-c:a", "libvorbis", "-q:a", "5", tmp / "master.ogg"], check=True)
            for ext in ("wav", "ogg"):
                (tmp / f"master.{ext}").replace(args.output / f"{key}.{ext}")
            print(f"{key}  {sum(map(len, chunks))/RATE:.2f} s", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", default=MODEL)
    parser.add_argument("--reference", type=Path, default=ROOT / "reference/audio-originali")
    parser.add_argument("--output", type=Path, default=ROOT / "public/assets/audio/voice/leati")
    parser.add_argument("--seed-offset", type=int, default=0)
    parser.add_argument("clips", nargs="*", choices=None, metavar="ID")
    record(parser.parse_args())
