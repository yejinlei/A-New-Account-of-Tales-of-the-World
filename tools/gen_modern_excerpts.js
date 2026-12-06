// 从《世说俗谈》md 正文按篇目提取「含主人公的核心论述段落」作为刘勃原文节选
// 输出 data/modern-excerpts.js（独立文件，不侵入 modern-scholars.js）
const fs = require('fs');
const md = fs.readFileSync('pdf/世说俗谈+-+刘勃.md', 'utf8');
const lines = md.split('\n');

// 正文篇目标题（第320行起，形如「一、篇名」；行尾可能带 \r）
const re = /^([一二三四五六七八九十]+)、(.*?)\r?$/;
const bodyTitles = [];
for (let i = 319; i < lines.length; i++) {
  const m = lines[i].match(re);
  if (m && m[2].length < 40) bodyTitles.push({ no: m[1], title: m[2], line: i + 1 });
}

// modern-scholars 篇目（essay.id 1..34 与正文篇目 0..33 一一对应）
const msSrc = fs.readFileSync('data/modern-scholars.js', 'utf8');
const w = {};
new Function('window', msSrc + '; return window.SHISHUO_MODERN;')(w);
const M = w.SHISHUO_MODERN;
const byId = {};
for (const e of M.essays) byId[e.id] = e;

// 提取每篇正文段落（按空行分段）
function parasOf(st, en) {
  const seg = lines.slice(st - 1, en - 1);
  const paras = [];
  let cur = [];
  for (const l of seg) {
    if (!l.trim()) { if (cur.length) { paras.push(cur.join('')); cur = []; } }
    else cur.push(l.trim());
  }
  if (cur.length) paras.push(cur.join(''));
  return paras;
}

const excerpts = [];
let matched = 0, noPara = 0;
for (let k = 0; k < bodyTitles.length; k++) {
  const t = bodyTitles[k];
  const eid = k + 1; // 正文第k篇 → essay.id = k+1
  const essay = byId[eid];
  const st = t.line, en = k + 1 < bodyTitles.length ? bodyTitles[k + 1].line : lines.length;
  const paras = parasOf(st, en);
  // 主人公名字（figure 剥括号取主名，如「陈蕃（陈仲举）」→陈蕃；「—」→无）
  const figureRaw = (essay && essay.figure) || '';
  const figure = figureRaw.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').replace(/—/g, '').trim();
  let figureList = figure.split(/、|，|,|和|与|、/).map(s => s.trim()).filter(Boolean);
  // 异称映射：正文常以别称/名字简称行文，为特殊主人公补充匹配词（提高命中段数）
  const ALIAS = {
    '晋武帝司马炎': ['晋武帝', '司马炎'],
    '陈蕃（陈仲举）': [], // 已由主名覆盖
  };
  const aliasKey = figureRaw.trim();
  const aliases = (ALIAS[aliasKey] || []).filter(a => !figureList.includes(a));
  figureList = figureList.concat(aliases);
  // 含任一主人公的段落（无主人公时取前3段）
  const hit = figureList.length
    ? paras.filter(p => figureList.some(f => p.includes(f)))
    : [];
  // 段落选择：命中段超过目标数时，均匀间隔采样以覆盖全文（避免只取开篇连续段）
  const TARGET = 4;
  let chosen;
  if (!hit.length) {
    chosen = paras.slice(0, 3);
  } else if (hit.length <= TARGET) {
    chosen = hit;
  } else {
    chosen = [];
    for (let i = 0; i < TARGET; i++) {
      const idx = Math.round(i * (hit.length - 1) / (TARGET - 1));
      chosen.push(hit[idx]);
    }
  }
  if (!chosen.length) { noPara++; continue; }
  // 剥离每段开头的篇目标题（如「一、《世说》亮相第一人」），用已知 title 精确剥离
  const clean = chosen.map(p => {
    let s = p.trim();
    // 若段首为「序号、篇名」则整段剥掉；否则剥掉段首的「序号、」
    const prefix = `^${t.no}、${t.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`;
    if (new RegExp(prefix).test(s)) s = s.replace(new RegExp(prefix), '');
    else s = s.replace(/^[一二三四五六七八九十]+、/, '');
    return s.trim();
  }).filter(Boolean);
  excerpts.push({ eid, title: t.title, figure: figure, figureList, paras: clean, paraCount: paras.length });
  matched++;
}

const out = {
  meta: { generatedAt: '2026-12-06', source: '刘勃《世说俗谈》（浙江文艺出版社，2023）正文按篇目提取', total: excerpts.length, totalPara: excerpts.reduce((s, e) => s + e.paras.length, 0) },
  excerpts
};
fs.writeFileSync('data/modern-excerpts.js', '// 《世说俗谈》各篇刘勃原文节选（由 tools/gen_modern_excerpts.js 从 pdf/世说俗谈+-+刘勃.md 提取）\nwindow.SHISHUO_MODERN_EXCERPTS = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('提取篇数:', matched, '| 无段篇数:', noPara);
console.log('总段落:', out.meta.totalPara);
console.log('第1篇 excerpt 段落数:', (excerpts.find(e => e.eid === 1) || {}).paras?.length);
console.log('写入 data/modern-excerpts.js');
