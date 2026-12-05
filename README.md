# 《世说新语》深度本体论 (A New Account of Tales of the World Ontology)

参考 `Romance-of-the-Three-Kingdoms` 项目架构构建的《世说新语》知识图谱、公版语料库与纯前端可视化阅读平台。

## 项目特性
- **4 轴 × 7 层正交本体架构**：覆盖版本注疏轴（A1）、门类玄理轴（A2）、士族人物轴（A3）、时代风物轴（A4）及 L0–L6 七个抽象层级，导出标准 OWL 2 DL / Turtle 文件（`shishuo-ontology.ttl`）。
- **版本与名篇阅读（`read.html`）**：完整三十六门目录、精选经典名篇原文与刘孝标注开关、历代版本源流（刘义庆原著、刘孝标注、宋绍兴本、宋淳熙本、明袁褧嘉趣堂本、明凌瀛初四色套印本、余嘉锡《笺疏》等）。
- **本体图谱与实体浏览（`graph.html`）**：基于 ECharts 的魏晋名士关系力导向图，以及名士、门阀士族、地理空间、典故成语、魏晋名物多维检索。
- **学术研究与专题深研（`research.html` / `topics.html`）**：历代注家与现代名家、与《晋书》《三国志》正史虚实对照、竹林七贤/王谢门阀/玄学清谈/人物品藻专题研究。
- **纯静态零后端**：本地内置 `echarts.min.js` 与 `tailwind.js`，直接双击 `index.html` 或部署至 GitHub Pages 即可运行。

## 文件结构
```
├── index.html              # 导论·总览
├── read.html               # 版本阅读与三十六门
├── graph.html              # 本体图谱与实体浏览器
├── ontology.html           # 4×7 本体架构与类/属性浏览器
├── research.html           # 学术研究与正史虚实对照
├── topics.html             # 魏晋风度专题深研
├── shishuo-ontology.ttl    # OWL 2 DL 本体文件（可导入 Protégé）
├── assets/                 # 样式、应用脚本及本地 ECharts / Tailwind
├── data/                   # 本体规范、结构化实体数据与专题数据
├── texts/                  # 下载的公版《世说新语》全文语料
└── tools/gen_ttl.js        # 从 ontology-schema.js 自动生成 .ttl
```

## License
MIT
