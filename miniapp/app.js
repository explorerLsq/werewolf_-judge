const cloud = require('./utils/cloud');

App({
  globalData: {
    userInfo: null,
    nickname: '',
    userId: '',
  },

  onLaunch() {
    cloud.init();
    this.loadNickname();
    this.generateUserId();
  },

  loadNickname() {
    try {
      const result = my.getStorageSync({ key: 'nickname' });
      if (result && result.data) {
        this.globalData.nickname = result.data;
      }
    } catch (e) {
      console.log('读取昵称失败', e);
    }
  },

  saveNickname(name) {
    this.globalData.nickname = name;
    my.setStorageSync({ key: 'nickname', data: name });
  },

  generateUserId() {
    try {
      const result = my.getStorageSync({ key: 'userId' });
      if (result && result.data) {
        this.globalData.userId = result.data;
      } else {
        const userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
        this.globalData.userId = userId;
        my.setStorageSync({ key: 'userId', data: userId });
      }
    } catch (e) {
      const userId = 'user_' + Date.now();
      this.globalData.userId = userId;
    }
  },
});
