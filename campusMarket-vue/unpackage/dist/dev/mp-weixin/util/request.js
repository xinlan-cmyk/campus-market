"use strict";
const common_vendor = require("../common/vendor.js");
const BASE_URL = "http://localhost:8080";
const request = (options) => {
  const { url, method = "GET", data = {}, header = {} } = options;
  const token = common_vendor.index.getStorageSync("token");
  if (token) {
    header.token = token;
  }
  if (!header["content-type"] && !header["Content-Type"]) {
    header["Content-Type"] = "application/json";
  }
  return new Promise((resolve, reject) => {
    common_vendor.index.request({
      url: BASE_URL + url,
      method,
      data,
      header,
      success: (res) => {
        if (res.statusCode === 200) {
          if (res.data.code === 401) {
            common_vendor.index.removeStorageSync("token");
            common_vendor.index.removeStorageSync("userInfo");
            common_vendor.index.showToast({ title: "登录已过期", icon: "none" });
            setTimeout(() => {
              common_vendor.index.navigateTo({ url: "/pages/login/login" });
            }, 1500);
            reject(res.data);
          } else {
            resolve(res.data);
          }
        } else {
          reject(res);
        }
      },
      fail: (err) => {
        common_vendor.index.__f__("error", "at util/request.js:41", "请求失败:", url, err);
        reject(err);
      }
    });
  });
};
exports.request = request;
//# sourceMappingURL=../../.sourcemap/mp-weixin/util/request.js.map
