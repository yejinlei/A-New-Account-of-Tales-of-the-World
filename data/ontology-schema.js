// 《世说新语》深度本体论 · Schema v1.0
// 4 轴 × 7 层 正交本体规范（兼容 OWL 2 DL / Turtle 生成）

const SHISHUO_ONTOLOGY = {
  meta: {
    iri: "https://example.org/shishuo",
    prefix: "ss",
    title: "《世说新语》深度本体论",
    enTitle: "A New Account of Tales of the World Ontology",
    version: "1.0.0",
    dateModified: "2026-12-05",
    description: "以南朝宋刘义庆撰、梁刘孝标注《世说新语》三卷三十六门为底本，融合余嘉锡《世说新语笺疏》等历代校注成果，构建覆盖版本注疏、门类玄理、士族人物、时代风物的 4 轴 × 7 层正交知识本体。"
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
    { id: "CitedBook", label: "刘注引书", axis: "A1", layer: "L6", estCount: 400, desc: "刘孝标注引用的古籍（如《晋阳秋》《竹林七贤论》《语林》《王氏谱》等），今多亡佚。" },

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
    { id: "OfficialHistory", label: "正史典籍", axis: "A4", layer: "L6", estCount: 8, desc: "《三国志》《晋书》《后汉书》《宋书》《资治通鉴》等互证正史。" }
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
    { id: "corroboratedBy", label: "正史互证", domain: "Entry", range: "OfficialHistory", desc: "与《晋书》《三国志》等正史的对应与考辨关系。" }
  ],

  datatypeProperties: [
    { id: "courtesyName", label: "字", domain: "Person", range: "xsd:string" },
    { id: "sobriquet", label: "小字/号", domain: "Person", range: "xsd:string" },
    { id: "lifespan", label: "生卒年", domain: "Person", range: "xsd:string" },
    { id: "nativePlace", label: "郡望/籍贯", domain: "Person", range: "xsd:string" },
    { id: "entryText", label: "正文原文", domain: "Entry", range: "xsd:string" },
    { id: "annotationText", label: "刘注原文", domain: "Annotation", range: "xsd:string" },
    { id: "reliabilityLevel", label: "史实可信度", domain: "HistoricalVerdict", range: "xsd:string" },
    { id: "editionYear", label: "刊刻/成书年份", domain: "Edition", range: "xsd:integer" }
  ]
};
