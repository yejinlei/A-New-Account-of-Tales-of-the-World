#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
《世说新语》文言学习批注生成器

读取 texts/shishuo-xinyu.json → opencc t2s 转简体 → jieba.posseg 粗切分
→ POS 映射（en/zh 双语标签）→ 虚词功能义项判定 → 专名/实词释义匹配
→ 特殊句式检测 → AI 精校 overrides 合并 → 输出 data/shishuo-gloss.js

用法：python tools/gen_gloss.py  （需在项目根目录执行）
依赖：jieba, opencc-python-reimplemented  （已 pip install）
"""

import json
import os
import sys
import re
from datetime import datetime

import jieba
import jieba.posseg as pseg
from opencc import OpenCC

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cc = OpenCC('t2s')

# ============ POS → 双语标签映射 ============
POS_MAP = {
    'nr': ('person', '人名'), 'nrfg': ('person', '人名'), 'nrt': ('person', '人名'),
    'n': ('noun', '名词'), 'ns': ('place', '地名'), 'nt': ('organ', '机构/朝代'),
    'nz': ('other-noun', '其他专名'),
    'v': ('verb', '动词'), 'vn': ('verb-noun', '动名'), 'vd': ('adverb-verb', '副动'),
    'vg': ('verb', '动词'),  # jieba 有时把动词标 vg
    'a': ('adj', '形容词'), 'ad': ('adverb-adj', '副形'), 'ag': ('adj', '形容词'),
    'm': ('num', '数词'), 'mg': ('num', '数词'),
    'q': ('quantifier', '量词'),
    'p': ('prep', '介词'),
    'c': ('conj', '连词'),
    'd': ('adv', '副词'),
    'r': ('pron', '代词'), 'rr': ('pron', '代词'), 'rz': ('pron', '代词'),
    'f': ('loc', '方位'),
    's': ('space', '处所'),
    'u': ('particle', '助词'), 'ug': ('particle', '助词'), 'ud': ('particle', '助词'),
    'uj': ('particle', '助词'), 'uv': ('particle', '助词'), 'uz': ('particle', '助词'),
    'y': ('particle', '语气词'), 'yg': ('particle', '语气词'),
    't': ('time', '时间'), 'tg': ('time', '时间'),
    'i': ('idiom', '成语'), 'l': ('idiom', '习语'),
    'x': ('punct', '标点'),
    'eng': ('foreign', '外文'),
    'zg': ('other', '其他'),
    'ng': ('other-noun', '名词性其他'), 'nw': ('other-noun', '名词性其他'),
}
def pos_label(flag):
    """jieba flag → (en, zh)"""
    f = flag.split('@')[0] if flag else ''
    return POS_MAP.get(f, ('other', '其他'))

# ============ 加载知识库 ============
def load_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

particles = load_json(os.path.join(ROOT, 'tools', 'gloss_particles.json'))

# AI 精校 overrides：若存在则合并
overrides_path = os.path.join(ROOT, 'tools', 'gloss_overrides.json')
OVERRIDES = load_json(overrides_path) if os.path.exists(overrides_path) else {}

# 人物名词典（从 entry ontology 的 persons 聚合）
persons_from_ontology = set()
eo_path = os.path.join(ROOT, 'tools', '_entry_ontology_tmp.js')
if os.path.exists(eo_path):
    # 简单正则抽取
    with open(eo_path, 'r', encoding='utf-8') as f:
        txt = f.read()
    # 提取 PERSON_ALIASES 中的 key
    for m in re.finditer(r"'([^']+)'\s*:\s*\[", txt):
        name = m.group(1)
        if len(name) <= 8 and any(c in name for c in '王谢袁萧桓庾殷褚郗顾陆张刘义韩陶石贾祖孙何周陈管华卢郑马蔡李钟'):
            persons_from_ontology.add(name)
# 也从 shishuo-data.js 加核心 16 人
data_js_path = os.path.join(ROOT, 'data', 'shishuo-data.js')
if os.path.exists(data_js_path):
    with open(data_js_path, 'r', encoding='utf-8') as f:
        txt = f.read()
    for m in re.finditer(r"name:\s*'([^']+)'", txt):
        persons_from_ontology.add(m.group(1))
    for m in re.finditer(r"courtesy:\s*'([^']+)'", txt):
        persons_from_ontology.add(m.group(1))

# ============ 虚词功能判定 ============
def detect_particle_func(word, tokens, i):
    """对虚词判定功能义项（返回 func 中文说明；无匹配则返回 None）"""
    if word not in particles:
        return None
    # 简化：先返回该词第一个义项，AI 精校会覆盖
    first = particles[word]['senses'][0]
    return first['func']

# ============ 句式检测 ============
PATTERN_RULES = [
    ('判断句', r'([^，。]+)者[，,]?([^，。]+)也'),
    ('判断句', r'([^，。]+)乃([^，。]+)也'),
    ('判断句', r'([^，。]+)即([^，。]+)也'),
    ('判断句', r'([^，。]+)是([^，。]+)也'),
    ('被动句', r'([^，。]+)为([^，。]+)所'),
    ('被动句', r'([^，。]+)见([^，。]+)于'),
    ('被动句', r'([^，。]+)受([^，。]+)于'),
    ('宾语前置', r'唯([^，。]+)是([^，。]+)'),
    ('宾语前置', r'何([^，。]+)之有'),
    ('宾语前置', r'何([^，。]+)为'),
    ('定语后置', r'([^，。]+)者$'),
    ('状语后置', r'([^，。]+)于([^，。]+)'),
    ('状语后置', r'([^，。]+)以([^，。]+)'),
    ('省略句', r'^\s*([，。；])'),
    ('感叹句', r'[！！]$'),
    ('疑问句', r'[？?]$'),
]

def detect_patterns(text):
    patterns = []
    for ptype, pat in PATTERN_RULES:
        matches = re.findall(pat, text)
        if matches:
            patterns.append({'type': ptype, 'note': f'{pat}', 'match': matches[0]})
    return patterns

# ============ 专名释义匹配 ============
def match_def(tok, pos_flag):
    """对 token 匹配释义（专名/实词词典查找）。无匹配返回 None"""
    word = tok['w']
    if pos_flag.startswith('nr') or (pos_flag == 'n' and word in persons_from_ontology):
        # 人物：简短标注
        return None  # 人物 AI 精校时再补详细 def
    return None

# ============ AI 精校 overrides 合并 ============
def apply_overrides(key, tokens, simp):
    """按 gloss_overrides.json 覆盖 token（支持 rewrite 完整重写 + idx 覆盖 + defs 释义 + patterns 句式）"""
    ov = OVERRIDES.get(key)
    if not ov:
        return tokens, None, None
    result = list(tokens)

    # rewrite：完整重写分词序列
    if 'rewrite' in ov:
        result = []
        for item in ov['rewrite']:
            if not item or item[0] == '':
                continue
            w, p = item[0], item[1]
            en, zh = pos_label(p)
            tok = {'w': w, 'pos': p, 'en': en, 'zh': zh}
            f = detect_particle_func(w, result, len(result))
            if f:
                tok['func'] = f
            result.append(tok)
        # defs：匹配释义
        if 'defs' in ov:
            for tok in result:
                if tok['w'] in ov['defs']:
                    tok['def'] = ov['defs'][tok['w']]

    # 按 idx 覆盖（若没 rewrite 则用这个）
    elif 'idx' in ov:
        for idx_str, newtok in ov['idx'].items():
            idx = int(idx_str)
            if 0 <= idx < len(result):
                result[idx].update({k: v for k, v in newtok.items() if k != '_delete'})
                if newtok.get('_delete'):
                    result[idx] = None
        result = [t for t in result if t is not None]

    # patterns 覆盖
    patterns = ov.get('patterns') or None
    return result, patterns

# ============ jieba 系统性错误自动修正 ============
# jieba 把"人名+动词短语""四字成语""官名"等整词错误标为 nr
# 本函数按规则拆分/重分类，在 overrides 之前执行
VERBS_AFTER_PERSON = set('云谓曰答对问造见为至往来还归出列入入过经临到就将率领起除修作行作居止立坐起卧食饮战攻守退进上下去回反覆书索道语登录居视听请奉寄送驰追逐荐举引用择任索')
GUAN_MING = set(['尚书令','尚书郎','吏部尚书','御史中丞','侍中','太傅','太尉','太保','光禄勋','大将军','大尉','大司空','大司徒','刺史','太守','长史','司马','参军','主簿','录事','功曹','别驾','从事','中书令','中书监','中书侍郎','秘书监','秘书丞','散骑常侍','黄门侍郎','给事中','尚书仆射','领尚书事','丞相','司空','司徒','大司马','太常','太仆','卫尉','廷尉','大鸿胪','宗正','大司农','少府','京兆尹','左冯翊','右扶风','中常侍','中常侍','中郎将','校尉','都尉','偏将军','裨将军','上大夫','下大夫','郎','中庶子','庶子'])
IDIOM_4CHAR = [
    '白黑分明','云兴霞蔚','言约旨远','松柏之志','登峰造极','清谈领袖','烂若披锦','排沙简金',
    '泓峥萧瑟','清风朗月','千岩竞秀','万壑争流','割席断交','雪夜访戴','东床坦腹','鹤立鸡群',
    '望梅止渴','枕戈待旦','闻鸡起舞','洛阳纸贵','卿卿我我','楚楚可怜','咄咄逼人','皮里阳秋',
    '青眼有加','白眼相向','画饼充饥','遗臭万年','流芳百世','一往情深','管中窥豹','略见一斑',
    '标新立异','异想天开','司空见惯','不胫而走','自相矛盾','杯水车薪','对牛弹琴','守株待兔',
    '井底之蛙','刻舟求剑','滥竽充数','掩耳盗铃','叶公好龙','亡羊补牢','狐假虎威','塞翁失马',
    '郑人买履','买椟还珠','班门弄斧','功亏一篑','卧薪尝胆','破釜沉舟','背水一战','纸上谈兵',
    '负荆请罪','完璧归赵','狡兔三窟','毛遂自荐','脱颖而出','一言九鼎','三寸不烂之舌','图穷匕见',
]

def _make_tok(w, pos):
    en, zh = pos_label(pos)
    tok = {'w': w, 'pos': pos, 'en': en, 'zh': zh}
    f = detect_particle_func(w, [], 0)
    if f: tok['func'] = f
    return tok

def fix_jieba_tokens(tokens, simp):
    """修正 jieba 在文言文上的系统性误分：nr 含动词、四字成语、官名"""
    if not tokens:
        return tokens
    fixed = []
    i = 0
    while i < len(tokens):
        t = tokens[i]
        w = t['w']
        pos = t['pos']

        # === 规则 1：nr 标记但实际含动词（"王戎云"→拆，"王谓刘"→拆）===
        if pos in ('nr','nrfg','nrt') and len(w) >= 2:
            # 先找内部动词位置（处理"人+谓+宾语""人+清+宾"等）
            verb_in_middle = None
            for vi in range(1, len(w)-1):
                char = w[vi]
                if char in VERBS_AFTER_PERSON:
                    # 确认这是动词用法：左侧像人名尾（单字也可），右侧像宾语
                    verb_in_middle = vi
                    break

            if verb_in_middle is not None and 1 <= verb_in_middle <= len(w)-2:
                prefix = w[:verb_in_middle]
                verb_char = w[verb_in_middle]
                suffix = w[verb_in_middle+1:]
                parts = [_make_tok(prefix, 'nr'), _make_tok(verb_char, 'v')]
                if suffix:
                    # 后缀可能是代词/人名/名词宾语
                    if len(suffix) == 1 and suffix in '我汝你他之其此是':
                        parts.append(_make_tok(suffix, 'r'))
                    elif 2 <= len(suffix) <= 4:
                        parts.append(_make_tok(suffix, 'nr'))  # 可能是人名
                    else:
                        parts.append(_make_tok(suffix, 'n'))
                fixed.extend(parts)
                i += 1
                continue

            # 再找末尾动词（"云/谓/曰/造/为/至/见/问/答"等单字结尾）
            cut = None
            for vi in range(len(w)-1, 0, -1):
                suffix = w[vi:]
                if (len(suffix) == 1 and suffix in VERBS_AFTER_PERSON) or suffix in VERBS_AFTER_PERSON:
                    cut = vi
                    break
            if cut is not None and cut >= 1:
                prefix = w[:cut]
                suffix = w[cut:]
                if 1 <= len(prefix) <= 4:
                    fixed.append(_make_tok(prefix, 'nr'))
                    fixed.append(_make_tok(suffix, 'v'))
                    i += 1
                    continue

            # === 规则 2：官名/职称被错标 nr ===
            # 先看这个 nr 是否整体是官名
            if w in GUAN_MING:
                fixed.append(_make_tok(w, 'n'))
                i += 1
                continue
            # 也可能是"地名+官名"如"豫章太守"→ 地名 ns + 官名 n
            for gm in GUAN_MING:
                if w.endswith(gm) and len(w) > len(gm):
                    place_part = w[:len(w)-len(gm)]
                    fixed.append(_make_tok(place_part, 'ns'))
                    fixed.append(_make_tok(gm, 'n'))
                    cut = True
                    break
            else:
                cut = False
            if cut:
                i += 1
                continue

            # === 规则 3：四字成语/典故被当 nr ===
            # 先查已知成语表
            if w in IDIOM_4CHAR:
                fixed.append(_make_tok(w, 'vn'))
                i += 1
                continue
            # 启发式：4字+非nr的字特征
            if len(w) == 4 and not any(c in w for c in '王谢袁萧桓庾殷褚郗顾陆张刘义韩陶石贾祖孙何周陈管华卢郑马蔡李钟戴刘谢'):
                # 不太像人名（不含高频姓氏）→ 当作名词性短语
                fixed.append(_make_tok(w, 'vn'))
                i += 1
                continue

        # === 规则 4：纯名词性短语被标 nr ===
        # 2字+含"志/心/言/行/范/名/望/德"等 → 名词性
        if pos in ('nr','nrfg','nrt') and len(w) >= 2:
            nounish_tail = set('志心愿言行范名望德操义信爱恩礼法律度功过事景物象理气神灵骨身体手足耳目口鼻须发冠服带履车马舟船')
            if any(w.endswith(c) for c in nounish_tail) and not any(w.startswith(s) for s in '王谢袁萧桓庾殷褚郗顾陆张刘义韩陶石贾祖孙何周陈管华卢郑马蔡李钟戴刘杨杜高温'):
                fixed.append(_make_tok(w, 'n'))
                i += 1
                continue

        # === 规则 5：nr 以形容词结尾 → 拆分（"荀君清"→ 荀君/nr 清/a）===
        if pos in ('nr','nrfg','nrt') and len(w) >= 3:
            adj_chars = set('清明远近高短长美好新旧轻重难易艰深浅白青黄赤黑白香臭冷暖凉热甜苦咸酸辣甘辛')
            if w[-1] in adj_chars:
                prefix = w[:-1]
                suffix = w[-1]
                if 2 <= len(prefix) <= 4:
                    fixed.append(_make_tok(prefix, 'nr'))
                    fixed.append(_make_tok(suffix, 'a'))
                    i += 1
                    continue

        # === 规则 6：动词/介词在开头（"问羊孚"→ 问/v 羊孚/nr，"于荣利"→ 于/p 荣利/n）===
        if pos in ('nr','nrfg','nrt') and len(w) >= 3:
            first = w[0]
            rest = w[1:]
            VERBS_START = set('云谓曰答对问造见为至往来还归出列入过经临到率领修居止立坐食战攻退守进上下回反覆书索道语登录视听奉荐举引择任索将比')
            PREP_START = set('于与以由自因从到向对在及比和跟同')
            if first in VERBS_START and 2 <= len(rest) <= 4:
                fixed.append(_make_tok(first, 'v'))
                fixed.append(_make_tok(rest, 'nr'))  # 可能是人名或宾语
                i += 1
                continue
            if first in PREP_START and 2 <= len(rest) <= 4:
                fixed.append(_make_tok(first, 'p'))
                # 后缀：可能是地名/人名/名词短语
                if any(rest.endswith(s) for s in ['人','地','处','方','上','下','中','外','内','边','前','后']):
                    fixed.append(_make_tok(rest, 'ns'))
                else:
                    fixed.append(_make_tok(rest, 'n'))
                i += 1
                continue

        fixed.append(t)
        i += 1
    return fixed

# ============ 主构建 ============
def build():
    src = os.path.join(ROOT, 'texts', 'shishuo-xinyu.json')
    data = load_json(src)
    gloss = {}
    total = 0

    for art in data['articles']:
        title = art['title']
        for idx, raw in enumerate(art['content']):
            seq = idx + 1
            key = f"{title}_{seq}"
            simp = cc.convert(raw.strip())

            # jieba 粗切分
            raw_tokens = []
            for w in pseg.cut(simp):
                en, zh = pos_label(w.flag)
                tok = {
                    'w': w.word,
                    'pos': w.flag.split('@')[0],
                    'en': en,
                    'zh': zh,
                }
                # 虚词功能判定
                f = detect_particle_func(tok['w'], raw_tokens, len(raw_tokens))
                if f:
                    tok['func'] = f
                raw_tokens.append(tok)

            # jieba 系统性错误自动修正（拆分 nr 含动词短语、重分类官名/成语等）
            raw_tokens = fix_jieba_tokens(raw_tokens, simp)

            # 句式检测
            patterns = detect_patterns(simp)

            gloss[key] = {
                'key': key,
                'chapter': title,
                'seq': seq,
                'simp': simp,
                'tokens': raw_tokens,
                'patterns': patterns,
            }
            total += 1

    # 应用 AI 精校 overrides
    for key in list(gloss.keys()):
        if OVERRIDES.get(key):
            new_tokens, new_patterns = apply_overrides(key, gloss[key]['tokens'], gloss[key]['simp'])
            gloss[key]['tokens'] = new_tokens
            if new_patterns:
                gloss[key]['patterns'] = new_patterns

    # 写 meta
    output = {
        '_meta': {
            'total': total,
            'source': 'jieba-0.42.1 + opencc-python-reimplemented (t2s) + gloss_particles.json + AI精校overrides',
            'generated': datetime.now().strftime('%Y-%m-%d %H:%M'),
            'note': '简体分词+词性标注+虚词功能义项+特殊句式。token: {w,pos,en,zh,def?,func?,ref?}',
        }
    }
    output.update(gloss)

    # 写出 JS（JSON 即合法 JS 对象字面量）
    js = "// 生成脚本: tools/gen_gloss.py\n"
    js += "// 《世说新语》文言学习批注数据（简体分词+词性+虚词义项+句式）\n"
    js += f"const SHISHUO_GLOSS = {json.dumps(output, ensure_ascii=False, separators=(',', ':'))};\n"
    out_path = os.path.join(ROOT, 'data', 'shishuo-gloss.js')
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(js)

    print(f"✓ 生成 data/shishuo-gloss.js：36 门，{total} 则")
    print(f"  含 AI 精校 overrides 的条目数：{sum(1 for k in gloss if OVERRIDES.get(k))}")

    # 快速统计
    tok_total = sum(len(g['tokens']) for g in gloss.values())
    punct_total = sum(1 for g in gloss.values() for t in g['tokens'] if t['pos'] == 'x')
    func_total = sum(1 for g in gloss.values() for t in g['tokens'] if 'func' in t)
    print(f"  总 token 数：{tok_total}（标点 {punct_total}，带虚词义项 {func_total}）")

    # 抽样打印（前 3 则）
    for sample_key in list(gloss.keys())[:3]:
        g = gloss[sample_key]
        print(f"\n  【抽样】{sample_key}: {g['simp'][:40]}...")
        for t in g['tokens'][:8]:
            extra = f" func={t.get('func', '—')}" if t.get('func') else ''
            print(f"    {t['w']:6s} pos={t['pos']:5s} en={t['en']:15s} zh={t['zh']}{extra}")

if __name__ == '__main__':
    build()
