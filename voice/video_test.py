#!/usr/bin/env python3
"""Bruno reads a real video script: the narration of the cardXchange card exchange video (parts 1-4).

  ~/.local/share/uv/tools/mlx-audio/bin/python voice/video_test.py

Each line is cloned on its own (as a video clip would be) and joined with a short pause.
Output: voice/samples/video/<voice>-<lang>.mp3, listed as idx["video"] for voice/index.html.
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
import scipy.io.wavfile as wavfile
from mlx_audio.tts.utils import load_model

sys.path.insert(0, str(Path(__file__).parent))
from render import HERE, OUT, QWEN_LANG, to_mp3
from design_refs import LONG_TEXT

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
TEMP, PAUSE = 0.6, 0.7
STORIES = Path.home() / "git/cardxchange/docs/videos"
EN = [m for i in range(1, 5) for m in re.findall(r"^\| “([^”]+)”", (STORIES / f"card-exchange-{i}.md").read_text(), re.M)]
DE = [
    "Anna möchte Ben ihre Karte geben. In den Einstellungen wählt sie, welche Felder ihres Kontakts auf die Karte kommen.",
    "Meine Karte zeigen zeigt genau, was Ben bekommt. Code zeigen erzeugt einen QR-Code für eine Person. Er gilt vierundzwanzig Stunden.",
    "Ben scannt den Code mit der Kamera seines iPhones.",
    "Auf Bens iPhone zeigt cardXchange Annas Karte. Ben fügt sie als neuen Kontakt hinzu.",
    "Dann fragt cardXchange, ob Bens eigene Karte an Anna zurückgeht. Er sieht seine Karte und tippt auf Senden.",
    "Anna ist jetzt in Bens Kontakten. Ihre Karte zeigt den cardXchange-Link in beide Richtungen.",
    "Zurück auf Annas iPhone: Bens Karte ist zurückgekommen. Sie wartet oben in ihrer Liste.",
    "Anna tippt darauf und fügt Ben als neuen Kontakt hinzu.",
    "Ab jetzt bekommt jeder die Änderungen an der Karte des anderen.",
    "Später ändert Anna ihre Telefonnummer und ihren Job. Bens iPhone zeigt eine Kartenaktualisierung.",
    "Jeder alte Wert ist durchgestrichen, der neue steht darunter. Ben hakt die Änderungen an, die in seinen Kontakt kommen.",
    "Kontakt aktualisieren schreibt sie. Nichts ändert sich ohne Bens Entscheidung.",
]
assert len(EN) == len(DE) == 12, len(EN)
SCRIPT = {"de": DE, "en": EN}
BRUNO = {"de": "de-seed4", "en": "en-seed4"}
MAC = {"de": "Anna", "en": "Samantha"}


def write(lang, key, parts, sr):
    gap = np.zeros(int(sr * PAUSE), np.float32)
    audio = np.concatenate([x for p in parts for x in (p.astype(np.float32), gap)])
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "a.wav"
        wavfile.write(wav, sr, audio)
        to_mp3(wav, OUT / "video" / f"{key}-{lang}.mp3")
    print("done", key, lang, f"{len(audio) / sr:.0f}s", flush=True)


def mac(lang, text):
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "a.wav"
        subprocess.run(["say", "-v", MAC[lang], "-o", str(wav), "--data-format=LEF32@24000", text], check=True)
        return wavfile.read(wav)[1]


def main():
    model = load_model(MODEL)
    for lang, lines in SCRIPT.items():
        ref = str(HERE / "ref-long" / f"{BRUNO[lang]}.wav")
        write(lang, "bruno", [np.concatenate([np.array(r.audio) for r in model.generate(
            text=t, ref_audio=ref, ref_text=LONG_TEXT[lang], lang_code=QWEN_LANG[lang], temperature=TEMP)]) for t in lines],
            model.sample_rate)
        write(lang, "mac", [mac(lang, t) for t in lines], 24000)
    idx_path = OUT / "index.json"
    idx = json.loads(idx_path.read_text())
    idx["video"] = {"title": "cardXchange: card exchange video, parts 1–4", "script": SCRIPT,
                    "voices": {"bruno": "Bruno (clone of long seed 4)", "mac": "macOS today (Anna / Samantha)"}}
    idx_path.write_text(json.dumps(idx, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
