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
// 三卷形制按版本学（上卷德行—文学 id1-4、中卷方正—豪爽 id5-13、下卷容止—仇隙 id14-36）
for (const ch of U) { VOL_OF[ch.title] = vol; if (ch.id === 4) vol = '中卷'; if (ch.id === 13) vol = '下卷'; }
const entries = [];
for (const ch of U) for (const it of ch.items) {
  entries.push({ ch: ch.title, volume: VOL_OF[ch.title], seq: it.seq, body: it.simp || '', anno: it.anno || '', all: (it.simp || '') + (it.anno || '') });
}
console.log('语料条目:', entries.length);

// ---------- 1. 名物意象（ArtifactInstance）----------
// 候选词表仅作检索种子，命中为 0 者自动剔除；统计值全部来自真实文本。
// 已剔除的词（依据逐字抽样验证）：
//   · 单字姓氏：阮、羊、鹿（仅「鉅鹿太守」官地名）、梅（仅「杨梅」「梅仲真」人名）、蝉（「蝉连」叠音）、
//     龟/菊/杏/莲（命中为 0 或仅注中孤例）
//   · 动词/抽象义：被（「被收/被害」）、带（「带金佩紫/带晋陵郡」）、竹（多为「竹林七贤」人名）
//   · 歧义高：雀（孔雀/铜雀/燕雀）、镜（水镜）、冠（弱冠/冠军）、巾（角巾/手巾，保留但要求前字为虚词）、
//     履（履屐之间）、茶（仅 1 例）、瓜（阿瓜人称作谓）、犬（虎犬屯）、鹰（季鹰为人名）
const ARTIFACT_WORDS = [
  '麈尾', '五石散', '寒食散', '东床', '屐', '屏风', '榻', '枕', '棋', '围棋', '笛', '筝', '瑟', '笙', '鼓', '琴',
  '酒', '鱼', '鹤', '驴', '马',
  '松', '柏', '桃', '兰', '桑',
  '扇', '剑', '刀', '席', '衣', '车', '船', '园', '堂'
];
// 单字词在古文中歧义大，只在正文检索；多字词（麈尾/五石散等）歧义低，正文+刘注皆检索。
const SHORT_WORDS = new Set(['棋', '笛', '筝', '瑟', '笙', '鼓', '琴', '酒', '鱼', '鹤', '驴', '马', '松', '柏', '桃', '兰', '桑', '扇', '剑', '刀', '席', '衣', '车', '船', '园', '堂']);
// 命中时其前一字符必须在白名单内，否则视为跨词误命中（如「司马德操」中的「马」、「弱冠」中的「冠」）。
// 白名单以「前字为标点/语气/虚词/动词尾」为判据；姓氏类前字（王/谢/阮/羊/司/裴/崔等）不列入。
const PREV_OK = /[。！？，、；：「」“”'’\s不有之与于是以而及或为在从将便即更又亦皆其此余吾汝尔彼人君卿公卿士何谁]$/;
// 命中字符的后一字符黑名单：这些组合中目标词是人名/官称的一部分，非名物。
// 车骑＝车骑将军简称（官称）、车武子／车胤＝人名；马援／马融＝人名、马曹＝官职。
const NEXT_BAD = { '车': /[骑武胤]/, '马': /[援融曹]/ };
const countHits = (text, w) => hitPositions(text, w).length;
// 单字词返回通过过滤的命中位置；多字词直接定位全部出现处。
const hitPositions = (text, w) => {
  if (w.length > 1) {
    const out = [];
    let p = -1;
    while ((p = text.indexOf(w, p + 1)) >= 0) out.push(p);
    return out;
  }
  const out = [];
  let p = -1;
  while ((p = text.indexOf(w, p + 1)) >= 0) {
    if (p === 0) { out.push(p); continue; }
    const prev = text[p - 1], next = text[p + w.length];
    if (w === '马' && prev === '司') continue; // 「司马」为姓氏，非名物
    if (!PREV_OK.test(prev)) continue;
    if (NEXT_BAD[w] && next && NEXT_BAD[w].test(next)) continue;
    out.push(p);
  }
  return out;
};
const artifactAgg = {};
for (const w of ARTIFACT_WORDS) artifactAgg[w] = { name: w, count: 0, chapters: {}, samples: [] };
for (const e of entries) {
  for (const w of ARTIFACT_WORDS) {
    const text = SHORT_WORDS.has(w) ? e.body : e.all;
    const n = countHits(text, w);
    if (n > 0) {
      const a = artifactAgg[w];
      a.count += n;
      a.chapters[e.ch] = (a.chapters[e.ch] || 0) + n;
      (e.artSet = e.artSet || new Set()).add(w);
      if (a.samples.length < 3) {
        const src = e.body.includes(w) ? e.body : e.anno;
        const ps = hitPositions(src, w);
        const p = ps.length ? ps[0] : src.indexOf(w);
        a.samples.push({ ch: e.ch, seq: e.seq, quote: src.slice(Math.max(0, p - 12), p + w.length + 12) });
      }
    }
  }
}
const artifacts = Object.values(artifactAgg)
  .filter(a => a.count > 0)
  .sort((a, b) => b.count - a.count);

// ---------- 2. 地理空间（PlaceInstance）----------
// 「竹林」已剔除：经逐条核验，28 次命中全为书名《竹林七贤论》（刘注引），非地理名词。
const PLACE_WORDS = [
  '会稽', '山阴', '建康', '京口', '武昌', '襄阳', '洛阳', '长安', '成都', '江陵', '武陵', '长沙', '建业', '石头城',
  '金谷', '兰亭', '新亭', '虎丘', '庐山', '衡山', '泰山', '东海', '虎林', '牛渚', '石城', '曲阿', '历阳',
  '颖川', '颍川', '陈郡', '琅邪', '琅琊', '太原', '清河', '河东', '河内', '汝南', '南阳', '吴郡', '丹阳', '淮南', '豫章', '庐江', '新安', '武陵', '零陵', '广陵', '平原', '中山', '魏郡', '颍昌',
  '吴', '蜀', '楚', '齐', '鲁', '梁', '燕', '赵', '荆州', '扬州', '豫州', '雍州', '梁州'
];
const PLACE_SHORT = new Set(['吴', '蜀', '楚', '齐', '鲁', '梁', '燕', '赵']);
// 单字地名的后字黑名单：这些组合中目标字实为人名、谥号称谓或书名的一部分，非地名。
// 逐字核验后剔除的整体词：徐（31 次全为人名「徐孺子」）、秦（6 次全为「秦丞相」人名官称）。
const PLACE_NEXT_BAD = { '魏': /[武志略书元]/, '鲁': /[哀子褒]/, '燕': /[饮]/ };
// 地名计数：单字地名套用后字黑名单，剔除人名/谥号称谓/书名内的同名汉字。
const countPlaceHits = (text, w) => {
  const bad = PLACE_NEXT_BAD[w];
  if (!bad) return text.split(w).length - 1;
  let n = 0, p = -1;
  while ((p = text.indexOf(w, p + 1)) >= 0) {
    const next = text[p + w.length];
    if (next && bad.test(next)) continue;
    n++;
  }
  return n;
};
const placeAgg = {};
for (const w of PLACE_WORDS) placeAgg[w] = { name: w, count: 0, chapters: {}, samples: [] };
for (const e of entries) {
  for (const w of PLACE_WORDS) {
    const text = PLACE_SHORT.has(w) ? e.body : e.all;
    const n = countPlaceHits(text, w);
    if (n > 0) {
      const a = placeAgg[w];
      a.count += n;
      a.chapters[e.ch] = (a.chapters[e.ch] || 0) + n;
      (e.placeSet = e.placeSet || new Set()).add(w);
      if (a.samples.length < 3) {
        const src = e.body.includes(w) ? e.body : e.anno;
        const p = src.indexOf(w);
        a.samples.push({ ch: e.ch, seq: e.seq, quote: src.slice(Math.max(0, p - 12), p + w.length + 12) });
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

// ---------- 6b. 门阀 × 名物 × 地域 交叉统计（基于每则文本真实检索）----------
// 方法：逐则文本直接检索门阀成员姓名、名物词与地名，统计共现则数（一条则同时含「谢安」与「麈尾」即记 1 次）。
// 说明：persons 的 entryCount 由建边规则统计，与子串检索口径不同，故此处统一以本则文本检索为准，二者不混用。
const clanMemberNames = {};
for (const p of P.persons) {
  if (!p.clan) continue;
  (clanMemberNames[p.clan] = clanMemberNames[p.clan] || []).push(p.name);
}
const cross = [];
for (const clan of clans.slice(0, 12)) {
  const names = clanMemberNames[clan.name] || [];
  const hasClan = (e) => names.some(n => e.all.includes(n));
  const byArtifact = {}, byPlace = {};
  let entryHit = 0;
  for (const e of entries) {
    if (!hasClan(e)) continue;
    entryHit++;
    for (const w of e.artSet || []) byArtifact[w] = (byArtifact[w] || 0) + 1;
    for (const w of e.placeSet || []) byPlace[w] = (byPlace[w] || 0) + 1;
  }
  const topArt = Object.entries(byArtifact).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ name: k, n: v }));
  const topPl = Object.entries(byPlace).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ name: k, n: v }));
  cross.push({ clan: clan.name, size: clan.size, entryHit, topArtifacts: topArt, topPlaces: topPl });
}
// 单则同时含名物+地名的配对（体现「雅集」式共现，如兰亭+麈尾）
const pairAgg = {};
for (const e of entries) {
  for (const a of e.artSet || []) for (const p of e.placeSet || []) {
    const k = a + '+' + p;
    pairAgg[k] = (pairAgg[k] || 0) + 1;
  }
}
const topPairs = Object.entries(pairAgg).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, n]) => {
  const [a, p] = k.split('+');
  return { artifact: a, place: p, n };
});

// ---------- 6c. 对话体 vs 叙述体（DiscourseType）----------
// 口径全部为正文（正文 = 刘义庆原文，非刘注）内的可计数事实：
//   · 对话引语对数 = 正文中成对引号「“…”」的对数。全书引号 3612 枚，其中 6 则引号为奇数
//     （如言语_86 以悬空引号结尾），按则向下取整后得 1803 对；悬空引号不构成引语对，故不计入。
//   · 引导词 = 曰／云／谓／语／告／答 等动词在正文中出现次数（经前字白名单 + 后字黑名单过滤）
//   · 密度 = 每千字引语对数（分母为该则正文字符数），反映「清谈驱动」与「描写驱动」之别
const QUOTE_RE = /[“”]/g;
// 引导词：单字用白名单过滤，多字词直接计数。
// 前字白名单：人物性成分（姓氏/人称/官称尾/虚词/连词/动词尾）+ 标点。
// 与名物白名单不同——引导词前字恰恰「应当」是人名或虚词，故不做姓氏黑名单。
const LEAD_OK = /[。！？，、；：「」“”'’\s云谓语气告答谢对曰言或人君卿公卿公士何谁之与于以而及乃因则遂即便不未尝每尝自今昔尝]$/;
// 后字黑名单：逐字抽样证实的误命中组合。
// 「谓人曰」「谓左右曰」「告左右曰」均为合法引导词，故谓/告不做后字过滤；
// 「所谓」「语言」等固定搭配由 LEAD_PHRASE_BAD 整体剔除。
const LEAD_NEXT_BAD = {
  '云': /[雾芸]/,
  '曰': /[月]/,
  '语': /[言]/,
  '答': /[谢]/
};
// 「所谓」等固定搭配不是引导词，需整体剔除后再计数。
const LEAD_PHRASE_BAD = /所谓|语言|成语|云云|曰月|答谢|告诉/;
const LEAD_WORDS = ['曰', '云', '谓', '语', '告', '答'];
const countLead = (text) => {
  const clean = text.replace(LEAD_PHRASE_BAD, (s) => '□'.repeat(s.length));
  let n = 0;
  for (const w of LEAD_WORDS) {
    let p = -1;
    while ((p = clean.indexOf(w, p + 1)) >= 0) {
      if (p === 0) { n++; continue; }
      const prev = clean[p - 1], next = clean[p + w.length];
      if (!LEAD_OK.test(prev)) continue;
      if (LEAD_NEXT_BAD[w] && next && LEAD_NEXT_BAD[w].test(next)) continue;
      n++;
    }
  }
  return n;
};
const discPerEntry = entries.map(e => {
  const body = e.body || '';
  const q = (body.match(QUOTE_RE) || []).length;
  const quotePairs = Math.floor(q / 2);
  const lead = countLead(body);
  const chars = body.replace(/\s/g, '').length;
  return { ch: e.ch, seq: e.seq, volume: e.volume, chars, quotePairs, lead,
    density: chars ? +(quotePairs / chars * 1000).toFixed(2) : 0, hasDialogue: quotePairs > 0 };
});
const volAgg = {};
for (const d of discPerEntry) {
  const v = volAgg[d.volume] = volAgg[d.volume] || { entries: 0, quotePairs: 0, lead: 0, chars: 0, withDialogue: 0 };
  v.entries++; v.quotePairs += d.quotePairs; v.lead += d.lead; v.chars += d.chars;
  if (d.hasDialogue) v.withDialogue++;
}
const byChapDisc = {};
for (const d of discPerEntry) {
  const c = byChapDisc[d.ch] = byChapDisc[d.ch] || { ch: d.ch, volume: d.volume, entries: 0, quotePairs: 0, lead: 0, chars: 0, withDialogue: 0 };
  c.entries++; c.quotePairs += d.quotePairs; c.lead += d.lead; c.chars += d.chars;
  if (d.hasDialogue) c.withDialogue++;
}
const discourseChapters = Object.values(byChapDisc).map(c => ({
  ch: c.ch, volume: c.volume, entries: c.entries, chars: c.chars,
  quotePairs: c.quotePairs, lead: c.lead, withDialogue: c.withDialogue,
  dialogueEntryRatio: +(c.withDialogue / c.entries * 100).toFixed(1),
  density: +(c.quotePairs / c.chars * 1000).toFixed(2)
})).sort((a, b) => b.density - a.density);
const discourseVolumes = Object.entries(volAgg).map(([vol, v]) => ({
  volume: vol, entries: v.entries, chars: v.chars, quotePairs: v.quotePairs, lead: v.lead,
  dialogueEntryRatio: +(v.withDialogue / v.entries * 100).toFixed(1),
  density: +(v.quotePairs / v.chars * 1000).toFixed(2)
}));
// 引语最长的 15 则（「清谈实录」样本），供前端展示原文
const topDialogue = [...discPerEntry].sort((a, b) => b.quotePairs - a.quotePairs || b.chars - a.chars).slice(0, 15).map(d => {
  const e = entries.find(x => x.ch === d.ch && x.seq === d.seq);
  return { ch: d.ch, seq: d.seq, volume: d.volume, quotePairs: d.quotePairs, lead: d.lead,
    chars: d.chars, density: d.density, text: (e && e.body || '').slice(0, 220) };
});
const discTotal = {
  entries: discPerEntry.length,
  chars: discPerEntry.reduce((s, d) => s + d.chars, 0),
  quotePairs: discPerEntry.reduce((s, d) => s + d.quotePairs, 0),
  lead: discPerEntry.reduce((s, d) => s + d.lead, 0),
  withDialogue: discPerEntry.filter(d => d.hasDialogue).length
};
discTotal.dialogueEntryRatio = +(discTotal.withDialogue / discTotal.entries * 100).toFixed(1);
discTotal.density = +(discTotal.quotePairs / discTotal.chars * 1000).toFixed(2);
console.log('对话体: 引语对', discTotal.quotePairs, '| 引导词', discTotal.lead, '| 含对话则', discTotal.withDialogue + '/' + discTotal.entries, '| 密度', discTotal.density);
console.log('门类密度前 5:', discourseChapters.slice(0, 5).map(d => d.ch + d.density).join(' '));

// ---------- 6d. 称谓体系（AddressForm）----------
// 口径：在《世说新语》正文（不含刘注）中对 366 位人物实例的称呼形态逐串计数，
//   · 称名（name）＝姓名原样，如「王戎」「桓玄」；
//   · 称字（courtesy）＝姓＋表字，如「王夷甫」「桓元子」；
//   · 称官爵（title）＝官爵／字号／小字等其他别名，如「谢太傅」「刘尹」「王大」。
// 关键处理：
//   · 表字在数据源中存为繁体（如「處仲」「弘遠」「敬倫」），须转简体后再匹配简体系正文；
//   · 正文本身繁简并存（如「王濟」/「王济」分属不同条目），故各形态的繁、简两种写法
//     分别检索后合并计入同一形态，避免漏计；
//   · 各形态串先并入一个 Set 去重——aliases 里常已含「姓＋字」形式（如「王仲祖」「王夷甫」），
//     去重前会把这类串双计（王衍 28→56 的错误由此而来）；
//   · 小字（sobriquet）字段在数据源中为同一错值「也」，不可使用。
const TRAD2SIMP = { '處': '处', '遠': '远', '倫': '伦', '規': '规', '簡': '简', '髙': '高', '脩': '修', '齡': '龄',
  '輔': '辅', '國': '国', '揚': '扬', '將': '将', '軍': '军', '勝': '胜', '榮': '荣', '喬': '乔', '護': '护',
  '驥': '骥', '淵': '渊', '義': '义', '範': '范', '穉': '稚', '禮': '礼', '產': '产', '師': '师', '達': '达',
  '龍': '龙', '風': '风', '純': '纯', '無': '无' };
const toSimp = (s) => [...s].map(ch => TRAD2SIMP[ch] || ch).join('');
// 全书正文（仅刘义庆原文，不含刘注），以 \n 分隔各则避免跨则连缀造成误命中
const fullBody = entries.map(e => e.body).join('\n');
const occCount = (str, text) => {
  if (!str) return 0;
  let n = 0, p = -1;
  while ((p = text.indexOf(str, p + 1)) >= 0) n++;
  return n;
};
// 按门类建立正文索引（供分门类交叉观察）
const chapBody = {};
for (const e of entries) (chapBody[e.ch] = chapBody[e.ch] || []).push(e.body);
for (const k of Object.keys(chapBody)) chapBody[k] = chapBody[k].join('\n');
// 每人的形态集合：本名 + 姓＋表字(简) + aliases(繁+简两种写法)，全部去重
const addrPerPerson = P.persons.map(p => {
  const surn = p.name.slice(0, 1);
  const ziSimp = p.courtesy ? toSimp(surn + p.courtesy) : '';
  const rawAliases = p.aliases || [];
  const forms = new Set([p.name]);
  if (ziSimp) forms.add(ziSimp);
  for (const a of rawAliases) { forms.add(a); const s = toSimp(a); if (s !== a) forms.add(s); }
  const byForm = [];
  for (const f of forms) {
    const kind = f === p.name ? 'name' : (ziSimp && f === ziSimp ? 'courtesy' : 'title');
    const n = occCount(f, fullBody);
    const raw = rawAliases.find(a => a === f || toSimp(a) === f) || '';
    byForm.push({ form: f, kind, n, raw: (raw && raw !== f) ? raw : '' });
  }
  const chapters = {};
  for (const [k, txt] of Object.entries(chapBody)) {
    const row = { name: 0, courtesy: 0, title: 0 };
    for (const b of byForm) if (b.n) row[b.kind] += occCount(b.form, txt);
    if (row.name + row.courtesy + row.title > 0) chapters[k] = row;
  }
  return { name: p.name, entryCount: p.entryCount, clan: p.clan || '', byForm, chapters,
    total: byForm.reduce((s, b) => s + b.n, 0) };
});
// 三类合计（按类求和，而非取每个类首形态）
const sumKind = (kind) => addrPerPerson.reduce((s, p) => s + p.byForm.filter(b => b.kind === kind).reduce((x, b) => x + b.n, 0), 0);
const addrTotals = { name: sumKind('name'), courtesy: sumKind('courtesy'), title: sumKind('title'), persons: P.persons.length };
addrTotals.total = addrTotals.name + addrTotals.courtesy + addrTotals.title;
// 称呼命中前 20 位人物
const addrTop = [...addrPerPerson].sort((a, b) => b.total - a.total || b.entryCount - a.entryCount).slice(0, 20);
// 三类形态分门类分布（仅计 Top20 人物，控制体量）
const addrByChap = Object.keys(chapBody).map(k => {
  const row = { ch: k, volume: VOL_OF[k] || '', name: 0, courtesy: 0, title: 0 };
  for (const p of addrTop) { const c = p.chapters[k]; if (!c) continue; row.name += c.name; row.courtesy += c.courtesy; row.title += c.title; }
  return { ...row, total: row.name + row.courtesy + row.title };
}).filter(r => r.total > 0).sort((a, b) => b.total - a.total);
// 官爵型 / 称字型形态频次（同形态繁简合并，form 取简体、raw 记繁体原形）
const aggForm = (kind) => {
  const m = new Map();
  for (const p of addrPerPerson) for (const b of p.byForm) {
    if (b.kind !== kind || !b.n) continue;
    const cur = m.get(b.form) || { person: p.name, form: b.form, raw: b.raw, n: 0 };
    cur.n += b.n; if (!cur.raw && b.raw) cur.raw = b.raw; m.set(b.form, cur);
  }
  return [...m.values()].sort((a, b) => b.n - a.n);
};
const titleForms = aggForm('title');
const courtesyForms = aggForm('courtesy');
console.log('称谓: 称名', addrTotals.name, '| 称字', addrTotals.courtesy, '| 称官爵', addrTotals.title, '| 合计', addrTotals.total);
console.log('官爵型前 6:', titleForms.slice(0, 6).map(t => t.form + t.n).join(' '));
console.log('称字型前 6:', courtesyForms.slice(0, 6).map(t => t.form + t.n).join(' '));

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
  places: places.length,
  quotePairs: discTotal.quotePairs,
  leadWords: discTotal.lead,
  dialogueEntryRatio: discTotal.dialogueEntryRatio,
  addressName: addrTotals.name,
  addressCourtesy: addrTotals.courtesy,
  addressTitle: addrTotals.title
};

const out = {
  meta: { generatedAt: '2026-12-07', axis: 'A6 主题研究轴', source: '由 1,130 则正文与 3,186 段刘注真实检索/计数产出，未引入外部臆造数值', note: '名物与地名候选词表仅作检索种子，命中为 0 者已自动剔除；单字词经前字白名单过滤姓氏与虚化用法（如「司马」中的「马」不计）；品藻目题取自正文含「如」「若」的短句原文，已剔除「如何/如此/如初」等虚化；门阀×名物×地域交叉统计以每则文本直接检索为准。对话体统计口径：对话引语对数＝正文成对引号「“…”」的对数，全书 3612 枚引号中有 6 则引号为奇数（悬空引号），按则向下取整后为 1803 对；引导词＝曰／云／谓／语／告／答六字经前字白名单＋后字黑名单过滤后的计数，已剔除「所谓／语言／云云／曰月」等固定搭配；密度＝每千字引语对数。' },
  corpus,
  citedBooks: C.citedBooks,
  artifacts,
  places,
  density: { overall: corpus.overallDensity, byChapter, topDense },
  appraisals: { total: appraisalUniq.length, byChapter: Object.keys(appraisalByCh).map(k => ({ ch: k, n: appraisalByCh[k].length, items: appraisalByCh[k].slice(0, 8) })), all: appraisalUniq },
  network,
  clans,
  cross: { byClan: cross, pairs: topPairs },
discourse: { total: discTotal, byVolume: discourseVolumes, byChapter: discourseChapters, topEntries: topDialogue },
  address: { totals: addrTotals, topPersons: addrTop, byChapter: addrByChap, titleForms, courtesyForms }
};
fs.writeFileSync('data/shishuo-research.js', '// 《世说新语》主题研究统计（A6 主题研究轴）\n// 由 tools/gen_research_topics.js 从 1,130 则正文 + 3,186 段刘注真实检索产出\nwindow.SHISHUO_RESEARCH = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('名物:', artifacts.length, '| 地名:', places.length, '| 品藻:', appraisalUniq.length, '| 士族:', clans.length);
console.log('宏观:', JSON.stringify(corpus));
console.log('写入 data/shishuo-research.js');