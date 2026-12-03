#!/usr/bin/env python3
"""Clone the test lines from the chosen long references (voice/ref-long/) with Qwen3-TTS Base.

  ~/.local/share/uv/tools/mlx-audio/bin/python voice/clone_long.py de4 en4 en1
"""
import json, sys, tempfile
from pathlib import Path

import numpy as np
import scipy.io.wavfile as wavfile
from mlx_audio.tts.utils import load_model

sys.path.insert(0, str(Path(__file__).parent))
from render import HERE, LINES, OUT, QWEN_LANG, to_mp3
from design_refs import LONG_TEXT

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
TEMP = 0.6


def main(picks):
    model = load_model(MODEL)
    idx_path = OUT / "index.json"
    for pick in picks:
        lang, seed = pick[:2], pick[2:]
        key = f"clone-long-{pick}"
        ref = str(HERE / "ref-long" / f"{lang}-seed{seed}.wav")
        for name, text in LINES[lang].items():
            audio = np.concatenate([np.array(r.audio) for r in model.generate(
                text=text, ref_audio=ref, ref_text=LONG_TEXT[lang], lang_code=QWEN_LANG[lang], temperature=TEMP)])
            with tempfile.TemporaryDirectory() as tmp:
                wav = Path(tmp) / "a.wav"
                wavfile.write(wav, model.sample_rate, audio.astype(np.float32))
                to_mp3(wav, OUT / key / f"{lang}-{name}.mp3")
            print("done", key, name, flush=True)
        idx = json.loads(idx_path.read_text())
        # newest picks first on the page; only the cloned language is shown
        idx["voices"] = {key: f"★ Clone of {lang.upper()} long seed {seed} (temperature {TEMP})",
                         **{k: v for k, v in idx["voices"].items() if k != key}}
        idx.setdefault("voice_langs", {})[key] = [lang]
        idx_path.write_text(json.dumps(idx, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(sys.argv[1:])
