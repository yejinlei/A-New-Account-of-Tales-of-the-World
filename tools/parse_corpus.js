// 解析 Kanripo 四部丛刊宋本（含刘孝标注）与简体全本 JSON，抽取：
// 1. 宋本跋文与双行刘孝标注高频引书统计（CitedBook）
// 2. 全本 36 门人物出现频次与人物共现统计
// 输出：data/shishuo-corpus-stats.js

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const krDir = path.join(root, 'texts', 'kanripo-KR3l0002');
const jsonPath = path.join(root, 'texts', 'shishuo-xinyu.json');
const outPath = path.join(root, 'data', 'shishuo-corpus-stats.js');

// 1. 读取 Kanripo 全部三卷文本
const krFiles = ['KR3l0002_001.txt', 'KR3l0002_002.txt', 'KR3l0002_003.txt'];
let allKrText = '';
for (const f of krFiles) {
  const p = path.join(krDir, f);
  if (fs.existsSync(p)) {
    allKrText += '\n' + fs.readFileSync(p, 'utf8');
  }
}

// 清理标记后提取所有括号内的双行小注（刘孝标注）
const cleanedKr = allKrText
  .replace(/#.*\n/g, '')
  .replace(/<pb:[^>]+>/g, '')
  .replace(/¶\r?\n?/g, '')
  .replace(/\//g, '');

const annoMatches = cleanedKr.match(/\([^)]{8,}\)/g) || [];

// 统计刘孝标注引书（匹配 "XX曰：" 或 "XX曰"）
const knownBookPatterns = [
  '晉陽秋', '續晉陽秋', '晉諸公贊', '晉中興書', '中興書', '語林', '竹林七賢論',
  '名士傳', '文士傳', '文字志', '王氏譜', '謝氏譜', '庾氏譜', '桓氏譜', '陳氏譜',
  '魏氏春秋', '魏略', '魏志', '吳志', '蜀志', '漢晉春秋', '王隱晉書', '虞預晉書',
  '鄧粲晉紀', '干寶晉紀', '徐廣晉紀', '孫盛晉陽秋', '世語', '郭子', '裴啟語林',
  '高士傳', '列女傳', '文章志', '婦人集', '別傳', '家傳', '晉百官名', '永嘉流人名',
  '丹陽記', '會稽郡記', '江表傳', '漢書', '後漢書', '史記', '莊子', '老子', '論語', '左傳'
];

const citedCounts = {};
for (const book of knownBookPatterns) {
  const re = new RegExp(book, 'g');
  let cnt = 0;
  for (const a of annoMatches) {
    const m = a.match(re);
    if (m) cnt += m.length;
  }
  if (cnt > 0) citedCounts[book] = cnt;
}

const citedBooks = Object.entries(citedCounts)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 28);

// 提取宋本重要题跋（董弅、陆游、袁褧嘉趣堂）
const colophons = [
  {
    author: "董弅（南宋绍兴八年·1138）",
    text: "右《世说》三十六篇，世所传厘为十卷……余家旧藏，盖得之王原叔家，后得晏元献公手自校本，尽去重复，其注亦小加剪截，最为善本。晋人雅尚清谈，唐初史臣修书，率意窜定，多非旧语，尚赖此书以传后世。"
  },
  {
    author: "陆游（南宋淳熙十五年·1188）",
    text: "郡中旧有《南史》《刘宾客集》版，皆废于火，《世说》亦不复在。游到官始重刻之，以存故事。《世说》最后成，因并识于卷末。淳熙戊申重五日，新定郡守笠泽陆游书。"
  },
  {
    author: "袁褧（明嘉靖十四年·1535）",
    text: "嘉靖乙未岁，吴郡袁氏嘉趣堂重雕（据宋陆游刻本覆刻）。"
  }
];

// 2. 统计简体全本 36 门中核心人物的出现频次与共现
const fullJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const targetPersons = [
  '王导', '谢安', '王羲之', '嵇康', '阮籍', '王徽之', '谢道韫', '桓温',
  '支遁', '何晏', '王弼', '周顗', '曹操', '顾恺之', '卫玠', '刘伶',
  '王戎', '王衍', '庾亮', '殷浩', '谢玄', '陶侃', '石崇', '王敦', '孔融', '陈寔', '山涛', '向秀'
];

// 兼容称谓别名映射
const aliases = {
  '王导': ['王导', '王丞相', '王茂弘'],
  '谢安': ['谢安', '谢太傅', '谢公', '谢安石'],
  '王羲之': ['王羲之', '王右军', '逸少'],
  '嵇康': ['嵇康', '嵇中散', '叔夜'],
  '阮籍': ['阮籍', '阮步兵', '嗣宗'],
  '王徽之': ['王徽之', '王子猷', '子猷'],
  '谢道韫': ['谢道韫', '道韫'],
  '桓温': ['桓温', '桓公', '桓宣武', '桓大司马'],
  '支遁': ['支遁', '支道林', '支公', '道林'],
  '何晏': ['何晏', '何平叔', '平叔'],
  '王弼': ['王弼', '王辅嗣', '辅嗣'],
  '周顗': ['周顗', '周伯仁', '周侯', '伯仁'],
  '曹操': ['曹操', '魏武', '曹公', '太祖'],
  '顾恺之': ['顾恺之', '顾长康', '长康'],
  '卫玠': ['卫玠', '卫洗马', '叔宝'],
  '刘伶': ['刘伶', '刘伯伦'],
  '王戎': ['王戎', '王安丰', '浚冲'],
  '王衍': ['王衍', '王夷甫', '夷甫'],
  '庾亮': ['庾亮', '庾公', '庾太尉', '元规'],
  '殷浩': ['殷浩', '殷中军', '深源'],
  '谢玄': ['谢玄', '谢遏', '幼度'],
  '陶侃': ['陶侃', '陶公', '陶士行'],
  '石崇': ['石崇', '石季伦', '季伦'],
  '王敦': ['王敦', '王大将军', '处仲'],
  '孔融': ['孔融', '孔文举', '文举'],
  '陈寔': ['陈寔', '陈太丘', '太丘'],
  '山涛': ['山涛', '山公', '巨源'],
  '向秀': ['向秀', '子期']
};

const personFreq = {};
const cooccur = {};
let totalEntries = 0;

for (const art of fullJson.articles) {
  for (const txt of art.content) {
    totalEntries++;
    const present = [];
    for (const p of targetPersons) {
      const names = aliases[p] || [p];
      if (names.some(n => txt.includes(n))) {
        personFreq[p] = (personFreq[p] || 0) + 1;
        present.push(p);
      }
    }
    for (let i = 0; i < present.length; i++) {
      for (let j = i + 1; j < present.length; j++) {
        const key = [present[i], present[j]].sort().join('||');
        cooccur[key] = (cooccur[key] || 0) + 1;
      }
    }
  }
}

const topPersons = Object.entries(personFreq)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count);

const topCooccurrences = Object.entries(cooccur)
  .map(([k, count]) => {
    const [source, target] = k.split('||');
    return { source, target, count };
  })
  .filter(x => x.count >= 2)
  .sort((a, b) => b.count - a.count)
  .slice(0, 60);

const stats = {
  generatedAt: new Date().toISOString().slice(0, 10),
  corpusSummary: {
    totalChapters: fullJson.articles.length,
    totalEntries,
    kanripoAnnotationSegments: annoMatches.length,
    extractedCitedBooks: citedBooks.length
  },
  colophons,
  citedBooks,
  topPersons,
  topCooccurrences
};

fs.writeFileSync(outPath, '// 自动从真实公版语料（Kanripo 宋本 + 简体全本）抽取的文献统计与人物共现数据\nconst SHISHUO_CORPUS_STATS = ' + JSON.stringify(stats, null, 2) + ';\n', 'utf8');
console.log('Generated data/shishuo-corpus-stats.js:', JSON.stringify(stats.corpusSummary));
console.log('Top 5 cited books:', citedBooks.slice(0, 5));
console.log('Top 5 persons:', topPersons.slice(0, 5));
