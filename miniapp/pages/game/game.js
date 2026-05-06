const { ROLES } = require('../../config/cards.js');
const { GAME_PHASE, NIGHT_STAGES, CAMP } = require('../../config/constants.js');
const { callFunction, watchCollection, getDoc, updateDoc } = require('../../utils/cloud.js');
const Timer = require('../../utils/timer.js').Timer;
const { announcePhase, playTTS } = require('../../utils/audio.js');

Page({
  data: {
    roomCode: '',
    isHost: false,
    phase: '',
    dayCount: 1,
    nightStage: '',
    countdown: 0,
    currentRoleName: '',
    currentRoleEmoji: '',
    myRole: null,
    myRoleInfo: {},
    players: [],
    alivePlayers: [],
    selectedTarget: null,
    showIdentity: false,
    nightDeaths: [],
    speakingPlayer: {},
    voteTarget: null,
    votes: [],
    isMyTurn: false,
    checkResult: null,
    timerPaused: false,
    nightStages: [],
    speakProgress: 0,
    currentSpeakerIndex: 0,
    totalSpeakers: 0,
    phaseText: ''
  },

  timer: null,

  onLoad(query) {
    const { roomCode } = query;
    this.setData({ roomCode });
    this.getMyRole();
    this.watchRoom();
  },

  async getMyRole() {
    try {
      const res = await callFunction('getMyRole', { roomCode: this.data.roomCode });
      if (res.success) {
        const roleInfo = ROLES[res.data.roleId];
        this.setData({
          myRole: res.data.roleId,
          myRoleInfo: roleInfo,
          isHost: res.data.isHost
        });
      }
    } catch (e) {
      console.error('获取身份失败', e);
    }
  },

  watchRoom() {
    watchCollection('rooms', { roomCode: this.data.roomCode }, (docs) => {
      if (docs.length > 0) {
        const state = docs[0].gameState || {};
        this.updateGameState(state);
      }
    });
  },

  updateGameState(state) {
    const { phase, dayCount, nightStage, currentRoleId, players, nightDeaths, speakingOrder, currentSpeakerIndex, votes } = state;
    
    const alivePlayers = players.filter(p => p.alive);
    const currentRole = ROLES[currentRoleId];
    
    let phaseText = '';
    if (phase === GAME_PHASE.NIGHT) {
      phaseText = currentRole ? currentRole.name : '夜晚阶段';
    } else if (phase === GAME_PHASE.DAY_ANNOUNCE) {
      phaseText = '结果宣布';
    } else if (phase === GAME_PHASE.DAY_SPEAK) {
      phaseText = '发言阶段';
    } else if (phase === GAME_PHASE.DAY_VOTE) {
      phaseText = '投票阶段';
    }

    this.setData({
      phase,
      dayCount,
      nightStage,
      currentRoleName: currentRole ? currentRole.name : '',
      currentRoleEmoji: currentRole ? currentRole.emoji : '',
      players,
      alivePlayers,
      nightDeaths: nightDeaths || [],
      speakingPlayer: speakingOrder ? speakingOrder[currentSpeakerIndex] : {},
      currentSpeakerIndex: currentSpeakerIndex + 1,
      totalSpeakers: speakingOrder ? speakingOrder.length : 0,
      speakProgress: speakingOrder ? ((currentSpeakerIndex + 1) / speakingOrder.length) * 100 : 0,
      votes: votes || [],
      phaseText,
      isMyTurn: this.checkIsMyTurn(phase, currentRoleId, speakingOrder, currentSpeakerIndex)
    });

    if (this.timer) {
      this.timer.destroy();
    }
    
    const duration = this.getPhaseDuration(phase, currentRole);
    if (duration > 0) {
      this.startCountdown(duration);
    }

    if (phase === GAME_PHASE.GAME_OVER) {
      my.redirectTo({ url: `/pages/result/result?roomCode=${this.data.roomCode}` });
    }
  },

  checkIsMyTurn(phase, currentRoleId, speakingOrder, currentSpeakerIndex) {
    const { myRole, isHost } = this.data;
    if (isHost) return false;
    
    if (phase === GAME_PHASE.NIGHT) {
      return myRole === currentRoleId;
    } else if (phase === GAME_PHASE.DAY_SPEAK) {
      return speakingOrder && speakingOrder[currentSpeakerIndex] && speakingOrder[currentSpeakerIndex].userId === my.userId;
    } else if (phase === GAME_PHASE.DAY_VOTE) {
      return true;
    }
    return false;
  },

  getPhaseDuration(phase, role) {
    if (phase === GAME_PHASE.NIGHT && role) {
      return role.defaultDuration || 30;
    } else if (phase === GAME_PHASE.DAY_SPEAK) {
      return 60;
    } else if (phase === GAME_PHASE.DAY_VOTE) {
      return 45;
    }
    return 0;
  },

  startCountdown(duration) {
    this.timer = new Timer(duration, 
      (remaining) => {
        this.setData({ countdown: remaining });
      },
      () => {
        if (this.data.isHost) {
          this.onAdvancePhase();
        }
      }
    );
    this.timer.start();
  },

  onSelectTarget(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ selectedTarget: id, voteTarget: id });
  },

  async onConfirmAction() {
    const { phase, myRole, selectedTarget } = this.data;
    if (!selectedTarget) return;

    try {
      await callFunction('nightAction', {
        roomCode: this.data.roomCode,
        roleId: myRole,
        targetId: selectedTarget
      });
      this.setData({ selectedTarget: null, checkResult: null });
    } catch (e) {
      console.error('操作失败', e);
    }
  },

  onWolfKill() { this.onConfirmAction(); },
  
  async onSeerCheck() {
    try {
      const res = await callFunction('nightAction', {
        roomCode: this.data.roomCode,
        roleId: 'seer',
        targetId: this.data.selectedTarget
      });
      if (res.success) {
        const targetPlayer = this.data.players.find(p => p.id === this.data.selectedTarget);
        const roleInfo = ROLES[targetPlayer.roleId];
        this.setData({ 
          checkResult: { camp: roleInfo.camp },
          selectedTarget: null
        });
      }
    } catch (e) {
      console.error('查验失败', e);
    }
  },

  async onWitchSave() {
    try {
      await callFunction('nightAction', {
        roomCode: this.data.roomCode,
        roleId: 'witch',
        action: 'save'
      });
    } catch (e) {
      console.error('救药失败', e);
    }
  },

  async onWitchPoison() {
    try {
      await callFunction('nightAction', {
        roomCode: this.data.roomCode,
        roleId: 'witch',
        action: 'poison',
        targetId: this.data.selectedTarget
      });
      this.setData({ selectedTarget: null });
    } catch (e) {
      console.error('毒药失败', e);
    }
  },

  onGuardProtect() { this.onConfirmAction(); },

  async onVote() {
    const { voteTarget } = this.data;
    if (!voteTarget) return;
    
    try {
      await callFunction('vote', {
        roomCode: this.data.roomCode,
        targetId: voteTarget
      });
      this.setData({ voteTarget: null });
    } catch (e) {
      console.error('投票失败', e);
    }
  },

  async onSkipVote() {
    try {
      await callFunction('vote', {
        roomCode: this.data.roomCode,
        targetId: null
      });
    } catch (e) {
      console.error('弃票失败', e);
    }
  },

  async onAdvancePhase() {
    if (!this.data.isHost) return;
    try {
      await callFunction('advancePhase', { roomCode: this.data.roomCode });
    } catch (e) {
      console.error('推进阶段失败', e);
    }
  },

  onPauseTimer() {
    if (!this.timer) return;
    if (this.data.timerPaused) {
      this.timer.resume();
    } else {
      this.timer.pause();
    }
    this.setData({ timerPaused: !this.data.timerPaused });
  },

  onResumeTimer() {
    if (this.timer) this.timer.resume();
    this.setData({ timerPaused: false });
  },

  onAddTime() {
    if (this.timer) this.timer.addTime(30);
  },

  onSkipTimer() {
    if (this.timer) this.timer.skip();
  },

  onReplayAudio() {
    const { currentRoleName } = this.data;
    playTTS(`${currentRoleName}请行动`);
  },

  onShowIdentity() {
    this.setData({ showIdentity: true });
  },

  onHideIdentity() {
    this.setData({ showIdentity: false });
  },

  async onSpeakDone() {
    if (!this.data.isMyTurn) return;
    try {
      await callFunction('speakDone', { roomCode: this.data.roomCode });
    } catch (e) {
      console.error('发言完成失败', e);
    }
  },

  getVoteCount(playerId) {
    return this.data.votes.filter(v => v.targetId === playerId).length;
  },

  stopPropagation() {},

  onUnload() {
    if (this.timer) {
      this.timer.destroy();
    }
  }
});