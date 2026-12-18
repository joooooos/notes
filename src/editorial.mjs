// Editorial metadata for the reading edition. Section IDs are fixed: they are
// editorial identifiers, not derived from heading text, so links stay stable
// when a heading is lightly edited. Every H2 and H3 gets one ID in order.
export const sectionIds = {
  'rethinking-claude-code': 'opening steering s1-1 s1-2 s1-3 approval s2-1 s2-2 s2-3 s2-4 denial s3-1 s3-2 s3-3 environment s4-1 s4-2 s4-3 checking s5-1 s5-2 s5-3 s5-4 s5-5 s5-6 orchestration s6-1 s6-2 s6-3 closing setup sources',
  'loop-engineering': 'opening turn s1-1 s1-2 goal time proactive s4-1 s4-2 quality s5-1 tokens s6-1 s6-2 s6-3 closing sources',
  'dynamic-workflows': 'opening requests runtime s2-1 s2-2 failures s3-1 s3-2 s3-3 comparison patterns s5-1 s5-2 s5-3 s5-4 s5-5 s5-6 cases s6-1 s6-2 s6-3 s6-4 s6-5 s6-6 s6-7 s6-8 s6-9 s6-10 limits practice s8-1 s8-2 s8-3 s8-4 closing appendix sources',
  'cinematic-visual-design': 'opening emotion s1-1 s1-2 lens s2-1 s2-2 s2-3 s2-4 composition s3-1 s3-2 s3-3 s3-4 lighting s4-1 s4-2 s4-3 s4-4 s4-5 colour s5-1 s5-2 s5-3 s5-4 space s6-1 s6-2 s6-3 texture s7-1 s7-2 s7-3 synthesis s8-1 s8-2 prompts s9-1 s9-2 judgement closing sources ref-camera ref-light ref-color ref-reading',
  'after-hours': 'opening direction s1-1 s1-2 s1-3 s1-4 staging s2-1 s2-2 s2-3 s2-4 viewpoint s3-1 s3-2 s3-3 s3-4 lens s4-1 s4-2 s4-3 s4-4 composition s5-1 s5-2 s5-3 s5-4 s5-5 lighting s6-1 s6-2 s6-3 s6-4 s6-5 s6-6 colour s7-1 s7-2 s7-3 s7-4 timing s8-1 s8-2 s8-3 s8-4 prompts s9-1 s9-2 s9-3 s9-4 s9-5 reshoot s10-1 s10-2 s10-3 s10-4 closing sources',
};

// Short index name and editor's note shown on the home page and reading head.
export const articleCopy = {
  'rethinking-claude-code': {
    short: '最佳实践',
    dek: '当模型越来越强，哪些规则还值得写进 CLAUDE.md？',
  },
  'loop-engineering': {
    short: '循环工程',
    dek: '该让 Claude 继续尝试，还是等下一次检查？',
  },
  'dynamic-workflows': {
    short: '动态工作流',
    dek: '同一个问题，为什么要临时为它写一段工作流？',
  },
  'cinematic-visual-design': {
    short: '从情绪到画面',
    dek: '从桌边退到街对面，观众与人物的关系发生了什么变化？',
  },
  'after-hours': {
    short: '最后一只碗',
    dek: '只留下一张照片，怎样让人看出店主差点开口招呼客人？',
  },
};

// [command, article slug, section id, caption]
export const commands = [
  ['/goal', 'loop-engineering', 'goal', '目标式循环：按验收结果决定是否继续'],
  ['/goal clear', 'loop-engineering', 's2-3', '如何查看进度或提前停止？'],
  ['/loop', 'loop-engineering', 'time', '按间隔检查外部变化'],
  ['/schedule', 'loop-engineering', 's3-1', '本地与云端的调度差异'],
  ['/usage', 'loop-engineering', 's6-3', '查看用量'],
  ['/workflows', 'loop-engineering', 's6-3', '查看子任务的用量与进度'],
  ['/doctor prompt-audit', 'rethinking-claude-code', 's1-1', '检查指令与模型是否匹配'],
  ['/context', 'rethinking-claude-code', 's1-2', '查看上下文占用'],
  ['/permissions', 'rethinking-claude-code', 's2-3', '检查已放行的操作'],
  ['/rewind', 'rethinking-claude-code', 's3-2', '文件编辑的撤销边界'],
  ['/sandbox', 'rethinking-claude-code', 's4-1', '限制文件和网络访问'],
  ['/hooks', 'rethinking-claude-code', 's5-3', '核对 hook 配置'],
  ['/code-review', 'loop-engineering', 'quality', '让另一个智能体评审代码'],
];

// Extra terms that help full-text search reach the right section.
export const specialKeywords = {
  'loop-engineering:goal': '/goal 验收条件 目标设定',
  'loop-engineering:s2-3': '/goal /goal clear 取消目标 停止目标',
  'dynamic-workflows:s8-2': '/goal /loop',
  'after-hours:s3-4': '窗梃 视线 遮挡',
  'after-hours:s5-3': '窗梃 构图 遮挡',
  'rethinking-claude-code:s5-3': 'Stop hook 停止钩子',
  'dynamic-workflows:opening': 'harness 执行框架',
};

// H2 anchors that can also be reached by their plain section id.
export const searchAliases = {
  'loop-engineering': ['opening', 'turn', 'goal', 'time', 'proactive', 'quality', 'tokens', 'closing', 'sources'],
};

// Inline anchors inside a details block that deserve their own lookup entry.
export const docAnchors = new Set(['s2-2', 's2-3', 's3-2']);

// Related-reading links inserted after a heading.
export const relatedReading = {
  'after-hours': [['s3-4', 's5-3'], ['s5-3', 's3-4']],
};

export const homeSeries = {
  code: {title: '工程手记', note: 'Claude Code 官方博客中文整理'},
  visual: {title: '影像手记', note: '个人手记'},
};
