#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
定向补丁：仅重新生成「方正_46」「容止_10」两条的字词注解。

背景：这两条简体源此前在正文尾部混入了刘孝标注残段，已在源头删除。
全量重跑 tools/gen_gloss.py 会让其余 1128 条的 jieba 分词 / AI 精校发生漂移，
因此这里复用同一套分词与判定函数，只重算这两条，在现有 data/shishuo-gloss.js
中原位替换，其余条目逐字节不动。
"""
import json
import os
import sys
import pkgutil
from datetime import datetime

# Python 3.12+ 移除了 pkgutil.ImpImporter，旧版 pkg_resources（jieba 依赖）导入时仍引用它
if not hasattr(pkgutil, 'ImpImporter'):
    pkgutil.ImpImporter = type('ImpImporter', (object,), {})

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))

import gen_gloss as G  # noqa: E402

TARGETS = [('方正', 46), ('容止', 10)]
GLOSS_PATH = os.path.join(ROOT, 'data', 'shishuo-gloss.js')


def build_one(title, seq, raw):
    simp = G.cc.convert(raw.strip())
    raw_tokens = []
    for w in G.pseg.cut(simp):
        en, zh = G.pos_label(w.flag)
        tok = {'w': w.word, 'pos': w.flag.split('@')[0], 'en': en, 'zh': zh}
        f = G.detect_particle_func(tok['w'], raw_tokens, len(raw_tokens))
        if f:
            tok['func'] = f
        raw_tokens.append(tok)
    raw_tokens = G.fix_jieba_tokens(raw_tokens, simp)
    patterns = G.detect_patterns(simp)
    key = f"{title}_{seq}"
    entry = {
        'key': key, 'chapter': title, 'seq': seq,
        'simp': simp, 'tokens': raw_tokens, 'patterns': patterns,
    }
    if G.OVERRIDES.get(key):
        new_tokens, new_patterns = G.apply_overrides(key, entry['tokens'], entry['simp'])
        entry['tokens'] = new_tokens
        if new_patterns:
            entry['patterns'] = new_patterns
    return entry


def main():
    # 读现有 gloss JS（const SHISHUO_GLOSS = {...};）
    with open(GLOSS_PATH, 'r', encoding='utf-8') as f:
        js = f.read()
    marker = 'SHISHUO_GLOSS = '
    start = js.index(marker) + len(marker)
    end = js.rindex(';')
    gloss = json.loads(js[start:end])

    src = G.load_json(os.path.join(ROOT, 'texts', 'shishuo-xinyu.json'))
    arts = {a['title']: a for a in src['articles']}

    for title, seq in TARGETS:
        key = f"{title}_{seq}"
        raw = arts[title]['content'][seq - 1]
        assert not any(bad in raw for bad in ('名士传曰', '选曹举汝', '寒素之品', '竟未相识')), raw
        new_entry = build_one(title, seq, raw)
        assert '名士传曰' not in ''.join(t['w'] for t in new_entry['tokens'])
        gloss[key] = new_entry
        print(f"✓ 更新 {key}：{len(new_entry['tokens'])} tokens")
        print('  simp =', new_entry['simp'])

    gloss['_meta']['generated'] = datetime.now().strftime('%Y-%m-%d %H:%M')

    out = "window.SHISHUO_GLOSS = " + json.dumps(gloss, ensure_ascii=False, separators=(',', ':')) + ";\n"
    with open(GLOSS_PATH, 'w', encoding='utf-8') as f:
        f.write(out)
    print("✓ 已写回 data/shishuo-gloss.js，其余条目保持不变")


if __name__ == '__main__':
    main()
