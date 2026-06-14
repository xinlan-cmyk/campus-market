"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      formData: {
        username: "",
        nickname: "",
        password: "",
        avatar: "",
        desc: ""
      }
    };
  },
  onLoad() {
    this.loadUserInfo();
  },
  methods: {
    async loadUserInfo() {
      var _a, _b;
      const localUserInfo = common_vendor.index.getStorageSync("userInfo");
      if (localUserInfo) {
        this.formData.username = localUserInfo.username || "";
      }
      try {
        const res = await util_api.api.user.getInfo();
        const userInfo = ((_a = res.data) == null ? void 0 : _a.userInfo) || ((_b = res.data) == null ? void 0 : _b.data) || res.data;
        if (userInfo) {
          this.formData.username = userInfo.username || this.formData.username;
          this.formData.nickname = userInfo.nickname || userInfo.nickName || "";
          this.formData.avatar = userInfo.avatar || "";
          this.formData.desc = userInfo.desc || "";
          common_vendor.index.setStorageSync("userInfo", userInfo);
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/settings/settings.vue:80", "获取用户信息失败:", e);
      }
    },
    chooseAvatar() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.formData.avatar = res.tempFilePaths[0];
        }
      });
    },
    async handleSubmit() {
      if (!this.formData.nickname.trim()) {
        common_vendor.index.showToast({
          title: "昵称不能为空",
          icon: "none"
        });
        return;
      }
      try {
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        const userId = (userInfo == null ? void 0 : userInfo.id) || (userInfo == null ? void 0 : userInfo.userId);
        common_vendor.index.__f__("log", "at pages/settings/settings.vue:106", "当前用户信息:", userInfo);
        common_vendor.index.__f__("log", "at pages/settings/settings.vue:107", "用户ID:", userId);
        if (!userId) {
          common_vendor.index.showToast({
            title: "用户信息异常，请重新登录",
            icon: "none"
          });
          return;
        }
        const updateData = {
          id: userId,
          username: this.formData.username.trim(),
          nickname: this.formData.nickname.trim(),
          avatar: this.formData.avatar,
          desc: this.formData.desc.trim(),
          password: this.formData.password.trim() || ""
        };
        const res = await util_api.api.user.update(updateData);
        const updatedUserInfo = {
          ...userInfo,
          nickname: this.formData.nickname,
          avatar: this.formData.avatar,
          desc: this.formData.desc
        };
        common_vendor.index.setStorageSync("userInfo", updatedUserInfo);
        common_vendor.index.__f__("log", "at pages/settings/settings.vue:136", "本地存储已更新:", updatedUserInfo);
        common_vendor.index.showToast({
          title: "保存成功",
          icon: "success"
        });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      } catch (e) {
        common_vendor.index.showToast({
          title: "保存失败",
          icon: "none"
        });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.formData.username,
    b: common_vendor.o(($event) => $data.formData.username = $event.detail.value, "a2"),
    c: $data.formData.nickname,
    d: common_vendor.o(($event) => $data.formData.nickname = $event.detail.value, "dc"),
    e: $data.formData.password,
    f: common_vendor.o(($event) => $data.formData.password = $event.detail.value, "7e"),
    g: $data.formData.avatar || "/static/logo.png",
    h: common_vendor.o((...args) => $options.chooseAvatar && $options.chooseAvatar(...args), "e9"),
    i: $data.formData.desc,
    j: common_vendor.o(($event) => $data.formData.desc = $event.detail.value, "40"),
    k: common_vendor.o((...args) => $options.handleSubmit && $options.handleSubmit(...args), "8f")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/settings/settings.js.map
