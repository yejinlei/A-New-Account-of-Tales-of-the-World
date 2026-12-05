# 以更安全的顶部范围 (1.5% - 22.0%) 重新裁剪 154 帧王世懋天头眉批，
# 并每 12 帧（4行×3列）拼成一张带页码标注的高清拼图，便于 VLM 极速精准识别
import glob, os, json, math
import pymupdf
from PIL import Image, ImageDraw

root = r'd:\src\A-New-Account-of-Tales-of-the-World'
pdf_path = glob.glob(os.path.join(root, 'pdf', '*乔懋敬刊本*.pdf'))[0]
meta_path = os.path.join(root, 'texts', 'wangshimao-meipi-pages.json')
meipi_dir = os.path.join(root, 'pdf', 'meipi')
sheet_dir = os.path.join(root, 'pdf', 'meipi_sheets')
os.makedirs(meipi_dir, exist_ok=True)
os.makedirs(sheet_dir, exist_ok=True)

with open(meta_path, 'r', encoding='utf-8') as f:
    pages = json.load(f)['pages']

doc = pymupdf.open(pdf_path)
imgs = []

for item in pages:
    pno = item['page']
    page = doc[pno - 1]
    rect = page.rect
    clip = pymupdf.Rect(rect.width * 0.08, rect.height * 0.015, rect.width * 0.92, rect.height * 0.22)
    pix = page.get_pixmap(dpi=160, clip=clip)
    fpath = os.path.join(meipi_dir, item['file'])
    pix.save(fpath)
    imgs.append((pno, fpath))

# 拼图：每张 12 帧（6行×2列，每帧宽 760 高 300，字体超大超清晰）
per_sheet = 12
cols = 2
rows = 6
cell_w, cell_h = 760, 310
pad = 16
header_h = 28

num_sheets = math.ceil(len(imgs) / per_sheet)
for s in range(num_sheets):
    batch = imgs[s * per_sheet:(s + 1) * per_sheet]
    canvas = Image.new('RGB', (cols * (cell_w + pad) + pad, rows * (cell_h + header_h + pad) + pad), (240, 240, 240))
    draw = ImageDraw.Draw(canvas)
    for idx, (pno, fpath) in enumerate(batch):
        r, c = divmod(idx, cols)
        x0 = pad + c * (cell_w + pad)
        y0 = pad + r * (cell_h + header_h + pad)
        # 画页码标签条
        draw.rectangle([x0, y0, x0 + cell_w, y0 + header_h], fill=(31, 78, 95))
        draw.text((x0 + 10, y0 + 7), f"PAGE {pno:04d}  (#{s*per_sheet + idx + 1})", fill=(255, 255, 255))
        im = Image.open(fpath).convert('RGB')
        im.thumbnail((cell_w, cell_h))
        # 居中贴白底
        draw.rectangle([x0, y0 + header_h, x0 + cell_w, y0 + header_h + cell_h], fill=(255, 255, 255))
        canvas.paste(im, (x0 + (cell_w - im.width) // 2, y0 + header_h + (cell_h - im.height) // 2))
    out_sheet = os.path.join(sheet_dir, f'sheet_{s+1:02d}.png')
    canvas.save(out_sheet)

print(f'Generated {num_sheets} sheets for {len(imgs)} pages in pdf/meipi_sheets/')
