// 游戏常量模块

const GAME_PHASE = {
  WAITING: 'WAITING',           // 等待开始
  NIGHT: 'NIGHT',               // 夜晚阶段
  DAY_ANNOUNCE: 'DAY_ANNOUNCE', // 白天公告阶段
  DAY_SPEAK: 'DAY_SPEAK',       // 白天发言阶段
  DAY_VOTE: 'DAY_VOTE',         // 白天投票阶段
  GAME_OVER: 'GAME_OVER'        // 游戏结束
};

const NIGHT_STAGES = {
  GUARD: 'GUARD',     // 守卫行动
  WOLF: 'WOLF',       // 狼人行动
  SEER: 'SEER',       // 预言家行动
  WITCH: 'WITCH',     // 女巫行动
  ANNOUNCE: 'ANNOUNCE' // 夜晚结果公告
};

const CAMP = {
  WOLF: 'wolf',   // 狼人阵营
  GOOD: 'good',   // 好人阵营
  THIRD: 'third'  // 第三方阵营
};

const DEFAULT_SETTINGS = {
  seatLayout: '圆桌',                    // 座位布局
  sheriffEnabled: true,                  // 是否启用警长
  witchSaveSelfFirstNight: false,        // 女巫首夜是否可以自救
  witchSaveAndPoisonSameNight: false,    // 女巫是否可以同晚使用解药和毒药
  guardConsecutive: false,               // 守卫是否可以连续守护同一人
  revealOnDeath: true,                   // 死亡时是否显示身份
  speakDuration: 90,                     // 发言时长（秒）
  willDuration: 45,                      // 遗言时长（秒）
  voteDuration: 30                       // 投票时长（秒）
};

const ROOM_STATUS = {
  WAITING: 'WAITING',   // 等待中
  PLAYING: 'PLAYING',   // 游戏中
  FINISHED: 'FINISHED'  // 已结束
};

module.exports = {
  GAME_PHASE,
  NIGHT_STAGES,
  CAMP,
  DEFAULT_SETTINGS,
  ROOM_STATUS
};
