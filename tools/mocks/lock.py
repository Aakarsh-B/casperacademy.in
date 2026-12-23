"""The passcode-protected mock tests (Mock 2 onwards). This repository is public, so their questions, answers and
recordings are only ever committed encrypted; the readable copies live in private/ (gitignored).

  python3 lock.py unlock PASSCODE    recreate private/ (sources, figures, recordings) from the encrypted files
  python3 lock.py build              build and encrypt every private/NN.txt whose four recordings exist
  python3 lock.py passcode NEW-CODE  change the passcode (then commit content/mocks-locked.json)
  python3 lock.py newkey             forget the content key, so that the next build re-encrypts everything

How it works: a random 32-byte content key encrypts every file (AES-256-GCM, 12-byte IV first). The content key is
itself encrypted with a key derived from the passcode (PBKDF2-SHA256) and stored in content/mocks-locked.json.
assets/js/mock-test.js does the reverse in the browser."""
import sys, os, re, io, json, glob, hmac, base64, hashlib, tarfile, subprocess
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(H + '/../..'); PV = H + '/private'
META = ROOT + '/content/mocks-locked.json'; OUT = ROOT + '/assets/mocks/'; VAULT = H + '/private.enc'
ITER = 600000
b64 = lambda b: base64.b64encode(b).decode()
norm = lambda c: re.sub(r'[^A-Z0-9]', '', c.upper())
def derive(code, salt, it): return PBKDF2HMAC(hashes.SHA256(), 32, salt, it).derive(norm(code).encode())
def enc(k, data): iv = os.urandom(12); return iv + AESGCM(k).encrypt(iv, data, None)
def dec(k, blob): return AESGCM(k).decrypt(blob[:12], blob[12:], None)
def wrap(k, code):
    assert len(norm(code)) >= 8, 'use at least 8 letters and numbers'
    salt, iv = os.urandom(16), os.urandom(12)
    return {'salt': b64(salt), 'iter': ITER, 'iv': b64(iv), 'key': b64(AESGCM(derive(code, salt, ITER)).encrypt(iv, k, None))}
def meta(): return json.load(open(META)) if os.path.exists(META) else {'wrap': None, 'mocks': []}
def save_meta(m): json.dump(m, open(META, 'w'), ensure_ascii=False, indent=1); open(META, 'a').write('\n')
def key():
    p = PV + '/content.key'
    if not os.path.exists(p):
        os.makedirs(PV, exist_ok=True); open(p, 'w').write(os.urandom(32).hex()); os.chmod(p, 0o600)
    return bytes.fromhex(open(p).read().strip())
def put(k, name, data):
    """Encrypt to assets/mocks/NAME.HASH.bin. The hash depends on the content (keyed, so it reveals nothing): unchanged files keep their address."""
    fn = f"{name}.{hmac.new(k, data, hashlib.sha256).hexdigest()[:12]}.bin"
    if not os.path.exists(OUT + fn): open(OUT + fn, 'wb').write(enc(k, data))
    return fn
def dur(f): return round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])), 1)

def check_mock(m):
    for sk in ('listening', 'reading'):
        nums = []
        for p in m['sections'][sk]['parts']:
            for g in p['groups']:
                a, b = g['q']; rng = list(range(a, b + 1)); nums += rng
                if g['type'] in ('gap', 'gapselect'):
                    assert sorted(int(x) for x in re.findall(r'\[\[(\d+)\]\]', g['html'])) == rng and sorted(map(int, g['answers'])) == rng, (m['id'], sk, rng)
                elif g['type'] == 'multi': assert len(g['answer']) == len(rng)
                else: assert [i['n'] for i in g['items']] == rng, (m['id'], sk, rng)
                plain = [g.get('text', '')] + [x for i in g.get('items', []) for x in [i['text']] + i.get('options', [])] + (g.get('options') or [])
                assert not any('<' in x or '**' in x for x in plain), (m['id'], sk, rng, 'HTML in plain text')
        assert nums == list(range(1, 41)), (m['id'], sk, nums)

def build():
    sys.path[:0] = [H, PV]; import parse, figures
    k = key(); os.makedirs(OUT, exist_ok=True); keep, old, mocks = set(), meta(), []
    fig = lambda n: 'data:image/svg+xml;base64,' + b64(figures.FIGS[n].encode())
    def figs(o):
        if isinstance(o, dict): return {str(a): figs(b) for a, b in o.items()}
        if isinstance(o, list): return [figs(x) for x in o]
        return fig(o[4:]) if isinstance(o, str) and o.startswith('FIG:') else o
    for f in sorted(glob.glob(PV + '/[0-9][0-9].txt')):
        n = int(os.path.basename(f)[:2]); mp3 = [f'{PV}/audio/listening-{n}-part-{p}.mp3' for p in range(1, 5)]
        parse.problems.clear(); lis, ra, rg, wa, wg, scripts = parse.build(n, f)
        assert not parse.problems, (n, parse.problems)
        stale = [p for p, (kk, t) in zip(mp3, scripts.items()) if not os.path.exists(p) or not os.path.exists(p[:-3] + 'sig') or open(p[:-3] + 'sig').read() != hashlib.sha256(repr(t).encode()).hexdigest()]
        if stale: print('skipped', n, '- run gen_audio_private.py first:', [os.path.basename(s) for s in stale]); continue
        for p, a in zip(lis['parts'], mp3):
            fn = put(k, os.path.basename(a)[:-4], open(a, 'rb').read()); keep.add(fn)
            p['audio_bin'] = '/assets/mocks/' + fn; p['duration'] = dur(a); p.pop('audio', None)
        for kind, module, r, w in (('academic', 'Academic', ra, wa), ('general', 'General Training', rg, wg)):
            m = figs({'id': f'{kind}-{n}', 'name': f'{module} Mock Test {n}', 'module': module, 'free': False, 'sections': {'listening': lis, 'reading': r, 'writing': w}})
            check_mock(m); fn = put(k, m['id'], json.dumps(m, ensure_ascii=False, sort_keys=True).encode()); keep.add(fn)
            mocks.append({'id': m['id'], 'n': n, 'name': m['name'], 'module': module, 'file': '/assets/mocks/' + fn})
    for f in os.listdir(OUT):
        if f not in keep: os.remove(OUT + f)
    code = PV + '/passcode.txt'
    if not old['wrap'] or not os.path.exists(PV + '/wrapped') or open(PV + '/wrapped').read() != old['wrap']['iv'] + k.hex():
        old['wrap'] = wrap(k, open(code).read()); open(PV + '/wrapped', 'w').write(old['wrap']['iv'] + k.hex())
    save_meta({'wrap': old['wrap'], 'mocks': sorted(mocks, key=lambda m: (m['module'], m['n']))})
    src = sorted(glob.glob(PV + '/[0-9][0-9].txt')) + [PV + '/figures.py']; sig = hmac.new(k, b''.join(open(s, 'rb').read() for s in src), hashlib.sha256).hexdigest()
    if not os.path.exists(VAULT) or not os.path.exists(PV + '/vault.sig') or open(PV + '/vault.sig').read() != sig:
        buf = io.BytesIO()
        with tarfile.open(fileobj=buf, mode='w:gz') as t:
            for s in src: t.add(s, os.path.basename(s))
        open(VAULT, 'wb').write(enc(k, buf.getvalue())); open(PV + '/vault.sig', 'w').write(sig)
    print(len(mocks), 'mocks,', len(keep), 'files,', round(sum(os.path.getsize(OUT + f) for f in keep) / 1e6, 1), 'MB')

def unlock(code):
    m = meta(); w = m['wrap']; d = base64.b64decode
    k = AESGCM(derive(code, d(w['salt']), w['iter'])).decrypt(d(w['iv']), d(w['key']), None)
    os.makedirs(PV + '/audio', exist_ok=True); open(PV + '/content.key', 'w').write(k.hex()); os.chmod(PV + '/content.key', 0o600)
    open(PV + '/passcode.txt', 'w').write(code); open(PV + '/wrapped', 'w').write(w['iv'] + k.hex())
    with tarfile.open(fileobj=io.BytesIO(dec(k, open(VAULT, 'rb').read()))) as t: t.extractall(PV, filter='data')
    sys.path[:0] = [H]; import parse
    for f in sorted(glob.glob(OUT + 'listening-*.bin')): open(f"{PV}/audio/{os.path.basename(f).split('.')[0]}.mp3", 'wb').write(dec(k, open(f, 'rb').read()))
    for f in glob.glob(PV + '/[0-9][0-9].txt'):   # the recordings match these scripts, so mark them as up to date
        for name, t in parse.build(int(os.path.basename(f)[:2]), f)[-1].items(): open(f'{PV}/audio/{name}.sig', 'w').write(hashlib.sha256(repr(t).encode()).hexdigest())
    print('private/ is ready')

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'build': build()
    elif cmd == 'unlock': unlock(sys.argv[2])
    elif cmd == 'passcode':
        k = key(); m = meta(); m['wrap'] = wrap(k, sys.argv[2]); save_meta(m)
        open(PV + '/passcode.txt', 'w').write(sys.argv[2]); open(PV + '/wrapped', 'w').write(m['wrap']['iv'] + k.hex()); print('passcode changed')
    elif cmd == 'newkey': os.path.exists(PV + '/content.key') and os.remove(PV + '/content.key'); print('now run: build')
    else: print(__doc__)
