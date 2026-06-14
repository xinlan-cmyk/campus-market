"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {
      userInfo: null,
      favoriteCount: 0
    };
  },
  onLoad() {
    this.loadUserInfo();
  },
  onShow() {
    this.loadUserInfo();
  },
  methods: {
    loadUserInfo() {
      this.userInfo = common_vendor.index.getStorageSync("userInfo");
    },
    goLogin() {
      common_vendor.index.navigateTo({ url: "/pages/login/login" });
    },
    goMyGoods() {
      if (!this.userInfo) {
        this.goLogin();
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/myGoods/myGoods" });
    },
    goFavorite() {
      if (!this.userInfo) {
        this.goLogin();
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/favorite/favorite" });
    },
    goSettings() {
      if (!this.userInfo) {
        this.goLogin();
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/settings/settings" });
    },
    showAbout() {
      common_vendor.index.showModal({
        title: "关于我们",
        content: "校园二手交易平台\n版本：v1.0.0\n\n为校园学生提供便捷的二手物品交易服务",
        showCancel: false
      });
    },
    handleLogout() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("token");
            common_vendor.index.removeStorageSync("userInfo");
            this.userInfo = null;
            this.favoriteCount = 0;
            common_vendor.index.showToast({ title: "已退出登录", icon: "success" });
          }
        }
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.userInfo
  }, $data.userInfo ? {
    b: $data.userInfo.avatar || "/static/logo.png",
    c: common_vendor.t($data.userInfo.username),
    d: common_vendor.t($data.userInfo.desc || "这个人很懒，什么都没写"),
    e: common_vendor.o($options.goSettings, "0a"),
    f: common_vendor.p({
      type: "gear",
      size: "24",
      color: "#666"
    })
  } : {
    g: common_assets._imports_0,
    h: common_vendor.p({
      type: "arrowright",
      size: "24",
      color: "#666"
    }),
    i: common_vendor.o((...args) => $options.goLogin && $options.goLogin(...args), "34")
  }, {
    j: common_vendor.p({
      type: "shop",
      size: "24",
      color: "#667eea"
    }),
    k: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#999"
    }),
    l: common_vendor.o((...args) => $options.goMyGoods && $options.goMyGoods(...args), "b7"),
    m: common_vendor.p({
      type: "heart",
      size: "24",
      color: "#ff4d4f"
    }),
    n: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#999"
    }),
    o: common_vendor.o((...args) => $options.goFavorite && $options.goFavorite(...args), "f5"),
    p: common_vendor.p({
      type: "gear",
      size: "24",
      color: "#666"
    }),
    q: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#999"
    }),
    r: common_vendor.o((...args) => $options.goSettings && $options.goSettings(...args), "38"),
    s: common_vendor.p({
      type: "info",
      size: "24",
      color: "#666"
    }),
    t: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#999"
    }),
    v: common_vendor.o((...args) => $options.showAbout && $options.showAbout(...args), "6a"),
    w: $data.userInfo
  }, $data.userInfo ? {
    x: common_vendor.p({
      type: "logout",
      size: "24",
      color: "#666"
    }),
    y: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#999"
    }),
    z: common_vendor.o((...args) => $options.handleLogout && $options.handleLogout(...args), "3e")
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/mine/mine.js.map
