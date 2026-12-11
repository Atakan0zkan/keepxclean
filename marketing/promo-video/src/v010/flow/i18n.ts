import { DEMO_COPY, type DemoCopy } from '../demo/i18n';

export interface FlowStepCaption {
  tag: string;
  text: string;
}

export interface FlowReplyItem {
  id: string;
  name: string;
  avatarBg: string;
  initials: string;
  time: string;
  text: string;
  isOp?: boolean;
  likes: string;
}

export interface FlowCopy {
  isZh: boolean;
  base: DemoCopy;
  noJumpPill: string;
  longPost: {
    name: string;
    handle: string;
    time: string;
    avatarBg: string;
    initials: string;
    badge: string;
    truncatedPreview: string;
    showMoreText: string;
    paragraphs: string[];
    threadFollowup: string;
    stats: [string, string, string, string];
  };
  // Realistic purified replies for ALL 4 posts (never an empty blank pane!)
  photoHiddenPill: string;
  photoReplies: FlowReplyItem[];
  longHiddenPill: string;
  longReplies: FlowReplyItem[];
  gifHiddenPill: string;
  gifReplies: FlowReplyItem[];
  rightClickOpen: string;
  rightClickClose: string;
  keyJNext: string;
  keyRightPhoto: string;
  steps: FlowStepCaption[];
  endSubtitle: string;
  endCta: string;
  endMeta: string;
}

export const FLOW_COPY: Record<'zh' | 'en', FlowCopy> = {
  zh: {
    isZh: true,
    base: DEMO_COPY.zh,
    noJumpPill: '0 次页面跳转',
    longPost: {
      name: 'Kira · 产品观察',
      handle: '@kira_notes',
      time: '36分钟',
      avatarBg: '#8b5cf6',
      initials: 'K',
      badge: '长文已自动展开',
      truncatedPreview: '每天刷 X 最消耗精力的其实不是信息多，而是频繁「点进去 → 等加载 → 点返回 → 找刚才看到哪了」的上下文切换…',
      showMoreText: '显示更多',
      paragraphs: [
        '每天刷 X 最消耗精力的其实不是信息多，而是频繁「点进去 → 等加载 → 点返回 → 找刚才看到哪了」的上下文切换。',
        '好的阅读工具应该让你始终留在同一条信息流里：想看清一条视频、几张原图、一篇长文或评论，右键弹开看一眼就走；懒得切鼠标还能直接按 J 翻到下一条。',
      ],
      threadFollowup: '2/2 顺带一提：右键关掉就立刻回到原位，完全不用担心刷新丢进度。',
      stats: ['27', '89', '940', '2.1万'],
    },
    photoHiddenPill: '已折叠 19 条引流/水军',
    photoReplies: [
      {
        id: 'p1',
        name: '林雾 · 街拍',
        avatarBg: '#0284c7',
        initials: '雾',
        time: '18分钟',
        text: '这是二年坂五点半的光线吧？湿石板反光把屋檐层次全拍出来了！',
        likes: '312',
      },
      {
        id: 'p2',
        name: '周远 · 胶片笔记',
        avatarBg: '#0ea5e9',
        initials: '周',
        time: '14分钟',
        text: '对！刚下完一场小雨，Leica Q3 28mm 直出，第二张庭院也在附近。',
        isOp: true,
        likes: '164',
      },
      {
        id: 'p3',
        name: '米禾 · UI',
        avatarBg: '#d97706',
        initials: '米',
        time: '9分钟',
        text: '第二张缘侧回廊的苔藓和锦鲤太治愈了，果断存原图当桌面壁纸。',
        likes: '89',
      },
    ],
    longHiddenPill: '已折叠 14 条引流/水军',
    longReplies: [
      {
        id: 'l1',
        name: '阿Ken · 效率控',
        avatarBg: '#0d9488',
        initials: 'K',
        time: '21分钟',
        text: '太真实了！以前刷 X 经常一排开十几个标签页，现在右键扫一眼就关，爽太多。',
        likes: '142',
      },
      {
        id: 'l2',
        name: '陆川 · 独立开发',
        avatarBg: '#4f46e5',
        initials: '陆',
        time: '12分钟',
        text: '最关键是关掉后时间线不会重新刷新跳走，看长文和评论区终于不断片了。',
        likes: '78',
      },
    ],
    gifHiddenPill: '已折叠 11 条引流/水军',
    gifReplies: [
      {
        id: 'g1',
        name: '南风 · 城市漫游',
        avatarBg: '#059669',
        initials: '南',
        time: '40分钟',
        text: '窗玻璃上的雨滴配街灯焦外太有氛围感了，下班最治愈的瞬间！',
        likes: '226',
      },
      {
        id: 'g2',
        name: '东京雨夜档案',
        avatarBg: '#0f766e',
        initials: '雨',
        time: '32分钟',
        text: '在中目黑站旁边的小咖啡馆二楼窗边拍的，下雨天靠窗位超抢手。',
        isOp: true,
        likes: '119',
      },
      {
        id: 'g3',
        name: 'Sora · 影像',
        avatarBg: '#7c3aed',
        initials: 'S',
        time: '15分钟',
        text: '大屏看这个循环真的能配着热美式发呆五分钟。',
        likes: '63',
      },
    ],
    rightClickOpen: '右键看一眼',
    rightClickClose: '右键秒关',
    keyJNext: '不关窗口，直接切下一条',
    keyRightPhoto: '翻看第 2 张',
    steps: [
      { tag: '看一眼 · 视频', text: '右键视频原地看大屏 + 净化评论，看完右键秒关回主页' },
      { tag: '切下一条 · 多图', text: '移到下一条多图帖：右键看大图 + 评论，方向键快翻再秒关' },
      { tag: '切下一条 · 长文', text: '移到折叠长文：右键直接展开全文与评论，不用点「显示更多」' },
      { tag: '按 J 直接切', text: '不用关窗口，按 J 直接翻到下一条 GIF + 评论' },
      { tag: '回到原位', text: '右键关闭，全程 0 次页面跳转，主页稳停原位继续刷' },
    ],
    endSubtitle: '右键看一眼，不离主页极速刷 X',
    endCta: 'Chrome / Firefox 免费安装',
    endMeta: 'keepxclean.com  ·  仅 2 项基础权限  ·  开源免费',
  },
  en: {
    isZh: false,
    base: DEMO_COPY.en,
    noJumpPill: '0 page jumps',
    longPost: {
      name: 'Kira · Product Notes',
      handle: '@kira_notes',
      time: '36m',
      avatarBg: '#8b5cf6',
      initials: 'KR',
      badge: 'Full post expanded',
      truncatedPreview: 'The most tiring part of browsing X is not the volume of posts — it is constantly clicking in, waiting, hitting Back…',
      showMoreText: 'Show more',
      paragraphs: [
        'The most tiring part of browsing X is not the volume of posts — it is constantly clicking in, waiting for loads, hitting Back, and losing your place in the feed.',
        'A great reader keeps you right on your timeline: right-click to peek full video, photos, long text, and replies in place — or tap J to flip straight to the next post.',
      ],
      threadFollowup: '2/2 Best part: right-click closes right back to your exact spot — zero timeline jumps.',
      stats: ['27', '89', '940', '21K'],
    },
    photoHiddenPill: '19 bots / spam hidden',
    photoReplies: [
      {
        id: 'p1',
        name: 'Lin Wu · Street',
        avatarBg: '#0284c7',
        initials: 'LW',
        time: '18m',
        text: 'Ninenzaka right at 5:30 PM? The wet cobblestone reflections look unreal.',
        likes: '312',
      },
      {
        id: 'p2',
        name: 'Zhou Yuan · Photo',
        avatarBg: '#0ea5e9',
        initials: 'ZY',
        time: '14m',
        text: 'Spot on! Right after a light drizzle — Leica Q3 28mm straight out of camera.',
        isOp: true,
        likes: '164',
      },
      {
        id: 'p3',
        name: 'Mihe · UI',
        avatarBg: '#d97706',
        initials: 'MH',
        time: '9m',
        text: 'That second engawa moss garden shot is instant desktop wallpaper material.',
        likes: '89',
      },
    ],
    longHiddenPill: '14 bots / spam hidden',
    longReplies: [
      {
        id: 'l1',
        name: 'Ken · Workflow',
        avatarBg: '#0d9488',
        initials: 'KW',
        time: '21m',
        text: 'So true — I used to end up with 20 X tabs open. Right-click peeking fixes that completely.',
        likes: '142',
      },
      {
        id: 'l2',
        name: 'Lucas · Indie Dev',
        avatarBg: '#4f46e5',
        initials: 'LC',
        time: '12m',
        text: 'Never losing my scroll position when checking replies is honestly the biggest win.',
        likes: '78',
      },
    ],
    gifHiddenPill: '11 bots / spam hidden',
    gifReplies: [
      {
        id: 'g1',
        name: 'Nanfeng · Walks',
        avatarBg: '#059669',
        initials: 'NF',
        time: '40m',
        text: 'Raindrops on the glass with warm Tokyo bokeh — peak cozy commute energy.',
        likes: '226',
      },
      {
        id: 'g2',
        name: 'Tokyo Rain Log',
        avatarBg: '#0f766e',
        initials: 'TR',
        time: '32m',
        text: 'Taken from a tiny 2nd-floor cafe near Nakameguro station — best window seat in town.',
        isOp: true,
        likes: '119',
      },
      {
        id: 'g3',
        name: 'Sora · Film',
        avatarBg: '#7c3aed',
        initials: 'SF',
        time: '15m',
        text: 'Could honestly watch this loop on a big screen with an espresso for ten minutes.',
        likes: '63',
      },
    ],
    rightClickOpen: 'Right-click to peek',
    rightClickClose: 'Right-click to close',
    keyJNext: 'Flip straight to next post',
    keyRightPhoto: 'Photo 2 / 2',
    steps: [
      { tag: 'Peek · Video', text: 'Right-click a video to peek large + clean replies — right-click to close' },
      { tag: 'Next · Photos', text: 'Move to photos: right-click to peek big + replies, → to flip, right-click to close' },
      { tag: 'Next · Long Post', text: 'Move to a collapsed post: right-click to read full text + replies in place' },
      { tag: 'Press J to Flip', text: 'Skip closing — tap J to flip straight to the next GIF + replies' },
      { tag: 'Back on X', text: 'Right-click to close — 0 page jumps, right back where you left off' },
    ],
    endSubtitle: 'Right-click to peek, glide through X without leaving',
    endCta: 'Free for Chrome & Firefox',
    endMeta: 'keepxclean.com  ·  Only 2 permissions  ·  Open Source',
  },
};
