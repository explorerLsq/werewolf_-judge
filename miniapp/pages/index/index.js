const cloud = require('../../utils/cloud');

Page({
  data: {
    nickname: '玩家',
    recentGames: [],
    showJoinModal: false,
    roomCodeInput: ''
  },

  onLoad() {
    const app = getApp();
    if (app.globalData && app.globalData.nickname) {
      this.setData({
        nickname: app.globalData.nickname
      });
    } else {
      // 从本地存储读取
      my.getStorage({
        key: 'nickname',
        success: (res) => {
          if (res.data) {
            this.setData({
              nickname: res.data
            });
            if (app.globalData) {
              app.globalData.nickname = res.data;
            }
          }
        },
        fail: () => {
          // 使用默认值'玩家'
          this.setData({
            nickname: '玩家'
          });
        }
      });
    }

    // 加载最近对局
    this.loadRecentGames();
  },

  // 加载最近对局
  loadRecentGames() {
    my.getStorage({
      key: 'recentGames',
      success: (res) => {
        if (res.data && Array.isArray(res.data)) {
          this.setData({
            recentGames: res.data.slice(0, 5) // 只取最近5条
          });
        }
      },
      fail: () => {
        this.setData({
          recentGames: []
        });
      }
    });
  },

  // 编辑昵称
  onEditNickname() {
    my.prompt({
      title: '修改昵称',
      message: '请输入新的昵称',
      inputPlaceholder: '昵称',
      defaultValue: this.data.nickname,
      success: (res) => {
        if (res.value && res.value.trim()) {
          const newNickname = res.value.trim();
          this.setData({
            nickname: newNickname
          });

          // 保存到全局数据
          const app = getApp();
          if (app.globalData) {
            app.globalData.nickname = newNickname;
          }

          // 保存到本地存储
          my.setStorage({
            key: 'nickname',
            data: newNickname
          });

          my.showToast({
            content: '昵称修改成功',
            type: 'success',
            duration: 2000
          });
        }
      }
    });
  },

  // 创建房间
  onCreateRoom() {
    my.navigateTo({
      url: '/pages/select-card/select-card'
    });
  },

  // 加入房间
  onJoinRoom() {
    this.setData({
      showJoinModal: true,
      roomCodeInput: ''
    });
  },

  // 确认加入房间
  async onConfirmJoin() {
    const roomCode = this.data.roomCodeInput.trim();

    if (!roomCode || roomCode.length !== 6) {
      my.showToast({
        content: '请输入6位房间码',
        type: 'none',
        duration: 2000
      });
      return;
    }

    try {
      my.showLoading({
        content: '加入中...'
      });

      const result = await cloud.callFunction('joinRoom', {
        roomCode: roomCode
      });

      my.hideLoading();

      if (result.success) {
        my.showToast({
          content: '加入成功',
          type: 'success',
          duration: 2000
        });

        // 跳转到房间页面
        setTimeout(() => {
          my.navigateTo({
            url: `/pages/room/room?roomCode=${roomCode}&isHost=false`
          });
        }, 2000);
      } else {
        my.showToast({
          content: result.message || '加入失败',
          type: 'none',
          duration: 2000
        });
      }
    } catch (error) {
      my.hideLoading();
      my.showToast({
        content: '网络错误，请重试',
        type: 'none',
        duration: 2000
      });
      console.error('加入房间失败:', error);
    }
  },

  // 房间码输入
  onRoomCodeInput(e) {
    this.setData({
      roomCodeInput: e.detail.value
    });
  },

  // 关闭弹窗
  onCloseModal() {
    this.setData({
      showJoinModal: false,
      roomCodeInput: ''
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于catchTap阻止事件冒泡
  }
});