"""python3 check.py [NN ...]: parse sources and report answer-key problems, balance and lengths."""
import sys, os, glob, re, collections, parse
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'private')
for f in [os.path.dirname(D) + '/01.txt'] + sorted(glob.glob(D + '/[0-9][0-9].txt')):
    num = int(os.path.basename(f)[:2])
    if len(sys.argv) > 1 and str(num) not in sys.argv[1:]: continue
    parse.problems.clear()
    l, ra, rg, wa, wg, sc = parse.build(num, f)
    c = lambda t: len(re.sub('<[^>]+>', '', t).split())
    print(num, 'script words', [sum(c(t) for w, t in s['lines'] if w not in ('PAUSE', 'N')) for s in sc.values()],
      'AC', [sum(c(x[1]) for x in p['passage']['paras']) for p in ra['parts']], 'GT', [sum(c(x[1]) for q in ('passage', 'passage2') if q in p for x in p[q]['paras']) for p in rg['parts']])
    for nm, sec in (('L', l), ('RA', ra), ('RG', rg)):
        mc = collections.Counter(i['answer'] for p in sec['parts'] for g in p['groups'] if g['type'] == 'mcq' for i in g['items'])
        tf = collections.Counter(i['answer'] for p in sec['parts'] for g in p['groups'] if g['type'] == 'choice' for i in g['items'])
        print('  ', nm, dict(sorted(mc.items())), dict(tf))
    for p in parse.problems: print('   !!', p)
