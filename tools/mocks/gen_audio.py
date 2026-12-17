import sys, os, numpy as np, soundfile as sf, subprocess
sys.path.insert(0, os.path.dirname(__file__))
from listening1 import audio_scripts
from kokoro_onnx import Kokoro
KD = os.environ.get('KOKORO_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kokoro'))  # kokoro-v1.0.onnx and voices-v1.0.bin
k = Kokoro(os.path.join(KD, 'kokoro-v1.0.onnx'), os.path.join(KD, 'voices-v1.0.bin'))
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'audio', 'mock') + '/'
for key, t in audio_scripts.items():
    if len(sys.argv) > 1 and key not in sys.argv[1:]: continue
    parts, sr = [], 24000
    for who, text in t['lines']:
        if who == 'PAUSE':
            parts.append(np.zeros(int(sr * text), dtype=np.float32)); continue
        a, sr = k.create(text, voice=t['voices'][who], speed=0.95 if who == 'N' else 1.0, lang='en-gb')
        parts.append(a.astype(np.float32)); parts.append(np.zeros(int(sr * (0.9 if who == 'N' else 0.45)), dtype=np.float32))
    audio = np.concatenate(parts)
    wav = out + key + '.wav'; sf.write(wav, audio, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16', '-ac', '1', '-ar', '44100', '-b:a', '64k', out + key + '.mp3'], check=True)
    os.remove(wav)
    print(key, round(len(audio) / sr), 's', flush=True)
