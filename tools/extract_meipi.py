# 扫描 704 页明万历九年乔懋敬刊本《世说新语》，自动检测并裁剪所有带王世懋天头眉批的页面
import glob, os, json
import pymupdf
from PIL import Image
import numpy as np

root = r'd:\src\A-New-Account-of-Tales-of-the-World'
pdf_path = glob.glob(os.path.join(root, 'pdf', '*.pdf'))[0]
out_dir = os.path.join(root, 'pdf', 'meipi')
os.makedirs(out_dir, exist_ok=True)

doc = pymupdf.open(pdf_path)
total = len(doc)
meipi_pages = []

# 先以较低 dpi (100) 快速扫描天头黑色像素密度，避开最外侧黑边
for i in range(total):
    page = doc[i]
    rect = page.rect
    # 天头区域：顶部 2% 到 19.5%，左右 10% 到 90%
    clip = pymupdf.Rect(rect.width * 0.10, rect.height * 0.02, rect.width * 0.90, rect.height * 0.195)
    pix = page.get_pixmap(dpi=100, clip=clip, colorspace=pymupdf.csGRAY)
    arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
    # 黑色像素（< 128）占比
    dark_ratio = float((arr < 128).mean())
    # 经验阈值：空白天头通常 < 0.005，有眉批（哪怕只有寥寥数宇）通常 >= 0.008
    if dark_ratio >= 0.008:
        # 用 180 dpi 高清裁剪保存
        pix_hi = page.get_pixmap(dpi=180, clip=clip)
        fname = f'meipi_p{i+1:04d}.png'
        pix_hi.save(os.path.join(out_dir, fname))
        meipi_pages.append({'page': i + 1, 'file': fname, 'dark_ratio': round(dark_ratio, 4)})

meta_path = os.path.join(root, 'texts', 'wangshimao-meipi-pages.json')
with open(meta_path, 'w', encoding='utf-8') as f:
    json.dump({'total_pdf_pages': total, 'meipi_count': len(meipi_pages), 'pages': meipi_pages}, f, ensure_ascii=False, indent=2)

print(f'Scanned {total} pages. Found {len(meipi_pages)} pages with top-margin commentary (Wang Shimao meipi).')
print('Sample pages:', [x['page'] for x in meipi_pages[:20]])
