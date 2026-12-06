#!/usr/bin/env node
/**
 * 构建期校验：字词注解词典 ↔ 正文分词 一致性
 *
 * 规则：
 *   R1（硬性/失败）：data/gloss-lexicon.js 中每个词条都必须至少命中正文一次，
 *                    否则为「死词条」（写错、简体／异体不一致，永远不会被上标）。
 *   R2（提示）：输出注解覆盖率（命中 token / 实义 token）与每则上标密度，
 *               供分批扩充词典时观察进度，不影响退出码。
 *
 * 用法： node tools/validate_lexicon.js
 * 退出码：存在 R1 缺口 => 1，否则 0（便于接入 CI / 构建流程）。
 */
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

/** 在隔离沙箱中执行一个 data/*.js，取出挂载的 window 对象 */
function loadWindow(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: file });
  return ctx.window;
}

const LEX = loadWindow('data/gloss-lexicon.js').SHISHUO_LEXICON || {};
const GLOSS = loadWindow('data/shishuo-gloss.js').SHISHUO_GLOSS || {};

const lexKeys = Object.keys(LEX).filter(k => k !== '_meta');
const emptyDef = lexKeys.filter(k => !LEX[k] || !LEX[k].def);

let realTok = 0;
let hitTok = 0;
const used = {};
const perEntry = [];
let notCoveredEntries = 0;

const glossKeys = Object.keys(GLOSS).filter(k => k !== '_meta');
for (const k of glossKeys) {
  let cnt = 0;
  for (const t of (GLOSS[k].tokens || [])) {
    if (t.pos === 'x' || t.pos === 'eng') continue;
    realTok += 1;
    if (LEX[t.w]) { hitTok += 1; cnt += 1; used[t.w] = (used[t.w] || 0) + 1; }
  }
  perEntry.push(cnt);
  if (cnt === 0) notCoveredEntries += 1;
}

const dead = lexKeys.filter(w => !used[w]);
const avg = perEntry.length ? (perEntry.reduce((a, b) => a + b, 0) / perEntry.length) : 0;
const maxN = perEntry.length ? Math.max.apply(null, perEntry) : 0;

console.log('==== 字词注解词典校验 ====');
console.log('词典词条数      :', lexKeys.length);
console.log('正文实义 token  :', realTok);
console.log('命中注解 token  :', hitTok, '(' + (realTok ? (100 * hitTok / realTok).toFixed(1) : '0') + '%)');
console.log('有注解的条目    :', (glossKeys.length - notCoveredEntries) + '/' + glossKeys.length);
console.log('每则平均上标数  :', avg.toFixed(1), ' 最大:', maxN);

if (emptyDef.length) {
  console.log('\n[告警 R2] 词典中有条目缺 def 释义(' + emptyDef.length + ')：', emptyDef.join(' '));
}

let exit = 0;
if (dead.length) {
  console.log('\n[失败 R1] 词典中存在正文未命中的死词条(' + dead.length + ')：');
  console.log('  ' + dead.join(' '));
  exit = 1;
} else {
  console.log('\n[通过 R1] 词典 ' + lexKeys.length + ' 个词条全部在正文中命中。');
}

process.exit(exit);
