// 合并全部 3 批 VLM 精校的王世懋天头眉批，输出完整 JSON 与前端数据包
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const b1 = JSON.parse(fs.readFileSync(path.join(root, 'texts', 'wangshimao-vlm-batch1.json'), 'utf8'));
const b2 = JSON.parse(fs.readFileSync(path.join(root, 'texts', 'wangshimao-vlm-batch2.json'), 'utf8'));
const b3 = JSON.parse(fs.readFileSync(path.join(root, 'texts', 'wangshimao-vlm-batch3.json'), 'utf8'));

const all = [...b1, ...b2, ...b3]
  .sort((a, b) => a.page - b.page)
  .map((item, idx) => ({
    id: idx + 1,
    page: item.page,
    file: `pdf/meipi/meipi_p${String(item.page).padStart(4, '0')}.png`,
    text: item.text
  }));

fs.writeFileSync(
  path.join(root, 'texts', 'wangshimao-meipi-vlm.json'),
  JSON.stringify({
    edition: '明万历九年（1581）乔懋敬刊本《世说新语》王世懋批点',
    method: 'VLM 全本 154 帧天头眉批逐帧精校',
    count: all.length,
    items: all
  }, null, 2),
  'utf8'
);

fs.writeFileSync(
  path.join(root, 'data', 'wangshimao-curated.js'),
  '// 明万历九年（1581）乔懋敬刊本《世说新语》王世懋全本天头眉批（VLM 精校全集）\nconst WANGSHIMAO_CURATED = ' + JSON.stringify(all, null, 2) + ';\n',
  'utf8'
);

console.log(`Merged ${all.length} VLM-proofread Wang Shimao commentaries into texts/wangshimao-meipi-vlm.json and data/wangshimao-curated.js`);
