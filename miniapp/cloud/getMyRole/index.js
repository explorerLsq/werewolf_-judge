module.exports = async function(ctx) {
  const db = ctx.mpserverless.db;
  const roomCode = ctx.args.roomCode;
  const userId = ctx.args.userId;

  // 查找房间
  const room = await db.collection('rooms').findOne({ roomCode: roomCode });

  if (!room) {
    throw new Error('房间不存在');
  }

  // 获取当前玩家的角色信息
  const roleAssignment = room.roleAssignments[userId];

  if (!roleAssignment) {
    throw new Error('未找到角色信息');
  }

  // 只返回自己的角色信息
  return {
    roleId: roleAssignment.role,
    camp: roleAssignment.camp
  };
};
