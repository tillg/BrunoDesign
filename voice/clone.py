#!/usr/bin/env python3
"""Clone Bruno from one reference clip with Qwen3-TTS Base, loading the model once.

  ~/.local/share/uv/tools/mlx-audio/bin/python voice/clone.py voice/ref/bruno_design_1_000.wav 0.6 0.3
  (the numbers are sampling temperatures to try; the model default is 0.9)
"""
import sys, tempfile
from pathlib import Path

import numpy as np
import scipy.io.wavfile as wavfile
from mlx_audio.tts.utils import load_model

sys.path.insert(0, str(Path(__file__).parent))
from render import LINES, OUT, QWEN_LANG, REF_TEXT, register, to_mp3

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"


def main(ref, temps):
    model = load_model(MODEL)
    for t in temps:
        key = f"clone-ref1-t{str(t).replace('.', '')}"
        for lang, lines in LINES.items():
            for name, text in lines.items():
                audio = np.concatenate([np.array(r.audio) for r in model.generate(
                    text=text, ref_audio=ref, ref_text=REF_TEXT, lang_code=QWEN_LANG[lang], temperature=t)])
                with tempfile.TemporaryDirectory() as tmp:
                    wav = Path(tmp) / "a.wav"
                    wavfile.write(wav, model.sample_rate, audio.astype(np.float32))
                    to_mp3(wav, OUT / key / f"{lang}-{name}.mp3")
                print("done", key, lang, name, flush=True)
        register(key, f"Qwen3-TTS clone of reference 1, temperature {t}")


if __name__ == "__main__":
    main(sys.argv[1], [float(s) for s in sys.argv[2:]] or [0.6])
