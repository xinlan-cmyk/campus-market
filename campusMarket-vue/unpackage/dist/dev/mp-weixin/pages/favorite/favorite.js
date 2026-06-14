"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {
      favoriteList: [],
      page: 1,
      pageSize: 10,
      loadStatus: "more"
    };
  },
  onLoad() {
    this.checkLogin();
    this.loadFavorites();
  },
  onUnload() {
    const pages = getCurrentPages();
    if (pages.length >= 2) {
      const prevPage = pages[pages.length - 2];
      if (prevPage.route === "pages/mine/mine") {
        prevPage.setData && prevPage.setData({
          favoriteCount: this.favoriteList.length
        });
      }
    }
  },
  onPullDownRefresh() {
    this.page = 1;
    this.loadFavorites();
  },
  onReachBottom() {
    if (this.loadStatus === "more") {
      this.page++;
      this.loadFavorites();
    }
  },
  methods: {
    checkLogin() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showModal({
          title: "提示",
          content: "请先登录",
          success: (res) => {
            if (res.confirm) {
              common_vendor.index.navigateTo({
                url: "/pages/login/login"
              });
            } else {
              common_vendor.index.switchTab({
                url: "/pages/index/index"
              });
            }
          }
        });
      }
    },
    async loadFavorites() {
      if (this.loadStatus === "loading")
        return;
      this.loadStatus = "loading";
      this.userInfo = common_vendor.index.getStorageSync("userInfo");
      const userId = this.userInfo.id;
      try {
        const res = await util_api.api.favorite.getList(userId);
        const favoriteData = res.data || [];
        const goodsList = await Promise.all(
          favoriteData.map(async (item) => {
            const goodsRes = await util_api.api.goods.getDetail(item.goodsId);
            return {
              ...goodsRes.data,
              createTime: item.createTime,
              goodsId: item.goodsId
            };
          })
        );
        if (this.page === 1) {
          this.favoriteList = goodsList;
          common_vendor.index.stopPullDownRefresh();
        } else {
          this.favoriteList = [...this.favoriteList, ...goodsList];
        }
        this.loadStatus = favoriteData.length < this.pageSize ? "noMore" : "more";
      } catch (e) {
        if (this.page === 1) {
          common_vendor.index.stopPullDownRefresh();
        }
        this.loadStatus = "noMore";
        common_vendor.index.showToast({
          title: "加载收藏失败",
          icon: "none"
        });
      }
    },
    async removeFavorite(goodsId) {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定取消收藏吗？",
        success: async (res) => {
          if (res.confirm) {
            try {
              await util_api.api.favorite.remove(goodsId);
              this.favoriteList = this.favoriteList.filter((item) => item.goodsId !== goodsId);
              common_vendor.index.showToast({
                title: "取消收藏",
                icon: "success"
              });
            } catch (e) {
              this.favoriteList = this.favoriteList.filter((item) => item.goodsId !== goodsId);
              common_vendor.index.showToast({
                title: "取消收藏",
                icon: "success"
              });
            }
          }
        }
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
  return common_vendor.e({
    a: common_vendor.t($data.favoriteList.length),
    b: $data.favoriteList.length === 0
  }, $data.favoriteList.length === 0 ? {
    c: common_assets._imports_0$2
  } : {
    d: common_vendor.f($data.favoriteList, (item, k0, i0) => {
      return {
        a: item.image,
        b: common_vendor.t(item.title),
        c: common_vendor.t(item.price),
        d: common_vendor.t(item.sellerName),
        e: common_vendor.t(item.createTime),
        f: "65895c56-0-" + i0,
        g: common_vendor.o(($event) => $options.removeFavorite(item.goodsId), item.id),
        h: item.id,
        i: common_vendor.o(($event) => $options.goDetail(item.goodsId), item.id)
      };
    }),
    e: common_vendor.p({
      type: "heart-filled",
      size: "24",
      color: "#ff4d4f"
    })
  }, {
    f: common_vendor.p({
      status: $data.loadStatus
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/favorite/favorite.js.map
