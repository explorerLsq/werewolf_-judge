module.exports = async function(ctx) {
  const db = ctx.mpserverless.db;
  const roomCode = ctx.args.roomCode;
  const userId = ctx.args.userId;

  // 查找房间
  const room = await db.collection('rooms').findOne({ roomCode: roomCode });

  if (!room) {
    throw new Error('房间不存在');
  }

  if (room.hostId !== userId) {
    throw new Error('只有房主可以开始游戏');
  }

  if (room.status !== 'waiting') {
    throw new Error('游戏已开始');
  }

  // 获取角色模板
  const roles = room.cardTemplate.roles;
  const players = room.players;

  // 构建身份池
  let rolePool = [];
  roles.forEach(role => {
    for (let i = 0; i < role.count; i++) {
      rolePool.push(role.id);
    }
  });

  // Fisher-Yates 洗牌算法
  for (let i = rolePool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rolePool[i], rolePool[j]] = [rolePool[j], rolePool[i]];
  }

  // 分配角色
  const roleAssignments = {};
  players.forEach((player, index) => {
    const roleId = rolePool[index];
    const roleInfo = roles.find(r => r.id === roleId);
    roleAssignments[player.userId] = {
      userId: player.userId,
      role: roleId,
      camp: roleInfo.camp
    };
  });

  // 更新房间状态
  await db.collection('rooms').updateOne(
    { roomCode: roomCode },
    {
      $set: {
        status: 'playing',
        currentPhase: 'night',
        dayCount: 1,
        roleAssignments: roleAssignments
      }
    }
  );

  return { success: true };
};
