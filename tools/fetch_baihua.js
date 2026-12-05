// 抓取 shishuoxinyu.net 世说新语译文，处理问题门，生成 texts/baihua/XX_门名.json
// 用法: node tools/fetch_baihua.js write
const https = require('https');
const fs = require('fs');
const path = require('path');

const MODE = process.argv[2] || 'dry';

// 门类映射: [URL_ID, 门名, 则数] —— 则数来自 texts/shishuo-xinyu.json 实际统计
const MEN = [
  [361, '德行', 47],
  [363, '言语', 108],   // 言语用手工翻译版，跳过抓取
  [365, '政事', 26],
  [367, '文学', 104],
  [369, '方正', 66],
  [371, '雅量', 42],
  [373, '识鉴', 28],
  [375, '赏誉', 156],
  [1318, '品藻', 88],
  [1319, '规箴', 27],
  [1320, '捷悟', 7],
  [1321, '夙惠', 7],
  [1322, '豪爽', 13],
  [1323, '容止', 39],
  [1324, '自新', 2],
  [1447, '企羡', 6],
  [1448, '伤逝', 19],
  [1449, '栖逸', 17],
  [1450, '贤媛', 32],
  [1451, '术解', 10],
  [1452, '巧蓺', 14],
  [1453, '宠礼', 6],
  [1454, '任诞', 54],
  [1455, '简傲', 16],   // 需删第7段
  [1456, '排调', 65],   // 缺原1、2
  [1457, '轻诋', 33],
  [1458, '假谲', 14],
  [1459, '黜免', 9],
  [1460, '俭啬', 9],
  [1461, '汰侈', 12],
  [1462, '忿狷', 8],
  [1463, '谗险', 4],    // 站点缺整门，需另补
  [1464, '尤悔', 17],
  [1465, '纰漏', 8],
  [1466, '惑溺', 7],
  [1467, '仇隙', 8],
];

// 跳过抓取的门（用手工翻译版）
const SKIP = new Set(['言语', '德行']);

function fetch(url, retries = 4) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 25000 }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          return fetch(res.headers.location).then(resolve).catch(reject);
        }
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve(data));
      });
      req.on('timeout', () => req.destroy(new Error('timeout')));
      req.on('error', (e) => {
        if (n < retries) { setTimeout(() => attempt(n + 1), 2500); }
        else reject(e);
      });
    };
    attempt(1);
  });
}

function extractTexts(html) {
  const m = html.match(/<div[^>]*id=["']shsh-article-text["'][^>]*>([\s\S]*?)<\/div>/);
  if (!m) return null;
  const ps = m[1].match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || [];
  return ps.map((p) => p.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()).filter((t) => t.length > 0);
}

// 逐门后处理：返回正确顺序的译文数组（若可修复），否则 null
function postProcess(name, texts, count) {
  if (texts.length === count) return texts;
  if (name === '简傲' && texts.length === count + 1) {
    // 删第7段（高坐道人，简傲原文无此则）
    const cleaned = texts.filter((_, i) => i !== 6);
    return cleaned.length === count ? cleaned : null;
  }
  // 其余问题门（文学、排调、谗险）手工补齐后单独处理，此处跳过
  return null;
}

(async () => {
  const outDir = path.join(__dirname, '..', 'texts', 'baihua');
  fs.mkdirSync(outDir, { recursive: true });
  let ok = 0, skipN = 0, problem = [];
  for (const [id, name, count] of MEN) {
    if (SKIP.has(name)) {
      console.log(`[${name}] 跳过（用手工翻译版）`);
      skipN++;
      continue;
    }
    const url = `https://www.shishuoxinyu.net/yiwen/${id}.html`;
    process.stdout.write(`[${name}] (${count}则) ... `);
    try {
      const html = await fetch(url);
      const texts = extractTexts(html);
      if (!texts) { console.log('❌ 无正文'); problem.push(name); continue; }
      const final = postProcess(name, texts, count);
      if (final) {
        const obj = {};
        final.forEach((t, i) => { obj[`${name}_${i + 1}`] = t; });
        const file = path.join(outDir, `${name}.json`);
        if (MODE === 'write') fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
        console.log(`✅ 写入 ${final.length}则`);
        ok++;
      } else {
        console.log(`⚠️ 段数=${texts.length}（需手工处理）`);
        problem.push(name);
      }
    } catch (e) {
      console.log(`❌ 抓取失败: ${e.message}`);
      problem.push(name);
    }
  }
  console.log(`\n=== 完成: 成功 ${ok}, 跳过 ${skipN}, 需处理: ${problem.join(', ') || '无'} ===`);
})();
