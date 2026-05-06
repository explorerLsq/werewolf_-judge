// 结算页逻辑
const { ROLES } = require('../../config/cards.js');
const cloud = require('../../utils/cloud.js');

Page({
  data: {
    winner: null, // 'good' | 'wolf' | null
    players: [],
    duration: '00:00',
    dayCount: 0,
    roomCode: ''
  },

  onLoad(query) {
    const { roomCode } = query;
    if (!roomCode) {
      my.showToast({
        type: 'fail',
        content: '房间号不存在',
        success: () => {
          setTimeout(() => {
            my.reLaunch({ url: '/pages/index/index' });
          }, 1500);
        }
      });
      return;
    }

    this.setData({ roomCode });
    this.loadGameData(roomCode);
  },

  /**
   * 加载游戏数据
   */
  async loadGameData(roomCode) {
    try {
      my.showLoading({ content: '加载中...' });
      
      const res = await cloud.getDoc('rooms', { roomCode });
      
      if (!res.data || res.data.length === 0) {
        throw new Error('房间不存在');
      }

      const roomData = res.data[0];
      const gameState = roomData.gameState || {};
      
      // 解析胜利阵营
      const winner = this.parseWinner(gameState);
      
      // 解析玩家列表并附加角色信息
      const players = this.parsePlayers(gameState.players || []);
      
      // 计算用时
      const duration = this.calculateDuration(gameState.startTime, gameState.endTime);
      
      // 获取天数
      const dayCount = gameState.dayCount || 0;

      this.setData({
        winner,
        players,
        duration,
        dayCount
      });

      my.hideLoading();
    } catch (error) {
      my.hideLoading();
      console.error('加载游戏数据失败:', error);
      my.showToast({
        type: 'fail',
        content: '加载失败，请重试'
      });
    }
  },

  /**
   * 解析胜利阵营
   */
  parseWinner(gameState) {
    if (!gameState.winner) return null;
    
    // 根据获胜阵营判断
    if (gameState.winner === 'good') return 'good';
    if (gameState.winner === 'wolf') return 'wolf';
    
    // 如果 gameState.winner 是具体角色ID，需要判断阵营
    const winnerRole = ROLES[gameState.winner];
    if (winnerRole) {
      return winnerRole.camp === 'wolf' ? 'wolf' : 'good';
    }
    
    return null;
  },

  /**
   * 解析玩家列表
   */
  parsePlayers(players) {
    return players.map(player => {
      const roleInfo = ROLES[player.roleId] || {};
      return {
        seatNo: player.seatNo,
        nickname: player.nickname || `玩家${player.seatNo}`,
        roleId: player.roleId,
        roleName: roleInfo.name || '未知',
        roleEmoji: roleInfo.emoji || '❓',
        roleCamp: roleInfo.camp || 'unknown',
        isAlive: player.isAlive !== false
      };
    });
  },

  /**
   * 计算用时
   */
  calculateDuration(startTime, endTime) {
    if (!startTime || !endTime) return '00:00';
    
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();
    const diff = Math.max(0, end - start);
    
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  },

  /**
   * 再来一局 - 返回房间页
   */
  onPlayAgain() {
    const { roomCode } = this.data;
    my.redirectTo({
      url: `/pages/room/room?roomCode=${roomCode}`
    });
  },

  /**
   * 返回首页
   */
  onGoHome() {
    my.reLaunch({
      url: '/pages/index/index'
    });
  }
});