"""python3 gen_audio_private.py NN ...: voices the Listening scripts in private/NN.txt into private/audio/*.mp3 (Kokoro, see README).
Mock 1 is free: it is read from 01.txt instead, and its recordings are then copied to assets/audio/mock/. ONLY=1,2 limits the parts."""
import sys, os, re, hashlib, numpy as np, soundfile as sf, subprocess, parse, onnxruntime as ort
from kokoro_onnx import Kokoro
H = os.path.dirname(os.path.abspath(__file__)); KD = os.environ.get('KOKORO_DIR', H + '/kokoro'); out = H + '/private/audio/'
os.makedirs(out, exist_ok=True)
so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get('THREADS', '2'))
k = Kokoro.from_session(ort.InferenceSession(KD + '/kokoro-v1.0.onnx', so, providers=['CPUExecutionProvider']), KD + '/voices-v1.0.bin')
for num in sys.argv[1:]:
    *_, scripts = parse.build(int(num), f'{H}/{"" if int(num) == 1 else "private/"}{int(num):02d}.txt')
    for key, t in scripts.items():
        if os.environ.get('ONLY') and key[-1] not in os.environ['ONLY']: continue
        sig = hashlib.sha256(repr(t).encode()).hexdigest(); sf_ = out + key + '.sig'
        if os.path.exists(sf_) and open(sf_).read() == sig and os.path.exists(out + key + '.mp3'): continue
        parts, sr = [], 24000
        for who, text in t['lines']:
            if who == 'PAUSE': parts.append(np.zeros(int(sr * text), dtype=np.float32)); continue
            v = 'bm_daniel' if who == 'N' else t['voices'][who]
            a, sr = k.create(text, voice=v, speed=0.97 if who == 'N' else t['speed'], lang='en-us' if v[0] == 'a' else 'en-gb')
            a = np.asarray(a, dtype=np.float32).squeeze()
            rms = np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2)); a = np.clip(a * (0.09 / rms), -0.98, 0.98)   # level the voices
            parts += [a, np.zeros(int(sr * (0.9 if who == 'N' else 0.35)), dtype=np.float32)]
        wav = out + key + '.wav'; sf.write(wav, np.concatenate(parts), sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16', '-ac', '1', '-ar', '24000', '-b:a', '40k', out + key + '.mp3'], check=True)
        os.remove(wav); open(sf_, 'w').write(sig)
        print(key, round(sum(map(len, parts)) / sr), 's', flush=True)
