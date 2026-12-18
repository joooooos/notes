export const site = {
  title: 'Forma 手记',
  base: 'https://joooooos.github.io/notes/',
  home: 'https://joooooos.github.io/',
  repository: 'https://github.com/joooooos/notes',
};

export const series = {
  code: {label:'工程手记', english:'CODE NOTES', anchor:'engineering', description:'关于智能体、产品设计与工程实践。'},
  visual: {label:'影像手记', english:'FRAME NOTES', anchor:'visual', description:'从视觉语言到场景中的具体判断。'},
};

export const comparisons = {
  'cinematic-visual-design': {
    selected: 2,
    frames: [
      {file:'restaurant-01.svg', label:'桌边', caption:'桌边，碗筷就在眼前，另一侧的食客面向镜头。'},
      {file:'restaurant-02.svg', label:'门口', caption:'从门口向内看，桌边露出空椅子。'},
      {file:'restaurant-03.svg', label:'街对面', caption:'隔街看饺子馆，冷色街面上倒映着暖黄窗光。'},
    ],
  },
  'after-hours': {
    selected: 1,
    frames: [
      {file:'take-01.svg', label:'伸手', caption:'店主低头伸手，拇指还没碰到碗。'},
      {file:'take-02.svg', label:'停顿', caption:'店主抬眼看窗外，拇指碰到碗沿，碗仍在桌上。'},
      {file:'take-03.svg', label:'端碗', caption:'店主仍朝窗外看，碗已经端起来。'},
    ],
  },
};
