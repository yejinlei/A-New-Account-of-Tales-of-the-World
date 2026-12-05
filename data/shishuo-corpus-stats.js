// 自动从真实公版语料（Kanripo 宋本 + 简体全本）抽取的文献统计与人物共现数据
const SHISHUO_CORPUS_STATS = {
  "generatedAt": "2026-12-05",
  "corpusSummary": {
    "totalChapters": 36,
    "totalEntries": 1128,
    "kanripoAnnotationSegments": 3186,
    "extractedCitedBooks": 28
  },
  "colophons": [
    {
      "author": "董弅（南宋绍兴八年·1138）",
      "text": "右《世说》三十六篇，世所传厘为十卷……余家旧藏，盖得之王原叔家，后得晏元献公手自校本，尽去重复，其注亦小加剪截，最为善本。晋人雅尚清谈，唐初史臣修书，率意窜定，多非旧语，尚赖此书以传后世。"
    },
    {
      "author": "陆游（南宋淳熙十五年·1188）",
      "text": "郡中旧有《南史》《刘宾客集》版，皆废于火，《世说》亦不复在。游到官始重刻之，以存故事。《世说》最后成，因并识于卷末。淳熙戊申重五日，新定郡守笠泽陆游书。"
    },
    {
      "author": "袁褧（明嘉靖十四年·1535）",
      "text": "嘉靖乙未岁，吴郡袁氏嘉趣堂重雕（据宋陆游刻本覆刻）。"
    }
  ],
  "citedBooks": [
    {
      "name": "晉陽秋",
      "count": 155
    },
    {
      "name": "中興書",
      "count": 96
    },
    {
      "name": "續晉陽秋",
      "count": 56
    },
    {
      "name": "王隱晉書",
      "count": 44
    },
    {
      "name": "語林",
      "count": 32
    },
    {
      "name": "名士傳",
      "count": 24
    },
    {
      "name": "漢書",
      "count": 23
    },
    {
      "name": "王氏譜",
      "count": 22
    },
    {
      "name": "鄧粲晉紀",
      "count": 21
    },
    {
      "name": "文章志",
      "count": 21
    },
    {
      "name": "魏志",
      "count": 20
    },
    {
      "name": "文士傳",
      "count": 19
    },
    {
      "name": "虞預晉書",
      "count": 19
    },
    {
      "name": "晉諸公贊",
      "count": 18
    },
    {
      "name": "竹林七賢論",
      "count": 16
    },
    {
      "name": "莊子",
      "count": 16
    },
    {
      "name": "世語",
      "count": 15
    },
    {
      "name": "晉百官名",
      "count": 15
    },
    {
      "name": "論語",
      "count": 15
    },
    {
      "name": "魏氏春秋",
      "count": 14
    },
    {
      "name": "史記",
      "count": 14
    },
    {
      "name": "徐廣晉紀",
      "count": 13
    },
    {
      "name": "家傳",
      "count": 11
    },
    {
      "name": "文字志",
      "count": 10
    },
    {
      "name": "魏略",
      "count": 9
    },
    {
      "name": "老子",
      "count": 9
    },
    {
      "name": "漢晉春秋",
      "count": 8
    },
    {
      "name": "永嘉流人名",
      "count": 7
    }
  ],
  "topPersons": [
    {
      "name": "谢安",
      "count": 102
    },
    {
      "name": "桓温",
      "count": 81
    },
    {
      "name": "王导",
      "count": 50
    },
    {
      "name": "庾亮",
      "count": 47
    },
    {
      "name": "王敦",
      "count": 36
    },
    {
      "name": "王羲之",
      "count": 35
    },
    {
      "name": "王戎",
      "count": 32
    },
    {
      "name": "周顗",
      "count": 32
    },
    {
      "name": "殷浩",
      "count": 29
    },
    {
      "name": "王衍",
      "count": 28
    },
    {
      "name": "曹操",
      "count": 20
    },
    {
      "name": "支遁",
      "count": 20
    },
    {
      "name": "王徽之",
      "count": 18
    },
    {
      "name": "山涛",
      "count": 16
    },
    {
      "name": "嵇康",
      "count": 15
    },
    {
      "name": "顾恺之",
      "count": 14
    },
    {
      "name": "阮籍",
      "count": 13
    },
    {
      "name": "卫玠",
      "count": 11
    },
    {
      "name": "石崇",
      "count": 11
    },
    {
      "name": "陶侃",
      "count": 10
    },
    {
      "name": "陈寔",
      "count": 9
    },
    {
      "name": "何晏",
      "count": 9
    },
    {
      "name": "谢玄",
      "count": 9
    },
    {
      "name": "向秀",
      "count": 5
    },
    {
      "name": "王弼",
      "count": 5
    },
    {
      "name": "刘伶",
      "count": 5
    },
    {
      "name": "孔融",
      "count": 4
    }
  ],
  "topCooccurrences": [
    {
      "source": "桓温",
      "target": "谢安",
      "count": 14
    },
    {
      "source": "周顗",
      "target": "王敦",
      "count": 5
    },
    {
      "source": "王羲之",
      "target": "谢安",
      "count": 4
    },
    {
      "source": "山涛",
      "target": "嵇康",
      "count": 4
    },
    {
      "source": "庾亮",
      "target": "殷浩",
      "count": 4
    },
    {
      "source": "庾亮",
      "target": "王羲之",
      "count": 4
    },
    {
      "source": "嵇康",
      "target": "王戎",
      "count": 3
    },
    {
      "source": "向秀",
      "target": "嵇康",
      "count": 3
    },
    {
      "source": "周顗",
      "target": "庾亮",
      "count": 3
    },
    {
      "source": "周顗",
      "target": "王导",
      "count": 3
    },
    {
      "source": "王导",
      "target": "王敦",
      "count": 3
    },
    {
      "source": "何晏",
      "target": "王弼",
      "count": 3
    },
    {
      "source": "谢安",
      "target": "谢玄",
      "count": 3
    },
    {
      "source": "山涛",
      "target": "王衍",
      "count": 3
    },
    {
      "source": "桓温",
      "target": "王敦",
      "count": 3
    },
    {
      "source": "王徽之",
      "target": "谢安",
      "count": 3
    },
    {
      "source": "王戎",
      "target": "阮籍",
      "count": 3
    },
    {
      "source": "王戎",
      "target": "王衍",
      "count": 2
    },
    {
      "source": "卫玠",
      "target": "王敦",
      "count": 2
    },
    {
      "source": "桓温",
      "target": "王导",
      "count": 2
    },
    {
      "source": "庾亮",
      "target": "王导",
      "count": 2
    },
    {
      "source": "庾亮",
      "target": "谢安",
      "count": 2
    },
    {
      "source": "王导",
      "target": "王衍",
      "count": 2
    },
    {
      "source": "山涛",
      "target": "王戎",
      "count": 2
    },
    {
      "source": "王敦",
      "target": "王衍",
      "count": 2
    },
    {
      "source": "殷浩",
      "target": "王羲之",
      "count": 2
    },
    {
      "source": "王导",
      "target": "王戎",
      "count": 2
    },
    {
      "source": "嵇康",
      "target": "阮籍",
      "count": 2
    },
    {
      "source": "庾亮",
      "target": "陶侃",
      "count": 2
    },
    {
      "source": "王敦",
      "target": "石崇",
      "count": 2
    }
  ]
};
