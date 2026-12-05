# 文言文学习批注功能实现计划

## Context（背景）

《世说新语》深度本体论静态站（纯前端，无后端/package.json）。用户希望在阅读页对文言文做**对文言文学习有帮助的注解**，以"英文批注"形式呈现，顶部放勾选开关用于文言文学习。

用户已确认的技术决策：
1. **Jiayan（甲言）不可用**——其硬依赖 kenlm 因本机无 C++ 编译器（无 MSVC/gcc/conda）无法编译。已改用 **jieba 0.42.1 + opencc-python-reimplemented**（已装好，实测可用）。
2. **简体分析 + 双语显示**（jieba 只准处理简体）。
3. **先构建本体论（数据），再渲染**。
4. **jieba 粗切分后由 AI 精校**——实测 jieba 误分严重（"言为士"整词当人名、"澄天下"当地名、"道林之所论"切碎），必须精校。
5. **注解要涵盖文言文特有知识**：不只是分词+词性，还要有虚词功能义项（之/其/而/以/于/焉/乃/者/也/矣 的语法作用与指代对象）、实词释义（古今异义/活用）、特殊句式（判断/被动/倒装）、专名注释（人名/地名/官名/典故）。

## 技术事实（已验证）

- 原文源：`texts/shishuo-xinyu.json`（36门1128则，`articles[].title`=门名，`articles[].content[]`=按则原文）
- 白话：`texts/baihua/*.json`（key 如 `德行_1`）
- 统一阅读数据：`data/shishuo-unified.js`（`chapters[].items[]`，每条含 id/seq/simp/trad/anno/baihua/annoBaihua/appreciation）
- 阅读页：`assets/app.js` `renderRead()`（L141-300），`renderItemCard()`（L150-193）按 `scriptMode` 渲染 bodyHtml（simp/trad/baihua/parallel）；顶部批注勾选区 L251-257（chk-liu/chk-annobh/chk-app，onchange 重绘 draw()）
- `read.html` 脚本引入点：L11 `shishuo-unified.js` 之后、L13 `app.js` 之前
- `assets/style.css`：`entry-text`（L119）、`:root` 含 `--celadon:#1f4e5f`、`--celadon-light:#e6f0f2`、`--border-wood`
- 项目**无现成虚词词典/释义资源**，需新建知识库
- jieba posseg 实测：nr/m/v/p/n/q/s/d/r/u 基本可标，但文言误分严重，虚词功能无法识别

## 方案总览

新增第五种文本模式「**文言批注（gloss）**」，顶部新增「文言文学习批注」勾选开关 `chk-gloss` 控制。数据由 Python 脚本 `tools/gen_gloss.py`（jieba 粗切分 + 虚词/句式/专名规则标注 + AI 精校 overrides 合并）产出 `data/shishuo-gloss.js`。渲染层在 `renderItemCard()` 加 `scriptMode==='gloss'` 分支，逐词渲染 + 词性色标 + 虚词功能义项 + 悬停英文注释 + 句式标注。

## 数据结构（`data/shishuo-gloss.js`）

```js
const SHISHUO_GLOSS = {
  "_meta": { total:1128, source:"jieba+opencc+AI精校", generated:"..." },
  "德行_1": {
    key:"德行_1", chapter:"德行", seq:1, simp:"...",
    tokens: [
      { w:"陈仲举", pos:"nr", en:"person", zh:"人名", def:"陈蕃，字仲举，东汉名臣" },  // def=实词/专名释义
      { w:"言", pos:"n", en:"noun", zh:"名词", def:"言论、言辞" },
      { w:"为", pos:"v", en:"verb", zh:"动词" },
      { w:"之", pos:"u", en:"particle", zh:"助词", func:"助词·定语的标志（的）", ref:"指代'天下'" },
      { w:"焉", pos:"y", en:"particle", zh:"语气词", func:"兼词·于此/之" },
      ...
    ],
    patterns: [ {type:"判断句", note:"……者，……也", span:[0,5]} ],  // 特殊句式
  },
  ...
};
```

token 字段：`w`词、`pos`词性码、`en`英文标签、`zh`中文词性名、`def`释义（实词/专名）、`func`虚词功能义项、`ref`指代对象。`patterns` 为该则特殊句式数组。

## POS → 双语标签映射表（gen_gloss.py 内置）

| flag | en | zh | 颜色类 |
|---|---|---|---|
| nr/nrfg/nrt | person | 人名 | gloss-nr |
| n/ns/nt/nz | noun/place/organ/other-noun | 名词/地名/机构/其他专名 | gloss-n/gloss-ns/gloss-nt |
| v/vn/vd | verb/verb-noun/adverb-verb | 动词/动名/副动 | gloss-v |
| a/ad | adj | 形容词 | gloss-a |
| m/q | num/quantifier | 数词/量词 | gloss-m/gloss-q |
| p | prep | 介词 | gloss-p |
| c | conj | 连词 | gloss-c |
| d | adv | 副词 | gloss-d |
| r | pron | 代词 | gloss-r |
| f/s | loc/space | 方位/处所 | gloss-f |
| u/ug/ud/uj/uv/uz | particle | 助词（结构助词） | gloss-u |
| y/yg | particle | 语气词 | gloss-y |
| t/tg | time | 时间 | gloss-t |
| i/l | idiom | 成语/习语 | gloss-i |
| x/eng | punct | 标点/外文 | gloss-x |
| 其余 | other | 其他 | gloss-other |

## 虚词功能义项词典（新知识库 `tools/gloss_particles.json`）

覆盖文言高频虚词的功能义项 + 英文标签 + 中文说明 + 判定规则：

- **之**：①结构助词·定语标志（的）②结构助词·取消句子独立性③代词·指代（人或事，需结合上下文填 ref）④动词·往、到
- **其**：①代词·他/她/它（的）②代词·其中的③副词·大概/难道④连词·如果
- **而**：①连词·并列（并且）②连词·承接（然后）③连词·转折（但是）④连词·修饰⑤代词·你
- **以**：①介词·用/凭/把②介词·因为③连词·来/以便④动词·认为
- **于**：①介词·在/到/从②介词·向/对③介词·被（被动）④介词·比（比较）
- **焉**：①兼词·于此/于之②语气词③代词·哪里
- **乃**：①副词·于是/才②副词·竟然③代词·你④副词·就是（判断）
- **者**：①代词·……的人/物/事②助词·判断句标志③语气词·提顿
- **也**：①语气词·判断（……也）②语气词·句末陈述③语气词·句中提顿
- **矣/乎/哉/邪/耶**：语气词（陈述/疑问/感叹）
- **为**：①介词·被（被动）②动词·做/是③动词·认为
- **与/乎**：①介词·和/跟②语气词·疑问

每则 token 的 `func` 由规则判定（结合前后词性），`ref` 由 AI 精校填入。

## 分步实现

### Step 1 — 新建 `tools/gloss_particles.json`（虚词功能义项知识库）
含上表全部虚词义项（zh 中文说明 + en 英文标签 + 判定规则关键词）。这是"本体论"的虚词部分。

### Step 2 — 新建 `tools/gen_gloss.py`
仿 `build_unified_reader.js` 定位。核心：
- `cc=OpenCC('t2s')` 转简体；`jieba.posseg` 粗切分
- `POS_MAP`（上表）+ `pos_label(flag)->(en,zh)`
- 虚词功能判定：`detect_particle_func(word, tokens, i)` 用义项词典规则 + 上下文词性判定 `func`
- 专名/实词释义：从已有 `data/shishuo-data.js`（persons/idioms/places）与 `data/shishuo-entry-ontology.js` 抽取人物/成语/地点名，匹配 token 填 `def`
- 句式检测：`detect_patterns(simp, tokens)` 正则识别判断句（……者，……也/……乃……/……即……）、被动（为……所/见……于）、宾语前置（唯……是……/何……之有）、定语后置（……者）、状语后置（……于……）等，填 `patterns`
- AI 精校合并钩子：读 `tools/gloss_overrides.json`（`{key:{idx:{w,pos,def,func,ref}}}`）优先覆盖
- 输出 `data/shishuo-gloss.js`（`const SHISHUO_GLOSS = {...};`，`json.dumps(ensure_ascii=False)`）
- 用法 `python tools/gen_gloss.py`（项目根执行）

### Step 3 — `read.html` 引入数据
L11 后加 `<script src="./data/shishuo-gloss.js"></script>`

### Step 4 — `assets/app.js` 渲染逻辑
- `let showGloss=true;`（L146 附近），`scriptMode` 注释加 `|'gloss'`
- `renderItemCard()` 加 `else if(scriptMode==='gloss')` 分支：`lookupGloss(chTitle,item.seq)` 查数据，`renderGlossTokens(g.tokens)` + `renderPatterns(g.patterns)` 渲染
- 新增 `lookupGloss(chTitle,seq)`：`SHISHUO_GLOSS[chTitle_seq]` 优先，回退按 seq 唯一匹配
- 新增 `renderGlossTokens(tokens)`：标点原样；词性色类 `gloss-${pos}`；悬停 `title`=`词 ｜ zh(en) ｜ def ｜ func ｜ ref`；虚词显示 func 徽章；`gloss-tag` 显示 en
- 新增 `renderPatterns(patterns)`：句式徽章行（`句式：判断句 ……者……也`）
- 文本模式按钮加 `文言批注`（data-mode=gloss）
- 顶部勾选区加 `chk-gloss`「文言文学习批注」；onchange：开启→`scriptMode='gloss'`，关闭且当前是 gloss→回 `simp`，重绘

### Step 5 — `assets/style.css` 批注样式
`entry-text`（L119）后追加 `gloss-body/gloss-tok/gloss-tag/gloss-func/gloss-pattern` + 词性配色（动词红 #8b261d、名词绿 #1e6b3a、人名蓝 #1f4e5f、虚词灰 #8a8a93、助词浅灰、语气词紫、代词褐、成语斜体红等）+ 悬停高亮。

### Step 6 — AI 精校（核心，用户明确要求"由你来精校"）
`python tools/gen_gloss.py` 产出基线后，我逐则精校，重点：
1. **人名/专名重构**：jieba 错切（"言为士"→"陈仲举|言|为|士"、"中作"→"中|作"），用 `gloss_overrides.json` 按 idx 拆分/合并，统一 pos=nr/ns
2. **虚词功能义项**：为每则的 之/其/而/以/于/焉/乃/者/也/矣 判定 `func`+`ref`（指代对象）
3. **实词释义**：古今异义（行为/澄清天下/位望）、活用（名词作动词/使动/意动）填 `def`
4. **句式**：判断/被动/倒装填 `patterns`
5. 写回 `tools/gloss_overrides.json`，重跑 gen_gloss.py 产出含精校的最终数据

## 验证

1. **数据完整性**：`python -c` 断言 `len(SHISHUO_GLOSS)==1128`；每则 `''.join(t.w)==simp`（分词无损）；所有 token 的 en/zh 非空
2. **虚词覆盖**：抽样 `德行_1`（之=助词定语）、`方正_18`（之=代词）等，断言 func 已判定
3. **页面开关**：本地 `python -m http.server` 起服务，打开 read.html → 勾选「文言文学习批注」→ 正文变逐词批注（词性色标+虚词 func+悬停注释），动词红/名词绿/人名蓝；切「文言批注」按钮同步勾选；取消勾选回「简」；DevTools 无报错
4. **TTL 一致性**（可选）：gen_gloss 输出的虚词/句式可扩展进 shishuo-ontology.ttl 的 Entry 注释

## 关键文件

- 新建 `tools/gen_gloss.py`、`tools/gloss_particles.json`、`tools/gloss_overrides.json`（AI 精校回写）、`data/shishuo-gloss.js`（生成）
- 修改 `read.html`（引入）、`assets/app.js`（渲染+开关）、`assets/style.css`（样式）

## 风险与取舍

- **jieba 基线质量差**：靠 AI 精校的 overrides 机制分层修复，避免破坏自动链路
- **繁体**：批注固定简体（jieba 局限），悬停可附 trad 对照（预留）
- **性能**：1128 则 ≈ 5-7 万 token，SHISHUO_GLOSS 约 1-1.5MB，仅加载到 read.html
- **key 漂移**：lookupGloss 用 chapter_seq 优先 + seq 回退双保险
