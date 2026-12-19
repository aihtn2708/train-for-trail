"""Generate the site's voice instructions with VieNeu-TTS.

Usage (from the repository root):
    pip install vieneu
    node voice/make_scripts.js                      # refresh voice/scripts.json from src/content.js
    python voice/gen_voice.py                       # all missing clips, both languages
    python voice/gen_voice.py --only goblet --force # redo one exercise
    python voice/gen_voice.py --list-voices

Needs ffmpeg on PATH for MP3 output (falls back to WAV without it).
The first run downloads the VieNeu-TTS v3 Turbo model from Hugging Face.
Writes public/audio/vi/<id>.mp3 and public/audio/en/<id>.mp3; existing files are skipped.
"""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
CODEC_REPO = 'OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX'


def chunks(text, limit=170):
    """Split into sentence groups short enough for one inference call."""
    parts = [p.strip() for p in re.split(r'(?<=[.!?])\s+', text) if p.strip()]
    out, cur = [], ''
    for p in parts:
        while len(p) > limit:  # very long sentence: cut at a comma
            cut = p.rfind(',', 0, limit)
            cut = cut if cut > 40 else limit
            out.append(p[:cut + 1].strip()); p = p[cut + 1:].strip()
        if cur and len(cur) + 1 + len(p) > limit:
            out.append(cur); cur = p
        else:
            cur = f'{cur} {p}'.strip()
    if cur:
        out.append(cur)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--scripts', default=str(HERE / 'scripts.json'))
    ap.add_argument('--out', default=str(HERE.parent / 'public' / 'audio'))
    ap.add_argument('--lang', choices=['vi', 'en', 'both'], default='both')
    ap.add_argument('--voice-vi', default='Mỹ Duyên')
    ap.add_argument('--voice-en', default='Adam')
    ap.add_argument('--only', help='comma-separated clip ids, e.g. goblet,cue-rest')
    ap.add_argument('--force', action='store_true', help='overwrite existing files')
    ap.add_argument('--list-voices', action='store_true')
    ap.add_argument('--speed-en', type=float, default=0.88, help='English playback speed (pitch kept), 1 = unchanged')
    ap.add_argument('--speed-vi', type=float, default=1.0, help='Vietnamese playback speed (pitch kept)')
    ap.add_argument('--step-pause', type=float, default=0.9, help='seconds of silence between steps')
    ap.add_argument('--temperature', type=float, default=0.65)
    ap.add_argument('--model-dir', default=str(HERE.parent / 'vieneu-model'), help='where the model files are kept')
    a = ap.parse_args()

    from vieneu import Vieneu
    from huggingface_hub import snapshot_download
    # Download the ONNX graphs as plain files (not cache symlinks): newer ONNX Runtime
    # refuses external weight files that resolve outside the model folder.
    mdir = Path(a.model_dir)
    snapshot_download('pnnbao-ump/VieNeu-TTS-v3-Turbo', allow_patterns=['config.json', 'onnx_update/*', '*.json'], local_dir=str(mdir))
    from vieneu._v3_turbo_engine import onnx_runtime_lite as orl
    codec = snapshot_download(CODEC_REPO, local_dir=str(mdir / 'codec'))
    _init = orl.OnnxV3LiteEngine.__init__
    def _patched(self, *args, **kw):
        kw.setdefault('codec_dir', codec)
        _init(self, *args, **kw)
    orl.OnnxV3LiteEngine.__init__ = _patched
    tts = Vieneu(onnx_dir=str(mdir / 'onnx_update'))  # v3 Turbo on CPU through ONNX Runtime
    if a.list_voices:
        for v in tts.list_preset_voices():
            print(v)
        return

    scripts = json.loads(Path(a.scripts).read_text(encoding='utf-8'))
    only = set(a.only.split(',')) if a.only else None
    use_mp3 = shutil.which('ffmpeg') is not None
    if not use_mp3:
        print('ffmpeg not found: writing WAV files (bigger). Install ffmpeg for MP3.', file=sys.stderr)
    sr = getattr(tts, 'sample_rate', 48000)
    gap = np.zeros(int(sr * 0.28), dtype=np.float32)
    pause = np.zeros(int(sr * a.step_pause), dtype=np.float32)
    marker = re.compile(r'(?=(?:Step (?:one|two|three|four)|Một|Hai|Ba|Bốn)\. )')

    import soundfile as sf
    todo = [(k, t) for k, t in scripts.items()
            if (a.lang == 'both' or k.startswith(a.lang + '/')) and (not only or k.split('/')[1] in only)]
    for n, (key, text) in enumerate(todo, 1):
        lang, cid = key.split('/')
        dest = Path(a.out) / lang / (cid + ('.mp3' if use_mp3 else '.wav'))
        if dest.exists() and not a.force:
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        voice = a.voice_vi if lang == 'vi' else a.voice_en
        print(f'[{n}/{len(todo)}] {key}', flush=True)
        pieces = []
        for step in [x.strip() for x in marker.split(text) if x.strip()]:
            for c in chunks(step):
                wav = np.asarray(tts.infer(c, voice=voice, temperature=a.temperature), dtype=np.float32).reshape(-1)
                pieces += [wav, gap]
            pieces[-1] = pause
        audio = np.concatenate(pieces[:-1])
        peak = float(np.max(np.abs(audio))) or 1.0
        audio = (audio / peak * 0.9).astype(np.float32)
        if use_mp3:
            tmp = dest.with_suffix('.tmp.wav')
            sf.write(str(tmp), audio, sr)
            speed = a.speed_en if lang == 'en' else a.speed_vi
            filt = ['-af', f'atempo={speed}'] if abs(speed - 1) > 1e-3 else []
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp), *filt, '-ac', '1', '-ar', '24000',
                            '-b:a', '64k', str(dest)], check=True)
            tmp.unlink()
        else:
            sf.write(str(dest), audio, sr)
    print('Done:', a.out)


if __name__ == '__main__':
    main()
