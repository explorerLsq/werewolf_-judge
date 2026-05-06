module.exports = async function(ctx) {
  const db = ctx.mpserverless.db;
  const roomCode = ctx.args.roomCode;
  const userId = ctx.args.userId;

  // 查找房间
  const room = await db.collection('rooms').findOne({ roomCode: roomCode });

  if (!room) {
    throw new Error('房间不存在');
  }

  if (room.status !== 'waiting') {
    throw new Error('房间已开始游戏');
  }

  if (room.players.length >= 12) {
    throw new Error('房间已满');
  }

  // 检查是否已在房间中
  const existingPlayer = room.players.find(p => p.userId === userId);
  if (existingPlayer) {
    return { room };
  }

  // 分配座位号
  const seatNumber = room.players.length + 1;

  // 添加玩家
  const newPlayer = {
    userId: userId,
    nickname: ctx.args.nickname || '玩家',
    seatNumber: seatNumber,
    isReady: false
  };

  await db.collection('rooms').updateOne(
    { roomCode: roomCode },
    { $push: { players: newPlayer } }
  );

  // 重新获取房间信息
  const updatedRoom = await db.collection('rooms').findOne({ roomCode: roomCode });

  return { room: updatedRoom };
};
