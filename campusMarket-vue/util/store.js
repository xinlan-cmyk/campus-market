class Store {
  constructor() {
    this.listeners = {}
  }
  
  // 获取用户信息
  getUserInfo() {
    try {
      return JSON.parse(uni.getStorageSync('userInfo') || '{}')
    } catch {
      return {}
    }
  }
  
  // 设置用户信息
  setUserInfo(userInfo) {
    uni.setStorageSync('userInfo', JSON.stringify(userInfo))
    this.notify('userInfo', userInfo)
  }
  
  // 清除用户信息（退出登录）
  clearUserInfo() {
    uni.removeStorageSync('userInfo')
    uni.removeStorageSync('token')
    this.notify('userInfo', null)
  }
  
  // 判断是否登录
  isLoggedIn() {
    return !!uni.getStorageSync('token')
  }
  
  // 订阅状态变化
  subscribe(key, callback) {
    if (!this.listeners[key]) {
      this.listeners[key] = []
    }
    this.listeners[key].push(callback)
  }
  
  // 取消订阅
  unsubscribe(key, callback) {
    if (this.listeners[key]) {
      this.listeners[key] = this.listeners[key].filter(cb => cb !== callback)
    }
  }
  
  // 通知订阅者
  notify(key, value) {
    if (this.listeners[key]) {
      this.listeners[key].forEach(callback => callback(value))
    }
  }
}

export default new Store()