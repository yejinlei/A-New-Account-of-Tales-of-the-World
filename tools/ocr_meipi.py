# 对筛选出的 154 张王世懋天头眉批图执行 RapidOCR，按竖排从右到左排序输出
import os, json
from rapidocr_onnxruntime import RapidOCR

root = r'd:\src\A-New-Account-of-Tales-of-the-World'
meta_path = os.path.join(root, 'texts', 'wangshimao-meipi-pages.json')
meipi_dir = os.path.join(root, 'pdf', 'meipi')
out_json = os.path.join(root, 'texts', 'wangshimao-meipi-ocr.json')
out_js = os.path.join(root, 'data', 'wangshimao-meipi.js')

with open(meta_path, 'r', encoding='utf-8') as f:
    meta = json.load(f)

ocr = RapidOCR()
results = []

for item in meta['pages']:
    img_path = os.path.join(meipi_dir, item['file'])
    res, _ = ocr(img_path)
    if not res:
        continue
    # 按框中心 x 坐标从大到小（古籍竖排从右到左）排序
    boxes = []
    for box, text, score in res:
        cx = sum(pt[0] for pt in box) / 4.0
        cy = sum(pt[1] for pt in box) / 4.0
        boxes.append((cx, cy, text.strip(), float(score)))
    # 先按 x 降序（右到左），同列按 y 升序（上到下）
    boxes.sort(key=lambda b: (-round(b[0] / 35), b[1]))
    combined = ''.join(b[2] for b in boxes if b[2])
    avg_score = round(sum(b[3] for b in boxes) / len(boxes), 3) if boxes else 0
    if len(combined) >= 2:
        results.append({
            'page': item['page'],
            'file': item['file'],
            'text': combined,
            'confidence': avg_score
        })

with open(out_json, 'w', encoding='utf-8') as f:
    json.dump({'edition': '明万历九年乔懋敬刊·王世懋批点本', 'total_meipi': len(results), 'items': results}, f, ensure_ascii=False, indent=2)

with open(out_js, 'w', encoding='utf-8') as f:
    f.write('// 明万历九年乔懋敬刊本《世说新语》王世懋天头眉批（RapidOCR 批量抽取）\n')
    f.write('const WANGSHIMAO_MEIPI = ' + json.dumps(results, ensure_ascii=False) + ';\n')

print(f'OCR finished! Extracted {len(results)} commentaries.')
for r in results[:10]:
    print(f"  p.{r['page']}: {r['text']} (conf={r['confidence']})")
