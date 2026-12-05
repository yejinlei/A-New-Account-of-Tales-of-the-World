// 基于本地已下载的《世说新语》真实全本语料（36门 1,128则）
// 进行本体论驱动的真实主题分析，输出 data/shishuo-theme-analysis.js

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const fullJson = JSON.parse(fs.readFileSync(path.join(root, 'texts', 'shishuo-xinyu.json'), 'utf8'));
const outPath = path.join(root, 'data', 'shishuo-theme-analysis.js');

const themes = [
  {
    id: 'theme_ziran',
    iri: 'ss:Theme_MingjiaoZiran',
    name: '名教与自然 · 任诞风流',
    en: 'Ethos of Spontaneity & Unrestrainedness',
    axis: 'A2 门类玄理轴 / L1 义理玄学层',
    desc: '考察魏晋士人突破儒家礼法束缚、借酒避世、纵情率性、越名教而任自然的精神图谱。',
    keywords: ['酒', '醉', '饮', '礼法', '自然', '名教', '啸', '狂', '诞', '哭', '竹林', '荷锸', '乘兴', '兴尽'],
    focusChapters: ['任诞', '简傲', '栖逸', '伤逝']
  },
  {
    id: 'theme_xuanxue',
    iri: 'ss:Theme_XuanxueQingtan',
    name: '玄学清谈 · 玄佛合流',
    en: 'Neo-Daoist Pure Conversation & Buddhism',
    axis: 'A2 门类玄理轴 / L1 义理玄学层',
    desc: '追踪正始贵无、竹林玄理到东晋高僧入幕清谈的思想演进，量化《易》《老》《庄》与般若学在全书的渗透。',
    keywords: ['玄', '老子', '庄子', '周易', '易', '清谈', '理', '麈尾', '逍遥', '支道林', '支公', '沙门', '道人', '佛', '僧', '讲', '难', '通'],
    focusChapters: ['文学', '言语']
  },
  {
    id: 'theme_appraisal',
    iri: 'ss:Theme_AppraisalAesthetics',
    name: '人物品藻 · 容止审美',
    en: 'Character Appraisal & Aesthetics',
    axis: 'A2 门类玄理轴 / L2 品藻论断层',
    desc: '分析九品中正制下魏晋士人以自然山水比拟人物风神的“目题”艺术与容止审美自觉。',
    keywords: ['容', '姿', '貌', '美', '清', '秀', '朗', '玉', '松', '日月', '风神', '神情', '赏', '誉', '品', '目', '佳', '林下'],
    focusChapters: ['赏誉', '品藻', '容止', '贤媛']
  },
  {
    id: 'theme_clan_politics',
    iri: 'ss:Theme_ClanPolitics',
    name: '门阀政治 · 江左家国',
    en: 'Aristocratic Clan Politics & Eastern Jin',
    axis: 'A3 士族人物轴 / L3 门阀谱系层',
    desc: '量化王、谢、庾、桓四大门阀在东晋朝堂与上游荆州间的权力博弈、联姻网络与衣冠南渡的家国情怀。',
    keywords: ['王丞相', '王导', '谢太傅', '谢公', '谢安', '桓公', '桓温', '庾公', '庾亮', '王大将军', '王敦', '过江', '江左', '神州', '新亭', '朝廷', '北伐', '门户'],
    focusChapters: ['政事', '言语', '识鉴', '豪爽', '仇隙']
  },
  {
    id: 'theme_yaliang',
    iri: 'ss:Theme_YaliangFangzheng',
    name: '雅量器度 · 方正风骨',
    en: 'Magnanimity & Moral Integrity',
    axis: 'A2 门类玄理轴 / L1 义理玄学层',
    desc: '呈现魏晋士人临危不乱、喜怒不形于色的“雅量”修养与刚直不阿、宁折不弯的“方正”人格。',
    keywords: ['色不变', '神气不变', '不异', '从容', '围棋', '雅量', '方正', '直', '节', '不屈', '绝交', '广陵散', '割席', '坦腹'],
    focusChapters: ['雅量', '方正', '德行', '规箴']
  },
  {
    id: 'theme_milieu',
    iri: 'ss:Theme_MilieuArtifacts',
    name: '魏晋名物 · 山水雅集',
    en: 'Material Culture & Landscape Gatherings',
    axis: 'A4 时代风物轴 / L5 叙事风物层',
    desc: '挖掘古琴、书法、绘画、五石散、木屐、清酒以及会稽山阴、兰亭、东山等物质文化与山水空间。',
    keywords: ['琴', '棋', '书', '画', '山水', '山阴', '会稽', '东山', '兰亭', '雪', '月', '竹', '屐', '五石散', '服散', '寒食散', '屏风', '诗', '赋'],
    focusChapters: ['巧艺', '术解', '栖逸', '任诞', '言语']
  }
];

const personAliases = {
  '谢安': ['谢安', '谢太傅', '谢公', '谢安石'],
  '桓温': ['桓温', '桓公', '桓宣武', '桓大司马'],
  '王导': ['王导', '王丞相', '王茂弘'],
  '庾亮': ['庾亮', '庾公', '庾太尉', '元规'],
  '王敦': ['王敦', '王大将军', '处仲'],
  '王羲之': ['王羲之', '王右军', '逸少'],
  '王徽之': ['王徽之', '王子猷', '子猷'],
  '嵇康': ['嵇康', '嵇中散', '叔夜'],
  '阮籍': ['阮籍', '阮步兵', '嗣宗'],
  '支遁': ['支遁', '支道林', '支公', '道林'],
  '王衍': ['王衍', '王夷甫', '夷甫'],
  '王戎': ['王戎', '王安丰', '浚冲'],
  '殷浩': ['殷浩', '殷中军', '深源'],
  '曹操': ['曹操', '魏武', '曹公', '太祖'],
  '顾恺之': ['顾恺之', '顾长康', '长康'],
  '何晏': ['何晏', '何平叔', '平叔'],
  '王弼': ['王弼', '王辅嗣', '辅嗣'],
  '周顗': ['周顗', '周伯仁', '周侯', '伯仁'],
  '刘伶': ['刘伶', '刘伯伦'],
  '谢道韫': ['谢道韫', '道韫']
};

let totalEntries = 0;
fullJson.articles.forEach(a => totalEntries += a.content.length);

const results = themes.map(t => {
  let hitCount = 0;
  const chapterDist = {};
  const personDist = {};
  const kwDist = {};
  const evidences = [];

  for (const art of fullJson.articles) {
    art.content.forEach((txt, idx) => {
      const matchedKws = t.keywords.filter(k => txt.includes(k));
      const inFocus = t.focusChapters.includes(art.title);
      if (matchedKws.length >= 2 || (matchedKws.length === 1 && inFocus)) {
        hitCount++;
        chapterDist[art.title] = (chapterDist[art.title] || 0) + 1;
        matchedKws.forEach(k => { kwDist[k] = (kwDist[k] || 0) + 1; });

        for (const [pName, aliases] of Object.entries(personAliases)) {
          if (aliases.some(al => txt.includes(al))) {
            personDist[pName] = (personDist[pName] || 0) + 1;
          }
        }

        if (evidences.length < 6 && txt.length >= 30 && txt.length <= 220) {
          evidences.push({
            chapter: art.title,
            seq: idx + 1,
            keywords: matchedKws.slice(0, 4),
            text: txt
          });
        }
      }
    });
  }

  const topChapters = Object.entries(chapterDist)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topPersons = Object.entries(personDist)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topKeywords = Object.entries(kwDist)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    id: t.id,
    iri: t.iri,
    name: t.name,
    en: t.en,
    axis: t.axis,
    desc: t.desc,
    hitCount,
    ratio: Number(((hitCount / totalEntries) * 100).toFixed(1)),
    topChapters,
    topPersons,
    topKeywords,
    evidences
  };
});

const payload = {
  generatedAt: new Date().toISOString().slice(0, 10),
  totalEntries,
  themes: results
};

fs.writeFileSync(
  outPath,
  '// 基于《世说新语》真实全本语料（1,128则）自动生成的本体论主题分析数据\nconst SHISHUO_THEME_ANALYSIS = ' + JSON.stringify(payload, null, 2) + ';\n',
  'utf8'
);

console.log('Generated data/shishuo-theme-analysis.js:');
results.forEach(r => console.log(`  - ${r.name}: ${r.hitCount} 则 (${r.ratio}%), Top门类: ${r.topChapters.slice(0,3).map(c=>c.name+'('+c.count+')').join(', ')}`));
