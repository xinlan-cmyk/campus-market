"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const util_api = require("./util/api.js");
const util_store = require("./util/store.js");
if (!Math) {
  "./pages/index/index.js";
  "./pages/category/category.js";
  "./pages/detail/detail.js";
  "./pages/mine/mine.js";
  "./pages/login/login.js";
  "./pages/publish/publish.js";
  "./pages/register/register.js";
  "./pages/search/search.js";
  "./pages/favorite/favorite.js";
  "./pages/message/message.js";
  "./pages/find/find.js";
  "./pages/myGoods/myGoods.js";
  "./pages/settings/settings.js";
  "./pages/chat/chat.js";
}
const _sfc_main = {
  data() {
    return {
      userInfo: {}
    };
  },
  onLoad() {
    this.userInfo = util_store.store.getUserInfo();
    util_store.store.subscribe("userInfo", (newUserInfo) => {
      this.userInfo = newUserInfo || {};
    });
  },
  onUnload() {
    util_store.store.unsubscribe("userInfo");
  },
  onLaunch: function() {
    this.loadUnreadCount();
  },
  onShow: function() {
    common_vendor.index.__f__("log", "at App.vue:28", "App Show");
    this.loadUnreadCount();
  },
  onHide: function() {
    common_vendor.index.__f__("log", "at App.vue:32", "App Hide");
  },
  methods: {
    async loadUnreadCount() {
      try {
        const token = common_vendor.index.getStorageSync("token");
        if (!token)
          return;
        const chatRes = await util_api.api.chat.getUnreadCount();
        const unreadCount = chatRes.data || 0;
        if (unreadCount > 0) {
          common_vendor.index.setTabBarBadge({
            index: 3,
            text: unreadCount > 99 ? "99+" : String(unreadCount)
          });
        } else {
          common_vendor.index.removeTabBarBadge({
            index: 3
          });
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at App.vue:54", "获取未读消息计数失败:", e);
      }
    }
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
