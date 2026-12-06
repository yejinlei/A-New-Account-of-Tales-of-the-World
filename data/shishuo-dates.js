// 《世说新语》人物志 · 时间轴双轨数据
// 轨道A：魏晋历史大事（人物志双轨时间轴的上轨）
// 轨道B：核心名士生卒年（下轨，依据《后汉书》《三国志》《晋书》通行记载）
// 供 figures.html 时间轴视图使用
window.SHISHUO_DATES = {
  _meta: {
    generated: '2026-12-06',
    note: '人物生卒据二十四史通行记载，个别存疑者以约数标示；《世说》条目本身多不具年代，故时间轴以年代为轴、条目首见门为辅助定位。',
    eventsTotal: 30,
    personsTotal: 34
  },

  // ================= 轨道A：历史大事（30 条）=================
  events: [
    { year: 166, era: '东汉·永初', name: '党锢之祸起', place: '洛阳', persons: ['李膺', '陈寔', '范滂'], desc: '宦官诛党人，士大夫清议风骨受挫，是《世说》德行门的时代起点。' },
    { year: 169, era: '东汉·光和', name: '李膺、郭泰卒', place: '洛阳', persons: ['李膺', '郭泰'], desc: '清议领袖相继去世，士林由东汉清流转向东汉末的品题风气。' },
    { year: 184, era: '东汉·中平', name: '黄巾起义', place: '颍川', persons: [], desc: '天下大乱，士族始论兴亡之势。' },
    { year: 189, era: '东汉·中平', name: '董卓入洛阳', place: '洛阳', persons: ['何进'], desc: '何进谋诛宦官反为所杀，董卓废立，汉室崩解。' },
    { year: 190, era: '东汉·初平', name: '关东联军讨董', place: '酸枣', persons: ['曹操', '袁绍'], desc: '诸侯会盟，名士各择所从。' },
    { year: 208, era: '东汉·建安', name: '赤壁之战', place: '赤壁', persons: ['周瑜', '诸葛亮'], desc: '孙刘联军破曹操，三分之势成。' },
    { year: 221, era: '魏·黄初前', name: '曹丕篡汉', place: '洛阳', persons: ['曹丕'], desc: '汉献帝禅让，魏文帝立，汉魏易代。' },
    { year: 226, era: '魏·黄初', name: '曹叡即位，王朗等辅政', place: '洛阳', persons: ['司马懿'], desc: '魏明帝崩前委顾命，司马懿以抚军持权。' },
    { year: 248, era: '魏·正始', name: '淮南之乱', place: '寿春', persons: ['司马师', '司马昭'], desc: '曹爽讨伐失败，司马懿诛曹爽，世移司马。' },
    { year: 254, era: '魏·正元', name: '司马师废立魏帝', place: '洛阳', persons: ['司马师'], desc: '废少帝曹芳，立曹髦，司马氏专权益固。' },
    { year: 262, era: '魏·甘露', name: '嵇康就戮于东市', place: '洛阳', persons: ['嵇康', '山涛', '阮籍'], desc: '吕安事牵连嵇康，钟会构之，康临刑索琴弹《广陵散》。' },
    { year: 265, era: '魏·景元', name: '司马昭废魏帝', place: '洛阳', persons: ['司马昭'], desc: '魏元帝禅让，晋室代魏。' },
    { year: 266, era: '晋·泰始', name: '晋武帝受禅建晋', place: '洛阳', persons: ['司马炎', '羊祜'], desc: '西晋立，泰始之治，中朝浮华风始。' },
    { year: 280, era: '晋·太康', name: '西晋灭吴', place: '建康', persons: ['王濬', '羊祜'], desc: '王濬楼船下巴蜀，太康元年三国归晋。' },
    { year: 284, era: '晋·太康', name: '陆机入洛', place: '洛阳', persons: ['陆机', '陆云'], desc: '吴郡二陆名动京师，文才冠时。' },
    { year: 291, era: '晋·永熙', name: '八王之乱起', place: '洛阳', persons: ['司马颖', '司马乂'], desc: '诸王相争，洛阳大乱，名士或死或去。' },
    { year: 311, era: '晋·永嘉', name: '永嘉之乱', place: '洛阳', persons: ['王衍', '卫玠'], desc: '刘渊等攻破洛阳，太尉王衍、太保卫玠俱见杀。' },
    { year: 313, era: '晋·建武', name: '元帝即位于建康', place: '建康', persons: ['王导', '王敦'], desc: '晋元帝建武元年即皇帝位，江左立国。' },
    { year: 316, era: '晋·太兴', name: '西晋亡，怀愍二帝被俘', place: '长安', persons: ['王濛'], desc: '永嘉末晋亡，朝士南渡日众。' },
    { year: 317, era: '晋·太兴', name: '王导为司徒', place: '建康', persons: ['王导'], desc: '导以江左管夷吾自任，镇抚士庶，江东始安。' },
    { year: 322, era: '晋·太宁', name: '周顗遇害于王敦之乱', place: '建康', persons: ['周顗', '王敦'], desc: '敦举兵，或告顗，顗为所害。' },
    { year: 324, era: '晋·太宁', name: '王敦之乱平', place: '建康', persons: ['王导', '王敦'], desc: '敦以疾薨于姑孰，江左宗室王氏内耗暂息。' },
    { year: 341, era: '晋·永和', name: '王导卒', place: '建康', persons: ['王导'], desc: '太保薨，哀荣极重，庙食之。' },
    { year: 353, era: '晋·永和', name: '王羲之兰亭雅集', place: '山阴', persons: ['王羲之', '谢安', '孙绰'], desc: '永和九年暮春，修禊事于会稽山阴兰亭，群贤毕至。' },
    { year: 357, era: '晋·咸和', name: '桓温平蜀，王羲之卒', place: '成都', persons: ['桓温', '王羲之'], desc: '温平成鄱之战定巴蜀，王右军薨于会稽。' },
    { year: 371, era: '晋·咸安', name: '桓温废帝立海西公', place: '建康', persons: ['桓温', '谢安'], desc: '温废简文帝，立海西公，权倾人主。' },
    { year: 373, era: '晋·桓元兴', name: '桓温卒于姑孰', place: '姑孰', persons: ['桓温', '谢安', '谢玄'], desc: '温薨，谢安以镇定江左，桓氏之权收。' },
    { year: 383, era: '晋·太元', name: '淝水之战', place: '淝水', persons: ['谢安', '谢玄', '桓冲'], desc: '谢安以八万人破苻坚百万，江左转危为安。' },
    { year: 385, era: '晋·太元', name: '谢安卒', place: '建康', persons: ['谢安', '谢玄'], desc: '太傅薨，晋室为之震动。' },
    { year: 405, era: '晋·义熙', name: '刘裕北伐，桓玄篡晋', place: '建康', persons: ['刘裕'], desc: '桓玄自称帝，旋为刘裕所败，晋祚益衰。' },
    { year: 420, era: '宋·永初', name: '刘裕代晋建宋', place: '建康', persons: ['刘裕'], desc: '南朝开始，世说所记晋室名士之风至此尽矣。' }
  ],

  // ================= 轨道B：核心名士生卒（34 人）=================
  // 字段：name 人名 / courtesy 表字 / birth 生年 / death 卒年 / era 主要活动时代 / note 生平一句话 / chapters 相关门类
  persons: [
    { name: '陈寔', courtesy: '太丘', birth: 104, death: 168, era: '东汉', note: '太丘长，德行门首出人物，汉魏名士风骨之祖。', chapters: ['德行', '言语', '规箴'] },
    { name: '李膺', courtesy: '元礼', birth: 109, death: 169, era: '东汉', note: '清议领袖，登车揽辔有澄清天下之志。', chapters: ['德行', '方正'] },
    { name: '郭泰', courtesy: '林宗', birth: 128, death: 169, era: '东汉', note: '名士领袖，所举皆一时之俊。', chapters: ['德行', '品藻'] },
    { name: '荀巨卿', courtesy: '巨倩', birth: 171, death: 0, era: '东汉', note: '与李膺为友，闻膺死赴丧。', chapters: ['德行'] },
    { name: '管宁', courtesy: '幼平', birth: 178, death: 256, era: '汉末', note: '割席绝交，终身不仕魏。', chapters: ['德行', '俭啬'] },
    { name: '华歆', courtesy: '子鱼', birth: 165, death: 232, era: '汉末', note: '割席中与管宁对照，后仕魏。', chapters: ['德行', '企羡'] },
    { name: '阮籍', courtesy: '嗣宗', birth: 210, death: 263, era: '正始', note: '竹林之贤，口不臧否人物，青白眼。', chapters: ['任诞', '简傲', '品藻'] },
    { name: '嵇康', courtesy: '叔夜', birth: 224, death: 262, era: '正始', note: '竹林之贤，临刑弹广陵散，声为天下重。', chapters: ['品藻', '赏誉', '豪爽'] },
    { name: '山涛', courtesy: '巨源', birth: 205, death: 283, era: '正始—泰始', note: '竹林之贤，雅量过人，举善不私。', chapters: ['雅量', '品藻'] },
    { name: '王弼', courtesy: '辅嗣', birth: 226, death: 249, era: '正始', note: '弱冠注《老》《易》，名重一世。', chapters: ['文学', '言语'] },
    { name: '何晏', courtesy: '平叔', birth: 190, death: 249, era: '正始', note: '先达玄学，服五石散，面如傅粉。', chapters: ['言语', '规箴'] },
    { name: '向秀', courtesy: '子期', birth: 227, death: 272, era: '正始', note: '与嵇康锻铁，后注《庄子》。', chapters: ['文学', '品藻'] },
    { name: '刘伶', courtesy: '伯伦', birth: 221, death: 0, era: '正始', note: '纵酒，以天地为屋宇。', chapters: ['任诞', '豪爽'] },
    { name: '阮咸', courtesy: '仲容', birth: 249, death: 314, era: '正始', note: '竹林之贤，以器名于时。', chapters: ['任诞', '赏誉'] },
    { name: '王戎', courtesy: '简栖', birth: 234, death: 305, era: '正始—太康', note: '竹林之贤，至俭而好臧钱。', chapters: ['俭啬', '赏誉', '品藻'] },
    { name: '杜预', courtesy: '元凯', birth: 222, death: 285, era: '太康', note: '聚书人以为杜武库，灭吴主将。', chapters: ['雅量', '文学'] },
    { name: '谢鲲', courtesy: '幼舆', birth: 266, death: 323, era: '太康—太兴', note: '望高一时，以阮籍为偶。', chapters: ['品藻', '赏誉'] },
    { name: '王濛', courtesy: '法明', birth: 282, death: 339, era: '太康—太兴', note: '与刘惔雅相得，云「望之若神明」，任诞之名。', chapters: ['雅量', '任诞'] },
    { name: '庾亮', courtesy: '元规', birth: 289, death: 340, era: '太和', note: '明帝婿，平王敦之乱有功。', chapters: ['雅量', '方正'] },
    { name: '王敦', courtesy: '处仲', birth: 266, death: 324, era: '太兴', note: '江左权臣，举兵讨刘隗而反。', chapters: ['政事', '赏誉'] },
    { name: '周顗', courtesy: '伯仁', birth: 269, death: 322, era: '太兴', note: '风流才子，为王敦所害。', chapters: ['品藻', '赏誉'] },
    { name: '陶侃', courtesy: '士行', birth: 259, death: 334, era: '太兴', note: '江州牧，聚书人以为陶公人。', chapters: ['雅量', '政事'] },
    { name: '卫玠', courtesy: '叔宝', birth: 286, death: 311, era: '永嘉', note: '秀眉清朗，望之若神明，至洛阳而亡。', chapters: ['容止', '赏誉'] },
    { name: '王导', courtesy: '茂弘', birth: 276, death: 341, era: '太兴—永和', note: '江左管夷吾，镇抚士庶，江左立国之功。', chapters: ['政事', '雅量', '品藻'] },
    { name: '王羲之', courtesy: '逸少', birth: 303, death: 361, era: '永和', note: '右军，书圣，兰亭集序。', chapters: ['雅量', '任诞'] },
    { name: '孙绰', courtesy: '子礼', birth: 314, death: 371, era: '永和—咸和', note: '与右军结兰亭之契，善谈玄。', chapters: ['文学', '雅量'] },
    { name: '桓温', courtesy: '元子', birth: 312, death: 373, era: '咸和—永和', note: '废立人主，北伐三出，问蒸茗之问。', chapters: ['雅量', '赏誉', '品藻'] },
    { name: '谢安', courtesy: '安石', birth: 320, death: 385, era: '永和—太元', note: '谢公围棋，淝水之胜，江左社稷之镇。', chapters: ['雅量', '言语', '品藻'] },
    { name: '谢万', courtesy: '觉之', birth: 330, death: 376, era: '永和', note: '与兄安相伯仲，后为桓温所忌。', chapters: ['豪爽', '轻诋'] },
    { name: '谢玄', courtesy: '幼度', birth: 343, death: 388, era: '太元', note: '淝水之战主将，小字阿对。', chapters: ['言语', '容止'] },
    { name: '刘孝标', courtesy: '孝标', birth: 469, death: 540, era: '梁', note: '《世说》注者，博极群书。', chapters: [] },
    { name: '余嘉锡', courtesy: '季豫', birth: 1884, death: 1955, era: '民国', note: '《世说新语笺疏》撰者，现代考辨宗工。', chapters: [] },
    { name: '陆机', courtesy: '士衡', birth: 261, death: 303, era: '太康', note: '入洛文名动京师，华亭鹤唳之叹。', chapters: ['文学', '赏誉'] }
  ]
};