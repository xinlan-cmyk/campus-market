"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      form: {
        title: "",
        description: "",
        images: [],
        categoryId: "",
        price: "0",
        originalPrice: "",
        condition: "used",
        tradeType: ["face"]
      },
      categoryList: [],
      categoryIndex: 0,
      loading: false
    };
  },
  onLoad() {
    this.loadCategories();
    this.checkLogin();
  },
  onShow() {
    this.resetForm();
  },
  methods: {
    resetForm() {
      this.form = {
        title: "",
        description: "",
        images: [],
        categoryId: "",
        price: "0",
        originalPrice: "",
        condition: "used",
        tradeType: ["face"]
      };
      const digitalIndex = this.categoryList.findIndex((c) => c.name === "数码");
      if (digitalIndex !== -1) {
        this.categoryIndex = digitalIndex;
        this.form.categoryId = this.categoryList[digitalIndex].id;
      } else {
        this.categoryIndex = 0;
      }
    },
    checkLogin() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showModal({
          title: "提示",
          content: "请先登录后再发布商品",
          success: (res) => {
            if (res.confirm) {
              common_vendor.index.navigateTo({ url: "/pages/login/login" });
            } else {
              common_vendor.index.switchTab({ url: "/pages/index/index" });
            }
          }
        });
      }
    },
    async loadCategories() {
      try {
        const res = await util_api.api.category.getList();
        this.categoryList = res.data || [];
        const digitalIndex = this.categoryList.findIndex((c) => c.name === "数码");
        if (digitalIndex !== -1) {
          this.categoryIndex = digitalIndex;
          this.form.categoryId = this.categoryList[digitalIndex].id;
        }
      } catch (e) {
        common_vendor.index.showToast({ title: "加载分类失败", icon: "none" });
      }
    },
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 9 - this.form.images.length,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.form.images = [...this.form.images, ...res.tempFilePaths];
        }
      });
    },
    async uploadImage(filePath) {
      return new Promise((resolve, reject) => {
        common_vendor.index.uploadFile({
          url: "http://localhost:8080/upload",
          filePath,
          name: "file",
          header: {
            token: common_vendor.index.getStorageSync("token")
          },
          success: (res) => {
            const data = JSON.parse(res.data);
            resolve(data.data);
          },
          fail: reject
        });
      });
    },
    previewImage(index) {
      common_vendor.index.previewImage({
        urls: this.form.images,
        current: index
      });
    },
    deleteImage(index) {
      this.form.images.splice(index, 1);
    },
    onCategoryChange(e) {
      this.categoryIndex = e.detail.value;
      this.form.categoryId = this.categoryList[this.categoryIndex].id;
    },
    onConditionChange(e) {
      this.form.condition = e.detail.value;
    },
    onTradeTypeChange(e) {
      this.form.tradeType = e.detail.value;
    },
    async handleSubmit() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showModal({
          title: "提示",
          content: "请先登录后再发布商品",
          showCancel: false,
          success: () => {
            common_vendor.index.navigateTo({ url: "/pages/login/login" });
          }
        });
        return;
      }
      if (!this.form.title || this.form.title.trim().length < 3) {
        common_vendor.index.showToast({ title: "标题至少3个字符", icon: "none" });
        return;
      }
      if (!this.form.description || this.form.description.trim().length < 8) {
        common_vendor.index.showToast({ title: "描述至少8个字符", icon: "none" });
        return;
      }
      if (this.form.images.length === 0) {
        common_vendor.index.showToast({ title: "请至少上传一张图片", icon: "none" });
        return;
      }
      if (!this.form.categoryId) {
        common_vendor.index.showToast({ title: "请选择商品分类", icon: "none" });
        return;
      }
      const imageUrl = await this.uploadImage(this.form.images[0]);
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      const goodsData = {
        title: this.form.title,
        description: this.form.description,
        price: this.form.price,
        categoryId: this.form.categoryId,
        image: imageUrl,
        userId: userInfo.id,
        username: userInfo.username,
        nickname: userInfo.nickname
      };
      this.loading = true;
      try {
        const res = await util_api.api.goods.add(goodsData);
        common_vendor.index.showToast({ title: "发布成功", icon: "success" });
        setTimeout(() => {
          const pages = getCurrentPages();
          if (pages.length > 1) {
            common_vendor.index.navigateBack();
          } else {
            common_vendor.index.switchTab({ url: "/pages/find/find" });
          }
        }, 1500);
      } catch (e) {
        common_vendor.index.showToast({ title: "发布失败", icon: "none" });
      } finally {
        this.loading = false;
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
    a: $data.form.title,
    b: common_vendor.o(($event) => $data.form.title = $event.detail.value, "46"),
    c: $data.form.description,
    d: common_vendor.o(($event) => $data.form.description = $event.detail.value, "22"),
    e: common_vendor.f($data.form.images, (img, index, i0) => {
      return {
        a: img,
        b: "c15fe914-0-" + i0,
        c: common_vendor.o(($event) => $options.deleteImage(index), index),
        d: index,
        e: common_vendor.o(($event) => $options.previewImage(index), index)
      };
    }),
    f: common_vendor.p({
      type: "close",
      size: "16",
      color: "#fff"
    }),
    g: $data.form.images.length < 9
  }, $data.form.images.length < 9 ? {
    h: common_vendor.p({
      type: "plusempty",
      size: "40",
      color: "#999"
    }),
    i: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args), "a0")
  } : {}, {
    j: common_vendor.t($data.categoryList[$data.categoryIndex] ? $data.categoryList[$data.categoryIndex].name : "请选择分类"),
    k: common_vendor.p({
      type: "arrowright",
      size: "16",
      color: "#999"
    }),
    l: $data.categoryIndex,
    m: $data.categoryList,
    n: common_vendor.o((...args) => $options.onCategoryChange && $options.onCategoryChange(...args), "3c"),
    o: $data.form.price,
    p: common_vendor.o(($event) => $data.form.price = $event.detail.value, "64"),
    q: common_vendor.o((...args) => $options.handleSubmit && $options.handleSubmit(...args), "63"),
    r: $data.loading
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/publish/publish.js.map
