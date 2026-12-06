// =====================================================================
// 构建期校验：文言语法层数据（data/shishuo-grammar.js）
//   1) 覆盖全书 1130 则（每则必有条目）
//   2) 每个上标锚点：区间合法、与标志词一致、繁体锚点归一化后一致
//   3) 同则内上标不重叠、编号连续
//   4) 释义文案里不得残留正则/机器码（如 ([^，。]+) 或 \b ）
// 任一不满足即非零退出，供 CI 使用。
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
const G = loadGlobal('data/shishuo-grammar.js', 'window.SHISHUO_GRAMMAR');

const S2T = loadGlobal('assets/s2t-char.js', 'window.SHISHUO_S2T_CHAR');
const S2T_VAR = loadGlobal('assets/s2t-char.js', 'window.SHISHUO_S2T_VARIANTS');
const T2T_MERGE = loadGlobal('assets/s2t-char.js', 'window.SHISHUO_T2T_MERGE') || {};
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

const errors = [];
let nEntries = 0, nPoints = 0, nParticles = 0, anchorOk = 0, anchorMissing = 0;
const total = UNIFIED.reduce((s, ch) => s + ch.items.length, 0);

for (const ch of UNIFIED) {
  for (const item of ch.items) {
    const key = `${ch.title}_${item.seq}`;
    const rec = G[key];
    if (!rec) { errors.push(`缺条目：${key}`); continue; }
    nEntries++;
    nParticles += (rec.particles || []).length;
    const simpChars = [...(item.simp || '')], tradChars = [...(item.trad || '')];
    let lastEnd = -1;
    (rec.points || []).forEach((p, i) => {
      nPoints++;
      if (p.n !== i + 1) errors.push(`${key} 编号不连续：${p.n}≠${i + 1}`);
      const [s0, s1] = p.ss;
      if (!(s0 >= 0 && s1 <= simpChars.length && s0 < s1)) { errors.push(`${key}#${p.n} 简体区间越界`); return; }
      if (simpChars.slice(s0, s1).join('') !== p.mark) errors.push(`${key}#${p.n} 简体锚点与标志词不符：「${simpChars.slice(s0, s1).join('')}」≠「${p.mark}」`);
      if (s0 < lastEnd) errors.push(`${key}#${p.n} 上标区间重叠`);
      lastEnd = s1;
      if (p.ts) {
        const [t0, t1] = p.ts;
        if (t1 > tradChars.length) errors.push(`${key}#${p.n} 繁体区间越界`);
        else if (normStr(tradChars.slice(t0, t1).join('')) !== normStr(p.mark)) errors.push(`${key}#${p.n} 繁体锚点不符`);
        else anchorOk++;
      } else anchorMissing++;
      // 文案不得残留正则/机器码
      const blob = (p.label || '') + (p.tip || '');
      if (/\[\^|\\[bdswBDSW]|\(\?[=!:<]/.test(blob)) errors.push(`${key}#${p.n} 释义疑似正则/机器码：${blob.slice(0, 40)}`);
    });
  }
}

console.log(`覆盖 ${nEntries}/${total} 则；语法点 ${nPoints} 个；虚词功能条 ${nParticles} 条`);
console.log(`繁体锚点 成功 ${anchorOk}／仅简体 ${anchorMissing}`);
if (nEntries !== total) errors.push(`覆盖不全：${nEntries}≠${total}`);

if (errors.length) {
  console.error('\n✗ 文言语法层校验失败：');
  errors.slice(0, 30).forEach(e => console.error('  · ' + e));
  if (errors.length > 30) console.error(`  …… 另有 ${errors.length - 30} 处`);
  process.exit(1);
}
console.log('✓ 文言语法层校验通过：覆盖完整、锚点零错位、无正则残留。');
