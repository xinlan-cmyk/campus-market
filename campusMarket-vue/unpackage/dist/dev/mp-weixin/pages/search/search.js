"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {
      keyword: "",
      hotKeywords: ["iPhone", "教材", "自行车", "电脑", "耳机"],
      searchHistory: [],
      goodsList: [],
      hasSearched: false,
      page: 1,
      pageSize: 10,
      loadStatus: "more"
    };
  },
  onLoad() {
    this.loadHistory();
  },
  onReachBottom() {
    if (this.hasSearched && this.loadStatus === "more") {
      this.page++;
      this.handleSearch();
    }
  },
  methods: {
    loadHistory() {
      const history = common_vendor.index.getStorageSync("searchHistory") || [];
      this.searchHistory = history;
    },
    saveHistory(keyword) {
      let history = common_vendor.index.getStorageSync("searchHistory") || [];
      history = history.filter((item) => item !== keyword);
      history.unshift(keyword);
      if (history.length > 10) {
        history = history.slice(0, 10);
      }
      common_vendor.index.setStorageSync("searchHistory", history);
      this.searchHistory = history;
    },
    clearHistory() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定清空搜索历史吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("searchHistory");
            this.searchHistory = [];
          }
        }
      });
    },
    clearKeyword() {
      this.keyword = "";
    },
    searchByKeyword(keyword) {
      this.keyword = keyword;
      this.handleSearch();
    },
    async handleSearch(isRefresh = false) {
      if (!this.keyword.trim()) {
        common_vendor.index.showToast({ title: "请输入搜索关键词", icon: "none" });
        return;
      }
      if (isRefresh) {
        this.page = 1;
        this.goodsList = [];
      }
      if (this.loadStatus === "loading")
        return;
      this.loadStatus = "loading";
      this.hasSearched = true;
      if (this.page === 1) {
        this.saveHistory(this.keyword);
      }
      try {
        const res = await util_api.api.goods.search({
          keyword: this.keyword,
          page: this.page,
          pageSize: this.pageSize
        });
        if (this.page === 1) {
          this.goodsList = res.data || [];
        } else {
          this.goodsList = [...this.goodsList, ...res.data || []];
        }
        this.loadStatus = (res.data || []).length < this.pageSize ? "noMore" : "more";
      } catch (e) {
        this.loadStatus = "noMore";
        common_vendor.index.showToast({ title: "搜索失败", icon: "none" });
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
  return common_vendor.e({
    a: common_vendor.p({
      type: "search",
      size: "18",
      color: "#999"
    }),
    b: common_vendor.o((...args) => $options.handleSearch && $options.handleSearch(...args), "11"),
    c: $data.keyword,
    d: common_vendor.o(($event) => $data.keyword = $event.detail.value, "64"),
    e: $data.keyword
  }, $data.keyword ? {
    f: common_vendor.o($options.clearKeyword, "0a"),
    g: common_vendor.p({
      type: "clear",
      size: "18",
      color: "#999"
    })
  } : {}, {
    h: common_vendor.o((...args) => $options.handleSearch && $options.handleSearch(...args), "08"),
    i: !$data.hasSearched
  }, !$data.hasSearched ? common_vendor.e({
    j: $data.hotKeywords.length > 0
  }, $data.hotKeywords.length > 0 ? {
    k: common_vendor.f($data.hotKeywords, (item, index, i0) => {
      return {
        a: common_vendor.t(item),
        b: index,
        c: common_vendor.o(($event) => $options.searchByKeyword(item), index)
      };
    })
  } : {}, {
    l: $data.searchHistory.length > 0
  }, $data.searchHistory.length > 0 ? {
    m: common_vendor.o($options.clearHistory, "95"),
    n: common_vendor.p({
      type: "trash",
      size: "18",
      color: "#999"
    }),
    o: common_vendor.f($data.searchHistory, (item, index, i0) => {
      return {
        a: common_vendor.t(item),
        b: index,
        c: common_vendor.o(($event) => $options.searchByKeyword(item), index)
      };
    })
  } : {}) : common_vendor.e({
    p: $data.goodsList.length > 0
  }, $data.goodsList.length > 0 ? {
    q: common_vendor.t($data.goodsList.length),
    r: common_vendor.f($data.goodsList, (item, k0, i0) => {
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
    s: common_vendor.p({
      status: $data.loadStatus
    })
  } : {
    t: common_assets._imports_0$1
  }));
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/search/search.js.map
