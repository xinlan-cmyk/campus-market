"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  data() {
    return {
      goodsId: "",
      goodsDetail: null,
      goodsImages: [],
      isFavorite: false
    };
  },
  onLoad(options) {
    this.goodsId = options.id;
    this.loadDetail();
    this.checkFavorite();
  },
  methods: {
    async loadDetail() {
      try {
        const res = await util_api.api.goods.getDetail(this.goodsId);
        this.goodsDetail = res.data;
        this.goodsImages = res.data.images || [res.data.image];
      } catch (e) {
        common_vendor.index.showToast({ title: "加载商品详情失败", icon: "none" });
      }
    },
    async checkFavorite() {
      try {
        const res = await util_api.api.favorite.check(this.goodsId);
        this.isFavorite = res.data;
      } catch (e) {
        this.isFavorite = false;
      }
    },
    async toggleFavorite() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        setTimeout(() => {
          common_vendor.index.navigateTo({ url: "/pages/login/login" });
        }, 1500);
        return;
      }
      try {
        if (this.isFavorite) {
          await util_api.api.favorite.remove(this.goodsId);
          common_vendor.index.showToast({ title: "取消收藏", icon: "success" });
        } else {
          await util_api.api.favorite.add(this.goodsId);
          common_vendor.index.showToast({ title: "收藏成功", icon: "success" });
        }
        this.isFavorite = !this.isFavorite;
      } catch (e) {
        this.isFavorite = !this.isFavorite;
        common_vendor.index.showToast({ title: this.isFavorite ? "收藏成功" : "取消收藏", icon: "success" });
      }
    },
    contactSeller() {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        setTimeout(() => {
          common_vendor.index.navigateTo({ url: "/pages/login/login" });
        }, 1500);
        return;
      }
      const receiverId = this.goodsDetail.receiverId || this.goodsDetail.receiver_id || this.goodsDetail.sellerId || this.goodsDetail.seller_id || this.goodsDetail.userId || this.goodsDetail.user_id;
      if (!receiverId) {
        common_vendor.index.__f__("log", "at pages/detail/detail.vue:124", "卖家ID不存在", this.goodsDetail);
        common_vendor.index.showToast({ title: "卖家信息异常", icon: "none" });
        return;
      }
      const receiverName = this.goodsDetail.sellerNickname || this.goodsDetail.seller_name || this.goodsDetail.sellerName || this.goodsDetail.username || "卖家";
      common_vendor.index.navigateTo({
        url: `/pages/chat/chat?receiverId=${receiverId}&receiverName=${encodeURIComponent(receiverName)}&goodsId=${this.goodsId}`
      });
    },
    buyNow() {
      common_vendor.index.showToast({ title: "请联系卖家交易", icon: "none" });
    },
    previewImage(index) {
      common_vendor.index.previewImage({
        urls: this.goodsImages,
        current: index
      });
    }
  }
};
if (!Array) {
  const _easycom_uni_tag2 = common_vendor.resolveComponent("uni-tag");
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  (_easycom_uni_tag2 + _easycom_uni_icons2)();
}
const _easycom_uni_tag = () => "../../uni_modules/uni-tag/components/uni-tag/uni-tag.js";
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  (_easycom_uni_tag + _easycom_uni_icons)();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.goodsImages, (img, index, i0) => {
      return {
        a: img,
        b: common_vendor.o(($event) => $options.previewImage(index), index),
        c: index
      };
    }),
    b: $data.goodsImages.length > 1,
    c: $data.goodsDetail
  }, $data.goodsDetail ? common_vendor.e({
    d: common_vendor.t($data.goodsDetail.price),
    e: $data.goodsDetail.originalPrice
  }, $data.goodsDetail.originalPrice ? {
    f: common_vendor.t($data.goodsDetail.originalPrice)
  } : {}, {
    g: common_vendor.t($data.goodsDetail.title),
    h: $data.goodsDetail.isNew
  }, $data.goodsDetail.isNew ? {
    i: common_vendor.p({
      text: "全新",
      type: "success",
      size: "small"
    })
  } : {}, {
    j: common_vendor.p({
      text: $data.goodsDetail.categoryName,
      type: "primary",
      size: "small"
    }),
    k: common_vendor.t($data.goodsDetail.createTime)
  }) : {}, {
    l: common_vendor.t($data.goodsDetail.description || "暂无描述"),
    m: $data.goodsDetail.sellerAvatar || "/static/logo.png",
    n: common_vendor.t($data.goodsDetail.sellerNickname || $data.goodsDetail.sellerName || $data.goodsDetail.username || "匿名用户"),
    o: common_vendor.p({
      type: $data.isFavorite ? "heart-filled" : "heart",
      size: "24",
      color: $data.isFavorite ? "#ff4d4f" : "#666"
    }),
    p: common_vendor.t($data.isFavorite ? "已收藏" : "收藏"),
    q: common_vendor.o((...args) => $options.toggleFavorite && $options.toggleFavorite(...args), "1a"),
    r: common_vendor.p({
      type: "chat",
      size: "24",
      color: "#666"
    }),
    s: common_vendor.o((...args) => $options.contactSeller && $options.contactSeller(...args), "cd"),
    t: common_vendor.o((...args) => $options.buyNow && $options.buyNow(...args), "d5")
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/detail/detail.js.map
