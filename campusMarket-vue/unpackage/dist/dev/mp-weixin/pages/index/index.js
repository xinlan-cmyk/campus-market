"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      hasMore: true,
      bannerList: [
        {
          image: "/static/c1.png"
        },
        {
          image: "/static/c2.png"
        },
        {
          image: "/static/c3.png"
        }
      ],
      categoryList: [],
      // cicon 文件夹下的 PNG 图标文件名列表
      iconFiles: [
        "icon1.png",
        "icon2.png",
        "icon3.png",
        "icon4.png",
        "icon5.png",
        "icon6.png",
        "icon7.png",
        "icon8.png"
      ],
      // 默认分类数据（作为 fallback）
      defaultCategories: [
        {
          id: 1,
          name: "数码"
        },
        {
          id: 2,
          name: "服饰"
        },
        {
          id: 3,
          name: "图书"
        },
        {
          id: 4,
          name: "运动"
        },
        {
          id: 5,
          name: "生活"
        },
        {
          id: 6,
          name: "食品"
        },
        {
          id: 7,
          name: "美妆"
        },
        {
          id: 8,
          name: "其他"
        }
      ],
      goodsList: [],
      page: 1,
      pageSize: 10,
      loadStatus: "more",
      isRefresh: false
    };
  },
  onLoad() {
    this.loadBanners();
    this.loadCategories();
    this.loadGoods();
    this.initPage();
  },
  onShow() {
    this.page = 1;
    this.isRefresh = true;
    this.loadGoods();
    this.hasMore = true;
  },
  onPullDownRefresh() {
    this.page = 1;
    this.isRefresh = true;
    this.hasMore = true;
    this.loadGoods();
  },
  onReachBottom() {
    if (!this.hasMore)
      return;
    if (this.loadStatus === "more") {
      this.page++;
      this.loadGoods();
    }
  },
  methods: {
    async initPage() {
      const [bannerRes, categoryRes] = await Promise.all([
        this.loadBanners(),
        this.loadCategories()
      ]);
      if (bannerRes)
        this.bannerList = bannerRes;
      if (categoryRes)
        this.categoryList = categoryRes;
      setTimeout(() => {
        this.loadGoods();
      }, 300);
    },
    async loadBanners() {
      try {
        const res = await util_api.api.banner.getList();
        return res.data || this.bannerList;
      } catch {
        return this.bannerList;
      }
    },
    async loadCategories() {
      try {
        const res = await util_api.api.category.getList();
        return this.processCategories(res.data || this.defaultCategories);
      } catch {
        return this.processCategories(this.defaultCategories);
      }
    },
    processCategories(categories) {
      return categories.map((item, index) => ({
        ...item,
        icon: `/static/cicon/${this.iconFiles[index % this.iconFiles.length]}`
      }));
    },
    async loadBanners() {
      try {
        const res = await util_api.api.banner.getList();
        this.bannerList = res.data || this.bannerList;
      } catch (e) {
        common_vendor.index.__f__("log", "at pages/index/index.vue:180", "加载轮播图失败，使用默认数据");
      }
    },
    async loadCategories() {
      try {
        const res = await util_api.api.category.getList();
        const categories = res.data && res.data.length > 0 ? res.data : this.defaultCategories;
        this.categoryList = categories.map((item, index) => {
          return {
            ...item,
            // 循环使用 cicon 文件夹下的 PNG 图标
            icon: `/static/cicon/${this.iconFiles[index % this.iconFiles.length]}`
          };
        });
      } catch (e) {
        common_vendor.index.__f__("log", "at pages/index/index.vue:199", "加载分类失败，使用默认数据");
        this.categoryList = this.defaultCategories.map((item, index) => ({
          ...item,
          icon: `/static/cicon/${this.iconFiles[index % this.iconFiles.length]}`
        }));
      }
    },
    async loadGoods() {
      if (this.loadStatus === "loading")
        return;
      this.loadStatus = "loading";
      try {
        const res = await util_api.api.goods.getList({
          page: this.page,
          pageSize: this.pageSize
        });
        if (this.isRefresh) {
          this.goodsList = res.data || [];
          this.isRefresh = false;
          common_vendor.index.stopPullDownRefresh();
        } else {
          this.goodsList = [...this.goodsList, ...res.data || []];
        }
        const list = res.data || [];
        if (this.isRefresh) {
          this.goodsList = list;
          this.isRefresh = false;
          common_vendor.index.stopPullDownRefresh();
        } else {
          this.goodsList = [...this.goodsList, ...list];
        }
        if (list.length < this.pageSize) {
          this.hasMore = false;
          this.loadStatus = "noMore";
        } else {
          this.hasMore = true;
          this.loadStatus = "more";
        }
      } catch (e) {
        this.loadStatus = "more";
        if (this.isRefresh) {
          common_vendor.index.stopPullDownRefresh();
        }
        common_vendor.index.showToast({
          title: "加载商品失败",
          icon: "none"
        });
      }
    },
    goSearch() {
      common_vendor.index.navigateTo({
        url: "/pages/search/search"
      });
    },
    goCategory(categoryId) {
      common_vendor.index.navigateTo({
        url: `/pages/category/category?id=${categoryId}`
      });
    },
    goDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/detail/detail?id=${id}`
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _easycom_uni_load_more2 = common_vendor.resolveComponent("uni-load-more");
  (_easycom_uni_icons2 + _easycom_uni_load_more2)();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
const _easycom_uni_load_more = () => "../../uni_modules/uni-load-more/components/uni-load-more/uni-load-more.js";
if (!Math) {
  (_easycom_uni_icons + _easycom_uni_load_more)();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.p({
      type: "search",
      size: "18",
      color: "#999"
    }),
    b: common_vendor.o((...args) => $options.goSearch && $options.goSearch(...args), "d1"),
    c: common_vendor.f($data.bannerList, (item, index, i0) => {
      return {
        a: item.image,
        b: index
      };
    }),
    d: common_vendor.f($data.categoryList, (item, k0, i0) => {
      return {
        a: item.icon,
        b: common_vendor.t(item.name),
        c: item.id,
        d: common_vendor.o(($event) => $options.goCategory(item.id), item.id)
      };
    }),
    e: common_vendor.f($data.goodsList, (item, k0, i0) => {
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
    f: common_vendor.p({
      status: $data.loadStatus
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
