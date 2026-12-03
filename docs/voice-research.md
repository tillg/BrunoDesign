# Bruno's voice: local TTS on this Mac (DE / EN / FR)

Research snapshot from 2026-12-03 for an Apple M4 Max with 64 GB RAM and macOS 27. Nothing has been installed or listened to yet. Marks used below:
- (unverified): only from secondary sources.
- (inferred): our own conclusion, not stated by a source.

## Goal

One consistent, friendly "Bruno" voice in German, English and French for explainer videos. It is rendered offline, so speed does not matter. Quality and a license that allows video use come first.

## Shortlist

| # | Model | DE/EN/FR | Same voice in all 3 languages | License | Mac path | Size |
|---|---|---|---|---|---|---|
| A | **Qwen3-TTS 1.7B Base** | yes (10 languages) | clone from a ~3 s clip plus its transcript | **Apache-2.0** ✓ | MLX via mlx-audio | ~4.5 GB |
| B | **VoxCPM2** | yes (30 languages) | clone plus voice design, 48 kHz | **Apache-2.0** ✓ | listed in mlx-audio (exact repo ID still open) | ~2B params |
| C | **Higgs TTS 3 (4B)** | yes (100+ languages) | clone, inline emotion tokens; likely the most expressive | non-commercial, with a **Creator Use Grant** (requires the credit "Boson AI's Higgs Audio") | MLX bundle `aufklarer/Higgs-TTS-3-4B-MLX-bf16` | 9.3 GB |
| fallback | Chatterbox Multilingual V3 | yes (23 languages) | zero-shot clone, emotion slider | **MIT** ✓ | MPS, has a Mac example | 0.5B; archived since Aug 2026 |

## Ruled out or less suitable

- **Kokoro**: no German.
- **Higgs Audio v2**: no French.
- **Voxtral TTS**: CC BY-NC, no commercial use.
- **XTTS-v2**: Coqui non-commercial license; Coqui no longer exists.
- **Fish Audio Drama 3 / S2 Pro**: top quality, but the license is unclear or research-only. Drama 3 (35B MoE) probably does not fit in 64 GB unquantized (inferred).
- **CSM, Dia, Spark, OuteTTS, MeloTTS**: English only.
- **macOS voices (`say`, Siri, Personal Voice)**: no consistent character voice across languages. They are the "poor quality" baseline.
- Not checked: Orpheus, IndexTTS, CosyVoice, Kyutai, VibeVoice.

## Local vs. cloud

On the Artificial Analysis Speech Arena, the best open-weight models are about 60 Elo behind ElevenLabs v3 (third-party snapshots from May to September 2026; check live). The gap has become small. Qwen3-TTS, VoxCPM2 and Higgs v3 have no Elo listed there yet.

## Plan: listening test

1. Install mlx-audio (MIT):
   ```sh
   uv tool install --force mlx-audio --prerelease=allow
   ```
2. Create a "Bruno" reference clip, 5 to 10 s: warm, calm, slightly deep.
   - Option 1: speak it yourself.
   - Option 2: use the voice-design variant of Qwen3-TTS or VoxCPM2.
3. Use the same clip for A, B and C, and render these test sentences:
   - DE: „Hallo, ich bin Bruno, der Bergbär. Lass uns diesen Pfad gemeinsam gehen, Schritt für Schritt.“
   - EN: "Hi, I'm Bruno, the mountain bear. Let's climb this trail together, one step at a time."
   - FR: « Salut, je suis Bruno, l'ours des montagnes. Grimpons ce sentier ensemble, pas à pas. »
   - Expressive line: „Wow, schau mal, ein Gipfel!“ (and the same in EN and FR)
4. Compare the results on a local listening page (one player per model × language).

Example for A (command pattern from the mlx-audio README; check the `ref_text` and `lang_code` flags with `--help`):
```sh
mlx_audio.tts.generate --model mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16 \
  --text "Hallo, ich bin Bruno, der Bergbär." --ref_audio bruno_ref.wav
```

## Open points

- Cross-lingual accent: does a German clip carry over cleanly to French? Not benchmarked; the listening test decides.
- Read the Higgs license in full before using it in published videos.
- Disk: only about 56 GB free. A + B + C together need roughly 20 GB.

## Sources

- [mlx-audio](https://github.com/Blaizzy/mlx-audio)
- [Qwen3-TTS 1.7B Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base)
- [Qwen3-TTS MLX build](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16)
- [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2)
- [Higgs TTS 3 MLX](https://huggingface.co/aufklarer/Higgs-TTS-3-4B-MLX-bf16)
- [Chatterbox](https://github.com/resemble-ai/chatterbox)
- [Voxtral TTS](https://huggingface.co/mistralai/Voxtral-4B-TTS-2603)
- [XTTS-v2](https://huggingface.co/coqui/XTTS-v2)
- [Fish S2 Pro license](https://huggingface.co/fishaudio/s2-pro/blob/main/LICENSE.md)
- [Artificial Analysis open-weights leaderboard](https://artificialanalysis.ai/text-to-speech/leaderboard/open-weights)
