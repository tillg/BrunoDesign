#!/Users/tgartner/.local/share/uv/tools/mlx-audio/bin/python
"""Bruno's voice as a drop-in for macOS `say`: Qwen3-TTS Base, cloned from the chosen long references.

  voice/say.py -l de -o out.wav "Hallo, ich bin Bruno."
  voice/say.py -l en -o out.mp3 -f narration.txt      # text from a file

Output format follows the extension (wav, mp3, aiff, m4a ...). One call renders one clip.
"""
import argparse, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
import scipy.io.wavfile as wavfile
from mlx_audio.tts.utils import load_model

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from design_refs import LONG_TEXT

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
REF = {"de": "de-seed4", "en": "en-seed4"}  # chosen by Till on 2026-12-03
LANG = {"de": "german", "en": "english"}
SPEED = 1.08  # tempo factor, pitch kept (ffmpeg atempo); 1.0 sounded a little slow to Till (2026-12-14)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("text", nargs="?")
    p.add_argument("-f", "--file")
    p.add_argument("-l", "--lang", choices=REF, required=True)
    p.add_argument("-o", "--output", required=True)
    a = p.parse_args()
    text = Path(a.file).read_text().strip() if a.file else a.text
    if not text:
        p.error("give a text or -f FILE")
    model = load_model(MODEL)
    audio = np.concatenate([np.array(r.audio) for r in model.generate(
        text=text, ref_audio=str(HERE / "ref-long" / f"{REF[a.lang]}.wav"), ref_text=LONG_TEXT[a.lang],
        lang_code=LANG[a.lang], temperature=0.6)]).astype(np.float32)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "a.wav"
        wavfile.write(wav, model.sample_rate, audio)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", f"atempo={SPEED}", a.output],
                       check=True)


if __name__ == "__main__":
    main()
