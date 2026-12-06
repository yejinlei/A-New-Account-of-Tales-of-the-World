#!/usr/bin/env node
/**
 * 构建期校验：正文「繁体 ↔ 简体」对齐健康度
 *
 * 背景：data/shishuo-unified.js 的 trad 字段由 texts/wikisource-shishuo.json 按「门内下标」
 *       拼到简体之上（构建脚本里是 `trad: trad || simpText`）。一旦繁体底本缺门、条目被
 *       截断，或简体源把相邻两则并进同一个字符串，简繁两栏就会错位或不等长。
 *       由于「简 → 繁」转换是逐字 1:1 的，正常对齐的两栏 CJK 字数应当相等。
 *
 * 规则（对每条同时有 simp 与 trad 的条目）：
 *   T0  繁体整体回退为简体（trad === simp）           —— 该门无繁体底本，未真正转换
 *   T1  繁体 CJK 字数 < 简体 CJK 字数                  —— 繁体缺字 / 截断，或简体把两则并成一条
 *   T2  繁体 CJK 字数 > 简体 CJK 字数                  —— 繁体多出内容；绝大多数是底本异文
 *        （如「二門之裏，兩不失」对「二门之里，不失」），也可能是注文误并（如 d=+125）
 *
 * 基线机制：当前数据里已知且已人工复核的异常写入 tools/trad-simp-baseline.json。
 *   - 命中基线的异常：仅计数报告，不失败；
 *   - 不在基线的「新增」异常：硬失败（exit 1），提示人工复核；
 *   - 基线中已恢复正常：提示可移除（不失败）。
 *
 * 用法：
 *   node tools/validate_trad_simp.js               # 正常校验（新增异常即失败）
 *   node tools/validate_trad_simp.js --strict      # 任何异常都失败（数据清洗完成后启用）
 *   node tools/validate_trad_simp.js --update-baseline  # 复核后写入/刷新基线
 * 退出码：0 通过；1 存在需处理的新异常；2 数据无法读取。
 */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASELINE_PATH = path.join(ROOT, 'tools', 'trad-simp-baseline.json');

const argv = process.argv.slice(2);
const STRICT = argv.includes('--strict');
const UPDATE = argv.includes('--update-baseline');

/** 在隔离沙箱中执行一个 data/*.js，取出挂载的全局变量 */
function loadGlobal(file, expr) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: file });
  // eslint-disable-next-line no-new-func
  return new Function('window', 'globalThis', `${src}\n;return (${expr});`)(ctx.window, ctx);
}

/** 只统计 CJK 统一表意文字（含扩展 A），剔除标点、空白、拉丁字母与数字 */
const cjkCount = (s) => (((s || '').match(/[\u3400-\u4dbf\u4e00-\u9fff]/g)) || []).length;

const unified = loadGlobal('data/shishuo-unified.js', 'SHISHUO_UNIFIED');
if (!Array.isArray(unified)) {
  console.error('✗ 无法读取 SHISHUO_UNIFIED（data/shishuo-unified.js）');
  process.exit(2);
}

const CLASS_DESC = {
  T0: '繁体回退为简体（该门无繁体底本）',
  T1: '繁体偏短（缺字/截断）',
  T2: '繁体偏长（底本异文或注文误并）',
};

// ---- 扫描当前异常 ----
const current = {};        // key -> class
const samples = {};        // key -> { simp, trad, diff }
let totalItems = 0;
let bothHave = 0;

for (const ch of unified) {
  const gate = ch.title;
  const items = Array.isArray(ch.items) ? ch.items : [];
  for (const it of items) {
    totalItems += 1;
    if (!it.simp || !it.trad) continue;
    bothHave += 1;
    const key = `${gate}_${it.seq}`;
    let cls = null;
    if (it.trad === it.simp) {
      cls = 'T0';
    } else {
      const a = cjkCount(it.simp);
      const b = cjkCount(it.trad);
      if (b < a) cls = 'T1';
      else if (b > a) cls = 'T2';
    }
    if (cls) {
      current[key] = cls;
      const a = cjkCount(it.simp);
      const b = cjkCount(it.trad);
      samples[key] = { simp: a, trad: b, diff: b - a };
    }
  }
}

// ---- 读取基线 ----
let baseline = { note: '', anomalies: {} };
if (fs.existsSync(BASELINE_PATH)) {
  try {
    const obj = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
    if (obj && typeof obj.anomalies === 'object') baseline = obj;
  } catch (e) {
    console.error(`✗ 基线文件解析失败：${BASELINE_PATH}\n  ${e.message}`);
    process.exit(2);
  }
}
const known = baseline.anomalies || {};

// ---- 对比 ----
const newOnes = [];        // 新增（不在基线）
const stillKnown = [];     // 基线内、仍异常
const resolved = [];       // 基线内、已恢复正常
for (const k of Object.keys(current)) {
  if (Object.prototype.hasOwnProperty.call(known, k)) stillKnown.push(k);
  else newOnes.push(k);
}
for (const k of Object.keys(known)) {
  if (!Object.prototype.hasOwnProperty.call(current, k)) resolved.push(k);
}

// ---- 报告 ----
const byClass = (arr) => {
  const h = { T0: 0, T1: 0, T2: 0 };
  for (const k of arr) {
    const c = current[k] || known[k] || 'T?';
    if (h[c] === undefined) h[c] = 0;
    h[c] += 1;
  }
  return h;
};

console.log('《世说新语》正文 繁体 ↔ 简体 对齐校验');
console.log('------------------------------------------------------------');
console.log(`正文条目总数              : ${totalItems}`);
console.log(`同时有简/繁二栏的条目     : ${bothHave}`);
console.log(`当前异常条目              : ${Object.keys(current).length}`);
const curBy = byClass(Object.keys(current));
console.log(`  · T0 ${CLASS_DESC.T0} : ${curBy.T0}`);
console.log(`  · T1 ${CLASS_DESC.T1} : ${curBy.T1}`);
console.log(`  · T2 ${CLASS_DESC.T2} : ${curBy.T2}`);
console.log('------------------------------------------------------------');
console.log(`基线登记异常              : ${Object.keys(known).length}`);
console.log(`  基线内仍异常            : ${stillKnown.length}`);
console.log(`  基线内已恢复正常        : ${resolved.length}`);
console.log(`  新增（不在基线）        : ${newOnes.length}`);

if (stillKnown.length) {
  console.log('\nℹ 基线内已知异常（已人工复核，不计失败）：');
  for (const cls of ['T0', 'T1', 'T2']) {
    const ks = stillKnown.filter((k) => current[k] === cls);
    if (!ks.length) continue;
    console.log(`  [${cls}] 共 ${ks.length} 条：${ks.join('、')}`);
  }
}

if (resolved.length) {
  console.log(`\n⚠ 基线中 ${resolved.length} 条已恢复正常，可执行 --update-baseline 移除：`);
  console.log('  ' + resolved.join('、'));
}

if (newOnes.length) {
  console.log(`\n✗ 新增异常（不在基线）共 ${newOnes.length} 条，需人工复核：`);
  for (const k of newOnes) {
    const s = samples[k];
    const c = current[k];
    const detail = c === 'T0'
      ? '繁体与简体逐字相同（未转换）'
      : `简体 ${s.simp} 字 / 繁体 ${s.trad} 字（差 ${s.diff > 0 ? '+' : ''}${s.diff}）`;
    console.log(`  · ${k}  [${c}] ${CLASS_DESC[c]} :: ${detail}`);
  }
}

// ---- 写入基线 ----
if (UPDATE) {
  const nextAnomalies = {};
  // 保持基线原有顺序，追加新键，去掉已恢复的键
  for (const k of Object.keys(known)) {
    if (Object.prototype.hasOwnProperty.call(current, k)) nextAnomalies[k] = current[k];
  }
  for (const k of newOnes) nextAnomalies[k] = current[k];
  const payload = {
    note: '已知并已人工复核的简繁对齐异常；新增异常会使 validate_trad_simp 失败。',
    count: Object.keys(nextAnomalies).length,
    anomalies: nextAnomalies,
  };
  fs.writeFileSync(BASELINE_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`\n✓ 基线已更新：${BASELINE_PATH}（登记 ${Object.keys(nextAnomalies).length} 条）`);
  process.exit(0);
}

// ---- 结论 ----
if (STRICT) {
  const bad = Object.keys(current).length;
  if (bad) {
    console.log(`\n✗ --strict 模式：存在 ${bad} 条对齐异常，校验失败。`);
    process.exit(1);
  }
  console.log('\n✓ --strict 模式：简繁两栏完全对齐，无异常。');
  process.exit(0);
}

if (newOnes.length) {
  console.log(`\n校验失败：${newOnes.length} 条新增简繁对齐异常未在基线中。`);
  process.exit(1);
}
console.log('\n✓ 校验通过：无新增简繁对齐异常。');
process.exit(0);
