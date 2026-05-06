/**
 * 音频管理工具
 */

let bgmContext = null;

/**
 * 播放 TTS 语音
 * @param {string} text - 要播报的文字
 * @description 支付宝小程序 TTS 能力预留接口，当前使用 showToast 替代
 */
function playTTS(text) {
  try {
    console.log('播放 TTS:', text);
    
    // TODO: 接入支付宝小程序 TTS 能力
    // my.tts.speak({
    //   text: text,
    //   success: () => {
    //     console.log('TTS 播放成功');
    //   },
    //   fail: (err) => {
    //     console.error('TTS 播放失败:', err);
    //   }
    // });
    
    // 当前使用 showToast 替代
    my.showToast({
      content: text,
      duration: 2000
    });
  } catch (error) {
    console.error('TTS 播放异常:', error);
  }
}

/**
 * 播放背景音乐
 * @param {string} type - 音乐类型，'night' 或 'day'
 * @description 预留音频路径：/assets/audio/night_bgm.mp3、/assets/audio/day_bgm.mp3
 */
function playBGM(type) {
  try {
    console.log('播放背景音乐:', type);
    
    // 停止当前正在播放的 BGM
    stopBGM();
    
    // TODO: 根据 type 设置正确的音频路径
    // const audioPath = type === 'night' 
    //   ? '/assets/audio/night_bgm.mp3' 
    //   : '/assets/audio/day_bgm.mp3';
    
    // 当前空实现，不报错
    console.log('BGM 功能待实现，音频路径预留');
  } catch (error) {
    console.error('BGM 播放异常:', error);
  }
}

/**
 * 停止背景音乐
 */
function stopBGM() {
  try {
    console.log('停止背景音乐');
    
    if (bgmContext) {
      bgmContext.stop();
      bgmContext.destroy();
      bgmContext = null;
      console.log('BGM 已停止');
    }
  } catch (error) {
    console.error('停止 BGM 异常:', error);
  }
}

/**
 * 播放音效
 * @param {string} name - 音效名称
 * @description 预留接口，当前空实现
 */
function playSound(name) {
  try {
    console.log('播放音效:', name);
    
    // TODO: 实现音效播放
    // const soundContext = my.createInnerAudioContext();
    // soundContext.src = `/assets/audio/${name}.mp3`;
    // soundContext.play();
    
    // 当前空实现，不报错
  } catch (error) {
    console.error('音效播放异常:', error);
  }
}

/**
 * 播报阶段名
 * @param {string} phaseName - 阶段名称，如'天黑请闭眼'
 */
function announcePhase(phaseName) {
  try {
    console.log('播报阶段:', phaseName);
    
    // 当前使用 showToast 实现
    my.showToast({
      content: phaseName,
      duration: 3000
    });
    
    // TODO: 后续可接入 TTS 实现语音播报
    // playTTS(phaseName);
  } catch (error) {
    console.error('阶段播报异常:', error);
  }
}

module.exports = {
  playTTS,
  playBGM,
  stopBGM,
  playSound,
  announcePhase
};
