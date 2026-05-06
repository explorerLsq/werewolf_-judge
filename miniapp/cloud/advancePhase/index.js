module.exports = async function(ctx) {
  const db = ctx.mpserverless.db;
  const roomCode = ctx.args.roomCode;
  const room = await db.collection('rooms').findOne({ roomCode: roomCode });
  if (!room) throw new Error('房间不存在');

  const phase = room.currentPhase;
  let nextPhase = '';
  let updates = {};

  if (phase === 'night') {
    const actions = room.nightActions || [];
    const dead = new Set();
    const kills = actions.filter(a => a.action === 'wolf_kill').map(a => a.target);
    const saves = actions.filter(a => a.action === 'witch_save').map(a => a.target);
    const poisons = actions.filter(a => a.action === 'witch_poison').map(a => a.target);
    const guards = actions.filter(a => a.action === 'guard_protect').map(a => a.target);
    kills.forEach(t => { if (!saves.includes(t) && !guards.includes(t)) dead.add(t); });
    poisons.forEach(t => dead.add(t));
    if (dead.size > 0) {
      room.players.forEach(p => { if (dead.has(p.userId)) p.isDead = true; });
      updates['players'] = room.players;
    }
    nextPhase = 'day_announce';
  } else if (phase === 'day_announce') {
    nextPhase = 'day_speak';
  } else if (phase === 'day_speak') {
    nextPhase = 'day_vote';
    updates['votes'] = [];
  } else if (phase === 'day_vote') {
    const votes = room.votes || [];
    const count = {};
    votes.forEach(v => { count[v.targetUserId] = (count[v.targetUserId] || 0) + 1; });
    let max = 0, out = null;
    for (const [t, c] of Object.entries(count)) { if (c > max) { max = c; out = t; } }
    if (out) {
      room.players.forEach(p => { if (p.userId === out) p.isDead = true; });
      updates['players'] = room.players;
    }
    const alive = room.players.filter(p => !p.isDead);
    const wolves = alive.filter(p => room.roleAssignments[p.userId]?.camp === 'wolf');
    const good = alive.filter(p => room.roleAssignments[p.userId]?.camp !== 'wolf');
    if (wolves.length === 0) {
      updates['status'] = 'finished';
      updates['gameState'] = { winner: 'good' };
      nextPhase = 'finished';
    } else if (good.length === 0) {
      updates['status'] = 'finished';
      updates['gameState'] = { winner: 'wolf' };
      nextPhase = 'finished';
    } else {
      updates['currentPhase'] = 'night';
      updates['dayCount'] = room.dayCount + 1;
      updates['nightActions'] = [];
      nextPhase = 'night';
    }
  }

  if (nextPhase !== 'night' || !updates['dayCount']) updates['currentPhase'] = nextPhase;
  await db.collection('rooms').updateOne({ roomCode }, { $set: updates });
  return { nextPhase, gameState: updates['gameState'] || {} };
};
