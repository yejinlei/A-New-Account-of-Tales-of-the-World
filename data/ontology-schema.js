// 《世说新语》深度本体论 · Schema v1.0
// 4 轴 × 7 层 正交本体规范（兼容 OWL 2 DL / Turtle 生成）

const SHISHUO_ONTOLOGY = {
  meta: {
    iri: "https://example.org/shishuo",
    prefix: "ss",
    title: "《世说新语》深度本体论",
    enTitle: "A New Account of Tales of the World Ontology",
    version: "3.0.0",
    dateModified: "2026-12-07",
    description: "以南朝宋刘义庆撰、梁刘孝标注《世说新语》三卷三十六门为底本，融合余嘉锡《世说新语笺疏》等历代校注成果，构建覆盖版本注疏、门类玄理、士族人物、时代风物的 4 轴 × 7 层正交知识本体。v2.0 新增 A5 阐释考辨轴：以单则为单元，建立 L1 通行文本 → L2 刘孝标注 → L3 余嘉锡笺疏 → L4 现代学者解读的四层可追溯考辨模型，并为人物志补充门阀、字号、生卒与关系边实例属性。v3.0 新增 A6 主题研究轴：全部指标由 1,130 则正文、3,186 段刘注与 366 位人物实例的真实文本直接统计产出，不设臆造数值——名物意象（ArtifactInstance）、地理空间（PlaceInstance）、注疏密度（annotationDensity）、目题品藻（Appraisal）、共现网络（coOccursWith）、门阀势力（clanSize），以及对话体（quotePairs／leadWords／dialogueEntryRatio）与称谓体系（addressName／addressCourtesy／addressTitle）八类数据型属性支撑专题深研的统计式研究。"
  },

  axes: [
    {
      id: "A1",
      iri: "ss:Axis_A1",
      name: "版本注疏轴",
      en: "Edition & Commentary Axis",
      desc: "回答“哪一卷、哪一版、谁作注”：刘义庆原著 → 刘孝标注（引魏晋佚书 400 余种）→ 宋元明清刊本（宋淳熙本、明袁褧嘉趣堂本、王世懋批点本）→ 现代校笺本（余嘉锡《笺疏》、徐震堮《校笺》）。"
    },
    {
      id: "A2",
      iri: "ss:Axis_A2",
      name: "门类玄理轴",
      en: "Category & Metaphysics Axis",
      desc: "回答“归何门、谈何理、如何品评”：36 门分类体系（德行至仇隙）→ 魏晋玄学命题（名教与自然、言意之辨、才性四本）→ 人物品藻目题 → 典故成语与叙事修辞。"
    },
    {
      id: "A3",
      iri: "ss:Axis_A3",
      name: "士族人物轴",
      en: "Clan & Figure Axis",
      desc: "回答“谁、属何门阀、与谁交游”：汉末清流 → 正始名士 → 竹林七贤 → 中朝名士 → 过江名士（琅邪王氏、陈郡谢氏、颍川庾氏、谯国桓氏等）→ 闺秀与方外高僧。"
    },
    {
      id: "A4",
      iri: "ss:Axis_A4",
      name: "时代风物轴",
      en: "Era & Milieu Axis",
      desc: "回答“何时、何地、何雅集、何名物”：东汉末至东晋南渡的政局嬗变 → 洛阳/建康/会稽/荆州地理空间 → 兰亭、竹林、新亭等雅集 → 麈尾、五石散、古琴、书法等魏晋名物。"
    },
    {
      id: "A5",
      iri: "ss:Axis_A5",
      name: "阐释考辨轴",
      en: "Interpretation & Criticism Axis",
      desc: "回答“历代如何解读、此则虚实如何”：以单则（Entry）为锚点，自下而上分四层堆叠——L1 通行文本（刘宋原本、余嘉锡校订）、L2 刘孝标注（旁征汉魏六朝佚书）、L3 余嘉锡《世说新语笺疏》（笺、疏、校记分栏）、L4 现代学者解读（刘勃《世说俗谈》）。四层以 hasLayer 关联、以 belowLayer 表达叠压次序，供学术研究逐层比对。"
    },
    {
      id: "A6",
      iri: "ss:Axis_A6",
      name: "主题研究轴",
      en: "Thematic Research Axis",
      desc: "回答“从文本能统计出什么”：不引入任何外部预设，全部指标由 1,130 则正文、3,186 段刘注、366 位人物实例的真实字符串直接计数产出。覆盖名物意象分布、地理空间频次、刘注疏密（注／正文比）、品藻目题、人物共现网络、门阀士族势力六大专题，每一项均可回溯到具体条目与原文片段。"
    }
  ],

  layers: [
    { id: "L0", order: 0, name: "元模型层", en: "Meta", desc: "本体的轴、层、粒度与约束规则自身的定义。" },
    { id: "L1", order: 1, name: "义理玄学层", en: "Metaphysics", desc: "名教、自然、风流、雅量、识鉴、玄虚——统摄魏晋士人精神世界的最高价值坐标。" },
    { id: "L2", order: 2, name: "品藻论断层", en: "Appraisal", desc: "人物品题（如“双珠”“玉山将崩”）、刘孝标注辨伪、以及演义/笔记与正史的虚实四级判词。" },
    { id: "L3", order: 3, name: "门阀谱系层", en: "Clan Lineage", desc: "士族门阀世系（王谢庾桓）、姻亲联结、玄学师承与清谈交游网络。" },
    { id: "L4", order: 4, name: "文献注疏层", en: "Textus", desc: "版本源流、三卷三十六门、1130 则条目、刘孝标注及所引汉魏六朝典籍。" },
    { id: "L5", order: 5, name: "叙事风物层", en: "Fabula & Milieu", desc: "人物、雅集事件、地理空间、名物器用、典故成语——回答“谁、何时、何地、言行何如”。" },
    { id: "L6", order: 6, name: "史传外延层", en: "Extension", desc: "《晋书》《三国志》《后汉书》正史互证、世说体后世仿作与现当代学术研究。" }
  ],

  classes: [
    // A1 版本注疏轴
    { id: "Edition", label: "版本/刊本", axis: "A1", layer: "L4", estCount: 12, desc: "独立刊刻或校笺的《世说新语》文献实体（如宋淳熙本、明嘉趣堂本、余嘉锡笺疏本）。" },
    { id: "Volume", label: "卷次（上/中/下）", axis: "A1", layer: "L4", estCount: 3, desc: "《世说新语》三卷形制：上卷（德行—文学）、中卷（方正—豪爽）、下卷（容止—仇隙）。" },
    { id: "Chapter", label: "门类（三十六门）", axis: "A1", layer: "L4", estCount: 36, desc: "按德行、言语、政事、文学等三十六目分门别类的核心编纂单元。" },
    { id: "Entry", label: "条目（则）", axis: "A1", layer: "L4", estCount: 1130, desc: "《世说新语》最小独立叙事单元，全书共约 1130 则。" },
    { id: "Annotation", label: "刘孝标注", axis: "A1", layer: "L4", estCount: 1000, desc: "南朝梁刘孝标所作注文，旁征博引汉魏六朝典籍四百余种，多所补正与辨伪。" },
    { id: "CitedBook", label: "刘注引书", axis: "A1", layer: "L6", estCount: 28, desc: "刘孝标注引用的古籍，本书由 3,186 段刘注实际抽检出 28 种带书名号典籍（如《晋阳秋》155 次、《语林》等），今多亡佚；历代考订总数达四百余种。" },

    // A2 门类玄理轴
    { id: "EthosConcept", label: "魏晋精神/玄理概念", axis: "A2", layer: "L1", estCount: 18, desc: "名教与自然、越名教而任自然、雅量、风流、言不尽意、声无哀乐等核心思想命题。" },
    { id: "Appraisal", label: "人物品藻/目题", axis: "A2", layer: "L2", estCount: 120, desc: "魏晋名士相互品评的精警评语（如“朗朗如日月之入怀”“岩岩若孤松之独立”）。" },
    { id: "Idiom", label: "典故成语", axis: "A2", layer: "L5", estCount: 300, desc: "出自《世说新语》并流传至今的成语典故（如望梅止渴、东床快婿、雪夜访戴、新亭对泣）。" },
    { id: "HistoricalVerdict", label: "史实考辨/虚实判词", axis: "A2", layer: "L2", estCount: 60, desc: "对照《晋书》《三国志》与刘注，对条目史实性作出的四级判定（信史/润色/移花接木/传闻失实）。" },
    { id: "DebateTopic", label: "清谈论题", axis: "A2", layer: "L1", estCount: 24, desc: "魏晋玄学清谈会上的核心辩题（如才性四本论、养生论、庄子逍遥游义）。" },

    // A3 士族人物轴
    { id: "Person", label: "人物", axis: "A3", layer: "L5", estCount: 600, desc: "书中登场的汉末魏晋士人、帝王、闺秀、高僧等历史人物。" },
    { id: "Clan", label: "门阀士族", axis: "A3", layer: "L3", estCount: 30, desc: "魏晋南北朝高门大族（如琅邪王氏、陈郡谢氏、太原王氏、颍川庾氏、谯国桓氏、陈郡袁氏）。" },
    { id: "ScholarGroup", label: "名士群体", axis: "A3", layer: "L3", estCount: 12, desc: "历史形成的士人雅集或思想群体（如竹林七贤、正始名士、建安七子、中朝八达、江左名士）。" },
    { id: "Monk", label: "方外高僧", axis: "A3", layer: "L5", estCount: 20, desc: "参与玄学清谈与名士交游的东晋高僧（如支遁、竺法深、康僧渊、慧远）。" },
    { id: "Commentator", label: "注家/评点家/学者", axis: "A3", layer: "L6", estCount: 25, desc: "历代为《世说》作注、评点、校笺的学者（刘孝标、刘辰翁、王世懋、余嘉锡、鲁迅、宗白华等）。" },

    // A4 时代风物轴
    { id: "Era", label: "时代分期", axis: "A4", layer: "L6", estCount: 6, desc: "东汉末、曹魏、西晋、东晋、南朝宋等历史时期。" },
    { id: "Gathering", label: "雅集/历史事件", axis: "A4", layer: "L5", estCount: 45, desc: "兰亭修禊、竹林之游、新亭之会、淝水之战、衣冠南渡、王敦之乱等关键事件与雅集。" },
    { id: "Place", label: "地理空间", axis: "A4", layer: "L5", estCount: 80, desc: "洛阳、建康、会稽、山阴、荆州、武昌、金谷园、乌衣巷、新亭等历史地标。" },
    { id: "Artifact", label: "魏晋名物/器用", axis: "A4", layer: "L5", estCount: 35, desc: "麈尾、五石散（寒食散）、广陵散/古琴、屐（谢公屐）、清酒、屏风、书法名帖等物质文化符号。" },
    { id: "OfficialHistory", label: "正史典籍", axis: "A4", layer: "L6", estCount: 8, desc: "《三国志》《晋书》《后汉书》《宋书》《资治通鉴》等互证正史。" },

    // A5 阐释考辨轴（v2.0 新增：单则四层考辨模型）
    { id: "TextLayer", label: "L1 通行文本层", axis: "A5", layer: "L4", estCount: 1130, desc: "考辨堆叠的最底层：《世说新语》通行本正文（繁体/简体/白话三态），为历代注家的共同底本。" },
    { id: "AnnotationLayer", label: "L2 刘孝标注层", axis: "A5", layer: "L4", estCount: 1000, desc: "考辨堆叠第二层：刘孝标注文及其所引汉魏六朝典籍，承担补义与辨伪。" },
    { id: "JianshuLayer", label: "L3 余嘉锡笺疏层", axis: "A5", layer: "L4", estCount: 280, desc: "考辨堆叠第三层：余嘉锡《世说新语笺疏》的笺、疏与校分、小字按语，按条目索引与 L2 层叠。" },
    { id: "ModernLayer", label: "L4 现代学者解读层", axis: "A5", layer: "L6", estCount: 266, desc: "考辨堆叠顶层：现代学者（如刘勃《世说俗谈》）对条目史事、人物与风气的整篇解读，覆盖约 266 则。" },
    { id: "PersonInstance", label: "人物志实例", axis: "A3", layer: "L5", estCount: 366, desc: "由正文与刘注回搜考订的人物实例（当前实收 366 位、362 条同现边）：姓名、表字、小字、籍贯、门阀、首见条目、出场则数与门类分布，支撑人物志与关系图谱。" },
    { id: "TimelineTrack", label: "双轨时间轴", axis: "A4", layer: "L6", estCount: 64, desc: "人物志时间轴的两种轨道：上轨魏晋历史大事（31 件，166—420 年），下轨核心名士生卒年段（33 人）。" },

    // A6 主题研究轴（v3.0 新增：由真实文本统计产出，不设臆造数值）
    { id: "ArtifactInstance", label: "名物意象实例", axis: "A6", layer: "L5", estCount: 100, desc: "由正文与刘注全文检索得到的魏晋名物（麈尾、五石散、东床、屐、围棋、酒、琴等），记录其出现次数与代表条目，构成名物意象分布研究。" },
    { id: "PlaceInstance", label: "地理空间实例", axis: "A6", layer: "L5", estCount: 80, desc: "由正文与刘注检索得到的历史地名（会稽、京口、兰亭、新亭、金谷、武昌等），记录频次与门类分布，构成地理空间研究。" },
    { id: "AppraisalPhrase", label: "品藻目题实例", axis: "A6", layer: "L2", estCount: 60, desc: "由正文与刘注中「如」「若」式比喻品评句检索得到的人物品藻目题（如「朗朗如日月之入怀」），附所属条目。" },
    { id: "CorpusMetric", label: "语料统计指标", axis: "A6", layer: "L0", estCount: 12, desc: "对 1,130 则语料直接计数得到的宏观指标：总则数、正文总字数、刘注总字数、注／正文密度、门类数、引书种数。" }
  ],

  objectProperties: [
    { id: "belongsToChapter", label: "隶属门类", domain: "Entry", range: "Chapter", desc: "条目归属于三十六门中的某一门。" },
    { id: "belongsToVolume", label: "隶属卷次", domain: "Chapter", range: "Volume", desc: "门类归属于上、中、下三卷之一。" },
    { id: "hasAnnotation", label: "附刘孝标注", domain: "Entry", range: "Annotation", desc: "条目所附的刘孝标注。" },
    { id: "citesBook", label: "引书", domain: "Annotation", range: "CitedBook", desc: "刘孝标注所引用的汉魏六朝古籍。" },
    { id: "belongsToClan", label: "出身门阀", domain: "Person", range: "Clan", desc: "人物所属的士族郡望。" },
    { id: "memberOfGroup", label: "所属名士群体", domain: "Person", range: "ScholarGroup", desc: "人物所属的群体（如竹林七贤）。" },
    { id: "appraises", label: "品藻/评价", domain: "Person", range: "Person", desc: "甲对乙作出人物品评。" },
    { id: "debatesWith", label: "清谈论难", domain: "Person", range: "Person", desc: "两位名士或高僧之间展开玄学清谈。" },
    { id: "relatedByKinship", label: "宗族/姻亲关系", domain: "Person", range: "Person", desc: "父子、叔侄、兄弟、翁婿等门阀血缘与联姻关系。" },
    { id: "involvesPerson", label: "涉及人物", domain: "Entry", range: "Person", desc: "条目叙事中出场的核心人物。" },
    { id: "locatedIn", label: "发生地/活动地", domain: "Entry", range: "Place", desc: "条目或雅集发生的地理空间。" },
    { id: "embodiesEthos", label: "体现精神/玄理", domain: "Entry", range: "EthosConcept", desc: "条目所折射的魏晋精神或玄学命题。" },
    { id: "spawnsIdiom", label: "衍生典故成语", domain: "Entry", range: "Idiom", desc: "由该条目凝练流传的成语典故。" },
    { id: "usesArtifact", label: "涉及名物器用", domain: "Entry", range: "Artifact", desc: "条目中出现的魏晋标志性器物（如麈尾、五石散）。" },
    { id: "corroboratedBy", label: "正史互证", domain: "Entry", range: "OfficialHistory", desc: "与《晋书》《三国志》等正史的对应与考辨关系。" },
    { id: "hasLayer", label: "拥有考辨层", domain: "Entry", range: "TextLayer", desc: "v2.0：单则条目挂载其四层考辨堆叠（文本→刘注→笺疏→现代解读）。" },
    { id: "belowLayer", label: "叠压于下层", domain: "TextLayer", range: "TextLayer", desc: "v2.0：考辨层之间的叠压次序，L1 在下、L4 在上。" },
    { id: "annotatedByScholar", label: "笺疏家批注", domain: "JianshuLayer", range: "Commentator", desc: "v2.0：笺疏层由哪位现代笺疏家（余嘉锡）所作。" },
    { id: "interpretedBy", label: "现代解读", domain: "ModernLayer", range: "Commentator", desc: "v2.0：现代学者解读层由哪位现代学者（刘勃）所作。" },
    { id: "coOccursWith", label: "同则共现", domain: "PersonInstance", range: "PersonInstance", desc: "v2.0：两人物在同一则条目中共现，带共现次数权重，构成人物关系图谱的边。" },
    { id: "appearedInEntry", label: "出场于条目", domain: "PersonInstance", range: "Entry", desc: "v2.0：人物实例在条目正文、刘注或白话导读中出现，可回溯首见门类与则号。" },
    { id: "featuresArtifact", label: "涉及名物意象", domain: "Entry", range: "ArtifactInstance", desc: "v3.0：条目正文或刘注中出现的名物器用实例，按真实检索命中计数。" },
    { id: "occursAtPlace", label: "发生于地理空间", domain: "Entry", range: "PlaceInstance", desc: "v3.0：条目文本中出现的真实地名，按检索命中计数并附门类分布。" },
    { id: "appraisedAs", label: "品藻目题", domain: "Entry", range: "AppraisalPhrase", desc: "v3.0：条目中含「如」「若」式比喻品评的目题原句，直接引自正文或刘注。" },
    { id: "measuredBy", label: "由指标度量", domain: "CorpusMetric", range: "Entry", desc: "v3.0：统计指标回溯到具体条目集合，保证每个数字可溯源。" }
  ],

  datatypeProperties: [
    { id: "courtesyName", label: "字", domain: "Person", range: "xsd:string" },
    { id: "sobriquet", label: "小字/号", domain: "Person", range: "xsd:string" },
    { id: "lifespan", label: "生卒年", domain: "Person", range: "xsd:string" },
    { id: "nativePlace", label: "郡望/籍贯", domain: "Person", range: "xsd:string" },
    { id: "entryText", label: "正文原文", domain: "Entry", range: "xsd:string" },
    { id: "annotationText", label: "刘注原文", domain: "Annotation", range: "xsd:string" },
    { id: "reliabilityLevel", label: "史实可信度", domain: "HistoricalVerdict", range: "xsd:string" },
    { id: "editionYear", label: "刊刻/成书年份", domain: "Edition", range: "xsd:integer" },
    { id: "entryCount", label: "出场条目数", domain: "PersonInstance", range: "xsd:integer", desc: "v2.0：人物在全书条目中出现的则数。" },
    { id: "firstRef", label: "首见条目", domain: "PersonInstance", range: "xsd:string", desc: "v2.0：人物首次登场的门类与则号（如「德行_1」）。" },
    { id: "chapterDistribution", label: "门类分布", domain: "PersonInstance", range: "xsd:string", desc: "v2.0：人物涉及的门类列表（德行/言语/文学等，36 门为域）。" },
    { id: "coOccurrenceWeight", label: "共现权重", domain: "TextLayer", range: "xsd:integer", desc: "v2.0：同则共现关系边的权重。" },
    { id: "layerOrder", label: "层序", domain: "TextLayer", range: "xsd:integer", desc: "v2.0：考辨堆叠的层序，1=文本、2=刘注、3=笺疏、4=现代解读。" },
    { id: "birthYear", label: "生年", domain: "Person", range: "xsd:integer", desc: "v2.0：人物生年（公元），供时间轴下轨绘制年段。" },
    { id: "deathYear", label: "卒年", domain: "Person", range: "xsd:integer", desc: "v2.0：人物卒年（公元），存疑者以约数标示。" },
    { id: "clanSize", label: "士族势力规模", domain: "Clan", range: "xsd:integer", desc: "v3.0：该门阀在人物实例中的在册人数（由 shishuo-persons 真实统计）。" },
    { id: "artifactCount", label: "名物出现次数", domain: "ArtifactInstance", range: "xsd:integer", desc: "v3.0：该名物在正文与刘注中命中的条目数。" },
    { id: "placeCount", label: "地名出现次数", domain: "PlaceInstance", range: "xsd:integer", desc: "v3.0：该地名在正文与刘注中命中的条目数。" },
    { id: "annotationDensity", label: "注疏密度", domain: "Entry", range: "xsd:decimal", desc: "v3.0：刘注字数／正文字数，衡量刘孝标对该则的疏解强度。" },
    { id: "artifactFrequency", label: "名物频次", domain: "Entry", range: "xsd:integer", desc: "v3.0：单则内名物命中的总次数。" },
    { id: "placeFrequency", label: "地名频次", domain: "Entry", range: "xsd:integer", desc: "v3.0：单则内地名命中的总次数。" },
    { id: "totalEntries", label: "条目总数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：全书条目（则）数，由统一语料逐门计数。" },
    { id: "bodyChars", label: "正文总字数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：全部条目正文（简体通行本）字符总数。" },
    { id: "annoChars", label: "刘注总字数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：刘孝标注全文字符总数。" },
    { id: "annoSegments", label: "刘注分段数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：按条目切分后刘注的段落总数。" },
    { id: "personCount", label: "人物实例数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：由正文与刘注回搜考订得到的人物实例总数。" },
    { id: "cooccurrenceEdges", label: "同则共现边数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：人物在同一则条目中共现形成的关系边总数。" },
    { id: "appraisalCount", label: "品藻目题条数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：含「如」「若」式比喻品评的目题原句总数。" },
    { id: "overallDensity", label: "全书注正文比", domain: "CorpusMetric", range: "xsd:decimal", desc: "v3.0：刘注总字数／正文总字数，全书尺度的注疏密度。" },
    { id: "quotePairs", label: "对话引语对数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：正文成对引号「“…”」的对数。全书 3612 枚引号中 6 则为悬空奇数引号，按则向下取整后得 1803 对。" },
    { id: "leadWords", label: "引导词出现次数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：曰／云／谓／语／告／答六字经前字白名单与后字黑名单过滤后的计数，已剔除「所谓」「语言」等固定搭配。" },
    { id: "dialogueEntryRatio", label: "含对话则占比", domain: "CorpusMetric", range: "xsd:decimal", desc: "v3.0：至少含一对对话引语的条目数占条目总数的百分比。" },
    { id: "addressName", label: "称名命中次数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：以姓名原样出现的称呼次数（如「王戎」「桓玄」）。" },
    { id: "addressCourtesy", label: "称字命中次数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：以「姓＋表字」出现的称呼次数（如「王夷甫」「孙兴公」）；表字在源数据中存为繁体，已转简体后匹配。" },
    { id: "addressTitle", label: "称官爵命中次数", domain: "CorpusMetric", range: "xsd:integer", desc: "v3.0：以官爵、字号、小字等其他别名出现的称呼次数（如「谢太傅」「刘尹」「王大」）。" }
  ]
};
