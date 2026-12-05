# -*- coding: utf-8 -*-
"""把分批产出的「刘注白话」合并进 data/anno-baihua.js。
来源：
  - 已提交的德行门条目（data/anno-baihua.js 现有内容）
  - texts/baihua-out/*.txt（每行形如「门_序号: 【刘注白话】译文」）
用法： python3 tools/rebuild_anno_baihua.py
"""
import re, json, os, glob, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(BASE, "data", "anno-baihua.js")
OUTDIR = os.path.join(BASE, "texts", "baihua-out")

# 书中三十六门顺序，用于稳定排序
ORDER = ["德行","言语","政事","文学","方正","雅量","识鉴","赏誉","品藻","规箴",
         "捷悟","夙惠","豪爽","容止","自新","企羡","伤逝","栖逸","贤媛","术解",
         "巧艺","宠礼","任诞","简傲","排调","轻诋","假谲","黜免","俭啬","汰侈",
         "忿狷","谗险","尤悔","纰漏","惑溺","仇隙"]
OI = {n: i for i, n in enumerate(ORDER)}

entries = {}

# 1) 读回现有文件（保留德行门 41 则）
old = open(DATA, encoding="utf-8").read()
for m in re.finditer(r'"([^"]+_[0-9]+)"\s*:\s*"((?:[^"\\]|\\.)*)"', old):
    entries[m.group(1)] = m.group(2)
old_count = len(entries)

# 2) 解析 out 目录所有批次
line_re = re.compile(r'^([\u4e00-\u9fff]+_[0-9]+)\s*:\s*(.+)$')
new_added = 0
dupe = 0
for path in sorted(glob.glob(os.path.join(OUTDIR, "*.txt"))):
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        m = line_re.match(line)
        if not m:
            print("  跳过无法解析的行:", path, line[:30], file=sys.stderr)
            continue
        key, val = m.group(1), m.group(2)
        if key in entries:
            dupe += 1
        else:
            new_added += 1
        entries[key] = val

def sort_key(k):
    name, _, num = k.rpartition("_")
    return (OI.get(name, 999), int(num))

# 3) 写出
lines = []
lines.append("// 《世说新语》刘孝标注 · 白话导读补全（分批合并产出）")
lines.append("// key = \"门_则号\"，value = 白话译文（带【刘注白话】前缀）")
lines.append("// 由 tools/rebuild_anno_baihua.py 生成，勿手工编辑单条")
lines.append("window.SHISHUO_ANNO_BAIHUA = {")
for k in sorted(entries, key=sort_key):
    lines.append('  %s: %s,' % (json.dumps(k, ensure_ascii=False), json.dumps(entries[k], ensure_ascii=False)))
lines.append("};")
open(DATA, "w", encoding="utf-8").write("\n".join(lines) + "\n")

# 4) 统计
by_gate = {}
for k in entries:
    by_gate.setdefault(k.rpartition("_")[0], 0)
    by_gate[k.rpartition("_")[0]] += 1
print("原德行条目:", old_count)
print("新增条目:", new_added, " 覆盖重复:", dupe)
print("合并后总条目:", len(entries))
print("覆盖门数:", len(by_gate))
for n in ORDER:
    if n in by_gate:
        print("  %s: %d" % (n, by_gate[n]))
