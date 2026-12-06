// 混合抽取：白话「（字X）」高精度标注 + 姓氏白名单 + 手工核心名士 + 原文回搜
const fs = require('fs');
const src = fs.readFileSync('data/shishuo-unified.js', 'utf8');
const UNIFIED = new Function('window', src + '; return SHISHUO_UNIFIED;')({ window: {} });

const ENTRY = {};
for (const ch of UNIFIED)
  for (const it of (ch.items || []))
    ENTRY[ch.title + '_' + it.seq] = { ch: ch.title, seq: it.seq, anno: it.anno || '', simp: it.simp || '', bh: it.baihua || '' };

// ---------- 繁简归一 ----------
const TR2S = { '後': '后', '陳': '陈', '東': '东', '書': '书', '為': '为', '與': '与', '於': '于', '劉': '刘', '謝': '谢', '桓': '桓', '導': '导', '蕭': '萧', '楊': '杨', '陸': '陆', '張': '张', '孫': '孙', '衛': '卫', '晉': '晋', '傳': '传', '別': '别', '風': '风', '說': '说', '雲': '云', '當': '当', '隱': '隐', '預': '预', '虞': '虞', '溫': '温', '鐘': '钟', '顧': '顾', '會': '会', '國': '国', '興': '兴', '遷': '迁', '時': '时', '見': '见', '聞': '闻', '將': '将', '無': '无', '謂': '谓', '諸': '诸', '則': '则', '長': '长', '馬': '马', '軍': '军', '師': '师', '華': '华', '萬': '万', '車': '车', '騎': '骑', '陽': '阳', '陰': '阴', '郡': '郡', '漢': '汉', '魏': '魏', '吳': '吴', '齊': '齐', '魯': '鲁', '趙': '赵', '荊': '荆', '揚': '扬', '廣': '广', '廬': '庐', '據': '据', '寧': '宁', '許': '许', '譙': '谯' };
function toS(s) { return s.replace(/[後陳東書為與於劉謝桓導蕭楊陸張孫衛晉傳別風說雲當隱預溫鐘顧會國興遷時見聞將無謂諸則長馬軍師華萬車騎陽陰漢魏吳齊魯趙荊揚廣廬據寧許譙]/g, ch => TR2S[ch] || ch); }

// ---------- 姓氏白名单 ----------
const SINGLE = '王謝桓庾劉孫陸陶裴嵇阮山向何鐘陳李郭袁曹杜羊管華荀徐鄭竇傅馮虞衛郗崔許潘范殷周顧孔温蔡刁戴褚韓江卞郗虞嵇裴';
const SINGLE_S = '王谢桓庾刘孙陆陶裴嵇阮山向何钟陈李郭袁曹杜羊管华荀徐郑窦傅冯虞卫郗崔许潘范殷周顾孔温蔡刁戴褚韩江卞郗虞嵇裴';
const COMPOUND = ['司马', '诸葛', '钟离'];
function okSurname(n) {
  if (!n || !n.length) return false;
  for (const c of COMPOUND) if (n.startsWith(c)) return n.length >= 3;
  return SINGLE.includes(n[0]) || SINGLE_S.includes(n[0]);
}
// 明确非人名的整词黑名单
const STOP = new Set(['文士', '名士', '春秋', '文章', '丞相', '刺史', '尚书', '将军', '太守', '主簿', '左右', '世人', '天下', '朝廷', '群臣', '门生', '故吏', '参军', '从事', '掾属', '都督', '中书', '秘书', '著作', '校尉', '功曹', '别驾', '从事中', '长史', '司马', '宾客', '奴仆', '僮仆', '婢妾', '妻子', '兄弟', '父子', '君臣', '主上', '皇帝', '天子', '陛下', '尹刘惔', '尹刘真', '尹刘恢', '王叹', '乃叹', '慨然', '正色', '应声', '卿自', '吾本', '帝问', '谓左右', '语左右', '蔡答', '徐答', '答曰', '笑曰']);
// 名字部分禁用字（明显非人名，保留"之/玄/云/道"等合法名用字）
const BAD = '人者乎也曰字卷條序第頁號通論總丞相刺史遷仕至春秋文章不知太傅司徒僕射尚書郎將軍府太守公侯伯傳曰注疏箋釋说问答谓笑叹因簿令丞尉史譜鞦詩蜍鸣虎由印车骑将军征东';
// 明显非人名首字（官职/书名词）
const BAD_FIRST = '書傳論名士使何以為於與其此夫';
function okName(n) {
  if (!n || n.length < 2 || n.length > 3) return false;
  if (STOP.has(n)) return false;
  if (BAD_FIRST.includes(n[0])) return false;
  return ![...n.slice(1)].some(c => BAD.includes(c));
}
// 别名合并：别名 → 主名（支道林即支遁，字道林）
const ALIAS = { '支道林': '支遁', '支公': '支遁', '王濛': '王濛', '刘尹': '刘惔', '刘真长': '刘惔', '坦之': '王坦之', '胡之': '王胡之', '王大': '王忱', '王东亭': '王珣', '王蓝田': '王述', '王武子': '王济', '王中郎': '王坦之', '王僕射': '王导', '王丞相': '王导', '谢公': '谢安', '谢仆射': '谢安', '桓宣武': '桓温', '桓南郡': '桓玄', '桓义兴': '桓冲', '桓车骑': '桓冲', '袁彦伯': '袁宏', '谢太傅': '谢安', '殷渊源': '殷浩', '许玄度': '许询', '桓公': '桓温', '王长史': '王濛', '孙兴公': '孙绰', '庾中郎': '庾亮', '何平叔': '何晏', '嵇叔夜': '嵇康', '阮嗣宗': '阮籍', '王夷甫': '王衍', '卫叔宝': '卫玠', '谢仁祖': '谢尚', '谢幼舆': '谢鲲', '谢安石': '谢安', '王茂弘': '王导', '王处仲': '王敦', '桓元子': '桓温', '王仲祖': '王濛', '殷深源': '殷浩', '郗嘉宾': '郗超', '王逸少': '王羲之', '王献之': '王献之', '王子敬': '王献之', '王右军': '王羲之', '王司州': '王胡之', '谢万': '谢万', '谢万石': '谢万' };
function canon(n) { return ALIAS[n] || n; }

const SEED = {};
function put(name, o, loose) {
  const raw = toS(name);
  // 别名归并（支道林→支遁 等）
  const id = canon(raw);
  if (loose) {
    if (!id || id.length < 2 || id.length > 3) return;
    if (STOP.has(id)) return;
    if (BAD_FIRST.includes(id[0])) return;
  } else if (!okName(id)) return;
  if (!SEED[id]) SEED[id] = { courtesy: '', sobriquet: '', native: '', clan: '', aliases: [] };
  const t = SEED[id];
  if (raw !== id && !t.aliases.includes(raw)) t.aliases.push(raw);
  if (o.courtesy && !t.courtesy) t.courtesy = toS(o.courtesy);
  if (o.sobriquet && !t.sobriquet) t.sobriquet = toS(o.sobriquet);
  if (o.native && !t.native) t.native = toS(o.native);
  if (o.clan && !t.clan) t.clan = o.clan;
}

for (const k in ENTRY) {
  const e = ENTRY[k];
  const an = toS(e.anno), bhs = toS(e.bh), sp = toS(e.simp);
  // 来源1：白话「X（字Y）」—— 精度最高，豁免姓氏白名单
  for (const m of (bhs + ' ' + sp).matchAll(/([\u4e00-\u9fff]{2,3}?)（字([\u4e00-\u9fff]{1,3})）/g))
    put(m[1], { courtesy: m[2] }, true);
  // 来源2：刘注「X字Y」
  for (const m of an.matchAll(/([\u4e00-\u9fff]{2,3}?)字([\u4e00-\u9fff]{1,2})/g))
    if (!BAD.includes(m[2][0])) put(m[1], { courtesy: m[2] });
  // 来源3：刘注「X小字Y」
  for (const m of an.matchAll(/([\u4e00-\u9fff]{2,3}?)小字([\u4e00-\u9fff]{1,2})/g))
    put(m[1], { sobriquet: m[2] });
  // 来源4：《X別傳》/《X傳》（仅单姓+1字，且 X 非书名词）
  for (const m of an.matchAll(/《([\u4e00-\u9fff]{1,3}?)[別]?傳》/g))
    if (m[1].length <= 3) put(m[1], {});
  // 来源5：X，某地人（籍贯式）——仅收姓氏白名单内者，挡住官职/地名噪声
  for (const m of an.matchAll(/([\u4e00-\u9fff]{2,3}?)字?([^\u4e00-\u9fff]{0,1}?)?([\u4e00-\u9fff]{2,4})人(?=[。；，])?/g)) {
    const id = m[1];
    if (okSurname(id) && ![...id.slice(1)].some(c => BAD.includes(c))) put(m[1], { native: m[3] });
  }
}

// ---------- 手工核心名士（据二十四史）----------
const W = '琅琊王氏', X = '陳郡謝氏', H = '譙國桓氏', Y = '陳郡庾氏', C = '汝南陳氏';
const MANUAL = {
  '王導': ['茂弘', '太原', W], '王敦': ['處仲', '太原', W], '王猷': ['茂猷', '太原', W],
  '王濛': ['法明', '太原', W], '王坦之': ['文度', '太原', W], '王忱': ['敬倫', '太原', W],
  '王羲之': ['逸少', '太原', W], '王獻之': ['子敬', '太原', W], '王述': ['祖士', '太原', W],
  '王渾': ['澄卿', '太原', W], '王戎': ['簡栖', '太原', W], '王衍': ['夷甫', '琅琊', W],
  '王澄': ['平叔', '琅琊', W], '王濟': ['武子', '太原', W], '王劭': ['伯達', '太原', W],
  '王綏': ['玄遠', '太原', W], '王濛': ['法明', '太原', W], '王廙': ['弘度', '太原', W],
  '王胡之': ['虎子', '太原', W], '王珣': ['季倫', '太原', W], '王珙': ['珉若', '太原', W],
  '謝安': ['安石', '陳郡', X], '謝萬': ['覺之', '陳郡', X], '謝據': ['弘度', '陳郡', X],
  '謝奕': ['無奕', '陳郡', X], '謝玄': ['幼度', '陳郡', X], '謝尚': ['仁祖', '陳郡', X],
  '謝鯤': ['幼輿', '陳郡', X], '謝朗': ['弘仁', '陳郡', X], '謝晦': ['光祐', '陳郡', X],
  '謝靈運': ['公倫', '陳郡', X], '謝道韞': ['令姜', '陳郡', X],
  '桓溫': ['元子', '譙郡', H], '桓沖': ['和衷', '譙郡', H], '桓彝': ['叔陸', '譙郡', H],
  '桓玄': ['敬倫', '譙郡', H], '桓石虔': ['道秀', '譙郡', H], '桓石虔': ['道秀', '譙郡', H],
  '庾亮': ['元規', '陽武', Y], '庾冰': ['稚恭', '陽武', Y], '庾衮': ['叔至', '陽武', Y],
  '周顗': ['伯仁', '汝南', '汝南周氏'], '周顗': ['伯仁', '汝南', '汝南周氏'],
  '周顗': ['伯仁', '汝南', '汝南周氏'], '周顗': ['伯仁', '汝南', '汝南周氏'],
  '顧和': ['君孝', '吳郡', '吳郡顧氏'], '顧榮': ['彦先', '吳郡', '吳郡顧氏'],
  '劉裕': ['德舆', '彭城', '彭城劉氏'], '劉道真': ['沖', '彭城', '彭城劉氏'],
  '劉遐': ['道長', '彭城', '彭城劉氏'], '劉琨': ['越石', '中山', '中山劉氏'],
  '劉伶': ['伯倫', '中山', '中山劉氏'], '劉孝標': ['善經', '魯陽', '魯陽劉氏'],
  '劉琨': ['越石', '中山', '中山劉氏'], '劉尹': ['', '', '彭城劉氏'],
  '孫綽': ['子禮', '吳郡', '吳郡孫氏'], '孫盛': ['世揚', '陳留', '陳留孫氏'],
  '孫綽': ['子禮', '吳郡', '吳郡孫氏'],
  '陸機': ['士衡', '吳郡', '吳郡陸氏'], '陸雲': ['士龍', '吳郡', '吳郡陸氏'],
  '陸玩': ['士龍', '吳郡', '吳郡陸氏'],
  '陶侃': ['士行', '鄱陽', '鄱陽陶氏'], '陶夔': ['休明', '鄱陽', '鄱陽陶氏'],
  '裴頠': ['逸民', '河東', '河東裴氏'], '裴楷': ['叔則', '河東', '河東裴氏'],
  '裴秀': ['文季', '河東', '河東裴氏'], '裴遠': ['公榮', '河東', '河東裴氏'],
  '裴啟': ['弘逸', '河東', '河東裴氏'], '裴遐': ['叔輅', '河東', '河東裴氏'],
  '嵇康': ['叔夜', '琅琊', '琅琊嵇氏'], '阮籍': ['嗣宗', '陳留', '陳留阮氏'],
  '阮咸': ['仲容', '陳留', '陳留阮氏'], '山濤': ['巨源', '河內', '河內山氏'],
  '向秀': ['子期', '河內', '河內向氏'], '王弼': ['輔嗣', '琅琊', W],
  '何晏': ['平叔', '滎陽', '滎陽何氏'], '鐘會': ['士季', '陽平', '陽平鐘氏'],
  '陳寔': ['仲弓', '汝南', C], '陳紀': ['元方', '汝南', C], '陳諶': ['季方', '汝南', C],
  '陳群': ['長文', '汝南', C], '陳遵': ['孟強', '汝南', C],
  '徐孺子': ['穉', '豫章', '豫章徐氏'], '徐邈': ['偉長', '廣平', '廣平徐氏'],
  '李膺': ['元禮', '隂平', '隂平李氏'], '郭泰': ['林宗', '太原', '太原郭氏'],
  '郭璞': ['景純', '江都', '江都郭氏'], '黃憲': ['叔度', '汝南', '汝南黃氏'],
  '袁紹': ['本初', '陳留', '陳留袁氏'], '袁宏': ['奉髙', '汝南', '汝南袁氏'],
  '袁彥伯': ['彥伯', '汝南', '汝南袁氏'], '華歆': ['子魚', '平原', '平原華氏'],
  '管寧': ['幼平', '北海', '北海管氏'], '荀勗': ['公緒', '潁川', '潁川荀氏'],
  '荀粲': ['德璉', '潁川', '潁川荀氏'], '荀朗': ['景倩', '潁川', '潁川荀氏'],
  '曹丕': ['子桓', '譙郡', '譙國曹氏'], '曹爽': ['子昭', '譙郡', '譙國曹氏'],
  '曹操': ['孟德', '譙郡', '譙國曹氏'], '曹羲': ['孝伯', '譙郡', '譙國曹氏'],
  '司馬懿': ['仲達', '河內', '河內司馬氏'], '司馬師': ['子元', '河內', '河內司馬氏'],
  '司馬昭': ['文王', '河內', '河內司馬氏'], '司馬炎': ['安世', '河內', '河內司馬氏'],
  '杜預': ['元凱', '京兆', '京兆杜氏'], '羊祜': ['叔子', '泰山', '泰山羊氏'],
  '山簡': ['季倫', '河內', '河內山氏'], '山濤': ['巨源', '河內', '河內山氏'],
  '衛玠': ['叔寶', '太原', '太原衛氏'], '蘇峻': ['子恭', '丹陽', '丹陽蘇氏'],
  '郗愔': ['道愔', '高平', '高平郗氏'], '郗超': ['嘉宾', '高平', '高平郗氏'],
  '張華': ['茂先', '范陽', '范陽張氏'], '孔顗': ['文度', '會稽', '會稽孔氏'],
  '殷浩': ['弘遠', '陳郡', '陳郡殷氏'], '殷淵源': ['淵源', '陳郡', '陳郡殷氏'],
  '范啟': ['伯張', '睢陵', '睢陵范氏'], '許允': ['允之', '高陽', '高陽許氏'],
  '謝鯤': ['幼輿', '陳郡', X], '謝太傅': ['安石', '陳郡', X],
  '劉尹': ['', '', '彭城劉氏'], '王濛': ['法明', '太原', W]
};
for (const k in MANUAL) {
  const a = MANUAL[k];
  put(k, { courtesy: a[0], native: a[1], clan: a[2] });
}

// ---------- 来源6：全词回搜扩量 ----------
// 扫全书文本中「姓氏白名单 + 1~2 字名」的连续 2~3 字词，出现>=2 且名字部分无禁用字者收为种子
const FULL = [];
for (const kk in ENTRY) {
  const e = ENTRY[kk];
  FULL.push(toS(e.anno) + ' ' + toS(e.simp) + ' ' + toS(e.bh));
}
const fullText = FULL.join('\n');
const cand = {};
for (const m of fullText.matchAll(/(?<![\u4e00-\u9fff])([\u4e00-\u9fff]{2,3}?)(?![\u4e00-\u9fff])/g)) {
  const id = toS(m[1]);
  if (!okSurname(id)) continue;
  if (id.length < 2 || id.length > 3) continue;
  if (STOP.has(id)) continue;
  if (BAD_FIRST.includes(id[0])) continue;
  if ([...id.slice(1)].some(c => BAD.includes(c))) continue;
  cand[id] = (cand[id] || 0) + 1;
}
for (const n in cand) if (cand[n] >= 2) put(n, {});

// ---------- 回搜条目命中 ----------
// 每个 seed 主名 + 其所有别名，命中任一即计入该主名
const seedNames = Object.keys(SEED);
const aliasOf = {}; // 别名 → 主名
for (const n of seedNames) for (const a of (SEED[n].aliases || [])) aliasOf[a] = n;
const byName = new Map();
for (const n of seedNames) byName.set(n, { occ: new Set(), chs: [], first: null });

for (const kk in ENTRY) {
  const e = ENTRY[kk];
  const t = toS(e.anno) + ' ' + toS(e.simp) + ' ' + toS(e.bh);
  const hits = new Set();
  for (const n of seedNames) if (t.includes(n)) hits.add(n);
  for (const a in aliasOf) if (t.includes(a)) hits.add(aliasOf[a]);
  for (const n of hits) {
    const r = byName.get(n);
    r.occ.add(kk);
    if (!r.chs.includes(e.ch)) r.chs.push(e.ch);
  }
}

const persons = seedNames.map(n => {
  const info = SEED[n], r = byName.get(n);
  let first = null;
  if (r.occ.size) {
    first = [...r.occ].map(k => { const [c, s] = k.split('_'); return { ch: c, seq: +s }; })
      .sort((a, b) => a.ch === b.ch ? a.seq - b.seq : UNIFIED.findIndex(x => x.title === a.ch) - UNIFIED.findIndex(x => x.title === b.ch))[0];
  }
  return {
    id: n, name: n, courtesy: info.courtesy, sobriquet: info.sobriquet, native: info.native, clan: info.clan,
    aliases: info.aliases || [],
    firstRef: first, entryCount: r.occ.size, chapters: r.chs, freq: r.occ.size,
    refs: [...r.occ].slice(0, 12)
  };
}).filter(p => p.entryCount >= 1).sort((a, b) => b.entryCount - a.entryCount);

// ---------- 角色标注（史家/著书者等非主角）----------
const ROLE = { '王隐': '史家', '虞预': '史家', '孙盛': '史家', '干宝': '史家', '习凿齿': '史家', '邓粲': '史家', '檀道鸾': '史家', '常璩': '史家', '裴启': '笔记家', '葛洪': '道家', '郭璞': '方士' };
for (const p of persons) if (ROLE[p.name]) p.role = ROLE[p.name];

// ---------- 边：同则共现 ----------
const idSet = new Set(persons.map(p => p.id));
const edgeMap = new Map();
for (const kk in ENTRY) {
  const e = ENTRY[kk];
  const t = toS(e.anno) + ' ' + toS(e.simp) + ' ' + toS(e.bh);
  const hit = new Set();
  for (const n of idSet) if (t.includes(n)) hit.add(n);
  for (const a in aliasOf) if (t.includes(a) && idSet.has(aliasOf[a])) hit.add(aliasOf[a]);
  const ha = [...hit];
  for (let i = 0; i < ha.length; i++)
    for (let j = i + 1; j < ha.length; j++) {
      const a = ha[i] < ha[j] ? ha[i] : ha[j];
      const b = ha[i] < ha[j] ? ha[j] : ha[i];
      edgeMap.set(a + '|' + b, (edgeMap.get(a + '|' + b) || 0) + 1);
    }
}
const edges = [...edgeMap.entries()]
  .map(([k, w]) => { const [s, t] = k.split('|'); return { s, t, w, type: '同现' }; })
  .filter(e => e.w >= 2).sort((a, b) => b.w - a.w).slice(0, 3000);

const clanCount = {};
for (const p of persons) if (p.clan) clanCount[p.clan] = (clanCount[p.clan] || 0) + 1;

fs.writeFileSync('data/shishuo-persons.js',
  `// 《世说新语》人物志实例数据（由 tools/gen_persons.js 生成）\n// 字段：name 姓名 / courtesy 表字 / sobriquet 小字 / native 籍贯 / clan 门阀 /\n//       firstRef 首见条目 / entryCount 出现条目数 / chapters 涉及门类 / refs 前若干出现处\nwindow.SHISHUO_PERSONS = ${JSON.stringify({
    meta: {
      generatedAt: '2026-12-06',
      total: persons.length,
      withCourtesy: persons.filter(p => p.courtesy).length,
      withClan: persons.filter(p => p.clan).length,
      entryCountGte5: persons.filter(p => p.entryCount >= 5).length,
      clanCount, edgeCount: edges.length
    },
    persons, edges
  }, null, 1)};\n`, 'utf8');

fs.writeFileSync('tools/_persons_report.json', JSON.stringify({
  total: persons.length,
  withCourtesy: persons.filter(p => p.courtesy).length,
  withClan: persons.filter(p => p.clan).length,
  edgeCount: edges.length,
  entryCountGte5: persons.filter(p => p.entryCount >= 5).length,
  top20: persons.slice(0, 20).map(p => [p.name, p.courtesy || '', p.clan || '', p.entryCount]),
  tail10: persons.slice(-10).map(p => [p.name, p.courtesy || '', p.entryCount]),
  topEdges: edges.slice(0, 12).map(e => e.s + '—' + e.t + ':' + e.w)
}, null, 1), 'utf8');
console.log('OK total=' + persons.length + ' edges=' + edges.length);