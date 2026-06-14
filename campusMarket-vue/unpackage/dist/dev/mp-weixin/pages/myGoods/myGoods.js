"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      goodsList: [],
      page: 1,
      pageSize: 10,
      loadStatus: "more",
      hasMore: true
    };
  },
  onLoad() {
    this.loadGoodsList();
  },
  onShow() {
    this.page = 1;
    this.hasMore = true;
    this.loadGoodsList();
  },
  methods: {
    async loadGoodsList() {
      if (!this.hasMore || this.loadStatus === "loading")
        return;
      this.userInfo = common_vendor.index.getStorageSync("userInfo");
      const userId = this.userInfo.id;
      if (!userId) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      this.loadStatus = "loading";
      try {
        const res = await util_api.api.goods.getGoodsByUserId(userId);
        let data = res.data || [];
        if (this.page === 1) {
          this.goodsList = data;
        } else {
          this.goodsList = [...this.goodsList, ...data];
        }
        if (data.length < this.pageSize) {
          this.hasMore = false;
          this.loadStatus = "noMore";
        } else {
          this.loadStatus = "more";
        }
      } catch (e) {
        common_vendor.index.showToast({ title: "加载失败", icon: "none" });
        this.loadStatus = "more";
      }
    },
    loadMore() {
      if (!this.hasMore)
        return;
      this.page++;
      this.loadGoodsList();
    },
    getStatusText(status) {
      const statusMap = {
        "1": "出售中",
        "0": "已售出/已下架"
      };
      return statusMap[status] || "出售中";
    },
    goDetail(id) {
      common_vendor.index.navigateTo({ url: `/pages/detail/detail?id=${id}` });
    },
    editGoods(id) {
      common_vendor.index.navigateTo({ url: `/pages/publish/publish?id=${id}` });
    },
    deleteGoods(id) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这个商品吗？",
        confirmColor: "#ff4d4f",
        success: async (res) => {
          if (res.confirm) {
            try {
              await util_api.api.goods.delete(id);
              common_vendor.index.showToast({ title: "删除成功", icon: "success" });
              this.loadGoodsList();
            } catch (e) {
              common_vendor.index.showToast({ title: "删除失败", icon: "none" });
            }
          }
        }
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
  return common_vendor.e({
    a: $data.goodsList.length > 0
  }, $data.goodsList.length > 0 ? {
    b: common_vendor.f($data.goodsList, (item, k0, i0) => {
      return {
        a: item.image || item.images && item.images[0] || "/static/logo.png",
        b: common_vendor.t(item.title || item.name),
        c: common_vendor.t(item.price),
        d: common_vendor.t($options.getStatusText(item.status)),
        e: common_vendor.n(item.status),
        f: common_vendor.t(item.createTime),
        g: common_vendor.o(($event) => $options.editGoods(item.id), item.id),
        h: common_vendor.o(($event) => $options.deleteGoods(item.id), item.id),
        i: item.id,
        j: common_vendor.o(($event) => $options.goDetail(item.id), item.id)
      };
    })
  } : {}, {
    c: $data.goodsList.length > 0
  }, $data.goodsList.length > 0 ? {
    d: common_vendor.p({
      status: $data.loadStatus
    })
  } : {}, {
    e: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args), "a1")
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/myGoods/myGoods.js.map
