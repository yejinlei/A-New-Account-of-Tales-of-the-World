// 构建《世说新语》全本 36 门 1,130 则统一阅读数据包（繁 / 简 / 白 + 刘孝标注 + 精校赏析）
// 输出：data/shishuo-unified.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const simpJson = JSON.parse(fs.readFileSync(path.join(root, 'texts', 'shishuo-xinyu.json'), 'utf8'));
const tradJson = JSON.parse(fs.readFileSync(path.join(root, 'texts', 'wikisource-shishuo.json'), 'utf8'));
const baseData = vm.runInNewContext(fs.readFileSync(path.join(root, 'data', 'shishuo-data.js'), 'utf8') + '\n;SHISHUO_DATA;');

// 加载全部 36 门白话译文（texts/baihua/*.json），key 形如「德行_1」→ 白话文
const baihuaDir = path.join(root, 'texts', 'baihua');
const baihuaByKey = {};
for (const f of fs.readdirSync(baihuaDir).filter(f => f.endsWith('.json'))) {
  const obj = JSON.parse(fs.readFileSync(path.join(baihuaDir, f), 'utf8'));
  Object.assign(baihuaByKey, obj);
}

// 精选名篇的高质量白话译文与批注白话映射（按 chapterName + seq 匹配）
const curatedBaihua = {
  '德行_1': {
    baihua: '陈蕃（字仲举）的言论是士人的准则，行为是世人的典范，他登上车子、拉起缰绳，就怀有澄清天下的远大志向。他出任豫章太守，刚一到任，便打听隐士徐稚（字孺子）住在哪里，想要先去拜访他。主簿劝阻说：“大家的意思都希望太守您先进入官署处理公务。”陈蕃说：“当年周武王伐纣胜利后，尚且在车上向商容的里门致敬，连席子都来不及坐暖。我礼敬贤才，有什么不可以的！”',
    annoBaihua: '【刘注白话】《汝南先贤传》载陈蕃少时“一室不扫，何以扫天下”，官至太傅，与窦武合谋诛杀宦官失败遇害；《谢承后汉书》载徐稚（徐孺子）清高绝俗，友死必千里炙鸡渍酒赴吊，留名片即去，不见丧主。'
  },
  '德行_2': {
    baihua: '周乘（字子居）常说：“我只要有一段时间见不到黄宪（字叔度），心里那股鄙俗吝啬的念头就又滋生出来了。”',
    annoBaihua: '【刘注白话】《典略》载黄宪（字叔度）出身牛医之家，却德行高尚，时人称其“颜子复生”，连高傲的戴良见了他都自惭形秽。'
  },
  '德行_3': {
    baihua: '郭泰（字林宗）到汝南去拜访袁阆（字奉高），车子没有停下、马也没卸套就匆匆离去；而去拜访黄宪（字叔度），却一连住了好几天。别人问他原因，郭泰说：“黄叔度的胸怀就像万顷波涛一样浩瀚无边，澄清它不会更清，搅动它也不会变浊，他的器量深广得难以测度啊！”',
    annoBaihua: '【刘注白话】《续汉书》载郭泰（林宗）博学有道，蔡邕为其作碑铭称“吾为碑铭多矣，唯郭有道无愧色”。'
  },
  '德行_4': {
    baihua: '李膺（字元礼）风度品格清秀严整，以天下名教是非为己任。后进士人中有能够登门拜见他的，都被称为“登龙门”。',
    annoBaihua: '【刘注白话】《三秦记》载黄河龙门鱼跃而上则化为龙，时人借“登龙门”比喻能得李膺赏识之荣。'
  },
  '德行_5': {
    baihua: '李膺曾赞叹荀淑（字季和）与钟皓（字季明），说：“荀君清雅高洁难以企及，钟君至诚笃德可以效法。”',
    annoBaihua: '【刘注白话】《海内先贤传》载荀淑、钟皓皆颍川名士，品行高洁，为汉末士林所宗。'
  },
  '德行_11': {
    baihua: '管宁和华歆一起在园子里锄地种菜，看见地上有一片金子，管宁照旧挥动锄头，视之如瓦块石头一般；华歆却把金子捡起来看了一眼再扔掉。两人又曾同坐在一张席子上读书，有乘坐华贵车马的达官贵人从门前经过，管宁照常读书不动，华歆却放下书本跑出去看。管宁于是割开席子与他分开坐，说：“你不再是我的朋友了。”',
    annoBaihua: '【刘注白话】《魏略》记载：管宁年轻时与华歆、邴原交好，当时人称他们三人合为一龙，华歆是龙头，邴原是龙腹，管宁是龙尾。但考据《三国志》，华歆其实为人清廉有德，这一则很可能是汉末清流因为华歆后来辅佐曹魏代汉而故意贬低他的传闻。'
  },
  '言语_31': {
    baihua: '西晋覆灭后渡江南迁的士人们，每逢风和日丽的日子，总相邀到建康城南的新亭，在草地上铺席饮宴。周顗坐在中间长叹道：“眼前的风景和北方并没有什么不同，只是山河已经易主、国土不再完整了！”在座的人听罢都相对流泪。唯有丞相王导神色肃然地变了脸色，说道：“大家应当共同齐心协力辅佐王室，收复中原故土，怎么能像楚国囚徒一样相对哭泣呢！”',
    annoBaihua: '【刘注白话】《丹阳记》说：新亭原是三国东吴所建，旧址倾塌后，东晋隆安年间由丹阳尹司马恢之迁建于今址。文中的周侯即周顗（字伯仁），王丞相即东晋开国丞相王导。'
  },
  '言语_71': {
    baihua: '太傅谢安在一个寒冷下雪的日子里举行家庭聚会，和子侄辈一起讲解讨论文章义理。不一会儿雪下得紧了，谢安高兴地问：“这纷纷扬扬的白雪像什么呢？”他哥哥的儿子谢朗说：“把盐撒在空中大体可以比拟。”他哥哥的女儿谢道韫说：“不如比作柳絮乘风漫天飞舞。”谢安听罢大笑非常开心。谢道韫就是谢安大哥谢奕的女儿，后来嫁给了左将军王凝之。',
    annoBaihua: '【刘注白话】胡儿是谢朗的小名（谢安二哥谢据之子）；无奕是谢奕的字，其女即东晋著名才女谢道韫，嫁给了书圣王羲之的次子王凝之。'
  },
  '雅量_2': {
    baihua: '中散大夫嵇康在洛阳东市即将被处刑时，神色镇定毫不改变。他要来古琴弹奏了一曲《广陵散》。一曲弹完后，嵇康说：“袁孝尼曾经请求跟我学习这首曲子，我一直吝惜不肯传授，《广陵散》从今天起就要失传了！”当时有三千名太学生联名上书，请求赦免嵇康并拜他为师，司马昭没有答应。事后司马昭也很快为此感到后悔。',
    annoBaihua: '【刘注白话】《文士传》记载：嵇康临刑前看着太阳的影子，要来古琴从容弹奏。《王隐晋书》记载嵇康是因为友人吕安一案牵连下狱，又遭钟会在司马昭面前进谗言而被杀害。'
  },
  '雅量_19': {
    baihua: '太傅郗鉴镇守京口时，派门生送信给丞相王导，想在王家子弟中挑选女婿。王导对来使说：“你去东厢房，随便挑选吧。”门生回去禀报郗鉴说：“王家的各位公子都很出色，但听说来选女婿，个个都故意显得拘谨端庄；只有一位公子，在东边的床上敞开衣襟露着肚子躺着，好像没听见一样。”郗鉴说：“正是这个好！”一打听，原来是王羲之（字逸少），于是把女儿嫁给了他。',
    annoBaihua: '【刘注白话】郗太傅即高平郗鉴，其女郗璇也擅长书法；逸少即书圣王羲之。高平郗氏与琅邪王氏的联姻，是东晋高门士族政治联姻的典型代表。'
  },
  '雅量_35': {
    baihua: '谢安正和客人在家中下围棋，忽然谢玄从淮水前线派人送来淝水之战的捷报。谢安看完信后，默不作声，慢慢地把信放在一旁继续下棋。客人忍不住问前线战况如何，谢安淡淡地回答：“小孩子们已经大破敌军了。”他的神色举止和平常没有任何两样。',
    annoBaihua: '【刘注白话】《续晋阳秋》记载太元八年（383年）淝水之战，谢玄、谢石大败前秦苻坚大军。其实谢安内心极其喜悦，送客后跨过门槛时因过于高兴，竟把木屐的齿都碰断了却浑然不觉。'
  },
  '任诞_47': {
    baihua: '王徽之（字子猷）居住在会稽山阴，有一夜大雪纷飞，他一觉醒来打开房门，命人斟酒。放眼望去四面一片洁白，于是起身徘徊，吟咏左思的《招隐诗》。忽然想起隐士戴逵（字安道），当时戴逵住在剡县，王徽之当即连夜乘小船前去拜访。走了一整夜才到戴家门口，却没有敲门就转身返回。别人问他原因，王徽之说：“我本来是乘着兴致去的，兴致尽了就回来，何必一定要见到戴安道呢？”',
    annoBaihua: '【刘注白话】王子猷是王羲之的第五子王徽之；戴安道即东晋著名隐士、画家与琴家戴逵，隐居于会稽剡县。'
  }
};

// 彻底清洗维基文库 wikitext 语法（支持嵌套模板），将 {{*|...}} 刘孝标注干净分离到 anno 字段
function splitTradAndAnno(raw) {
  if (!raw) return { trad: '', anno: '' };
  let s = String(raw).replace(/^#+\s*/, '');

  // 1) 先整体抽取块注释 {{*s}} ... {{*e}}（维基《世说》底本里的整段考辨，
  //    内部常含 {{ProperNoun|...}} 与引号，必须在剥离专名模板之前按标记整段取出）
  const blockAnnos = [];
  s = s.replace(/\{\{\*s\}\}([\s\S]*?)\{\{\*e\}\}/g, (_, body) => {
    blockAnnos.push(body);
    return '';
  });

  // 2) 容错残缺短注 {{*|X}（单花括号收尾，内容到该 } 即结束），如文学门第51则
  //    底本「…相王許。{{*|簡文}{{ProperNoun|相王}}謂二人……」——该注仅「簡文」二字
  //    （注相王即简文帝），其后「相王謂二人……」仍是正文，绝不能并入注释。
  const malAnnos = [];
  s = s.replace(/\{\{\*\|([^{}]*?)\}(?!\})/g, (_, c) => { malAnnos.push(c); return ''; });

  // 循环剥离内层 -{...}- 与 {{ProperNoun|...}} 等保护/专名模板
  for (let pass = 0; pass < 5; pass++) {
    s = s
      .replace(/-\{([^{}]+)\}-/g, '$1')
      .replace(/\{\{ProperNoun\|([^{}]+)\}\}/g, '$1')
      .replace(/\{\{lang\|[^|{}]+\|([^{}]+)\}\}/gi, '$1');
  }

  // 用括号深度精准提取 {{*|...}}
  const annos = [];
  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s.startsWith('{{*|', i)) {
      let depth = 2;
      let j = i + 4;
      while (j < s.length && depth > 0) {
        if (s[j] === '{') depth++;
        else if (s[j] === '}') depth--;
        j++;
      }
      const inner = s.slice(i + 4, j - 2).replace(/\{\{[^}]*\}\}/g, '').trim();
      if (inner) annos.push(inner);
      i = j;
    } else {
      out += s[i];
      i++;
    }
  }

  // 残缺短注（如「簡文」）在剥离专名模板后并入注释序列
  malAnnos.forEach(c => {
    let x = c;
    for (let pass = 0; pass < 5; pass++) {
      x = x
        .replace(/-\{([^{}]+)\}-/g, '$1')
        .replace(/\{\{ProperNoun\|([^{}]+)\}\}/g, '$1')
        .replace(/\{\{lang\|[^|{}]+\|([^{}]+)\}\}/gi, '$1');
    }
    x = x.replace(/\{\{[^}]*\}\}/g, '').replace(/[{}]/g, '').replace(/\s+/g, '').trim();
    if (x) annos.unshift(x);
  });

  // 块注释在剥离专名模板后并入注释序列
  blockAnnos.forEach(b => {
    let c = b;
    for (let pass = 0; pass < 5; pass++) {
      c = c
        .replace(/-\{([^{}]+)\}-/g, '$1')
        .replace(/\{\{ProperNoun\|([^{}]+)\}\}/g, '$1')
        .replace(/\{\{lang\|[^|{}]+\|([^{}]+)\}\}/gi, '$1');
    }
    c = c.replace(/\{\{[^}]*\}\}/g, '').replace(/[{}]/g, '').replace(/\s+/g, '').trim();
    if (c) annos.push(c);
  });

  out = out.replace(/【注：([^】]+)】/g, (_, a) => {
    annos.push(a.trim());
    return '';
  });
  out = out.replace(/\{\{[^}]*\}\}/g, '').replace(/[{}]/g, '').replace(/\s+/g, '').trim();
  return { trad: out, anno: annos.join('；') };
}

const curatedByKey = {};
baseData.entries.forEach(e => {
  curatedByKey[`${e.chapterName}_${e.seq}`] = e;
});

const unifiedChapters = simpJson.articles.map((art, cIdx) => {
  const tCh = tradJson.chapters[cIdx] || { title: art.title, entries: [] };
  const items = art.content.map((simpText, idx) => {
    const seq = idx + 1;
    const key = `${art.title}_${seq}`;
    const cur = curatedByKey[key];
    const cb = curatedBaihua[key];
    const { trad, anno } = splitTradAndAnno(tCh.entries[idx] || '');
    return {
      seq,
      simp: simpText,
      trad: trad || simpText,
      anno: (cur && cur.annotation) ? cur.annotation : anno,
      baihua: baihuaByKey[key] || (cb ? cb.baihua : ''),
      annoBaihua: cb ? cb.annoBaihua : '',
      appreciation: cur ? cur.appreciation : '',
      verdict: cur ? cur.verdict : '',
      verdictNote: cur ? cur.verdictNote : '',
      idioms: cur ? cur.idioms : []
    };
  });
  return {
    id: cIdx + 1,
    title: art.title,
    tradTitle: tCh.title || art.title,
    count: items.length,
    items
  };
});

const total = unifiedChapters.reduce((s, c) => s + c.count, 0);
const outPath = path.join(root, 'data', 'shishuo-unified.js');
fs.writeFileSync(
  outPath,
  `// 《世说新语》全本 36 门 ${total} 则统一阅读数据（繁 / 简 / 白 + 刘孝标注 + 赏析）\nconst SHISHUO_UNIFIED = ${JSON.stringify(unifiedChapters)};\n`,
  'utf8'
);
console.log(`Generated data/shishuo-unified.js: ${unifiedChapters.length} chapters, ${total} entries.`);
