/**
 * 支付宝云开发 API 封装
 */

/**
 * 初始化云开发环境
 * @returns {Promise} 初始化结果
 */
function init() {
  return new Promise((resolve, reject) => {
    try {
      // TODO: 用户需在此填入实际的 appId 和 spaceId
      // my.serverless.init({
      //   appId: 'your-app-id',
      //   spaceId: 'your-space-id'
      // });
      
      console.log('云开发初始化成功');
      resolve();
    } catch (error) {
      console.error('云开发初始化失败:', error);
      reject(error);
    }
  });
}

/**
 * 调用云函数
 * @param {string} name - 云函数名称
 * @param {object} data - 传入参数
 * @returns {Promise} 云函数调用结果
 */
function callFunction(name, data) {
  return new Promise((resolve, reject) => {
    try {
      console.log('调用云函数:', name, data);
      my.serverless.function.invoke({
        name: name,
        data: data,
        success: (res) => {
          console.log('云函数调用成功:', name, res);
          resolve(res);
        },
        fail: (err) => {
          console.error('云函数调用失败:', name, err);
          reject(err);
        }
      });
    } catch (error) {
      console.error('云函数调用异常:', name, error);
      reject(error);
    }
  });
}

/**
 * 云数据库添加文档
 * @param {string} collection - 集合名称
 * @param {object} data - 文档数据
 * @returns {Promise} 添加结果
 */
function addDoc(collection, data) {
  return new Promise((resolve, reject) => {
    try {
      console.log('添加文档到集合:', collection, data);
      my.serverless.db.collection(collection).add({
        data: data,
        success: (res) => {
          console.log('文档添加成功:', collection, res);
          resolve(res);
        },
        fail: (err) => {
          console.error('文档添加失败:', collection, err);
          reject(err);
        }
      });
    } catch (error) {
      console.error('文档添加异常:', collection, error);
      reject(error);
    }
  });
}

/**
 * 查询文档
 * @param {string} collection - 集合名称
 * @param {object} filter - 查询条件
 * @returns {Promise} 查询结果
 */
function getDoc(collection, filter) {
  return new Promise((resolve, reject) => {
    try {
      console.log('查询文档:', collection, filter);
      my.serverless.db.collection(collection).where(filter).get({
        success: (res) => {
          console.log('文档查询成功:', collection, res);
          resolve(res);
        },
        fail: (err) => {
          console.error('文档查询失败:', collection, err);
          reject(err);
        }
      });
    } catch (error) {
      console.error('文档查询异常:', collection, error);
      reject(error);
    }
  });
}

/**
 * 更新文档
 * @param {string} collection - 集合名称
 * @param {object} filter - 查询条件
 * @param {object} update - 更新数据
 * @returns {Promise} 更新结果
 */
function updateDoc(collection, filter, update) {
  return new Promise((resolve, reject) => {
    try {
      console.log('更新文档:', collection, filter, update);
      my.serverless.db.collection(collection).where(filter).update({
        data: update,
        success: (res) => {
          console.log('文档更新成功:', collection, res);
          resolve(res);
        },
        fail: (err) => {
          console.error('文档更新失败:', collection, err);
          reject(err);
        }
      });
    } catch (error) {
      console.error('文档更新异常:', collection, error);
      reject(error);
    }
  });
}

/**
 * 实时订阅集合变化
 * @param {string} collection - 集合名称
 * @param {object} filter - 过滤条件
 * @param {function} onChange - 变化回调函数
 * @returns {object}  watcher 对象，包含 close 方法用于取消订阅
 */
function watchCollection(collection, filter, onChange) {
  try {
    console.log('开始监听集合:', collection, filter);
    const watcher = my.serverless.db.collection(collection)
      .where(filter)
      .watch({
        onChange: (snapshot) => {
          console.log('集合数据变化:', collection, snapshot);
          onChange(snapshot);
        },
        onError: (err) => {
          console.error('集合监听错误:', collection, err);
        }
      });
    return watcher;
  } catch (error) {
    console.error('集合监听异常:', collection, error);
    throw error;
  }
}

module.exports = {
  init,
  callFunction,
  addDoc,
  getDoc,
  updateDoc,
  watchCollection
};
