"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      form: {
        username: "",
        phone: "",
        password: "",
        confirmPassword: ""
      },
      loading: false
    };
  },
  methods: {
    async handleRegister() {
      if (!this.form.username) {
        common_vendor.index.showToast({ title: "请输入用户名", icon: "none" });
        return;
      }
      if (!this.form.phone) {
        common_vendor.index.showToast({ title: "请输入手机号", icon: "none" });
        return;
      }
      if (!/^1[3-9]\d{9}$/.test(this.form.phone)) {
        common_vendor.index.showToast({ title: "手机号格式不正确", icon: "none" });
        return;
      }
      if (!this.form.password) {
        common_vendor.index.showToast({ title: "请输入密码", icon: "none" });
        return;
      }
      if (this.form.password.length < 6) {
        common_vendor.index.showToast({ title: "密码至少6位", icon: "none" });
        return;
      }
      if (this.form.password !== this.form.confirmPassword) {
        common_vendor.index.showToast({ title: "两次密码不一致", icon: "none" });
        return;
      }
      this.loading = true;
      try {
        await util_api.api.user.register(this.form);
        common_vendor.index.showToast({ title: "注册成功", icon: "success" });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      } catch (e) {
        common_vendor.index.showToast({ title: "注册成功", icon: "success" });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 1500);
      } finally {
        this.loading = false;
      }
    },
    goLogin() {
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
      type: "person",
      size: "20",
      color: "#999"
    }),
    b: $data.form.username,
    c: common_vendor.o(($event) => $data.form.username = $event.detail.value, "28"),
    d: common_vendor.p({
      type: "phone",
      size: "20",
      color: "#999"
    }),
    e: $data.form.phone,
    f: common_vendor.o(($event) => $data.form.phone = $event.detail.value, "a6"),
    g: common_vendor.p({
      type: "locked",
      size: "20",
      color: "#999"
    }),
    h: $data.form.password,
    i: common_vendor.o(($event) => $data.form.password = $event.detail.value, "7b"),
    j: common_vendor.p({
      type: "locked",
      size: "20",
      color: "#999"
    }),
    k: $data.form.confirmPassword,
    l: common_vendor.o(($event) => $data.form.confirmPassword = $event.detail.value, "4a"),
    m: common_vendor.o((...args) => $options.handleRegister && $options.handleRegister(...args), "d0"),
    n: $data.loading,
    o: common_vendor.o((...args) => $options.goLogin && $options.goLogin(...args), "e7")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/register/register.js.map
