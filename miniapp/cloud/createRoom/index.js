module.exports = async function(ctx) {
  const db = ctx.mpserverless.db;
  const userId = ctx.args.userId;
  const template = ctx.args.template;
  const settings = ctx.args.settings || {};

  // 生成4位随机房间码
  const roomCode = Math.floor(1000 + Math.random() * 9000).toString();

  // 创建房间文档
  const room = {
    roomCode: roomCode,
    hostId: userId,
    players: [{
      userId: userId,
      nickname: ctx.args.nickname || '玩家',
      seatNumber: 1,
      isReady: false
    }],
    cardTemplate: template,
    settings: settings,
    status: 'waiting',
    createdAt: new Date(),
    dayCount: 0,
    currentPhase: null,
    roleAssignments: {},
    nightActions: [],
    votes: [],
    gameState: {}
  };

  await db.collection('rooms').insertOne(room);

  return { roomCode };
};
