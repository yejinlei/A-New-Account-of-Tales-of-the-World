// 由 shishuo-gloss.js 派生「文言语法」独立层数据（虚词功能归纳 + 特殊句式）
// 输出：data/shishuo-grammar.js    key = "门_则号"
// 说明：完全基于逐词词性标注(pos)、虚词功能义(func/baihua)与句式标注(patterns)，
//       不做任何无出处的生成，保证每一则的语法点都是从已有精校数据机械归纳而来。
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const raw = fs.readFileSync(path.join(root, 'data', 'shishuo-gloss.js'), 'utf8');
const s = raw.indexOf('{'), e = raw.lastIndexOf('}');
const G = JSON.parse(raw.slice(s, e + 1));

// 虚词词性集合（古汉语常见虚词类别）
const FUNCTION_POS = new Set(['u', 'p', 'c', 'd', 'r', 'y', 'e', 'o', 'h']);

const out = { _meta: { total: 0, source: 'derived from shishuo-gloss.js (pos + func + patterns)', generated: new Date().toISOString().slice(0, 10) } };

for (const key in G) {
  if (key === '_meta') continue;
  const it = G[key];
  if (!it || !it.tokens) continue;

  // 1) 虚词功能归纳：按词聚合其出现次数与功能义项
  const particleMap = {}; // w -> { w, pos, positions:[], funcs:Set, baihua:Set }
  for (const t of it.tokens) {
    const isFunc = t.func || FUNCTION_POS.has(t.pos);
    if (!isFunc) continue;
    if (t.pos === 'x' || t.pos === 'eng') continue;
    const w = t.w;
    if (!particleMap[w]) particleMap[w] = { w, pos: t.pos, zh: t.zh, count: 0, funcs: [], baihua: [] };
    const p = particleMap[w];
    p.count++;
    if (t.func && !p.funcs.includes(t.func)) p.funcs.push(t.func);
    if (t.baihua && !p.baihua.includes(t.baihua)) p.baihua.push(t.baihua);
  }

  const particles = Object.values(particleMap)
    .filter(p => p.funcs.length || p.baihua.length) // 只保留带功能义的虚词
    .sort((a, b) => b.count - a.count)
    .map(p => ({ w: p.w, zh: p.zh, count: p.count, funcs: p.funcs, baihua: p.baihua }));

  // 2) 特殊句式
  const patterns = (it.patterns || []).map(pt => ({ type: pt.type, note: pt.note }));

  // 3) 词类活用线索：名词/形容词被标为动词性功能时提示（保守：仅当 func 含"作动词/活用"字样）
  const huoyong = [];
  for (const t of it.tokens) {
    if (t.func && /活用|作动词|名词作|形容词作/.test(t.func)) {
      huoyong.push({ w: t.w, note: t.func });
    }
  }

  if (!particles.length && !patterns.length && !huoyong.length) continue;

  out[key] = { key, chapter: it.chapter, seq: it.seq, count: particles.length, particles, patterns, huoyong };
  out._meta.total++;
}

fs.writeFileSync(
  path.join(root, 'data', 'shishuo-grammar.js'),
  '// 《世说新语》文言语法层（由 shishuo-gloss.js 精校数据派生：虚词功能 + 特殊句式 + 活用线索）\nwindow.SHISHUO_GRAMMAR = ' + JSON.stringify(out) + ';\n',
  'utf8'
);

console.log('grammar entries:', out._meta.total, '/', Object.keys(G).length - 1);
