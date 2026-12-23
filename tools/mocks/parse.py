"""Reads a mock-test source file (private/NN.txt) into the JSON the exam page uses. Format: see README.md."""
import re, os
LIM = {'1': 'ONE WORD ONLY', '1N': 'ONE WORD AND/OR A NUMBER', '2': 'NO MORE THAN TWO WORDS',
       '2N': 'NO MORE THAN TWO WORDS AND/OR A NUMBER', '3': 'NO MORE THAN THREE WORDS'}
NUMW = 'zero one two three four five six seven eight nine ten'.split()
TF = {'tf': ['TRUE', 'FALSE', 'NOT GIVEN'], 'yn': ['YES', 'NO', 'NOT GIVEN']}
def smart(s):
    s = re.sub(r"(?<=[\w.,!?)%])'", '’', s); s = re.sub(r"'", '‘', s)
    s = re.sub(r'(^|[\s(\[—])"', r'\1“', s); return s.replace('"', '”')
def L(i): return chr(65 + i)
def b(s): return '<strong>%s</strong>' % s
problems = []

def groups(lines, start, where, sec, passage=None, gt=False):
    """where: 'the passage' wording used in instructions."""
    out, blocks, cur = [], [], None
    for ln in lines:
        ln = ln.strip()
        if not ln: continue
        if ln[0] == '@': cur = [ln, []]; blocks.append(cur)
        else: cur[1].append(ln)
    n = start
    listen = sec == 'L'
    for head, body in blocks:
        m = re.match(r'@(\w+)\s*(.*)$', head); typ, arg = m.groups()
        of = None
        if ' of=' in ' ' + arg:
            arg, of = (' ' + arg).split(' of=', 1); arg = arg.strip()
        src = of or where
        inst = None
        if body and body[0].startswith('! '): inst = body.pop(0)[2:]
        g = {}
        if typ == 'gap':
            lim, _, noun = arg.partition(' '); noun = noun or 'notes'
            ans, html, ul = {}, [], False
            def rep(mm):
                nonlocal n
                alts = [a.strip() for a in mm.group(1).split('/')]
                ans[n] = alts
                maxw = {'1': 1, '1N': 2, '2': 2, '2N': 3, '3': 3}[lim]
                if len(alts[0].split()) > maxw and not re.search(r'\d', alts[0]): problems.append(f'q{n} answer over limit: {alts[0]}')
                n += 1; return '[[%d]]' % (n - 1)
            first = n
            for ln in body:
                t = re.sub(r'\{([^}]+)\}', rep, smart_out(ln))
                t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
                if t.startswith('- '):
                    if not ul: html.append('<ul>'); ul = True
                    html.append('<li>' + t[2:] + '</li>'); continue
                if ul: html.append('</ul>'); ul = False
                html.append('<h4>%s</h4>' % t[2:] if t.startswith('# ') else '<h5>%s</h5>' % t[3:] if t.startswith('## ') else '<p>%s</p>' % t)
            if ul: html.append('</ul>')
            g = {'type': 'gap', 'html': ''.join(html), 'answers': ans}
            inst = inst or ('Complete the %s below. %s %s%s for each answer.' % (noun, 'Write' if listen else 'Choose', b(LIM[lim]), '' if listen else ' from ' + src))
        elif typ == 'bank':
            opts = [smart(x[2:]) for x in body if x.startswith('= ')]; txt = [x for x in body if not x.startswith('= ')]
            ans = {}; first = n
            def rep2(mm):
                nonlocal n
                ans[n] = mm.group(1); n += 1; return '[[%d]]' % (n - 1)
            html = ''.join(('<h4>%s</h4>' % x[2:]) if x.startswith('# ') else '<p>%s</p>' % re.sub(r'\{([A-Z])\}', rep2, smart(x)) for x in txt)
            assert all(ord(v) - 65 < len(opts) for v in ans.values())
            if len(set(ans.values())) != len(ans): problems.append(f'q{first} bank repeats a letter')
            g = {'type': 'gapselect', 'box_title': 'List of words', 'options': opts, 'html': html, 'answers': ans}
            inst = inst or 'Complete the summary using the list of words, %s, below.' % b('A–' + L(len(opts) - 1))
        elif typ == 'mcq':
            first = n; items = []
            for ln in body:
                if ln.startswith('? '): items.append({'n': n, 'text': smart(ln[2:]), 'options': []}); n += 1
                else:
                    it = items[-1]; assert ln[:2] in ('- ', '+ '), ln
                    if ln[0] == '+': assert 'answer' not in it, it; it['answer'] = L(len(it['options']))
                    it['options'].append(smart(ln[2:]))
            k = len(items[0]['options'])
            for it in items: assert 'answer' in it and len(it['options']) == k, it
            g = {'type': 'mcq', 'items': items}
            ls = [b(L(i)) for i in range(k)]
            inst = inst or 'Choose the correct letter, %s or %s.' % (', '.join(ls[:-1]), ls[-1])
        elif typ in TF:
            first = n; ch = TF[typ]; items = []
            for ln in body:
                items.append({'n': n, 'text': smart(ln[2:]), 'answer': ch['TFN'.index(ln[0])]}); assert ln[1] == ' '; n += 1
            g = {'type': 'choice', 'choices': ch, 'items': items}
            if typ == 'tf':
                inst = inst or f'Do the following statements agree with the information given in {src}? Choose<br>{b("TRUE")} if the statement agrees with the information<br>{b("FALSE")} if the statement contradicts the information<br>{b("NOT GIVEN")} if there is no information on this'
            else:
                inst = inst or f'Do the following statements agree with the claims of the writer in {src}? Choose<br>{b("YES")} if the statement agrees with the claims of the writer<br>{b("NO")} if the statement contradicts the claims of the writer<br>{b("NOT GIVEN")} if it is impossible to say what the writer thinks about this'
        elif typ == 'multi':
            first = n; opts = [ln for ln in body]
            ans = [L(i) for i, o in enumerate(opts) if o[0] == '+']; assert len(ans) == 2, head
            g = {'type': 'multi', 'text': smart(arg), 'options': [smart(o[2:]) for o in opts], 'answer': ans}; n += 2
            inst = inst or 'Choose %s letters, %s.' % (b('TWO'), b('A–' + L(len(opts) - 1)))
        elif typ in ('match', 'ends', 'letters', 'para', 'heads'):
            first = n; opts = []; items = []
            if typ == 'heads':
                pairs = []
                for i, o in enumerate(x for x in body):
                    t, _, p = o[2:].partition(' >'); opts.append(smart(t.strip()))
                    if p: pairs.append((p.strip(), L(i)))
                pairs.sort()
                labels = [p[0] for p in passage['paras'] if p[0]]
                got = [p for p, _ in pairs]
                assert set(got) <= set(labels) and len(set(got)) == len(got), got
                for p, a in pairs: items.append({'n': n, 'text': 'Paragraph ' + p, 'answer': a}); n += 1
                g = {'type': 'select', 'box_title': 'List of Headings', 'roman': True, 'options': opts, 'items': items}
                inst = inst or '%s has %s paragraphs, %s. Choose the correct heading for paragraphs %s from the list of headings below.' % (src[0].upper() + src[1:], NUMW[len(labels)], b('A–' + labels[-1]), b(got[0] + '–' + got[-1]))
            else:
                for ln in body:
                    if ln.startswith('= '): opts.append(smart(ln[2:]))
                    else: assert re.match(r'[A-Z] ', ln), ln; items.append({'n': n, 'text': smart(ln[2:]), 'answer': ln[0]}); n += 1
                g = {'type': 'select', 'items': items}
                if typ == 'para':
                    opts = [p[0] for p in passage['paras'] if p[0]]; g['letters_only'] = True
                    inst = inst or '%s has %s paragraphs, %s. Which paragraph contains the following information? You may use any letter more than once.' % (src[0].upper() + src[1:], NUMW[len(opts)], b('A–' + opts[-1]))
                elif typ == 'letters':
                    k, _, fig = arg.partition(' '); opts = [L(i) for i in range(ord(k) - 64)]; g['letters_only'] = True
                    if fig: g['image'], g['image_alt'] = 'FIG:' + fig, 'Map with locations labelled A to ' + k
                    inst = inst or 'Label the map below. Choose the correct letter, %s, for each question.' % b('A–' + k)
                else:
                    g['box_title'] = smart(arg) if arg else 'Sentence endings'
                    if typ == 'ends': inst = inst or 'Complete each sentence with the correct ending, %s, below.' % b('A–' + L(len(opts) - 1))
                    assert inst, head
                g['options'] = opts
                for it in items: assert ord(it['answer']) - 65 < len(opts), it
        else: raise ValueError(head)
        g['q'] = [first, n - 1]; g['instructions'] = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', smart_html(inst))
        out.append(g)
    return out, n
def smart_out(s):
    # leave {answers} alone
    return ''.join(x if x.startswith('{') else smart(x) for x in re.split(r'(\{[^}]*\})', s))
def smart_html(s): return ''.join(x if x.startswith('<') else smart(x) for x in re.split(r'(<[^>]+>)', s))

def passages(lines):
    out = []
    for ln in lines:
        ln = ln.strip()
        if not ln: continue
        if ln.startswith('## '): out.append({'title': smart(ln[3:]), 'paras': []}); continue
        m = re.match(r'\[([A-Z])\] (.*)', ln)
        t = smart_html(m.group(2) if m else ln); t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
        out[-1]['paras'].append([m.group(1) if m else None, t])
    return out

def load(path):
    secs, cur = {}, None
    for ln in open(path, encoding='utf-8'):
        m = re.match(r'%% (\w+)\s*(.*)', ln)
        if m:
            if m.group(1) == 'Q': cur = secs[last]['q']; continue
            last = m.group(1); secs[last] = {'arg': m.group(2).strip(), 'body': [], 'q': []}; cur = secs[last]['body']; continue
        if cur is not None: cur.append(ln.rstrip('\n'))
    return secs

def script(sec, first, last, part):
    """Narration around the dialogue, in the usual exam wording."""
    a = sec['arg']; vo = dict(re.findall(r'(\b[A-Z])=(\w+)', a)); speed = float(re.search(r'speed=([\d.]+)', a).group(1))
    intro = a.split('intro=', 1)[1]
    lines = [ln.strip() for ln in sec['body'] if ln.strip()]
    brk = next((int(ln.split()[1]) for ln in lines if ln.startswith('BREAK')), None)
    to = brk or last
    look = 45 if part == 4 else 30
    out = [('N', f'Part {part}. You will hear {intro} First, you have some time to look at questions {first} to {to}.'), ('PAUSE', look),
           ('N', f'Now listen carefully and answer questions {first} to {to}.')]
    if part == 1: out[0] = ('N', 'Practice test. Listening. You will hear a number of recordings, and you will have to answer questions on what you hear. You will hear each recording once only. ' + out[0][1])
    for ln in lines:
        if ln.startswith('BREAK'):
            out += [('N', f'Before you hear the rest of the {"conversation" if part in (1, 3) else "talk"}, you have some time to look at questions {brk + 1} to {last}.'), ('PAUSE', 30), ('N', f'Now listen and answer questions {brk + 1} to {last}.')]
        else:
            w, t = re.match(r'([A-Z]): (.*)', ln).groups(); assert w in vo, ln; out.append((w, t))
    out += [('N', f'That is the end of Part {part}. You now have half a minute to check your answers to Part {part}.'), ('PAUSE', 30)] if part < 4 else [('N', 'That is the end of Part 4. You now have two minutes to check your answers.')]
    return {'voices': vo, 'speed': speed, 'lines': out}

def words(s): return re.sub(r"[^\w' ]+", ' ', re.sub('<[^>]+>', '', s).lower().replace('’', "'"))
def check_gaps(gs, text, where):
    t = ' ' + re.sub(r'\s+', ' ', words(text)) + ' '
    for g in gs:
        if g['type'] == 'gap':
            for n, alts in g['answers'].items():
                if re.search(r'\d', alts[0]): continue
                if ' ' + re.sub(r'\s+', ' ', words(alts[0])).strip() + ' ' not in t: problems.append(f'{where} q{n}: "{alts[0]}" not in text')

def build(num, path):
    s = load(path); scripts = {}; lparts = []; n = 1
    for p in range(1, 5):
        k = 'L%d' % p; first = n
        gs, n = groups(s[k]['q'], n, 'the recording', 'L')
        assert n - 1 == p * 10, (path, k, n - 1)
        sc = script(s[k], first, n - 1, p); scripts[f'listening-{num}-part-{p}'] = sc
        check_gaps(gs, ' '.join(t for w, t in sc['lines'] if w != 'PAUSE'), k)
        lparts.append({'title': f'Part {p}', 'instruction': f'Listen and answer questions {first}–{n - 1}.', 'audio': f'listening-{num}-part-{p}', 'groups': gs})
    def reading(px, gt):
        parts = []; n = 1
        for p in range(1, 4):
            sc = s[f'{px}{p}']; ps = passages(sc['body']); first = n
            src = 'the text' if gt else f'Reading Passage {p}'
            gs, n = groups(sc['q'], n, src, 'R', ps[0], gt)
            check_gaps(gs, ' '.join(x[1] for q in ps for x in q['paras']) + ' ' + ' '.join(q['title'] for q in ps), f'{px}{p}')
            part = {'title': f'Part {p}', 'passage': ps[0], 'groups': gs,
                    'instruction': (f'Read the text{"s" if len(ps) > 1 else ""} and answer questions {first}–{n - 1}.' if gt else f'You should spend about 20 minutes on questions {first}–{n - 1}, which are based on Reading Passage {p}.')}
            if len(ps) > 1: part['passage2'] = ps[1]
            assert len(ps) <= 2
            parts.append(part)
        assert n == 41, (path, px, n - 1)
        return {'title': 'Reading', 'minutes': 60, 'parts': parts}
    def writing(px):
        parts = []
        for t, mw, sg in ((1, 150, 20), (2, 250, 40)):
            sc = s[f'{px}{t}']; body = [x.strip() for x in sc['body'] if x.strip()]
            ps = {'title': f'Part {t}', 'task': t, 'min_words': mw, 'suggested': sg, 'instruction': f'You should spend about {sg} minutes on this task. Write at least {mw} words.'}
            if t == 2:
                ps['prompt'] = '<p>Write about the following topic:</p><blockquote>' + '<br><br>'.join(map(smart, body)) + '</blockquote><p>Give reasons for your answer and include any relevant examples from your own knowledge or experience.</p>'
            elif px == 'WA':
                ps['prompt'] = '<p>' + smart(body[0]) + '</p><p>Summarise the information by selecting and reporting the main features, and make comparisons where relevant.</p>'
                ps['image'] = 'FIG:' + sc['arg']; ps['image_alt'] = smart(body[1])
            else:
                lead = [x for x in body[:-1] if not x.startswith('- ')]; bl = [x[2:] for x in body if x.startswith('- ')]
                ps['prompt'] = '<blockquote>' + '<br><br>'.join(map(smart, lead)) + '<ul>' + ''.join('<li>%s</li>' % smart(x) for x in bl) + '</ul></blockquote><p>You do <strong>NOT</strong> need to write any addresses.</p><p>Begin your letter as follows:</p><p><em>%s</em></p>' % body[-1]
            parts.append(ps)
        return {'title': 'Writing', 'minutes': 60, 'parts': parts}
    listening = {'title': 'Listening', 'minutes': 30, 'check_seconds': 120, 'parts': lparts}
    return listening, reading('R', False), reading('G', True), writing('WA'), writing('WG'), scripts
