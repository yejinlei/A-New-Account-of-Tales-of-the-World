// =====================================================================
// 生成 data/shishuo-annotations.js
// 读 assets/annot-dict.js（手工精编注释词典）+ data/shishuo-unified.js（1130 则）
// 为每则生成传统注本式注点：
//   { n:序号, w:被注词, t:释义, cat:类别, ss:[起,止](简体字符位), ts:[起,止]|null(繁体) }
// 繁体位置用 CJK 级 LCS 与简体对齐求得；对齐失败的注点 ts=null（仅简体显示上标）。
// 规则：同词每则只注第一次；长词优先；单字人物名不匹配（防误注）；每则最多 15 条。
// =====================================================================
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
function loadGlobal(file, expr) {
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8') + `;globalThis.__x = ${expr};`, sb);
  return sb.__x;
}

const DICT_NOSB = { window: {} };
vm.createContext(DICT_NOSB);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/annot-dict.js'), 'utf8'), DICT_NOSB);
const DICT = DICT_NOSB.window.SHISHUO_ANNOT_DICT;
const UNIFIED = loadGlobal('data/shishuo-unified.js', 'SHISHUO_UNIFIED');
const LEX = loadGlobal('data/gloss-lexicon.js', 'window.SHISHUO_LEXICON') || {};
const SENSE = require('./lex-sense.js');
const S2T_NOSB = { window: {} };
vm.createContext(S2T_NOSB);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/s2t-char.js'), 'utf8'), S2T_NOSB);
const S2T = S2T_NOSB.window.SHISHUO_S2T_CHAR;
const S2T_VAR = S2T_NOSB.window.SHISHUO_S2T_VARIANTS;
const T2T_MERGE = S2T_NOSB.window.SHISHUO_T2T_MERGE || {};

// ---- 1. 扁平词典：name -> {t, cat}；同名按 person > idiom > place > office > thing > word 取优先 ----
const PRIORITY = { person: 6, idiom: 5, place: 4, office: 3, thing: 2, word: 1 };
const INDEX = new Map(); // name -> {t, cat, len}
for (const cat of Object.keys(DICT)) {
  for (const row of DICT[cat]) {
    const names = cat === 'person' ? row[0] : [row[0]];
    const t = cat === 'person' ? row[1] : row[1];
    for (const n of names) {
      if (!n || !t) continue;
      const prev = INDEX.get(n);
      if (!prev || PRIORITY[cat] > PRIORITY[prev.cat]) {
        INDEX.set(n, { t, cat, len: [...n].length });
      }
    }
  }
}

// 按长度分桶（用于从长到短匹配）
const byLen = new Map();
for (const [name, info] of INDEX.entries()) {
  const L = info.len;
  if (L < 2) continue; // 单字一律不参与自动匹配（之、乎、者、也、走、谢等交由语法层）
  if (!byLen.has(L)) byLen.set(L, []);
  byLen.get(L).push(name);
}
const LENS = [...byLen.keys()].sort((a, b) => b - a);

// ---- 2. 字形归一：把简体 / 异体繁体统一到 opencc 主形繁体，再做字符 LCS ----
// 反向异体表：主形与各异体都映到主形（爲/為→爲，裏/里/裡→裏）
const REV = new Map();
for (const [s, main] of Object.entries(S2T)) {
  REV.set(main, main);
  for (const v of (S2T_VAR[s] || [])) REV.set(v, main);
}
function normChar(ch) {
  if (T2T_MERGE[ch]) return T2T_MERGE[ch];
  if (REV.has(ch)) return REV.get(ch);
  if (S2T[ch]) return S2T[ch];
  return ch;
}
const normStr = (s) => [...s].map(normChar).join('');

// 归一后的字符 LCS，返回 原简体下标 -> 原繁体下标（-1 表示未对上）
function lcsMap(rawSimp, rawTrad) {
  const A = [...normStr(rawSimp)], B = [...normStr(rawTrad)];
  const n = A.length, m = B.length;
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const a2b = new Array(n).fill(-1);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { a2b[i] = j; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return a2b;
}

// 由简体区间求繁体区间：要求映射严格递增，且归一化后与词等长全等。
// 底本繁体脱字、繁简异文（如林公/深公、陶士行/陶士衡）导致对不齐时，返回 null（该注点仅简体显示上标）。
function tradRange(a2b, s0, s1, normWord, rawTrad) {
  const ps = [];
  for (let k = s0; k < s1; k++) if (a2b[k] >= 0) ps.push(a2b[k]);
  if (!ps.length) return null;
  for (let k = 1; k < ps.length; k++) if (ps[k] <= ps[k - 1]) return null;
  const lo = ps[0], hi = ps[ps.length - 1] + 1;
  const wlen = [...normWord].length;
  // 简体词每个字都需对上，且繁体跨度与词等长
  if (ps.length !== (s1 - s0)) return null;
  if (hi - lo !== wlen) return null;
  // 硬校验：繁体对应区间逐字归一化后必须与简体词全等。
  // 底本异文（如 耳/作、去/飛）即使 LCS 碰巧对齐，也在此拦下并返回 null（仅简体上标）。
  if (rawTrad) {
    const tradSlice = normStr([...rawTrad].slice(lo, hi).join(''));
    if (tradSlice !== normWord) return null;
  }
  return [lo, hi];
}

// ---- 3. 扫描一则 ----
const MAX_NOTES = 15;     // 每则注点总数上限（含教学字词）
const MAX_LEX_SINGLE = 4; // 每则单字虚词/实词教学注点上限（避免满篇角标）

// 教学词典（gloss-lexicon）条目归一为 {t,cat}。cat=lex 表示学习层字词注解。
// 多字条（何以、谢公、王右军 等）并入主索引参与长词优先匹配；单字条另行限量扫描。
const LEX_MULTI = new Map(); // 词 -> {t}
const LEX_SINGLE = new Map(); // 字 -> {t,tag}
(function buildLex() {
  for (const [k, v] of Object.entries(LEX)) {
    if (k === '_meta' || !v || !v.def) continue;
    const t = (v.ref ? v.def : v.def) + (v.ext ? '（' + v.ext + '）' : '');
    const len = [...k].length;
    const senses = parseSenses(v.def);
    if (len >= 2) LEX_MULTI.set(k, { t: `【${k}】${t}`, tag: v.tag || '', senses });
    else LEX_SINGLE.set(k, { t: `【${k}】${t}`, tag: v.tag || '', senses });
  }
})();

// 解析 def 中的义项（①②③…）为 [{no, text}]
function parseSenses(def) {
  if (!def) return [];
  const out = [];
  const re = /([①②③④⑤⑥])([^①②③④⑤⑥]*)/g;
  let m;
  while ((m = re.exec(def))) {
    out.push({ no: '①②③④⑤⑥'.indexOf(m[1]) + 1, text: m[2].replace(/（「[^」]*」）/g, '').replace(/；$/, '').trim() });
  }
  return out;
}

// 取该词在 simp 里的所在子句（以标点为界）
function clauseAt(simp, a, b) {
  const stops = '，。！？：；、“”';
  let L = a, R = b;
  while (L > 0 && !stops.includes(simp[L - 1])) L--;
  while (R < simp.length && !stops.includes(simp[R])) R++;
  return simp.slice(L, R);
}

// 教学单字的教学价值权重：古今异义/通假/活用/一词多义 优先于普通虚词。
function lexWeight(tag) {
  if (/古今异义/.test(tag)) return 0;
  if (/通假/.test(tag)) return 1;
  if (/一词多义/.test(tag)) return 2;
  if (/生僻/.test(tag)) return 3;
  if (/虚词/.test(tag)) return 4;
  return 5; // 普通实词
}

function annotateOne(chName, seq, simp, trad) {
  const chars = [...simp];
  const hits = []; // {start,end,name,info}
  const used = new Set(); // 已注过的词（每则仅首次）
  const occupied = new Array(chars.length).fill(false);
  let i = 0;
  while (i < chars.length) {
    if (occupied[i]) { i++; continue; }
    let matched = null;
    for (const L of LENS) {
      if (i + L > chars.length) continue;
      const cand = chars.slice(i, i + L).join('');
      const info = INDEX.get(cand);
      if (info && !used.has(cand)) { matched = { start: i, end: i + L, name: cand, info }; break; }
    }
    // 手工专名/典故词典未命中时，尝试教学多字条
    if (!matched) {
      for (const L of [4, 3, 2]) {
        if (i + L > chars.length) continue;
        const cand = chars.slice(i, i + L).join('');
        const li = LEX_MULTI.get(cand);
        if (li && !used.has(cand)) { matched = { start: i, end: i + L, name: cand, info: { t: li.t, cat: 'lex' } }; break; }
      }
    }
    if (matched) {
      hits.push(matched);
      used.add(matched.name);
      for (let k = matched.start; k < matched.end; k++) occupied[k] = true;
      i = matched.end;
    } else {
      i++;
    }
  }

  // 在剩余未占位置上补教学单字注点（每则限量、每字仅首次、按教学价值取前若干）
  const lexCand = [];
  const lexUsed = new Set();
  for (let k = 0; k < chars.length; k++) {
    if (occupied[k]) continue;
    const c = chars[k];
    if (lexUsed.has(c)) continue;
    const li = LEX_SINGLE.get(c);
    if (li) {
      const before = chars.slice(Math.max(0, k - 4), k).join('');
      const after = chars.slice(k + 1, k + 5).join('');
      if (SENSE.shouldSkip(c, before, after)) continue; // 落在专名/称谓内部，跳过
      lexCand.push({ start: k, end: k + 1, name: c, info: { t: li.t, cat: 'lex', tag: li.tag, senses: li.senses }, w: lexWeight(li.tag) });
      lexUsed.add(c);
    }
  }
  lexCand.sort((a, b) => a.w - b.w || a.start - b.start);
  const lexPick = lexCand.slice(0, MAX_LEX_SINGLE);
  for (const h of lexPick) {
    hits.push(h);
    for (let k = h.start; k < h.end; k++) occupied[k] = true;
  }

  hits.sort((a, b) => a.start - b.start);
  let chosen = hits;
  if (hits.length > MAX_NOTES) {
    // 超出上限：按类别优先级裁剪（权重低的先裁）；教学字词内部靠 annotateOne 已限量
    const ranked = hits.map((h, idx) => ({ h, idx, w: (h.info.cat === 'lex' ? 6 : PRIORITY[h.info.cat]) ?? 5 }))
      .sort((a, b) => a.w - b.w); // 权重低的先裁
    const drop = new Set();
    for (let k = 0; k < hits.length - MAX_NOTES; k++) drop.add(ranked[k].idx);
    chosen = hits.filter((_, idx) => !drop.has(idx)).sort((a, b) => a.start - b.start);
  }
  const a2b = trad ? lcsMap(simp, trad) : [];
  const notes = [];
  chosen.forEach((h, idx) => {
    const ts = trad ? tradRange(a2b, h.start, h.end, normStr(h.name), trad) : null;
    const note = {
      n: idx + 1, w: h.name, t: h.info.t, cat: h.info.cat,
      ss: [h.start, h.end], ts,
    };
    // 多义词「本篇义」判定（仅 lex 类；只在能判定时给出）
    if (h.info.cat === 'lex' && h.info.senses && h.info.senses.length > 1) {
      const before = chars.slice(Math.max(0, h.start - 4), h.start).join('');
      const after = chars.slice(h.end, h.end + 4).join('');
      const clause = clauseAt(simp, h.start, h.end);
      const no = SENSE.decide(h.name, before, after, clause);
      if (no) { const sn = h.info.senses.find(x => x.no === no); if (sn) note.sense = { no, text: sn.text }; }
    }
    notes.push(note);
  });
  return notes;
}

// ---- 4. 遍历全部 ----
const OUT = { _meta: { total: 0, generated: new Date().toISOString().slice(0, 11), source: 'assets/annot-dict.js 手工精编' }, notes: {} };
const catStat = {};
let entryWithNotes = 0;
let tradAnchorOk = 0, tradAnchorMiss = 0;
const distCount = new Array(20).fill(0);
for (const ch of UNIFIED) {
  const chName = ch.title;
  for (const item of ch.items) {
    const key = `${chName}_${item.seq}`;
    const notes = annotateOne(chName, item.seq, item.simp || '', item.trad || '');
    OUT.notes[key] = notes;
    OUT._meta.total++;
    if (notes.length) entryWithNotes++;
    distCount[Math.min(notes.length, 19)]++;
    for (const nt of notes) {
      catStat[nt.cat] = (catStat[nt.cat] || 0) + 1;
      if (nt.ts) tradAnchorOk++; else tradAnchorMiss++;
    }
  }
}

const banner = '// 自动生成（tools/gen_annotations.js），勿手改。传统注本式注点：原文数字上标 + 文下注条。\n';
const body = banner + 'window.SHISHUO_ANNOTATIONS = ' + JSON.stringify(OUT) + ';\n';
fs.writeFileSync(path.join(ROOT, 'data/shishuo-annotations.js'), body);
fs.writeFileSync(path.join(ROOT, 'data/shishuo-annotations.json'), JSON.stringify(OUT));

console.log('总则数', OUT._meta.total, '有注则数', entryWithNotes,
  '覆盖率', (100 * entryWithNotes / OUT._meta.total).toFixed(1) + '%');
console.log('注点分类', JSON.stringify(catStat));
console.log('繁体锚点 成功', tradAnchorOk, '失败(仅简体)', tradAnchorMiss);
console.log('每则注点数分布(0..):', distCount.map((c, n) => c ? `${n}:${c}` : null).filter(Boolean).join(' '));

// ---- 5. 内置自检：所有锚点必须零错位（简体区间 == 被注词；繁体区间归一化后全等）----
(function selfCheck() {
  let bad = 0, overlap = 0;
  for (const ch of UNIFIED) {
    for (const item of ch.items) {
      const key = `${ch.title}_${item.seq}`;
      const ns = OUT.notes[key] || [];
      const simpChars = [...(item.simp || '')], tradChars = [...(item.trad || '')];
      let lastEnd = -1;
      for (const nt of ns) {
        const [s0, s1] = nt.ss;
        if (simpChars.slice(s0, s1).join('') !== nt.w) { console.error('✗ 简体错位', key, nt.n, nt.w); bad++; }
        if (s0 < lastEnd) { console.error('✗ 区间重叠', key, nt.n); overlap++; }
        lastEnd = Math.max(lastEnd, s1);
        if (nt.ts) {
          const [t0, t1] = nt.ts;
          if (t1 > tradChars.length) { console.error('✗ 繁体越界', key, nt.n); bad++; continue; }
          const tw = normStr(tradChars.slice(t0, t1).join(''));
          if (tw !== normStr(nt.w)) { console.error('✗ 繁体错位', key, nt.n, '「' + nt.w + '」vs「' + tradChars.slice(t0, t1).join('') + '」'); bad++; }
        }
      }
    }
  }
  if (bad || overlap) {
    console.error(`\n自检失败：错位 ${bad} 处，重叠 ${overlap} 处。`);
    process.exit(1);
  }
  console.log('✓ 自检通过：全部锚点零错位、零重叠、无越界。');
})();
