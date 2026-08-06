/* ============================================================
 * 随笔点评 v1.0.0
 * 个人随笔创作、存储与点评小工具
 * 纯前端实现：所有数据保存在浏览器本地（localStorage），
 * 不上传任何服务器。可选 AI 点评需要你自己配置接口密钥。
 * ============================================================ */
'use strict';

/* ---------------- 常量 ---------------- */
var KEYS = {
  works: 'sbyp_works',
  topics: 'sbyp_topics',
  settings: 'sbyp_settings',
  draft: 'sbyp_draft',
  profile: 'sbyp_profile',
  trash: 'sbyp_trash',
  theme: 'sbyp_theme',
  reminder: 'sbyp_reminder'
};
var APP_VERSION = '1.0.0';

var AI_SYSTEM_PROMPT = [
  '你是「随笔点评」里的语文点评助手，面向普通写作者。',
  '请用温和、具体、不空泛的风格点评下面这篇随笔，用中文回答，结构如下：',
  '【总评】两三句话概括整体印象。',
  '【亮点】列出 2-3 个值得肯定的地方，要具体到句子上。',
  '【建议】给出 2-3 条可操作的改进建议。',
  '【一句鼓励】用一句话收尾。',
  '全文不要超过 400 字。'
].join('\n');

var PORTRAIT_SYSTEM_PROMPT = [
  '你是「随笔点评」里的资深文学编辑，擅长为写作者做「写作画像」。',
  '下面会给出一位作者的多篇随笔（每篇含标题和正文，按最近到最早排列）。',
  '请通读后，用中文输出一份结构清晰的写作画像：',
  '【一句话画像】一两句话概括这位作者的写作气质。',
  '【写作风格】分析 2-3 个最突出的风格特点（语言节奏、描写方式、叙事视角、修辞习惯等），尽量引用原文例子佐证。',
  '【常用意象】列出 3-5 个反复出现的意象或主题（如雨、黄昏、猫、离别），说明它们通常怎样出现。',
  '【主义气质】判断作者更接近哪种精神气质或主义（如理想主义、现实主义、浪漫主义、自然主义、存在主义、怀旧主义等），说明判断依据，避免贴标签式结论。',
  '【写作建议】给出 2-3 条针对这位作者风格的成长建议。',
  '语气真诚、具体、有洞察力，全文控制在 900 字以内。'
].join('\n');

var AI_TOPIC_SYSTEM_PROMPT = [
  '你是「随笔点评」的灵感策划，擅长为普通写作者生成有意思、有画面感、能立刻动笔的随笔主题。',
  '用户会给你一个创作方向（例如：历史事件感悟、某个季节、某种情绪、一个场景），如果没有方向就自由发挥。',
  '请生成一个主题，要求：具体、有画面、有写作空间，避免空泛的大词。',
  '只按以下格式输出，不要其他内容：',
  '【主题】一句话主题',
  '【提示】2-3 句写作提示，帮助作者展开。'
].join('\n');

var AI_TOPIC_HINT_PROMPT = [
  '你是「随笔点评」的写作引路人，擅长把一个随笔主题拆成有层次、能落笔的思路。',
  '用户会给你一个主题（可能还有类别）。请围绕这个主题写一段「写作提示」，要求：',
  '1. 从 2-3 个不同的角度或意象层次解读这个主题，像「风不止代表寒冬烈风，亦可喻反复袭来的困境、挥之不去的杂音」这样，给出具体、可引申的比喻和联想；',
  '2. 提示作者可以从哪个细节、哪个场景、哪种情绪切入；',
  '3. 最后给出一句可以引发共鸣的开头建议。',
  '语气自然、有文采但不说教，全文 200-350 字。'
].join('\n');

var AI_EDIT_POLISH_PROMPT = [
  '你是「随笔点评」的润色编辑。',
  '保持原文的意思和作者的风格，把文字改得更流畅、更准确、更有味道。',
  '不要改变段落结构，不要加解释，直接输出润色后的文字。'
].join('\n');

var AI_EDIT_CONTINUE_PROMPT = [
  '你是「随笔点评」的续写助手。',
  '接着给定的随笔继续往下写，语气、视角与原文保持一致，可以自然收束，也可以推向新的层次。',
  '输出 150-250 字，不要解释，直接输出续写内容。'
].join('\n');

var BUILTIN_TOPICS = [
  /* 生活 */
  { t: '写一件让你突然长大的小事', c: '生活' },
  { t: '描述你最喜欢的一个角落', c: '生活' },
  { t: '你最想感谢却还没说出口的人', c: '生活' },
  { t: '一次让你难忘的「第一次」', c: '生活' },
  { t: '你房间里的某件旧物，背后有什么故事', c: '生活' },
  { t: '普通的一天里，最值得记住的瞬间', c: '生活' },
  { t: '如果明天可以休息一整天，你会怎么过', c: '生活' },
  { t: '写一种你最熟悉的味道', c: '生活' },
  { t: '你最近学会的一件事', c: '生活' },
  { t: '回家的路上，你都在想什么', c: '生活' },
  { t: '描述一位你身边平凡却了不起的人', c: '生活' },
  { t: '你手机里最舍不得删的一张照片', c: '生活' },
  { t: '你理想中的周末是什么样子', c: '生活' },
  { t: '写写你楼下的小店或小摊', c: '生活' },
  { t: '最近一次开怀大笑是因为什么', c: '生活' },
  { t: '你想对十年前的自己说什么', c: '生活' },
  { t: '一个人的晚餐，你会吃什么、想什么', c: '生活' },
  { t: '记录一件今天发生的小确幸', c: '生活' },
  { t: '你最喜欢的一道菜和你与它的故事', c: '生活' },
  { t: '如果有一天的空闲，你想去哪里走走', c: '生活' },
  { t: '你坚持最久的一个习惯', c: '生活' },
  { t: '写写你书桌上的东西', c: '生活' },
  { t: '你害怕什么，又为什么怕', c: '生活' },
  { t: '什么声音让你感到安心', c: '生活' },
  { t: '你小时候最想拥有的东西', c: '生活' },
  { t: '一次让你改变看法的经历', c: '生活' },
  { t: '你最近的烦恼是什么，试着写下来', c: '生活' },
  { t: '描述一个让你放松的场景', c: '生活' },
  { t: '你的口头禅是什么，背后有什么故事', c: '生活' },
  { t: '写一件你一直想做却没做的事', c: '生活' },
  /* 情感 */
  { t: '写一封不会寄出的信', c: '情感' },
  { t: '你理解的「爱」是什么', c: '情感' },
  { t: '和家人的一次争吵之后', c: '情感' },
  { t: '你有没有特别想念的一个人', c: '情感' },
  { t: '朋友对你说的最暖心的一句话', c: '情感' },
  { t: '你是什么时候开始理解父母的', c: '情感' },
  { t: '一段让你遗憾的友谊', c: '情感' },
  { t: '你表达关心和爱的方式是什么', c: '情感' },
  { t: '孤独的时候，你通常做什么', c: '情感' },
  { t: '你如何面对失去', c: '情感' },
  { t: '写一个你藏在心里的小秘密', c: '情感' },
  { t: '你被谁温柔地对待过', c: '情感' },
  { t: '原谅，对你来说意味着什么', c: '情感' },
  { t: '你最想被怎样理解', c: '情感' },
  { t: '写写你的情绪天气', c: '情感' },
  { t: '距离，让一段关系变成了什么样', c: '情感' },
  { t: '你心里的「家」是什么感觉', c: '情感' },
  { t: '当你感到幸福时，你在做什么', c: '情感' },
  { t: '有没有一个人，让你想成为更好的自己', c: '情感' },
  { t: '你如何告别一段时光', c: '情感' },
  /* 想象 */
  { t: '假如你能和十年后的自己对话', c: '想象' },
  { t: '如果有一天你有了超能力', c: '想象' },
  { t: '写一个发生在雨夜的奇幻故事', c: '想象' },
  { t: '你变成了一只猫，会怎样生活', c: '想象' },
  { t: '想象一座只属于你的城市', c: '想象' },
  { t: '如果时间可以暂停一分钟', c: '想象' },
  { t: '给外星人介绍地球的一天', c: '想象' },
  { t: '你收到一封来自未来的信', c: '想象' },
  { t: '世界上最后一盏灯还亮着', c: '想象' },
  { t: '如果你可以听懂动物的语言', c: '想象' },
  { t: '写一个关于镜中世界的短故事', c: '想象' },
  { t: '假如记忆可以买卖', c: '想象' },
  { t: '你梦中反复出现的场景', c: '想象' },
  { t: '月球上开了一家咖啡馆', c: '想象' },
  { t: '如果今天是一本书的最后一页', c: '想象' },
  /* 自然 */
  { t: '写写窗外的四季变化', c: '自然' },
  { t: '你最难忘的一次日出或日落', c: '自然' },
  { t: '一棵老树的独白', c: '自然' },
  { t: '下雨天，你在想什么', c: '自然' },
  { t: '你和大海、山或旷野的第一次相遇', c: '自然' },
  { t: '描述你眼中最动人的风景', c: '自然' },
  { t: '风是什么颜色的', c: '自然' },
  { t: '你观察过一只鸟或一只昆虫吗', c: '自然' },
  { t: '城市的夜晚与乡下的夜晚', c: '自然' },
  { t: '写一个季节离开时的样子', c: '自然' },
  { t: '如果你是一朵云', c: '自然' },
  { t: '月光下的散步', c: '自然' },
  /* 哲理 */
  { t: '慢一点，会错过什么，又会得到什么', c: '哲理' },
  { t: '你如何理解「选择」', c: '哲理' },
  { t: '完美和完整，你更想要哪一个', c: '哲理' },
  { t: '写写你对「平凡」的看法', c: '哲理' },
  { t: '时间给你最大的改变是什么', c: '哲理' },
  { t: '你觉得什么才是「自由」', c: '哲理' },
  { t: '失败教会了你什么', c: '哲理' },
  { t: '你相信命运吗', c: '哲理' },
  { t: '什么是你心中真正的「成功」', c: '哲理' },
  { t: '「放下」真的存在吗', c: '哲理' },
  { t: '独处是一种能力吗', c: '哲理' },
  { t: '你如何看待习惯的力量', c: '哲理' },
  { t: '写给未来迷茫的自己一封信', c: '哲理' },
  /* 社会观察 */
  { t: '你身边的「内卷」，是什么样的', c: '社会观察' },
  { t: '社交媒体让你的生活变好了吗', c: '社会观察' },
  { t: '写写你观察到的一个职业', c: '社会观察' },
  { t: '公共场合的一次善意', c: '社会观察' },
  { t: '你觉得现在的年轻人焦虑什么', c: '社会观察' },
  { t: '科技让我们的关系更近还是更远', c: '社会观察' },
  { t: '你支持还是反对某种流行观点，为什么', c: '社会观察' },
  { t: '记录一次与陌生人的对话', c: '社会观察' },
  { t: '网络流行词背后，藏着什么情绪', c: '社会观察' },
  { t: '你理想中的社区生活', c: '社会观察' },
  /* 历史 */
  { t: '假如你穿越回最喜欢的朝代，写一天的生活', c: '历史' },
  { t: '写一件改变了你家族命运的历史事件', c: '历史' },
  { t: '你如何理解「以史为鉴」', c: '历史' },
  { t: '如果历史上某个转折点没有发生', c: '历史' },
  { t: '写一位你敬佩的历史人物与你的「对话」', c: '历史' },
  { t: '站在一座古城墙上，你会想到什么', c: '历史' },
  { t: '写写你家附近的旧地名背后的历史', c: '历史' },
  { t: '从一件传家物看一个时代的变迁', c: '历史' },
  { t: '你最想了解却一直没弄懂的一段历史', c: '历史' },
  { t: '假如你是一本泛黄的地方志', c: '历史' },
  { t: '写一次「历史在眼前重演」的瞬间', c: '历史' },
  { t: '历史书里最打动你的一句话', c: '历史' },
  { t: '如果你可以给历史中的某人写一封信', c: '历史' },
  { t: '记录你亲历的一段「正在成为历史」的时光', c: '历史' },
  { t: '博物馆里的某件展品，它见过什么', c: '历史' },
  /* 校园与成长 */
  { t: '你记忆里的一位老师', c: '校园与成长' },
  { t: '同桌的你', c: '校园与成长' },
  { t: '第一次上台发言或考试失利', c: '校园与成长' },
  { t: '你高中或大学最难忘的一天', c: '校园与成长' },
  { t: '你的梦想变过几次', c: '校园与成长' },
  { t: '写写你学得最辛苦的一门课', c: '校园与成长' },
  { t: '毕业那天的感受', c: '校园与成长' },
  { t: '你曾经为了什么拼尽全力', c: '校园与成长' },
  { t: '谁曾在你迷茫时指路', c: '校园与成长' },
  { t: '你现在的自己，是小时候期望的样子吗', c: '校园与成长' },
  /* 微小说开头 */
  { t: '门铃响了三声，屋外没有人。', c: '微小说' },
  { t: '他醒来时，发现自己躺在一列不知开往何方的火车上。', c: '微小说' },
  { t: '小店打烊后，老板娘在柜台下发现了一封信。', c: '微小说' },
  { t: '天气预报说今天不会下雨，可她还是带了伞。', c: '微小说' },
  { t: '电梯停在 13 楼，门开了，里面空无一人。', c: '微小说' },
  { t: '那张旧照片里，站在最后排的人，大家都不认识。', c: '微小说' },
  { t: '钥匙插进锁孔，转了两圈，门却纹丝不动。', c: '微小说' },
  { t: '她收到一条消息：「别回头。」', c: '微小说' },
  { t: '图书馆闭馆前五分钟，一本书自己落了下来。', c: '微小说' },
  { t: '城市停电的第三分钟，他听见了久违的安静。', c: '微小说' }
];

/* 两字常用词（用于词频统计时过滤） */
var STOP2 = new Set([
  '我们', '你们', '他们', '她们', '自己', '一个', '什么', '这样', '那样', '可以',
  '没有', '就是', '还是', '但是', '因为', '所以', '如果', '虽然', '而且', '或者',
  '还有', '这个', '那个', '真的', '已经', '现在', '时候', '知道', '觉得', '感觉',
  '开始', '起来', '出来', '下去', '之后', '以前', '今天', '明天', '昨天', '不会',
  '不要', '不能', '应该', '可能', '一定', '一起', '一样', '一点', '一些', '这么',
  '那么', '怎么', '如何', '对于', '关于', '通过', '随着', '其中', '其实', '当然',
  '不过', '于是', '然后', '接着', '最后', '终于', '忽然', '突然', '慢慢', '轻轻',
  '悄悄', '静静', '常常', '往往', '总是', '一直', '从来', '曾经', '正在', '继续',
  '希望', '想要', '需要', '喜欢', '讨厌', '害怕', '担心', '相信', '记得', '忘记',
  '发生', '发现', '生活', '世界', '时候', '事情', '东西', '地方', '问题', '原因',
  '大家', '人们', '孩子', '朋友', '家人', '父母', '老师', '现在', '以后', '原来'
]);

/* ---------------- 全局状态 ---------------- */
var state = {
  search: '',
  pick: null,
  edit: null,
  showImport: false,
  aiMode: 'paragraph',
  aiTopic: null,
  topicCat: '',
  topicHint: null,
  revisit: null
};
var autosaveTimer = null;

/* ---------------- 基础工具 ---------------- */
function load(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    toast('保存失败，可能是存储空间已满：' + e.message);
    return false;
  }
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function pad2(n) { return String(n).padStart(2, '0'); }

function fmtDate(ts) {
  var d = new Date(ts);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
    ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}

function todayStr() {
  var d = new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function hashStr(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

function countWords(text) {
  var t = String(text || '').trim();
  if (!t) return 0;
  var cjk = (t.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  var rest = t.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ');
  var en = (rest.match(/[A-Za-z0-9]+/g) || []).length;
  return cjk + en;
}

function toParagraphs(text) {
  return String(text || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
}

function countSentences(text) {
  var t = String(text || '').trim();
  if (!t) return 0;
  var m = t.match(/[^。！？!?]+[。！？!?]?/g);
  return m ? m.length : 0;
}

function topWords(text) {
  var t = String(text || '');
  var chars = t.replace(/[^\u4e00-\u9fff]/g, '');
  if (chars.length < 2) return [];
  var freq = {};
  for (var i = 0; i < chars.length - 1; i++) {
    var w = chars.slice(i, i + 2);
    if (STOP2.has(w)) continue;
    freq[w] = (freq[w] || 0) + 1;
  }
  return Object.keys(freq).map(function (k) { return [k, freq[k]]; })
    .sort(function (a, b) { return b[1] - a[1]; })
    .slice(0, 6);
}

function computeStats(text) {
  var words = countWords(text);
  var paragraphs = toParagraphs(text).length;
  var sentences = Math.max(1, countSentences(text));
  return {
    words: words,
    paragraphs: paragraphs,
    sentences: sentences,
    avg: Math.round(words / sentences),
    minutes: Math.max(1, Math.round(words / 300)),
    top: topWords(text)
  };
}

function excerpt(text) {
  var p = toParagraphs(text)[0] || '';
  return p.length > 70 ? p.slice(0, 70) + '……' : p;
}

function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}

function downloadFile(name, content, type) {
  var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      toast('已复制到剪贴板 ✓');
    }).catch(function () {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
    toast('已复制到剪贴板 ✓');
  } catch (e) {
    toast('复制失败，请长按点评内容手动复制');
  }
  document.body.removeChild(ta);
}

function avatarHtml(profile) {
  return profile && profile.avatar
    ? '<img src="' + esc(profile.avatar) + '" alt="头像">'
    : '<span>👤</span>';
}

function activeDays(works) {
  var days = {};
  works.forEach(function (w) {
    var d = new Date(w.updatedAt);
    days[d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())] = true;
  });
  return Object.keys(days).length;
}

function processAvatar(file) {
  var reader = new FileReader();
  reader.onload = function () {
    var img = new Image();
    img.onload = function () {
      var size = 256;
      var canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, size, size);
      var s = Math.max(img.width, img.height);
      var sx = (img.width - s) / 2;
      var sy = (img.height - s) / 2;
      ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
      var profile = load(KEYS.profile, {});
      profile.avatar = canvas.toDataURL('image/jpeg', 0.85);
      store(KEYS.profile, profile);
      toast('头像已更新 ✓');
      renderSettings();
    };
    img.onerror = function () { toast('图片读取失败，请换一张'); };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ---------------- 顶栏与路由 ---------------- */
function renderHeader(title, back) {
  var top = document.getElementById('topbar');
  if (back) {
    top.innerHTML = '<button class="back" id="btnBack">‹</button><div class="title">' + esc(title) + '</div><div class="spacer"></div>';
    document.getElementById('btnBack').addEventListener('click', function () {
      clearAutosave();
      history.back();
    });
  } else {
    top.innerHTML = '<div class="spacer"></div><div class="title">' + esc(title) + '</div><div class="spacer"></div>';
  }
}

function setActiveTab(hash) {
  var tab = 'library';
  if (hash.indexOf('#/archive') === 0) tab = 'archive';
  else if (hash.indexOf('#/inspiration') === 0) tab = 'inspiration';
  else if (hash.indexOf('#/stats') === 0) tab = 'stats';
  else if (hash.indexOf('#/settings') === 0 || hash.indexOf('#/trash') === 0) tab = 'settings';
  document.querySelectorAll('.tab').forEach(function (el) {
    el.classList.toggle('active', el.getAttribute('data-tab') === tab);
  });
}

function router() {
  clearAutosave();
  var hash = location.hash || '#/';
  var path = hash.split('?')[0];
  var tabbar = document.getElementById('tabbar');
  if (tabbar) tabbar.style.display = path.indexOf('#/edit') === 0 ? 'none' : 'flex';
  setActiveTab(hash);

  var m;
  if (path === '#/' || path === '') return renderLibrary();
  if (path === '#/archive') return renderArchive();
  if (path === '#/inspiration') return renderInspiration();
  if (path === '#/stats') return renderStats();
  if (path === '#/settings') return renderSettings();
  if (path === '#/trash') return renderTrash();
  if ((m = path.match(/^#\/edit\/([^/]+)$/))) return renderEditor(decodeURIComponent(m[1]));
  if ((m = path.match(/^#\/work\/([^/]+)$/))) return renderWork(decodeURIComponent(m[1]));
  location.hash = '#/';
}

/* ---------------- 作品库 ---------------- */
function renderLibrary() {
  var works = load(KEYS.works, []);
  works.sort(function (a, b) {
    if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
  renderHeader('随笔点评');

  var q = (state.search || '').toLowerCase();
  var filtered = q
    ? works.filter(function (w) { return ((w.title || '') + (w.content || '')).toLowerCase().indexOf(q) !== -1; })
    : works;

  var html = '<div class="searchbar"><input id="searchInput" type="search" placeholder="搜索作品标题或内容" value="' + esc(state.search || '') + '"></div>';
  html += '<div class="section-actions">' +
    '<button class="btn btn-primary btn-block" id="btnNew">＋ 写一篇新随笔</button>' +
    '<button class="btn btn-ghost btn-block" id="btnImport">📥 导入随笔（文件 / 粘贴）</button>' +
    '</div>';

  if (state.showImport) {
    html += '<div class="card import-card">' +
      '<h2>📥 导入随笔</h2>' +
      '<p class="hint">支持 .txt、.md、Word(.docx) 文件，可一次选多个；文件名会自动成为标题。</p>' +
      '<label class="btn btn-ghost btn-block btn-file">选择文件<input type="file" id="fileImportWorks" accept=".txt,.md,.markdown,.docx" multiple hidden></label>' +
      '<div class="divider">或直接粘贴文字</div>' +
      '<label class="field"><span>标题（可留空）</span><input id="pasteTitle" type="text" placeholder="留空则用正文第一行"></label>' +
      '<label class="field"><span>内容</span><textarea id="pasteContent" class="import-paste-content" placeholder="把随笔内容粘贴到这里……"></textarea></label>' +
      '<button class="btn btn-primary btn-block" id="btnPasteImport">导入这段文字</button>' +
      '</div>';
  }

  if (!works.length) {
    html += '<div class="empty"><span class="empty-ico">🍃</span>还没有作品<br>点击上方按钮，写下你的第一篇随笔吧。<br>也可以先去「灵感」抽一个主题。</div>';
  } else if (!filtered.length) {
    html += '<div class="empty"><span class="empty-ico">🔍</span>没有找到相关内容<br>换个关键词试试。</div>';
  } else {
    html += filtered.map(function (w) {
      return '<div class="work-item">' +
        '<a class="work-main" href="#/work/' + encodeURIComponent(w.id) + '">' +
        '<div class="work-title">' + (w.pinned ? '📌 ' : '') + esc(w.title || '未命名随笔') + '</div>' +
        '<div class="work-meta">' + fmtDate(w.updatedAt) + ' · ' + countWords(w.content) + ' 字</div>' +
        (w.topic ? '<span class="chip chip-sm">' + esc(w.topic) + '</span>' : '') +
        '<div class="work-excerpt">' + esc(excerpt(w.content)) + '</div>' +
        '</a>' +
        '<div class="work-actions">' +
        '<button class="btn btn-sm btn-ghost" data-act="pin" data-id="' + w.id + '">' + (w.pinned ? '取消置顶' : '置顶') + '</button>' +
        '<button class="btn btn-sm btn-ghost" data-act="edit" data-id="' + w.id + '">编辑</button>' +
        '<button class="btn btn-sm btn-danger-ghost" data-act="del" data-id="' + w.id + '">删除</button>' +
        '</div></div>';
    }).join('');
  }

  document.getElementById('app').innerHTML = html;

  var input = document.getElementById('searchInput');
  if (input) {
    input.addEventListener('input', function () {
      state.search = input.value;
      renderLibrary();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  }
  document.getElementById('btnNew').addEventListener('click', function () {
    location.hash = '#/edit/new';
  });
  document.getElementById('btnImport').addEventListener('click', function () {
    state.showImport = !state.showImport;
    renderLibrary();
  });
  var fileInput = document.getElementById('fileImportWorks');
  if (fileInput) {
    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length) importWorksFiles(fileInput.files);
      fileInput.value = '';
    });
  }
  var pasteBtn = document.getElementById('btnPasteImport');
  if (pasteBtn) {
    pasteBtn.addEventListener('click', pasteImport);
  }
  document.querySelectorAll('[data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      var id = btn.getAttribute('data-id');
      if (act === 'pin') togglePin(id);
      if (act === 'edit') location.hash = '#/edit/' + encodeURIComponent(id);
      if (act === 'del') deleteWork(id);
    });
  });
}

function togglePin(id) {
  var works = load(KEYS.works, []);
  var w = works.find(function (x) { return x.id === id; });
  if (!w) return;
  w.pinned = !w.pinned;
  store(KEYS.works, works);
  renderLibrary();
}

function deleteWork(id) {
  if (!confirm('确定要删除这篇作品吗？会移到回收站，30 天内可恢复。')) return;
  moveToTrash(id);
  renderLibrary();
}

function moveToTrash(id) {
  var works = load(KEYS.works, []);
  var w = works.find(function (x) { return x.id === id; });
  if (!w) return;
  works = works.filter(function (x) { return x.id !== id; });
  w.deletedAt = Date.now();
  var trash = load(KEYS.trash, []);
  trash.push(w);
  store(KEYS.works, works);
  store(KEYS.trash, trash);
  toast('已移到回收站');
}

function purgeTrash() {
  var trash = load(KEYS.trash, []);
  var cutoff = Date.now() - 30 * 24 * 3600 * 1000;
  var kept = trash.filter(function (w) { return !w.deletedAt || w.deletedAt >= cutoff; });
  if (kept.length !== trash.length) store(KEYS.trash, kept);
  return kept;
}

function restoreWork(id) {
  var trash = load(KEYS.trash, []);
  var w = trash.find(function (x) { return x.id === id; });
  if (!w) return;
  delete w.deletedAt;
  var works = load(KEYS.works, []);
  works.push(w);
  store(KEYS.works, works);
  store(KEYS.trash, trash.filter(function (x) { return x.id !== id; }));
  toast('已恢复 ✓');
  renderTrash();
}

function deleteTrashItem(id) {
  if (!confirm('彻底删除后无法恢复，确定吗？')) return;
  store(KEYS.trash, load(KEYS.trash, []).filter(function (x) { return x.id !== id; }));
  toast('已彻底删除');
  renderTrash();
}

function renderTrash() {
  renderHeader('回收站', '#/settings');
  var trash = purgeTrash();
  if (!trash.length) {
    document.getElementById('app').innerHTML = '<div class="empty"><span class="empty-ico">🗑️</span>回收站是空的<br>删除的作品会在这里保留 30 天。</div>';
    return;
  }
  var html = '<p class="hint">删除的作品会在这里保留 30 天，之后自动清除。恢复后回到原归档位置。</p>' +
    trash.map(function (w) {
      return '<div class="work-item">' +
        '<div class="work-title">' + esc(w.title || '未命名随笔') + '</div>' +
        '<div class="work-meta">删除于 ' + fmtDate(w.deletedAt) + ' · ' + countWords(w.content) + ' 字</div>' +
        '<div class="work-excerpt">' + esc(excerpt(w.content)) + '</div>' +
        '<div class="work-actions">' +
        '<button class="btn btn-sm btn-ghost" data-act="restore" data-id="' + w.id + '">♻️ 恢复</button>' +
        '<button class="btn btn-sm btn-danger-ghost" data-act="del" data-id="' + w.id + '">彻底删除</button>' +
        '</div></div>';
    }).join('');
  document.getElementById('app').innerHTML = html;
  document.querySelectorAll('[data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      var id = btn.getAttribute('data-id');
      if (act === 'restore') restoreWork(id);
      if (act === 'del') deleteTrashItem(id);
    });
  });
}

/* ---------------- 专栏（历史归档） ---------------- */
function pickRevisit() {
  var works = load(KEYS.works, []);
  if (!works.length) return null;
  var todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  var older = works.filter(function (w) { return w.updatedAt < todayStart.getTime(); });
  var pool = older.length ? older : works;
  return pool[Math.floor(Math.random() * pool.length)];
}

function renderArchive() {
  renderHeader('随笔专栏');
  var works = load(KEYS.works, []);
  works.sort(function (a, b) { return b.updatedAt - a.updatedAt; });

  if (!works.length) {
    var empty = '<div class="empty"><span class="empty-ico">📰</span>专栏还是空的<br>你写下的每一篇随笔，都会自动按月份归档在这里。' +
      '<br><a class="btn btn-primary" href="#/edit/new">写第一篇随笔</a></div>';
    document.getElementById('app').innerHTML = empty;
    return;
  }

  var totalWords = 0;
  works.forEach(function (w) { totalWords += countWords(w.content); });

  var profile = load(KEYS.profile, {});
  var groups = {};
  works.forEach(function (w) {
    var d = new Date(w.updatedAt);
    var key = d.getFullYear() + '-' + pad2(d.getMonth() + 1);
    if (!groups[key]) groups[key] = [];
    groups[key].push(w);
  });

  var html = '<div class="card profile-banner">' +
    '<div class="avatar">' + avatarHtml(profile) + '</div>' +
    '<div class="profile-info">' +
    '<div class="profile-name">' + esc(profile.nickname || '随笔作者') + '</div>' +
    '<div class="work-meta">' + works.length + ' 篇 · ' + totalWords + ' 字 · 写了 ' + activeDays(works) + ' 天</div>' +
    '</div>' +
    '</div>';

  var revisitWork = null;
  if (state.revisit) {
    revisitWork = works.find(function (w) { return w.id === state.revisit; });
  }
  if (!revisitWork) {
    revisitWork = pickRevisit();
    if (revisitWork) state.revisit = revisitWork.id;
  }
  if (revisitWork) {
    var revisitStats = computeStats(revisitWork.content);
    var preview = toParagraphs(revisitWork.content)[0] || '';
    if (preview.length > 100) preview = preview.slice(0, 100) + '……';
    html += '<div class="card revisit-card">' +
      '<h2>⏳ 拾遗 · 随机回顾</h2>' +
      '<p class="hint">看看过去的自己写了什么。</p>' +
      '<div class="revisit-box">' +
      '<div class="revisit-title">' + esc(revisitWork.title || '未命名随笔') + '</div>' +
      '<div class="work-meta">' + fmtDate(revisitWork.updatedAt) + ' · ' + revisitStats.words + ' 字' + (revisitWork.topic ? ' · ' + esc(revisitWork.topic) : '') + '</div>' +
      (preview ? '<div class="revisit-preview">' + esc(preview) + '</div>' : '') +
      '</div>' +
      '<div class="row-btns">' +
      '<button class="btn btn-ghost" id="btnRevisit">🎲 换一篇</button>' +
      '<button class="btn btn-ghost" id="btnRevisitOpen">📖 阅读全文</button>' +
      '</div>' +
      '</div>';
  }

  html += '<div class="card portrait-card">' +
    '<h2>🪞 ' + esc(profile.nickname || '我') + ' 的写作画像</h2>' +
    '<p class="hint">让 AI 通读你的全部随笔，分析写作风格、常用意象与精神气质（需先配置 AI 密钥）。生成后只显示在当前页面，切换页面即消失。</p>' +
    '<div id="portraitBox"></div>' +
    '<button class="btn btn-ghost btn-block" id="btnPortrait">生成我的写作画像</button>' +
    '</div>';

  Object.keys(groups).sort().reverse().forEach(function (key) {
    var parts = key.split('-');
    html += '<div class="archive-month">' + parts[0] + ' 年 ' + parseInt(parts[1], 10) + ' 月 · ' + groups[key].length + ' 篇</div>';
    groups[key].forEach(function (w) {
      html += '<a class="archive-item" href="#/work/' + encodeURIComponent(w.id) + '">' +
        '<div class="archive-item-title">' + esc(w.title || '未命名随笔') + '</div>' +
        '<div class="work-meta">' + fmtDate(w.updatedAt) + ' · ' + countWords(w.content) + ' 字' +
        (w.topic ? ' · ' + esc(w.topic) : '') + '</div>' +
        '<div class="work-excerpt">' + esc(excerpt(w.content)) + '</div>' +
        '</a>';
    });
  });
  document.getElementById('app').innerHTML = html;

  document.getElementById('btnPortrait').addEventListener('click', generatePortrait);
  var revisitBtn = document.getElementById('btnRevisit');
  if (revisitBtn) {
    revisitBtn.addEventListener('click', function () {
      state.revisit = null;
      renderArchive();
    });
  }
  var openBtn = document.getElementById('btnRevisitOpen');
  if (openBtn) {
    openBtn.addEventListener('click', function () {
      if (state.revisit) location.hash = '#/work/' + encodeURIComponent(state.revisit);
    });
  }
}

function generatePortrait() {
  var s = resolveSettings(load(KEYS.settings, {}));
  if (!s.apiKey) {
    toast('请先到「设置」里填写 API 密钥');
    location.hash = '#/settings';
    return;
  }
  var box = document.getElementById('portraitBox');
  var btn = document.getElementById('btnPortrait');
  var profile = load(KEYS.profile, {});
  var works = load(KEYS.works, []);
  works.sort(function (a, b) { return b.updatedAt - a.updatedAt; });

  var used = [];
  var total = 0;
  for (var i = 0; i < works.length; i++) {
    var block = '《' + (works[i].title || '未命名随笔') + '》 ' + fmtDate(works[i].updatedAt).slice(0, 10) + '\n' + (works[i].content || '');
    total += block.length;
    if (total > 10000 && used.length >= 3) break;
    used.push(block);
  }
  if (!used.length) { toast('还没有作品，先写一篇吧'); return; }

  box.innerHTML = '<div class="ai-loading">正在通读你的 ' + used.length + ' 篇随笔，生成写作画像……</div>';
  if (btn) btn.disabled = true;

  var userMessage = '作者昵称：' + (profile.nickname || '（未设置）') + '\n\n作者的全部随笔（按最近到最早排列）：\n\n' +
    used.map(function (b, i) { return '【第' + (i + 1) + '篇】\n' + b; }).join('\n\n---\n\n');

  requestAi(PORTRAIT_SYSTEM_PROMPT, userMessage).then(function (text) {
    box.innerHTML = '<div class="ai-result">' + esc(text) + '</div>' +
      '<button class="btn btn-sm btn-ghost btn-copy" id="btnCopyPortrait">📋 复制画像</button>' +
      '<div class="portrait-meta">基于最近 ' + used.length + ' 篇作品' + (used.length < works.length ? '（作品较多，已截取最近部分）' : '') + '</div>';
    document.getElementById('btnCopyPortrait').addEventListener('click', function () {
      var result = document.querySelector('#portraitBox .ai-result');
      if (result) copyText(result.textContent);
    });
    if (btn) btn.textContent = '重新生成画像';
    toast('画像生成完成 ✓');
  }).catch(function (err) {
    if (err && err.missingKey) return;
    box.innerHTML = '<div class="ai-error">画像生成失败：' + esc(friendlyApiError(err.message, err.status)) + '</div>';
  }).finally(function () {
    if (btn) btn.disabled = false;
  });
}

/* ---------------- 写作统计 ---------------- */
function levelFor(words) {
  if (words <= 0) return 0;
  if (words < 100) return 1;
  if (words < 300) return 2;
  if (words < 1000) return 3;
  return 4;
}

function buildCalendar(works) {
  var byDay = {};
  works.forEach(function (w) {
    var d = new Date(w.updatedAt);
    var key = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    byDay[key] = (byDay[key] || 0) + countWords(w.content);
  });
  var today = new Date();
  var monday = new Date(today);
  var dow = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - dow);
  var start = new Date(monday);
  start.setDate(start.getDate() - 16 * 7);
  var weeks = [];
  var cur = new Date(start);
  for (var w = 0; w < 17; w++) {
    var week = [];
    for (var d = 0; d < 7; d++) {
      var dateStr = cur.getFullYear() + '-' + pad2(cur.getMonth() + 1) + '-' + pad2(cur.getDate());
      week.push({ date: dateStr, words: byDay[dateStr] || 0 });
      cur.setDate(cur.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

function renderStats() {
  renderHeader('写作统计');
  var works = load(KEYS.works, []);
  var app = document.getElementById('app');
  if (!works.length) {
    app.innerHTML = '<div class="empty"><span class="empty-ico">📊</span>还没有数据<br>写出第一篇随笔后，这里会展示你的写作统计。<br><a class="btn btn-primary" href="#/edit/new">写第一篇随笔</a></div>';
    return;
  }

  var totalWords = 0;
  works.forEach(function (w) { totalWords += countWords(w.content); });
  var days = activeDays(works);
  var avg = Math.round(totalWords / works.length);

  var months = [];
  var now = new Date();
  for (var i = 5; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: d.getFullYear() + '-' + pad2(d.getMonth() + 1), label: (d.getMonth() + 1) + '月', words: 0 });
  }
  works.forEach(function (w) {
    var d = new Date(w.updatedAt);
    var key = d.getFullYear() + '-' + pad2(d.getMonth() + 1);
    for (var j = 0; j < months.length; j++) {
      if (months[j].key === key) { months[j].words += countWords(w.content); break; }
    }
  });
  var maxMonth = 1;
  months.forEach(function (m) { if (m.words > maxMonth) maxMonth = m.words; });

  var top = works.slice().sort(function (a, b) { return countWords(b.content) - countWords(a.content); }).slice(0, 5);

  var html = '<div class="stat-cards">' +
    '<div class="stat-card"><b>' + totalWords + '</b><span>总字数</span></div>' +
    '<div class="stat-card"><b>' + works.length + '</b><span>总篇数</span></div>' +
    '<div class="stat-card"><b>' + days + '</b><span>创作天数</span></div>' +
    '<div class="stat-card"><b>' + avg + '</b><span>平均每篇字数</span></div>' +
    '</div>';

  var weeks = buildCalendar(works);
  var monthLabels = [];
  weeks.forEach(function (week, i) {
    var d = new Date(week[0].date + 'T00:00:00');
    if (d.getDate() <= 7) monthLabels.push({ idx: i, label: (d.getMonth() + 1) + '月' });
  });
  for (var mi = 0; mi < monthLabels.length; mi++) {
    monthLabels[mi].span = (mi + 1 < monthLabels.length ? monthLabels[mi + 1].idx : 17) - monthLabels[mi].idx;
  }
  var today = todayStr();
  var dayChars = ['一', '二', '三', '四', '五', '六', '日'];
  var monthRow = '<div class="cal-grid cal-month-row"><div></div>' +
    monthLabels.map(function (m) {
      return '<div class="cal-month" style="grid-column:' + (m.idx + 2) + '/span ' + m.span + '">' + m.label + '</div>';
    }).join('') + '</div>';
  var cells = '';
  for (var di = 0; di < 7; di++) {
    cells += '<div class="cal-day-label">' + dayChars[di] + '</div>';
    weeks.forEach(function (week) {
      var day = week[di];
      cells += '<div class="cal-cell cal-lv' + levelFor(day.words) + (day.date === today ? ' today' : '') + '" title="' + day.date + (day.words ? ' · ' + day.words + ' 字' : '') + '"></div>';
    });
  }
  html += '<div class="card"><h2>🗓️ 写作日历</h2>' +
    '<p class="hint">过去 17 周，颜色越深当天写得越多。</p>' +
    monthRow +
    '<div class="cal-grid">' + cells + '</div>' +
    '<div class="cal-legend"><span>少</span><span class="cal-lv1"></span><span class="cal-lv2"></span><span class="cal-lv3"></span><span class="cal-lv4"></span><span>多</span></div>' +
    '</div>';

  html += '<div class="card"><h2>📅 最近 6 个月字数</h2>' +
    '<div class="month-chart">' +
    months.map(function (m) {
      return '<div class="month-row">' +
        '<span class="month-label">' + m.label + '</span>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + Math.round(m.words / maxMonth * 100) + '%"></div></div>' +
        '<span class="month-num">' + m.words + '</span>' +
        '</div>';
    }).join('') +
    '</div></div>';

  html += '<div class="card"><h2>🏆 字数最多的 5 篇</h2>' +
    '<div class="top-list">' +
    top.map(function (w) {
      return '<div class="top-item"><a class="grow" href="#/work/' + encodeURIComponent(w.id) + '">' + esc(w.title || '未命名随笔') + '</a>' +
        '<span class="work-meta">' + countWords(w.content) + ' 字</span></div>';
    }).join('') +
    '</div></div>';

  app.innerHTML = html;
}

/* ---------------- 导入随笔 ---------------- */
function importWorksFiles(fileList) {
  var files = Array.prototype.slice.call(fileList);
  if (!files.length) return;
  var works = load(KEYS.works, []);
  var now = Date.now();
  var done = 0;
  var failed = 0;

  function finish(file, text) {
    if (!text.trim()) { failed++; return; }
    var name = file.name.replace(/\.[^.]*$/, '') || '导入的随笔';
    works.push({
      id: uid(),
      title: name,
      content: text.trim(),
      topic: '',
      createdAt: now + done,
      updatedAt: now + done,
      aiReview: ''
    });
    done++;
  }

  var chain = Promise.resolve();
  files.forEach(function (file) {
    chain = chain.then(function () {
      if (/\.(txt|md|markdown)$/i.test(file.name)) {
        return file.arrayBuffer().then(function (buf) {
          finish(file, decodeTextFile(buf));
        }).catch(function () { failed++; });
      }
      if (/\.docx$/i.test(file.name)) {
        if (typeof JSZip === 'undefined') { failed++; return; }
        return file.arrayBuffer().then(function (buf) {
          return JSZip.loadAsync(buf);
        }).then(function (zip) {
          var entry = zip.file('word/document.xml');
          if (!entry) throw new Error('not a docx file');
          return entry.async('string');
        }).then(function (xml) {
          finish(file, docxXmlToText(xml));
        }).catch(function () { failed++; });
      }
      failed++;
    });
  });

  chain.then(function () {
    if (done) store(KEYS.works, works);
    toast('导入完成：成功 ' + done + ' 篇' + (failed ? '，失败 ' + failed + ' 个' : ''));
    renderLibrary();
  });
}

function decodeTextFile(buf) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch (e) {
    try {
      return new TextDecoder('gbk').decode(buf);
    } catch (e2) {
      return new TextDecoder('utf-8').decode(buf);
    }
  }
}

function docxXmlToText(xml) {
  var text = xml
    .replace(/<w:tab[^>]*\/>/g, '\t')
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

function pasteImport() {
  var title = document.getElementById('pasteTitle').value.trim();
  var content = document.getElementById('pasteContent').value.trim();
  if (!content) { toast('内容不能为空'); return; }
  var firstLine = (toParagraphs(content)[0] || '').slice(0, 20);
  var works = load(KEYS.works, []);
  var now = Date.now();
  works.push({
    id: uid(),
    title: title || firstLine || '粘贴的随笔',
    content: content,
    topic: '',
    createdAt: now,
    updatedAt: now,
    aiReview: ''
  });
  store(KEYS.works, works);
  toast('已导入 ✓');
  document.getElementById('pasteTitle').value = '';
  document.getElementById('pasteContent').value = '';
  renderLibrary();
}

/* ---------------- 灵感 ---------------- */
function allTopics(cat) {
  var custom = load(KEYS.topics, []);
  var all = BUILTIN_TOPICS.map(function (x) { return { t: x.t, c: x.c }; })
    .concat(custom.map(function (x) { return { t: x.t, c: x.c }; }));
  if (cat) all = all.filter(function (x) { return x.c === cat; });
  return all;
}

function generateTopic(mode) {
  var all = allTopics(state.topicCat);
  if (!all.length && state.topicCat) {
    all = allTopics('');
    toast('该分类暂无主题，已从全部主题中抽取');
  }
  if (!all.length) { toast('主题库为空，先添加一个主题吧'); return null; }
  var pick;
  if (mode === 'daily') {
    pick = all[hashStr(todayStr()) % all.length];
  } else {
    pick = all[Math.floor(Math.random() * all.length)];
  }
  state.pick = pick;
  return pick;
}

function renderInspiration() {
  renderHeader('灵感');
  var custom = load(KEYS.topics, []);
  var pick = state.pick || generateTopic('random');
  var cats = ['', '历史', '生活', '情感', '想象', '自然', '哲理', '社会观察', '校园与成长', '微小说', '自定义'];
  var html = '<div class="cat-chips">' +
    cats.map(function (c) {
      var label = c || '全部';
      return '<button class="cat-chip' + (state.topicCat === c ? ' active' : '') + '" data-cat="' + esc(c) + '">' + label + '</button>';
    }).join('') +
    '</div>' +
    '<div class="topic-card">' +
    '<div class="topic-cat">' + esc(pick.c) + ' · 主题</div>' +
    '<p class="topic-text">' + esc(pick.t) + '</p>' +
    '</div>' +
    '<div class="topic-btns">' +
    '<button class="btn" id="btnRandom">🎲 换一个</button>' +
    '<button class="btn" id="btnDaily">📅 今日主题</button>' +
    '<button class="btn" id="btnHint">💡 写作提示</button>' +
    '<button class="btn btn-primary" id="btnWrite">✍️ 用这个主题写作</button>' +
    '</div>' +
    '<div id="topicHintBox">' + (state.topicHint && state.topicHint.topic === pick.t
      ? '<div class="ai-result">' + esc(state.topicHint.text) + '</div>' +
        '<button class="btn btn-sm btn-ghost btn-copy" id="btnCopyHint">📋 复制提示</button>'
      : '') + '</div>' +
    '<div class="card"><h2>🤖 AI 灵感 <span class="tag-optional">可选</span></h2>' +
    '<p class="hint">让 AI 按方向现场生成新鲜主题（历史事件感悟、城市夜色、某种情绪……），生成后同样可以一键开始写作。需要先配置 AI 密钥。</p>' +
    '<div class="ai-topic-form">' +
    '<input type="text" id="aiTopicDir" placeholder="创作方向，如：历史事件感悟（可留空自由发挥）" maxlength="40">' +
    '<button class="btn btn-primary" id="btnAiTopic">✨ 生成</button>' +
    '</div>' +
    '<div id="aiTopicBox"></div>' +
    '</div>' +
    '<div class="card">' +
    '<h2>🪄 我的主题库</h2>' +
    '<p class="hint">内置 ' + BUILTIN_TOPICS.length + ' 个主题，你也可以加入自己的主题，让随机更有你的味道。</p>' +
    '<div class="custom-form">' +
    '<input type="text" id="topicText" placeholder="想写点什么？先记下一个主题" maxlength="60">' +
    '<select id="topicCat">' +
    '<option>自定义</option><option>历史</option><option>生活</option><option>情感</option><option>想象</option>' +
    '<option>自然</option><option>哲理</option><option>社会观察</option><option>校园与成长</option><option>微小说</option><option>其他</option>' +
    '</select>' +
    '<button class="btn btn-primary" id="btnAddTopic">添加</button>' +
    '</div>' +
    '<div class="custom-list">' +
    (custom.length
      ? custom.map(function (x) {
          return '<div class="custom-item"><span class="chip chip-sm chip-green">' + esc(x.c) + '</span>' +
            '<span class="grow">' + esc(x.t) + '</span>' +
            '<button class="del" data-id="' + x.id + '" title="删除">✕</button></div>';
        }).join('')
      : '<p class="hint">还没有自定义主题。</p>') +
    '</div>' +
    '</div>';
  document.getElementById('app').innerHTML = html;

  document.getElementById('btnRandom').addEventListener('click', function () {
    state.topicHint = null;
    state.pick = generateTopic('random');
    renderInspiration();
  });
  document.getElementById('btnDaily').addEventListener('click', function () {
    state.topicHint = null;
    state.pick = generateTopic('daily');
    renderInspiration();
  });
  document.getElementById('btnHint').addEventListener('click', function () {
    if (!state.pick) return;
    generateTopicHint(state.pick.t, state.pick.c);
  });
  document.getElementById('btnWrite').addEventListener('click', function () {
    if (!state.pick) return;
    location.hash = '#/edit/new?topic=' + encodeURIComponent(state.pick.t);
  });
  document.querySelectorAll('.cat-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.topicCat = chip.getAttribute('data-cat');
      state.topicHint = null;
      state.pick = generateTopic('random');
      renderInspiration();
    });
  });
  var copyHint = document.getElementById('btnCopyHint');
  if (copyHint) {
    copyHint.addEventListener('click', function () {
      var result = document.querySelector('#topicHintBox .ai-result');
      if (result) copyText(result.textContent);
    });
  }
  document.getElementById('btnAiTopic').addEventListener('click', generateAiTopic);
  document.getElementById('btnAddTopic').addEventListener('click', function () {
    var t = document.getElementById('topicText').value.trim();
    if (!t) { toast('先写一个主题再添加'); return; }
    var c = document.getElementById('topicCat').value;
    var list = load(KEYS.topics, []);
    list.push({ id: uid(), t: t, c: c });
    store(KEYS.topics, list);
    toast('已加入主题库 ✓');
    renderInspiration();
  });
  document.querySelectorAll('.custom-item .del').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-id');
      if (!confirm('删除这个自定义主题？')) return;
      var list = load(KEYS.topics, []).filter(function (x) { return x.id !== id; });
      store(KEYS.topics, list);
      renderInspiration();
    });
  });
}

function parseAiTopic(text) {
  var topic = '';
  var tip = '';
  var m1 = text.match(/【主题】\s*([^\n【]+)/);
  if (m1) topic = m1[1].trim();
  var m2 = text.match(/【提示】\s*([\s\S]+)/);
  if (m2) tip = m2[1].trim();
  if (!topic) {
    var lines = text.split('\n').filter(function (l) { return l.trim(); });
    topic = (lines[0] || text).slice(0, 60);
  }
  return { topic: topic, tip: tip };
}

function generateAiTopic() {
  var s = resolveSettings(load(KEYS.settings, {}));
  if (!s.apiKey) {
    toast('请先到「设置」里填写 API 密钥');
    location.hash = '#/settings';
    return;
  }
  var input = document.getElementById('aiTopicDir');
  var box = document.getElementById('aiTopicBox');
  var btn = document.getElementById('btnAiTopic');
  var dir = input ? input.value.trim() : '';
  box.innerHTML = '<div class="ai-loading">AI 正在构思主题……</div>';
  if (btn) btn.disabled = true;

  requestAi(AI_TOPIC_SYSTEM_PROMPT, dir ? '创作方向：' + dir : '创作方向：（无，请自由发挥）').then(function (text) {
    var parsed = parseAiTopic(text);
    state.aiTopic = parsed;
    box.innerHTML =
      '<div class="ai-topic-result">' +
      '<div class="ai-topic-title">' + esc(parsed.topic) + '</div>' +
      (parsed.tip ? '<div class="ai-topic-tip">' + esc(parsed.tip) + '</div>' : '') +
      '</div>' +
      '<div class="row-btns">' +
      '<button class="btn btn-ghost" id="btnAiTopicWrite">✍️ 用这个主题写作</button>' +
      '<button class="btn btn-ghost" id="btnAiTopicAgain">🎲 再换一个</button>' +
      '</div>';
    document.getElementById('btnAiTopicWrite').addEventListener('click', function () {
      if (state.aiTopic && state.aiTopic.topic) {
        location.hash = '#/edit/new?topic=' + encodeURIComponent(state.aiTopic.topic);
      }
    });
    document.getElementById('btnAiTopicAgain').addEventListener('click', generateAiTopic);
    toast('主题生成完成 ✓');
  }).catch(function (err) {
    if (err && err.missingKey) return;
    box.innerHTML = '<div class="ai-error">生成失败：' + esc(friendlyApiError(err.message, err.status)) + '</div>';
  }).finally(function () {
    if (btn) btn.disabled = false;
  });
}

function generateTopicHint(topic, cat) {
  var s = resolveSettings(load(KEYS.settings, {}));
  if (!s.apiKey) {
    toast('请先到「设置」里填写 API 密钥');
    location.hash = '#/settings';
    return;
  }
  var box = document.getElementById('topicHintBox');
  var btn = document.getElementById('btnHint');
  box.innerHTML = '<div class="ai-loading">AI 正在为你拆解这个主题……</div>';
  if (btn) btn.disabled = true;

  requestAi(AI_TOPIC_HINT_PROMPT, '主题：' + topic + (cat ? '\n类别：' + cat : '')).then(function (text) {
    state.topicHint = { topic: topic, text: text };
    box.innerHTML = '<div class="ai-result">' + esc(text) + '</div>' +
      '<button class="btn btn-sm btn-ghost btn-copy" id="btnCopyHint">📋 复制提示</button>';
    document.getElementById('btnCopyHint').addEventListener('click', function () {
      var result = document.querySelector('#topicHintBox .ai-result');
      if (result) copyText(result.textContent);
    });
    toast('提示生成完成 ✓');
  }).catch(function (err) {
    if (err && err.missingKey) return;
    box.innerHTML = '<div class="ai-error">提示生成失败：' + esc(friendlyApiError(err.message, err.status)) + '</div>';
  }).finally(function () {
    if (btn) btn.disabled = false;
  });
}

/* ---------------- 编辑器 ---------------- */
function clearAutosave() {
  if (autosaveTimer) {
    clearInterval(autosaveTimer);
    autosaveTimer = null;
  }
}

function saveDraft() {
  var d = state.edit;
  if (!d) return;
  store(KEYS.draft, { mode: d.mode, id: d.id, title: d.title, content: d.content, topic: d.topic });
}

function renderEditor(id) {
  var isNew = id === 'new';
  var works = load(KEYS.works, []);
  var work = isNew ? null : works.find(function (w) { return w.id === id; });
  if (!work && !isNew) {
    toast('作品不存在');
    location.hash = '#/';
    return;
  }

  var query = new URLSearchParams((location.hash.split('?')[1]) || '');
  var topicParam = query.get('topic') || '';
  var draft = load(KEYS.draft, null);
  var title = '', content = '', topic = '';

  if (isNew) {
    if (draft && draft.mode === 'new' && (draft.content || draft.title)) {
      title = draft.title; content = draft.content; topic = draft.topic || '';
    } else {
      topic = topicParam;
    }
  } else if (draft && draft.mode === 'edit' && draft.id === id) {
    title = draft.title; content = draft.content; topic = draft.topic || '';
  } else {
    title = work.title; content = work.content; topic = work.topic || '';
  }

  state.edit = { mode: isNew ? 'new' : 'edit', id: id, title: title, content: content, topic: topic };
  renderHeader('写作', '#/');

  var html = '<div class="editor-wrap">' +
    '<input id="edTitle" class="ed-title" type="text" placeholder="给随笔起个标题（可留空）" value="' + esc(title) + '">' +
    (topic ? '<div class="topic-chip">主题：' + esc(topic) + '<button class="chip-x" id="btnRemoveTopic" title="取消关联主题">✕</button></div>' : '') +
    '<div class="ai-editor-row">' +
    '<button class="btn btn-ghost btn-sm" id="btnPolish">✨ AI 润色</button>' +
    '<button class="btn btn-ghost btn-sm" id="btnContinue">✍️ AI 续写</button>' +
    '</div>' +
    '<textarea id="edContent" class="ed-content" placeholder="在这里写下你的随笔……">' + esc(content) + '</textarea>' +
    '</div>' +
    '<div class="editor-foot">' +
    '<span class="count" id="edCount"></span>' +
    '<button class="btn btn-primary" id="btnSave">保存</button>' +
    '</div>';
  document.getElementById('app').innerHTML = html;

  var titleInput = document.getElementById('edTitle');
  var contentInput = document.getElementById('edContent');
  var countEl = document.getElementById('edCount');

  function updateCount() {
    var words = countWords(contentInput.value);
    var minutes = Math.max(1, Math.round(words / 300));
    countEl.textContent = words + ' 字 · 约 ' + minutes + ' 分钟读完';
  }

  function syncState() {
    state.edit.title = titleInput.value;
    state.edit.content = contentInput.value;
    updateCount();
  }

  titleInput.addEventListener('input', syncState);
  contentInput.addEventListener('input', syncState);
  updateCount();
  startAutosave();

  var removeBtn = document.getElementById('btnRemoveTopic');
  if (removeBtn) {
    removeBtn.addEventListener('click', function () {
      state.edit.topic = '';
      renderEditor(id);
    });
  }

  document.getElementById('btnSave').addEventListener('click', saveWork);
  document.getElementById('btnPolish').addEventListener('click', aiPolish);
  document.getElementById('btnContinue').addEventListener('click', aiContinue);
}

function startAutosave() {
  clearAutosave();
  autosaveTimer = setInterval(saveDraft, 2000);
}

function saveWork() {
  var d = state.edit;
  if (!d) return;
  var works = load(KEYS.works, []);
  var now = Date.now();
  var title = d.title.trim() || ('未命名随笔 · ' + fmtDate(now).slice(5, 16));
  var work;

  if (d.mode === 'new') {
    work = {
      id: uid(),
      title: title,
      content: d.content.trim(),
      topic: d.topic || '',
      createdAt: now,
      updatedAt: now,
      aiReview: ''
    };
    works.push(work);
  } else {
    work = works.find(function (w) { return w.id === d.id; });
    if (!work) { toast('作品不存在'); return; }
    work.title = title;
    work.content = d.content.trim();
    work.topic = d.topic || '';
    work.updatedAt = now;
  }

  if (store(KEYS.works, works)) {
    localStorage.removeItem(KEYS.draft);
    toast('已保存 ✓');
    location.hash = '#/work/' + encodeURIComponent(work.id);
  }
}

function aiPolish() {
  var s = resolveSettings(load(KEYS.settings, {}));
  if (!s.apiKey) {
    toast('请先到「设置」里填写 API 密钥');
    location.hash = '#/settings';
    return;
  }
  var input = document.getElementById('edContent');
  var btn = document.getElementById('btnPolish');
  var start = input.selectionStart;
  var end = input.selectionEnd;
  var hasSel = start !== end;
  var text = hasSel ? input.value.slice(start, end) : input.value;
  if (!text.trim()) { toast('先写点内容再润色'); return; }
  btn.disabled = true;
  btn.textContent = '润色中…';
  requestAi(AI_EDIT_POLISH_PROMPT, '请润色下面的文字：\n\n' + text).then(function (res) {
    if (hasSel) {
      input.setRangeText(res, start, end, 'end');
    } else {
      input.value = res;
    }
    input.dispatchEvent(new Event('input'));
    toast('润色完成 ✓');
  }).catch(function (err) {
    if (err && err.missingKey) return;
    toast('润色失败：' + friendlyApiError(err.message, err.status));
  }).finally(function () {
    btn.disabled = false;
    btn.textContent = '✨ AI 润色';
  });
}

function aiContinue() {
  var s = resolveSettings(load(KEYS.settings, {}));
  if (!s.apiKey) {
    toast('请先到「设置」里填写 API 密钥');
    location.hash = '#/settings';
    return;
  }
  var input = document.getElementById('edContent');
  var btn = document.getElementById('btnContinue');
  var text = input.value.trim();
  if (!text) { toast('先写点内容再续写'); return; }
  btn.disabled = true;
  btn.textContent = '续写中…';
  var title = document.getElementById('edTitle').value.trim();
  requestAi(AI_EDIT_CONTINUE_PROMPT, '标题：' + (title || '（未命名）') + '\n\n前文：\n' + text).then(function (res) {
    input.value = input.value.replace(/\s+$/, '') + '\n\n' + res.trim();
    input.dispatchEvent(new Event('input'));
    toast('续写完成 ✓');
  }).catch(function (err) {
    if (err && err.missingKey) return;
    toast('续写失败：' + friendlyApiError(err.message, err.status));
  }).finally(function () {
    btn.disabled = false;
    btn.textContent = '✍️ AI 续写';
  });
}

/* ---------------- 作品详情与点评 ---------------- */
function renderWork(id) {
  var works = load(KEYS.works, []);
  var work = works.find(function (w) { return w.id === id; });
  if (!work) {
    toast('作品不存在');
    location.hash = '#/';
    return;
  }

  renderHeader('作品详情', '#/');
  var stats = computeStats(work.content);
  var paragraphs = toParagraphs(work.content);

  var html = '<article class="work-detail card">' +
    '<h1>' + esc(work.title || '未命名随笔') + '</h1>' +
    (work.topic ? '<div class="topic-chip">主题：' + esc(work.topic) + '</div>' : '') +
    '<div class="work-meta">' + fmtDate(work.updatedAt) + ' · ' + stats.words + ' 字 · 约 ' + stats.minutes + ' 分钟读完</div>' +
    '<div class="work-body">' + (paragraphs.length
      ? paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')
      : '<p>（正文为空）</p>') + '</div>' +
    '</article>';

  html += '<div class="card"><h2>✍️ 写作统计</h2>' +
    '<div class="stat-grid">' +
    '<div class="stat"><b>' + stats.words + '</b><span>总字数</span></div>' +
    '<div class="stat"><b>' + stats.paragraphs + '</b><span>段落</span></div>' +
    '<div class="stat"><b>' + stats.sentences + '</b><span>句子</span></div>' +
    '<div class="stat"><b>' + stats.avg + '</b><span>平均句长</span></div>' +
    '</div>' +
    (stats.top.length
      ? '<div class="stat-words"><span class="label">常用词：</span>' +
        stats.top.map(function (x) { return '<span class="chip chip-sm">' + esc(x[0]) + ' ×' + x[1] + '</span>'; }).join('') + '</div>'
      : '') +
    '</div>';

  html += '<div class="card"><h2>🤖 AI 点评 <span class="tag-optional">可选</span></h2>' +
    '<p class="hint">需要联网，并先在「设置」里配置接口密钥。可选择「整体点评」或「逐段点评」，结果保存在本机。</p>' +
    '<div class="ai-modes">' +
    '<button class="ai-mode' + (state.aiMode === 'overall' ? ' active' : '') + '" data-mode="overall">整体点评</button>' +
    '<button class="ai-mode' + (state.aiMode === 'paragraph' ? ' active' : '') + '" data-mode="paragraph">逐段点评</button>' +
    '</div>' +
    '<div id="aiBox">' + (work.aiReview
      ? '<div class="ai-result">' + esc(work.aiReview) + '</div><button class="btn btn-sm btn-ghost btn-copy" id="btnCopyReview">📋 复制点评</button>'
      : '') + '</div>' +
    '<button class="btn btn-ghost btn-block" id="btnAi">' + (work.aiReview ? '重新点评' : '生成 AI 点评') + '</button>' +
    '</div>';

  html += '<div class="card actions-card">' +
    '<button class="btn btn-ghost" data-act="edit">编辑这篇</button>' +
    '<button class="btn btn-ghost" data-act="pin">' + (work.pinned ? '📌 取消置顶' : '📌 置顶') + '</button>' +
    '<button class="btn btn-ghost" data-act="share">📤 分享这篇</button>' +
    '<button class="btn btn-ghost" data-act="txt">导出 .txt</button>' +
    '<button class="btn btn-danger-ghost" data-act="del">删除</button>' +
    '</div>';

  document.getElementById('app').innerHTML = html;

  document.getElementById('btnAi').addEventListener('click', function () {
    runAiReview(work);
  });
  var copyBtn = document.getElementById('btnCopyReview');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var result = document.querySelector('#aiBox .ai-result');
      if (result) copyText(result.textContent);
    });
  }
  document.querySelectorAll('.ai-mode').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.aiMode = btn.getAttribute('data-mode');
      document.querySelectorAll('.ai-mode').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-mode') === state.aiMode);
      });
    });
  });

  document.querySelectorAll('.actions-card [data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      if (act === 'edit') location.hash = '#/edit/' + encodeURIComponent(work.id);
      if (act === 'pin') {
        var all = load(KEYS.works, []);
        var w = all.find(function (x) { return x.id === work.id; });
        if (w) {
          w.pinned = !w.pinned;
          store(KEYS.works, all);
          renderWork(work.id);
        }
      }
      if (act === 'share') shareWork(work);
      if (act === 'txt') exportWorkTxt(work);
      if (act === 'del') {
        if (confirm('确定要删除这篇作品吗？会移到回收站，30 天内可恢复。')) {
          moveToTrash(work.id);
          location.hash = '#/';
        }
      }
    });
  });
}

function exportWorkTxt(work) {
  var txt = '《' + (work.title || '未命名随笔') + '》\n' +
    '时间：' + fmtDate(work.updatedAt) + '\n' +
    (work.topic ? '主题：' + work.topic + '\n' : '') +
    '\n' + (work.content || '') + '\n';
  downloadFile((work.title || '随笔') + '.txt', txt);
  toast('已导出 .txt');
}

function shareWork(work) {
  var text = '《' + (work.title || '未命名随笔') + '》\n' +
    fmtDate(work.updatedAt) +
    (work.topic ? ' · 主题：' + work.topic : '') +
    '\n\n' + (work.content || '');
  if (navigator.share) {
    navigator.share({
      title: work.title || '随笔点评',
      text: text
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return; // 用户主动取消
      copyText(text);
    });
  } else {
    copyText(text);
    toast('已复制全文，可粘贴到微信等应用分享');
  }
}

function resolveSettings(inputs) {
  var base = String(inputs.apiBase || '').trim().replace(/\/+$/, '');
  var model = String(inputs.model || '').trim();
  if (!model && base.indexOf('deepseek.com') !== -1) model = 'deepseek-v4-flash';
  return { apiBase: base, apiKey: String(inputs.apiKey || '').trim(), model: model };
}

function friendlyApiError(msg, status) {
  var m = String(msg || '');
  if (/model not exist|model_not_found|model.*not.*found/i.test(m)) {
    return '模型名称不对：DeepSeek 应填 deepseek-v4-flash（或 deepseek-v4-pro），其他平台请填它提供的模型名';
  }
  if (status === 401 || /authentication|api key|invalid.*key/i.test(m)) {
    return 'API 密钥无效，请检查密钥是否正确（DeepSeek 密钥在 platform.deepseek.com 申请，格式 sk-...）';
  }
  if (status === 403) return '没有访问权限（403），请检查密钥权限';
  if (status === 429 || /rate limit/i.test(m)) return '请求太频繁或余额不足（429），稍后再试或检查账户余额';
  if (status === 404 && /model/i.test(m)) return '模型名称不对，请填写服务商提供的模型名';
  if (status === 404) return '接口地址不对（404），请检查接口地址';
  if (!m) return '网络连接失败，请检查网络或接口地址';
  return m;
}

function buildAiSystemPrompt(mode) {
  if (mode === 'paragraph') {
    return [
      '你是「随笔点评」里的语文点评助手，面向普通写作者。',
      '用户提交的正文已经按【第1段】【第2段】……标好了段落。',
      '请逐段点评，用【第1段】作为每段点评的标题，按顺序点评每一段：',
      '1. 每段点评 2-3 句话：先肯定写得好的地方（具体到句子或词语），再指出可以改进的地方；',
      '2. 如果某段没有明显问题，就说明它在这篇文章里起的作用（铺垫、过渡、收束等）；',
      '3. 段与段之间顺带提一句衔接是否自然；',
      '4. 全部段落点评完后，用【总评】总结全文亮点，并给出 2-3 条整体改进建议；',
      '5. 最后用【一句鼓励】收尾。',
      '语气温和具体，避免空话套话，全文控制在 800 字以内。'
    ].join('\n');
  }
  return AI_SYSTEM_PROMPT;
}

function buildAiUserMessage(work, mode) {
  var head = '题目：' + (work.title || '（未命名）') + '\n\n正文：\n';
  if (mode === 'paragraph') {
    var paras = toParagraphs(work.content);
    if (!paras.length) return head + '（空白）';
    var body = paras.map(function (p, i) {
      return '【第' + (i + 1) + '段】\n' + p;
    }).join('\n\n');
    return head + body;
  }
  return head + (work.content || '（空白）');
}

function requestAi(systemPrompt, userMessage) {
  var s = resolveSettings(load(KEYS.settings, {}));
  if (!s.apiKey) return Promise.reject({ missingKey: true });
  var base = String(s.apiBase || 'https://api.deepseek.com').replace(/\/+$/, '');
  var payload = {
    model: s.model || 'deepseek-v4-flash',
    temperature: 0.7,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ]
  };
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, 120000);

  return fetch(base + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.apiKey },
    body: JSON.stringify(payload),
    signal: ctrl.signal
  }).then(function (res) {
    clearTimeout(timer);
    if (!res.ok) {
      return res.json().then(function (err) {
        var e = new Error(err.error && err.error.message ? err.error.message : 'HTTP ' + res.status);
        e.status = res.status;
        throw e;
      }).catch(function (e) {
        if (e instanceof SyntaxError) {
          var e2 = new Error('HTTP ' + res.status);
          e2.status = res.status;
          throw e2;
        }
        throw e;
      });
    }
    return res.json();
  }).then(function (data) {
    var text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!text) throw new Error('返回内容为空');
    return text;
  }).catch(function (err) {
    clearTimeout(timer);
    throw err;
  });
}

function runAiReview(work) {
  var box = document.getElementById('aiBox');
  var btn = document.getElementById('btnAi');
  box.innerHTML = '<div class="ai-loading">正在阅读并点评你的随笔，请稍候……</div>';
  if (btn) btn.disabled = true;

  requestAi(buildAiSystemPrompt(state.aiMode), buildAiUserMessage(work, state.aiMode)).then(function (text) {
    var works = load(KEYS.works, []);
    var w = works.find(function (x) { return x.id === work.id; });
    if (w) {
      w.aiReview = text;
      w.updatedAt = Date.now();
      store(KEYS.works, works);
    }
    box.innerHTML = '<div class="ai-result">' + esc(text) + '</div><button class="btn btn-sm btn-ghost btn-copy" id="btnCopyReview">📋 复制点评</button>';
    document.getElementById('btnCopyReview').addEventListener('click', function () {
      var result = document.querySelector('#aiBox .ai-result');
      if (result) copyText(result.textContent);
    });
    toast('点评完成 ✓');
  }).catch(function (err) {
    if (err && err.missingKey) {
      toast('请先到「设置」里填写 API 密钥');
      location.hash = '#/settings';
      return;
    }
    box.innerHTML = '<div class="ai-error">点评失败：' + esc(friendlyApiError(err.message, err.status)) +
      '<br><span style="opacity:.75">（原始信息：' + esc(err.message) + '）</span></div>';
  }).finally(function () {
    if (btn) {
      btn.disabled = false;
      btn.textContent = work.aiReview ? '重新点评' : '生成 AI 点评';
    }
  });
}

/* ---------------- 设置 ---------------- */
function renderSettings() {
  renderHeader('设置');
  var s = load(KEYS.settings, {});
  var profile = load(KEYS.profile, {});
  var theme = load(KEYS.theme, 'light');
  var html = '<div class="card"><h2>👤 个人资料</h2>' +
    '<div class="profile-row">' +
    '<div class="avatar">' + avatarHtml(profile) + '</div>' +
    '<div class="profile-fields">' +
    '<label class="btn btn-ghost btn-sm btn-file">选择头像<input type="file" id="avatarInput" accept="image/*" hidden></label>' +
    '<input type="text" id="profileNick" maxlength="16" placeholder="给自己起个昵称（16 字以内）" value="' + esc(profile.nickname || '') + '">' +
    '<button class="btn btn-primary btn-sm" id="btnSaveProfile">保存昵称</button>' +
    '</div>' +
    '</div>' +
    '</div>';
  html += '<div class="card"><h2>📦 数据备份</h2>' +
    '<p class="hint">你的作品只保存在这台设备的浏览器里。换手机或清缓存前，先导出备份；换好后用「导入」恢复。</p>' +
    '<div class="row-btns">' +
    '<button class="btn btn-ghost" id="btnExport">导出全部数据</button>' +
    '<label class="btn btn-ghost btn-file">导入备份<input type="file" id="fileImport" accept=".json,application/json" hidden></label>' +
    '</div>' +
    '<div style="height:10px"></div>' +
    '<button class="btn btn-ghost" id="btnTrash">🗑️ 回收站（' + purgeTrash().length + ' 篇）</button>' +
    '<button class="btn btn-danger-ghost" id="btnClear">清空全部数据</button>' +
    '</div>';

  html += '<div class="card"><h2>🎨 外观</h2>' +
    '<button class="btn btn-ghost btn-block" id="btnTheme">' + (theme === 'dark' ? '☀️ 切换到浅色模式' : '🌙 切换到深色模式') + '</button>' +
    '</div>';

  html += '<div class="card"><h2>🤖 AI 点评设置 <span class="tag-optional">可选</span></h2>' +
    '<p class="hint">支持 OpenAI 兼容接口的服务（DeepSeek 国内可直接用）。密钥只保存在本机浏览器里，请勿泄露。</p>' +
    '<label class="field"><span>服务商（快捷填充）</span><select id="setPreset">' +
    '<option value="">选择后自动填入 ↓</option>' +
    '<option value="deepseek">DeepSeek（国内直连，推荐）</option>' +
    '<option value="openai">OpenAI（需能访问外网）</option>' +
    '</select></label>' +
    '<label class="field"><span>接口地址</span><input id="setBase" type="text" placeholder="https://api.deepseek.com" value="' + esc(s.apiBase || '') + '"></label>' +
    '<label class="field"><span>API 密钥</span><input id="setKey" type="password" placeholder="sk-..." value="' + esc(s.apiKey || '') + '"></label>' +
    '<label class="field"><span>模型名称</span><input id="setModel" type="text" placeholder="如 deepseek-v4-flash" value="' + esc(s.model || '') + '"></label>' +
    '<div class="row-btns">' +
    '<button class="btn btn-primary" id="btnSaveSet">保存设置</button>' +
    '<button class="btn btn-ghost" id="btnTest">测试连接</button>' +
    '</div>' +
    '<div id="setTestResult"></div>' +
    '</div>';

  html += '<div class="card"><h2>ℹ️ 关于</h2>' +
    '<p><b>随笔点评 v' + APP_VERSION + '</b></p>' +
    '<p class="hint">纯本地网页应用：没有服务器、没有账号，数据全部存于当前浏览器。仅个人使用，也可以随时导出带走。<br>' +
    '需要联网的场景：在手机上访问本应用（部署后）、使用 AI 点评、更新服务。</p>' +
    '</div>';

  document.getElementById('app').innerHTML = html;

  document.getElementById('avatarInput').addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) processAvatar(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('btnSaveProfile').addEventListener('click', function () {
    var profile = load(KEYS.profile, {});
    profile.nickname = document.getElementById('profileNick').value.trim().slice(0, 16);
    store(KEYS.profile, profile);
    toast('昵称已保存 ✓');
  });
  document.getElementById('btnExport').addEventListener('click', exportAll);
  document.getElementById('btnTrash').addEventListener('click', function () {
    location.hash = '#/trash';
  });
  document.getElementById('btnTheme').addEventListener('click', function () {
    var t = load(KEYS.theme, 'light') === 'dark' ? 'light' : 'dark';
    store(KEYS.theme, t);
    applyTheme(t);
    renderSettings();
  });
  document.getElementById('btnClear').addEventListener('click', function () {
    if (!confirm('确定清空全部数据吗？建议先导出备份。')) return;
    if (!confirm('再次确认：全部作品、主题和设置都会被删除，且无法恢复。')) return;
    localStorage.removeItem(KEYS.works);
    localStorage.removeItem(KEYS.topics);
    localStorage.removeItem(KEYS.settings);
    localStorage.removeItem(KEYS.draft);
    localStorage.removeItem(KEYS.trash);
    localStorage.removeItem(KEYS.theme);
    localStorage.removeItem(KEYS.profile);
    localStorage.removeItem(KEYS.reminder);
    toast('已清空');
    renderSettings();
  });
  document.getElementById('fileImport').addEventListener('change', function (e) {
    if (e.target.files && e.target.files[0]) importFile(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('setPreset').addEventListener('change', function () {
    var v = this.value;
    if (v === 'deepseek') {
      document.getElementById('setBase').value = 'https://api.deepseek.com';
      document.getElementById('setModel').value = 'deepseek-v4-flash';
      toast('已填入 DeepSeek 配置，记得粘贴你的 API 密钥');
    } else if (v === 'openai') {
      document.getElementById('setBase').value = 'https://api.openai.com/v1';
      document.getElementById('setModel').value = '';
      toast('已填入 OpenAI 地址，请填写模型名和密钥');
    }
    this.value = '';
  });
  document.getElementById('btnSaveSet').addEventListener('click', function () {
    store(KEYS.settings, resolveSettings({
      apiBase: document.getElementById('setBase').value,
      apiKey: document.getElementById('setKey').value,
      model: document.getElementById('setModel').value
    }));
    toast('设置已保存 ✓');
  });
  document.getElementById('btnTest').addEventListener('click', testConnection);
}

function exportAll() {
  var data = {
    app: '随笔点评',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    works: load(KEYS.works, []),
    topics: load(KEYS.topics, []),
    settings: load(KEYS.settings, {}),
    trash: load(KEYS.trash, [])
  };
  downloadFile('随笔点评备份-' + todayStr().replace(/-/g, '') + '.json', JSON.stringify(data, null, 2), 'application/json');
  toast('已导出备份文件');
}

function importFile(file) {
  var reader = new FileReader();
  reader.onload = function () {
    try {
      var data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.works)) throw new Error('不是有效的备份文件');
      if (!confirm('导入会覆盖当前所有作品、主题和设置，确定继续吗？')) return;
      store(KEYS.works, data.works || []);
      store(KEYS.topics, data.topics || []);
      store(KEYS.settings, data.settings || {});
      if (Array.isArray(data.trash)) store(KEYS.trash, data.trash);
      toast('导入成功 ✓');
      renderSettings();
    } catch (e) {
      toast('导入失败：' + e.message);
    }
  };
  reader.readAsText(file);
}

function testConnection() {
  var s = resolveSettings({
    apiBase: document.getElementById('setBase').value,
    apiKey: document.getElementById('setKey').value,
    model: document.getElementById('setModel').value
  });
  var out = document.getElementById('setTestResult');
  if (!s.apiKey) { out.innerHTML = '<span class="ai-error" style="display:block">请先填写 API 密钥。</span>'; return; }
  out.innerHTML = '<span class="ai-loading" style="display:block">正在测试连接……</span>';

  var base = String(s.apiBase || 'https://api.deepseek.com').replace(/\/+$/, '');
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, 30000);

  fetch(base + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.apiKey },
    body: JSON.stringify({ model: s.model || 'deepseek-v4-flash', max_tokens: 1, messages: [{ role: 'user', content: '你好' }] }),
    signal: ctrl.signal
  }).then(function (res) {
    clearTimeout(timer);
    if (!res.ok) {
      return res.json().then(function (err) {
        var e = new Error(err.error && err.error.message ? err.error.message : 'HTTP ' + res.status);
        e.status = res.status;
        throw e;
      }).catch(function (e) {
        if (e instanceof SyntaxError) {
          var e2 = new Error('HTTP ' + res.status);
          e2.status = res.status;
          throw e2;
        }
        throw e;
      });
    }
    out.innerHTML = '<span class="ai-result" style="display:block">连接成功 ✓ 配置可以正常使用。</span>';
  }).catch(function (err) {
    out.innerHTML = '<span class="ai-error" style="display:block">连接失败：' + esc(friendlyApiError(err.message, err.status)) +
      '<br><span style="opacity:.75">（原始信息：' + esc(err.message) + '）</span></span>';
  });
}

/* ---------------- 外观与备份提醒 ---------------- */
function applyTheme(t) {
  document.body.classList.toggle('dark', t === 'dark');
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#1c1915' : '#f6f1e7');
}

var BACKUP_REMINDER_DAYS = 7;

function maybeRemindBackup() {
  var works = load(KEYS.works, []);
  if (!works.length) return;
  var last = load(KEYS.reminder, '');
  var today = todayStr();
  if (last === today) return;
  store(KEYS.reminder, today);
  var due = false;
  if (!last) {
    due = works.length >= 3;
  } else {
    var d1 = new Date(last + 'T00:00:00');
    var d2 = new Date(today + 'T00:00:00');
    due = Math.floor((d2 - d1) / 86400000) >= BACKUP_REMINDER_DAYS;
  }
  if (!due) return;
  setTimeout(function () {
    if (confirm('已经' + (last ? '超过 ' + BACKUP_REMINDER_DAYS + ' 天' : '写了 ' + works.length + ' 篇作品') + '没有备份了。\n\n建议定期导出备份，防止清缓存或换手机时丢失。\n\n点「确定」立即导出，点「取消」稍后再说。')) {
      exportAll();
    }
  }, 800);
}

/* ---------------- 启动 ---------------- */
window.addEventListener('hashchange', router);
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').catch(function () { /* 本地直接打开时可能不支持，忽略 */ });
  });
}
applyTheme(load(KEYS.theme, 'light'));
router();
maybeRemindBackup();
