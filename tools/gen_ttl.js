// 从 data/ontology-schema.js + data/shishuo-data.js + data/shishuo-corpus-stats.js
// 自动生成包含完整 TBox（类/属性）与 ABox（真实实例）的 OWL 2 DL / Turtle 文件：shishuo-ontology.ttl
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const schema = vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'data', 'ontology-schema.js'), 'utf8') + '\n;SHISHUO_ONTOLOGY;');
const data = vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'data', 'shishuo-data.js'), 'utf8') + '\n;SHISHUO_DATA;');
const stats = vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'data', 'shishuo-corpus-stats.js'), 'utf8') + '\n;SHISHUO_CORPUS_STATS;');
const themeData = vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'data', 'shishuo-theme-analysis.js'), 'utf8') + '\n;SHISHUO_THEME_ANALYSIS;');
const outPath = path.join(rootDir, 'shishuo-ontology.ttl');

function esc(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

const lines = [];
lines.push(`@prefix ${schema.meta.prefix}:   <${schema.meta.iri}#> .`);
lines.push(`@prefix owl:  <http://www.w3.org/2002/07/owl#> .`);
lines.push(`@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .`);
lines.push(`@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .`);
lines.push(`@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .`);
lines.push(`@prefix skos: <http://www.w3.org/2004/02/skos/core#> .`);
lines.push(`@prefix schema: <http://schema.org/> .`);
lines.push('');
lines.push('################################################################');
lines.push(`# ${schema.meta.title} · Schema v${schema.meta.version} (TBox + ABox)`);
lines.push('# 4 轴 × 7 层 正交本体 + 真实公版语料实例');
lines.push('# 本文件由 tools/gen_ttl.js 自动生成');
lines.push(`# 生成日期：${schema.meta.dateModified}`);
lines.push('################################################################');
lines.push('');
lines.push(`<${schema.meta.iri}>`);
lines.push(`    a owl:Ontology ;`);
lines.push(`    schema:dateModified "${schema.meta.dateModified}" ;`);
lines.push(`    owl:versionInfo "${schema.meta.version}" ;`);
lines.push(`    rdfs:label "${esc(schema.meta.title)}"@zh , "${esc(schema.meta.enTitle)}"@en ;`);
lines.push(`    rdfs:comment "${esc(schema.meta.description)}"@zh .`);
lines.push('');

// TBox: 四轴、七层、类、属性
lines.push('# === 〇、四轴（Axes） ===');
for (const a of schema.axes) {
  lines.push(`${a.iri} a owl:Class, skos:Concept ; rdfs:label "${esc(a.name)}"@zh ; rdfs:comment "${esc(a.desc)}"@zh ; ss:axisId "${a.id}" ; ss:axisEn "${esc(a.en)}" .`);
}
lines.push('');
lines.push('# === 一、七层（Layers） ===');
for (const l of schema.layers) {
  lines.push(`ss:Layer_${l.id} a owl:Class, skos:Concept ; rdfs:label "${esc(l.name)}"@zh ; rdfs:comment "${esc(l.desc)}"@zh ; ss:layerId "${l.id}" ; ss:layerOrder "${l.order}"^^xsd:integer .`);
}
lines.push('');
lines.push(`# === 二、核心类（Classes，${schema.classes.length}） ===`);
for (const c of schema.classes) {
  lines.push(`ss:${c.id} a owl:Class ; rdfs:label "${esc(c.label)}"@zh ; rdfs:comment "${esc(c.desc)}"@zh ; ss:axis ss:Axis_${c.axis} ; ss:layer ss:Layer_${c.layer} .`);
}
lines.push('');
lines.push(`# === 三、对象属性（Object Properties，${schema.objectProperties.length}） ===`);
for (const p of schema.objectProperties) {
  lines.push(`ss:${p.id} a owl:ObjectProperty ; rdfs:label "${esc(p.label)}"@zh ; rdfs:domain ss:${p.domain} ; rdfs:range ss:${p.range} .`);
}
lines.push('');
lines.push(`# === 四、数据属性（Datatype Properties，${schema.datatypeProperties.length}） ===`);
for (const p of schema.datatypeProperties) {
  lines.push(`ss:${p.id} a owl:DatatypeProperty ; rdfs:label "${esc(p.label)}"@zh ; rdfs:domain ss:${p.domain} ; rdfs:range ${p.range} .`);
}
lines.push('');

// ABox: 真实实例
lines.push('################################################################');
lines.push('# 五、本体实例（ABox Individuals）');
lines.push('################################################################');
lines.push('');

lines.push(`# 5.1 历代版本（${data.editions.length}）`);
for (const ed of data.editions) {
  lines.push(`ss:Edition_${ed.id} a ss:Edition, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(ed.name)}"@zh ;`);
  lines.push(`    ss:editionYear "${ed.year}"^^xsd:integer ;`);
  lines.push(`    rdfs:comment "${esc(ed.description)}"@zh .`);
}
lines.push('');

lines.push(`# 5.2 三十六门（${data.chapters.length}）`);
for (const ch of data.chapters) {
  lines.push(`ss:Chapter_${String(ch.id).padStart(2, '0')} a ss:Chapter, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(ch.name)}"@zh ;`);
  lines.push(`    rdfs:comment "${esc(ch.theme)}"@zh .`);
}
lines.push('');

lines.push(`# 5.3 门阀士族（${data.clans.length}）`);
const clanIdByName = {};
for (const cl of data.clans) {
  clanIdByName[cl.name] = `ss:Clan_${cl.id}`;
  lines.push(`ss:Clan_${cl.id} a ss:Clan, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(cl.name)}"@zh ;`);
  lines.push(`    rdfs:comment "${esc(cl.desc)}"@zh .`);
}
lines.push('');

lines.push(`# 5.4 核心人物（${data.persons.length}）`);
for (const p of data.persons) {
  const clanTriple = clanIdByName[p.clan] ? ` ss:belongsToClan ${clanIdByName[p.clan]} ;` : '';
  lines.push(`ss:Person_${p.id} a ss:Person, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(p.name)}"@zh ; ss:courtesyName "${esc(p.courtesy)}" ; ss:lifespan "${esc(p.lifespan)}" ;${clanTriple}`);
  lines.push(`    rdfs:comment "${esc(p.bio)}"@zh .`);
}
lines.push('');

lines.push(`# 5.5 地理空间（${data.places.length}）`);
for (const pl of data.places) {
  lines.push(`ss:Place_${pl.id} a ss:Place, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(pl.name)}"@zh ;`);
  lines.push(`    rdfs:comment "${esc(pl.desc)}"@zh .`);
}
lines.push('');

lines.push(`# 5.6 典故成语（${data.idioms.length}）`);
data.idioms.forEach((id, idx) => {
  lines.push(`ss:Idiom_${String(idx + 1).padStart(2, '0')} a ss:Idiom, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(id.name)}"@zh ;`);
  lines.push(`    rdfs:comment "${esc(id.meaning)}"@zh .`);
});
lines.push('');

lines.push(`# 5.7 刘孝标注高频引书（真实 Kanripo 宋本语料抽取，${stats.citedBooks.length} 种）`);
stats.citedBooks.forEach((b, idx) => {
  lines.push(`ss:CitedBook_${String(idx + 1).padStart(2, '0')} a ss:CitedBook, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(b.name)}"@zh ;`);
  lines.push(`    rdfs:comment "Kanripo 四部丛刊宋本刘孝标注中共引 ${b.count} 次。"@zh .`);
});
lines.push('');

lines.push(`# 5.8 本体论主题分析实例（基于 1,128 则全本语料量化，${themeData.themes.length} 大主题）`);
themeData.themes.forEach(t => {
  lines.push(`${t.iri} a ss:EthosConcept, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "${esc(t.name)}"@zh , "${esc(t.en)}"@en ;`);
  lines.push(`    rdfs:comment "${esc(t.desc)} 全书命中 ${t.hitCount} 则（占比 ${t.ratio}%），核心分布于：${esc(t.topChapters.slice(0, 3).map(c => c.name).join('、'))}。"@zh .`);
});

// === 5.9 故事条目本体论（全部 1,128 则 Entry 实例）===
// 数据由 tools/gen_entry_ontology.js 生成（临时模块 _entry_ontology_tmp.js）
const entryData = require('./_entry_ontology_tmp.js');
const { entries, summary } = entryData;

// 人物 IRI 映射：已知 16 人用 data.persons 的 ss:Person_{id}，新匹配人物自动生成 ss:Person_ext_{N}
const personIriByCanon = {};
for (const p of data.persons) personIriByCanon[p.name] = `ss:Person_${p.id}`;
const extPersons = []; // 新人物（正名 → IRI）
const seenExt = new Set();
for (const e of entries) {
  for (const p of e.persons || []) {
    if (!personIriByCanon[p] && !seenExt.has(p)) {
      seenExt.add(p);
      const n = extPersons.length + 1;
      personIriByCanon[p] = `ss:Person_ext_${String(n).padStart(2, '0')}`;
      extPersons.push(p);
    }
  }
}
// 章节 IRI：原文顺序 id（1..36）→ ss:Chapter_XX
const chapterIriByKey = {};
const chapterIriById = {};
for (const ch of data.chapters) {
  const iri = `ss:Chapter_${String(ch.id).padStart(2, '0')}`;
  chapterIriById[ch.id] = iri;
}
for (const e of entries) chapterIriByKey[e.chapter] = chapterIriById[parseInt(e.chapterId, 10)];
// 成语 IRI：data.idioms 数组索引 → ss:Idiom_XX
const idiomIriByName = {};
data.idioms.forEach((id, idx) => { idiomIriByName[id.name] = `ss:Idiom_${String(idx + 1).padStart(2, '0')}`; });

// 地点 IRI：data.places 按 name 映射；未收录地点自动生成 ss:Place_ext_N
const placeIriByName = {};
for (const pl of data.places) placeIriByName[pl.name] = `ss:Place_${pl.id}`;
const extPlaces = [];
const seenPlace = new Set();
for (const e of entries) {
  for (const pl of e.places || []) {
    if (!placeIriByName[pl] && !seenPlace.has(pl)) {
      seenPlace.add(pl);
      placeIriByName[pl] = `ss:Place_ext_${String(extPlaces.length + 1).padStart(2, '0')}`;
      extPlaces.push(pl);
    }
  }
}

// 输出新匹配人物（扩充 ABox，使 involvesPerson 可指向完整个体）
if (extPersons.length) {
  lines.push('');
  lines.push(`# 5.9.0 故事本体新匹配人物（${extPersons.length} 人，由 1,128 则语料自动抽取）`);
  extPersons.forEach((p, idx) => {
    lines.push(`${personIriByCanon[p]} a ss:Person, owl:NamedIndividual ;`);
    lines.push(`    rdfs:label "${esc(p)}"@zh ;`);
    lines.push(`    rdfs:comment "《世说新语》故事本体论自动抽取人物。"@zh .`);
  });
}

// 输出新匹配地点（扩充 ABox，使 locatedIn 可指向完整个体）
if (extPlaces.length) {
  lines.push('');
  lines.push(`# 5.9.0b 故事本体新匹配地点（${extPlaces.length} 处，由 1,128 则语料自动抽取）`);
  extPlaces.forEach((pl) => {
    lines.push(`${placeIriByName[pl]} a ss:Place, owl:NamedIndividual ;`);
    lines.push(`    rdfs:label "${esc(pl)}"@zh ;`);
    lines.push(`    rdfs:comment "《世说新语》故事本体论自动抽取地点。"@zh .`);
  });
}

// 输出全部 Entry 实例
lines.push('');
lines.push(`# 5.9 故事条目本体（${entries.length} 则 Entry 实例）`);
lines.push('# 每条：entryText + belongsToChapter + involvesPerson + locatedIn + spawnsIdiom + embodiesEthos');
for (const e of entries) {
  const rel = [];
  if (chapterIriByKey[e.chapter]) rel.push(`    ss:belongsToChapter ${chapterIriByKey[e.chapter]} ;`);
  (e.persons || []).forEach((p) => {
    if (personIriByCanon[p]) rel.push(`    ss:involvesPerson ${personIriByCanon[p]} ;`);
  });
  (e.places || []).forEach((pl) => {
    if (placeIriByName[pl]) rel.push(`    ss:locatedIn ${placeIriByName[pl]} ;`);
  });
  if (e.idiom && idiomIriByName[e.idiom]) rel.push(`    ss:spawnsIdiom ${idiomIriByName[e.idiom]} ;`);
  (e.themes || []).forEach((t) => { rel.push(`    ss:embodiesEthos ${t} ;`); });

  lines.push(`${e.id} a ss:Entry, owl:NamedIndividual ;`);
  lines.push(`    rdfs:label "《世说新语·${e.chapter}》第${e.seq}则"@zh ;`);
  lines.push(`    ss:chapterName "${esc(e.chapter)}"@zh ;`);
  lines.push(`    ss:entrySeq "${e.seq}"^^xsd:integer ;`);
  if (rel.length) lines.push(rel.join('\n'));
  lines.push(`    ss:entryText "${esc(e.text)}"@zh .`);
}

fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated full TBox+ABox ${outPath} (${lines.length} lines).`);
console.log(`  - Entry 实例：${entries.length} 则（人物关联 ${summary.withPersons}、主题关联 ${summary.withTheme}、成语 ${summary.withIdiom}）`);
console.log(`  - 新匹配人物：${extPersons.length} 人`);
