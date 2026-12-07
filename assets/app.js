// 《世说新语》深度本体论 前端应用引擎
const SHISHUO_APP = (() => {
  const esc = (s) => String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 刘勃篇目标题：数据源标题自带书名号（如「《世说》亮相第一人」），不再外裹《》，避免书名号重复
  const essayTitle = (t) => {
    const s = String(t || '').trim();
    if (s.indexOf('《') >= 0) return s;
    return '《' + s + '》';
  };

  function renderVerdictBadge(v, label) {
    if (v === 'fact') return `<span class="badge badge-fact">${esc(label || '信史实录')}</span>`;
    return `<span class="badge badge-embellished">${esc(label || '清流润色/传闻')}</span>`;
  }

  // ========== 1. 导论·总览 (index.html) ==========
  function renderHome(root) {
    const totalEntries = SHISHUO_DATA.chapters.reduce((s, c) => s + c.count, 0);
    root.innerHTML = `
      <section class="ancient-box mb-6" style="background: linear-gradient(135deg, #fffdf7 0%, #edf4f5 100%);">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div style="max-width: 780px;">
            <span class="badge badge-seal">OWL 2 DL · 五轴七层正交本体</span>
            <span class="badge badge-celadon">南朝宋·刘义庆撰 · 梁·刘孝标注</span>
            <h1 class="text-3xl font-bold mt-3 mb-3" style="color: var(--celadon);">《世说新语》深度本体论</h1>
            <p class="text-sm leading-7" style="color: var(--ink-muted);">
              <em>A New Account of Tales of the World Ontology</em> — 以南朝宋刘义庆撰、梁刘孝标注《世说新语》三卷三十六门为底本，
              融合宋淳熙本、明袁褧嘉趣堂本、明凌瀛初四色套印本及余嘉锡《笺疏》等历代校注成果，构建覆盖
              <strong>版本注疏、门类玄理、士族人物、时代风物</strong>的纯前端知识图谱与可读平台。
            </p>
            <div class="flex flex-wrap gap-3 mt-5">
              <a href="read.html" class="btn btn-primary">📖 进入版本与名篇阅读</a>
              <a href="graph.html" class="btn">🕸️ 探索名士关系图谱</a>
              <a href="ontology.html" class="btn">🏛️ 查看 4×7 本体架构</a>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3" style="min-width: 260px;">
            <div class="ancient-box text-center p-4">
              <div class="text-2xl font-bold" style="color: var(--celadon);">36 门</div>
              <div class="text-xs mt-1 text-gray-600">上中下三卷 · ${totalEntries} 则</div>
            </div>
            <div class="ancient-box text-center p-4">
              <div class="text-2xl font-bold" style="color: var(--seal-red);">${SHISHUO_ONTOLOGY.classes.length} 类</div>
              <div class="text-xs mt-1 text-gray-600">${SHISHUO_ONTOLOGY.objectProperties.length} 对象属性</div>
            </div>
            <div class="ancient-box text-center p-4">
              <div class="text-2xl font-bold" style="color: var(--celadon);">${SHISHUO_DATA.editions.length} 版</div>
              <div class="text-xs mt-1 text-gray-600">历代刊本与校笺源流</div>
            </div>
            <div class="ancient-box text-center p-4">
              <div class="text-2xl font-bold" style="color: var(--seal-red);">400+</div>
              <div class="text-xs mt-1 text-gray-600">刘孝标注引魏晋典籍</div>
            </div>
          </div>
        </div>
      </section>

      <section class="mb-6">
        <h2 class="ink-title text-xl">一、五轴正交本体总览</h2>
        <div class="card-grid">
          ${SHISHUO_ONTOLOGY.axes.map(a => `
            <div class="card">
              <div class="flex items-center justify-between mb-2">
                <span class="badge badge-celadon">${a.id}</span>
                <span class="text-xs text-gray-500">${esc(a.en)}</span>
              </div>
              <h3>${esc(a.name)}</h3>
              <p>${esc(a.desc)}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="ancient-box mb-6">
        <h2 class="ink-title text-xl">二、三十六门条目分布可视化</h2>
        <div id="home-chapter-chart" style="width: 100%; height: 340px;"></div>
      </section>

      <section>
        <h2 class="ink-title text-xl">三、精选名篇速览</h2>
        <div class="card-grid">
          ${SHISHUO_DATA.entries.slice(0, 6).map(e => `
            <div class="card" onclick="location.href='read.html#${e.id}'" style="cursor:pointer;">
              <div class="mb-2">
                <span class="badge badge-celadon">${esc(e.chapterName)}</span>
                ${renderVerdictBadge(e.verdict)}
              </div>
              <h3>${esc(e.title)}</h3>
              <p>${esc(e.text.slice(0, 72))}……</p>
              <div class="mt-3 text-xs" style="color: var(--celadon);">
                人物：${e.persons.map(esc).join(' · ')}
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    if (window.echarts) {
      const chart = echarts.init(document.getElementById('home-chapter-chart'));
      chart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 40, right: 20, top: 24, bottom: 70 },
        xAxis: {
          type: 'category',
          data: SHISHUO_DATA.chapters.map(c => c.name),
          axisLabel: { rotate: 45, fontSize: 11, color: '#3d484d' }
        },
        yAxis: { type: 'value', name: '则数' },
        series: [{
          name: '条目数',
          type: 'bar',
          data: SHISHUO_DATA.chapters.map(c => ({
            value: c.count,
            itemStyle: {
              color: c.volume === '上卷' ? '#1f4e5f' : (c.volume === '中卷' ? '#5c7a6b' : '#8b261d')
            }
          }))
        }]
      });
      window.addEventListener('resize', () => chart.resize());
    }

    const allMeipi = typeof WANGSHIMAO_CURATED !== 'undefined' ? WANGSHIMAO_CURATED : [];
    const meipiGrid = document.getElementById('meipi-grid');
    const meipiInput = document.getElementById('meipi-search');
    function renderMeipiList(q) {
      if (!meipiGrid) return;
      const list = q ? allMeipi.filter(w => w.text.includes(q) || String(w.page).includes(q)) : allMeipi.slice(0, 24);
      meipiGrid.innerHTML = list.map(w => `
        <div class="card">
          <div class="flex justify-between items-center mb-2">
            <span class="badge badge-celadon">王世懋眉批 #${w.id}</span>
            <span class="text-xs text-gray-500">原书第 ${w.page} 页</span>
          </div>
          <img src="${esc(w.file)}" loading="lazy" alt="第${w.page}页眉批原影" class="w-full mb-2 border rounded" style="max-height:110px; object-fit:contain; background:#fff; border-color:var(--border-wood);">
          <div class="font-bold text-sm leading-6" style="color: var(--seal-red);">「${esc(w.text)}」</div>
        </div>
      `).join('') + (!q && allMeipi.length > 24 ? `<div class="col-span-full text-center text-xs text-gray-500 py-2">当前默认展示前 24 条，输入关键词可即时检索全部 ${allMeipi.length} 条眉批。</div>` : '');
    }
    renderMeipiList('');
    if (meipiInput) {
      let composing = false, timer = null;
      const applyMeipi = () => renderMeipiList(meipiInput.value.trim());
      meipiInput.addEventListener('compositionstart', () => { composing = true; });
      meipiInput.addEventListener('compositionend', () => { composing = false; clearTimeout(timer); timer = setTimeout(applyMeipi, 180); });
      meipiInput.addEventListener('input', () => { if (composing) return; clearTimeout(timer); timer = setTimeout(applyMeipi, 180); });
    }
  }

  // ========== 2. 版本阅读 (read.html) — 全本 36 门 1,128 则 繁/简/白 + 批注勾选 ==========
  function renderRead(root) {
    let activeTab = 'reader';
    let chIdx = 0;
    let itemIdx = 0; // 当前选中则索引（只显示一篇）
    let query = '';

    // ===== 阅读分层开关（正文 / 注解 / 注释 十项，可叠加，localStorage 持久化）=====
    const LS_KEY = 'shishuo_read_layers_v2';
    const DEFAULT_LAYERS = {
      simp: true, trad: false, baihua: false, parallel: false,
      gloss: true, grammar: false,
      liu: false, liuBaihua: false, wang: false, yu: false, modern: false, appreciation: false,
    };
    const BODY_MODES = ['simp', 'trad', 'baihua', 'parallel'];
    // 正文四种模式互斥（单选），始终保持恰好一个为开；默认简体
    const normalizeBodyMode = (obj) => {
      const onModes = BODY_MODES.filter(m => obj[m] === true);
      BODY_MODES.forEach(m => { obj[m] = false; });
      // 历史存档若开了多个，取优先级 simp > trad > baihua > parallel；一个都没开也回落简体
      const pick = (onModes.length ? BODY_MODES.find(m => onModes.includes(m)) : null) || 'simp';
      obj[pick] = true;
    };
    let layers = Object.assign({}, DEFAULT_LAYERS);
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      Object.keys(DEFAULT_LAYERS).forEach(k => { if (typeof saved[k] === 'boolean') layers[k] = saved[k]; });
    } catch (e) {}
    normalizeBodyMode(layers);
    const saveLayers = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(layers)); } catch (e) {} };

    // ===== 字词注解：传统注本式（构建期字符级注点 → 原文数字上标 + 文下按号逐条释义）=====
    // 数据 data/shishuo-annotations.js：window.SHISHUO_ANNOTATIONS.notes[`门_则`]
    // 每条注点 { n, w(简体被注词), t(释义), cat, ss:[简起,简止], ts:[繁起,繁止]|null }
    function getAnnotations(chTitle, seq) {
      const bank = (window.SHISHUO_ANNOTATIONS && window.SHISHUO_ANNOTATIONS.notes) || {};
      return bank[`${chTitle}_${seq}`] || [];
    }
    const ANNO_CAT_LABEL = {
      person: '人物', place: '地名', office: '职官', thing: '名物',
      idiom: '典故', word: '字词', lex: '字词',
    };
    // 上标分两类：字词注解（anno-n · 朱砂红）／文言语法（grm-n · 青瓷蓝），可同时开启而互不覆盖。
    function glossSup(nt) {
      const hasCard = (typeof SHISHUO_GLOSS_ENTRIES !== 'undefined' && SHISHUO_GLOSS_ENTRIES[nt.w]);
      return hasCard
        ? '<sup class="anno-n has-card" data-note="' + esc(nt.w) + '" title="点击查看「' + esc(nt.w) + '」完整讲解">' + nt.n + '</sup>'
        : '<sup class="anno-n">' + nt.n + '</sup>';
    }
    // 收集某一形态原文上的全部上标标记（字词注解 + 文言语法）。form: 'simp' 用 ss，'trad' 用 ts。
    // 繁体锚点缺失（ts=null）者不显示上标，其释义仍列入清单（标注仅简体有上标）。
    function buildMarks(notes, grmPoints, form) {
      const key = form === 'trad' ? 'ts' : 'ss';
      const marks = [];
      (notes || []).forEach(nt => {
        const r = nt[key];
        if (r && r.length === 2) marks.push({ pos: r[1], seq: 0, html: glossSup(nt) }); // 上标落在词尾之后
      });
      (grmPoints || []).forEach(p => {
        const r = p[key];
        if (r && r.length === 2) marks.push({ pos: r[1], seq: 1, html: '<sup class="grm-n" title="' + esc(p.label) + '">' + p.n + '</sup>' });
      });
      return marks;
    }
    // 按标记位置在原文里插入数字上标（同一位置的多条按类型次序并排）
    function annotateText(text, marks) {
      if (!text) return '';
      marks.sort((a, b) => a.pos - b.pos || a.seq - b.seq);
      const chars = [...text];
      let out = '', mi = 0;
      for (let i = 0; i <= chars.length; i++) {
        while (mi < marks.length && marks[mi].pos === i) { out += marks[mi].html; mi++; }
        if (i < chars.length) out += esc(chars[i]);
      }
      return out;
    }
    const SENSE_MARKS = ['①', '②', '③', '④', '⑤', '⑥'];
    // 多义词注条：把「本篇所用义项」提到最前并高亮，其余义项另列
    function senseDefHtml(nt) {
      const raw = nt.t || '';
      if (!nt.sense) return esc(raw);
      const head = (raw.match(/【[^】]*】/) || [''])[0];
      const rest = raw.slice(head.length);
      const parts = [];
      let cur = null;
      for (const ch of rest) {
        const mi = SENSE_MARKS.indexOf(ch);
        if (mi >= 0) { if (cur) parts.push(cur); cur = { no: mi + 1, text: '' }; }
        else if (cur) cur.text += ch;
      }
      if (cur) parts.push(cur);
      for (const p of parts) p.text = p.text.replace(/^[；;]+|[；;]+$/g, '').trim();
      const idx = nt.sense.no - 1;
      const main = parts.find(p => p.no === nt.sense.no);
      const mainText = (main ? main.text : nt.sense.text).replace(/；/g, '');
      const others = parts.filter(p => p.no !== nt.sense.no && p.text);
      let html = esc(head) + '<span class="anno-sense"><b>本篇用' + SENSE_MARKS[idx] + '</b>：' + esc(mainText) + '</span>';
      if (others.length) html += '；<span class="anno-other">另：' + others.map(p => esc(SENSE_MARKS[p.no - 1] + p.text)).join('；') + '</span>';
      return html;
    }
    function renderAnnoBox(notes) {
      if (!notes || !notes.length) return '';
      const items = notes.map(nt => {
        const label = ANNO_CAT_LABEL[nt.cat] ? '<span class="anno-tag">' + ANNO_CAT_LABEL[nt.cat] + '</span>' : '';
        return '<li><span class="anno-no">' + nt.n + '</span><b class="anno-term">' + esc(nt.w) + '</b>' + label + '<span class="anno-def">' + senseDefHtml(nt) + '</span></li>';
      }).join('');
      return '<div class="anno-box"><div class="anno-box-h">字词注解</div><ol class="anno-list">' + items + '</ol></div>';
    }

    function renderBaihuaHint(tokens) {
      const parts = tokens.filter(t => t.func && t.baihua).map(t => {
        const w = t.w;
        const wTrad = window.SHISHUO_TO_TRAD ? SHISHUO_TO_TRAD(w) : w;
        const bh = t.baihua || '（无实义）';
        const fnTag = (t.func || '').split('·')[0];
        return `<span class="bh-ph"><b>${esc(wTrad)}</b><sub>${esc(fnTag)}</sub> → <b class="bh-bai">${esc(bh)}</b></span>`;
      });
      if (!parts.length) return '';
      return `<div class="bh-particle-hint">${parts.join('')}</div>`;
    }

    // ===== 文言语法层（人工精编规则：特殊句式 + 词类活用 + 虚词功能归纳）=====
    // 数据 data/shishuo-grammar.js：window.SHISHUO_GRAMMAR[`门_则`]
    //   { points:[{ n, kind, label, tip, mark, s(原句), ss:[简起,简止], ts:[繁起,繁止]|null }],
    //     particles:[{ w, py, pos, def }] }
    function getGrammar(chTitle, seq) {
      return (window.SHISHUO_GRAMMAR || {})[`${chTitle}_${seq}`] || null;
    }
    // 虚词功能条：多义虚词标出「本篇」所用义项（判定不可靠者只列义项）
    function grmParticle(x) {
      let fn;
      if (x.senses && x.sense && x.sense.nos && x.sense.nos.length) {
        const cur = x.sense.nos;
        fn = x.senses.map(s => {
          const body = SENSE_MARKS[s.no - 1] + esc(s.text);
          return cur.includes(s.no) ? '<b class="grm-cur">' + body + '（本篇）</b>' : body;
        }).join('；');
      } else {
        fn = esc(x.def);
      }
      return '<span class="grm-par"><b>' + esc(x.w) + '</b><span class="grm-py">' + esc(x.py) +
        '</span><span class="grm-pos">' + esc(x.pos) + '</span><span class="grm-fn">' + fn + '</span></span>';
    }
    function renderGrammarBlock(chTitle, seq) {
      const GM = getGrammar(chTitle, seq);
      const head = `<div class="layer-h">文言语法 · 特殊句式与词类活用</div>`;
      if (!GM) {
        return `<div class="layer-block layer-grammar">${head}<div class="layer-empty">本则语法数据未收录。</div></div>`;
      }
      const pts = GM.points || [];
      const pars = GM.particles || [];
      let html = `<div class="layer-block layer-grammar">${head}`;
      if (pts.length) {
        html += '<ol class="grm-list">' + pts.map(p =>
          `<li><span class="grm-no">${p.n}</span><span class="grm-kind">${esc(p.kind)}</span><b class="grm-term">${esc(p.label)}</b>` +
          `<div class="grm-tip">${esc(p.tip)}</div>` +
          `<div class="grm-orig">原句：${esc(p.s)}</div></li>`
        ).join('') + '</ol>';
      } else {
        html += '<div class="layer-empty-inline">本则未检出特殊句式或词类活用——文言文中并非每句都有特殊语法，属正常现象。</div>';
      }
      if (pars.length) {
        html += '<div class="grm-par-h">本则虚词功能速查</div><div class="grm-par-row">' +
          pars.map(grmParticle).join('') +
          '</div>';
      }
      if (layers.baihua) {
        html += '<div class="layer-empty">当前正文为「白话」，原文数字上标仅在「简体／繁体／简白对照」下显示。</div>';
      }
      html += '</div>';
      return html;
    }

    // ===== 王世懋眉批层（原书为页码级天头批语，未逐则标注）=====
    function renderWangBlock(chTitle, seq) {
      return `<div class="layer-block layer-wang">
        <div class="layer-h">王世懋眉批（明万历九年乔懋敬刊本 · 天头批语）</div>
        <div class="layer-empty">原书天头批语共 149 条，按古本 PDF 页码著录，原书未逐则标注门·则，故本则无条目级批语。全部眉批原影与文字见「学术研究」页。</div>
        <a class="layer-link" href="research.html">→ 打开王世懋 149 条眉批全集 ↗</a>
      </div>`;
    }

    // ===== 余嘉锡笺疏层（分层考辨：① 版本校勘（校文） ② 笺疏考辨（条内按各家/余嘉锡案分层））=====
    function renderYuBlock(chTitle, seq) {
      const Y = window.SHISHUO_YUJIASHU;
      const head = `<div class="layer-h">余嘉锡《世说新语笺疏》分层考辨</div>`;
      if (!Y || !Y.data) {
        return `<div class="layer-block layer-yu">${head}<div class="layer-empty">余嘉锡笺疏分层考辨数据未加载。</div></div>`;
      }
      const rec = Y.data[`${chTitle}_${seq}`];
      if (!rec) {
        const m = Y._meta || {};
        return `<div class="layer-block layer-yu">${head}
          <div class="layer-empty">本则余嘉锡未出校笺（原书此条无校文、亦无按语）。全书 1130 则中，笺疏考辨覆盖 ${m.with_jianshu || 0} 则、版本校文覆盖 ${m.with_xiaowen || 0} 则。</div>
        </div>`;
      }
      let html = `<div class="layer-block layer-yu">${head}`;
      html += `<div class="jy-src">据余嘉锡撰、周祖谟等整理《世说新语笺疏》逐条校录　——　本则 校文 ${rec.xw.length} 条 / 笺疏 ${rec.js.length} 条</div>`;
      if (rec.xw && rec.xw.length) {
        html += `<div class="jy-sub">① 版本校勘（校文）</div><ul class="jy-xw">`
          + rec.xw.map(x => `<li>${esc(x)}</li>`).join('') + `</ul>`;
      }
      if (rec.js && rec.js.length) {
        html += `<div class="jy-sub">② 笺疏考辨</div><ol class="jy-list">`;
        html += rec.js.map(it => {
          const parts = (it.parts || []).map(p => {
            const who = p.label || '';
            const badge = who
              ? `<span class="jy-who${who === '嘉锡案' ? ' jy-who-own' : ''}">${esc(who === '嘉锡案' ? '余嘉锡案' : who)}</span>`
              : '';
            return `<div class="jy-part">${badge}<span class="jy-txt">${esc(p.text)}</span></div>`;
          }).join('');
          return `<li class="jy-item"><span class="jy-no">${it.no ? '〔' + esc(it.no) + '〕' : '·'}</span><div class="jy-parts">${parts}</div></li>`;
        }).join('');
        html += `</ol>`;
      }
      html += `<div class="jy-note">校录说明：条前〔一〕〔二〕为原书校笺序号，对应正文注点；缺字、生僻字处源本以 ? □ 等符号呈现，兹照录未改。</div>`;
      html += `</div>`;
      return html;
    }

    // ===== 现代学者研究层（刘勃《世说俗谈》篇目观点索引）=====
    function renderModernBlock(chTitle, seq) {
      const M = window.SHISHUO_MODERN;
      const head = `<div class="layer-h">现代学者研究 · 刘勃《世说俗谈》</div>`;
      if (!M) {
        return `<div class="layer-block layer-modern">${head}<div class="layer-empty">现代学者研究数据未加载。</div></div>`;
      }
      const hit = M.byEntry && M.byEntry[`${chTitle}_${seq}`];
      const essay = hit ? M.essays.find(e => e.id === hit.eid) : null;
      if (essay) {
        // 刘勃《世说俗谈》该篇原文节选（现代学者详细论述）
        const X = window.SHISHUO_MODERN_EXCERPTS;
        const xr = X && X.excerpts ? X.excerpts.find(e => e.eid === essay.id) : null;
        const excerptBox = xr && xr.paras && xr.paras.length
          ? `<div class="modern-excerpt mt-3">
              <details class="modern-fig-details" open>
                <summary class="modern-fig-summary">📖 刘勃《世说俗谈》原文节选<span class="excerpt-badge">第 ${essay.id} 篇</span><span class="excerpt-book">${esc(essayTitle(xr.title))} · ${xr.paras.length} 段 ${xr.paras.join('').length} 字</span></summary>
                <div class="modern-excerpt-body">
                  ${xr.paras.map(p => `<p class="modern-excerpt-p">${esc(p)}</p>`).join('')}
                  <div class="modern-excerpt-src">— 节选自刘勃《世说俗谈》第 ${essay.id} 篇${esc(essayTitle(xr.title))}（浙江文艺出版社，2023）</div>
                </div>
              </details>
            </div>`
          : '';
        return `<div class="layer-block layer-modern">${head}
          <div class="modern-ref">${esc(M.meta.source)} · 第 ${essay.id === 0 ? '序' : essay.id} 篇${esc(essayTitle(essay.title))}</div>
          <div class="modern-row"><span class="modern-k">中心人物</span><span class="modern-v">${esc(essay.figure)}</span></div>
          <div class="modern-row"><span class="modern-k">所属单元</span><span class="modern-v">${esc(essay.part)}</span></div>
          <div class="modern-gist"><span class="modern-gist-label">【刘勃论点】</span>${esc(essay.gist)}</div>
          ${excerptBox}
          <div class="modern-tip">本站据其论点撰述一句概括（非原书引录）；下方为刘勃原书关于该主人公的详细论述节选，可展开查看。篇目相关的人物关系图谱与生卒双轨时间轴已移入「专题深研」页。</div>
          <a class="layer-link" href="topics.html#figures">→ 查看本篇相关人物图谱与生卒时间轴 ↗</a>
        </div>`;
      }
      return `<div class="layer-block layer-modern">${head}
        <div class="layer-empty">本则暂未见于此书的逐条讨论。该书为现代学者的《世说》散论，共 35 篇（序＋34 篇人物论），约对应 ${M.meta.coveredEntries} 则条目，未覆盖全书。全部篇目与所引现代学者见「学术研究」页。</div>
        <a class="layer-link" href="research.html#modern">→ 打开「现代学者研究」总览 ↗</a>
      </div>`;
    }

    // ===== 刘勃批注层图谱/时间轴初始化（read 每次注入后调用；折叠 details 展开后再调用）=====
    function initModernFigures() {
      document.querySelectorAll('.modern-fig-chart').forEach(box => {
        const f = (box.dataset.focus || '').split('|').filter(Boolean);
        // 容器位于折叠 details 内且未展开时跳过（宽为 0，等 toggle 后再 init）
        const d = box.closest('details');
        if (d && !d.open) return;
        if (!window.SHISHUO_PERSONS || !window.echarts) return;
        const inst = echarts.getInstanceByDom(box);
        if (inst) inst.dispose();
        renderPersonGraph(box, window.SHISHUO_PERSONS, { focus: f });
      });
      document.querySelectorAll('.modern-fig-tl').forEach(box => {
        const f = (box.dataset.focus || '').split('|').filter(Boolean);
        const d = box.closest('details');
        if (d && !d.open) return;
        if (!window.SHISHUO_DATES) return;
        renderPersonTimeline(box, window.SHISHUO_DATES, { focus: f });
      });
    }

    // ===== 正文区（四种模式互斥单选；字词注解在 简体/繁体/简白对照 的原文上生效，白话不标）=====
    function bodyBlocks(chTitle, item) {
      const notes = layers.gloss ? getAnnotations(chTitle, item.seq) : [];
      const useAnno = layers.gloss && notes.length > 0; // 「字词注解」开关 且 本则确有注点
      const gm = getGrammar(chTitle, item.seq);
      const grmPts = (layers.grammar && gm) ? (gm.points || []) : []; // 「文言语法」开关 且 本则有语法点
      const annoBox = useAnno ? renderAnnoBox(notes) : '';

      // 三种原文形态：返回带（或不带）数字上标的原文 HTML（字词注解与文言语法各自成一套上标）
      const simpText = item.simp || '';
      const tradText = item.trad || (window.SHISHUO_TO_TRAD ? SHISHUO_TO_TRAD(item.simp) : item.simp) || '';
      const useMarks = useAnno || grmPts.length > 0;
      const simpHtml = '<div class="anno-text">' + (useMarks ? annotateText(simpText, buildMarks(notes, grmPts, 'simp')) : esc(simpText)) + '</div>';
      const tradHtml = '<div class="anno-text">' + (useMarks ? annotateText(tradText, buildMarks(notes, grmPts, 'trad')) : esc(tradText)) + '</div>';

      if (layers.parallel) {
        const simpCol = '<div class="p-3 rounded text-sm leading-7" style="background:#fbf8f0; border-left:3px solid var(--celadon);">' +
          '<div class="text-xs font-bold mb-1" style="color:var(--celadon);">简体原文</div>' + simpHtml + annoBox + '</div>';
        const baihuaCol = '<div class="p-3 rounded text-sm leading-7" style="background:#fcf7f6; border-left:3px solid var(--seal-red);">' +
          '<div class="text-xs font-bold mb-1" style="color:var(--seal-red);">现代白话</div>' +
          (item.baihua ? esc(item.baihua) : '<span class="text-xs text-gray-400">待补全白话精译</span>') + '</div>';
        return '<div class="grid grid-cols-1 md:grid-cols-2 gap-3 my-2">' + simpCol + baihuaCol + '</div>';
      }

      const blocks = [];
      if (layers.simp) {
        blocks.push('<div class="p-3 rounded text-sm leading-7" style="background:#fbf8f0; border-left:3px solid var(--celadon);">' +
          '<div class="text-xs font-bold mb-1" style="color:var(--celadon);">简体原文</div>' + simpHtml + annoBox + '</div>');
      }
      if (layers.trad) {
        blocks.push('<div class="p-3 rounded text-sm leading-7" style="background:#f5f1e6; border-left:3px solid var(--border-wood);">' +
          '<div class="text-xs font-bold mb-1" style="color:#6e5a44;">繁體原文</div>' + tradHtml + annoBox + '</div>');
      }
      if (layers.baihua) {
        blocks.push('<div class="p-3 rounded text-sm leading-7" style="background:#fcf7f6; border-left:3px solid var(--seal-red);">' +
          '<div class="text-xs font-bold mb-1" style="color:var(--seal-red);">现代白话译文</div>' +
          (item.baihua ? esc(item.baihua) : '<span class="text-xs text-gray-400">待补全白话精译</span>') + '</div>');
      }
      if (!blocks.length) {
        blocks.push('<div class="text-xs text-gray-500 py-2">请至少在「正文」组开启「简体 / 繁体 / 白话 / 简白对照」中的一项。</div>');
      }
      return '<div class="space-y-3 my-2">' + blocks.join('') + '</div>';
    }

    function renderItemCard(chTitle, item) {
      let bodyHtml = bodyBlocks(chTitle, item);

      // 字词注解依附原文（数字上标 + 文下注条）；正文为「白话」时无原文可附，给出提示。
      if (layers.gloss && layers.baihua) {
        bodyHtml += `<div class="layer-block layer-gloss"><div class="layer-h">字词注解</div><div class="layer-empty">字词注解以数字上标附在原文之后，当前正文为「白话」，故不标注。切换到「简体 / 繁体 / 简白对照」即可在原文看到数字上标，并在文下按号查看逐条释义。</div></div>`;
      }
      if (layers.grammar) {
        bodyHtml += renderGrammarBlock(chTitle, item.seq);
      }

      // 注释层
      const liuHtml = (layers.liu) ? (item.anno
        ? `<div class="layer-block layer-liu"><div class="layer-h">刘孝标注 · 原批注</div><div class="entry-anno">${esc(item.anno)}</div></div>`
        : `<div class="layer-block layer-liu"><div class="layer-h">刘孝标注 · 原批注</div><div class="layer-empty">本则原书无刘孝标注文。</div></div>`) : '';
      const annoBaihua = (window.SHISHUO_ANNO_BAIHUA && window.SHISHUO_ANNO_BAIHUA[`${chTitle}_${item.seq}`]) || item.annoBaihua;
      const annoBhHtml = (layers.liuBaihua) ? (annoBaihua
        ? `<div class="layer-block layer-liubh"><div class="layer-h">刘孝标注 · 白话版</div><div class="p-2.5 rounded text-xs leading-6" style="background:#eef5f6; border-left:3px solid var(--celadon); color:#2c4a52;">${esc(annoBaihua)}</div></div>`
        : `<div class="layer-block layer-liubh"><div class="layer-h">刘孝标注 · 白话版</div><div class="layer-empty">本则刘注白话导读暂未补全。</div></div>`) : '';
      const wangHtml = layers.wang ? renderWangBlock(chTitle, item.seq) : '';
      const yuHtml = layers.yu ? renderYuBlock(chTitle, item.seq) : '';
      const modernHtml = layers.modern ? renderModernBlock(chTitle, item.seq) : '';
      const appHtml = (layers.appreciation && item.appreciation) ? `<div class="text-xs leading-6 mt-2 text-gray-600"><strong>【赏析与史实考辨】</strong>${esc(item.appreciation)} ${item.verdictNote ? `（${esc(item.verdictNote)}）` : ''}</div>` : '';

      // 研究层：历代注疏与后世研究（刘注 / 刘注白话 / 王世懋眉批 / 余嘉锡笺疏 / 现代学者 / 赏析考辨）
      const researchItems = [liuHtml, annoBhHtml, wangHtml, yuHtml, modernHtml, appHtml].filter(Boolean);
      const researchDeck = researchItems.length
        ? `<div class="research-deck"><div class="research-deck-h">研究层 · 历代注疏与后世研究</div>${researchItems.join('')}</div>`
        : '';

      return `
        <article class="pb-4 border-b border-gray-200">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="badge badge-celadon">《${esc(chTitle)}》第 ${item.seq} 则</span>
              ${item.verdict ? renderVerdictBadge(item.verdict) : ''}
              ${(item.idioms || []).map(id => `<span class="badge badge-seal">典故：${esc(id)}</span>`).join('')}
            </div>
          </div>
          ${bodyHtml}
          ${researchDeck}
        </article>
      `;
    }

    // 分层开关按钮组（正文 / 学习层·面向中小学生 / 研究层·面向研究者）
    function layerSwitchHtml() {
      const group = (title, items, cls) => `
        <div class="layer-group ${cls || ''}">
          ${title ? `<span class="layer-group-title">${title}</span>` : ''}
          ${items.map(([k, label]) => `<button class="layer-btn ${layers[k] ? 'on' : ''}" data-layer="${k}">${label}</button>`).join('')}
        </div>`;
      return `
        <div class="layer-bar">
          <div class="layer-row layer-row-read">
            <span class="layer-row-tag">正文（单选）</span>
            ${group('', [['simp', '简体'], ['trad', '繁体'], ['baihua', '白话'], ['parallel', '简白对照']])}
          </div>
          <div class="layer-row layer-row-study">
            <span class="layer-row-tag">学习层 · 面向中小学生</span>
            ${group('', [['gloss', '字词注解'], ['grammar', '文言语法']])}
          </div>
          <div class="layer-row layer-row-research">
            <span class="layer-row-tag">研究层 · 面向研究者</span>
            ${group('', [['liu', '刘孝标注'], ['liuBaihua', '刘注白话'], ['wang', '王世懋眉批'], ['yu', '余嘉锡笺疏'], ['modern', '现代学者研究'], ['appreciation', '赏析考辨']])}
          </div>
        </div>`;
    }

    function draw() {
      const chapters = (typeof SHISHUO_UNIFIED !== 'undefined') ? SHISHUO_UNIFIED : [];
      const totalCount = chapters.reduce((s, c) => s + c.count, 0);

      root.innerHTML = `
        <div class="subtabs">
          <button class="subtab ${activeTab === 'reader' ? 'active' : ''}" data-tab="reader">📖 全本阅读器（36门 · ${totalCount}则 · 繁/简/白）</button>
          <button class="subtab ${activeTab === 'chapters' ? 'active' : ''}" data-tab="chapters">📑 三十六门完整目录</button>
          <button class="subtab ${activeTab === 'editions' ? 'active' : ''}" data-tab="editions">📚 历代版本源流</button>
        </div>
        <div id="read-body"></div>
      `;

      root.querySelectorAll('.subtab').forEach(btn => {
        btn.onclick = () => { activeTab = btn.dataset.tab; draw(); };
      });

      const body = document.getElementById('read-body');
      if (activeTab === 'reader') {
        // 关键词高亮（转义后再包 <mark>，避免 XSS 与样式问题）
        function hlSnippet(text, q) {
          const s = (text || '').replace(/\s+/g, '');
          if (!s) return '';
          const i = s.indexOf(q);
          let seg;
          if (i >= 0) { const st = Math.max(0, i - 16); seg = (st > 0 ? '…' : '') + s.slice(st, i + q.length + 22) + (i + q.length + 22 < s.length ? '…' : ''); }
          else seg = s.slice(0, 40) + (s.length > 40 ? '…' : '');
          const safe = esc(seg);
          if (i >= 0) { const qq = esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); try { return safe.replace(new RegExp(qq, 'g'), '<mark class="search-hl">$&</mark>'); } catch (e) { return safe; } }
          return safe;
        }
        // 轻量搜索结果行：只显示门·则 + 命中片段 + 跳转按钮，不渲染完整分层卡（大幅提速）
        function renderSearchRow(hit, ci, ii) {
          const src = hit.item.simp || hit.item.baihua || '';
          return '<div class="search-row">' +
            '<div class="search-row-head"><span class="search-row-cite">《' + esc(hit.chTitle) + '》第 ' + (ii + 1) + ' 则</span>' +
            '<button class="btn search-go" data-goto="' + ci + '_' + ii + '" style="padding:2px 10px;font-size:12px;">查看全文 →</button></div>' +
            '<div class="search-row-snip">' + hlSnippet(src, query) + '</div>' +
          '</div>';
        }
        // 全书匹配：预拼接检索域（每则只拼一次，循环外不重复相加），命中返回 {ci,ii,chTitle,item}
        function searchHits(q) {
          if (!q) return [];
          const out = [];
          chapters.forEach((ch, ci) => {
            ch.items.forEach((it, ii) => {
              const hay = (it.simp || '') + '\u0001' + (it.trad || '') + '\u0001' + (it.anno || '') + '\u0001' + (it.baihua || '');
              if (hay.indexOf(q) >= 0) out.push({ ci, ii, chTitle: ch.title, item: it });
            });
          });
          return out;
        }

        const renderList = () => {
        if (query) {
          const hits = searchHits(query);
          const shown = hits.slice(0, 80);
          return `
            <div class="ancient-box">
              <div class="text-sm text-gray-600 mb-2">全书检索“<strong>${esc(query)}</strong>”：共命中 <strong>${hits.length}</strong> 则${hits.length > 80 ? '，先显示前 80 则，可加长关键词缩小范围' : ''}。点击「查看全文」进入该则。</div>
              <div class="search-row-list">${shown.map(h => renderSearchRow(h, h.ci, h.ii)).join('') || '<div class="text-gray-500">未找到匹配条目。</div>'}</div>
            </div>
          `;
        } else if (chapters[chIdx]) {
          const cur = chapters[chIdx];
          const it = cur.items[itemIdx];
          const prevIt = itemIdx > 0 ? cur.items[itemIdx - 1] : null;
          const nextIt = itemIdx < cur.items.length - 1 ? cur.items[itemIdx + 1] : null;
          return `
            <div class="ancient-box">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 class="ink-title text-xl" style="margin-bottom:0;">《${esc(cur.title)}》（${esc(cur.tradTitle)}）· 共 ${cur.count} 则</h2>
                <div class="flex items-center gap-2 text-sm">
                  <button class="btn ${prevIt ? '' : 'opacity-40 pointer-events-none'}" data-nav="prev" style="padding:4px 12px;">← 上一篇</button>
                  <span class="text-xs text-gray-600 font-bold">第 <b style="color:var(--celadon);">${itemIdx + 1}</b> / ${cur.count} 则</span>
                  <button class="btn ${nextIt ? '' : 'opacity-40 pointer-events-none'}" data-nav="next" style="padding:4px 12px;">下一篇 →</button>
                </div>
              </div>
              <div class="space-y-4">${it ? renderItemCard(cur.title, it) : '<div class="text-gray-500">未找到条目。</div>'}</div>
            </div>
          `;
        }
          return '';
        };

        body.innerHTML = `
          <div class="ancient-box mb-4">
            ${layerSwitchHtml()}
            <div class="flex flex-wrap items-center justify-between gap-3 mb-3 mt-2">
              <input id="unified-search" value="${esc(query)}" placeholder="全书 ${totalCount} 则实时检索（正文/刘注/白话）……"
                class="px-3 py-1.5 border rounded text-sm" style="min-width:260px; border-color:var(--border-wood); background:var(--card-bg);">
              <a href="research.html" class="underline text-xs" style="color:var(--seal-red);">查看明代王世懋 149 条眉批全集 ↗</a>
            </div>
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <span class="text-xs font-bold text-gray-600">全书书目：</span>
              <select id="unified-catalog" class="px-2 py-1.5 border rounded text-sm" style="border-color:var(--border-wood); background:var(--card-bg); max-width:420px;">
                <option value="">— 选择门·则，直接跳转 —</option>
                ${chapters.map((c, ci) => `<optgroup label="《${esc(c.title)}》 · ${c.count} 则">${c.items.map((it, ii) => `<option value="${ci}_${ii}">${esc(c.title)} · 第${ii+1}则${it.simp ? '：' + esc(it.simp.slice(0, 22)) : ''}${it.simp && it.simp.length > 22 ? '…' : ''}</option>`).join('')}</optgroup>`).join('')}
              </select>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${chapters.map((c, idx) => `
                <button class="btn ${!query && chIdx === idx ? 'active' : ''}" style="padding:3px 9px; font-size:12px;" data-chidx="${idx}">${esc(c.title)}(${c.count})</button>
              `).join('')}
            </div>
          </div>
          <div id="unified-results">${renderList()}</div>
        `;

        body.querySelectorAll('[data-layer]').forEach(b => { b.onclick = () => {
          const k = b.dataset.layer;
          if (BODY_MODES.includes(k)) {
            // 正文四模式互斥单选：点谁开谁，其余关闭；点当前已选项保持选中（不允许全部关闭）
            BODY_MODES.forEach(m => { layers[m] = (m === k); });
          } else {
            layers[k] = !layers[k];
          }
          saveLayers();
          draw();
        }; });
        body.querySelectorAll('[data-chidx]').forEach(b => { b.onclick = () => { query = ''; chIdx = Number(b.dataset.chidx); itemIdx = 0; draw(); }; });
        const cat = document.getElementById('unified-catalog');
        if (cat) cat.onchange = (e) => {
          const [ci, ii] = (e.target.value || '').split('_').map(Number);
          if (!Number.isFinite(ci) || !Number.isFinite(ii)) return;
          query = ''; chIdx = ci; itemIdx = ii; draw();
        };
        const bindNav = (scope) => { scope.querySelectorAll('[data-nav]').forEach(b => { b.onclick = () => {
          const cur = chapters[chIdx];
          if (!cur) return;
          if (b.dataset.nav === 'prev' && itemIdx > 0) itemIdx--;
          else if (b.dataset.nav === 'next' && itemIdx < cur.items.length - 1) itemIdx++;
          draw();
        }; }); };
        bindNav(body);
        const inp = document.getElementById('unified-search');
        if (inp) {
          let composing = false, timer = null;
          const applyQuery = () => {
            query = inp.value.trim();
            const box = document.getElementById('unified-results');
            if (!box) return;
            if (!query) { chIdx = (Number.isFinite(chIdx) ? chIdx : 0); box.innerHTML = renderList(); bindNav(box); return; }
            box.innerHTML = renderList(); bindNav(box); bindSearchGo(box);
          };
          // 中文输入法组词期间不检索；停顿 280ms 后才触发，避免每敲一个拼音字母就搜索
          const scheduleSearch = () => { if (composing) return; clearTimeout(timer); timer = setTimeout(applyQuery, 280); };
          inp.addEventListener('compositionstart', () => { composing = true; clearTimeout(timer); });
          inp.addEventListener('compositionend', () => { composing = false; scheduleSearch(); });
          inp.addEventListener('input', scheduleSearch);
          inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { clearTimeout(timer); if (!composing) applyQuery(); } });
        }
        // 搜索结果「查看全文」：跳到该则并恢复完整阅读卡
        const bindSearchGo = (scope) => { scope.querySelectorAll('[data-goto]').forEach(b => { b.onclick = () => {
          const [ci, ii] = (b.dataset.goto || '').split('_').map(Number);
          if (!Number.isFinite(ci) || !Number.isFinite(ii)) return;
          query = ''; chIdx = ci; itemIdx = ii; draw();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }; }); };
        bindSearchGo(body);
        // 刘勃批注层图谱/时间轴：展开 details 时初始化（折叠时容器宽为 0，需展开后再 render）
        initModernFigures();
        body.querySelectorAll('details.modern-fig-details').forEach(d => {
          d.addEventListener('toggle', () => { if (d.open) initModernFigures(); });
        });
      } else if (activeTab === 'chapters') {
        body.innerHTML = `
          <div class="ancient-box overflow-x-auto">
            <h2 class="ink-title text-lg">《世说新语》上中下三卷 · 三十六门全目</h2>
            <table class="data-table">
              <thead>
                <tr><th>序号</th><th>卷次</th><th>门类</th><th>则数</th><th>核心主旨</th><th>代表名篇</th><th>代表人物</th></tr>
              </thead>
              <tbody>
                ${SHISHUO_DATA.chapters.map(c => `
                  <tr>
                    <td>${c.id}</td>
                    <td><span class="badge badge-default">${esc(c.volume)}</span></td>
                    <td class="font-bold" style="color: var(--celadon);">${esc(c.name)}</td>
                    <td>${c.count}</td>
                    <td>${esc(c.theme)}</td>
                    <td>${esc(c.representative)}</td>
                    <td>${c.keyPersons.map(esc).join('、')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      } else {
        body.innerHTML = `
          <div class="ancient-box mb-4">
            <h2 class="ink-title text-lg">《世说新语》历代重要版本源流</h2>
            <p class="text-sm text-gray-600 mb-3">
              参考版本考证文献：
              <a href="https://mp.weixin.qq.com/s?__biz=MjM5Mzc0Njk1MA==&mid=206196621&idx=3&sn=2acb18a639a6b220d186ced5200147aa&chksm=2f2cb6e4185b3ff2e511fea74d536f6224208d0ab63a739ff557998ce2e966f1be89de91890e&scene=27"
                 target="_blank" rel="noopener" style="color: var(--celadon); text-decoration: underline;">
                《世说新语》版本源流专题介绍 ↗
              </a>
            </p>
            <div class="card-grid">
              ${SHISHUO_DATA.editions.map(ed => `
                <div class="card">
                  <div class="flex justify-between items-center mb-2">
                    <span class="badge badge-celadon">${esc(ed.dynasty)}</span>
                    <span class="text-xs text-gray-500">公元 ${ed.year} 年</span>
                  </div>
                  <h3>${esc(ed.name)}</h3>
                  <div class="text-xs text-gray-600 mb-2">编校：${esc(ed.editor)}</div>
                  <p>${esc(ed.description)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }
    }
    draw();
  }

  // ========== 3. 本体图谱 (graph.html) ==========
  function renderGraph(root) {
    let tab = 'network';
    let keyword = '';

    function draw() {
      root.innerHTML = `
        <div class="subtabs">
          <button class="subtab ${tab === 'network' ? 'active' : ''}" data-tab="network">🕸️ 名士关系力导向图</button>
          <button class="subtab ${tab === 'freq' ? 'active' : ''}" data-tab="freq">📊 全本人物出场统计</button>
          <button class="subtab ${tab === 'persons' ? 'active' : ''}" data-tab="persons">👤 魏晋名士 (${SHISHUO_DATA.persons.length})</button>
          <button class="subtab ${tab === 'clans' ? 'active' : ''}" data-tab="clans">🏯 门阀士族 (${SHISHUO_DATA.clans.length})</button>
          <button class="subtab ${tab === 'places' ? 'active' : ''}" data-tab="places">🗺️ 地理空间 (${SHISHUO_DATA.places.length})</button>
          <button class="subtab ${tab === 'idioms' ? 'active' : ''}" data-tab="idioms">💬 典故成语 (${SHISHUO_DATA.idioms.length})</button>
          <button class="subtab ${tab === 'artifacts' ? 'active' : ''}" data-tab="artifacts">🏺 魏晋名物 (${SHISHUO_DATA.artifacts.length})</button>
        </div>
        <div id="graph-body"></div>
      `;
      root.querySelectorAll('.subtab').forEach(b => {
        b.onclick = () => { tab = b.dataset.tab; draw(); };
      });

      const body = document.getElementById('graph-body');
      if (tab === 'network') {
        body.innerHTML = `
          <div class="ancient-box">
            <h2 class="ink-title text-lg">魏晋名士交游、宗族与清谈关系网络</h2>
            <p class="text-xs text-gray-600 mb-3">支持拖拽节点、缩放画布；悬停查看人物门阀与关系类型。</p>
            <div id="person-network" style="width: 100%; height: 540px;"></div>
          </div>
        `;
        if (window.echarts) {
          const chart = echarts.init(document.getElementById('person-network'));
          const groups = [...new Set(SHISHUO_DATA.persons.map(p => p.group))];
          const nodes = SHISHUO_DATA.persons.map(p => ({
            name: p.name,
            category: groups.indexOf(p.group),
            symbolSize: ['王导', '谢安', '王羲之', '嵇康', '阮籍'].includes(p.name) ? 46 : 34,
            value: `${p.era} · ${p.clan} · ${p.appraisal}`
          }));
          const links = SHISHUO_DATA.relations.map(r => ({
            source: r.source,
            target: r.target,
            label: { show: true, formatter: r.label, fontSize: 10, color: '#666' },
            lineStyle: { curveness: 0.15 }
          }));
          chart.setOption({
            tooltip: {
              formatter: (params) => params.dataType === 'node'
                ? `<strong>${params.name}</strong><br/>${params.value}`
                : `${params.data.source} — ${params.data.target}`
            },
            legend: [{ data: groups, top: 0 }],
            series: [{
              type: 'graph',
              layout: 'force',
              roam: true,
              draggable: true,
              label: { show: true, position: 'inside', color: '#fff', fontSize: 12 },
              categories: groups.map(g => ({ name: g })),
              data: nodes,
              links: links,
              force: { repulsion: 420, edgeLength: [90, 160] },
              color: ['#1f4e5f', '#8b261d', '#5c7a6b', '#8c6200', '#4a5568', '#7b4b94']
            }]
          });
          window.addEventListener('resize', () => chart.resize());
        }
      } else if (tab === 'freq') {
        const cs = typeof SHISHUO_CORPUS_STATS !== 'undefined' ? SHISHUO_CORPUS_STATS : null;
        body.innerHTML = `
          <div class="ancient-box">
            <h2 class="ink-title text-lg">全本 1,128 则语料核心人物出场频次（含字号/官称归并）</h2>
            <div id="person-freq-chart" style="width: 100%; height: 420px;"></div>
          </div>
        `;
        if (cs && window.echarts) {
          const top20 = cs.topPersons.slice(0, 20);
          const chart = echarts.init(document.getElementById('person-freq-chart'));
          chart.setOption({
            tooltip: { trigger: 'axis' },
            grid: { left: 45, right: 20, top: 24, bottom: 60 },
            xAxis: { type: 'category', data: top20.map(p => p.name), axisLabel: { rotate: 35, fontSize: 12 } },
            yAxis: { type: 'value', name: '出场则数' },
            series: [{
              name: '出场则数',
              type: 'bar',
              data: top20.map(p => p.count),
              itemStyle: { color: '#8b261d' }
            }]
          });
          window.addEventListener('resize', () => chart.resize());
        }
      } else if (tab === 'persons') {
        const list = SHISHUO_DATA.persons.filter(p => !keyword || (p.name + p.clan + p.group + p.bio).includes(keyword));
        body.innerHTML = `
          <div class="mb-4">
            <input id="search-person" value="${esc(keyword)}" placeholder="检索名士姓名、门阀、群体或事迹……"
              class="w-full max-w-md px-3 py-2 border rounded" style="border-color: var(--border-wood); background: var(--card-bg);">
          </div>
          <div class="card-grid">
            ${list.map(p => `
              <div class="card">
                <div class="flex justify-between items-center mb-1">
                  <span class="badge badge-celadon">${esc(p.era)}</span>
                  <span class="badge badge-default">${esc(p.clan)}</span>
                </div>
                <h3>${esc(p.name)} <span class="text-sm font-normal text-gray-500">字${esc(p.courtesy)} (${esc(p.lifespan)})</span></h3>
                <div class="text-xs mb-2" style="color: var(--seal-red);">品藻：${esc(p.appraisal)}</div>
                <p>${esc(p.bio)}</p>
              </div>
            `).join('')}
          </div>
        `;
        const inp = document.getElementById('search-person');
        if (inp) {
          let composing = false, timer = null;
          const applyPerson = () => {
            keyword = inp.value.trim();
            draw();
            const el = document.getElementById('search-person');
            if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} }
          };
          inp.addEventListener('compositionstart', () => { composing = true; });
          inp.addEventListener('compositionend', () => { composing = false; clearTimeout(timer); timer = setTimeout(applyPerson, 200); });
          inp.addEventListener('input', () => { if (composing) return; clearTimeout(timer); timer = setTimeout(applyPerson, 200); });
        }
      } else if (tab === 'clans') {
        body.innerHTML = `
          <div class="card-grid">
            ${SHISHUO_DATA.clans.map(c => `
              <div class="card">
                <span class="badge badge-seal">${esc(c.peak)}</span>
                <h3 class="mt-2">${esc(c.name)}</h3>
                <div class="text-xs text-gray-600 mb-2">迁徙与郡望：${esc(c.region)}</div>
                <p>${esc(c.desc)}</p>
                <div class="mt-3 text-xs">代表人物：${c.members.map(m => `<span class="badge badge-celadon">${esc(m)}</span>`).join('')}</div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (tab === 'places') {
        body.innerHTML = `
          <div class="card-grid">
            ${SHISHUO_DATA.places.map(pl => `
              <div class="card">
                <div class="flex justify-between items-center mb-1">
                  <span class="badge badge-celadon">${esc(pl.era)}</span>
                  <span class="text-xs text-gray-500">今 ${esc(pl.modern)}</span>
                </div>
                <h3>${esc(pl.name)}</h3>
                <p>${esc(pl.desc)}</p>
              </div>
            `).join('')}
          </div>
        `;
      } else if (tab === 'idioms') {
        body.innerHTML = `
          <div class="ancient-box overflow-x-auto">
            <table class="data-table">
              <thead><tr><th>典故成语</th><th>出处门类</th><th>关联人物</th><th>释义与源流</th></tr></thead>
              <tbody>
                ${SHISHUO_DATA.idioms.map(i => `
                  <tr>
                    <td class="font-bold" style="color: var(--seal-red);">${esc(i.name)}</td>
                    <td><span class="badge badge-celadon">${esc(i.chapter)}</span></td>
                    <td>${i.persons.map(esc).join('、')}</td>
                    <td>${esc(i.meaning)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      } else if (tab === 'artifacts') {
        body.innerHTML = `
          <div class="card-grid">
            ${SHISHUO_DATA.artifacts.map(a => `
              <div class="card">
                <span class="badge badge-default">${esc(a.category)}</span>
                <h3 class="mt-2">${esc(a.name)}</h3>
                <p>${esc(a.desc)}</p>
              </div>
            `).join('')}
          </div>
        `;
      }
    }
    draw();
  }

  // ========== 4. 本体架构 (ontology.html) ==========
  function renderOntology(root) {
    const s = SHISHUO_ONTOLOGY;
    root.innerHTML = `
      <section class="ancient-box mb-6">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 class="ink-title text-2xl mb-2">${esc(s.meta.title)} · Schema v${esc(s.meta.version)}</h1>
            <p class="text-sm text-gray-600">${esc(s.meta.description)}</p>
          </div>
          <a href="shishuo-ontology.ttl" download class="btn btn-primary">⬇️ 下载 OWL/Turtle (.ttl)</a>
        </div>
      </section>

      <section class="ancient-box mb-6 overflow-x-auto">
        <h2 class="ink-title text-lg">一、4 轴 × 7 层 正交本体矩阵</h2>
        <table class="data-table">
          <thead>
            <tr>
              <th>层级 \\ 轴向</th>
              ${s.axes.map(a => `<th>${a.id} ${esc(a.name)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${s.layers.map(l => `
              <tr>
                <td class="font-bold" style="color: var(--celadon); white-space:nowrap;">${l.id} ${esc(l.name)}</td>
                ${s.axes.map(a => {
                  const cs = s.classes.filter(c => c.axis === a.id && c.layer === l.id);
                  return `<td>${cs.length ? cs.map(c => `<span class="badge badge-celadon" title="${esc(c.desc)}">${esc(c.label)}</span>`).join('') : '<span class="text-xs text-gray-400">—</span>'}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>

      <section class="ancient-box mb-6 overflow-x-auto">
        <h2 class="ink-title text-lg">二、核心类定义（Classes，共 ${s.classes.length} 类）</h2>
        <table class="data-table">
          <thead><tr><th>IRI</th><th>中文名</th><th>轴/层</th><th>预估规模</th><th>定义说明</th></tr></thead>
          <tbody>
            ${s.classes.map(c => `
              <tr>
                <td><code>ss:${esc(c.id)}</code></td>
                <td class="font-bold">${esc(c.label)}</td>
                <td><span class="badge badge-default">${c.axis} / ${c.layer}</span></td>
                <td>${c.estCount}</td>
                <td>${esc(c.desc)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>

      <section class="ancient-box overflow-x-auto">
        <h2 class="ink-title text-lg">三、对象属性定义（Object Properties，共 ${s.objectProperties.length} 项）</h2>
        <table class="data-table">
          <thead><tr><th>属性 IRI</th><th>中文名</th><th>定义域 (Domain)</th><th>值域 (Range)</th><th>语义说明</th></tr></thead>
          <tbody>
            ${s.objectProperties.map(p => `
              <tr>
                <td><code>ss:${esc(p.id)}</code></td>
                <td class="font-bold">${esc(p.label)}</td>
                <td><code>ss:${esc(p.domain)}</code></td>
                <td><code>ss:${esc(p.range)}</code></td>
                <td>${esc(p.desc)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>

      ${typeof SHISHUO_ENTRY_ONTOLOGY !== 'undefined' ? `
      <section class="ancient-box mt-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 class="ink-title text-lg">四、故事条目本体 ABox（ss:Entry · 全本 ${SHISHUO_ENTRY_ONTOLOGY.totalEntries} 则）</h2>
            <p class="text-xs text-gray-600 mt-1">全部 1130 则故事均已实例化为 <code>ss:Entry</code>，通过 <code>belongsToChapter / involvesPerson / locatedIn / spawnsIdiom / embodiesEthos</code> 关联章节、人物、地点、成语与主题。</p>
          </div>
          <div class="text-sm">
            <span class="badge badge-celadon">人物关联 ${SHISHUO_ENTRY_ONTOLOGY.entries.filter(e=>e.persons.length).length} 则</span>
            <span class="badge badge-default">地点关联 ${SHISHUO_ENTRY_ONTOLOGY.entries.filter(e=>e.places.length).length} 则</span>
            <span class="badge badge-seal">成语 ${SHISHUO_ENTRY_ONTOLOGY.idioms.filter(i=>i.source).length} 条</span>
          </div>
        </div>
        <input id="entry-search" placeholder="🔍 检索 1130 则故事（门类 / 人物 / 成语 / 主题 / 原文关键字）……"
          class="px-3 py-2 border rounded w-full mb-4" style="border-color:var(--border-wood); background:var(--card-bg); font-size:14px;">
        <div id="entry-count" class="text-xs text-gray-500 mb-2">共 ${SHISHUO_ENTRY_ONTOLOGY.totalEntries} 则</div>
        <div id="entry-grid" class="card-grid"></div>
      </section>
      ` : ''}
    `;

    // 故事条目本体检索与渲染
    if (typeof SHISHUO_ENTRY_ONTOLOGY !== 'undefined') {
      const eo = SHISHUO_ENTRY_ONTOLOGY;
      const grid = document.getElementById('entry-grid');
      const input = document.getElementById('entry-search');
      const count = document.getElementById('entry-count');
      const ALL = eo.entries;

      function renderEntries(q) {
        const kw = (q || '').trim();
        const list = kw
          ? ALL.filter(e =>
              e.chapter.includes(kw) || e.text.includes(kw) ||
              e.persons.some(p => p.includes(kw)) ||
              e.idiom.includes(kw) ||
              e.themes.some(t => t.includes(kw)))
          : ALL.slice(0, 60);
        count.textContent = kw ? `命中 ${list.length} 则（全本 ${ALL.length} 则）` : `默认展示前 60 则，输入关键词可检索全部 ${ALL.length} 则`;
        grid.innerHTML = list.map(e => `
          <div class="card">
            <div class="flex flex-wrap items-center gap-1.5 mb-2">
              <span class="badge badge-celadon">${esc(e.chapter)} · 第${e.seq}则</span>
              ${e.idiom ? `<span class="badge badge-seal">成语·${esc(e.idiom)}</span>` : ''}
            </div>
            <div class="text-xs leading-6" style="color: var(--ink-muted);">${esc(e.text)}</div>
            <div class="mt-2 pt-2 border-t border-gray-200 text-xs">
              ${e.persons.length ? `<div class="mb-1"><span class="font-semibold" style="color:var(--celadon);">人物：</span>${e.persons.map(p=>`<span class="badge badge-default">${esc(p)}</span>`).join('')}</div>` : ''}
              ${e.places.length ? `<div class="mb-1"><span class="font-semibold" style="color:var(--celadon);">地点：</span>${e.places.map(p=>`<span class="badge badge-default">${esc(p)}</span>`).join('')}</div>` : ''}
              ${e.themes.length ? `<div><span class="font-semibold" style="color:var(--celadon);">主题：</span>${e.themes.map(t=>`<span class="badge badge-fact">${esc(t.replace('ss:Theme_',''))}</span>`).join('')}</div>` : ''}
            </div>
          </div>
        `).join('');
      }
      renderEntries('');
      if (input) {
        let composing = false, timer = null;
        const applyEntry = () => renderEntries(input.value);
        input.addEventListener('compositionstart', () => { composing = true; });
        input.addEventListener('compositionend', () => { composing = false; clearTimeout(timer); timer = setTimeout(applyEntry, 180); });
        input.addEventListener('input', () => { if (composing) return; clearTimeout(timer); timer = setTimeout(applyEntry, 180); });
      }
    }
  }

  // ========== 5. 学术研究 (research.html) ==========
  function renderResearch(root) {
    const cs = typeof SHISHUO_CORPUS_STATS !== 'undefined' ? SHISHUO_CORPUS_STATS : null;
    root.innerHTML = `
      ${cs ? `
      <section class="ancient-box mb-6">
        <h2 class="ink-title text-xl">一、刘孝标注高频引书统计（真实 Kanripo 宋本语料抽取）</h2>
        <p class="text-sm text-gray-600 mb-3">
          基于四部丛刊影印明嘉靖袁褧嘉趣堂重雕宋本（<code>texts/kanripo-KR3l0002/</code>）共 <strong>${cs.corpusSummary.kanripoAnnotationSegments}</strong> 处双行小注自动统计：
        </p>
        <div id="cited-books-chart" style="width: 100%; height: 380px;"></div>
      </section>
      <section class="ancient-box mb-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 class="ink-title text-xl mb-1">二、明万历九年乔懋敬刊本 · 王世懋全本天头眉批（VLM 精校全集）</h2>
            <p class="text-sm text-gray-600 m-0">
              从 704 页古本 PDF 中精准筛出并 VLM 逐帧精校全部 <strong>${(typeof WANGSHIMAO_CURATED !== 'undefined' ? WANGSHIMAO_CURATED.length : 0)} 条</strong>王世懋天头眉批（附高清原影）：
            </p>
          </div>
          <input id="meipi-search" placeholder="检索王世懋眉批（如：孝標、謝、雅量、方正）……"
            class="px-3 py-1.5 border rounded text-sm" style="min-width:260px; border-color:var(--border-wood); background:var(--card-bg);">
        </div>
        <div id="meipi-grid" class="card-grid"></div>
      </section>
      <section class="ancient-box mb-6">
        <h2 class="ink-title text-xl">三、宋明善本题跋原貌（董弅 · 陆游 · 袁褧）</h2>
        <div class="card-grid">
          ${cs.colophons.map(c => `
            <div class="card">
              <h3>${esc(c.author)}</h3>
              <p>${esc(c.text)}</p>
            </div>
          `).join('')}
        </div>
      </section>
      ` : ''}

      <section class="mb-6">
        <h2 class="ink-title text-xl">四、历代注家、评点家与现代名家</h2>
        <div class="card-grid">
          ${SHISHUO_TOPICS.scholars.map(sc => `
            <div class="card">
              <span class="badge badge-celadon">${esc(sc.era)}</span>
              <h3 class="mt-2">${esc(sc.name)}</h3>
              <div class="text-xs font-semibold mb-2" style="color: var(--seal-red);">代表作：${esc(sc.work)}</div>
              <p>${esc(sc.contribution)}</p>
              <div class="mt-3 pt-2 border-t border-gray-200 text-xs italic text-gray-600">“${esc(sc.quote)}”</div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="ancient-box overflow-x-auto">
        <h2 class="ink-title text-xl">五、《世说新语》与正史虚实对照考辨</h2>
        <table class="data-table">
          <thead><tr><th>条目</th><th>判词</th><th>《世说》叙事</th><th>正史互证与考辨</th><th>依据文献</th></tr></thead>
          <tbody>
            ${SHISHUO_TOPICS.historicalComparisons.map(h => `
              <tr>
                <td class="font-bold" style="color: var(--celadon);">${esc(h.entry)}</td>
                <td>${renderVerdictBadge(h.verdict, h.verdictLabel)}</td>
                <td>${esc(h.shishuo)}</td>
                <td>${esc(h.history)}</td>
                <td class="text-xs text-gray-600">${esc(h.source)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>

      ${(typeof window !== 'undefined' && window.SHISHUO_MODERN) ? (() => {
        const M = window.SHISHUO_MODERN;
        return `
      <section class="ancient-box mb-6" id="modern">
        <h2 class="ink-title text-xl">六、现代学者研究 · 刘勃《世说俗谈》篇目观点索引</h2>
        <p class="text-sm text-gray-600 mb-3">
          来源：<strong>${esc(M.meta.source)}</strong>。该书为现代学者对《世说新语》的散论，共 <strong>${M.essays.length}</strong> 篇（序＋34 篇人物论），分属五个单元；
          本站已据其论点建立与《世说》<strong>${M.meta.coveredEntries}</strong> 则条目的对应，阅读器中可逐则开关「现代学者研究」层查看。
          <em class="text-gray-500">（以下概括为本站撰述，非原书引录。）</em>
        </p>
        <div class="space-y-4">
          ${M.parts.map(pt => `
            <div>
              <div class="text-sm font-bold mb-2" style="color:var(--celadon);">单元：${esc(pt.name)}</div>
              <div class="card-grid">
                ${pt.essays.map(id => { const e = M.essays.find(x => x.id === id); if (!e) return '';
                  return `<div class="card">
                    <span class="badge badge-celadon">${e.id === 0 ? '序' : '第 ' + e.id + ' 篇'}</span>
                    <h3 class="mt-2">${esc(e.title)}</h3>
                    <div class="text-xs font-semibold mb-2" style="color:var(--seal-red);">中心人物：${esc(e.figure)}</div>
                    <p>${esc(e.gist)}</p>
                    <div class="text-xs text-gray-600 mt-2">对应条目：${e.count} 则${e.chambers.length ? '（' + e.chambers.map(esc).join('、') + '）' : ''}</div>
                  </div>`; }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="ancient-box mb-6">
        <h2 class="ink-title text-xl">七、本书所引现代学者与著作</h2>
        <div class="card-grid">
          ${M.scholars.map(sc => `
            <div class="card">
              <h3>${esc(sc.name)}</h3>
              <div class="text-xs font-semibold mb-2" style="color:var(--seal-red);">${esc(sc.works)}</div>
              <p>${esc(sc.note)}</p>
            </div>
          `).join('')}
        </div>
        <div class="text-xs text-gray-600 mt-3 leading-6">
          <strong>主要参考文献：</strong>${M.bibliography.map(esc).join('　')}
        </div>
      </section>`;
      })() : ''}

      <section class="ancient-box mb-6" id="yu">
        <h2 class="ink-title text-xl">八、余嘉锡《世说新语笺疏》研究导引</h2>
        <p class="text-sm text-gray-600 mb-3">
          《世说新语笺疏》是继刘孝标注之后最重要的《世说》注本，重点不在训解文字，而在考案史实，为近现代《世说》研究奠基之作。以下为版本与体例要目，供研究者入门与查核：
        </p>
        <div class="card-grid">
          <div class="card">
            <span class="badge badge-celadon">撰著</span>
            <h3 class="mt-2">余嘉锡（1884—1955）</h3>
            <p>字季豫，湖南常德人，史学家、目录学家。笺疏始撰于 1937 年，至 1953 年前后逾十六年，自谓「一生所著甚多，于此最为劳瘁」。</p>
          </div>
          <div class="card">
            <span class="badge badge-celadon">版本</span>
            <h3 class="mt-2">中华书局整理本</h3>
            <p>余嘉锡撰，周祖谟、余淑宜整理。中华书局 1983 年 8 月初版，列入「中国古典文学基本丛书」；另有上海古籍 1993 年修订本、中华书局 2007 年新版。</p>
          </div>
          <div class="card">
            <span class="badge badge-celadon">底本与体例</span>
            <h3 class="mt-2">校 · 笺 · 疏 三层</h3>
            <p>以清王先谦重雕「纷欣阁」本为底，参校日本影印宋本、明袁褧嘉趣堂本等。笺疏列于每则原文及刘注之后，先录前人成说，再下余氏案语。</p>
          </div>
          <div class="card">
            <span class="badge badge-celadon">主旨</span>
            <h3 class="mt-2">以史证小说</h3>
            <p>遍检《晋书》《三国志》等正史，核人物世系、正原文与刘注之讹、补刘注未备，兼驳正《晋书》；书末附《常见人名异称表》《人名索引》《引书索引》。</p>
          </div>
        </div>
        <div class="text-xs text-gray-600 mt-3 leading-6">
          <strong>说明：</strong>阅读器「研究层」中的「余嘉锡笺疏」开关即对应当则「分层考辨」——先列①版本校勘（校文），再出②笺疏考辨（逐条〔一〕〔二〕…，条内按「程炎震」「李慈铭」「李详」等近人校语与「余嘉锡案」分层标记）。全站已依《世说新语笺疏》逐门校录，覆盖 ${(() => { const m = (window.SHISHUO_YUJIASHU || {})._meta || {}; return `${m.with_jianshu || 0} 则笺疏、${m.with_xiaowen || 0} 则校文（共 ${m.jianshu_items || 0} 条笺疏）`; })()}；原书未出笺疏之条目如实标注，不作补拟。
        </div>
      </section>
    `;

    if (cs && window.echarts && document.getElementById('cited-books-chart')) {
      const top15 = cs.citedBooks.slice(0, 15).reverse();
      const chart = echarts.init(document.getElementById('cited-books-chart'));
      chart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 100, right: 30, top: 16, bottom: 30 },
        xAxis: { type: 'value', name: '引用次数' },
        yAxis: { type: 'category', data: top15.map(b => b.name), axisLabel: { fontSize: 12 } },
        series: [{
          name: '刘注引用次数',
          type: 'bar',
          data: top15.map(b => b.count),
          itemStyle: { color: '#1f4e5f' }
        }]
      });
      window.addEventListener('resize', () => chart.resize());
    }

    const allMeipi = typeof WANGSHIMAO_CURATED !== 'undefined' ? WANGSHIMAO_CURATED : [];
    const meipiGrid = document.getElementById('meipi-grid');
    const meipiInput = document.getElementById('meipi-search');
    function renderMeipiList(q) {
      if (!meipiGrid) return;
      const list = q ? allMeipi.filter(w => w.text.includes(q) || String(w.page).includes(q)) : allMeipi.slice(0, 24);
      meipiGrid.innerHTML = list.map(w => `
        <div class="card">
          <div class="flex justify-between items-center mb-2">
            <span class="badge badge-celadon">王世懋眉批 #${w.id}</span>
            <span class="text-xs text-gray-500">原书第 ${w.page} 页</span>
          </div>
          <img src="${esc(w.file)}" loading="lazy" alt="第${w.page}页眉批原影" class="w-full mb-2 border rounded" style="max-height:110px; object-fit:contain; background:#fff; border-color:var(--border-wood);">
          <div class="font-bold text-sm leading-6" style="color: var(--seal-red);">「${esc(w.text)}」</div>
        </div>
      `).join('') + (!q && allMeipi.length > 24 ? `<div class="col-span-full text-center text-xs text-gray-500 py-2">当前默认展示前 24 条，输入关键词可即时检索全部 ${allMeipi.length} 条眉批。</div>` : '');
    }
    renderMeipiList('');
    if (meipiInput) {
      let composing = false, timer = null;
      const applyMeipi = () => renderMeipiList(meipiInput.value.trim());
      meipiInput.addEventListener('compositionstart', () => { composing = true; });
      meipiInput.addEventListener('compositionend', () => { composing = false; clearTimeout(timer); timer = setTimeout(applyMeipi, 180); });
      meipiInput.addEventListener('input', () => { if (composing) return; clearTimeout(timer); timer = setTimeout(applyMeipi, 180); });
    }
  }

  // 主题研究检索框（与渲染面板配合，由 bindResearchSearch 绑定实时筛选）
  function searchBox(id, ph) {
    return `<div class="rs-search mb-3">
      <input id="${id}" type="search" placeholder="${esc(ph || '输入关键词…')}"
        class="w-full md:w-1/2 px-3 py-2 rounded text-sm"
        style="background:#fffdf7; border:1px solid var(--border-wood); color:var(--ink-dark);">
    </div>`;
  }

  // ========== 6.0 主题研究面板 HTML（A6 主题研究轴，数据全部来自 SHISHUO_RESEARCH）==========
  // 七个专题：① 语料宏观指标 ② 名物意象 ③ 地理空间 ④ 注疏密度 ⑤ 品藻目题 ⑥ 共现网络 ⑦ 门阀士族与引书。
  // 面板初始隐藏，echarts 一律以 data-echarts 惰性初始化（见 initResearchTab）。
  function renderResearchPanel(R) {
    const c = R.corpus;
    const chDist = (a) => Object.entries(a.chapters || {})
      .sort((x, y) => y[1] - x[1]).slice(0, 8)
      .map(([k, v]) => `<span class="badge badge-celadon">${esc(k)} ${v}</span>`).join('');
    const sampleQ = (a) => (a.samples || []).map(s =>
      `<div class="text-xs my-1" style="color:var(--ink-muted);">《${esc(s.ch)}》第 ${s.seq} 则：「${esc(s.quote)}」</div>`).join('');

    const metricCard = (v, unit, label) => `
      <div class="ancient-box text-center p-4">
        <div class="text-2xl font-bold" style="color: var(--celadon);">${v}<span class="text-sm font-normal ml-1">${esc(unit)}</span></div>
        <div class="text-xs mt-1 text-gray-600">${esc(label)}</div>
      </div>`;

    return `
    <section class="ancient-box mb-6">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 class="text-lg font-bold m-0" style="color: var(--celadon);">七、主题研究 · 基于文本的统计式考据</h2>
          <p class="text-xs text-gray-600 mt-1 mb-0">${esc(R.meta.source)}。共抽取 <strong>${c.artifacts}</strong> 种名物、<strong>${c.places}</strong> 个地名、<strong>${c.appraisals}</strong> 条品藻目题。</p>
        </div>
        <span class="badge badge-seal">${esc(R.meta.axis)}</span>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        ${metricCard(c.entries, '则', '条目（三卷三十六门）')}
        ${metricCard(c.bodyChars.toLocaleString(), '字', '正文总字数')}
        ${metricCard(c.annoChars.toLocaleString(), '字', '刘孝标注总字数')}
        ${metricCard(c.annoSegments.toLocaleString(), '段', '刘注分段数')}
        ${metricCard(c.overallDensity, '倍', '全书注正文比')}
        ${metricCard(c.withAnnoRatio, '%', '有刘注条目占比')}
        ${metricCard(c.persons, '人', '人物实例')}
        ${metricCard(c.edges, '边', '同则共现关系')}
      </div>
      <p class="text-xs mt-3 mb-0" style="color:var(--ink-muted);">💡 全部数值由 <code>tools/gen_research_topics.js</code> 对全本 1,130 则正文与 3,186 段刘注逐字检索产出，可逐条回溯至具体门类与则号，不含任何预设或推算值。</p>
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">八、名物意象分布（ArtifactInstance）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">从正文（多字词含刘注）检索 <strong>${c.artifacts}</strong> 种魏晋名物，逐字抽样核验后剔除姓氏与官称误命中（如「车骑」「司马」「马援」不计）。输入关键词可即时筛选词条。</div>
      ${searchBox('rs-search-art', '筛选名物，如「麈尾」「酒」「任诞」…')}
      <div id="rs-artifact-chart" data-echarts style="width:100%; height:320px;"></div>
      <div class="ancient-box p-3 mt-4" style="background:#fbf8f0;">
        <div class="text-sm font-semibold mb-1" style="color:var(--seal-red);">名物 × 门类 交叉热力</div>
        <div class="text-xs mb-2" style="color:var(--ink-muted);">纵轴为名物（按总次数降序），横轴为命中门类；格子颜色深浅 = 该名物在该门的命中则数。可直观看出「麈尾集中文学/赏誉」「酒集中任诞」「车集中德行」等分布特征。</div>
        <div id="rs-artifact-heat" data-echarts style="width:100%; height:440px;"></div>
      </div>
      <div class="rs-list mt-4 grid grid-cols-1 md:grid-cols-2 gap-3" id="rs-art-list">
        ${R.artifacts.map(a => `
          <details class="p-3 rounded" data-rs-item="${esc((a.name + ' ' + Object.keys(a.chapters || {}).join(' ')).trim())}" style="background:#fbf8f0; border:1px solid var(--border-wood);">
            <summary class="cursor-pointer text-sm font-semibold" style="color:var(--seal-red);">「${esc(a.name)}」 · ${a.count} 次</summary>
            <div class="mt-2 flex flex-wrap gap-1">${chDist(a)}</div>
            <div class="mt-2">${sampleQ(a)}</div>
          </details>`).join('')}
      </div>
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">九、地理空间分布（PlaceInstance）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">从正文与刘注检索 <strong>${c.places}</strong> 个地理与门阀郡望名号。单字地名经后字黑名单过滤（如「徐孺子」不计、「魏武」不计）；书名《竹林七贤论》全数剔除。输入关键词可即时筛选。</div>
      ${searchBox('rs-search-place', '筛选地名，如「琅邪」「荆州」「兰亭」…')}
      <div id="rs-place-chart" data-echarts style="width:100%; height:320px;"></div>
      <div class="ancient-box p-3 mt-4" style="background:#fbf8f0;">
        <div class="text-sm font-semibold mb-1" style="color:var(--seal-red);">地名 × 卷次 分布</div>
        <div class="text-xs mb-2" style="color:var(--ink-muted);">纵轴为地名（按总次数降序），横轴为上/中/下三卷；柱高 = 该地名在该卷的命中则数。可看出「琅邪·会稽（郡望）集中于上卷人物门」「荆州·京口（军事）横贯中下卷」等卷次差异。</div>
        <div id="rs-place-vol" data-echarts style="width:100%; height:440px;"></div>
      </div>
      <div class="rs-list mt-4 grid grid-cols-1 md:grid-cols-2 gap-3" id="rs-place-list">
        ${R.places.map(a => `
          <details class="p-3 rounded" data-rs-item="${esc((a.name + ' ' + Object.keys(a.chapters || {}).join(' ')).trim())}" style="background:#fbf8f0; border:1px solid var(--border-wood);">
            <summary class="cursor-pointer text-sm font-semibold" style="color:var(--seal-red);">「${esc(a.name)}」 · ${a.count} 次</summary>
            <div class="mt-2 flex flex-wrap gap-1">${chDist(a)}</div>
            <div class="mt-2">${sampleQ(a)}</div>
          </details>`).join('')}
      </div>
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">十、刘注疏密指数（annotationDensity）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">门类平均疏密 = 该门全部则「刘注字数 ÷ 正文字数」的均值。柱状为 36 门平均值，下方表格为单则疏密榜首（正文≥10 字，避免短则比率失真）。</div>
      <div id="rs-density-chart" data-echarts style="width:100%; height:320px;"></div>
      <table class="data-table mt-4">
        <thead><tr><th>门类</th><th>则号</th><th>疏密比</th><th>正文字数</th><th>注文字数</th><th>正文起首</th></tr></thead>
        <tbody>
          ${R.density.topDense.map(d => `
            <tr>
              <td class="font-bold" style="color:var(--celadon);">${esc(d.ch)}</td>
              <td><a href="read.html#${'entry-' + encodeURIComponent(d.ch)}-${d.seq}" class="text-seal underline">第 ${d.seq} 则</a></td>
              <td class="font-bold" style="color:var(--seal-red);">${d.density}</td>
              <td>${d.bodyLen}</td><td>${d.annoLen}</td>
              <td class="text-xs">${esc(d.body)}……</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">十一、人物品藻目题（AppraisalPhrase）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">从正文抽取含「如」「若」且具比喻义的品评短句，共 <strong>${R.appraisals.total}</strong> 条（已剔除「如何」「如此」「如初」等虚化用法）。输入关键词可在全量条目中即时检索。</div>
      <div id="rs-appr-chart" data-echarts style="width:100%; height:300px;"></div>
      ${searchBox('rs-search-appr', `在全 ${R.appraisals.total} 条品藻中检索，如「玉」「山」「松」「谢」…`)}
      <div class="rs-list mt-4 space-y-2" id="rs-appr-list">
        ${R.appraisals.all.slice(0, 24).map((a, i) => `
          <div class="p-3 rounded text-sm leading-7" data-rs-idx="${i}" data-rs-item="${esc((a.phrase + ' ' + a.ch + ' ' + (a.who || '')).trim())}" style="background:#f5efe0; border-left:3px solid var(--celadon);">
            <div class="text-xs mb-1" style="color:var(--seal-red);">
              <a href="read.html#entry-${encodeURIComponent(a.ch)}-${a.seq}" class="underline"><strong>《${esc(a.ch)}》第 ${a.seq} 则</strong></a>
              ${a.who ? `<span>· 品评者：${esc(a.who)}</span>` : ''}
            </div>
            <div>「${esc(a.phrase)}」</div>
          </div>`).join('')}
      </div>
      <div id="rs-appr-more" class="text-center mt-3">
        <button class="btn" data-rs-more="appr">加载更多（已显示 <span id="rs-appr-shown">24</span> / ${R.appraisals.total} 条）</button>
      </div>
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">十二、门阀 × 名物 × 地域 三维交叉</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">以每则文本直接检索门阀成员姓名、名物词与地名，统计同则共现次数（一条则同时含「谢安」与「麈尾」即记 1 次）。下表取出场最多的 ${R.cross ? R.cross.byClan.length : 0} 个门阀，展示其关联最深的名物与地域——门阀清谈场景（如陈郡庾氏与麈尾、武昌）由此显影。</div>
      <table class="data-table">
        <thead><tr><th>门阀</th><th>成员</th><th>成员出场则数</th><th>共现名物 Top</th><th>共现地域 Top</th></tr></thead>
        <tbody>
          ${(R.cross ? R.cross.byClan : []).map(k => `
            <tr>
              <td class="font-bold" style="color:var(--celadon);">${esc(k.clan)}</td>
              <td>${k.size}</td>
              <td>${k.entryHit}</td>
              <td class="text-xs">${k.topArtifacts.map(x => `<span class="badge badge-celadon">${esc(x.name)} ${x.n}</span>`).join(' ') || '<span style="color:var(--ink-muted);">—</span>'}</td>
              <td class="text-xs">${k.topPlaces.map(x => `<span class="badge badge-seal">${esc(x.name)} ${x.n}</span>`).join(' ') || '<span style="color:var(--ink-muted);">—</span>'}</td>
            </tr>`).join('')}
        </tbody>
      </table>
      ${R.cross && R.cross.pairs.length ? `
      <div class="mt-4">
        <div class="text-sm font-semibold mb-2" style="color:var(--seal-red);">名物 × 地域 同则共现榜首（体现「雅集」式场景）</div>
        <div class="flex flex-wrap gap-2">
          ${R.cross.pairs.map(p => `<span class="badge badge-default">「${esc(p.artifact)}」+「${esc(p.place)}」· ${p.n} 则</span>`).join('')}
        </div>
      </div>` : ''}
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">十三、对话体 vs 叙述体（DiscourseType）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">《世说新语》本质是语录体，故以正文成对引号「“…”」计对话引语对数（全书 ${R.discourse ? R.discourse.total.quotePairs : 0} 对；正文共 3612 枚引号，其中 6 则以悬空引号结尾，按则向下取整后不计入），引导词取「曰／云／谓／语／告／答」六字经前字白名单与后字黑名单过滤后的计数（已剔除「所谓」「语言」等固定搭配），密度＝每千字引语对数。据此可区分「清谈驱动」（引语密）与「描写驱动」（引语疏）两类门。</div>
      <div class="grid grid-cols-3 gap-3 mb-4">
        <div class="metric-card"><div class="text-2xl font-bold" style="color:var(--ink);">${R.discourse ? R.discourse.total.quotePairs : 0}</div><div class="text-xs" style="color:var(--ink-muted);">全书对话引语对</div></div>
        <div class="metric-card"><div class="text-2xl font-bold" style="color:var(--ink);">${R.discourse ? R.discourse.total.withDialogue + ' / ' + R.discourse.total.entries : '—'}</div><div class="text-xs" style="color:var(--ink-muted);">含对话引语的则数</div></div>
        <div class="metric-card"><div class="text-2xl font-bold" style="color:var(--ink);">${R.discourse ? R.discourse.total.density : 0}</div><div class="text-xs" style="color:var(--ink-muted);">全书密度（对／千字）</div></div>
      </div>
      <h3 class="ink-title text-base mb-2">门类对话密度（每千字引语对）</h3>
      <div id="rs-discourse-chap" data-echarts style="width:100%; height:440px;"></div>
      <div class="grid md:grid-cols-2 gap-4 mt-4">
        <div>
          <h3 class="ink-title text-base mb-2">上／中／下三卷对照</h3>
          <table class="data-table">
            <thead><tr><th>卷次</th><th>条目</th><th>引语对</th><th>含对话则占比</th><th>密度</th></tr></thead>
            <tbody>
              ${(R.discourse ? R.discourse.byVolume : []).map(v => `
                <tr>
                  <td class="font-bold" style="color:var(--celadon);">${esc(v.volume)}</td>
                  <td>${v.entries}</td>
                  <td>${v.quotePairs}</td>
                  <td>${v.dialogueEntryRatio}%</td>
                  <td>${v.density}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div>
          <h3 class="ink-title text-base mb-2">对话最密门类</h3>
          <div class="flex flex-wrap gap-2">
            ${(R.discourse ? R.discourse.byChapter.slice(0, 10) : []).map(d => `<span class="badge badge-celadon">${esc(d.ch)} ${d.density}</span>`).join('')}
          </div>
          <h3 class="ink-title text-base mt-4 mb-2">对话最疏门类</h3>
          <div class="flex flex-wrap gap-2">
            ${(R.discourse ? R.discourse.byChapter.slice(-10).reverse() : []).map(d => `<span class="badge badge-seal">${esc(d.ch)} ${d.density}</span>`).join('')}
          </div>
        </div>
      </div>
      ${R.discourse && R.discourse.topEntries.length ? `
      <h3 class="ink-title text-base mt-4 mb-2">清谈实录：引语对数最多的 ${R.discourse.topEntries.length} 则</h3>
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>条目</th><th>引语对</th><th>引导词</th><th>字长</th><th>密度</th><th>原文节选</th></tr></thead>
          <tbody>
            ${R.discourse.topEntries.map(t => `
              <tr>
                <td class="font-bold" style="color:var(--celadon);">${esc(t.ch)}·${t.seq}</td>
                <td>${t.quotePairs}</td>
                <td>${t.lead}</td>
                <td>${t.chars}</td>
                <td>${t.density}</td>
                <td class="text-xs" style="color:var(--ink-soft);">${esc(t.text)}${t.text.length >= 220 ? '…' : ''}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>` : ''}
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">十四、称谓体系：称名／称字／称官爵（AddressForm）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">对 ${R.address ? R.address.totals.persons : 0} 位人物实例，按既有字段（本名、表字、别名）逐串检索正文（不含刘注），把每人出现的称呼形态分为三类：称名＝姓名原样（如「王戎」），称字＝姓＋表字（如「王夷甫」），称官爵＝官爵／字号／小字等其他别名（如「谢太傅」「刘尹」「王大」）。表字在数据源中存为繁体（如「處仲」「敬倫」），已转简体后匹配；正文繁简并存（如「王濟」「王济」），各形态繁简两种写法分别检索后合并计数；各类形态串先按字面去重，故 aliases 中已含的「姓＋字」形式不会被双计。三类合计 ${R.address ? R.address.totals.total : 0} 次。</div>
      <div class="grid grid-cols-3 gap-3 mb-4">
        <div class="metric-card"><div class="text-2xl font-bold" style="color:var(--ink);">${R.address ? R.address.totals.name : 0}</div><div class="text-xs" style="color:var(--ink-muted);">称名（姓名原样）</div></div>
        <div class="metric-card"><div class="text-2xl font-bold" style="color:var(--ink);">${R.address ? R.address.totals.courtesy : 0}</div><div class="text-xs" style="color:var(--ink-muted);">称字（姓＋表字）</div></div>
        <div class="metric-card"><div class="text-2xl font-bold" style="color:var(--ink);">${R.address ? R.address.totals.title : 0}</div><div class="text-xs" style="color:var(--ink-muted);">称官爵（字号／小字）</div></div>
      </div>
      <h3 class="ink-title text-base mb-2">三类形态分门类分布（取称呼命中前 ${R.address ? R.address.topPersons.length : 0} 位人物）</h3>
      <div id="rs-addr-chap" data-echarts style="width:100%; height:420px;"></div>
      <div class="grid md:grid-cols-2 gap-4 mt-4">
        <div>
          <h3 class="ink-title text-base mb-2">典型官爵／字号型称谓</h3>
          <div class="overflow-x-auto">
            <table class="data-table">
              <thead><tr><th>称谓</th><th>原形</th><th>所指</th><th>正文命中</th></tr></thead>
              <tbody>
                ${(R.address ? R.address.titleForms.slice(0, 15) : []).map(t => `
                  <tr>
                    <td class="font-bold" style="color:var(--seal);">${esc(t.form)}</td>
                    <td>${t.raw ? esc(t.raw) : '—'}</td>
                    <td>${esc(t.person)}</td>
                    <td>${t.n}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3 class="ink-title text-base mb-2">典型称字型（姓＋表字）称谓</h3>
          <div class="overflow-x-auto">
            <table class="data-table">
              <thead><tr><th>称谓</th><th>所指</th><th>正文命中</th></tr></thead>
              <tbody>
                ${(R.address ? R.address.courtesyForms.slice(0, 15) : []).map(t => `
                  <tr>
                    <td class="font-bold" style="color:var(--celadon);">${esc(t.form)}</td>
                    <td>${esc(t.person)}</td>
                    <td>${t.n}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <h3 class="ink-title text-base mt-4 mb-2">称呼形态命中前 ${R.address ? R.address.topPersons.length : 0} 位人物</h3>
      <div class="overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>人物</th><th>出场条目</th><th>称名</th><th>称字</th><th>称官爵</th><th>三类合计</th></tr></thead>
          <tbody>
            ${(R.address ? R.address.topPersons : []).map(p => {
              const show = (k) => {
                const list = p.byForm.filter(b => b.kind === k);
                if (!list.length) return '—';
                const hit = list.filter(b => b.n);
                return (hit.length ? hit : list).map(b => `${esc(b.form)} ${b.n}`).join('、');
              };
              return `
              <tr>
                <td class="font-bold" style="color:var(--ink);">${esc(p.name)}</td>
                <td>${p.entryCount}</td>
                <td>${show('name')}</td>
                <td>${show('courtesy')}</td>
                <td>${show('title')}</td>
                <td class="font-bold">${p.total}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">十五、人物共现网络核心枢纽（coOccursWith）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">全书 ${R.network.totalNodes} 位人物实例、${R.network.totalEdges} 条同则共现边；此处取度值最高的 ${R.network.nodes.length} 位枢纽与最强的 ${R.network.links.length} 条边绘为力导向图（节点大小 = 度值，色相区分门阀）。</div>
      <div id="rs-network-chart" data-echarts style="width:100%; height:520px;"></div>
    </section>

    <section class="ancient-box mb-6">
      <h2 class="ink-title text-xl">十六、门阀士族势力与刘注引书（Clan · CitedBook）</h2>
      <div class="text-xs mb-3" style="color:var(--ink-muted);">左：${R.clans.length} 个门阀士族按成员出场总则数排序（柱为总则数，标签为门阀名）；右：刘孝标注实际引用的 ${R.citedBooks.length} 种典籍次数。</div>
      <div id="rs-clan-chart" data-echarts style="width:100%; height:420px;"></div>
      <div id="rs-book-chart" data-echarts style="width:100%; height:360px;"></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
        ${R.clans.slice(0, 10).map(k => `
          <div class="p-3 rounded" style="background:#fbf8f0; border:1px solid var(--border-wood);">
            <div class="flex justify-between items-baseline mb-1">
              <strong style="color:var(--celadon);">${esc(k.name)}</strong>
              <span class="text-xs" style="color:var(--ink-muted);">${k.size} 人 · ${k.entrySum} 则</span>
            </div>
            <div class="text-xs" style="color:var(--ink-dark);">${k.top.map(m => `<span class="badge badge-default">${esc(m.name)} ${m.n}</span>`).join('')}</div>
          </div>`).join('')}
      </div>
    </section>`;
  }

  // ========== 6. 专题深研与真实主题分析 (topics.html) ==========
  function renderTopics(root) {
    const ta = typeof SHISHUO_THEME_ANALYSIS !== 'undefined' ? SHISHUO_THEME_ANALYSIS : null;
    root.innerHTML = `
      <h1 class="ink-title text-2xl">本体论驱动的《世说新语》真实主题分析</h1>
      <div class="subtabs mb-5">
        <button class="subtab active" data-tab="theme">① 主题分析</button>
        <button class="subtab" data-tab="timeline">② 历史年表</button>
        <button class="subtab" data-tab="humanity">③ 人文专题</button>
        <button class="subtab" data-tab="figures">④ 人物图谱</button>
        <button class="subtab" data-tab="critical">⑤ 分层考辨</button>
        <button class="subtab" data-tab="research">⑥ 主题研究</button>
      </div>

      <div id="tab-theme-main" class="subtab-panel active" data-tab-group="theme">
      ${ta ? `
      <section class="ancient-box mb-6">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 class="text-lg font-bold m-0" style="color: var(--celadon);">一、全书 ${ta.totalEntries} 则语料六大本体主题量化分布</h2>
            <p class="text-xs text-gray-600 mt-1">基于本地真实全本语料自动抽取，所有主题均已同步写入 <code>shishuo-ontology.ttl</code>（<code>ss:EthosConcept</code> 实例）。</p>
          </div>
          <a href="shishuo-ontology.ttl" download class="btn">⬇️ 下载含主题实例的 .ttl</a>
        </div>
        <div id="theme-dist-chart" style="width: 100%; height: 340px;"></div>
      </section>

      <section class="space-y-5 mb-8">
        <h2 class="ink-title text-xl">二、六大主题本体拆解与原句证据溯源</h2>
        ${ta.themes.map(t => `
          <article class="ancient-box">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="badge badge-celadon">${esc(t.iri)}</span>
                <span class="badge badge-default">${esc(t.axis)}</span>
                <h3 class="text-xl font-bold mt-2 mb-1" style="color: var(--celadon);">${esc(t.name)}</h3>
              </div>
              <div class="text-right">
                <div class="text-2xl font-bold" style="color: var(--seal-red);">${t.hitCount} 则</div>
                <div class="text-xs text-gray-500">占全书 ${t.ratio}%</div>
              </div>
            </div>
            <p class="text-sm leading-7 my-2" style="color: var(--ink-muted);">${esc(t.desc)}</p>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs my-3 p-3 rounded" style="background:#fbf8f0; border:1px solid var(--border-wood);">
              <div>
                <strong style="color:var(--celadon);">核心分布门类：</strong>
                <div class="mt-1">${t.topChapters.map(c => `<span class="badge badge-celadon">${esc(c.name)} (${c.count})</span>`).join('')}</div>
              </div>
              <div>
                <strong style="color:var(--seal-red);">该主题高频人物：</strong>
                <div class="mt-1">${t.topPersons.map(p => `<span class="badge badge-seal">${esc(p.name)} (${p.count})</span>`).join('') || '—'}</div>
              </div>
              <div>
                <strong style="color:#5a4632;">高频语义关键词：</strong>
                <div class="mt-1">${t.topKeywords.map(k => `<span class="badge badge-default">${esc(k.word)} (${k.count})</span>`).join('')}</div>
              </div>
            </div>
            <details class="mt-2">
              <summary class="cursor-pointer text-sm font-semibold" style="color: var(--celadon);">🔍 展开查看本主题真实原句证据（${t.evidences.length} 则精选）</summary>
              <div class="space-y-2 mt-3">
                ${t.evidences.map(ev => `
                  <div class="p-3 rounded text-sm leading-7" style="background:#f5efe0; border-left:3px solid var(--celadon);">
                    <div class="text-xs mb-1" style="color:var(--seal-red);">
                      <strong>《${esc(ev.chapter)}》第 ${ev.seq} 则</strong> · 命中词：${ev.keywords.map(esc).join(' / ')}
                    </div>
                    <div>${esc(ev.text)}</div>
                  </div>
                `).join('')}
              </div>
            </details>
          </article>
        `).join('')}
      </section>
      ` : ''}
      </div>

      <div id="tab-timeline" class="subtab-panel">
      <h2 class="ink-title text-xl">三、魏晋关键历史大事件年表（《世说》时代坐标）</h2>
      <section class="ancient-box mb-8 overflow-x-auto">
        <table class="data-table">
          <thead><tr><th>年份</th><th>朝代</th><th>重大事件</th><th>地理</th><th>核心人物</th><th>历史与本体意义</th></tr></thead>
          <tbody>
            ${(SHISHUO_TOPICS.timelineEvents || []).map(ev => `
              <tr>
                <td class="font-bold" style="color:var(--seal-red); white-space:nowrap;">${ev.year}年</td>
                <td><span class="badge badge-celadon">${esc(ev.era)}</span></td>
                <td class="font-bold" style="color:var(--celadon);">${esc(ev.name)}</td>
                <td>${esc(ev.place)}</td>
                <td>${ev.persons.map(esc).join('、')}</td>
                <td>${esc(ev.desc)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </section>
      </div>

      <div id="tab-humanity" class="subtab-panel">
      <h2 class="ink-title text-xl">四、魏晋风度人文专题导读</h2>
      <div class="space-y-5">
        ${SHISHUO_TOPICS.topics.map(t => `
          <article class="ancient-box">
            <h3 class="text-lg font-bold m-0" style="color: var(--celadon);">${esc(t.title)}</h3>
            <div class="text-xs mt-1 mb-2" style="color: var(--seal-red);">${esc(t.subtitle)}</div>
            <p class="text-sm leading-7 mb-2" style="color: var(--ink-muted);">${esc(t.summary)}</p>
            <ul class="list-disc pl-5 text-sm space-y-1 mb-2" style="color: var(--ink-dark);">
              ${t.keyPoints.map(k => `<li>${esc(k)}</li>`).join('')}
            </ul>
            <div class="text-xs">
              关联门类：${t.relatedChapters.map(c => `<span class="badge badge-celadon">${esc(c)}</span>`).join('')}
            </div>
          </article>
        `).join('')}
      </div>
      </div>

      <div id="tab-theme" class="subtab-panel active" data-tab-group="theme">
      <h2 class="ink-title text-xl">五、人物出场矩阵 · 名士 × 门类热力图</h2>
      <section class="ancient-box mb-6">
        <div class="text-xs mb-3" style="color:var(--ink-muted);">高频名士（出现≥20 则，共 ${(SHISHUO_MATRIX && SHISHUO_MATRIX.persons.filter(p => p.entryCount >= 20).length) || 0} 人）在 36 门中的出场次数矩阵。X 轴为门类（自《德行》至《仇隙》），Y 轴为名士（按出场总数降序），格点深浅 = 出现次数（深 = 出场多）。仿《三国演义》人物 × 回目矩阵样式；数据由全本 1,130 则回搜统计。</div>
        <div class="flex flex-wrap gap-2 mb-3 text-xs">
          <button class="btn btn-sm" id="matrix-granularity-chapter">按门类（36）</button>
          <button class="btn btn-sm" id="matrix-granularity-seq">按则号（1,130）</button>
        </div>
        <div id="topic-matrix-chart" data-echarts style="width:100%; height:560px;"></div>
        <div class="text-xs mt-2" style="color:var(--ink-muted);">💡 提示：切换「按则号」可细看每位名士的具体出处分布；悬停格点显示「名士 · 门类（第N则）出现 X 次」。点击格点可跳转至对应条目阅读。</div>
      </section>
      </div>

      <div id="tab-figures" class="subtab-panel">
      <h2 class="ink-title text-xl">六、人物关系图谱 · 生卒双轨时间轴</h2>
      <section class="ancient-box mb-6">
        <div class="text-xs mb-3" style="color:var(--ink-muted);">名士同则共现关系图谱（366 人 · ${(window.SHISHUO_PERSONS && window.SHISHUO_PERSONS.meta.edgeCount) || 362} 边）与生卒双轨时间轴。数据源自人物志实例集与史事年代轴；点击谱中节点可在下方聚焦其共现关系与相关史事。</div>
        <div id="topic-fig-graph" data-echarts style="width:100%; height:420px;"></div>
        <div class="mt-4" id="topic-fig-tl" data-echarts style="width:100%; height:300px;"></div>
        <div class="text-xs mt-2" style="color:var(--ink-muted);">💡 提示：图谱默认展示高频名士（出现≥5 则，共 111 人）；点击任意节点可聚焦该名士的共现关系与相关史事。时间轴默认全量，聚焦后仅保留相关史事与同世名士。</div>
      </section>
      </div>

      <div id="tab-research" class="subtab-panel">
      ${typeof SHISHUO_RESEARCH !== 'undefined' ? renderResearchPanel(SHISHUO_RESEARCH) : ''}
      </div>

      <div id="tab-critical" class="subtab-panel"></div>
    `;

    if (ta && window.echarts && document.getElementById('theme-dist-chart')) {
      const chart = echarts.init(document.getElementById('theme-dist-chart'));
      chart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 45, right: 20, top: 24, bottom: 55 },
        xAxis: {
          type: 'category',
          data: ta.themes.map(t => t.name.split(' · ')[0]),
          axisLabel: { fontSize: 12, color: '#3d484d' }
        },
        yAxis: { type: 'value', name: '命中则数' },
        series: [{
          name: '命中则数',
          type: 'bar',
          barWidth: '45%',
          data: ta.themes.map((t, i) => ({
            value: t.hitCount,
            itemStyle: { color: i % 2 === 0 ? '#1f4e5f' : '#8b261d' }
          })),
          label: { show: true, position: 'top', formatter: '{c} 则' }
        }]
      });
      window.addEventListener('resize', () => chart.resize());
    }

    // ===== 五、人物出场矩阵 · 名士 × 门类热力图（专题深研页）=====
    const matrixDom = document.getElementById('topic-matrix-chart');
    if (matrixDom && window.SHISHUO_MATRIX && window.echarts) {
      const M = window.SHISHUO_MATRIX;
      // 高频名士：出场 ≥20 则，按总数降序
      const topPersons = M.persons.filter(p => p.entryCount >= 20)
        .sort((a, b) => b.entryCount - a.entryCount);
      const chapters = M.chapters;
      const totalEntries = M.meta.entries;

      // 门类 → 起始则号（累计）
      const chStart = {}; let acc = 0;
      for (const c of chapters) { chStart[c.name] = acc; acc += c.count; }

      function buildMatrixData(gran) {
        const data = [];
        if (gran === 'chapter') {
          for (let yi = 0; yi < topPersons.length; yi++) {
            const p = topPersons[yi];
            for (let xi = 0; xi < chapters.length; xi++) {
              const n = (p.chapterCounts && p.chapterCounts[chapters[xi].name]) || 0;
              if (n > 0) data.push([xi, yi, n, chapters[xi].name]);
            }
          }
        } else {
          // 按则号：把门类次数摊到该门每个则号上无法还原，改用「门类区间」→ 用则号起点代表
          // 简化：按则号视图以「门类块」为单位映射到其首则位置，悬停显示门类名
          for (let yi = 0; yi < topPersons.length; yi++) {
            const p = topPersons[yi];
            for (let xi = 0; xi < chapters.length; xi++) {
              const n = (p.chapterCounts && p.chapterCounts[chapters[xi].name]) || 0;
              if (n > 0) data.push([chStart[chapters[xi].name], yi, n, chapters[xi].name]);
            }
          }
        }
        return data;
      }

      const mchart = echarts.init(matrixDom);
      function drawMatrix(gran) {
        const xAxisData = gran === 'chapter'
          ? chapters.map(c => c.name)
          : Array.from({ length: totalEntries }, (_, i) => i + 1);
        mchart.setOption({
          tooltip: {
            position: 'top',
            formatter: (prm) => {
              const p = topPersons[prm.value[1]];
              const cnt = prm.value[2];
              const chName = prm.value[3];
              const seq = gran === 'chapter' ? '' : '（第' + prm.value[0] + '则区段）';
              return `${p.name} · ${chName}${seq}<br/><strong>出现 ${cnt} 次</strong>`;
            }
          },
          grid: { left: 90, right: 20, top: 20, bottom: 80 },
          xAxis: {
            type: 'category',
            data: xAxisData,
            splitArea: { show: false },
            axisLabel: gran === 'chapter'
              ? { rotate: 45, fontSize: 10, color: '#3d484d' }
              : { show: false },
            axisLine: { lineStyle: { color: '#8a7a5f' } },
            axisTick: gran === 'chapter' ? {} : { show: false }
          },
          yAxis: {
            type: 'category',
            data: topPersons.map(p => p.name),
            splitArea: { show: false },
            axisLabel: { fontSize: 11, color: '#3d484d' },
            axisLine: { lineStyle: { color: '#8a7a5f' } }
          },
          visualMap: {
            min: 1, max: 12, dimension: 2,
            calculable: false, orient: 'horizontal', left: 'center', bottom: 8,
            inRange: { color: ['#e8e3d5', '#c9b98a', '#8b6f3e', '#5a4022', '#2c1c0d'] },
            textStyle: { fontSize: 10, color: '#3d484d' }
          },
          series: [{
            name: '出场次数',
            type: 'heatmap',
            data: buildMatrixData(gran),
            label: gran === 'chapter' ? { show: false } : { show: false },
            itemStyle: { borderColor: '#fffdf7', borderWidth: 1 },
            emphasis: { itemStyle: { borderColor: '#8b261d', borderWidth: 1 } }
          }]
        }, true);
      }
      drawMatrix('chapter');

      // 切换按钮
      const btnCh = document.getElementById('matrix-granularity-chapter');
      const btnSeq = document.getElementById('matrix-granularity-seq');
      if (btnCh && btnSeq) {
        btnCh.addEventListener('click', () => { drawMatrix('chapter'); btnCh.classList.add('btn-primary'); btnSeq.classList.remove('btn-primary'); });
        btnSeq.addEventListener('click', () => { drawMatrix('seq'); btnSeq.classList.add('btn-primary'); btnSeq.classList.remove('btn-primary'); });
      }

      // 点击格点 → 跳转阅读（定位到对应门类该人物的首个命中则）
      mchart.on('click', (prm) => {
        const p = topPersons[prm.value[1]];
        if (!p) return;
        const chName = prm.value[3];
        // 从人物 refs 找该门类第一个命中则号（refs 已含部分，否则回退门类首则）
        const refHit = (p.refs || []).find(r => r.startsWith(chName + '_'));
        const seq = refHit ? refHit.split('_')[1] : 1;
        window.location.href = `read.html#entry-${encodeURIComponent(chName)}-${seq}`;
      });
      window.addEventListener('resize', () => mchart.resize());
    }

    // ===== 六、人物关系图谱 · 生卒双轨时间轴（专题深研页）=====
    const topicGraph = document.getElementById('topic-fig-graph');
    const topicTl = document.getElementById('topic-fig-tl');
    // 惰性初始化：初始面板隐藏（display:none）时 echarts init 会在 0 尺寸容器上失败，
    // 故延迟到首次切换到「人物图谱」标签时再渲染（switchTopicTab 触发）。
    let figsInited = false;
    function initFiguresTab() {
      if (figsInited) return;
      figsInited = true;
      if (!topicGraph || !window.SHISHUO_PERSONS || !window.echarts) return;
      const P = window.SHISHUO_PERSONS, D = window.SHISHUO_DATES;
      let focus = null;
      function draw() {
        renderPersonGraph(topicGraph, P, focus ? { focus: [focus] } : {});
        if (topicTl && D) renderPersonTimeline(topicTl, D, focus ? { focus: [focus] } : {});
      }
      draw();
      try {
        const gi = echarts.getInstanceByDom(topicGraph);
        if (gi) gi.on('click', p => {
          if (p && p.data && p.data.name) { focus = p.data.name; draw(); }
        });
      } catch (e) { /* 忽略点击绑定失败 */ }
    }

    // ===== 主题研究交互：关键词实时筛选（名物/地名/品藻）+ 品藻分批加载 =====
    function bindResearchSearch() {
      const R = window.SHISHUO_RESEARCH;
      if (!R) return;
      const wire = (inputId, listId) => {
        const input = document.getElementById(inputId), list = document.getElementById(listId);
        if (!input || !list) return;
        let composing = false, timer = null;
        const apply = () => {
          const q = input.value.trim();
          let shown = 0;
          list.querySelectorAll('[data-rs-item]').forEach(el => {
            const hit = !q || (el.dataset.rsItem || '').indexOf(q) >= 0;
            el.style.display = hit ? '' : 'none';
            if (hit) shown++;
          });
          const empty = list.querySelector('.rs-empty');
          if (q) {
            if (shown === 0 && !empty) {
              list.insertAdjacentHTML('beforeend',
                '<div class="rs-empty col-span-full text-center text-sm py-3" style="color:var(--ink-muted);">无匹配词条（当前关键词：' + esc(q) + '）</div>');
            } else if (empty) empty.style.display = shown === 0 ? '' : 'none';
          } else if (empty) empty.style.display = 'none';
        };
        input.addEventListener('compositionstart', () => { composing = true; });
        input.addEventListener('compositionend', () => { composing = false; clearTimeout(timer); timer = setTimeout(apply, 160); });
        input.addEventListener('input', () => { if (composing) return; clearTimeout(timer); timer = setTimeout(apply, 160); });
      };
      wire('rs-search-art', 'rs-art-list');
      wire('rs-search-place', 'rs-place-list');
      wire('rs-search-appr', 'rs-appr-list');
      // 品藻分批加载：全量 ${R.appraisals.all.length} 条已内嵌，按 40 条递增
      const moreBtn = document.querySelector('[data-rs-more="appr"]');
      if (moreBtn) {
        const list = document.getElementById('rs-appr-list');
        const all = R.appraisals.all;
        let shown = 24;
        const fmt = (n) => { const el = document.getElementById('rs-appr-shown'); if (el) el.textContent = n; };
        fmt(shown);
        moreBtn.addEventListener('click', () => {
          const next = Math.min(all.length, shown + 40);
          for (let i = shown; i < next; i++) {
            const a = all[i];
            list.insertAdjacentHTML('beforeend',
              `<div class="p-3 rounded text-sm leading-7" data-rs-idx="${i}" data-rs-item="${esc((a.phrase + ' ' + a.ch + ' ' + (a.who || '')).trim())}" style="background:#f5efe0; border-left:3px solid var(--celadon);">` +
              `<div class="text-xs mb-1" style="color:var(--seal-red);"><a href="read.html#entry-${encodeURIComponent(a.ch)}-${a.seq}" class="underline"><strong>《${esc(a.ch)}》第 ${a.seq} 则</strong></a>${a.who ? `<span>· 品评者：${esc(a.who)}</span>` : ''}</div>` +
              `<div>「${esc(a.phrase)}」</div></div>`);
          }
          shown = next;
          fmt(shown);
          if (shown >= all.length) moreBtn.parentElement.style.display = 'none';
          // 输入框中的关键词需在加载后重新过滤一次
          const input = document.getElementById('rs-search-appr');
          if (input && input.value.trim()) {
            const q = input.value.trim();
            list.querySelectorAll('[data-rs-item]').forEach(el => {
              el.style.display = (el.dataset.rsItem || '').indexOf(q) >= 0 ? '' : 'none';
            });
          }
        });
      }
    }

    // ===== 七、主题研究（A6）惰性初始化：面板初始隐藏，首次切到该标签时再画 echarts =====
    let researchInited = false;
    function initResearchTab() {
      if (researchInited) return;
      researchInited = true;
      const R = window.SHISHUO_RESEARCH;
      if (!R || !window.echarts) return;
      const barOpt = (dom, cats, vals, color, unit) => {
        if (!dom) return;
        const ch = echarts.init(dom);
        ch.setOption({
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 10, right: 46, top: 16, bottom: 28, containLabel: true },
          xAxis: { type: 'value', name: unit || '次' },
          yAxis: { type: 'category', inverse: true, data: cats,
            axisLabel: { fontSize: 11, color: '#3d484d' },
            axisLine: { lineStyle: { color: '#8a7a5f' } } },
          series: [{ type: 'bar', data: vals, barWidth: '55%',
            itemStyle: { color: color, borderRadius: [0, 3, 3, 0] },
            label: { show: true, position: 'right', formatter: '{c}', fontSize: 10, color: '#5a4632' } }]
        });
        window.addEventListener('resize', () => ch.resize());
      };
      const top20 = (arr, n) => arr.slice(0, n);
      const VOL_COLOR = { '上卷': '#1f4e5f', '中卷': '#8c6200', '下卷': '#8b261d' };
      // 名物 / 地名
      barOpt(document.getElementById('rs-artifact-chart'),
        top20(R.artifacts, 20).map(a => a.name), top20(R.artifacts, 20).map(a => a.count), '#1f4e5f');
      barOpt(document.getElementById('rs-place-chart'),
        top20(R.places, 20).map(a => a.name), top20(R.places, 20).map(a => a.count), '#8b261d');

      // 门类 → 卷次 映射（三卷形制：上卷德行—文学 id1-4、中卷方正—豪爽 id5-13、下卷容止—仇隙 id14-36）
      const volOf = Object.fromEntries(R.density.byChapter.map(d => [d.ch, d.volume]));
      const VOL_ORDER = ['上卷', '中卷', '下卷'];
      const volColor = { '上卷': '#1f4e5f', '中卷': '#8c6200', '下卷': '#8b261d' };

      // 名物 × 门类 热力图（纵轴名物按总次数降序取前 18，横轴命中门类按总频降序取前 15）
      const heatDom = document.getElementById('rs-artifact-heat');
      if (heatDom) {
        const artTops = R.artifacts.slice(0, 18);
        const chFreq = {};
        for (const a of artTops) for (const [k, v] of Object.entries(a.chapters || {})) chFreq[k] = (chFreq[k] || 0) + v;
        const chTops = Object.entries(chFreq).sort((x, y) => y[1] - x[1]).slice(0, 15).map(x => x[0]);
        const data = [];
        artTops.forEach((a, i) => chTops.forEach((k, j) => {
          data.push([j, i, a.chapters[k] || 0]);
        }));
        const hc = echarts.init(heatDom);
        hc.setOption({
          tooltip: { formatter: p => `${chTops[p.value[0]]} · ${artTops[p.value[1]].name}<br/>命中 <b>${p.value[2]}</b> 则` },
          grid: { left: 70, right: 20, top: 8, bottom: 70, containLabel: true },
          xAxis: { type: 'category', data: chTops, splitArea: { show: true },
            axisLabel: { rotate: 55, fontSize: 9, color: '#3d484d' } },
          yAxis: { type: 'category', data: artTops.map(a => a.name),
            axisLabel: { fontSize: 10, color: '#3d484d' } },
          visualMap: { min: 0, max: Math.max(2, ...data.map(d => d[2])), calculable: true, orient: 'horizontal',
            left: 'center', bottom: 0, itemHeight: 90,
            inRange: { color: ['#f5efe0', '#c9a86a', '#8b261d'] } },
          series: [{ type: 'heatmap', data,
            label: { show: false },
            emphasis: { itemStyle: { borderColor: '#3d484d', borderWidth: 1 } } }]
        });
        window.addEventListener('resize', () => hc.resize());
      }

      // 地名 × 卷次 堆叠柱（纵轴地名取前 20，三卷堆叠）
      const placeVolDom = document.getElementById('rs-place-vol');
      if (placeVolDom) {
        const pTops = R.places.slice(0, 20);
        const pv = echarts.init(placeVolDom);
        pv.setOption({
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: [{ data: VOL_ORDER, top: 0, textStyle: { fontSize: 10 } }],
          grid: { left: 10, right: 20, top: 30, bottom: 28, containLabel: true },
          xAxis: { type: 'value', name: '则', axisLabel: { fontSize: 10 } },
          yAxis: { type: 'category', inverse: true, data: pTops.map(a => a.name),
            axisLabel: { fontSize: 10, color: '#3d484d' } },
          series: VOL_ORDER.map(v => ({
            name: v, type: 'bar', stack: 'vol', barWidth: '62%',
            data: pTops.map(a => {
              let s = 0;
              for (const [k, n] of Object.entries(a.chapters || {})) if (volOf[k] === v) s += n;
              return s || '-';
            }),
            itemStyle: { color: volColor[v] }
          }))
        });
        window.addEventListener('resize', () => pv.resize());
      }

      // 注疏密度（36 门平均，按上/中/下三卷着色，可见注疏厚度的卷别差异）
      const dch = R.density.byChapter;
      const densDom = document.getElementById('rs-density-chart');
      if (densDom) {
        const dc = echarts.init(densDom);
        dc.setOption({
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: [{ data: ['上卷', '中卷', '下卷'], top: 0, textStyle: { fontSize: 10 } }],
          grid: { left: 10, right: 46, top: 30, bottom: 54, containLabel: true },
          xAxis: { type: 'category', data: dch.map(d => d.ch),
            axisLabel: { rotate: 55, fontSize: 10, color: '#3d484d' },
            axisLine: { lineStyle: { color: '#8a7a5f' } } },
          yAxis: { type: 'value', name: '倍', axisLabel: { fontSize: 10 } },
          series: ['上卷', '中卷', '下卷'].map(v => ({
            name: v, type: 'bar', barWidth: '60%',
            data: dch.map(d => d.volume === v ? d.avgDensity : '-'),
            itemStyle: { color: VOL_COLOR[v], borderRadius: [3, 3, 0, 0] }
          }))
        });
        window.addEventListener('resize', () => dc.resize());
      }

      // 门类对话密度横向条形（对话体 vs 叙述体）
      const discDom = document.getElementById('rs-discourse-chap');
      if (discDom) {
        const dsc = echarts.init(discDom);
        const disc = R.discourse || {};
        const drows = (disc.byChapter || []).slice().reverse();
        dsc.setOption({
          grid: { left: 58, right: 68, top: 26, bottom: 26 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (ps) => {
            const r = drows[ps[0].dataIndex];
            return `${r.ch}（${r.volume}）　${r.density} 对/千字<br/>引语对 ${r.quotePairs}｜条目 ${r.entries}｜含对话则 ${r.withDialogue}（${r.dialogueEntryRatio}%）`;
          } },
          xAxis: { type: 'value', name: '对／千字', nameTextStyle: { color: '#8b7355' }, splitLine: { lineStyle: { color: '#e8dfc9' } } },
          yAxis: { type: 'category', data: drows.map(r => r.ch),
            axisLine: { lineStyle: { color: '#d8ccb4' } },
            axisLabel: { color: '#4a3f33', fontSize: 11 } },
          series: [{ type: 'bar', barWidth: '62%', data: drows.map(r => ({
            value: r.density,
            itemStyle: { color: r.volume === '上卷' ? '#1f4e5f' : r.volume === '中卷' ? '#8c6200' : '#8b261d' }
          })),
            label: { show: true, position: 'right', fontSize: 10, color: '#5c4a32', formatter: '{c}' },
            markLine: { silent: true, symbol: 'none',
              data: [{ xAxis: +(disc.total ? disc.total.density : 0),
                lineStyle: { color: '#8b261d', type: 'dashed' },
                label: { formatter: '全书均值', color: '#8b261d', fontSize: 10 } }] } }]
        });
        window.addEventListener('resize', () => dsc.resize());
      }

      // 称谓体系：三类形态分门类堆叠条形（横向，36 门）
      const addrDom = document.getElementById('rs-addr-chap');
      if (addrDom) {
        const adc = echarts.init(addrDom);
        const arows = (R.address ? R.address.byChapter : []).slice().reverse();
        adc.setOption({
          grid: { left: 58, right: 76, top: 30, bottom: 26 },
          legend: { data: ['称名', '称字', '称官爵'], textStyle: { color: '#4a3f33', fontSize: 11 }, top: 2 },
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (ps) => {
            const r = arows[ps[0].dataIndex];
            return `${r.ch}<br/>称名 ${r.name}｜称字 ${r.courtesy}｜称官爵 ${r.title}<br/>合计 ${r.total}`;
          } },
          xAxis: { type: 'value', name: '命中次数', nameTextStyle: { color: '#8b7355' }, splitLine: { lineStyle: { color: '#e8dfc9' } } },
          yAxis: { type: 'category', data: arows.map(r => r.ch),
            axisLine: { lineStyle: { color: '#d8ccb4' } },
            axisLabel: { color: '#4a3f33', fontSize: 11 } },
          series: [
            { name: '称名', type: 'bar', stack: 'a', barWidth: '62%', data: arows.map(r => r.name),
              itemStyle: { color: '#1f4e5f' } },
            { name: '称字', type: 'bar', stack: 'a', data: arows.map(r => r.courtesy),
              itemStyle: { color: '#8c6200' } },
            { name: '称官爵', type: 'bar', stack: 'a', data: arows.map(r => r.title),
              itemStyle: { color: '#8b261d', borderRadius: [0, 3, 3, 0] },
              label: { show: true, position: 'right', fontSize: 10, color: '#5c4a32',
                formatter: (p) => arows[p.dataIndex].total } }
          ]
        });
        window.addEventListener('resize', () => adc.resize());
      }

      // 品藻门类分布
      barOpt(document.getElementById('rs-appr-chart'),
        R.appraisals.byChapter.map(x => x.ch), R.appraisals.byChapter.map(x => x.n), '#8c6200', '条');
      // 共现网络（力导向）
      const netDom = document.getElementById('rs-network-chart');
      if (netDom) {
        const net = echarts.init(netDom);
        const clans = [...new Set(R.network.nodes.map(n => n.clan || '门阀未详'))];
        net.setOption({
          tooltip: { formatter: p => p.dataType === 'node'
            ? `<strong>${p.name}</strong><br/>${p.value}` : `${p.data.source} — ${p.data.target}` },
          legend: [{ data: clans, top: 0, textStyle: { fontSize: 10 } }],
          series: [{
            type: 'graph', layout: 'force', roam: true, draggable: true,
            label: { show: true, position: 'right', fontSize: 10 },
            categories: clans.map(g => ({ name: g })),
            data: R.network.nodes.map(n => ({
              name: n.id,
              category: Math.max(0, clans.indexOf(n.clan || '门阀未详')),
              symbolSize: 12 + Math.min(38, Math.round(n.deg / 8)),
              value: `${n.clan || '门阀未详'} · 度值 ${n.deg} · 出场 ${n.entryCount} 则`
            })),
            links: R.network.links.map(l => ({ source: l.s, target: l.t, value: l.w })),
            force: { repulsion: 240, edgeLength: [40, 120] },
            lineStyle: { curveness: 0.1, opacity: 0.45 },
            color: ['#1f4e5f', '#8b261d', '#5c7a6b', '#8c6200', '#4a5568', '#7b4b94', '#a0522d', '#2f6f6a', '#7d5a3c', '#556b2f']
          }]
        });
        window.addEventListener('resize', () => net.resize());
      }
      // 门阀（横条）与引书（横条）
      barOpt(document.getElementById('rs-clan-chart'),
        R.clans.map(k => k.name), R.clans.map(k => k.entrySum), '#1f4e5f', '则');
      barOpt(document.getElementById('rs-book-chart'),
        R.citedBooks.map(b => '《' + b.name + '》'), R.citedBooks.map(b => b.count), '#8b261d', '次');
      // 关键词实时筛选 + 品藻分批加载
      bindResearchSearch();
    }

    // ===== 标签切换（仿三国演义：6 个标签对应面板，切到可见面板时 resize 图表）=====
    function switchTopicTab(key) {
      document.querySelectorAll('.subtabs .subtab').forEach(b => b.classList.toggle('active', b.dataset.tab === key));
      document.querySelectorAll('.subtab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + key || p.dataset.tabGroup === key));
      // 首次切换到「人物图谱」时惰性初始化（容器刚可见，尺寸已就绪）
      if (key === 'figures') initFiguresTab();
      if (key === 'research') initResearchTab();
      // 刚可见面板内所有 echarts 实例 resize（修复隐藏容器初始化 0 尺寸）
      requestAnimationFrame(() => {
        document.querySelectorAll('.subtab-panel.active [data-echarts]').forEach(dom => {
          const i = echarts.getInstanceByDom(dom);
          if (i) i.resize();
        });
      });
    }
    // 绑定标签按钮
    document.querySelectorAll('.subtabs .subtab').forEach(btn => {
      btn.addEventListener('click', () => switchTopicTab(btn.dataset.tab));
    });
    SHISHUO_APP.switchTopicTab = switchTopicTab;

    const allMeipi = typeof WANGSHIMAO_CURATED !== 'undefined' ? WANGSHIMAO_CURATED : [];
    const meipiGrid = document.getElementById('meipi-grid');
    const meipiInput = document.getElementById('meipi-search');
    function renderMeipiList(q) {
      if (!meipiGrid) return;
      const list = q ? allMeipi.filter(w => w.text.includes(q) || String(w.page).includes(q)) : allMeipi.slice(0, 24);
      meipiGrid.innerHTML = list.map(w => `
        <div class="card">
          <div class="flex justify-between items-center mb-2">
            <span class="badge badge-celadon">王世懋眉批 #${w.id}</span>
            <span class="text-xs text-gray-500">原书第 ${w.page} 页</span>
          </div>
          <img src="${esc(w.file)}" loading="lazy" alt="第${w.page}页眉批原影" class="w-full mb-2 border rounded" style="max-height:110px; object-fit:contain; background:#fff; border-color:var(--border-wood);">
          <div class="font-bold text-sm leading-6" style="color: var(--seal-red);">「${esc(w.text)}」</div>
        </div>
      `).join('') + (!q && allMeipi.length > 24 ? `<div class="col-span-full text-center text-xs text-gray-500 py-2">当前默认展示前 24 条，输入关键词可即时检索全部 ${allMeipi.length} 条眉批。</div>` : '');
    }
    renderMeipiList('');
    if (meipiInput) {
      let composing = false, timer = null;
      const applyMeipi = () => renderMeipiList(meipiInput.value.trim());
      meipiInput.addEventListener('compositionstart', () => { composing = true; });
      meipiInput.addEventListener('compositionend', () => { composing = false; clearTimeout(timer); timer = setTimeout(applyMeipi, 180); });
      meipiInput.addEventListener('input', () => { if (composing) return; clearTimeout(timer); timer = setTimeout(applyMeipi, 180); });
    }
  }

  // ========== 专题深研 · 分层考辨卡（L1 文本 / L2 刘孝标注 / L3 余嘉锡笺疏 / L4 刘勃解读） ==========
  function renderEntryCriticalCard(container) {
    container = container || document.getElementById('tab-critical');
    if (!container) return;
    const unified = typeof SHISHUO_UNIFIED !== 'undefined' ? SHISHUO_UNIFIED : null;
    const yjs = typeof SHISHUO_YUJIASHU !== 'undefined' ? SHISHUO_YUJIASHU : null;
    const modern = typeof SHISHUO_MODERN !== 'undefined' ? SHISHUO_MODERN : null;
    if (!unified) return;

    // 保留上一次选择的条目（onchange 重渲染时避免 select 重置）
    const prevSel = container.querySelector('#entry-critical-select');
    const prevVal = prevSel ? prevSel.value : '';

    const chapterNames = unified.map(c => c.title);
    const seqOptions = unified.map(c =>
      c.items.map(it => `<option value="${c.title}_${it.seq}">${c.title} · 第${it.seq}则</option>`).join('')
    ).join('');

    function badge(verdict) {
      if (!verdict) return '';
      const map = {
        '史实·信': { t: '信史实录', c: 'badge-fact' },
        '史实·润色': { t: '史实·略润色', c: 'badge-celadon' },
        '虚构·传说': { t: '虚构·传说', c: 'badge-seal' },
        '传说·润色': { t: '传说·润色', c: 'badge-seal' }
      };
      const m = map[verdict] || { t: verdict, c: 'badge-default' };
      return `<span class="badge ${m.c}">${esc(m.t)}</span>`;
    }

    function jsSummary(key) {
      const y = yjs && yjs.data[key];
      if (!y || (!y.js && !y.xw)) return [];
      const out = [];
      if (y.xw && y.xw.length) out.push({ who: '余嘉锡', label: '小字考辨', head: '小字', text: y.xw[0].text || y.xw[0] });
      for (const j of (y.js || []).slice(0, 3)) {
        for (const p of (j.parts || [])) out.push({ who: p.who || '余嘉锡', label: p.who || '笺疏', head: p.head || '', text: p.text || '' });
      }
      return out.slice(0, 5);
    }

    function modernCard(key) {
      if (!modern || !modern.byEntry) return '';
      const hit = modern.byEntry[key];
      if (!hit) return '';
      const e = modern.essays[hit.eid];
      if (!e) return '';
      const X = window.SHISHUO_MODERN_EXCERPTS;
      const xr = X && X.excerpts ? X.excerpts.find(x => x.eid === e.id) : null;
      const exBox = xr && xr.paras && xr.paras.length
        ? `<details class="modern-fig-details mt-2" open>
            <summary class="modern-fig-summary">📖 刘勃原文节选<span class="excerpt-badge">第 ${e.id} 篇</span><span class="excerpt-book">${esc(essayTitle(xr.title))} · ${xr.paras.length} 段 ${xr.paras.join('').length} 字</span></summary>
            <div class="modern-excerpt-body" style="max-height:360px;">
              ${xr.paras.map(p => `<p class="modern-excerpt-p">${esc(p)}</p>`).join('')}
              <div class="modern-excerpt-src">— 节选自刘勃《世说俗谈》第 ${e.id} 篇（浙江文艺出版社，2023）</div>
            </div>
          </details>`
        : '';
      return `<div class="modern-excerpt" style="margin-top:0; box-shadow:none;">
        <div class="text-xs mb-1" style="color:#2f4b6e; font-weight:700;">L4 · 今人解读 · 刘勃《世说俗谈》</div>
        <div class="font-bold" style="color:#2f4b6e;">${esc(e.title)} <span class="text-xs" style="color:#7b8aa0;">（${esc(e.part)}）</span></div>
        ${e.figure && e.figure !== '—' ? `<div class="text-xs mt-1" style="color:#33465e;">中心人物：${esc(e.figure)}</div>` : ''}
        <div class="modern-gist" style="margin-top:8px;"><span class="modern-gist-label">【刘勃论点】</span>${esc(e.gist || '')}</div>
        ${exBox}
      </div>`;
    }

    function render() {
      const sel = document.getElementById('entry-critical-select');
      if (!sel || !sel.value) return;
      const [chName, seqStr] = sel.value.split('_');
      const ch = unified.find(c => c.title === chName);
      const item = ch && ch.items.find(it => it.seq === Number(seqStr));
      const box = document.getElementById('entry-critical-card');
      if (!box || !item) return;

      const key = `${chName}_${item.seq}`;
      const layers = [];
      if (item.simp) layers.push({ no: 'L1', t: '通行文本', who: '原文', head: '', text: item.simp, style: 'background:#fff; border-left:3px solid var(--celadon);' });
      if (item.anno) layers.push({ no: 'L2', t: '刘孝标注', who: '刘孝标', head: '注', text: item.anno, style: 'background:#fbf8f0; border-left:3px solid #5a4632;' });
      for (const j of jsSummary(key)) {
        layers.push({ no: 'L3', t: '余嘉锡《笺疏》', who: j.who, head: j.head, text: j.text, style: 'background:#f5efe0; border-left:3px solid var(--seal-red);' });
      }

      box.innerHTML = `
        <section class="ancient-box">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 class="text-lg font-bold m-0" style="color: var(--celadon);">《${esc(chName)}》第 ${item.seq} 则 · 分层考辨</h3>
              <div class="text-xs mt-1" style="color:var(--ink-muted);">四层文本 · 历代注家据点比对</div>
            </div>
            <div>${badge(item.verdict)}</div>
          </div>
          <div class="space-y-3">
            ${layers.map(L => `
              <div class="p-3 rounded text-sm leading-7" style="${L.style}">
                <div class="text-xs mb-1" style="color:var(--seal-red);">${L.no} · ${esc(L.t)}${L.head ? ' <span style="color:var(--ink-muted);">— ' + esc(L.head) + '</span>' : ''}</div>
                <div style="color:var(--ink-dark);">${esc(L.text)}</div>
              </div>`).join('')}
            ${modernCard(key)}
            ${item.baihua ? `<div class="p-3 rounded text-sm leading-7" style="background:#f0f5f5; border-left:3px solid #6b8f7f;">
              <div class="text-xs mb-1" style="color:#3f6f5f;">白话导读</div>
              <div>${esc(item.baihua)}</div>
            </div>` : ''}
          </div>
          <details class="mt-3">
            <summary class="cursor-pointer text-sm font-semibold" style="color: var(--celadon);">🔎 该则全部笺疏条目（点击展开）</summary>
            <div class="space-y-2 mt-3" id="entry-critical-all"></div>
          </details>
        </section>
      `;
      const allBox = document.getElementById('entry-critical-all');
      if (allBox) {
        const y = yjs && yjs.data[key];
        const all = [];
        if (y) {
          for (const j of (y.js || [])) for (const p of (j.parts || [])) all.push(`<div class="text-xs p-2 rounded" style="background:#f5efe0;"><b>${esc(p.who || '余嘉锡')}</b>：${esc(p.text || '')}</div>`);
          for (const x of (y.xw || [])) all.push(`<div class="text-xs p-2 rounded" style="background:#fbf8f0;"><b>小字</b>：${esc(typeof x === 'string' ? x : x.text || '')}</div>`);
        }
        allBox.innerHTML = all.join('') || '<div class="text-xs text-gray-500">该则笺疏暂无条目。</div>';
      }
    }

    container.innerHTML = `
      <section>
        <h2 class="ink-title text-xl">分层考辨卡 · 逐则四层文本比对</h2>
        <p class="text-sm leading-7" style="color: var(--ink-muted);">
          以单则为单元，自上而下分层呈现 <strong>L1 通行文本 → L2 刘孝标注 → L3 余嘉锡《世说新语笺疏》 → L4 刘勃《世说俗谈》</strong>，
          供学术研究比对历代注家异同与虚实判定。
        </p>
        <div class="ancient-box p-4 mb-3">
          <label class="block text-xs font-bold mb-1" style="color:var(--celadon);" for="entry-critical-select">选择条目（36 门 1,130 则）</label>
          <select id="entry-critical-select" onchange="SHISHUO_APP.renderEntryCriticalCard(document.getElementById('tab-critical'))" class="block w-full max-w-xl p-2 rounded border" style="border-color: var(--border-wood); background:#fffdf7; font-size:14px;">
            ${seqOptions}
          </select>
        </div>
        <div id="entry-critical-card"></div>
      </section>
    `;
    const sel = container.querySelector('#entry-critical-select');
    if (sel && prevVal) sel.value = prevVal;
    render();
  }

  // ========== 人物志 (figures.html) ==========
  function renderFigures(root) {
    const P = (typeof SHISHUO_PERSONS !== 'undefined' && SHISHUO_PERSONS) || { meta: {}, persons: [], edges: [] };
    const gte5 = (P.persons || []).filter(p => p.entryCount >= 5).length;
    const D = (typeof SHISHUO_DATES !== 'undefined' && SHISHUO_DATES) || { events: [], persons: [] };
    let tab = 'wall';
    let keyword = '';
    let clanFilter = '';

    function personCard(p) {
      const first = p.firstRef ? `<a href="read.html#entry-${p.firstRef.chapter}-${p.firstRef.seq}" class="text-xs underline" style="color:var(--celadon);">首见 · ${esc(p.firstRef.chapter)}第${p.firstRef.seq}则</a>` : '';
      return `
        <div class="card">
          <div class="flex justify-between items-baseline mb-2">
            <h3 class="ink-title text-lg">${esc(p.name)}${p.courtesy ? ` <span class="text-sm font-normal" style="color:var(--ink-muted);">字 ${esc(p.courtesy)}</span>` : ''}</h3>
            <span class="badge ${p.clan ? 'badge-celadon' : 'badge-gray'}">${esc(p.clan || '门阀未详')}</span>
          </div>
          <div class="text-xs text-gray-600 mb-2 space-x-2">
            <span>出现 <b class="text-seal">${p.entryCount}</b> 则</span>
            ${p.native ? `<span>籍贯 ${esc(p.native)}</span>` : ''}
            ${p.sobriquet ? `<span>小字 ${esc(p.sobriquet)}</span>` : ''}
          </div>
          <div class="flex flex-wrap gap-1 mb-2">
            ${(p.chapters || []).slice(0, 8).map(c => `<span class="badge badge-ink">${esc(c)}</span>`).join('')}
            ${p.chapters && p.chapters.length > 8 ? `<span class="text-xs text-gray-400">等 ${p.chapters.length} 门</span>` : ''}
          </div>
          <div class="text-xs">${first}</div>
        </div>`;
    }

    function draw() {
      const persons = P.persons || [];
      const clans = Object.keys(P.meta.clanCount || {}).sort((a, b) => P.meta.clanCount[b] - P.meta.clanCount[a]);
      let list = persons;
      if (clanFilter) list = list.filter(p => p.clan === clanFilter);
      if (keyword) list = list.filter(p => (p.name + (p.courtesy || '') + (p.clan || '') + (p.native || '')).includes(keyword));

      root.innerHTML = `
        <div class="hero mb-6">
          <h1 class="ink-title text-3xl">人物志</h1>
          <p class="text-sm leading-7" style="color: var(--ink-muted);">
            以《世说新语》36 门 1,130 则正文与刘孝标注为语料，回搜考订名士其人、其字、其门阀、其出场门类；
            人物关系由同则共现自动建边，时间轴采「历史大事」与「名士生卒」双轨并行。
          </p>
          <div class="flex flex-wrap gap-3 mt-3 text-sm">
            <span class="badge badge-seal">收录 ${P.meta.total} 人</span>
            <span class="badge badge-celadon">有表字 ${P.meta.withCourtesy} 人</span>
            <span class="badge badge-celadon">标门阀 ${P.meta.withClan} 人</span>
            <span class="badge badge-ink">五则以上 ${gte5} 人</span>
            <span class="badge badge-ink">关系边 ${P.meta.edgeCount}</span>
            <span class="badge badge-ink">历史大事 ${(D.events || []).length}</span>
          </div>
        </div>
        <div class="subtabs">
          <button class="subtab ${tab === 'wall' ? 'active' : ''}" data-tab="wall">👤 名士卡片墙</button>
          <button class="subtab ${tab === 'graph' ? 'active' : ''}" data-tab="graph">🕸️ 人物关系图谱</button>
          <button class="subtab ${tab === 'timeline' ? 'active' : ''}" data-tab="timeline">🕰️ 双轨时间轴</button>
        </div>
        ${tab === 'wall' ? `
          <div class="mb-4 flex flex-wrap items-center gap-3">
            <input id="fig-search" value="${esc(keyword)}" placeholder="检索姓名、表字、门阀、籍贯……"
              class="px-3 py-2 border rounded" style="min-width:260px; border-color: var(--border-wood); background: var(--card-bg);">
            <div class="flex flex-wrap gap-1">
              <button class="badge ${!clanFilter ? 'badge-seal' : 'badge-gray'}" data-clan="">全部门阀</button>
              ${clans.map(c => `<button class="badge ${clanFilter === c ? 'badge-seal' : 'badge-gray'}" data-clan="${esc(c)}">${esc(c)} ${P.meta.clanCount[c]}</button>`).join('')}
            </div>
          </div>
          <div class="card-grid">${list.slice(0, 200).map(personCard).join('')}</div>
          ${list.length > 200 ? `<p class="text-xs text-gray-500 mt-3">已显示前 200 人，共 ${list.length} 人；请用检索或门阀筛选缩小范围。</p>` : ''}
        ` : ''}
        <div id="fig-extra"></div>
      `;

      root.querySelectorAll('.subtab').forEach(b => { b.onclick = () => { tab = b.dataset.tab; draw(); }; });
      const si = root.querySelector('#fig-search');
      if (si) si.oninput = () => { keyword = si.value; draw(); const ni = root.querySelector('#fig-search'); if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } };
      root.querySelectorAll('[data-clan]').forEach(b => { b.onclick = () => { clanFilter = b.dataset.clan; draw(); }; });

      const extra = root.querySelector('#fig-extra');
      if (tab === 'graph') renderPersonGraph(extra, P);
      else if (tab === 'timeline') renderPersonTimeline(extra, D);
    }

    draw();
  }

  // ===== 人物关系图谱（模块级，figures 与 read 批注层复用）=====
  let __figGraphSeq = 0;
  function renderPersonGraph(box, P, opts) {
    const focusNames = (opts && opts.focus) || [];
    const gid = 'fig-graph-' + (++__figGraphSeq);
    box.innerHTML = `
      <div class="ancient-box p-4">
        <p class="text-xs text-gray-600 mb-3">${focusNames.length
          ? `聚焦刘勃篇目中心人物：<b style="color:var(--seal-red);">${focusNames.map(esc).join('、')}</b>（高亮放大）；其余为同篇共现名士。`
          : '节点为出场 5 则以上的名士，颜色区分门阀；连线粗细为同则共现次数。支持拖拽与缩放。'}</p>
        <div id="${gid}" style="width:100%; height:${focusNames.length ? 380 : 600}px;"></div>
      </div>`;
    if (!window.echarts) return;
    const chart = echarts.init(document.getElementById(gid));
    let main = (P.persons || []).filter(p => p.entryCount >= 5).slice(0, 90);
    let activeFocus = focusNames;
    if (focusNames.length) {
      const fset = new Set(focusNames);
      main = main.filter(p => fset.has(p.name) || (P.edges || []).some(e => (e.s === p.name && fset.has(e.t)) || (e.t === p.name && fset.has(e.s))));
      if (!main.length) { main = (P.persons || []).filter(p => fset.has(p.name)); }
      if (!main.length) { main = (P.persons || []).filter(p => p.entryCount >= 5).slice(0, 90); activeFocus = []; }
    }
    const idSet = new Set(main.map(p => p.id));
    const clans = [...new Set(main.map(p => p.clan || '门阀未详'))];
    const focus = new Set(activeFocus);
    const nodes = main.map(p => ({
      name: p.name,
      category: Math.max(0, clans.indexOf(p.clan || '门阀未详')),
      symbolSize: focus.has(p.name) ? 30 + Math.min(30, p.entryCount) : 14 + Math.min(26, p.entryCount * 0.8),
      itemStyle: focus.has(p.name) ? { borderColor: '#8b261d', borderWidth: 3 } : {},
      value: `${p.clan || '门阀未详'} · 出场 ${p.entryCount} 则 · 字 ${p.courtesy || '未详'}`
    }));
    const links = (P.edges || []).filter(e => idSet.has(e.s) && idSet.has(e.t))
      .map(e => ({ source: e.s, target: e.t, label: { show: true, formatter: e.w, fontSize: 9, color: '#8a7a5c' } }));
    chart.setOption({
      tooltip: { formatter: p => p.dataType === 'node' ? `<strong>${p.name}</strong><br/>${p.value}` : `${p.data.source} — ${p.data.target}` },
      legend: [{ data: clans, top: 0, textStyle: { fontSize: 10 } }],
      series: [{
        type: 'graph', layout: 'force', roam: true, draggable: true,
        label: { show: true, position: 'right', fontSize: 10 },
        categories: clans.map(g => ({ name: g })),
        data: nodes, links,
        force: { repulsion: focusNames.length ? 260 : 320, edgeLength: [60, 140] },
        lineStyle: { curveness: 0.1, opacity: 0.5 },
        color: ['#1f4e5f', '#8b261d', '#5c7a6b', '#8c6200', '#4a5568', '#7b4b94', '#a0522d', '#2f6f6a', '#7d5a3c', '#556b2f']
      }]
    });
    window.addEventListener('resize', () => chart.resize());
  }

  // ===== 人物生卒双轨时间轴（模块级，figures 与 read 批注层复用）=====
  function renderPersonTimeline(box, D, opts) {
    const events = D.events || [];
    const dtp = (D.persons || []).slice();
    const focusNames = (opts && opts.focus) || [];
    if (focusNames.length) {
      const fset = new Set(focusNames);
      // 篇目聚焦：历史大事取其涉及人物与聚焦者相交者；名士生卒仅保留聚焦者与其共事者
      const evF = events.filter(e => (e.persons || []).some(p => fset.has(p)));
      const hasPerson = dtp.some(p => fset.has(p.name) || (p.birth && p.death && fset.has(p.name)));
      // 聚焦者既无生卒记录、也无相关史事：时间轴对该人物无意义，清空并隐藏（不渲染误导性的全量回退）
      if (!evF.length && !hasPerson) {
        if (box) box.innerHTML = '';
        return false;
      }
      const keep = new Set(focusNames);
      (evF.flatMap(e => e.persons || [])).forEach(p => keep.add(p));
      // 仅保留有生卒数据且与聚焦同世（或即聚焦）者
      const rel = dtp.filter(p => keep.has(p.name) || (evF.some(e => (e.persons || []).includes(p.name))));
      const y0f = evF.length ? Math.min(...evF.map(e => e.year)) : Math.min(...rel.filter(p => p.birth).map(p => p.birth));
      const y1f = evF.length ? Math.max(...evF.map(e => e.year)) : Math.max(...rel.filter(p => p.death).map(p => p.death));
      const rel2 = rel.filter(p => p.birth && p.death && (p.birth < y1f + 30) && (p.death > y0f - 30));
      // 无生卒数据的聚焦者以大事年代近似段呈现
      const noBirth = focusNames.filter(n => !rel2.some(p => p.name === n));
      const rel3 = rel2.slice();
      for (const n of noBirth) {
        if (!rel3.some(p => p.name === n)) {
          rel3.push({ name: n, courtesy: '', birth: y0f, death: y1f, era: '（据相关史事年代近似）', note: '', chapters: [] });
        }
      }
      return renderMiniTimeline(box, { events: evF, persons: rel3, note: evF.length ? `聚焦「${focusNames.join('、')}」相关史事与人物；无生卒者以相关史事年代近似` : `聚焦「${focusNames.join('、')}」生卒年段（无相关史事记录）` });
    }
    return renderMiniTimeline(box, { events, persons: dtp, note: '' });
  }

  // ===== 时间轴通用渲染体（供 renderPersonTimeline 聚焦/全量两用）=====
  function renderMiniTimeline(box, data) {
    const events = data.events || [];
    const dtp = data.persons || [];
    const years = [...new Set([...events.map(e => e.year), ...dtp.flatMap(p => [p.birth, p.death].filter(Boolean))])].sort((a, b) => a - b);
    const [y0, y1] = [Math.min(...years), Math.max(...years)];
    const pos = y => Math.round(((y - y0) / (y1 - y0)) * 100);
    box.innerHTML = `
      <div class="ancient-box p-5 overflow-x-auto">
        ${data.note ? `<p class="text-xs mb-3" style="color:var(--seal-red);">${esc(data.note)}</p>` : ''}
        <h2 class="ink-title text-lg mb-3">上轨 · 魏晋历史大事（${events.length} 件）</h2>
        <div class="space-y-2">
          ${events.map(e => `
            <div class="flex gap-3 items-baseline text-sm">
              <span class="w-14 shrink-0 font-mono text-seal text-right">${e.year}</span>
              <span class="w-28 shrink-0 text-xs" style="color:var(--ink-muted);">${esc(e.era || '')}</span>
              <div>
                <b>${esc(e.name)}</b>
                ${e.place ? `<span class="text-xs" style="color:var(--ink-muted);">· ${esc(e.place)}</span>` : ''}
                <div class="text-xs" style="color:var(--ink-muted);">${esc(e.desc || '')}</div>
              </div>
            </div>`).join('')}
        </div>
        <h2 class="ink-title text-lg mt-6 mb-3">下轨 · 名士生卒年段（${dtp.length} 人）</h2>
        <div class="relative" style="min-width:900px; height:${40 + dtp.length * 26}px;">
          ${dtp.map((p, i) => `
            <div class="flex items-center gap-2" style="height:26px;">
              <span class="w-20 shrink-0 text-xs">${esc(p.name)}${p.courtesy ? `<span style="color:var(--ink-muted);"> 字${esc(p.courtesy)}</span>` : ''}</span>
              <div class="relative flex-1" style="height:12px;">
                <div class="absolute top-0" style="left:${pos(p.birth)}%; width:${Math.max(2, pos(p.death || p.birth) - pos(p.birth))}%; height:12px; background:var(--celadon); border-radius:6px; opacity:.75;"
                  title="${esc(p.name)} ${p.birth}—${p.death || '?'}"></div>
              </div>
              <span class="w-24 shrink-0 text-xs" style="color:var(--ink-muted);">${p.birth}—${p.death || '?'}</span>
            </div>`).join('')}
          <div class="flex items-center gap-2 mt-2" style="height:18px;">
            <span class="w-20 shrink-0"></span>
            <div class="flex-1 flex justify-between text-xs" style="color:var(--ink-muted);">
              <span>${y0}</span><span>${Math.round((y0 + y1) / 2)}</span><span>${y1}</span>
            </div>
            <span class="w-24 shrink-0"></span>
          </div>
        </div>
      </div>`;
  }

  function appInit(page) {
    const root = document.getElementById('main-content');
    if (!root) return;
    if (page === 'home') renderHome(root);
    else if (page === 'read') renderRead(root);
    else if (page === 'graph') renderGraph(root);
    else if (page === 'ontology') renderOntology(root);
    else if (page === 'research') renderResearch(root);
    else if (page === 'topics') { renderTopics(root); renderEntryCriticalCard(document.getElementById('tab-critical')); }
  else if (page === 'figures') renderFigures(root);
  }

  return { appInit, renderEntryCriticalCard };
})();

// ============================================================
// 文言深层讲解卡（gloss-modal）全局事件绑定
// ⓘ 图标点击 → 弹出讲解卡；ESC 或点 modal 背景 → 关闭
// ============================================================
document.addEventListener('click', (e) => {
  const modal = document.getElementById('gloss-modal');
  if (!modal) return;
  if (e.target.classList && (e.target.classList.contains('note-icon') || e.target.classList.contains('anno-n'))) {
    e.stopPropagation();
    const key = e.target.dataset.note;
    const entry = (typeof SHISHUO_GLOSS_ENTRIES !== 'undefined' && SHISHUO_GLOSS_ENTRIES[key]) || null;
    if (entry) {
      const gcIcon = document.getElementById('gc-icon');
      const gcTitle = document.getElementById('gc-title');
      const gcCat = document.getElementById('gc-cat');
      const gcBody = document.getElementById('gc-body');
      const gcTip = document.getElementById('gc-tip');
      if (gcIcon) gcIcon.textContent = entry.icon || key;
      if (gcTitle) gcTitle.textContent = entry.title;
      if (gcCat) gcCat.textContent = entry.category;
      if (gcBody) {
        gcBody.innerHTML = entry.levels.map(l => `
          <div class="gc-level">
            <div class="gc-lv-tag">${l.tag}</div>
            <div class="gc-lv-body">
              <div class="gc-lv-head">${l.head}</div>
              <div class="gc-lv-desc">${l.body}</div>
            </div>
          </div>
        `).join('');
      }
      if (gcTip) gcTip.textContent = entry.tip || '';
      modal.classList.remove('hidden');
    }
  } else if (e.target === modal || e.target.classList && e.target.classList.contains('gc-close')) {
    modal.classList.add('hidden');
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('gloss-modal');
    if (modal) modal.classList.add('hidden');
  }
});
