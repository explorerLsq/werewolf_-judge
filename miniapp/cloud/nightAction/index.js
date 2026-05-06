module.exports = async function(ctx) {
  const db = ctx.mpserverless.db;
  const roomCode = ctx.args.roomCode;
  const userId = ctx.args.userId;
  const action = ctx.args.action;
  const target = ctx.args.target;

  // 查找房间
  const room = await db.collection('rooms').findOne({ roomCode: roomCode });

  if (!room || room.status !== 'playing' || room.currentPhase !== 'night') {
    throw new Error('当前不是夜晚阶段');
  }

  // 记录操作
  const nightAction = {
    userId: userId,
    action: action,
    target: target,
    timestamp: new Date()
  };

  await db.collection('rooms').updateOne(
    { roomCode: roomCode },
    { $push: { nightActions: nightAction } }
  );

  // 如果是预言家查验，立即返回结果
  if (action === 'seer_check') {
    const targetRole = room.roleAssignments[target];
    return { result: targetRole ? targetRole.camp : null };
  }

  return { success: true };
};
