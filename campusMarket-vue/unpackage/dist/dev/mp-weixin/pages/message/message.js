"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      chatList: [],
      chatUnreadCount: 0,
      totalUnread: 0,
      isLogin: false
    };
  },
  onLoad() {
    this.checkLogin();
  },
  onShow() {
    if (this.isLogin) {
      this.loadChatList();
      this.loadUnreadCount();
    }
  },
  onPullDownRefresh() {
    if (!this.isLogin)
      return;
    this.loadChatList();
    this.loadUnreadCount();
    common_vendor.index.stopPullDownRefresh();
  },
  methods: {
    checkLogin() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showModal({
          title: "提示",
          content: "请先登录后查看消息",
          showCancel: false,
          success: () => {
            common_vendor.index.switchTab({
              url: "/pages/index/index"
            });
          }
        });
        this.isLogin = false;
      } else {
        this.isLogin = true;
        this.loadChatList();
        this.loadUnreadCount();
      }
    },
    async loadChatList() {
      try {
        const res = await util_api.api.chat.getChatList();
        common_vendor.index.__f__(
          "log",
          "at pages/message/message.vue:86",
          "当前登录用户：",
          common_vendor.index.getStorageSync("userInfo")
        );
        common_vendor.index.__f__(
          "log",
          "at pages/message/message.vue:89",
          "聊天列表原始数据：",
          res.data
        );
        this.chatList = (res.data || []).map((item) => {
          return {
            ...item,
            // 显示名称直接使用后端返回的用户名
            displayName: item.username || `用户${item.targetId}`,
            // 聊天对象ID
            displayId: item.targetId,
            // 默认头像
            avatar: "/static/logo.png"
          };
        });
        common_vendor.index.__f__(
          "log",
          "at pages/message/message.vue:108",
          "处理后的聊天列表：",
          this.chatList
        );
      } catch (e) {
        common_vendor.index.__f__(
          "error",
          "at pages/message/message.vue:115",
          "加载聊天列表失败",
          e
        );
        common_vendor.index.showToast({
          title: "聊天列表加载失败",
          icon: "none"
        });
      }
    },
    async loadUnreadCount() {
      try {
        const chatRes = await util_api.api.chat.getUnreadCount();
        this.chatUnreadCount = chatRes.data || 0;
        this.totalUnread = this.chatUnreadCount;
        if (this.totalUnread > 0) {
          common_vendor.index.setTabBarBadge({
            index: 3,
            text: this.totalUnread > 99 ? "99+" : String(this.totalUnread)
          });
        } else {
          common_vendor.index.removeTabBarBadge({
            index: 3
          });
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/message/message.vue:144", "获取未读计数失败", e);
      }
    },
    goToChat(item) {
      common_vendor.index.__f__("log", "at pages/message/message.vue:148", "聊天列表项数据:", item);
      const receiverId = item.displayId || item.targetId;
      const receiverName = item.displayName || "用户";
      if (!receiverId) {
        common_vendor.index.showToast({
          title: "聊天信息异常",
          icon: "none"
        });
        return;
      }
      common_vendor.index.navigateTo({
        url: `/pages/chat/chat?receiverId=${receiverId}&receiverName=${encodeURIComponent(receiverName)}&goodsId=${item.goodsId}`
      });
      item.unreadCount = 0;
      this.chatUnreadCount = this.chatList.reduce(
        (sum, item2) => sum + (item2.unreadCount || 0),
        0
      );
      this.totalUnread = this.unreadCount + this.chatUnreadCount;
      this.updateTabBarBadge();
    },
    updateTabBarBadge() {
      if (this.totalUnread > 0) {
        common_vendor.index.setTabBarBadge({
          index: 3,
          text: this.totalUnread > 99 ? "99+" : String(this.totalUnread)
        });
      } else {
        common_vendor.index.removeTabBarBadge({
          index: 3
        });
      }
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
    a: $data.chatList.length > 0
  }, $data.chatList.length > 0 ? {
    b: common_vendor.f($data.chatList, (item, k0, i0) => {
      return common_vendor.e({
        a: item.avatar || "/static/logo.png",
        b: common_vendor.t(item.displayName || item.username),
        c: common_vendor.t(item.lastMessage || "暂无消息"),
        d: common_vendor.t(item.lastTime),
        e: item.unreadCount > 0
      }, item.unreadCount > 0 ? {
        f: common_vendor.t(item.unreadCount)
      } : {}, {
        g: item.id,
        h: common_vendor.o(($event) => $options.goToChat(item), item.id)
      });
    })
  } : {}, {
    c: $data.chatList.length === 0
  }, $data.chatList.length === 0 ? {
    d: common_vendor.p({
      type: "chat",
      size: "80",
      color: "#999"
    })
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/message/message.js.map
