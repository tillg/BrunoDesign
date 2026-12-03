#!/usr/bin/env python3
"""Render every test line directly with Qwen3-TTS VoiceDesign (voice from a text description).

VoiceDesign re-rolls the voice on every call, so each line is rendered with the same random seed
to keep Bruno's voice as stable as possible across lines and languages.

Run with the mlx-audio tool environment:
  ~/.local/share/uv/tools/mlx-audio/bin/python voice/design.py 1 2 3     # seeds to try
"""
import sys, tempfile
from pathlib import Path

import mlx.core as mx
import numpy as np
import scipy.io.wavfile as wavfile
from mlx_audio.tts.utils import load_model

sys.path.insert(0, str(Path(__file__).parent))
from render import LINES, OUT, QWEN_LANG, REF_INSTRUCT, register, to_mp3

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16"


def main(seeds):
    model = load_model(MODEL)
    for seed in seeds:
        key = f"design-seed{seed}"
        for lang, lines in LINES.items():
            for name, text in lines.items():
                mx.random.seed(seed)
                audio = np.concatenate([np.array(r.audio) for r in model.generate(
                    text=text, instruct=REF_INSTRUCT, lang_code=QWEN_LANG[lang])])
                with tempfile.TemporaryDirectory() as tmp:
                    wav = Path(tmp) / "a.wav"
                    wavfile.write(wav, model.sample_rate, audio.astype(np.float32))
                    to_mp3(wav, OUT / key / f"{lang}-{name}.mp3")
                print("done", key, lang, name, flush=True)
        register(key, f"Qwen3-TTS VoiceDesign direct, seed {seed} (no cloning)")


if __name__ == "__main__":
    main([int(s) for s in sys.argv[1:]] or [1])
