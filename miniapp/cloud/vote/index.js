module.exports = async function(ctx) {
  const db = ctx.mpserverless.db;
  const roomCode = ctx.args.roomCode;
  const userId = ctx.args.userId;
  const targetUserId = ctx.args.targetUserId;

  // 查找房间
  const room = await db.collection('rooms').findOne({ roomCode: roomCode });

  if (!room || room.status !== 'playing' || room.currentPhase !== 'day_vote') {
    throw new Error('当前不是投票阶段');
  }

  // 检查玩家是否存活
  const player = room.players.find(p => p.userId === userId);
  if (!player || player.isDead) {
    throw new Error('已死亡玩家不能投票');
  }

  // 记录投票（覆盖该玩家之前的投票）
  const existingVoteIndex = room.votes.findIndex(v => v.userId === userId);
  const voteRecord = { userId: userId, targetUserId: targetUserId };

  if (existingVoteIndex !== -1) {
    await db.collection('rooms').updateOne(
      { roomCode: roomCode },
      { $pull: { votes: { userId: userId } } }
    );
  }

  await db.collection('rooms').updateOne(
    { roomCode: roomCode },
    { $push: { votes: voteRecord } }
  );

  // 重新获取房间信息以检查是否所有存活玩家都已投票
  const updatedRoom = await db.collection('rooms').findOne({ roomCode: roomCode });
  const alivePlayers = updatedRoom.players.filter(p => !p.isDead);
  const votedPlayerIds = new Set(updatedRoom.votes.map(v => v.userId));

  // 检查是否所有存活玩家都已投票
  const allVoted = alivePlayers.every(p => votedPlayerIds.has(p.userId));

  return { 
    success: true, 
    allVoted: allVoted,
    totalVotes: updatedRoom.votes.length,
    requiredVotes: alivePlayers.length
  };
};
