import json, copy
from listening1 import listening
from reading_ac1 import reading_ac
from reading_gt1 import reading_gt
from writing1 import writing_ac, writing_gt
def fix(o):
    # JSON keys must be strings
    if isinstance(o, dict): return {str(k): fix(v) for k, v in o.items()}
    if isinstance(o, list): return [fix(v) for v in o]
    return o
import os
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'content', 'mocks') + '/'
for mid, name, module, reading, writing in [
    ('academic-1', 'Academic Mock Test 1', 'Academic', reading_ac, writing_ac),
    ('general-1', 'General Training Mock Test 1', 'General Training', reading_gt, writing_gt)]:
    m = {'id': mid, 'name': name, 'module': module, 'free': True,
         'sections': {'listening': copy.deepcopy(listening), 'reading': reading, 'writing': writing}}
    json.dump(fix(m), open(out + mid + '.json', 'w'), ensure_ascii=False, indent=1)
# sanity: every question 1..40 appears exactly once per section
import re
for mid in ['academic-1', 'general-1']:
    m = json.load(open(out + mid + '.json'))
    for sk in ['listening', 'reading']:
        nums = []
        for p in m['sections'][sk]['parts']:
            for g in p['groups']:
                a, b = g['q']; rng = list(range(a, b + 1)); nums += rng
                if g['type'] in ('gap', 'gapselect'):
                    found = sorted(int(x) for x in re.findall(r'\[\[(\d+)\]\]', g['html']))
                    assert found == rng, (mid, sk, a, found)
                    assert sorted(map(int, g['answers'])) == rng
                elif g['type'] == 'multi':
                    assert len(g['answer']) == len(rng)
                else:
                    assert [it['n'] for it in g['items']] == rng, (mid, sk, a)
        assert nums == list(range(1, 41)), (mid, sk, nums)
    print(mid, 'ok')
