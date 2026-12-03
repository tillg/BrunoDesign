#!/usr/bin/env python3
"""Design long Bruno reference clips (about 20 s) with Qwen3-TTS VoiceDesign, one per seed and language.

  ~/.local/share/uv/tools/mlx-audio/bin/python voice/design_refs.py 1 2 3 4 5

Output: voice/ref-long/<lang>-seed<N>.wav (kept as the clone source) plus an mp3 on the listening page.
"""
import json, sys, tempfile
from pathlib import Path

import mlx.core as mx
import numpy as np
import scipy.io.wavfile as wavfile
from mlx_audio.tts.utils import load_model

sys.path.insert(0, str(Path(__file__).parent))
from render import HERE, OUT, QWEN_LANG, REF_INSTRUCT, to_mp3

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16"
LONG_TEXT = {
    "de": ("Hallo, ich bin Bruno, der Bergbär. Heute nehme ich dich mit auf eine kleine Wanderung. "
           "Siehst du den Pfad dort oben? Er sieht steil aus, aber keine Sorge: Wir gehen ganz in Ruhe, Schritt für Schritt. "
           "Und wenn wir oben sind, wirst du staunen, wie klar plötzlich alles aussieht. Also, schnapp dir deinen Rucksack. Los geht's!"),
    "en": ("Hi, I'm Bruno, the mountain bear. Today I'm taking you on a little hike. "
           "Do you see the trail up there? It looks steep, but don't worry: we'll take it easy, one step at a time. "
           "And when we reach the top, you'll be amazed how clear everything suddenly looks. So grab your backpack. Let's go!"),
}


def main(seeds):
    model = load_model(MODEL)
    refs = []
    for lang, text in LONG_TEXT.items():
        for seed in seeds:
            mx.random.seed(seed)
            audio = np.concatenate([np.array(r.audio) for r in model.generate(
                text=text, instruct=REF_INSTRUCT, lang_code=QWEN_LANG[lang])])
            wav = HERE / "ref-long" / f"{lang}-seed{seed}.wav"
            wav.parent.mkdir(exist_ok=True)
            wavfile.write(wav, model.sample_rate, audio.astype(np.float32))
            to_mp3(wav, OUT / "ref-long" / f"{lang}-seed{seed}.mp3")
            refs.append({"label": f"{lang.upper()} long, seed {seed}", "file": f"samples/ref-long/{lang}-seed{seed}.mp3",
                         "wav": str(wav.relative_to(HERE.parent)), "text": text})
            print("done", lang, seed, f"{len(audio) / model.sample_rate:.1f}s", flush=True)
    idx_path = OUT / "index.json"
    idx = json.loads(idx_path.read_text())
    idx["refs_long"] = refs
    idx_path.write_text(json.dumps(idx, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main([int(s) for s in sys.argv[1:]] or [1, 2, 3, 4, 5])
