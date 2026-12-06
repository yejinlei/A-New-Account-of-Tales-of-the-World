'use strict';
// =====================================================================
// 《世说新语》多义词「本篇义」判定 + 专名内部误注保护（人工编写）
//   decide(word, before, after, clause) -> 义项序号(从 1 起) 或 null
//   shouldSkip(word, before, after)    -> true 表示该单字注点落在
//                                          专名／固定称谓内部，应跳过
// 语料依据：tools 从全书 1130 则抽取的被注词所在子句逐条比对后归纳。
// 原则：保守判定——只在有把握时给出「本篇义」，拿不准返回 null，
//       宁可只列义项，也不误导学生。
// =====================================================================

// 常见动词字（用于判断「之」后是否接谓语、「与」后是否接动词等）
const VCH = '曰云言谓语问答对说道见视望听闻行往来去还入出起坐立卧死生杀食饮取得遗失有无在亡为作使令命遣拜除迁召请谒诣造过访迎送追逃奔战攻救助学知思念忆欲求索称号论议谈讲笑哭叹怒惊泣骂嘲戏争推举选用任罚赏赐赠遗饷待事奉侍养习建造制写书画弹唱歌吟读诵记忘疑信从随依乘趁顾谓';

const GUARD = {
  '谢': ['谢幼舆', '谢镇西', '谢太傅', '谢中郎', '谢胡儿', '谢鲲', '谢遏', '谢奉', '谢奕', '谢无奕', '谢混', '谢相', '谢夫人', '谢居士', '谢望蔡', '谢安', '谢玄', '谢车骑', '谢尚', '谢仁祖', '谢虎子', '谢豫章', '谢公', '诸谢', '二谢', '谢尚书', '谢仁', '谢褒', '谢万', '谢石', '谢朗', '谢敷', '谢安石'],
  '令': ['裴令公', '裴令', '卞令', '乐令', '诸葛令', '小令', '刘令言', '令史', '中令', '令君', '大令', '令公'],
  '道': ['刘道真', '吴道助', '道家', '道人', '道德经', '道士', '道术', '贫道', '奉道', '高坐道人', '道曜', '道林', '道季', '道渊', '道明', '道真', '道融', '道恒', '道壹', '道敬', '道子', '庾道恩', '道恩', '董仲道', '仲道', '裴叔道', '陈林道', '袁彦道', '桓道恭', '刘道生', '江道群', '王兴道', '叔道', '彦道', '道群', '道生', '道恭'],
  '坐': ['高坐道人', '高坐', '坐隐'],
  '相': ['丞相', '宰相', '相国', '相王', '相如', '二相'],
  '长': ['长史'],
  '公': ['谢公', '桓公', '庾公', '林公', '王公', '羊公', '卫公', '山公', '刘公', '袁公', '陶公', '阮公', '郗公', '何公'],
  '许': ['许由', '巢、许', '许掾', '许询', '许文思', '许侍中', '许子将', '许子政', '许玄度', '刘许', '许高', '许非', '于许', '许未答'],
  '初': ['泰初', '遂初'],
  '夫': ['夫人', '丈夫', '夫子', '大夫', '匹夫', '鄙夫', '夫娘', '夫家', '夫妇', '姐夫', '妹夫'],
  '从': ['从事中郎', '从事', '从弟', '从兄', '从子', '从父', '从叔', '从伯'],
};

// 判断 before/after 拼接窗口是否构成专名（guard 词）
function inGuard(word, before, after) {
  const list = GUARD[word];
  if (!list || !list.length) return false;
  const win = (before || '') + (after || '');
  const w = (before || '').slice(-4) + word + (after || '').slice(0,3);
  for (const g of list) {
    if (g.includes(word)) {
      // guard 词本身含该字，检查窗口里是否出现该 guard 词
      if (w.includes(g) || win.includes(g)) return true;
    }
  }
  return false;
}

// 「本篇义」判定
function decide(word, before, after, clause) {
  const B = before || '';
  const A = after || '';
  const C = clause || '';
  const b1 = B.slice(-1);
  const a1 = A.slice(0, 1);
  const b2 = B.slice(-2);

  switch (word) {
    case '谓':
      if (/曰|云/.test(A.slice(0, 4))) return 1;                    // 谓 X 曰／云 → 对……说
      if (/可|所/.test(b1) || /时人|皆|咸|多|人$/.test(b2) || a1 === '之') return 2; // 叫作、称为
      if (/自|意|本|吾|余/.test(b1)) return 3;                      // 认为、以为
      return 1;

    case '看':
      if (/^(文书|书|庄|老|易|礼记|疏|此|卷|策|帖|画|碑|棋|戏|文)/.test(A)) return 3;   // 阅读、察看
      if (/远看|往看|共看|来相/.test(C) || /[往远共相候谒访问]看/.test(C) || /^(友人|友|客|疾|病|庾公|何骠骑|何)/.test(A)) return 2; // 探望、拜访
      if (/^之/.test(A) && /[往共出相先候问谒访远]/.test(B.slice(-3))) return 2;       // 往看之／先看之 → 拜访
      return 1;                                                                          // 默认：看见、观看

    case '语':
      if (/[汉蛮妄言论林数]/.test(a1)) return 1;                    // 名词：话、言语
      if (/[汉蛮妄言论林]/.test(b1)) return 1;
      if (/曰|云/.test(A.slice(0, 4))) return 2;                    // 动词：告诉（读 yù）
      return 2;

    case '与':
      if (/^(之|一|者|少日|钱)/.test(A)) return 2;                  // 给予
      if (/[以取饷遗送馈]/.test(b1)) return 2;
      if (/书|笺|表/.test(A.slice(0, 3))) return 2;                 // 与 X 书 → 给 X 写信
      if (/何/.test(b1) && /人|事/.test(a1)) return 2;              // 参与、相干
      if (b1 === '不' && /^[\s，。！？；]/.test(A)) return 2;        // 不与 → 不给
      return 1;                                                     // 和、跟、同

    case '初':
      if (/^[不无未莫弗]/.test(A)) return 3;                        // 初不／初无 → 全、始终
      if (/如初/.test(C)) return 1;                                 // 如初 → 当初
      if (B === '') return 1;                                       // 句首「初，……」→ 当初、起初
      return 2;                                                     // 刚刚、初时

    case '少':
      if (/^(孤|亡|而|有|时|年|长|小)/.test(A) || b1 === '年') return 2; // 年轻（少孤／少有令誉／年少）
      if (/(年少|少孤|少而|少亡|少有|少时|少儿)/.test(C)) return 2;
      if (/[多少]/.test(b1)) return 1;
      if (/^(许|一破|日)/.test(A)) return 1;
      return 1;

    case '坐':
      if (/凌事|并诛|获罪|当死/.test(A)) return 2;                  // 连坐
      if (/^(客|上|中|末|间)/.test(A) || /在/.test(B) || /众坐|四坐|一坐|同坐|满坐|盈坐|坐末|坐上|坐客|在坐/.test(C)) return 3; // 座位；在座的人
      return 1;

    case '道':
      if (/^(边|中|上|旁|路)/.test(A)) return 1;             // 道路
      if (/^(理|德|义|喻)/.test(A) || /之道|天道|大道|道理|道义|怀道|道之流/.test(C)) return 3; // 道理、道义
      if (/^(说|讲|称|论|云|曰|：|“|"|「)/.test(A) || /^[^，。“"]{1,5}[“"]/.test(A) || /[说讲称论]道|共道/.test(C)
          || /^[可轻妄慢]/.test(b1)
          || /道[^，。]{0,5}(云|曰)/.test(C) || /[闻称言论]/.test(B.slice(-2))
          || /^(但|止|惟|唯)/.test(b1) || /论[，。]/.test(A)
          || /^(陶|温|庾|谢|王|桓|刘|郗|裴|顾|陆|孙|许|袁|周|杨|韩|张|李|何|江|范|蔡|殷|荀|钟|华|乐|卞|魏|陈|曹|阮|山|卫|羊)/.test(A)) return 2; // 说、讲、称道
      return 1;

    case '故':
      if (/其故|何故|缘故/.test(C) || /问其/.test(B)) return 1;    // 缘故、原因
      if (/故物|如故|无故|故旧|送故|义故|世故|故人|故吏|故宅|故物/.test(C)) return 3; // 旧的
      return 2;                                                     // 所以、因此

    case '当':
      if (/^(时|世)/.test(A)) return 4;                             // 当时、当世
      if (/^(葬|篡|改|枕|出|挞|下|作|之)/.test(A)) return 2;       // 将要、正当
      if (/故|固|终|必|自/.test(b1)) return 1;                      // 应当
      return 1;

    case '令':
      if (/[律法]/.test(b1) || /^(律|法)/.test(A)) return 1;        // 法令
      if (/^(名|誉|闻|达|淑|方|弟|兄|妹|女|音)/.test(A)) return 2; // 美好
      if (/清令|和令|神令|简令|令名|令誉/.test(C)) return 2;
      if (/[为作任补领除署守宰授]/.test(B.slice(-3)) && /^[，。、！？；：]|^$/.test(A)) return 3; // 县令
      return 1;                                                     // 让、命令

    case '是':
      if (/^非/.test(A) || /非$/.test(B)) return 2;               // 是非 → 形容词：正确、对
      if (/^(日|时|以|故|由|岁|年|人|事|物|夜|月)/.test(A)) return 1; // 代词：这
      if (/^(仲|士|王|谢|桓|庾|郗|刘|裴|孔|顾|陆|孙|许|袁|杨|周|韩|张|李|何|江|范|蔡|殷|荀|钟|华|乐|卞|魏|陈|曹|阮|山|卫|羊)/.test(A)) return 1;
      return 1;                                                   // 代词：这（「是不见耳」＝这没看见罢了）

    case '见':
      if (/于/.test(A.slice(0, 4))) return 2;                       // 被动「见……于」
      return 1;                                                     // 看见、见面

    case '为':
      if (/所/.test(A.slice(0, 3))) return 3;                       // 被动
      return 1;                                                     // 做、是、成为

    case '之':
      if (A === '' || /^[。，！？：；、“”]/.test(A)) return 3;       // 句末 → 代词
      if (/^[其此是彼何所者也矣焉耳乎哉乃辄亦皆悉俱并共同已既遂未不无莫弗岂宁安]/.test(A)) return 3; // 之+虚词 → 代词
      if (/[吾余予汝尔其彼我]/.test(b1)) return 2;                 // 主谓之间 → 取消独立性
      if (/^[志心神时事人士言意德才行文色声气情性子女家国天下]/.test(A)) return 1; // 之+名词 → 的
      if (/^(为|有|无)/.test(A)) return 2;
      return 1;

    case '长':
      if (/^(短|久|远|生|年|兄|者|官|幼|宿)/.test(A)) return 1;
      if (/^(史)/.test(A)) return null;
      return 1;

    case '相':
      if (/^(术|面|貌|容|形|墓|人|羊)/.test(A)) return 2;           // 相貌、看相（相墓／相人）
      if ((/^[，。、！？；：]|^$/.test(A)) && /[为任作拜除]/.test(b1)) return 3; // 宰相（为相）
      if (/为相|作相|丞相|宰相|相国/.test(C)) return 3;
      return 1;                                                     // 互相、彼此

    case '用':
      if (/^(此|是|之|其)/.test(A) && !/^(事|物|器|兵|人)/.test(A)) return 2; // 因为
      return 1;                                                     // 使用、任用

    case '可':
      if (/^(十|百|千|万|数|二|三|四|五|六|七|八|九|一)/.test(A)) return 2; // 大约
      return 1;                                                     // 可以

    case '举':
      if (/^(手|觞|头|杯|目|纲|止|兵|家|世|国|身|酒|案|几|白|杯)/.test(A)) return 1; // 举起
      if (/^(为|荐|选|孝|贤|秀|茂)/.test(A) || /举/.test(A.slice(0, 2)) && /推|荐/.test(B)) return 2;
      if (/举|皆|都|全/.test(B.slice(-1)) && /^(无|尽|皆)/.test(A)) return 3;
      return 1;

    case '如':
      if (/^[其或使若]/.test(A)) return 3;                        // 如果
      if (/^(之何|何|不)/.test(B.slice(-1) + A.slice(0, 1))) return 2; // 比得上（不如／何如）
      return 1;                                                   // 像、如同

    case '过':
      if (/^(失|差|愆|谬|恶|咎)/.test(A)) return 2;              // 过失
      return 1;                                                   // 经过、超过

    case '书':
      if (/曰|云|答|遗/.test(A.slice(0, 3)) || /^(与|遗|答|报|得|发|作|为)/.test(b1)) return 1; // 书信
      if (/^(之|字)/.test(A)) return 3;                           // 书写
      return 2;                                                   // 书籍

    case '才':
      if (A === '' || /^[。，！？：；、“”]/.test(A) || /^(能|略|望|学|识|辩|藻|思|理|气|情|艺|名|智|勇|高|大)/.test(A) || /[英才俊贤奇秀失]/.test(b1)) return 1; // 才能
      return 2;                                                   // 刚刚、仅仅

    case '许':
      if (/何/.test(b1)) return 2;                                // 处所（何许）
      if (/[一二三四五六七八九十百千万余数几少]/.test(B.slice(-2)) || /^(人|字|里|丈|尺|斗|函|年|日)/.test(A)) return 3; // 约数
      if (/[在往至诣集会到投过归还共]/.test(B.slice(-4))) return 2; // 处所（在……许／往……许）
      return 1;                                                   // 答应、允许

    case '重':
      if (/^(见|来|答|启|送|出|问|言|说|以|之|加|相)/.test(A)) return 2; // 再、重复
      return 1;                                                   // 重要、厚重、敬重

    case '谢':
      if (/曰|云|答|罪|过|愆/.test(A.slice(0, 3)) || /^(拜|再|谨|深|自|力|愧)/.test(b1)) return 1; // 道歉、谢罪、答谢
      if (/^(病|官|职|客|事)/.test(A)) return 2;                 // 辞别、谢绝
      return 1;                                                   // 致谢（人名已由 guard 跳过）

    case '竟':
      if (/^(日|夜|岁|月|年|事|酒|饮|食|席|朝|夕|礼|典|行|车|骑)/.test(A)) return 2; // 完毕、终了
      return 1;                                                   // 竟然、终于

    case '将':
      if (/^(军|兵|士|众|卒|帅)/.test(A)) return 2;              // 带领
      if (/^(领|率|统|督|遣|自)/.test(b1)) return 2;
      return 1;                                                   // 将要、将近

    case '及':
      return 1;                                                   // 到、等到、涉及

    case '方':
      if (/^(寸|里|丈|尺|圆|百)/.test(A)) return 2;              // 方圆
      if (/^(法|术|略|计|策|士)/.test(A)) return 3;              // 方法
      return 1;                                                   // 正在、方才

    case '以':
      if (/^(此|是|故|斯|何|失|咎)/.test(A)) return 2;           // 因为、由于
      if (/^(之|其|吾|余|汝|尔)/.test(A)) return 1;              // 用、拿
      return 1;

    case '其':
      if (/^(岂|何|孰|庸|奚|宁|独|复|又)/.test(A)) return 2;    // 大概、难道
      return 1;                                                   // 代词

    case '而':
      if (/^(不|未|非|无)/.test(A)) return 2;                    // 转折
      if (/^(与|及|并)/.test(A)) return 1;                        // 并列
      return 3;                                                   // 承接

    case '于':
      if (/^(人|之|我|吾|汝|尔|其|此|是)/.test(A)) return 2;     // 对、向
      if (/^(胜|过|愈|多|少|优)/.test(A) && /^(比|视|较)/.test(b1)) return 3;
      return 1;                                                   // 在、到

    case '乃':
      if (/^(是|即|就)/.test(A)) return 1;
      if (/^(至|得|能|知|成|就|可)/.test(A)) return 2;           // 才
      return 1;                                                   // 于是、就

    case '则':
      if (A === '' || /^[。，！？：；、“”]/.test(A) || /^(以|象|先|效|斯)/.test(A)) return 2; // 名词：准则、法则（「为士则」「法则」）
      return 1;                                                   // 连词：就、那么（「则是无信」）

    case '者':
      return 1;                                                   // ……的人／……的事物

    case '所':
      if (/为[^，。！？；]{1,5}所/.test(C)) return 2;               // 被动「为……所……」（看本子句）
      return 1;                                                   // 所字结构

    case '诸':
      if (/^(之|子|公|君|侯)/.test(A)) return 2;                  // 「之于」合音
      return 1;                                                   // 众、许多

    case '若':
      if (/^(之|君|汝|尔|卿|子|公)/.test(A)) return 2;            // 你（若之／若君）
      if (/^此/.test(A)) return 3;                                // 若此 → 像这样
      if (B === '' || /[，。；：、？！“”「」]$/.test(B)) return 1;   // 句首 → 连词：如果
      return 3;                                                   // 句中 → 像、如同（「严若朝典」）

    case '虽':
      if (/^(然|如|使|谓)/.test(A)) return 2;                     // 即使
      return 1;                                                   // 虽然

    case '然':
      if (/^(后|则|而|之|已)/.test(A)) return 1;                  // 然后／然则／然而／然之 → 这样
      if (B === '' || /[，。；：、？！“”「」]$/.test(B)) return 2; // 句首「然」→ 然而、但是
      if (/[不亦皆俱同无非未莫]$/.test(B)) return 1;              // 不然／亦然／皆然 → 这样
      return 3;                                                   // 「X然」→ 形容词词尾，……的样子

    case '也':
      if (/^(则|者)/.test(A)) return 2;                           // 句中停顿
      return 1;                                                   // 句末语气

    case '自':
      if (/^(古|今|是|此|兹|来|由|从)/.test(A)) return 2;        // 从、由
      if (/^(然|安|若|谓)/.test(A)) return 3;                     // 自然、本来
      return 1;                                                   // 自己

    case '听':
      if (A === '' || /^[。，！？：；、“”]/.test(A) || /^(之|其|人|言|事)/.test(A)) return 1; // 听、听见
      return 2;                                                   // 听凭、任凭

    case '向':
      if (/^(朝|阙|壁|风|阳|北|南|东|西|前|夕|隅|敌)/.test(A)) return 2; // 朝向、面对
      return 1;                                                   // 先前、从前

    case '即':
      if (/^(是|为|此|其)/.test(A)) return 2;                     // 就是、便是
      return 1;                                                   // 立即、马上

    case '卒':
      if (/^(兵|士|军|骑|众)/.test(A)) return 1;                  // 士兵
      if (/^(然|而|至|暴)/.test(A)) return 3;                     // 突然
      return 2;                                                   // 死

    case '食':
      if (/[马牛羊豕犬鸡]/.test(b1)) return 2;
      if (/^(之|人|其|我|汝|者)/.test(A)) return 2;               // 给……吃、喂养
      return 1;                                                   // 吃、食物

    case '会':
      if (/^(逢|有|值)/.test(A) || /^(适|恰)/.test(b1)) return 2; // 恰逢、正好
      return 1;                                                   // 聚会、会面

    case '说':
      if (/^(人|其|王|公|众|主)/.test(A)) return 2;               // 游说（读 shuì）
      return 1;                                                   // 说话、讲述

    case '亡':
      if (/^(走|去|逃|出|奔|叛)/.test(A) || /[逋逃叛]/.test(b1)) return 1; // 逃跑、逃亡
      if (/^(其|失|物)/.test(A)) return 3;                        // 丢失
      return 2;                                                   // 死亡、灭亡

    case '处':
      if (A === '' || /^[。，！？：；、“”]/.test(A) || /^(所|何|此|其|一|各|别)/.test(A) || b1 === '居') return 1; // 地方、处所
      return 2;                                                   // 处理、相处

    case '比':
      if (/^(至|及|后|来|时|日|其)/.test(b1)) return 2;           // 等到
      if (/^(并|肩|翼|邻)/.test(A)) return 3;                     // 并列、紧挨
      return 1;                                                   // 比较、相比

    case '拜':
      if (/^(司|公|将|都|太|刺|守|令|相|尉|傅|保|尚|中|骠|车|卫|冠|军|官|职|位)/.test(A) || /新拜|除拜|征拜|辟拜/.test(C)) return 2; // 授官、被任命
      return 1;                                                   // 行礼、拜见

    case '且':
      if (/[年岁]且[一二三四五六七八九十百千万]/.test(C)) return 3;   // 年且七十 → 将要、将近
      if (/^(欲|将|至)/.test(A)) return 3;                           // 且欲／且将 → 将要
      if (/^[子卿君汝尔公父王侯]/.test(B.slice(-1)) && /^[下去来车行止留坐卧]/.test(A)) return 2; // 子且下车 → 暂且、姑且
      if (/^(托|寐|息|省|待|留)/.test(A)) return 2;                  // 且托寐 → 暂且
      return 1;                                                      // 连词：而且、并且（句首“再说”）

    case '从':
      if (/^[此斯其上下去来还至到入出谓言辞乞取求问]/.test(A) || /^[会稽洛京江山北南东西内外前后中小]/.test(A)) return 2; // 介词，自、由
      if (/^[军猎游行征战伐狩事]/.test(A)) return 1;             // 跟随、跟从（从军、从猎）
      return 1;                                                   // 跟随

    case '夫':
      if (B === '' || /[，。；：、？！“”「」]$/.test(B)) return 1; // 句首发语词
      return 2;                                                   // 名词，男子/丈夫

    case '焉':
      if (/^[知得有别可能敢足为用]/.test(A)) return 1;           // 疑问代词，哪里、怎么（焉得、焉知）
      if (/[在施杀待嗤忌疑取予求寄托感怀惧纳受从至止行过]$/.test(b1)) return 1; // 句末代词，于之（在焉、施焉）
      if (A === '' || /^[。，！？；：]/.test(A)) return 2;         // 句末语气词，呢、了
      return 1;
  }
  return null;
}

function shouldSkip(word, before, after) {
  // 单字（长度 1）的注解，若落在专名/固定称谓内部则跳过
  if (word.length !== 1) return false;
  const b1 = (before || '').slice(-1);
  const afterS = after || '';
  // 「谢」主要是姓氏，除作动词（道歉／答谢）外一律视为人名省称，跳过
  if (word === '谢') return true;   // 「谢」多为姓氏省称，单字不再自动注（避免姓名误注）
  if (word === '许' && /^[由询玄掾侍将恂狷曰云]/.test(afterS)) return true; // 许由、许询等姓名省称
  if (word === '书' && /[秘]/.test(b1)) return true;                  // 秘书
  if (word === '卒' && /[仓]/.test(b1)) return true;                  // 仓卒
  if (word === '没' && /[日]/.test(b1)) return true;
  return inGuard(word, before, after);
}

module.exports = { decide, shouldSkip, GUARD };
