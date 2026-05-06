const { TEMPLATES, ROLES } = require('../../config/cards');
const { DEFAULT_SETTINGS } = require('../../config/constants');
const cloud = require('../../utils/cloud');

Page({
  data: {
    playerCount: 9,
    selectedTemplateId: null,
    filteredTemplates: []
  },

  onLoad() {
    this.filterTemplates();
  },

  // 筛选匹配当前人数的模板
  filterTemplates() {
    const { playerCount } = this.data;
    const filtered = TEMPLATES.filter(template => template.playerCount === playerCount);
    
    // 为每个模板生成角色描述和难度星星数组
    const templatesWithDesc = filtered.map(template => {
      const roleDesc = this.generateRoleDesc(template.roles);
      const difficultyStars = this.getDifficultyStars(template.difficulty);
      return {
        ...template,
        roleDesc,
        difficulty: difficultyStars
      };
    });

    this.setData({
      filteredTemplates: templatesWithDesc
    });
  },

  // 生成角色描述字符串
  generateRoleDesc(roles) {
    // roles 是对象数组，格式为 [{ roleId: 'wolf', count: 2 }, ...]
    return roles.map(roleItem => {
      const role = ROLES[roleItem.roleId];
      if (role) {
        return `${roleItem.count}${role.name}`;
      }
      return '';
    }).filter(desc => desc).join('+');
  },

  // 将难度字符串转换为星星数组
  getDifficultyStars(difficulty) {
    const difficultyMap = {
      'easy': 1,
      'medium': 2,
      'hard': 3,
      'expert': 4
    };
    const starCount = difficultyMap[difficulty] || 1;
    return Array(starCount).fill('★');
  },

  // 减少人数
  onDecreasePlayer() {
    const { playerCount } = this.data;
    if (playerCount > 6) {
      this.setData({
        playerCount: playerCount - 1,
        selectedTemplateId: null
      });
      this.filterTemplates();
    }
  },

  // 增加人数
  onIncreasePlayer() {
    const { playerCount } = this.data;
    if (playerCount < 12) {
      this.setData({
        playerCount: playerCount + 1,
        selectedTemplateId: null
      });
      this.filterTemplates();
    }
  },

  // 选择模板
  onSelectTemplate(e) {
    const templateId = e.currentTarget.dataset.id;
    this.setData({
      selectedTemplateId: templateId
    });
  },

  // 创建房间
  async onCreateRoom() {
    const { selectedTemplateId, playerCount } = this.data;

    if (!selectedTemplateId) {
      my.showToast({
        type: 'none',
        content: '请先选择一个牌型',
        duration: 2000
      });
      return;
    }

    try {
      // 获取用户ID（暂时用时间戳模拟）
      const userId = Date.now().toString();

      // 获取选中的模板
      const template = TEMPLATES.find(t => t.id === selectedTemplateId);
      if (!template) {
        throw new Error('模板不存在');
      }

      // 调用云函数创建房间
      const result = await cloud.callFunction('createRoom', {
        userId: userId,
        template: template,
        settings: DEFAULT_SETTINGS,
        playerCount: playerCount
      });

      // 云函数返回 { roomCode: 'xxxx' }
      if (result && result.roomCode) {
        const roomCode = result.roomCode;
        
        my.showToast({
          type: 'success',
          content: '房间创建成功',
          duration: 1500
        });

        // 跳转到房间页面
        setTimeout(() => {
          my.navigateTo({
            url: `/pages/room/room?roomCode=${roomCode}&isHost=true`
          });
        }, 1500);
      } else {
        throw new Error('创建房间失败，未返回房间号');
      }
    } catch (error) {
      console.error('创建房间失败:', error);
      my.showToast({
        type: 'fail',
        content: error.message || '创建房间失败，请重试',
        duration: 2000
      });
    }
  }
});