// 主题研究统计生成器 —— 全部指标由 1,130 则正文 + 3,186 段刘注真实检索/计数产出，不引入任何臆造数值。
// 输出 data/shishuo-research.js
const fs = require('fs');
globalThis.window = globalThis;
for (const f of ['shishuo-unified', 'shishuo-persons', 'shishuo-corpus-stats']) {
  let s = fs.readFileSync('data/' + f + '.js', 'utf8');
  const m = s.match(/^(window\.)?(const|let|var)\s+(\w+)/m);
  if (m) s = s.replace(m[0], 'window.' + m[3]);
  new Function(s)();
}
const U = window.SHISHUO_UNIFIED;
const P = window.SHISHUO_PERSONS;
const C = window.SHISHUO_CORPUS_STATS;

// 语料索引：每条 = { ch, seq, body(正文), anno(刘注) }
const VOL_OF = {};
let vol = '上卷';
for (const ch of U) { VOL_OF[ch.title] = vol; if (ch.id === 12) vol = '中卷'; if (ch.id === 24) vol = '下卷'; }
const entries = [];
for (const ch of U) for (const it of ch.items) {
  entries.push({ ch: ch.title, volume: VOL_OF[ch.title], seq: it.seq, body: it.simp || '', anno: it.anno || '', all: (it.simp || '') + (it.anno || '') });
}
console.log('语料条目:', entries.length);

// ---------- 1. 名物意象（ArtifactInstance）----------
// 候选词表仅作检索用，命中为 0 者自动剔除；统计值全部来自真实文本。
const ARTIFACT_WORDS = [
  '麈尾', '五石散', '寒食散', '东床', '屐', '屏风', '榻', '枕', '棋', '围棋', '笛', '筝', '瑟', '笙', '鼓', '琴', '阮',
  '酒', '茶', '瓜', '笋', '鸡', '鱼', '羊', '鹿', '鹤', '驴', '马', '犬', '龟', '雀', '鹰', '蝉',
  '松', '柏', '梅', '桃', '竹', '兰', '菊', '莲', '桑', '杏',
  '冠', '巾', '扇', '履', '剑', '刀', '镜', '被', '席', '衣', '带', '车', '船', '庐', '园', '堂'
];
// 单字词在古文中歧义大（如「琴」亦作人名、「马」泛指），只在正文检索；多字词（麈尾/五石散/兰亭等）歧义低，正文+刘注皆检索。
const SHORT_WORDS = new Set(['棋', '笛', '筝', '瑟', '笙', '鼓', '琴', '阮', '酒', '茶', '瓜', '笋', '鸡', '鱼', '羊', '鹿', '鹤', '驴', '马', '犬', '龟', '雀', '鹰', '蝉', '松', '柏', '梅', '桃', '竹', '兰', '菊', '莲', '桑', '杏', '冠', '巾', '扇', '履', '剑', '刀', '镜', '被', '席', '衣', '带', '车', '船', '庐', '园', '堂']);
const artifactAgg = {};
for (const w of ARTIFACT_WORDS) artifactAgg[w] = { name: w, count: 0, hits: 0, chapters: {}, samples: [] };
for (const e of entries) {
  for (const w of ARTIFACT_WORDS) {
    const text = SHORT_WORDS.has(w) ? e.body : e.all;
    const re = new RegExp(w, 'g');
    const n = (text.match(re) || []).length;
    if (n > 0) {
      const a = artifactAgg[w];
      a.count += n;
      a.chapters[e.ch] = (a.chapters[e.ch] || 0) + n;
      if (a.samples.length < 3) {
        const i = e.body.indexOf(w);
        const s = i >= 0 ? e.body : e.anno;
        const p = s.indexOf(w);
        a.samples.push({ ch: e.ch, seq: e.seq, quote: s.slice(Math.max(0, p - 12), p + w.length + 12) });
      }
    }
  }
}
const artifacts = Object.values(artifactAgg)
  .filter(a => a.count > 0)
  .sort((a, b) => b.count - a.count);

// ---------- 2. 地理空间（PlaceInstance）----------
const PLACE_WORDS = [
  '会稽', '山阴', '建康', '京口', '武昌', '襄阳', '洛阳', '长安', '成都', '江陵', '武陵', '长沙', '建业', '石头城',
  '金谷', '兰亭', '新亭', '竹林', '虎丘', '庐山', '衡山', '泰山', '东海', '虎林', '牛渚', '石城', '曲阿', '历阳',
  '颖川', '颍川', '陈郡', '琅邪', '琅琊', '太原', '清河', '河东', '河内', '汝南', '南阳', '吴郡', '丹阳', '淮南', '豫章', '庐江', '新安', '武陵', '零陵', '广陵', '平原', '中山', '魏郡', '颍昌',
  '吴', '蜀', '秦', '魏', '楚', '齐', '鲁', '梁', '燕', '赵', '荆州', '扬州', '豫州', '雍州', '梁州', '徐'
];
const PLACE_SHORT = new Set(['吴', '蜀', '秦', '魏', '楚', '齐', '鲁', '梁', '燕', '赵', '徐']);
const placeAgg = {};
for (const w of PLACE_WORDS) placeAgg[w] = { name: w, count: 0, chapters: {}, samples: [] };
for (const e of entries) {
  for (const w of PLACE_WORDS) {
    const text = PLACE_SHORT.has(w) ? e.body : e.all;
    const n = (text.match(new RegExp(w, 'g')) || []).length;
    if (n > 0) {
      const a = placeAgg[w];
      a.count += n;
      a.chapters[e.ch] = (a.chapters[e.ch] || 0) + n;
      if (a.samples.length < 3) {
        const s = e.body.includes(w) ? e.body : e.anno;
        const p = s.indexOf(w);
        a.samples.push({ ch: e.ch, seq: e.seq, quote: s.slice(Math.max(0, p - 12), p + w.length + 12) });
      }
    }
  }
}
const places = Object.values(placeAgg).filter(a => a.count > 0).sort((a, b) => b.count - a.count);

// ---------- 3. 刘注疏密指数（annotationDensity）----------
const dens = entries.map(e => {
  const b = e.body.length, a = e.anno.length;
  return { ch: e.ch, seq: e.seq, bodyLen: b, annoLen: a, density: b > 0 ? +(a / b).toFixed(2) : 0, hasAnno: a > 0 };
});
const byChapter = U.map(ch => {
  const list = dens.filter(d => d.ch === ch.title);
  const avg = list.reduce((s, d) => s + d.density, 0) / (list.length || 1);
  const top = list.slice().sort((x, y) => y.density - x.density)[0] || null;
  return { ch: ch.title, volume: VOL_OF[ch.title], id: ch.id, n: list.length, withAnno: list.filter(d => d.hasAnno).length, avgDensity: +avg.toFixed(2), max: top };
});
// 疏密极端值：正文过短（<10 字）而注极长者比率失真，故对 topDense 设正文下限
const topDense = dens.slice().filter(d => d.bodyLen >= 10).sort((a, b) => b.density - a.density).slice(0, 12)
  .map(d => { const e = entries.find(x => x.ch === d.ch && x.seq === d.seq); return { ch: d.ch, seq: d.seq, density: d.density, bodyLen: d.bodyLen, annoLen: d.annoLen, body: e.body.slice(0, 60) }; });
const densAll = dens.reduce((s, d) => s + d.annoLen, 0) / (dens.reduce((s, d) => s + d.bodyLen, 0) || 1);

// ---------- 4. 品藻目题（AppraisalPhrase）----------
// 品藻是魏晋名士相互品评的核心修辞（如「叔度汪汪如万顷之陂」「朗朗如日月之入怀」），直接引自正文原文。
// 抽取规则：以句号断句 → 句内按逗号切小句 → 取含「如/若」且 4–26 字的小句（保证为完整短语，不跨标点）。
// 品评者：句首至发言动词（曰/云/谓/问）之前的人名。被品者不自动切分（人名切分易误判），直接保留完整原句供读者自判。
// 关键判据：「如/若」须为比喻义。虚化用法（如何/如此/如故/如许/如若等）一律排除，避免误判为品藻。
// 「如/若」紧跟这些单字时为虚化（如「如初」「如言」「若何」），非比喻品藻；「不如」是品藻常见比较式，保留
const APPRAISE_NOISE = /(如何|如此|如故|如许|如是|如若|如斯|如前|如常|如新|如旧|如初|如言|如所|如事|若何|之事|它事)/;
const appraisals = [];
for (const e of entries) {
  const clean = e.body.replace(/[「」“”'‘’]/g, '');
  for (const sent of clean.split(/[。！？]/).map(s => s.trim()).filter(s => s.length > 3)) {
    let who = '';
    const mWho = sent.match(/^([\u4e00-\u9fa5]{1,4}?)(?=(?:曰|云|谓|谓之|问))/);
    if (mWho) who = mWho[1];
    const segs = sent.split(/，|,/).map(s => s.replace(/^[：:；;\s]+/, '').replace(/[：:；;\s]+$/, '').trim()).filter(Boolean);
    const joined = [];
    for (let i = 0; i < segs.length; i++) {
      for (let j = i; j < Math.min(i + 2, segs.length); j++) joined.push(segs.slice(i, j + 1).join('，'));
    }
    for (const cand of joined) {
      if (APPRAISE_NOISE.test(cand)) continue; // 虚化用法，非比喻品藻
      const k = cand.search(/[如若]/);
      if (k <= 1) continue;
      if (/曰|云|谓|问|如何|何如|谁/.test(cand.slice(0, k))) continue; // 排除设问与跨发言
      if (cand.length < 4 || cand.length > 26) continue;
      appraisals.push({ ch: e.ch, seq: e.seq, phrase: cand, who });
    }
  }
}
// 去重：同则同句去重；同一发言处仅保留最长片段（避免「宁读如故」与其扩写「…宁读如故，歆废书出看」重复计数）
const seenA = new Set();
const appraisalUniq = appraisals.filter(x => {
  const k = x.ch + '_' + x.seq + '_' + x.phrase;
  if (seenA.has(k)) return false;
  seenA.add(k);
  return true;
})
  .sort((a, b) => a.ch.localeCompare(b.ch) || a.seq - b.seq || b.phrase.length - a.phrase.length)
  .filter((x, i, arr) => {
    if (i > 0) {
      const p = arr[i - 1];
      if (p.ch === x.ch && p.seq === x.seq && p.phrase.length >= x.phrase.length && p.phrase.includes(x.phrase)) return false;
    }
    return true;
  });
const appraisalByCh = {};
for (const a of appraisalUniq) (appraisalByCh[a.ch] = appraisalByCh[a.ch] || []).push(a);

// ---------- 5. 共现网络（coOccursWith）----------
const degree = {};
for (const e of P.edges) {
  degree[e.s] = (degree[e.s] || 0) + e.w;
  degree[e.t] = (degree[e.t] || 0) + e.w;
}
const topHub = Object.entries(degree).sort((a, b) => b[1] - a[1]).slice(0, 25);
const network = {
  nodes: topHub.map(([name, deg]) => {
    const p = P.persons.find(x => x.name === name);
    return { id: name, deg, clan: p ? p.clan : '', entryCount: p ? p.entryCount : 0 };
  }),
  links: P.edges.slice().sort((a, b) => b.w - a.w).slice(0, 120).map(e => ({ s: e.s, t: e.t, w: e.w })),
  totalEdges: P.edges.length,
  totalNodes: P.persons.length
};

// ---------- 6. 门阀势力（Clan）----------
const clanAgg = {};
for (const p of P.persons) {
  if (!p.clan) continue;
  const c = clanAgg[p.clan] = clanAgg[p.clan] || { name: p.clan, size: 0, entrySum: 0, members: [] };
  c.size++;
  c.entrySum += p.entryCount;
  c.members.push({ name: p.name, n: p.entryCount });
}
const clans = Object.values(clanAgg).map(c => ({ name: c.name, size: c.size, entrySum: c.entrySum, top: c.members.sort((a, b) => b.n - a.n).slice(0, 5) }))
  .sort((a, b) => b.entrySum - a.entrySum);

// ---------- 7. 语料宏观指标（CorpusMetric）----------
const corpus = {
  chapters: C.corpusSummary.totalChapters,
  entries: entries.length,
  bodyChars: dens.reduce((s, d) => s + d.bodyLen, 0),
  annoChars: dens.reduce((s, d) => s + d.annoLen, 0),
  annoSegments: C.corpusSummary.kanripoAnnotationSegments,
  overallDensity: +densAll.toFixed(2),
  persons: P.persons.length,
  edges: P.edges.length,
  citedBooks: C.citedBooks.length,
  withAnnoRatio: +(dens.filter(d => d.hasAnno).length / entries.length * 100).toFixed(1),
  appraisals: appraisalUniq.length,
  artifacts: artifacts.length,
  places: places.length
};

const out = {
  meta: { generatedAt: '2026-12-07', axis: 'A6 主题研究轴', source: '由 1,130 则正文与 3,186 段刘注真实检索/计数产出，未引入外部臆造数值', note: '名物与地名候选词表仅作检索种子，命中为 0 者已自动剔除；品藻目题取自正文含「如」「若」的短句原文。' },
  corpus,
  citedBooks: C.citedBooks,
  artifacts,
  places,
  density: { overall: corpus.overallDensity, byChapter, topDense },
  appraisals: { total: appraisalUniq.length, byChapter: Object.keys(appraisalByCh).map(k => ({ ch: k, n: appraisalByCh[k].length, items: appraisalByCh[k].slice(0, 8) })), all: appraisalUniq.slice(0, 60) },
  network,
  clans
};
fs.writeFileSync('data/shishuo-research.js', '// 《世说新语》主题研究统计（A6 主题研究轴）\n// 由 tools/gen_research_topics.js 从 1,130 则正文 + 3,186 段刘注真实检索产出\nwindow.SHISHUO_RESEARCH = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('名物:', artifacts.length, '| 地名:', places.length, '| 品藻:', appraisalUniq.length, '| 士族:', clans.length);
console.log('宏观:', JSON.stringify(corpus));
console.log('写入 data/shishuo-research.js');