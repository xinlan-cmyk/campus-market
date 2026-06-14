"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {
      form: {
        username: "",
        password: ""
      },
      loading: false
    };
  },
  methods: {
    // 登录
    async handleLogin() {
      var _a, _b, _c;
      if (!this.form.username) {
        common_vendor.index.showToast({
          title: "请输入用户名",
          icon: "none"
        });
        return;
      }
      if (!this.form.password) {
        common_vendor.index.showToast({
          title: "请输入密码",
          icon: "none"
        });
        return;
      }
      this.loading = true;
      try {
        const res = await util_api.api.user.login(this.form);
        common_vendor.index.__f__("log", "at pages/login/login.vue:71", "登录返回：", res);
        if (res.code !== 200 && res.code !== 0) {
          throw new Error(res.message || "登录失败");
        }
        if (!res.data) {
          throw new Error(res.message || "未获取到数据");
        }
        const token = res.data.token;
        if (!token) {
          throw new Error("未获取到Token");
        }
        common_vendor.index.setStorageSync("token", token);
        let userInfo = null;
        if ((_a = res.data) == null ? void 0 : _a.userInfo) {
          userInfo = res.data.userInfo;
        } else if ((_b = res.data) == null ? void 0 : _b.user) {
          userInfo = res.data.user;
        } else if ((_c = res.data) == null ? void 0 : _c.data) {
          userInfo = res.data.data;
        } else if (res.user) {
          userInfo = res.user;
        } else if (res.data) {
          userInfo = res.data;
        }
        common_vendor.index.__f__("log", "at pages/login/login.vue:106", "保存的用户信息：", userInfo);
        if (userInfo) {
          common_vendor.index.setStorageSync("userInfo", userInfo);
        } else {
          const basicInfo = {
            username: this.form.username,
            nickname: this.form.username
          };
          common_vendor.index.setStorageSync("userInfo", basicInfo);
          common_vendor.index.__f__("log", "at pages/login/login.vue:117", "使用默认用户信息：", basicInfo);
        }
        common_vendor.index.showToast({
          title: "登录成功",
          icon: "success"
        });
        setTimeout(() => {
          common_vendor.index.switchTab({
            url: "/pages/index/index"
          });
        }, 1500);
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/login/login.vue:133", "登录失败：", e);
        let msg = "登录失败";
        if (typeof e === "string") {
          msg = e;
        } else if (e == null ? void 0 : e.msg) {
          msg = e.msg;
        } else if (e == null ? void 0 : e.message) {
          msg = e.message;
        } else if (e == null ? void 0 : e.errMsg) {
          msg = e.errMsg;
        }
        common_vendor.index.showToast({
          title: msg,
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    // 跳转注册
    goRegister() {
      common_vendor.index.navigateTo({
        url: "/pages/register/register"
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
  return {
    a: common_assets._imports_0,
    b: common_vendor.p({
      type: "person",
      size: "20",
      color: "#999"
    }),
    c: $data.form.username,
    d: common_vendor.o(($event) => $data.form.username = $event.detail.value, "fb"),
    e: common_vendor.p({
      type: "locked",
      size: "20",
      color: "#999"
    }),
    f: $data.form.password,
    g: common_vendor.o(($event) => $data.form.password = $event.detail.value, "83"),
    h: common_vendor.o((...args) => $options.handleLogin && $options.handleLogin(...args), "12"),
    i: $data.loading,
    j: common_vendor.o((...args) => $options.goRegister && $options.goRegister(...args), "9e")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/login/login.js.map
