// 历史对局页逻辑
const cloud = require('../../utils/cloud.js');

Page({
  data: {
    games: [],
    loading: true
  },

  onLoad() {
    this.loadHistory();
  },

  /**
   * 加载历史对局
   */
  async loadHistory() {
    try {
      this.setData({ loading: true });
      
      // 获取当前用户ID
      const userInfo = my.getStorageSync({ key: 'userInfo' }).data || {};
      const userId = userInfo.userId || userInfo.nickName;
      
      if (!userId) {
        console.warn('未找到用户信息');
        this.setData({ loading: false, games: [] });
        return;
      }

      // 查询当前用户参与的已结束房间
      const res = await cloud.getDoc('rooms', {
        status: 'finished',
        $or: [
          { 'players.userId': userId },
          { 'players.nickname': userId }
        ]
      });

      const rooms = res.data || [];
      
      // 按结束时间倒序排列
      const games = rooms
        .filter(room => room.gameState && room.gameState.endTime)
        .sort((a, b) => {
          return new Date(b.gameState.endTime).getTime() - new Date(a.gameState.endTime).getTime();
        })
        .map(room => this.formatGameInfo(room));

      this.setData({
        games,
        loading: false
      });
    } catch (error) {
      console.error('加载历史对局失败:', error);
      this.setData({ loading: false, games: [] });
      my.showToast({
        type: 'fail',
        content: '加载失败，请重试'
      });
    }
  },

  /**
   * 格式化对局信息
   */
  formatGameInfo(room) {
    const gameState = room.gameState || {};
    const template = room.template || {};
    
    // 格式化结束时间
    const endTime = this.formatTime(gameState.endTime);
    
    // 判断胜负
    let winner = 'unknown';
    if (gameState.winner) {
      winner = gameState.winner === 'good' ? 'good' : 'wolf';
    }

    return {
      id: room._id || room.roomCode,
      roomCode: room.roomCode,
      templateName: template.name || '自定义牌型',
      playerCount: room.playerCount || (room.players ? room.players.length : 0),
      winner,
      endTime
    };
  },

  /**
   * 格式化时间
   */
  formatTime(timestamp) {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  /**
   * 查看详情 - 跳转到结算页
   */
  onViewDetail(e) {
    const { roomCode } = e.currentTarget.dataset;
    if (!roomCode) {
      my.showToast({
        type: 'fail',
        content: '房间号不存在'
      });
      return;
    }

    my.navigateTo({
      url: `/pages/result/result?roomCode=${roomCode}`
    });
  }
});