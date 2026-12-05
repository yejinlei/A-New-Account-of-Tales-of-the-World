// 从维基文库 MediaWiki API 批量下载《世說新語》全 36 门（繁体含刘孝标注）
// 保存至 texts/wikisource-shishuo.json 并生成 data/shishuo-wikisource.js
const fs = require('fs');
const path = require('path');

const chapters = [
  '德行', '言語', '政事', '文學', '方正', '雅量', '識鑒', '賞譽', '品藻',
  '規箴', '捷悟', '夙惠', '豪爽', '容止', '自新', '企羨', '傷逝', '棲逸',
  '賢媛', '術解', '巧藝', '寵禮', '任誕', '簡傲', '排調', '輕詆', '假譎',
  '黜免', '儉嗇', '汰侈', '忿狷', '讒險', '尤悔', '紕漏', '惑溺', '仇隙'
];

const root = path.resolve(__dirname, '..');
const jsonOut = path.join(root, 'texts', 'wikisource-shishuo.json');
const jsOut = path.join(root, 'data', 'shishuo-wikisource.js');

function cleanWikitext(w) {
  return String(w || '')
    .replace(/\{\{header[\s\S]*?\}\}/gi, '')
    .replace(/\{\{PD-old[^\}]*\}\}/gi, '')
    .replace(/\[\[Category:[^\]]+\]\]/gi, '')
    .replace(/\{\{註\|([^}]+)\}\}/g, '【注：$1】')
    .replace(/\{\{雙行夾注\|([^}]+)\}\}/g, '【注：$1】')
    .replace(/<small>([\s\S]*?)<\/small>/gi, '【注：$1】')
    .replace(/<[^>]+>/g, '')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/'''?/g, '')
    .trim();
}

async function fetchBatch(titles) {
  const url = 'https://zh.wikisource.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles='
    + encodeURIComponent(titles.join('|'));
  const res = await fetch(url, { headers: { 'User-Agent': 'ShishuoOntologyBot/1.0' } });
  const json = await res.json();
  return json.query?.pages || {};
}

async function main() {
  const results = [];
  // 分 4 批，每批 9 门
  for (let i = 0; i < chapters.length; i += 9) {
    const batch = chapters.slice(i, i + 9);
    const titles = batch.map(c => `世說新語/${c}`);
    const pages = await fetchBatch(titles);
    const byTitle = {};
    for (const p of Object.values(pages)) {
      if (p.title && p.revisions && p.revisions[0]) {
        const raw = p.revisions[0].slots?.main?.['*'] || p.revisions[0]['*'] || '';
        byTitle[p.title] = cleanWikitext(raw);
      }
    }
    for (const c of batch) {
      const full = byTitle[`世說新語/${c}`] || '';
      const entries = full.split(/\n+/).map(s => s.trim()).filter(s => s.length > 6 && !s.startsWith('==') && !s.startsWith('{{'));
      results.push({ title: c, count: entries.length, entries });
    }
    console.log(`Fetched batch ${i / 9 + 1}/4`);
  }

  fs.writeFileSync(jsonOut, JSON.stringify({ source: 'zh.wikisource.org', edition: '世說新語（維基文庫繁體含劉注本）', chapters: results }, null, 2), 'utf8');
  fs.writeFileSync(jsOut, '// 维基文库《世說新語》繁体含刘孝标注全 36 门\nconst SHISHUO_WIKISOURCE = ' + JSON.stringify(results) + ';\n', 'utf8');
  const total = results.reduce((s, r) => s + r.count, 0);
  console.log(`Done! Saved ${results.length} chapters (${total} entries) to texts/wikisource-shishuo.json and data/shishuo-wikisource.js`);
}

main().catch(err => { console.error(err); process.exit(1); });
