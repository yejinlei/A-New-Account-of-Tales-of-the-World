// 构建《世说新语》「人物(Y) × 门类(X,36门)」完整出场次数矩阵
// 复用 shishuo-persons.js 的种子/别名集合，与 shishuo-unified.js 全本（1130则）回搜统计
// 输出 data/shishuo-matrix.js —— 供「专题深研」页出场矩阵热力图（仿《三国》人物×回目矩阵）
const fs = require('fs');

// ---------- 1. 加载种子人物（id + aliases）----------
const pSrc = fs.readFileSync('data/shishuo-persons.js', 'utf8');
const pWin = {};
new Function('window', pSrc + '; return window.SHISHUO_PERSONS;')(pWin);
const P = pWin.SHISHUO_PERSONS;

// 别名 → 主名
const aliasOf = {};
for (const p of P.persons) for (const a of (p.aliases || [])) aliasOf[a] = p.id;
const idSet = new Set(P.persons.map(p => p.id));

// ---------- 2. 加载全本（36门 1130则）----------
const uSrc = fs.readFileSync('data/shishuo-unified.js', 'utf8');
const UNIFIED = new Function('window', uSrc + '; return SHISHUO_UNIFIED;')({ window: {} });

// ---------- 3. 繁转简（与 gen_persons.js 相同的部分映射）----------
const TR2S = { '後': '后', '陳': '陈', '東': '东', '書': '书', '為': '为', '與': '与', '於': '于', '劉': '刘', '謝': '谢', '桓': '桓', '導': '导', '蕭': '萧', '楊': '杨', '陸': '陆', '張': '张', '孫': '孙', '衛': '卫', '晉': '晋', '傳': '传', '別': '别', '風': '风', '說': '说', '雲': '云', '當': '当', '隱': '隐', '預': '预', '虞': '虞', '溫': '温', '鐘': '钟', '顧': '顾', '會': '会', '國': '国', '興': '兴', '遷': '迁', '時': '时', '見': '见', '聞': '闻', '將': '将', '無': '无', '謂': '谓', '諸': '诸', '則': '则', '長': '长', '馬': '马', '軍': '军', '師': '师', '華': '华', '萬': '万', '車': '车', '騎': '骑', '陽': '阳', '陰': '阴', '郡': '郡', '漢': '汉', '魏': '魏', '吳': '吴', '齊': '齐', '魯': '鲁', '趙': '赵', '荊': '荆', '揚': '扬', '廣': '广', '廬': '庐', '據': '据', '寧': '宁', '許': '许', '譙': '谯' };
function toS(s) { return s.replace(/[後陳東書為與於劉謝桓導蕭楊陸張孫衛晉傳別風說雲當隱預溫鐘顧會國興遷時見聞將無謂諸則長馬軍師華萬車騎陽陰漢魏吳齊魯趙荊揚廣廬據寧許譙]/g, ch => TR2S[ch] || ch); }

// ---------- 4. 统计「人物 × 门类」次数 ----------
// chapterCounts[personId] = { 门类: 次数 }
const chapterCounts = {};
for (const p of P.persons) chapterCounts[p.id] = {};

for (const ch of UNIFIED) {
  const cn = ch.title;
  for (const it of (ch.items || [])) {
    const t = toS(it.anno || '') + ' ' + toS(it.simp || '') + ' ' + toS(it.baihua || '');
    const hit = new Set();
    for (const n of idSet) if (t.includes(n)) hit.add(n);
    for (const a in aliasOf) if (t.includes(a) && idSet.has(aliasOf[a])) hit.add(aliasOf[a]);
    for (const n of hit) {
      const cc = chapterCounts[n];
      cc[cn] = (cc[cn] || 0) + 1;
    }
  }
}

// ---------- 5. 输出 ----------
const chapters = UNIFIED.map((c, i) => ({ id: i + 1, name: c.title, count: c.items.length }));
const persons = P.persons.map(p => ({
  id: p.id, name: p.name, clan: p.clan || '', entryCount: p.entryCount,
  chapterCounts: chapterCounts[p.id]
}));

const out = {
  meta: {
    generatedAt: '2026-12-06',
    source: 'shishuo-persons.js 种子/别名 × shishuo-unified.js 全本 1130 则回搜',
    persons: persons.length,
    chapters: chapters.length,
    entries: UNIFIED.reduce((s, c) => s + c.items.length, 0)
  },
  chapters,
  persons
};
fs.writeFileSync('data/shishuo-matrix.js',
  '// 《世说新语》人物 × 门类 出场次数矩阵（由 tools/gen_matrix.js 生成）\n// 供「专题深研」页人物×篇目出场矩阵热力图；chapterCounts[门类]=出现次数\nwindow.SHISHUO_MATRIX = ' + JSON.stringify(out, null, 1) + ';\n', 'utf8');

// 自检：top20 各人出现门类数分布
const top = persons.slice().sort((a, b) => b.entryCount - a.entryCount).slice(0, 20);
console.log('输出 persons=' + persons.length + ' chapters=' + chapters.length + ' entries=' + out.meta.entries);
for (const p of top) {
  const cnt = Object.values(p.chapterCounts).reduce((s, v) => s + v, 0);
  console.log(p.name.padEnd(4), 'entryCount=' + String(p.entryCount).padStart(3), '矩阵命中=' + String(cnt).padStart(3), '门类数=' + Object.keys(p.chapterCounts).length);
}
