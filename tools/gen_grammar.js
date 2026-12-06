// =====================================================================
// 生成「文言语法」层数据（面向中小学生学习用）
//   输入：assets/grammar-dict.js（人工精编的句式/活用规则集）
//         data/gloss-lexicon.js（精校字词词典，取「虚词」条作功能归纳）
//         data/shishuo-unified.js（全书 1130 则 简体/繁体正文）
//   输出：data/shishuo-grammar.json（独立数据文件，便于二次处理）
//         data/shishuo-grammar.js  （页面加载：window.SHISHUO_GRAMMAR）
// 每则结构：
//   { key, chapter, seq,
//     points: [ { n, kind:'句式'|'活用', label, tip, mark, s:原句, ss:[简起,简止], ts:[繁起,繁止]|null } ],
//     particles: [ { w, py, pos, def } ] }
// 说明：上标只落在「标志词」上；繁体坐标由简体对齐求得，对不齐时 ts=null（仅简体显示上标）。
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

const UNIFIED = loadGlobal('data/shishuo-unified.js', 'SHISHUO_UNIFIED');
const LEX = loadGlobal('data/gloss-lexicon.js', 'window.SHISHUO_LEXICON') || {};
const GDICT = loadGlobal('assets/grammar-dict.js', 'window.SHISHUO_GRAMMAR_DICT');
const S2T = loadGlobal('assets/s2t-char.js', 'window.SHISHUO_S2T_CHAR');
const S2T_VAR = loadGlobal('assets/s2t-char.js', 'window.SHISHUO_S2T_VARIANTS');
const T2T_MERGE = loadGlobal('assets/s2t-char.js', 'window.SHISHUO_T2T_MERGE') || {};
const SENSE = require('./lex-sense.js'); // 多义虚词「本篇义」判定（与字词注解同源）

// ---- 字形归一（与 gen_annotations.js 同源） ----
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

function tradRange(a2b, s0, s1, normWord, rawTrad) {
  const ps = [];
  for (let k = s0; k < s1; k++) if (a2b[k] >= 0) ps.push(a2b[k]);
  if (!ps.length) return null;
  for (let k = 1; k < ps.length; k++) if (ps[k] <= ps[k - 1]) return null;
  const lo = ps[0], hi = ps[ps.length - 1] + 1;
  const wlen = [...normWord].length;
  if (ps.length !== (s1 - s0)) return null;
  if (hi - lo !== wlen) return null;
  if (rawTrad) {
    const tradSlice = normStr([...rawTrad].slice(lo, hi).join(''));
    if (tradSlice !== normWord) return null;
  }
  return [lo, hi];
}

// ---- 规则表（句式 + 活用）----
const RULES = [].concat(GDICT.sentence || [], GDICT.huoyong || []);
const MAX_POINTS = 6;

// 取「标志词」所在的原句（前后按句读切分）
function sentenceOf(chars, s0, s1) {
  let i = s0;
  while (i > 0 && !'。！？；'.includes(chars[i - 1])) i--;
  let j = s1;
  while (j < chars.length && !'。！？；'.includes(chars[j])) j++;
  if (j < chars.length) j++;
  return chars.slice(i, j).join('');
}

function detectPoints(simp, trad) {
  const chars = [...simp];
  const cands = [];
  for (const r of RULES) {
    const re = new RegExp(r.re.source, 'gd');
    let m;
    while ((m = re.exec(simp))) {
      if (m[0] === '') { re.lastIndex++; continue; }
      const g = r.markGroup || 0;
      const idx = m.indices[g];
      if (!idx) continue;
      if (r.guard && !r.guard(m, chars, idx[0])) continue;
      cands.push({
        rule: r, start: idx[0], end: idx[1], mark: m[g],
        prio: (r.prio == null ? 50 : r.prio), matched: m[0],
      });
    }
  }
  // 去重：同一区间同一规则只留一条
  const seen = new Set();
  const uniq = [];
  for (const c of cands) {
    const k = c.rule.id + '@' + c.start + '-' + c.end;
    if (seen.has(k)) continue;
    seen.add(k); uniq.push(c);
  }
  // 优先保留优先级高者，且区间互不重叠
  uniq.sort((a, b) => a.prio - b.prio || a.start - b.start);
  const kept = [];
  for (const c of uniq) {
    if (kept.some(k => c.start < k.end && k.start < c.end)) continue; // 与本层已保留的区间重叠
    kept.push(c);
  }
  kept.sort((a, b) => a.start - b.start);
  const chosen = kept.slice(0, MAX_POINTS);

  const a2b = trad ? lcsMap(simp, trad) : [];
  return chosen.map((c, i) => {
    const tip = (c.rule.noteMap && c.rule.noteMap[c.mark]) || c.rule.tip;
    const ts = trad ? tradRange(a2b, c.start, c.end, normStr(c.mark), trad) : null;
    return {
      n: i + 1,
      kind: c.rule.kind || '句式',
      label: c.rule.label,
      tip, mark: c.mark,
      s: sentenceOf(chars, c.start, c.end),
      ss: [c.start, c.end], ts,
    };
  });
}

// ---- 虚词功能归纳：取精校词典中 tag 含「虚词」的单字条 ----
const PARTICLE_LEX = [];
for (const [w, v] of Object.entries(LEX)) {
  if (w === '_meta' || !v) continue;
  if ([...w].length !== 1) continue;
  if (!/虚词/.test(v.tag || '')) continue;
  PARTICLE_LEX.push({ w, py: v.py || '', pos: v.pos || '', def: v.def || '' });
}
const MAX_PARTICLES = 8;

// 解析 def 中的义项（①②③…）为 [{no, text}]（与 gen_annotations.js 同源）
function parseSenses(def) {
  if (!def) return [];
  const out = [];
  const re = /([①②③④⑤⑥])([^①②③④⑤⑥]*)/g;
  let m;
  while ((m = re.exec(def))) out.push({ no: '①②③④⑤⑥'.indexOf(m[1]) + 1, text: m[2].replace(/；$/, '').trim() });
  return out;
}
// 取该字所在子句（以标点为界）
const STOPS = '，。！？：；、“”';
function clauseAt(simp, a, b) {
  let L = a, R = b;
  while (L > 0 && !STOPS.includes(simp[L - 1])) L--;
  while (R < simp.length && !STOPS.includes(simp[R])) R++;
  return simp.slice(L, R);
}
// 「本篇义」标注白名单：仅在判定可靠的虚词上启用；拿不准者只列义项，不误标
const PARTICLE_SENSE_OK = new Set(['之', '其', '乃', '则', '且', '若', '虽', '然', '也', '是', '夫', '焉', '所']);
// 统计虚词 w 在本则各出现位置的「本篇义」序号（去重升序）；无法判定或落在专名内部则不计
function particleSense(w, simp) {
  const chars = [...simp];
  const set = new Set();
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] !== w) continue;
    const before = chars.slice(Math.max(0, i - 4), i).join('');
    const after = chars.slice(i + 1, i + 5).join('');
    if (SENSE.shouldSkip(w, before, after)) continue;
    const no = SENSE.decide(w, before, after, clauseAt(simp, i, i + 1));
    if (no) set.add(no);
  }
  return [...set].sort((a, b) => a - b);
}

function collectParticles(simp) {
  const hit = [];
  for (const p of PARTICLE_LEX) {
    let c = 0, idx = simp.indexOf(p.w);
    while (idx >= 0) { c++; idx = simp.indexOf(p.w, idx + 1); }
    if (c) hit.push({ w: p.w, py: p.py, pos: p.pos, def: p.def, count: c });
  }
  hit.sort((a, b) => b.count - a.count);
  return hit.slice(0, MAX_PARTICLES).map(x => {
    const rec = { w: x.w, py: x.py, pos: x.pos, def: x.def };
    if (PARTICLE_SENSE_OK.has(x.w)) {
      const senses = parseSenses(x.def);
      if (senses.length > 1) {
        const nos = particleSense(x.w, simp);
        if (nos.length) { rec.senses = senses; rec.sense = { nos }; }
      }
    }
    return rec;
  });
}

// ---- 遍历全部 ----
const OUT = {
  _meta: {
    total: 0,
    generated: new Date().toISOString().slice(0, 11),
    source: 'assets/grammar-dict.js（人工精编句式/活用规则）＋ data/gloss-lexicon.js（精校虚词条）',
    ruleCount: RULES.length,
    note: '原文标数字上标 · 文下逐条释义；仅 简体/繁体/简白对照 三种正文生效。',
  },
};
const stat = { points: 0, byKind: {}, byRule: {}, entriesWithPoints: 0, entriesWithParticles: 0 };
let tradOk = 0, tradMiss = 0;

for (const ch of UNIFIED) {
  for (const item of ch.items) {
    const key = `${ch.title}_${item.seq}`;
    const simp = item.simp || '';
    const trad = item.trad || '';
    const points = detectPoints(simp, trad);
    const particles = collectParticles(simp);
    OUT[key] = { key, chapter: ch.title, seq: item.seq, points, particles, nPoint: points.length, nParticle: particles.length };
    OUT._meta.total++;
    stat.points += points.length;
    if (points.length) stat.entriesWithPoints++;
    if (particles.length) stat.entriesWithParticles++;
    for (const p of points) {
      stat.byKind[p.kind] = (stat.byKind[p.kind] || 0) + 1;
      if (p.ts) tradOk++; else tradMiss++;
    }
  }
}

const banner = '// 自动生成（tools/gen_grammar.js），勿手改。文言语法层：原文数字上标 + 文下逐条释义。\n';
const jsBody = banner + 'window.SHISHUO_GRAMMAR = ' + JSON.stringify(OUT) + ';\n';
fs.writeFileSync(path.join(ROOT, 'data', 'shishuo-grammar.js'), jsBody);
fs.writeFileSync(path.join(ROOT, 'data', 'shishuo-grammar.json'), JSON.stringify(OUT));

console.log('总则数', OUT._meta.total, '规则数', RULES.length);
console.log('含语法点的则数', stat.entriesWithPoints, '（' + (100 * stat.entriesWithPoints / OUT._meta.total).toFixed(1) + '%）',
  '／含虚词功能归纳的则数', stat.entriesWithParticles);
console.log('语法点总数', stat.points, '分类', JSON.stringify(stat.byKind));
console.log('繁体锚点 成功', tradOk, '失败(仅简体)', tradMiss);

// ---- 内置自检：上标必须零错位、零重叠、无越界 ----
(function selfCheck() {
  let bad = 0, overlap = 0;
  for (const ch of UNIFIED) {
    for (const item of ch.items) {
      const key = `${ch.title}_${item.seq}`;
      const rec = OUT[key];
      const simpChars = [...(item.simp || '')], tradChars = [...(item.trad || '')];
      let lastEnd = -1;
      for (const p of rec.points) {
        const [s0, s1] = p.ss;
        if (simpChars.slice(s0, s1).join('') !== p.mark) { console.error('✗ 简体错位', key, p.n, p.mark); bad++; }
        if (s0 < lastEnd) { console.error('✗ 区间重叠', key, p.n); overlap++; }
        lastEnd = Math.max(lastEnd, s1);
        if (p.ts) {
          const [t0, t1] = p.ts;
          if (t1 > tradChars.length) { console.error('✗ 繁体越界', key, p.n); bad++; continue; }
          const tw = normStr(tradChars.slice(t0, t1).join(''));
          if (tw !== normStr(p.mark)) { console.error('✗ 繁体错位', key, p.n, '「' + p.mark + '」vs「' + tradChars.slice(t0, t1).join('') + '」'); bad++; }
        }
      }
      for (const p of (rec.particles || [])) {
        if (p.sense && p.sense.nos) {
          const maxNo = (p.senses || []).length;
          if (maxNo < 2) { console.error('✗ 虚词义项表缺失', key, p.w); bad++; }
          for (const no of p.sense.nos) {
            if (!(no >= 1 && no <= maxNo)) { console.error('✗ 虚词义项序号越界', key, p.w, no); bad++; }
          }
        }
      }
    }
  }
  if (bad || overlap) {
    console.error(`\n自检失败：错位 ${bad} 处，重叠 ${overlap} 处。`);
    process.exit(1);
  }
  console.log('✓ 自检通过：全部上标锚点零错位、零重叠、无越界。');
})();
