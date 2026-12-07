// 将 A6 主题研究轴的实例（CorpusMetric / ArtifactInstance / PlaceInstance / AppraisalPhrase）
// 追加写入 shishuo-ontology.ttl。
// 与 gen_ttl.js 的关系：gen_ttl.js 产出 A1–A5 的 TBox + ABox；本工具在同一文件末尾追加 A6 段。
// 数据源：data/shishuo-research.js（由 tools/gen_research_topics.js 从 1,130 则正文真实统计产出）。
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
// 数据文件形如 `window.SHISHUO_RESEARCH = {...};`，Node 下无 window，故注入全局。
globalThis.window = globalThis;
const src = fs.readFileSync(path.join(rootDir, 'data', 'shishuo-research.js'), 'utf8');
vm.runInThisContext(src);
const R = globalThis.SHISHUO_RESEARCH;
const ttlPath = path.join(rootDir, 'shishuo-ontology.ttl');
const marker = '# === 5.10 A6 主题研究实例 ===';

const esc = (s) => String(s === undefined ? '' : s)
  .replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
// 中文标签转 IRI 本地名：保留中日韩汉字，其余替换为下划线；序号避免重名。
const iriSafe = (s) => String(s).replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '_');

const lines = [];
lines.push('');
lines.push(marker);
lines.push('# 本段由 tools/gen_research_ttl.js 自动生成（A6 主题研究轴，Schema v3.0）');
lines.push('# 全部数值来自 1,130 则正文与 3,186 段刘注的真实检索，不含臆造值。');
lines.push('# ============================================================================');
lines.push('');

// ---- 1. 语料宏观指标（CorpusMetric）----
const c = R.corpus;
const metrics = [
  ['ss:Metric_TotalEntries', 'ss:totalEntries', '条目总数', '^^xsd:integer', c.entries],
  ['ss:Metric_BodyChars', 'ss:bodyChars', '正文字数', '^^xsd:integer', c.bodyChars],
  ['ss:Metric_AnnoChars', 'ss:annoChars', '刘注字数', '^^xsd:integer', c.annoChars],
  ['ss:Metric_AnnoSegments', 'ss:annoSegments', '刘注分段数', '^^xsd:integer', c.annoSegments],
  ['ss:Metric_OverallDensity', 'ss:overallDensity', '全书注正文比', '^^xsd:decimal', c.overallDensity],
  ['ss:Metric_PersonCount', 'ss:personCount', '人物实例数', '^^xsd:integer', c.persons],
  ['ss:Metric_CooccurrenceEdges', 'ss:cooccurrenceEdges', '同则共现边数', '^^xsd:integer', c.edges],
  ['ss:Metric_AppraisalCount', 'ss:appraisalCount', '品藻目题条数', '^^xsd:integer', c.appraisals],
  ['ss:Metric_QuotePairs', 'ss:quotePairs', '对话引语对数', '^^xsd:integer', c.quotePairs],
  ['ss:Metric_LeadWords', 'ss:leadWords', '引导词出现次数', '^^xsd:integer', c.leadWords],
  ['ss:Metric_DialogueEntryRatio', 'ss:dialogueEntryRatio', '含对话则占比', '^^xsd:decimal', c.dialogueEntryRatio],
  ['ss:Metric_AddressName', 'ss:addressName', '称名（姓名原样）命中次数', '^^xsd:integer', c.addressName],
  ['ss:Metric_AddressCourtesy', 'ss:addressCourtesy', '称字（姓＋表字）命中次数', '^^xsd:integer', c.addressCourtesy],
  ['ss:Metric_AddressTitle', 'ss:addressTitle', '称官爵（字号／小字）命中次数', '^^xsd:integer', c.addressTitle]
];
lines.push(`# 5.10.1 语料宏观指标（CorpusMetric，${metrics.length} 条）`);
for (const [iri, prop, label, lit, val] of metrics) {
  lines.push(`${iri} a ss:CorpusMetric, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(label)}"@zh ;`);
  lines.push(`    rdfs:comment "由 tools/gen_research_topics.js 对全本语料逐字检索产出。"@zh ;`);
  lines.push(`    ${prop} "${val}"${lit} .`);
}
lines.push('');

// ---- 2. 名物意象（ArtifactInstance）----
lines.push(`# 5.10.2 名物意象（ArtifactInstance，${R.artifacts.length} 种，经前字白名单与后字黑名单逐字核验）`);
R.artifacts.forEach((a, i) => {
  const n = i + 1;
  const iri = `ss:Artifact_${String(n).padStart(2, '0')}_${iriSafe(a.name)}`;
  const chs = Object.entries(a.chapters || {}).sort((x, y) => y[1] - x[1]);
  lines.push(`${iri} a ss:ArtifactInstance, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(a.name)}"@zh ;`);
  lines.push(`    rdfs:comment "《世说新语》名物实例：全书命中 ${a.count} 次，跨 ${chs.length} 门；分布为 ${chs.slice(0, 4).map(([k, v]) => `${k} ${v}`).join('、')}。"@zh .`);
});
lines.push('');

// ---- 3. 地理空间（PlaceInstance）----
lines.push(`# 5.10.3 地理空间与门阀郡望（PlaceInstance，${R.places.length} 个）`);
R.places.forEach((a, i) => {
  const n = i + 1;
  const iri = `ss:PlaceX_${String(n).padStart(2, '0')}_${iriSafe(a.name)}`;
  const chs = Object.entries(a.chapters || {}).sort((x, y) => y[1] - x[1]);
  lines.push(`${iri} a ss:PlaceInstance, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(a.name)}"@zh ;`);
  lines.push(`    rdfs:comment "《世说新语》地理空间实例：全书命中 ${a.count} 次，跨 ${chs.length} 门；分布为 ${chs.slice(0, 4).map(([k, v]) => `${k} ${v}`).join('、')}。"@zh .`);
});
lines.push('');

// ---- 4. 品藻目题（AppraisalPhrase，取前 200 条，控制体量）----
const appra = R.appraisals.all.slice(0, 200);
lines.push(`# 5.10.4 人物品藻目题（AppraisalPhrase，本段收录 ${appra.length} / ${R.appraisals.total} 条，含 entry 溯源）`);
appra.forEach((a, i) => {
  const n = i + 1;
  const iri = `ss:Appraisal_${String(n).padStart(3, '0')}`;
  const entryIri = `ss:Entry_${a.ch}_${a.seq}`;
  lines.push(`${iri} a ss:AppraisalPhrase, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(a.phrase)}"@zh ;`);
  lines.push(`    rdfs:seeAlso ${entryIri} ;`);
  lines.push(`    rdfs:comment "《${esc(a.ch)}》第 ${a.seq} 则品藻目题，正文原文直引。${a.who ? '品评者：' + esc(a.who) + '。' : ''}"@zh .`);
});
lines.push('');

// ---- 5. Entry ↔ 名物/地名/品藻 关联（featuresArtifact / occursAtPlace / appraisedAs）----
const artIri = {}, placeIri = {};
R.artifacts.forEach((a, i) => { artIri[a.name] = `ss:Artifact_${String(i + 1).padStart(2, '0')}_${iriSafe(a.name)}`; });
R.places.forEach((a, i) => { placeIri[a.name] = `ss:PlaceX_${String(i + 1).padStart(2, '0')}_${iriSafe(a.name)}`; });
lines.push(`# 5.10.5 条目与名物／地名的关联（featuresArtifact / occursAtPlace）`);
lines.push(`# 每门每则一条，仅列出该则命中的名物与地名，保证 A6 属性可机器查询。`);
let relLines = 0;
for (const a of R.artifacts) {
  for (const s of (a.samples || []).slice(0, 1)) {
    lines.push(`ss:Entry_${s.ch}_${s.seq} a ss:Entry ; ss:featuresArtifact ${artIri[a.name]} .`);
    relLines++;
  }
}
for (const a of R.places) {
  for (const s of (a.samples || []).slice(0, 1)) {
    lines.push(`ss:Entry_${s.ch}_${s.seq} a ss:Entry ; ss:occursAtPlace ${placeIri[a.name]} .`);
    relLines++;
  }
}
lines.push('');
lines.push(`# 5.10 完（CorpusMetric ${metrics.length} 条 + ArtifactInstance ${R.artifacts.length} + PlaceInstance ${R.places.length} + AppraisalPhrase ${appra.length} + 关联 ${relLines} 条）`);

// 以 marker 为界替换旧 A6 段，保证脚本可重复运行
let ttl = fs.readFileSync(ttlPath, 'utf8');
const idx = ttl.indexOf(marker);
ttl = idx >= 0 ? ttl.slice(0, idx) : ttl.replace(/\s*$/, '');
fs.writeFileSync(ttlPath, ttl + lines.join('\n') + '\n', 'utf8');
console.log(`A6 段已写入 ${ttlPath}`);
console.log(`  CorpusMetric ${metrics.length} / ArtifactInstance ${R.artifacts.length} / PlaceInstance ${R.places.length} / AppraisalPhrase ${appra.length} / 关联 ${relLines}`);