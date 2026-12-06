#!/usr/bin/env node
/**
 * 构建期校验：刘孝标注 ↔ 刘注白话 一一对应
 *
 * 规则：
 *   R1（硬性/失败）：凡正文条目带「刘孝标注」（unified item.anno 非空），
 *                    则 data/anno-baihua.js 中必须存在同键 "门_序号" 的白话；
 *                    页面另有 item.annoBaihua 内嵌白话，二者任一存在即视为已覆盖。
 *   R2（提示/告警）：anno-baihua.js 中出现的白话键，必须能在 unified 中找到对应条目，
 *                    否则为「孤儿键」（键写错、门名不一致或序号错位）。
 *   R3（提示/告警）：正文无刘注却有白话，属多余数据（页面不会渲染，不致命）。
 *
 * 用法： node tools/validate_anno_baihua.js
 * 退出码：存在 R1 缺口 => 1，否则 0（便于接入 CI / 构建流程）。
 */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

/** 在隔离沙箱中执行一个 data/*.js，取出挂载的全局变量 */
function loadGlobal(file, expr) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: file });
  // eslint-disable-next-line no-new-func
  return new Function('window', 'globalThis', `${src}\n;return (${expr});`)(ctx.window, ctx);
}

const unified = loadGlobal('data/shishuo-unified.js', 'SHISHUO_UNIFIED');
const baihua = loadGlobal('data/anno-baihua.js', 'window.SHISHUO_ANNO_BAIHUA');

if (!Array.isArray(unified)) {
  console.error('✗ 无法读取 SHISHUO_UNIFIED（data/shishuo-unified.js）');
  process.exit(2);
}
if (!baihua || typeof baihua !== 'object') {
  console.error('✗ 无法读取 SHISHUO_ANNO_BAIHUA（data/anno-baihua.js）');
  process.exit(2);
}

const isNonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

const missing = [];   // R1：有刘注、无白话
const orphans = [];   // R2：白话键找不到条目
const surplus = [];   // R3：无刘注、却有白话
const validKeys = new Set();
let totalItems = 0;
let annoItems = 0;
let covered = 0;

for (const ch of unified) {
  const gate = ch.title;
  const items = Array.isArray(ch.items) ? ch.items : [];
  for (const it of items) {
    totalItems += 1;
    const key = `${gate}_${it.seq}`;
    validKeys.add(key);
    const hasAnno = isNonEmpty(it.anno);
    const hasBaihua = isNonEmpty(baihua[key]) || isNonEmpty(it.annoBaihua);
    if (hasAnno) {
      annoItems += 1;
      if (hasBaihua) {
        covered += 1;
      } else {
        missing.push(key);
      }
    } else if (hasBaihua) {
      surplus.push(key);
    }
  }
}

for (const k of Object.keys(baihua)) {
  if (!validKeys.has(k)) orphans.push(k);
}

// ---- 报告 ----
const pct = annoItems ? ((covered / annoItems) * 100).toFixed(1) : '0.0';
console.log('《世说新语》刘孝标注 · 白话覆盖校验');
console.log('--------------------------------------------------');
console.log(`正文条目总数           : ${totalItems}`);
console.log(`含刘孝标注的条目       : ${annoItems}`);
console.log(`已配白话的刘注条目     : ${covered}  (${pct}%)`);
console.log(`白话数据总键数         : ${Object.keys(baihua).length}`);
console.log('--------------------------------------------------');

if (missing.length) {
  console.log(`\n✗ R1 缺口（有刘注、缺白话）共 ${missing.length} 条：`);
  console.log('  ' + missing.join('、'));
}
if (orphans.length) {
  console.log(`\n⚠ R2 提示（白话键无对应条目）共 ${orphans.length} 条：`);
  console.log('  ' + orphans.join('、'));
}
if (surplus.length) {
  console.log(`\n⚠ R3 提示（无刘注、却配了白话）共 ${surplus.length} 条：`);
  console.log('  ' + surplus.join('、'));
}

if (!missing.length && !orphans.length && !surplus.length) {
  console.log('\n✓ 全部通过：有刘注则有白话，且无孤儿键/多余数据。');
}

if (missing.length) {
  console.log(`\n校验失败：${missing.length} 条刘注缺白话。`);
  process.exit(1);
}
console.log('\n校验通过。');
process.exit(0);
