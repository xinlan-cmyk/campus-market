"use strict";
const common_vendor = require("../common/vendor.js");
class Store {
  constructor() {
    this.listeners = {};
  }
  // 获取用户信息
  getUserInfo() {
    try {
      return JSON.parse(common_vendor.index.getStorageSync("userInfo") || "{}");
    } catch {
      return {};
    }
  }
  // 设置用户信息
  setUserInfo(userInfo) {
    common_vendor.index.setStorageSync("userInfo", JSON.stringify(userInfo));
    this.notify("userInfo", userInfo);
  }
  // 清除用户信息（退出登录）
  clearUserInfo() {
    common_vendor.index.removeStorageSync("userInfo");
    common_vendor.index.removeStorageSync("token");
    this.notify("userInfo", null);
  }
  // 判断是否登录
  isLoggedIn() {
    return !!common_vendor.index.getStorageSync("token");
  }
  // 订阅状态变化
  subscribe(key, callback) {
    if (!this.listeners[key]) {
      this.listeners[key] = [];
    }
    this.listeners[key].push(callback);
  }
  // 取消订阅
  unsubscribe(key, callback) {
    if (this.listeners[key]) {
      this.listeners[key] = this.listeners[key].filter((cb) => cb !== callback);
    }
  }
  // 通知订阅者
  notify(key, value) {
    if (this.listeners[key]) {
      this.listeners[key].forEach((callback) => callback(value));
    }
  }
}
const store = new Store();
exports.store = store;
//# sourceMappingURL=../../.sourcemap/mp-weixin/util/store.js.map
