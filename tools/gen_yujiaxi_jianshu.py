# -*- coding: utf-8 -*-
"""
从「中华典藏」《世说新语笺疏》(余嘉锡) 分门全文页抓取、切分并结构化，
生成阅读器「余嘉锡笺疏分层考辨」层所需数据：

  data/yujiaxi-jianshu.json   —— 规范化数据源（逐门·逐则：校文 + 笺疏分条 + 各家分层）
  data/yujiaxi-jianshu.js     —— 运行时产物（window.SHISHUO_YUJIASHU = {...}，供 <script> 直接加载）

切分策略：
  1) 以本站已有 1130 则简体正文为锚，顺序匹配典藏页的正文段（容忍刘注插入与异体字，
     覆盖度 >= 0.85），从而把每一门切成 1130 则的段落区间；
  2) 每则区间内识别【校文】/【笺疏】标记，收拢内容段；
  3) 笺疏按 〔一〕〔二〕… 分条，条内按「嘉锡案 / 程炎震 / 李慈铭 / 李详 …」分层。

依赖：仅标准库 + 联网抓取。已抓取的页面可缓存到 --cache 目录以减少重复请求。
"""
import re, os, sys, json, html, time, argparse
from difflib import SequenceMatcher

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DC_BASE = 'https://www.diancang.xyz/leishuwenji/shishuoxinyujianshu/%s.html'

# 门标题 -> 中华典藏页码 id
IDS = {
    '德行':'111642','言语':'111643','政事':'111644','文学':'111645','方正':'111646','雅量':'111647',
    '识鉴':'111648','赏誉':'111679','品藻':'111680','规箴':'111681','捷悟':'111682','夙惠':'111683',
    '豪爽':'111684','容止':'111685','自新':'111686','企羡':'111687','伤逝':'111688','栖逸':'111689',
    '贤媛':'111690','术解':'111691','巧艺':'111692','宠礼':'111693','任诞':'111694','简傲':'111695',
    '排调':'111696','轻诋':'111697','假谲':'111698','黜免':'111699','俭啬':'111700','汰侈':'111701',
    '忿狷':'111702','谗险':'111703','尤悔':'111704','纰漏':'111705','惑溺':'111706','仇隙':'111707',
}

# 嫁疏分层：可识别的近人/余氏署名
LAYER = re.compile(
    r'(嘉锡(?:又)?案[：:]|'
    r'(?:程炎震|程氏|李慈铭|慈铭|李氏|李详|孙志祖|志祖|陈寅恪|寅恪|刘盼遂|王先谦|'
    r'杨守敬|杨慎|郝懿行|沈钦韩|惠栋|胡三省|钱大昕|王鸣盛|赵翼|顾炎武|阎若璩|何焯|'
    r'卢文弨|焦循|俞樾|孙诒让|周祖谟|罗振玉|王国维|傅增湘|叶德辉|章学诚|徐震堮|杨勇)'
    r'(?:又)?(?:云|案)[：:])')
WHOMAP = {
    '嘉锡':'嘉锡案','嘉锡又':'嘉锡案','程炎震':'程炎震','程氏':'程炎震','李慈铭':'李慈铭',
    '慈铭':'李慈铭','李氏':'李慈铭','李详':'李详','孙志祖':'孙志祖','志祖':'孙志祖',
    '陈寅恪':'陈寅恪','寅恪':'陈寅恪',
}
# 余嘉锡本人按语 -> 主层
OWNER = {'嘉锡案'}


def fetch(url, cache=None):
    if cache:
        fp = os.path.join(cache, url.rsplit('/', 1)[-1])
        if os.path.exists(fp):
            return open(fp, encoding='utf-8').read()
    import urllib.request
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; shishuo-ontology-builder)'})
    with urllib.request.urlopen(req, timeout=40) as r:
        data = r.read().decode('utf-8', 'replace')
    if cache:
        os.makedirs(cache, exist_ok=True)
        open(os.path.join(cache, url.rsplit('/', 1)[-1]), 'w', encoding='utf-8').write(data)
    time.sleep(0.4)
    return data


def get_blocks(page_html):
    """抓取正文容器内的全部 <p>，去标签、归一空白。"""
    m = re.search(r'<div id="content"[^>]*>(.*?)</div>\s*</div>', page_html, re.S) \
        or re.search(r'<div id="content"[^>]*>(.*?)</div>', page_html, re.S)
    ps = re.findall(r'<p[^>]*>(.*?)</p>', m.group(1), re.S)
    out = []
    for p in ps:
        t = re.sub(r'\s+', '', html.unescape(re.sub(r'<[^>]+>', '', p)))
        if t:
            out.append(t)
    return out


def norm(s):
    """匹配用归一化：去掉 〔n〕 标记与所有非汉字字符。"""
    return re.sub(r'[^\u4e00-\u9fff]', '', re.sub(r'〔[^〕]*〕', '', s))


def is_marker(t):
    return t.startswith('【')


def cover(S, B):
    return sum(b.size for b in SequenceMatcher(None, S, B, autojunk=False).get_matching_blocks()) / len(S)


def split_layers(text):
    """把一个笺疏条目按署名切成若干层；层内文本剔除开头的署名标记。"""
    marker = LAYER
    ms = list(marker.finditer(text))
    if not ms:
        return [{'who': '', 'label': '', 'text': text}]
    parts = []
    if ms[0].start() > 0:
        parts.append({'who': '', 'label': '', 'text': text[:ms[0].start()]})
    for n, m in enumerate(ms):
        raw = m.group(1)
        core = re.sub(r'(又)?(云|案).*$', '', raw).replace('又', '')
        label = WHOMAP.get(core, core)
        end = ms[n + 1].start() if n + 1 < len(ms) else len(text)
        seg = text[m.start():end]
        who_seg = text[m.start():m.end()]
        body = text[m.end():end]          # 去掉开头署名
        parts.append({'who': core, 'label': label, 'head': who_seg, 'text': body})
    return parts


def load_bodies():
    """读取 data/shishuo-unified.js 的简体正文（1130 则）。"""
    src = open(os.path.join(ROOT, 'data', 'shishuo-unified.js'), encoding='utf-8').read()
    src = '\n'.join(l for l in src.split('\n') if not l.strip().startswith('//')).strip()
    src = re.sub(r'^const SHISHUO_UNIFIED\s*=\s*', '', src)
    src = re.sub(r';\s*$', '', src)
    return json.loads(src)


def build(cache=None):
    chapters = load_bodies()
    out, meta = {}, {'entries': 0, 'with_jianshu': 0, 'jianshu_items': 0, 'with_xiaowen': 0, 'xiaowen_items': 0}
    for ch in chapters:
        title = ch['title']
        page = fetch(DC_BASE % IDS[title], cache)
        blocks = get_blocks(page)
        nb = [norm(b) for b in blocks]
        bodies = [norm(it.get('simp') or '') for it in ch['items']]
        bi, starts, spans = 0, [], []
        for S in bodies:
            found, span = -1, None
            for i in range(bi, len(blocks)):
                if is_marker(blocks[i]):
                    continue
                if cover(S, nb[i]) < 0.30:
                    continue
                acc, used, cov, j = nb[i], [i], cover(S, nb[i]), i + 1
                while cov < 0.85 and j < len(blocks) and not is_marker(blocks[j]) and len(used) < 3:
                    acc += nb[j]; used.append(j); cov = cover(S, acc); j += 1
                if cov >= 0.85:
                    found, span = i, used
                    break
            starts.append(found); spans.append(span)
            bi = (span[-1] + 1) if span else bi
        N = len(bodies)
        for k in range(N):
            last = spans[k][-1]
            nxt = starts[k + 1] if k + 1 < N else len(blocks)
            region = blocks[last + 1:nxt]
            sec, xw, js = None, [], []
            for b in region:
                if b == '【笺疏】':
                    sec = 'js'; continue
                if b.startswith('【校文】'):
                    sec = 'xw'
                    rest = re.sub(r'^【校文】', '', b)
                    if rest:
                        xw.append(rest)
                    continue
                if is_marker(b):
                    sec = None; continue
                if sec == 'js':
                    js.append(b)
                elif sec == 'xw':
                    xw.append(b)
            # 笺疏分条
            items = []
            for b in js:
                m = re.match(r'^〔([^〕]+)〕(.*)$', b)
                if m:
                    items.append({'no': m.group(1), 'text': m.group(2)})
                elif items:
                    items[-1]['text'] += b
                else:
                    items.append({'no': '', 'text': b})
            for it in items:
                it['parts'] = split_layers(it['text'])
                del it['text']
            # 仅保留有条目的则
            if not xw and not items:
                continue
            key = '%s_%d' % (title, k + 1)
            out[key] = {'ch': title, 'seq': k + 1, 'xw': xw, 'js': items}
            meta['entries'] += 1
            if items:
                meta['with_jianshu'] += 1
                meta['jianshu_items'] += len(items)
            if xw:
                meta['with_xiaowen'] += 1
                meta['xiaowen_items'] += len(xw)
    meta['source'] = '中华典藏《世说新语笺疏》（余嘉锡撰，周祖谟等整理）逐门全文'
    meta['generated'] = time.strftime('%Y-%m-%d %H:%M')
    meta['note'] = '正文缺字/生僻字处，源页以 ? □ 等占位符呈现，本站照录未改。'
    return {'_meta': meta, 'data': out}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', default=None, help='已抓取页面的缓存目录')
    args = ap.parse_args()
    result = build(args.cache)
    meta, data = result['_meta'], result['data']

    json_path = os.path.join(ROOT, 'data', 'yujiaxi-jianshu.json')
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, separators=(',', ':'))

    js_path = os.path.join(ROOT, 'data', 'yujiaxi-jianshu.js')
    with open(js_path, 'w', encoding='utf-8') as f:
        f.write('// 余嘉锡《世说新语笺疏》分层考辨数据（由 tools/gen_yujiaxi_jianshu.py 生成）\n')
        f.write('window.SHISHUO_YUJIASHU = ')
        json.dump(result, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')

    print('生成完成：')
    print('  条目 %d 则（有校文 %d / 有笺疏 %d）' % (meta['entries'], meta['with_xiaowen'], meta['with_jianshu']))
    print('  笺疏条目 %d 条；校文条目 %d 条' % (meta['jianshu_items'], meta['xiaowen_items']))
    print('  JSON %s (%.2f MB)' % (json_path, os.path.getsize(json_path) / 1e6))
    print('  JS   %s (%.2f MB)' % (js_path, os.path.getsize(js_path) / 1e6))


if __name__ == '__main__':
    main()
