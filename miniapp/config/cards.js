// 牌型配置模块

const ROLES = {
  // 狼人阵营
  wolf: {
    id: 'wolf',
    name: '普通狼人',
    emoji: '🐺',
    camp: 'wolf',
    desc: '夜晚可以击杀一名玩家',
    nightOrder: 2,
    defaultDuration: 30
  },
  wolfKing: {
    id: 'wolfKing',
    name: '狼王',
    emoji: '👑🐺',
    camp: 'wolf',
    desc: '出局时可以带走一名玩家',
    nightOrder: 2,
    defaultDuration: 30
  },
  whiteWolfKing: {
    id: 'whiteWolfKing',
    name: '白狼王',
    emoji: '⚪🐺',
    camp: 'wolf',
    desc: '白天可以自爆并带走一名玩家',
    nightOrder: 2,
    defaultDuration: 30
  },
  hiddenWolf: {
    id: 'hiddenWolf',
    name: '隐狼',
    emoji: '🕵️🐺',
    camp: 'wolf',
    desc: '预言家查验显示为好人',
    nightOrder: 2,
    defaultDuration: 30
  },

  // 好人阵营 - 神职
  seer: {
    id: 'seer',
    name: '预言家',
    emoji: '🔮',
    camp: 'good',
    desc: '每晚可以查验一名玩家的身份',
    nightOrder: 3,
    defaultDuration: 20
  },
  witch: {
    id: 'witch',
    name: '女巫',
    emoji: '🧙‍♀️',
    camp: 'good',
    desc: '拥有一瓶解药和一瓶毒药',
    nightOrder: 4,
    defaultDuration: 30
  },
  guard: {
    id: 'guard',
    name: '守卫',
    emoji: '🛡️',
    camp: 'good',
    desc: '每晚可以守护一名玩家',
    nightOrder: 1,
    defaultDuration: 20
  },
  hunter: {
    id: 'hunter',
    name: '猎人',
    emoji: '🏹',
    camp: 'good',
    desc: '出局时可以开枪带走一名玩家',
    nightOrder: 0,
    defaultDuration: 0
  },
  idiot: {
    id: 'idiot',
    name: '白痴',
    emoji: '🤪',
    camp: 'good',
    desc: '被投票出局时翻牌免死',
    nightOrder: 0,
    defaultDuration: 0
  },
  elder: {
    id: 'elder',
    name: '长老',
    emoji: '👴',
    camp: 'good',
    desc: '可以承受一次狼人袭击',
    nightOrder: 0,
    defaultDuration: 0
  },
  dreamCatcher: {
    id: 'dreamCatcher',
    name: '摄梦人',
    emoji: '💭',
    camp: 'good',
    desc: '每晚可以摄梦一名玩家',
    nightOrder: 5,
    defaultDuration: 20
  },

  // 好人阵营 - 平民
  villager: {
    id: 'villager',
    name: '平民',
    emoji: '👤',
    camp: 'good',
    desc: '没有任何特殊能力',
    nightOrder: 0,
    defaultDuration: 0
  },

  // 第三方阵营
  cupid: {
    id: 'cupid',
    name: '丘比特',
    emoji: '💘',
    camp: 'third',
    desc: '首夜连接两名玩家成为情侣',
    nightOrder: 0,
    defaultDuration: 30
  }
};

const TEMPLATES = [
  // 6人局
  {
    id: '6-1',
    name: '基础6人局',
    playerCount: 6,
    roles: [
      { roleId: 'wolf', count: 2 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'easy',
    recommended: true
  },
  {
    id: '6-2',
    name: '守卫6人局',
    playerCount: 6,
    roles: [
      { roleId: 'wolf', count: 2 },
      { roleId: 'seer', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'medium',
    recommended: false
  },

  // 7人局
  {
    id: '7-1',
    name: '标准7人局',
    playerCount: 7,
    roles: [
      { roleId: 'wolf', count: 2 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'medium',
    recommended: true
  },
  {
    id: '7-2',
    name: '守卫7人局',
    playerCount: 7,
    roles: [
      { roleId: 'wolf', count: 2 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'medium',
    recommended: true
  },

  // 8人局
  {
    id: '8-1',
    name: '标准8人局',
    playerCount: 8,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'medium',
    recommended: true
  },
  {
    id: '8-2',
    name: '守卫8人局',
    playerCount: 8,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'hard',
    recommended: false
  },
  {
    id: '8-3',
    name: '白痴8人局',
    playerCount: 8,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'medium',
    recommended: true
  },

  // 9人局
  {
    id: '9-1',
    name: '标准9人局',
    playerCount: 9,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'medium',
    recommended: true
  },
  {
    id: '9-2',
    name: '守卫9人局',
    playerCount: 9,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'hard',
    recommended: true
  },
  {
    id: '9-3',
    name: '长老9人局',
    playerCount: 9,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'elder', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'medium',
    recommended: false
  },

  // 10人局
  {
    id: '10-1',
    name: '标准10人局',
    playerCount: 10,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 2 }
    ],
    difficulty: 'hard',
    recommended: true
  },
  {
    id: '10-2',
    name: '狼王10人局',
    playerCount: 10,
    roles: [
      { roleId: 'wolf', count: 2 },
      { roleId: 'wolfKing', count: 1 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'hard',
    recommended: true
  },
  {
    id: '10-3',
    name: '摄梦人10人局',
    playerCount: 10,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'dreamCatcher', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'expert',
    recommended: false
  },

  // 11人局
  {
    id: '11-1',
    name: '标准11人局',
    playerCount: 11,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'hard',
    recommended: true
  },
  {
    id: '11-2',
    name: '白狼王11人局',
    playerCount: 11,
    roles: [
      { roleId: 'wolf', count: 2 },
      { roleId: 'whiteWolfKing', count: 1 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'expert',
    recommended: true
  },
  {
    id: '11-3',
    name: '长老11人局',
    playerCount: 11,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'elder', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 4 }
    ],
    difficulty: 'medium',
    recommended: false
  },

  // 12人局
  {
    id: '12-1',
    name: '标准12人局',
    playerCount: 12,
    roles: [
      { roleId: 'wolf', count: 4 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'expert',
    recommended: true
  },
  {
    id: '12-2',
    name: '狼王12人局',
    playerCount: 12,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'wolfKing', count: 1 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'expert',
    recommended: true
  },
  {
    id: '12-3',
    name: '丘比特12人局',
    playerCount: 12,
    roles: [
      { roleId: 'wolf', count: 3 },
      { roleId: 'seer', count: 1 },
      { roleId: 'witch', count: 1 },
      { roleId: 'hunter', count: 1 },
      { roleId: 'idiot', count: 1 },
      { roleId: 'guard', count: 1 },
      { roleId: 'cupid', count: 1 },
      { roleId: 'villager', count: 3 }
    ],
    difficulty: 'expert',
    recommended: false
  }
];

module.exports = {
  ROLES,
  TEMPLATES
};
