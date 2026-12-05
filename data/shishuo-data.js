// 《世说新语》本体论 核心结构化数据
// 遵循 OWL 2 DL 本体规范（见 shishuo-ontology.ttl）

const SHISHUO_DATA = {
  // 1. 版本源流
  editions: [
    {
      id: "liuyiqing",
      name: "刘义庆原著本（《世说》八卷）",
      year: 440,
      dynasty: "南朝宋元嘉年间",
      editor: "刘义庆 撰（门客助编）",
      chapters: 36,
      description: "《隋书·经籍志》著录《世说》八卷，临川王刘义庆招聚文学之士编纂而成，记录汉末至东晋士人言行轶事，初无刘注。",
      isMain: false
    },
    {
      id: "liuxiaobiao",
      name: "刘孝标注本（《世说新语》十卷）",
      year: 515,
      dynasty: "南朝梁天监年间",
      editor: "刘峻（字孝标）注",
      chapters: 36,
      description: "刘孝标旁征博引汉魏六朝典籍四百余种为之作注，不仅补苴史实、详述世系，更屡屡辨正正文之误，与裴松之《三国志注》、郦道元《水经注》并称六朝注书绝唱。",
      isMain: true
    },
    {
      id: "shaoxing",
      name: "宋绍兴八年董弅刻本（绍兴本）",
      year: 1138,
      dynasty: "南宋绍兴",
      editor: "董弅 校刊于广川",
      chapters: 36,
      description: "现存最早的《世说新语》完整宋刻三卷本系统源头，今存日本尊经阁文库，奠定后世三卷本形制。",
      isMain: false
    },
    {
      id: "chunxi",
      name: "宋淳熙十五年陆游刻本（淳熙本）",
      year: 1188,
      dynasty: "南宋淳熙",
      editor: "陆游 重刻于严州",
      chapters: 36,
      description: "据绍兴本重刻于严州（新定），校勘精良，明代袁褧嘉趣堂本即据陆游此本翻刻。",
      isMain: false
    },
    {
      id: "yuanjiong",
      name: "明嘉靖袁褧嘉趣堂刻本",
      year: 1535,
      dynasty: "明嘉靖十四年",
      editor: "袁褧 覆刻宋本",
      chapters: 36,
      description: "吴郡藏书家袁褧于嘉趣堂据宋陆游刻本精工覆刻，版式清雅、校勘精审，为明清以降最受推重之善本底本。",
      isMain: false
    },
    {
      id: "lingyingchu",
      name: "明万历凌瀛初四色套印本",
      year: 1620,
      dynasty: "明万历",
      editor: "凌瀛初 刊刻（汇刘辰翁、刘应登、王世懋等批点）",
      chapters: 36,
      description: "乌程凌氏闵凌刻书代表作，以墨、朱、黄、蓝四色套印正文与诸家批点，色彩烂然，入选《第一批国家珍贵古籍名录》。",
      isMain: false
    },
    {
      id: "wangshimao",
      name: "明王世懋批点本（《世说新语补》系统）",
      year: 1586,
      dynasty: "明万历",
      editor: "王世贞 删补、王世懋 批点",
      chapters: 36,
      description: "晚明文人批点风气之代表，将《世说》与《何氏语林》合编并加朱墨批点，极大推动了《世说新语》在明清及东亚（日本江户）的传播。",
      isMain: false
    },
    {
      id: "yujiaksi",
      name: "《世说新语笺疏》（余嘉锡）",
      year: 1983,
      dynasty: "现代整理",
      editor: "余嘉锡 撰、周祖谟等整理",
      chapters: 36,
      description: "当代《世说》研究集大成之作，考证人物世系、辨析史实异同、疏通魏晋名物与方言俗语，学术价值极高。",
      isMain: true
    }
  ],

  // 2. 完整三十六门目录
  chapters: [
    // 上卷
    { id: 1, volume: "上卷", name: "德行", count: 47, theme: "儒家德操与魏晋风骨的典范，开篇立德", keyPersons: ["陈寔", "管宁", "华歆", "王祥", "荀巨伯", "阮籍", "王戎"], representative: "管宁割席、陈太丘诣荀朗陵" },
    { id: 2, volume: "上卷", name: "言语", count: 108, theme: "辞令机锋、清谈妙语与家国感慨，全书条目最多之门", keyPersons: ["孔融", "王导", "周顗", "谢安", "谢道韫", "支遁", "顾恺之"], representative: "小时了了、新亭对泣、咏絮之才" },
    { id: 3, volume: "上卷", name: "政事", count: 26, theme: "士族治政方略、清静无为与务实理政之辨", keyPersons: ["陈寔", "王导", "陶侃", "谢安", "桓温"], representative: "陶侃运甓、王导镇江左" },
    { id: 4, volume: "上卷", name: "文学", count: 104, theme: "玄学清谈、诗文创作与学术论辩，魏晋思想史之核心", keyPersons: ["何晏", "王弼", "向秀", "郭象", "曹植", "支遁", "孙绰", "殷浩"], representative: "七步成诗、王弼注易、支遁解逍遥游" },
    // 中卷
    { id: 5, volume: "中卷", name: "方正", count: 66, theme: "刚直不阿、恪守礼法与士人独立人格", keyPersons: ["陈寔", "嵇康", "阮籍", "周嵩", "王述", "谢安"], representative: "陈太丘与友期行、嵇康绝交" },
    { id: 6, volume: "中卷", name: "雅量", count: 42, theme: "临危不乱、喜怒不形于色的魏晋名士最高修养", keyPersons: ["嵇康", "顾荣", "王导", "谢安", "王羲之", "桓温"], representative: "嵇康临刑弹广陵散、谢安淝水围棋、东床快婿" },
    { id: 7, volume: "中卷", name: "识鉴", count: 28, theme: "洞察时局、知人善任的政治与人生远见", keyPersons: ["曹操", "何晏", "山涛", "张翰", "王导", "谢安"], representative: "莼鲈之思、伯仁由我而死" },
    { id: 8, volume: "中卷", name: "赏誉", count: 156, theme: "人物品评与互相标榜，九品中正制下的士林清议", keyPersons: ["王衍", "王导", "庾亮", "谢安", "桓温", "王濛"], representative: "一往情深、清蔚简令" },
    { id: 9, volume: "中卷", name: "品藻", count: 88, theme: "比较人物高下、精炼目题，展现魏晋审美批评艺术", keyPersons: ["王导", "庾亮", "谢安", "桓温", "王羲之", "殷浩"], representative: "岩岩若孤松之独立、玉山将崩" },
    { id: 10, volume: "中卷", name: "规箴", count: 27, theme: "以委婉机智之言规劝君主、长辈或同僚", keyPersons: ["京房", "王导", "温峤", "谢安", "王坦之"], representative: "王夷甫规石勒、谢安谏桓温" },
    { id: 11, volume: "中卷", name: "捷悟", count: 7, theme: "敏捷颖悟、一语破的的才智瞬间", keyPersons: ["曹操", "杨修", "蔡邕"], representative: "绝妙好辞（黄绢幼妇）、一合酥" },
    { id: 12, volume: "中卷", name: "夙惠", count: 7, theme: "早慧神童的聪敏应答", keyPersons: ["孔融", "晋明帝", "韩康伯", "何晏"], representative: "举头见日不见长安" },
    { id: 13, volume: "中卷", name: "豪爽", count: 13, theme: "英雄气概、慷慨激昂的豪迈风神", keyPersons: ["王敦", "桓温", "祖逖", "谢奕"], representative: "老骥伏枥击唾壶、不能流芳百世亦当遗臭万年" },
    // 下卷
    { id: 14, volume: "下卷", name: "容止", count: 39, theme: "魏晋对男性仪容、风姿与神韵的极致审美", keyPersons: ["曹操", "何晏", "嵇康", "潘岳", "卫玠", "王衍", "王羲之"], representative: "捉刀代见、傅粉何郎、掷果盈车、看杀卫玠" },
    { id: 15, volume: "下卷", name: "自新", count: 2, theme: "改过迁善、痛改前非的励志典范", keyPersons: ["周处", "戴渊"], representative: "周处除三害" },
    { id: 16, volume: "下卷", name: "企羡", count: 6, theme: "对高洁风范与名士气度的仰慕追随", keyPersons: ["王徽之", "王羲之", "谢安", "孟昶"], representative: "神仙中人" },
    { id: 17, volume: "下卷", name: "伤逝", count: 19, theme: "悼亡怀友、人琴俱亡的深挚情愫", keyPersons: ["王粲", "王戎", "顾荣", "王徽之", "谢安"], representative: "驴鸣送葬、黄公酒垆、人琴俱亡" },
    { id: 18, volume: "下卷", name: "栖逸", count: 17, theme: "隐逸山林、不慕荣利的高士情怀", keyPersons: ["阮籍", "嵇康", "戴逵", "许询", "谢敷"], representative: "苏门长啸、戴安道破琴" },
    { id: 19, volume: "下卷", name: "贤媛", count: 32, theme: "魏晋名门闺秀的识见、才情与独立风采", keyPersons: ["谢道韫", "许允妇", "陶侃母", "王凝之妻", "山涛妻"], representative: "截发延宾、谢道韫林下风气" },
    { id: 20, volume: "下卷", name: "术解", count: 11, theme: "音律、医术、堪舆、星象等专门技艺", keyPersons: ["荀勖", "郭璞", "王羲之", "殷浩"], representative: "荀勖暗解音律" },
    { id: 21, volume: "下卷", name: "巧艺", count: 14, theme: "绘画、书法、弹棋、射箭等艺术绝技", keyPersons: ["顾恺之", "戴逵", "王羲之", "卫协"], representative: "顾恺之画睛点神、阿堵物" },
    { id: 22, volume: "下卷", name: "宠礼", count: 6, theme: "帝王对名士的殊荣礼遇", keyPersons: ["王导", "谢安", "王珣"], representative: "司马睿升御床共坐" },
    { id: 23, volume: "下卷", name: "任诞", count: 54, theme: "越名教而任自然，纵酒放达、率性而为的名士风度", keyPersons: ["阮籍", "刘伶", "阮咸", "毕卓", "王徽之", "谢奕"], representative: "荷锸随行、雪夜访戴、竹林酣饮" },
    { id: 24, volume: "下卷", name: "简傲", count: 17, theme: "孤高傲岸、蔑视权贵与礼法之态", keyPersons: ["嵇康", "阮籍", "王徽之", "谢万"], representative: "嵇康锻铁不顾钟会、白眼青眼" },
    { id: 25, volume: "下卷", name: "排调", count: 65, theme: "名士间的机智调侃与幽默戏谑", keyPersons: ["诸葛恪", "陆云", "荀隐", "王导", "谢安", "郝隆"], representative: "日下荀鸣鹤云间陆士龙、晒腹中书" },
    { id: 26, volume: "下卷", name: "轻诋", count: 33, theme: "尖刻讽刺与士族门第间的相互轻蔑", keyPersons: ["王戎", "庾亮", "桓温", "王述", "袁宏"], representative: "高座道人、吴牛喘月" },
    { id: 27, volume: "下卷", name: "假谲", count: 14, theme: "权谋机变与诈术应变", keyPersons: ["曹操", "温峤", "王敦", "袁真"], representative: "望梅止渴、曹操梦中杀人、玉镜台" },
    { id: 28, volume: "下卷", name: "黜免", count: 9, theme: "仕途贬谪与失意时的心态写照", keyPersons: ["殷浩", "桓温", "邓粲"], representative: "咄咄怪事（殷浩书空）" },
    { id: 29, volume: "下卷", name: "俭啬", count: 9, theme: "士族吝啬守财的讽刺写照", keyPersons: ["王戎", "和峤", "祖约"], representative: "钻李核（王戎卖李）" },
    { id: 30, volume: "下卷", name: "汰侈", count: 12, theme: "西晋豪门斗富与极度奢靡之风", keyPersons: ["石崇", "王恺", "王济"], representative: "石崇王恺斗富、击碎珊瑚树" },
    { id: 31, volume: "下卷", name: "忿狷", count: 8, theme: "性情暴躁、急怒失态的士人百态", keyPersons: ["王述", "桓温", "谢奕"], representative: "王蓝田食鸡子" },
    { id: 32, volume: "下卷", name: "谗险", count: 4, theme: "权谋倾轧与谗言陷害", keyPersons: ["王敦", "袁悦之"], representative: "袁悦之构陷" },
    { id: 33, volume: "下卷", name: "尤悔", count: 17, theme: "失误遗憾与事后追悔", keyPersons: ["王导", "温峤", "陆机", "桓温"], representative: "华亭鹤唳、我不杀伯仁" },
    { id: 34, volume: "下卷", name: "纰漏", count: 8, theme: "名士失言、疏忽出丑的尴尬瞬间", keyPersons: ["王敦", "蔡谟", "殷仲堪"], representative: "王敦初尚主如厕食枣" },
    { id: 35, volume: "下卷", name: "惑溺", count: 7, theme: "痴情执迷与声色沉溺", keyPersons: ["荀粲", "王安丰", "石崇", "绿珠"], representative: "妇人以才德为难、石崇绿珠" },
    { id: 36, volume: "下卷", name: "仇隙", count: 8, theme: "门阀恩怨、政治仇杀与深仇大恨", keyPersons: ["孙秀", "石崇", "王敦", "周顗", "桓温"], representative: "石崇与孙秀结怨" }
  ],

  // 3. 精选经典条目（含原文、刘孝标注、赏析与本体关联）
  entries: [
    {
      id: "e01",
      chapterId: 1,
      chapterName: "德行",
      seq: 11,
      title: "管宁割席",
      text: "管宁、华歆共园中锄菜，见地有片金，管挥锄与瓦石不异，华捉而掷去之。又尝同席读书，有乘轩冕过门者，宁读如故，歆废书出看。宁割席分坐，曰：“子非吾友也。”",
      annotation: "【刘孝标注】引《魏略》曰：“宁少与华歆、邴原相善，时号三人一龙，歆为龙头，原为龙腹，宁为龙尾。”又考《三国志》，华歆实清廉有德，此则乃汉末清流抑魏臣之说。",
      appreciation: "以极简白描刻画两种截然不同的人生取向：管宁淡泊守节，华歆心存富贵。余嘉锡《笺疏》指出此乃晋人贬抑助曹代汉之华歆的传闻，正见《世说》“尚风节”的叙事倾向。",
      persons: ["管宁", "华歆"],
      places: ["北海"],
      idioms: ["管宁割席"],
      ethos: ["德行风骨", "名教与自然"],
      verdict: "embellished",
      verdictNote: "正史载华歆清廉，此则多系汉末清流抑魏臣之附会。"
    },
    {
      id: "e02",
      chapterId: 2,
      chapterName: "言语",
      seq: 31,
      title: "新亭对泣",
      text: "过江诸人，每至美日，辄相邀新亭，藉卉饮宴。周侯中坐而叹曰：“风景不殊，正自有山河之异！”皆相视流泪。唯王丞相愀然变色曰：“当共戮力王室，克复神州，何至作楚囚相对！”",
      annotation: "【刘孝标注】《丹阳记》曰：“新亭，吴旧立，先基崩沦。隆安中，丹阳尹司马恢之徙创今地。”周侯即周顗（字伯仁），王丞相即王导。",
      appreciation: "东晋衣冠南渡初期最具象征意义的历史定格。周顗之叹道尽南渡士人的故国之思，王导之励则展现东晋开国宰辅的政治担当与门阀凝聚力。",
      persons: ["王导", "周顗"],
      places: ["建康", "新亭"],
      idioms: ["新亭对泣", "楚囚相对"],
      ethos: ["家国之思", "江左风流"],
      verdict: "fact",
      verdictNote: "《晋书·王导传》基本全录此事，为东晋初年信史名篇。"
    },
    {
      id: "e03",
      chapterId: 2,
      chapterName: "言语",
      seq: 71,
      title: "咏絮之才",
      text: "谢太傅寒雪日内集，与儿女讲论文义。俄而雪骤，公欣然曰：“白雪纷纷何所似？”兄子胡儿曰：“撒盐空中差可拟。”兄女曰：“未若柳絮因风起。”公大笑乐。即公大兄无奕女，左将军王凝之妻也。",
      annotation: "【刘孝标注】胡儿即谢朗（谢安兄谢据之子）；无奕即谢奕，其女即谢道韫，嫁王羲之次子王凝之。",
      appreciation: "寥寥数十字，尽显陈郡谢氏家族“寒雪内集”的诗礼风雅。谢道韫“柳絮因风”以轻盈灵动胜过“撒盐”之形似，成为中国文学史上才女的千古标杆。",
      persons: ["谢安", "谢道韫", "谢朗"],
      places: ["建康", "乌衣巷"],
      idioms: ["咏絮之才"],
      ethos: ["门阀家风", "审美自觉"],
      verdict: "fact",
      verdictNote: "《晋书·列女传·王凝之妻谢氏传》所载全同。"
    },
    {
      id: "e04",
      chapterId: 6,
      chapterName: "雅量",
      seq: 2,
      title: "广陵散绝",
      text: "嵇中散临刑东市，神气不变。索琴弹之，奏《广陵散》。曲终，曰：“袁孝尼尝请学此散，吾靳固不与，《广陵散》于今绝矣！”太学生三千人上书，请以为师，不许。文王亦寻悔焉。",
      annotation: "【刘孝标注】引《文士传》曰：“康临死，顾视日影，索琴而弹之。”《王隐晋书》载嵇康因吕安事下狱，钟会谮于司马昭而杀之。",
      appreciation: "魏晋风度最悲壮的巅峰一幕。面对强权与死亡，嵇康以一曲《广陵散》完成了对生命尊严与精神自由的终极捍卫，成为后世士人敬仰的“雅量”典范。",
      persons: ["嵇康", "司马昭", "钟会"],
      places: ["洛阳"],
      idioms: ["广陵散绝"],
      ethos: ["雅量", "越名教而任自然"],
      verdict: "fact",
      verdictNote: "《晋书·嵇康传》及《资治通鉴》均有详载，系魏晋之际重大历史事件。"
    },
    {
      id: "e05",
      chapterId: 6,
      chapterName: "雅量",
      seq: 19,
      title: "东床快婿",
      text: "郗太傅在京口，遣门生与王丞相书，求女婿。丞相语郗信：“君往东厢，任意选之。”门生归，白郗曰：“王家诸郎，亦皆可嘉，闻来觅婿，咸自矜持；唯有一郎，在东床上坦腹卧，如不闻。”郗公云：“正此好！”访之，乃是逸少，因嫁女与焉。",
      annotation: "【刘孝标注】郗太傅即郗鉴，其女郗璇亦善书；逸少即王羲之。高平郗氏与琅邪王氏联姻，乃东晋门阀政治联姻之典范。",
      appreciation: "不拘礼法、率性自然的魏晋审美在择婿标准上的生动体现。王羲之“坦腹东床”的从容不迫，恰恰击中了东晋高门对“真名士自风流”的最高推崇。",
      persons: ["王羲之", "王导", "郗鉴"],
      places: ["建康", "乌衣巷"],
      idioms: ["东床快婿", "坦腹东床"],
      ethos: ["雅量", "任自然"],
      verdict: "fact",
      verdictNote: "《晋书·王羲之传》载此事，与门阀联姻史实相合。"
    },
    {
      id: "e06",
      chapterId: 6,
      chapterName: "雅量",
      seq: 35,
      title: "淝水围棋",
      text: "谢公与人围棋，俄而谢玄淮上信至。看书竟，默然无言，徐向局。客问淮上利害，答曰：“小儿辈大破贼。”意色举止，不异于常。",
      annotation: "【刘孝标注】《续晋阳秋》载太元八年（383年）淝水之战，谢玄、谢石大破苻坚百万之师。谢安内实喜甚，过户限，心喜甚，不觉屐齿之折。",
      appreciation: "东晋国运存亡系于一线之际，谢安以围棋镇定朝野人心。正文写其“不异于常”的极致雅量，而《晋书》补写其入户“折屐齿”，一静一动，相得益彰。",
      persons: ["谢安", "谢玄"],
      places: ["建康"],
      idioms: ["折屐齿", "东山再起"],
      ethos: ["雅量", "江左风流"],
      verdict: "fact",
      verdictNote: "《晋书·谢安传》详载此事，为太元八年淝水之战信史。"
    },
    {
      id: "e07",
      chapterId: 14,
      chapterName: "容止",
      seq: 1,
      title: "魏王捉刀",
      text: "魏武将见匈奴使，自以形陋，不足雄远国，使崔季珪代，帝自捉刀立床头。既毕，令间谍问曰：“魏王何如？”匈奴使答曰：“魏王雅望非常；然床头捉刀人，此乃英雄也。”魏武闻之，追杀此使。",
      annotation: "【刘孝标注】崔季珪即崔琰，声姿高畅，眉目疏朗，须长四尺，甚有威重。",
      appreciation: "《容止》篇开卷之作，打破了“以貌取人”的浅层审美，指出真正的“容止”在于内在神采与英雄气度（神韵胜于形貌）。",
      persons: ["曹操"],
      places: ["洛阳"],
      idioms: ["捉刀代见"],
      ethos: ["神韵审美"],
      verdict: "embellished",
      verdictNote: "《三国志》未载此事，系晋宋间流传之曹操轶事。"
    },
    {
      id: "e08",
      chapterId: 23,
      chapterName: "任诞",
      seq: 47,
      title: "雪夜访戴",
      text: "王子猷居山阴，夜大雪，眠觉，开室，命酌酒。四望皎然，因起彷徨，咏左思《招隐诗》。忽忆戴安道，时戴在剡，即便夜乘小船就之。经宿方至，造门不前而返。人问其故，王曰：“吾本乘兴而行，兴尽而返，何必见戴？”",
      annotation: "【刘孝标注】王子猷即王徽之（王羲之第五子）；戴安道即隐士戴逵，善鼓琴绘画，隐居剡县。",
      appreciation: "魏晋名士“重过程、轻目的”“率性而行”审美人生的极致写照。大雪、清酒、招隐诗、剡溪扁舟，构成中国美学史上最具诗意的瞬间之一。",
      persons: ["王徽之", "戴逵"],
      places: ["会稽山阴"],
      idioms: ["雪夜访戴", "乘兴而来兴尽而返"],
      ethos: ["越名教而任自然", "江左风流"],
      verdict: "fact",
      verdictNote: "《晋书·王徽之传》录此事，极合王徽之平生狂放性情。"
    },
    {
      id: "e09",
      chapterId: 4,
      chapterName: "文学",
      seq: 32,
      title: "支遁解逍遥游",
      text: "《庄子·逍遥游》篇，旧是难处，诸名贤所可钻味，而不能拔理于郭、向之外。支道林在白马寺中，将冯太常共语，因及《逍遥》。支卓然标新理于二家之表，立异义于众贤之外，皆是诸名贤寻味之所不得。后遂用支理。",
      annotation: "【刘孝标注】引支遁《逍遥论》曰：“夫逍遥者，明至人之心也……苟足于其性，则虽大鹏无以自贵于小鸟，小鸟无羡于天池，而荣愿有余矣。”",
      appreciation: "标志着东晋玄学与佛学般若思想的深度合流。支遁（支道林）以“物物而不物于物”超越郭象“适性逍遥”之说，将清谈推向新的哲学高度。",
      persons: ["支遁", "郭象", "向秀"],
      places: ["建康"],
      idioms: ["标新立异"],
      ethos: ["玄佛合流", "清谈名理"],
      verdict: "fact",
      verdictNote: "《高僧传·支遁传》详载其《逍遥论》旨趣，系东晋思想史核心史料。"
    },
    {
      id: "e10",
      chapterId: 27,
      chapterName: "假谲",
      seq: 2,
      title: "望梅止渴",
      text: "魏武行役，失汲道，军皆渴，乃令曰：“前有大梅林，饶子，甘酸，可以解渴。”士卒闻之，口皆出水，乘此得及前源。",
      annotation: "【刘孝标注】无注（此则文简意明，流传极广）。",
      appreciation: "以心理学暗示化解行军危机，寥寥三十余字写尽曹操的机智权变，成为汉语中最家喻户晓的成语典故之一。",
      persons: ["曹操"],
      places: ["洛阳"],
      idioms: ["望梅止渴"],
      ethos: ["权谋机变"],
      verdict: "embellished",
      verdictNote: "《三国志》未见明载，属魏晋民间流传之曹公机智故事。"
    }
  ],

  // 4. 核心人物（魏晋名士）
  persons: [
    { id: "p_wangdao", name: "王导", courtesy: "茂弘", lifespan: "276-339", era: "东晋", clan: "琅邪王氏", group: "江左名士", title: "东晋开国丞相", appraisal: "王与马，共天下", bio: "东晋政权实际奠基人，辅佐司马睿渡江立国，联络南北士族，以清静宽厚镇抚江左，历仕三朝。" },
    { id: "p_xiean", name: "谢安", courtesy: "安石", lifespan: "320-385", era: "东晋", clan: "陈郡谢氏", group: "江左名士", title: "太傅、东晋名相", appraisal: "安石不出，将如苍生何", bio: "早年隐居会稽东山，四十余始出仕，折冲桓温，指挥淝水之战以少胜多，集魏晋风流与宰辅器量于一身。" },
    { id: "p_wangxizhi", name: "王羲之", courtesy: "逸少", lifespan: "303-361", era: "东晋", clan: "琅邪王氏", group: "江左名士", title: "右军将军、书圣", appraisal: "飘若浮云，矫若惊龙", bio: "琅邪王氏子弟，坦腹东床为郗鉴所赏，永和九年主持兰亭雅集，作《兰亭集序》，被尊为“书圣”。" },
    { id: "p_jikang", name: "嵇康", courtesy: "叔夜", lifespan: "223-263", era: "曹魏", clan: "谯国嵇氏", group: "竹林七贤", title: "中散大夫", appraisal: "岩岩若孤松之独立；其醉也，傀俄若玉山之将崩", bio: "竹林七贤精神领袖，主张“越名教而任自然”，善鼓琴、好服食炼丹，著《声无哀乐论》《养生论》，临刑弹《广陵散》而逝。" },
    { id: "p_ruanji", name: "阮籍", courtesy: "嗣宗", lifespan: "210-263", era: "曹魏", clan: "陈留阮氏", group: "竹林七贤", title: "步兵校尉", appraisal: "阮籍啸台，青白眼视人", bio: "竹林七贤代表人物，以嗜酒佯狂避司马氏之祸，著《咏怀诗》八十二首、《大人先生传》，礼法之外别有深情。" },
    { id: "p_wanghuizhi", name: "王徽之", courtesy: "子猷", lifespan: "338-386", era: "东晋", clan: "琅邪王氏", group: "江左名士", title: "黄门侍郎", appraisal: "何可一日无此君（爱竹）", bio: "王羲之第五子，性情卓荦不羁，雪夜访戴、爱竹成癖、人琴俱亡等事迹尽显魏晋任诞与深情。" },
    { id: "p_xiedaoyun", name: "谢道韫", courtesy: "—", lifespan: "约340-约400", era: "东晋", clan: "陈郡谢氏", group: "魏晋闺秀", title: "东晋才女", appraisal: "神情散朗，故有林下风气", bio: "谢奕之女、谢安侄女，嫁王凝之。以“未若柳絮因风起”名动士林，孙恩之乱时抽刃出门、从容退敌，兼具才情与胆识。" },
    { id: "p_huanwen", name: "桓温", courtesy: "元子", lifespan: "312-373", era: "东晋", clan: "谯国桓氏", group: "江左名士", title: "大司马", appraisal: "不能流芳百世，亦当遗臭万年", bio: "东晋权臣与军事统帅，三度北伐、灭成汉、复洛阳，性格豪爽雄烈，晚年有篡晋之志，为谢安、王坦之所制。" },
    { id: "p_zhidun", name: "支遁", courtesy: "道林", lifespan: "314-366", era: "东晋", clan: "方外高僧", group: "玄佛名士", title: "东晋高僧、玄学家", appraisal: "爱马爱鹤，标新理于郭向之外", bio: "东晋般若学“即色宗”代表，与谢安、王羲之、许询等名士深度交游，以《逍遥论》推动玄佛合流。" },
    { id: "p_heyan", name: "何晏", courtesy: "平叔", lifespan: "约195-249", era: "曹魏", clan: "南阳何氏", group: "正始名士", title: "吏部尚书", appraisal: "傅粉何郎", bio: "正始玄学开创者之一，与王弼共倡“贵无”之学，好服五石散，死于高平陵之变。" },
    { id: "p_wangbi", name: "王弼", courtesy: "辅嗣", lifespan: "226-249", era: "曹魏", clan: "山阳王氏", group: "正始名士", title: "尚书郎", appraisal: "少年玄学天才", bio: "二十四岁英年早逝，著《周易注》《老子注》，提出“得意忘言”“以无为本”，奠定魏晋玄学哲学根基。" },
    { id: "p_zhouyi", name: "周顗", courtesy: "伯仁", lifespan: "269-322", era: "东晋", clan: "汝南周氏", group: "江左名士", title: "尚书左仆射", appraisal: "虽不杀伯仁，伯仁由我而死", bio: "东晋名士，新亭对泣之发端者，王敦之乱时暗中救王导而不言，终被王敦所杀，令王导追悔终生。" },
    { id: "p_caocao", name: "曹操", courtesy: "孟德", lifespan: "155-220", era: "东汉末", clan: "沛国曹氏", group: "建安风骨", title: "魏武帝", appraisal: "床头捉刀人，此乃英雄也", bio: "《世说新语》中频繁出场的汉末雄主，多见于《容止》《捷悟》《假谲》等门，凸显其机敏权变与识人眼光。" },
    { id: "p_guankaizhi", name: "顾恺之", courtesy: "长康", lifespan: "348-409", era: "东晋", clan: "吴郡顾氏", group: "江左名士", title: "散骑常侍、画绝", appraisal: "才绝、画绝、痴绝", bio: "东晋大画家，提出“以形写神”“传神写照正在阿堵中”，《巧艺》《言语》门多载其趣事。" },
    { id: "p_weijie", name: "卫玠", courtesy: "叔宝", lifespan: "286-312", era: "西晋", clan: "河东卫氏", group: "中朝名士", title: "太子洗马", appraisal: "璧人（看杀卫玠）", bio: "西晋著名玄学家与美男子，风神秀异，渡江至建康时观者如堵，劳疾而卒，时称“看杀卫玠”。" },
    { id: "p_liuling", name: "刘伶", courtesy: "伯伦", lifespan: "约221-约300", era: "西晋", clan: "沛国刘氏", group: "竹林七贤", title: "建威参军", appraisal: "死便埋我", bio: "竹林七贤之一，纵酒放达，著《酒德颂》，常乘鹿车携酒荷锸随行，以酒反抗虚伪名教。" }
  ],

  // 5. 门阀士族
  clans: [
    { id: "c_langyawang", name: "琅邪王氏", region: "山东临沂 → 建康乌衣巷", peak: "东晋初至中期", members: ["王导", "王敦", "王羲之", "王徽之", "王献之", "王珣"], desc: "东晋第一侨姓高门，“王与马，共天下”，政治与书法艺术皆冠绝一时。" },
    { id: "c_chenjunxie", name: "陈郡谢氏", region: "河南太康 → 建康乌衣巷/会稽东山", peak: "东晋中后期至南朝", members: ["谢安", "谢玄", "谢道韫", "谢奕", "谢万", "谢灵运"], desc: "以淝水之战与山水诗文闻名，“旧时王谢堂前燕”，风流雅量与家族教育为世所宗。" },
    { id: "c_qiaoguohuan", name: "谯国桓氏", region: "安徽亳州 → 荆州/建康", peak: "东晋中后期", members: ["桓彝", "桓温", "桓冲", "桓玄"], desc: "久镇上游荆州，手握重兵，与王、谢二氏在东晋朝堂形成“上游—京师”政治制衡。" },
    { id: "c_yingchuanyu", name: "颍川庾氏", region: "河南鄢陵 → 建康/武昌", peak: "东晋前期", members: ["庾亮", "庾冰", "庾翼", "庾敳"], desc: "外戚高门，庾亮清谈风流、掌权朝政，与王导既合作又暗中角力。" },
    { id: "c_qiaoguoji", name: "谯国嵇氏", region: "安徽濉溪 → 河内山阳", peak: "曹魏正始至景元", members: ["嵇康", "嵇绍"], desc: "以嵇康清峻风骨与嵇绍“侍中血”名垂青史，兼具玄学与忠烈双重象征。" },
    { id: "c_chenliuruan", name: "陈留阮氏", region: "河南尉氏 → 洛阳/建康", peak: "魏晋之际", members: ["阮籍", "阮咸", "阮瞻", "阮修", "阮孚"], desc: "竹林任诞之风的核心家族，历代多出名士与音律大家。" }
  ],

  // 6. 地理空间（用于图谱与空间分布可视化）
  places: [
    { id: "pl_luoyang", name: "洛阳", modern: "河南洛阳", era: "汉末/曹魏/西晋", coords: [112.45, 34.62], weight: 95, desc: "中朝政治与清谈中心，正始玄学、太学、东市（嵇康临刑处）、金谷园皆在此地。" },
    { id: "pl_jiankang", name: "建康（含乌衣巷/新亭）", modern: "江苏南京", era: "东晋/南朝宋", coords: [118.78, 32.04], weight: 100, desc: "东晋都城，衣冠南渡后士族文化心脏，王谢乌衣巷、新亭对泣、白马寺清谈皆发生于此。" },
    { id: "pl_kuaiji", name: "会稽山阴（含兰亭/剡县）", modern: "浙江绍兴", era: "东晋", coords: [120.58, 30.00], weight: 90, desc: "东晋士族山水审美与隐逸圣地，兰亭修禊、谢安东山高卧、王子猷雪夜访戴皆在于此。" },
    { id: "pl_jingzhou", name: "荆州（江陵）", modern: "湖北荆州", era: "东晋", coords: [112.23, 30.33], weight: 75, desc: "东晋上游军事重镇，陶侃、庾亮、桓温历任刺史，与建康朝廷形成东西制衡。" },
    { id: "pl_wuchang", name: "武昌", modern: "湖北鄂州", era: "东晋", coords: [114.89, 30.39], weight: 65, desc: "庾亮镇守之地，南楼秋夜登楼赏月、与殷浩等清谈之名胜。" },
    { id: "pl_shanyang", name: "山阳（竹林）", modern: "河南焦作修武", era: "曹魏/西晋", coords: [113.44, 35.22], weight: 80, desc: "竹林七贤隐居游宴之地，嵇康锻铁、向秀闻笛《思旧赋》皆本于此。" },
    { id: "pl_jingkou", name: "京口", modern: "江苏镇江", era: "东晋", coords: [119.45, 32.20], weight: 60, desc: "北府兵驻地与门阀重镇，郗鉴镇京口遣使王家东床择婿。" }
  ],

  // 7. 典故成语库
  idioms: [
    { name: "管宁割席", chapter: "德行", persons: ["管宁", "华歆"], meaning: "比喻朋友因志趣不同而绝交。" },
    { name: "新亭对泣", chapter: "言语", persons: ["王导", "周顗"], meaning: "比喻面对国难或山河破碎徒然悲泣而无作为。" },
    { name: "咏絮之才", chapter: "言语", persons: ["谢道韫", "谢安"], meaning: "形容女子极富文学才华。" },
    { name: "七步成诗", chapter: "文学", persons: ["曹植", "曹丕"], meaning: "形容才思极其敏捷。" },
    { name: "广陵散绝", chapter: "雅量", persons: ["嵇康"], meaning: "比喻极珍贵的技艺或精神风范失传。" },
    { name: "东床快婿", chapter: "雅量", persons: ["王羲之", "郗鉴"], meaning: "指称心如意的女婿，源自王羲之坦腹东床。" },
    { name: "绝妙好辞", chapter: "捷悟", persons: ["曹操", "杨修"], meaning: "赞叹文章辞句极为精妙（黄绢幼妇，外孙齑臼）。" },
    { name: "遗臭万年", chapter: "豪爽", persons: ["桓温"], meaning: "原为桓温豪语“既不能流芳后世，不足复遗臭万载邪”。" },
    { name: "看杀卫玠", chapter: "容止", persons: ["卫玠"], meaning: "形容男子容貌风神极美，为众人围观。" },
    { name: "周处除三害", chapter: "自新", persons: ["周处"], meaning: "比喻痛改前非、立志自新。" },
    { name: "人琴俱亡", chapter: "伤逝", persons: ["王徽之", "王献之"], meaning: "形容看到遗物而痛悼亡友或兄弟之深情。" },
    { name: "雪夜访戴", chapter: "任诞", persons: ["王徽之", "戴逵"], meaning: "乘兴而行，兴尽而返，形容率性洒脱。" },
    { name: "望梅止渴", chapter: "假谲", persons: ["曹操"], meaning: "比喻用空想安慰自己或激励他人。" },
    { name: "咄咄怪事", chapter: "黜免", persons: ["殷浩"], meaning: "殷浩被废后终日书空作此四字，形容极其惊异。" },
    { name: "道旁苦李", chapter: "雅量", persons: ["王戎"], meaning: "王戎幼年识破路边李子必苦，喻善于观察推理。" },
    { name: "画饼充饥", chapter: "文学", persons: ["卢毓"], meaning: "原出《三国志》及魏晋品藻，喻虚名不切实用。" }
  ],

  // 8. 魏晋名物器用
  artifacts: [
    { name: "麈尾", category: "清谈法器", desc: "以驼鹿尾制成之拂尘，魏晋名士清谈时必执于手，随语势挥动，象征名士身份与清谈主讲权（如王衍“捉玉柄麈尾，与手都无分别”）。" },
    { name: "五石散（寒食散）", category: "服食方药", desc: "以紫石英、白石英、赤石脂、钟乳、硫黄五味矿石配制，始于何晏，服后需“行散”散热、穿宽袍大袖木屐，深刻影响了魏晋服饰与举止。" },
    { name: "古琴与《广陵散》", category: "雅乐器用", desc: "士人修身寄情之核心乐器，嵇康临刑弹《广陵散》、戴逵破琴拒权贵、王子猷弹兄琴“人琴俱亡”，皆以琴写心。" },
    { name: "木屐（谢公屐）", category: "服饰器用", desc: "魏晋士人登游山水与行散常着木屐，谢安折屐齿、阮孚蜡屐（“未知一生当著几量屐”），成为江左风流的物质注脚。" },
    { name: "清酒与酒器", category: "饮食风物", desc: "阮籍、刘伶、毕卓等任诞名士借酒避世、全性保真，“名士不必须奇才，但使常得无事，痛饮酒，熟读《离骚》，便可称名士。”" }
  ],

  // 9. 人物关系网络（供 ECharts 力导向图使用）
  relations: [
    { source: "王导", target: "王羲之", type: "宗族", label: "叔侄" },
    { source: "王羲之", target: "王徽之", type: "宗族", label: "父子" },
    { source: "王导", target: "周顗", type: "政友/遗憾", label: "伯仁由我而死" },
    { source: "王导", target: "谢安", type: "传承", label: "江左宰辅相承" },
    { source: "谢安", target: "谢道韫", type: "宗族", label: "叔侄女" },
    { source: "谢道韫", target: "王羲之", type: "姻亲", label: "儿媳（嫁王凝之）" },
    { source: "谢安", target: "桓温", type: "政敌/品藻", label: "朝堂制衡" },
    { source: "谢安", target: "支遁", type: "清谈", label: "玄佛交游" },
    { source: "王羲之", target: "支遁", type: "清谈", label: "会稽雅游" },
    { source: "王羲之", target: "谢安", type: "知音", label: "兰亭与东山同游" },
    { source: "嵇康", target: "阮籍", type: "群体", label: "竹林七贤" },
    { source: "嵇康", target: "刘伶", type: "群体", label: "竹林七贤" },
    { source: "阮籍", target: "刘伶", type: "群体", label: "竹林七贤" },
    { source: "何晏", target: "王弼", type: "清谈", label: "正始玄学双璧" },
    { source: "顾恺之", target: "桓温", type: "幕僚", label: "大司马参军" },
    { source: "顾恺之", target: "谢安", type: "赏誉", label: "画绝受赏" },
    { source: "卫玠", target: "王导", type: "清谈", label: "江左清谈" }
  ]
};
