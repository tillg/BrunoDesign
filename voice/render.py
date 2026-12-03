#!/usr/bin/env python3
"""Render the Bruno listening test: the same lines in DE/EN/FR from several voices.

Usage:
  python3 voice/render.py mac          # macOS `say` baselines (as used in cardxchange)
  python3 voice/render.py refs         # list the VoiceDesign reference clips (voice/ref/) on the page
  python3 voice/render.py qwen-refs    # Qwen3-TTS Base, cloned from each reference clip
  python3 voice/render.py qwen REF.wav "REF TEXT"   # Qwen3-TTS Base, cloned from any clip

Output: voice/samples/<voice>/<lang>-<line>.mp3, listed in voice/samples/index.json for voice/index.html.
"""
import json, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "samples"

LINES = {
    "de": {
        "intro": "Hallo, ich bin Bruno, der Bergbär. Lass uns diesen Pfad gemeinsam gehen, Schritt für Schritt.",
        "excited": "Wow, schau mal, ein Gipfel! Von hier oben sieht man, wie alles zusammenhängt.",
    },
    "en": {
        "intro": "Hi, I'm Bruno, the mountain bear. Let's climb this trail together, one step at a time.",
        "excited": "Wow, look, a summit! From up here you can see how everything fits together.",
    },
    "fr": {
        "intro": "Salut, je suis Bruno, l'ours des montagnes. Grimpons ce sentier ensemble, pas à pas.",
        "excited": "Waouh, regarde, un sommet ! D'ici, on voit comment tout s'assemble.",
    },
}
QWEN_LANG = {"de": "german", "en": "english", "fr": "french"}

# macOS baselines: the cardxchange default (Samantha) plus the standard voice per language,
# and one male voice that exists in all three languages.
MAC_VOICES = {
    "mac-standard": {"label": "macOS standard (Samantha / Anna / Thomas, as in cardxchange)",
                     "de": "Anna", "en": "Samantha", "fr": "Thomas"},
    "mac-rocko": {"label": "macOS Rocko (male, same voice in all three)",
                  "de": "Rocko (German (Germany))", "en": "Rocko (English (US))", "fr": "Rocko (French (France))"},
}


def to_mp3(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ac", "1", "-b:a", "128k", str(dst)], check=True)


def register(key, label):
    idx_path = OUT / "index.json"
    idx = json.loads(idx_path.read_text()) if idx_path.exists() else {"lines": LINES, "voices": {}}
    idx["lines"] = LINES
    idx["voices"][key] = label
    idx_path.write_text(json.dumps(idx, ensure_ascii=False, indent=2))


def render_mac():
    for key, v in MAC_VOICES.items():
        for lang, lines in LINES.items():
            for name, text in lines.items():
                with tempfile.TemporaryDirectory() as tmp:
                    aiff = Path(tmp) / "a.aiff"
                    subprocess.run(["say", "-v", v[lang], "-o", str(aiff), text], check=True)
                    to_mp3(aiff, OUT / key / f"{lang}-{name}.mp3")
        register(key, v["label"])
        print("done", key)


REF_TEXT = "Hallo, ich bin Bruno, der Bergbär. Ich wandere gern über die Berge, und heute erkläre ich dir Schritt für Schritt, wie alles zusammenhängt."
REF_INSTRUCT = ("A warm, friendly, calm adult male voice with a slightly low, soft and slightly husky timbre, like a kind cartoon "
                "mountain bear. Relaxed, steady pace, a gentle smile in the voice, very clear articulation.")


def register_refs():
    """Convert the VoiceDesign reference candidates (voice/ref/*.wav) to mp3 and list them for the page."""
    idx_path = OUT / "index.json"
    idx = json.loads(idx_path.read_text())
    idx["refs"] = []
    for i, wav in enumerate(sorted((HERE / "ref").glob("bruno_design_*.wav")), 1):
        to_mp3(wav, OUT / "ref" / f"ref{i}.mp3")
        idx["refs"].append({"label": f"Reference {i}", "file": f"samples/ref/ref{i}.mp3", "text": REF_TEXT})
    idx["ref_instruct"] = REF_INSTRUCT
    idx_path.write_text(json.dumps(idx, ensure_ascii=False, indent=2))


def render_qwen(ref_audio, ref_text, key="qwen3-clone", label="Qwen3-TTS 1.7B, cloned from the Bruno reference",
                model="mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"):
    for lang, lines in LINES.items():
        for name, text in lines.items():
            with tempfile.TemporaryDirectory() as tmp:
                subprocess.run(["mlx_audio.tts.generate", "--model", model, "--text", text, "--lang_code", QWEN_LANG[lang],
                                "--ref_audio", ref_audio, "--ref_text", ref_text,
                                "--output_path", tmp, "--file_prefix", "s", "--audio_format", "wav"], check=True)
                wav = sorted(Path(tmp).glob("*.wav"))[0]
                to_mp3(wav, OUT / key / f"{lang}-{name}.mp3")
            print("done", key, lang, name)
    register(key, label)


if __name__ == "__main__":
    if sys.argv[1] == "mac":
        render_mac()
    elif sys.argv[1] == "refs":
        register_refs()
    elif sys.argv[1] == "qwen":
        render_qwen(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == "qwen-refs":
        for i, wav in enumerate(sorted((HERE / "ref").glob("bruno_design_*.wav")), 1):
            render_qwen(str(wav), REF_TEXT, f"qwen3-ref{i}", f"Qwen3-TTS 1.7B, cloned from reference {i}")
