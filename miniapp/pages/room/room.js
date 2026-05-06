// 房间大厅页面逻辑
const cloud = require('../../utils/cloud.js');
const constants = require('../../config/constants.js');

Page({
  data: {
    roomCode: '',
    isHost: false,
    myPlayerId: '', // 当前玩家ID
    room: null,
    seats: [], // 座位数组 [{seatNumber, playerId, nickname, avatar}, ...]
    playerCount: 0,
    totalSeats: 0,
    canStart: false,
    watchUnsubscribe: null // 订阅取消函数
  },

  onLoad(query) {
    const { roomCode, isHost } = query;
    if (!roomCode) {
      my.showToast({
        type: 'none',
        content: '房间号不能为空',
        duration: 2000
      });
      setTimeout(() => {
        my.navigateBack();
      }, 2000);
      return;
    }

    this.setData({
      roomCode,
      isHost: isHost === 'true'
    });

    this.loadRoom(roomCode);
    this.watchRoom(roomCode);
  },

  /**
   * 加载房间信息
   */
  async loadRoom(roomCode) {
    try {
      my.showLoading({ content: '加载中...' });
      
      const res = await cloud.getDoc(constants.COLLECTION_ROOMS, roomCode);
      
      if (!res || !res.data) {
        my.hideLoading();
        my.showToast({
          type: 'none',
          content: '房间不存在',
          duration: 2000
        });
        setTimeout(() => {
          my.navigateBack();
        }, 2000);
        return;
      }

      const room = res.data;
      const seats = this.buildSeatsArray(room);
      
      this.setData({
        room,
        seats,
        playerCount: room.players ? room.players.length : 0,
        totalSeats: room.totalSeats || 12,
        canStart: this.checkCanStart(room),
        myPlayerId: this.getCurrentPlayerId()
      });

      my.hideLoading();
    } catch (error) {
      my.hideLoading();
      console.error('加载房间失败:', error);
      my.showToast({
        type: 'fail',
        content: '加载房间失败',
        duration: 2000
      });
    }
  },

  /**
   * 实时订阅房间变化
   */
  watchRoom(roomCode) {
    try {
      const unsubscribe = cloud.watchCollection(
        constants.COLLECTION_ROOMS,
        { _id: roomCode },
        (snapshot) => {
          if (snapshot && snapshot.docs && snapshot.docs.length > 0) {
            const room = snapshot.docs[0];
            const seats = this.buildSeatsArray(room);
            
            this.setData({
              room,
              seats,
              playerCount: room.players ? room.players.length : 0,
              totalSeats: room.totalSeats || 12,
              canStart: this.checkCanStart(room)
            });
          }
        }
      );

      this.setData({
        watchUnsubscribe: unsubscribe
      });
    } catch (error) {
      console.error('订阅房间变化失败:', error);
    }
  },

  /**
   * 构建座位数组
   */
  buildSeatsArray(room) {
    const totalSeats = room.totalSeats || 12;
    const players = room.players || [];
    const seats = [];

    // 初始化空座位
    for (let i = 1; i <= totalSeats; i++) {
      seats.push({
        seatNumber: i,
        playerId: null,
        nickname: '',
        avatar: ''
      });
    }

    // 填入已入座玩家
    players.forEach((player, index) => {
      if (index < totalSeats) {
        seats[index] = {
          seatNumber: index + 1,
          playerId: player.playerId,
          nickname: player.nickname || `玩家${index + 1}`,
          avatar: player.avatar || ''
        };
      }
    });

    return seats;
  },

  /**
   * 获取当前玩家ID（从本地存储或全局状态）
   */
  getCurrentPlayerId() {
    const app = getApp();
    return app.globalData.playerId || '';
  },

  /**
   * 检查是否可以开始游戏
   */
  checkCanStart(room) {
    if (!room) return false;
    const players = room.players || [];
    const totalSeats = room.totalSeats || 12;
    // 满员且是房主
    return players.length >= totalSeats && this.data.isHost;
  },

  /**
   * 复制房间码
   */
  onCopyCode() {
    my.setClipboard({
      text: this.data.roomCode,
      success: () => {
        my.showToast({
          type: 'success',
          content: '房间码已复制',
          duration: 2000
        });
      },
      fail: () => {
        my.showToast({
          type: 'fail',
          content: '复制失败',
          duration: 2000
        });
      }
    });
  },

  /**
   * 打乱座次（仅房主）
   */
  async onShuffleSeats() {
    if (!this.data.isHost) {
      my.showToast({
        type: 'none',
        content: '只有房主可以打乱座次',
        duration: 2000
      });
      return;
    }

    my.confirm({
      title: '确认操作',
      content: '打乱座次将随机重新分配所有玩家座位，是否继续？',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      success: async (res) => {
        if (res.confirm) {
          try {
            my.showLoading({ content: '打乱中...' });
            
            const result = await cloud.callFunction('shuffleSeats', {
              roomCode: this.data.roomCode
            });

            my.hideLoading();
            
            if (result.success) {
              my.showToast({
                type: 'success',
                content: '座次已打乱',
                duration: 2000
              });
            } else {
              my.showToast({
                type: 'fail',
                content: result.message || '打乱座次失败',
                duration: 2000
              });
            }
          } catch (error) {
            my.hideLoading();
            console.error('打乱座次失败:', error);
            my.showToast({
              type: 'fail',
              content: '操作失败',
              duration: 2000
            });
          }
        }
      }
    });
  },

  /**
   * 开始游戏（仅房主）
   */
  async onStartGame() {
    if (!this.data.isHost) {
      my.showToast({
        type: 'none',
        content: '只有房主可以开始游戏',
        duration: 2000
      });
      return;
    }

    if (!this.data.canStart) {
      my.showToast({
        type: 'none',
        content: '人数未满，无法开始游戏',
        duration: 2000
      });
      return;
    }

    my.confirm({
      title: '确认开始',
      content: '确定要开始游戏吗？',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      success: async (res) => {
        if (res.confirm) {
          try {
            my.showLoading({ content: '游戏中...' });
            
            const result = await cloud.callFunction('startGame', {
              roomCode: this.data.roomCode
            });

            my.hideLoading();
            
            if (result.success) {
              // 跳转到游戏页面
              my.redirectTo({
                url: `/pages/game/game?roomCode=${this.data.roomCode}&isHost=true`
              });
            } else {
              my.showToast({
                type: 'fail',
                content: result.message || '开始游戏失败',
                duration: 2000
              });
            }
          } catch (error) {
            my.hideLoading();
            console.error('开始游戏失败:', error);
            my.showToast({
              type: 'fail',
              content: '操作失败',
              duration: 2000
            });
          }
        }
      }
    });
  },

  /**
   * 退出房间
   */
  async onLeaveRoom() {
    my.confirm({
      title: '确认退出',
      content: '确定要退出房间吗？',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      success: async (res) => {
        if (res.confirm) {
          try {
            my.showLoading({ content: '退出中...' });
            
            const result = await cloud.callFunction('leaveRoom', {
              roomCode: this.data.roomCode
            });

            my.hideLoading();
            
            if (result.success) {
              my.showToast({
                type: 'success',
                content: '已退出房间',
                duration: 2000
              });
              
              // 返回首页
              setTimeout(() => {
                my.switchTab({
                  url: '/pages/index/index'
                });
              }, 2000);
            } else {
              my.showToast({
                type: 'fail',
                content: result.message || '退出房间失败',
                duration: 2000
              });
            }
          } catch (error) {
            my.hideLoading();
            console.error('退出房间失败:', error);
            my.showToast({
              type: 'fail',
              content: '操作失败',
              duration: 2000
            });
          }
        }
      }
    });
  },

  /**
   * 页面卸载时取消订阅
   */
  onUnload() {
    if (this.data.watchUnsubscribe) {
      this.data.watchUnsubscribe();
      this.setData({
        watchUnsubscribe: null
      });
    }
  }
});
