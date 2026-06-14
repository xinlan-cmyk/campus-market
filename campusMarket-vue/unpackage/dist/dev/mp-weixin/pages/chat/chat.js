"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      receiverId: "",
      // 卖家ID（后端字段）
      receiverName: "",
      goodsId: "",
      senderId: "",
      // 当前登录用户ID（发送者）
      inputText: "",
      messageList: [],
      userAvatar: "",
      scrollToId: ""
    };
  },
  onLoad(options) {
    this.receiverId = Number(options.receiverId) || 0;
    this.receiverName = decodeURIComponent(
      options.receiverName || "用户"
    );
    this.goodsId = Number(options.goodsId) || 0;
    this.loadUserInfo();
    this.markAsRead();
    this.loadChatHistory();
    this.startPolling();
  },
  onUnload() {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer);
    }
  },
  methods: {
    async markAsRead() {
      try {
        await util_api.api.chat.read(
          this.receiverId
        );
        common_vendor.index.__f__("log", "at pages/chat/chat.vue:81", "已标记已读");
      } catch (e) {
        common_vendor.index.__f__(
          "log",
          "at pages/chat/chat.vue:85",
          "标记已读失败",
          e
        );
      }
    },
    async loadUserInfo() {
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        this.userAvatar = userInfo.avatar || "/static/logo.png";
        this.senderId = userInfo.id || userInfo.userId || 0;
      } catch (e) {
        this.userAvatar = "/static/logo.png";
        this.senderId = 0;
      }
    },
    async loadChatHistory() {
      if (!this.senderId || !this.receiverId || !this.goodsId) {
        common_vendor.index.__f__("log", "at pages/chat/chat.vue:105", "聊天参数不完整", {
          senderId: this.senderId,
          receiverId: this.receiverId,
          goodsId: this.goodsId
        });
        return;
      }
      try {
        const res = await util_api.api.chat.getHistory(this.senderId, this.receiverId, this.goodsId);
        if (res.code === 200) {
          this.messageList = (res.data || []).map((msg) => ({
            ...msg,
            isSelf: msg.senderId === this.senderId
          }));
          this.scrollToBottom();
        } else {
          common_vendor.index.__f__("log", "at pages/chat/chat.vue:123", "加载聊天记录失败", res.message);
        }
      } catch (e) {
        common_vendor.index.__f__("log", "at pages/chat/chat.vue:126", "加载聊天记录失败", e);
      }
    },
    async sendMessage() {
      if (!this.inputText.trim()) {
        return;
      }
      if (!this.senderId) {
        common_vendor.index.showToast({
          title: "请重新登录",
          icon: "none"
        });
        return;
      }
      const content = this.inputText.trim();
      this.inputText = "";
      const newMsg = {
        content,
        isSelf: true,
        sendTime: (/* @__PURE__ */ new Date()).toLocaleTimeString()
      };
      this.messageList.push(newMsg);
      this.scrollToBottom();
      try {
        await util_api.api.chat.send({
          senderId: this.senderId,
          // 当前登录用户ID（发送者）
          receiverId: this.receiverId,
          // 卖家ID（接收者）
          goodsId: this.goodsId,
          content
        });
      } catch (e) {
        common_vendor.index.showToast({
          title: "发送失败",
          icon: "none"
        });
      }
    },
    startPolling() {
      this.pollingTimer = setInterval(() => {
        this.loadChatHistory();
      }, 3e3);
    },
    scrollToBottom() {
      setTimeout(() => {
        if (this.messageList.length > 0) {
          this.scrollToId = "msg-" + (this.messageList.length - 1);
        }
      }, 100);
    },
    goBack() {
      common_vendor.index.navigateBack();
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
  return {
    a: common_vendor.p({
      type: "back",
      size: "32",
      color: "#333"
    }),
    b: common_vendor.o((...args) => $options.goBack && $options.goBack(...args), "7c"),
    c: common_vendor.t($data.receiverName),
    d: common_vendor.f($data.messageList, (msg, index, i0) => {
      return {
        a: msg.isSelf ? $data.userAvatar : "/static/logo.png",
        b: common_vendor.t(msg.content),
        c: index,
        d: "msg-" + index,
        e: common_vendor.n(msg.isSelf ? "self" : "other")
      };
    }),
    e: $data.scrollToId,
    f: common_vendor.o((...args) => $options.sendMessage && $options.sendMessage(...args), "a3"),
    g: $data.inputText,
    h: common_vendor.o(($event) => $data.inputText = $event.detail.value, "25"),
    i: common_vendor.o((...args) => $options.sendMessage && $options.sendMessage(...args), "7b")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/chat/chat.js.map
