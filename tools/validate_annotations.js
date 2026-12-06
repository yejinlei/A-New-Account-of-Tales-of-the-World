#!/usr/bin/env node
/**
 * 构建期校验：字词注解「全覆盖 + 坐标合法」
 *
 * 数据源：
 *   data/shishuo-annotations.js   （window.SHISHUO_ANNOTATIONS，键「门_则号」）
 *   data/shishuo-unified.js       （SHISHUO_UNIFIED，正文简 / 繁）
 *
 * 规则（硬性 => 失败）：
 *   R1  全书每一则都至少有 1 个注点（全 1130 则覆盖）。
 *   R2  每个注点：w 非空、t 非空、cat 合法；ss=[a,b] 落于简体正文范围内；
 *       如含 ts 则同样落于繁体正文范围内（ts 允许缺省，表示仅简体可锚）。
 *   R3  同一则内注点区间互不重叠。
 *
 * 用法：node tools/validate_annotations.js
 * 退出码：0 通过；1 存在硬性缺口。
 */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function loadWindow(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: file });
  return ctx.window;
}
function loadConst(file, expr) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: file });
  return new Function('window', 'globalThis', src + `\n;return (${expr});`)(ctx.window, ctx);
}

const A = loadWindow('data/shishuo-annotations.js').SHISHUO_ANNOTATIONS || {};
const U = loadConst('data/shishuo-unified.js', 'SHISHUO_UNIFIED');
const VALID_CAT = new Set(['person', 'place', 'office', 'thing', 'word', 'idiom', 'lex']);

const byKey = {};
for (const ch of U) {
  for (const it of ch.items) byKey[`${ch.title}_${it.seq}`] = { simp: it.simp || '', trad: it.trad || '' };
}
const keys = Object.keys(byKey);
const notes = A.notes || {};
const noteKeys = Object.keys(notes).filter(k => k !== '_meta');

const errs = [];

// R1：覆盖
if (noteKeys.length !== keys.length) {
  errs.push(`[R1] 注解条目数 ${noteKeys.length} ≠ 正文条目数 ${keys.length}`);
}
for (const k of keys) {
  if (!notes[k] || !notes[k].length) errs.push(`[R1] ${k} 无注点（未覆盖）`);
}

let noteTotal = 0, tradOk = 0, tradNull = 0;
for (const k of noteKeys) {
  const ref = byKey[k];
  if (!ref) { errs.push(`[R2] ${k} 不在正文中（孤立键）`); continue; }
  const nd = notes[k];
  const spans = [];
  for (const nt of nd) {
    if (!nt.w || !String(nt.w).trim()) errs.push(`[R2] ${k} 存在空词条`);
    if (!nt.t || !String(nt.t).trim()) errs.push(`[R2] ${k}「${nt.w}」缺释义`);
    if (!VALID_CAT.has(nt.cat)) errs.push(`[R2] ${k}「${nt.w}」类别非法: ${nt.cat}`);
    const ss = nt.ss;
    if (!Array.isArray(ss) || ss.length !== 2 || ss[0] < 0 || ss[1] <= ss[0] || ss[1] > ref.simp.length) {
      errs.push(`[R2] ${k}「${nt.w}」简体坐标越界: ${JSON.stringify(ss)} / len=${ref.simp.length}`);
    } else {
      spans.push(ss);
    }
    if (nt.ts) {
      const ts = nt.ts;
      if (!Array.isArray(ts) || ts.length !== 2 || ts[0] < 0 || ts[1] <= ts[0] || ts[1] > ref.trad.length) {
        errs.push(`[R2] ${k}「${nt.w}」繁体坐标越界: ${JSON.stringify(ts)} / len=${ref.trad.length}`);
      }
      tradOk++;
    } else {
      tradNull++;
    }
    noteTotal++;
  }
  // R3：重叠
  spans.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < spans.length; i++) {
    if (spans[i][0] < spans[i - 1][1]) {
      errs.push(`[R3] ${k} 注点区间重叠: ${JSON.stringify(spans[i - 1])} 与 ${JSON.stringify(spans[i])}`);
    }
  }
}

const covered = keys.filter(k => notes[k] && notes[k].length).length;

console.log('字词注解 构建期校验');
console.log('-'.repeat(44));
console.log('正文条目数            :', keys.length);
console.log('注解覆盖条目数        :', covered, '(' + (100 * covered / keys.length).toFixed(1) + '%)');
console.log('注点总数              :', noteTotal);
console.log('可锚繁体 / 仅简体     :', tradOk, '/', tradNull);
console.log('');

if (errs.length) {
  console.error('✗ 发现 ' + errs.length + ' 项问题：');
  errs.slice(0, 30).forEach(e => console.error('  ' + e));
  process.exit(1);
}
console.log('✓ 校验通过：注解全覆盖，全部注点坐标合法、无重叠。');
