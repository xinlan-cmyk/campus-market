"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      categoryId: "",
      categoryName: "",
      activeCategory: "",
      categoryList: [
        { id: 1, name: "数码" },
        { id: 2, name: "图书" },
        { id: 3, name: "服饰" },
        { id: 4, name: "生活" },
        { id: 5, name: "运动" },
        { id: 6, name: "美妆" },
        { id: 7, name: "食品" },
        { id: 8, name: "其他" }
      ],
      goodsList: [],
      page: 1,
      pageSize: 10,
      loadStatus: "more"
    };
  },
  onLoad(options) {
    this.categoryId = options.id || 1;
    this.activeCategory = this.categoryId;
    const category = this.categoryList.find((c) => c.id == this.categoryId);
    this.categoryName = category ? category.name : "商品分类";
    this.loadGoods();
    this.loadCategories();
  },
  onPullDownRefresh() {
    this.page = 1;
    this.loadGoods();
  },
  onReachBottom() {
    if (this.loadStatus === "more") {
      this.page++;
      this.loadGoods();
    }
  },
  methods: {
    async loadCategories() {
      try {
        const res = await util_api.api.category.getList();
        if (res.data && res.data.length > 0) {
          this.categoryList = res.data;
        }
        const category = this.categoryList.find((c) => c.id == this.categoryId);
        if (category) {
          this.categoryName = category.name;
          this.activeCategory = this.categoryId;
        }
      } catch (e) {
        common_vendor.index.__f__("log", "at pages/category/category.vue:96", "加载分类失败");
      }
    },
    switchCategory(item) {
      this.categoryId = item.id;
      this.activeCategory = item.id;
      this.categoryName = item.name;
      this.page = 1;
      this.goodsList = [];
      this.loadGoods();
    },
    async loadGoods() {
      if (this.loadStatus === "loading")
        return;
      this.loadStatus = "loading";
      try {
        const res = await util_api.api.goods.getByCategory(this.categoryId);
        if (this.page === 1) {
          this.goodsList = res.data || [];
          common_vendor.index.stopPullDownRefresh();
        } else {
          this.goodsList = [...this.goodsList, ...res.data || []];
        }
        this.loadStatus = (res.data || []).length < this.pageSize ? "noMore" : "more";
      } catch (e) {
        if (this.page === 1) {
          common_vendor.index.stopPullDownRefresh();
        }
        this.loadStatus = "noMore";
        common_vendor.index.showToast({ title: "加载商品失败", icon: "none" });
      }
    },
    goDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/detail/detail?id=${id}`
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_load_more2 = common_vendor.resolveComponent("uni-load-more");
  _easycom_uni_load_more2();
}
const _easycom_uni_load_more = () => "../../uni_modules/uni-load-more/components/uni-load-more/uni-load-more.js";
if (!Math) {
  _easycom_uni_load_more();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.f($data.categoryList, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.name),
        b: $data.activeCategory == item.id ? 1 : "",
        c: item.id,
        d: common_vendor.o(($event) => $options.switchCategory(item), item.id)
      };
    }),
    b: common_vendor.t($data.categoryName),
    c: common_vendor.t($data.goodsList.length),
    d: common_vendor.f($data.goodsList, (item, k0, i0) => {
      return {
        a: item.image,
        b: common_vendor.t(item.title),
        c: common_vendor.t(item.price),
        d: common_vendor.t(item.sellerName),
        e: common_vendor.t(item.createTime),
        f: item.id,
        g: common_vendor.o(($event) => $options.goDetail(item.id), item.id)
      };
    }),
    e: common_vendor.p({
      status: $data.loadStatus
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/category/category.js.map
