#!/usr/bin/env python3
"""给 data/shishuo-gloss.js 的虚词 token 补 baihua（白话译义）字段。
来源：从 func 字段的括号注释里提取（如"定语的标志（的）"→ baihua="的"）"""
import json, re, pathlib
root = pathlib.Path(__file__).parent.parent
gloss_path = root/'data'/'shishuo-gloss.js'

src = gloss_path.read_text('utf8')
start = src.find('{')
end = src.rfind(';')
data = json.loads(src[start:end])

# func → baihua 提取规则：优先取括号内白话注释
# "介词·被（被动）" → 被动  /  "结构助词·定语的标志（的）" → 的
def extract_baihua(func):
    if not func: return ''
    # 全角括号
    m = re.search(r'[（(]([^）)]+)[）)]', func)
    if m: return m.group(1).strip()
    # 英文"译为xxx"
    m = re.search(r'译为([^；;，,]+)', func)
    if m: return m.group(1).strip()
    # 直接取第一个义项词（·分隔）
    parts = func.split('·')
    if len(parts) >= 2: return parts[1].split('（')[0].split('(')[0].strip()
    return func[:8]  # 兜底：截前 8 字

updated = 0
for key, entry in data.items():
    if not isinstance(entry, dict) or not entry.get('tokens'): continue
    for t in entry['tokens']:
        if t.get('func') and not t.get('baihua'):
            bh = extract_baihua(t['func'])
            if bh and bh != t.get('func'):
                t['baihua'] = bh
                updated += 1

print(f'补了 {updated} 个 baihua 字段')

out = 'window.SHISHUO_GLOSS = ' + json.dumps(data, ensure_ascii=False) + ';'
gloss_path.write_text(out, 'utf8')
print('已写回 data/shishuo-gloss.js')
