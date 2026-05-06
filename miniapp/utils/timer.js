/**
 * 倒计时工具类
 */

class Timer {
  /**
   * 构造函数
   * @param {number} duration - 倒计时总秒数
   * @param {function} onTick - 每秒回调函数，参数为剩余秒数
   * @param {function} onEnd - 结束回调函数
   */
  constructor(duration, onTick, onEnd) {
    this.duration = duration;
    this.remainSeconds = duration;
    this.onTick = onTick;
    this.onEnd = onEnd;
    this.timerId = null;
    this.isRunning = false;
    this.isPaused = false;
  }

  /**
   * 开始倒计时
   */
  start() {
    if (this.isRunning) {
      console.warn('计时器已在运行');
      return;
    }

    this.isRunning = true;
    this.isPaused = false;
    this.remainSeconds = this.duration;

    console.log('倒计时开始:', this.duration, '秒');

    // 立即触发第一次 tick
    if (this.onTick) {
      this.onTick(this.remainSeconds);
    }

    this._startInterval();
  }

  /**
   * 暂停倒计时
   */
  pause() {
    if (!this.isRunning || this.isPaused) {
      console.warn('计时器未运行或已暂停');
      return;
    }

    this.isPaused = true;
    this._clearInterval();
    console.log('倒计时暂停，剩余:', this.remainSeconds, '秒');
  }

  /**
   * 恢复倒计时
   */
  resume() {
    if (!this.isRunning || !this.isPaused) {
      console.warn('计时器未运行或未暂停');
      return;
    }

    this.isPaused = false;
    console.log('倒计时恢复，剩余:', this.remainSeconds, '秒');
    this._startInterval();
  }

  /**
   * 增加时间
   * @param {number} seconds - 要增加的秒数
   */
  addTime(seconds) {
    if (seconds <= 0) {
      console.warn('增加的时间必须大于0');
      return;
    }

    this.remainSeconds += seconds;
    this.duration = this.remainSeconds;
    console.log('增加时间:', seconds, '秒，当前剩余:', this.remainSeconds, '秒');

    // 如果正在运行，立即更新显示
    if (this.isRunning && !this.isPaused && this.onTick) {
      this.onTick(this.remainSeconds);
    }
  }

  /**
   * 跳过倒计时（直接触发结束）
   */
  skip() {
    console.log('跳过倒计时');
    this._clearInterval();
    this.isRunning = false;
    this.isPaused = false;
    this.remainSeconds = 0;

    if (this.onEnd) {
      this.onEnd();
    }
  }

  /**
   * 重置倒计时
   * @param {number} duration - 新的倒计时秒数（可选）
   */
  reset(duration) {
    this._clearInterval();
    this.isRunning = false;
    this.isPaused = false;
    this.duration = duration !== undefined ? duration : this.duration;
    this.remainSeconds = this.duration;

    console.log('倒计时重置为:', this.duration, '秒');
  }

  /**
   * 销毁计时器
   */
  destroy() {
    this._clearInterval();
    this.isRunning = false;
    this.isPaused = false;
    this.onTick = null;
    this.onEnd = null;
    console.log('计时器已销毁');
  }

  /**
   * 启动内部定时器
   * @private
   */
  _startInterval() {
    this.timerId = setInterval(() => {
      this.remainSeconds--;

      if (this.remainSeconds < 0) {
        this._clearInterval();
        this.isRunning = false;
        this.isPaused = false;
        this.remainSeconds = 0;

        console.log('倒计时结束');

        if (this.onEnd) {
          this.onEnd();
        }
      } else {
        if (this.onTick) {
          this.onTick(this.remainSeconds);
        }
      }
    }, 1000);
  }

  /**
   * 清除内部定时器
   * @private
   */
  _clearInterval() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}

module.exports = Timer;
