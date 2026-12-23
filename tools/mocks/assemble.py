"""python3 assemble.py: builds the free Mock 1 (content/mocks/academic-1.json and general-1.json) from 01.txt.
REV: raise it whenever questions change, so that a half-finished older attempt saved in a browser is not reopened with the new
questions. AUDIO: change it whenever the recordings change (browsers keep /assets for 30 days)."""
import json, os, parse, lock
H = os.path.dirname(os.path.abspath(__file__)); ROOT = lock.ROOT
REV, AUDIO = 2, 'v2'
FIG = {'FIG:map1': '/assets/img/mock/listening-1-map.svg', 'FIG:academic-1-task-1': '/assets/img/mock/academic-1-task-1.svg'}
def fix(o):
    if isinstance(o, dict): return {str(k): fix(v) for k, v in o.items()}
    if isinstance(o, list): return [fix(v) for v in o]
    return FIG.get(o, o) if isinstance(o, str) else o
lis, ra, rg, wa, wg, _ = parse.build(1, H + '/01.txt')
assert not parse.problems, parse.problems
for i, p in enumerate(lis['parts'], 1):
    p['audio'] = f'/assets/audio/mock/listening-1-part-{i}-{AUDIO}.mp3'; p['duration'] = lock.dur(ROOT + p['audio'])
for mid, module, r, w in (('academic-1', 'Academic', ra, wa), ('general-1', 'General Training', rg, wg)):
    m = fix({'id': mid, 'rev': REV, 'name': module + ' Mock Test 1', 'module': module, 'free': True, 'sections': {'listening': lis, 'reading': r, 'writing': w}})
    lock.check_mock(m); json.dump(m, open(f'{ROOT}/content/mocks/{mid}.json', 'w'), ensure_ascii=False, indent=1); print(mid, 'ok')
