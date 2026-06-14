"use strict";
const common_vendor = require("../../common/vendor.js");
const util_api = require("../../util/api.js");
const _sfc_main = {
  // 页面配置
  options: {
    pullToRefresh: true
    // 启用下拉刷新
  },
  data() {
    return {
      feedList: [],
      page: 1,
      pageSize: 10,
      loadStatus: "more",
      hasMore: true,
      isRefreshing: false,
      // 下拉刷新状态
      expandedCommentId: null,
      // 当前展开评论的商品 ID
      commentsMap: {},
      // 存储各商品的评论 { goodsId: comments[] }
      commentInputs: {},
      // 存储各商品的评论输入 { goodsId: inputValue }
      userInfo: null
      // 当前登录用户信息
    };
  },
  onLoad() {
    this.getUserInfo();
    this.loadFeedList();
    this.handleFavorite();
  },
  onShow() {
    this.getUserInfo();
  },
  onPullDownRefresh() {
    this.onRefresh();
  },
  methods: {
    async getFavoriteCount(goodsList) {
      const promises = goodsList.map(async (item) => {
        var _a;
        try {
          const countRes = await util_api.api.favorite.count(item.id);
          let count = ((_a = countRes.data) == null ? void 0 : _a.data) ?? countRes.data;
          item.favoriteCount = parseInt(count) || 0;
        } catch (e) {
          item.favoriteCount = 0;
        }
      });
      await Promise.all(promises);
    },
    async loadFeedList() {
      if (!this.hasMore || this.loadStatus === "loading")
        return;
      this.loadStatus = "loading";
      try {
        const res = await util_api.api.goods.getList({
          page: this.page,
          pageSize: this.pageSize
        });
        let data = res.data || [];
        if (data.length === 0 || data.length < this.pageSize) {
          this.hasMore = false;
          this.loadStatus = "noMore";
        } else {
          this.loadStatus = "more";
        }
        await this.getFavoriteCount(data);
        if (this.userInfo) {
          await this.checkFavoritesStatus(data);
        }
        const newItems = data.map((item) => ({
          ...item,
          isFavorited: item.isFavorited || false,
          favoriteCount: parseInt(item.favoriteCount) || 0,
          commentCount: parseInt(item.commentCount) || 0
        }));
        if (this.page === 1) {
          this.feedList = newItems.sort((a, b) => {
            const timeA = new Date(a.createTime || 0).getTime();
            const timeB = new Date(b.createTime || 0).getTime();
            return timeB - timeA;
          });
        } else {
          this.feedList = [...this.feedList, ...newItems].sort((a, b) => {
            const timeA = new Date(a.createTime || 0).getTime();
            const timeB = new Date(b.createTime || 0).getTime();
            return timeB - timeA;
          });
        }
        this.updateCurrentUserFeedInfo();
      } catch (e) {
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
        this.loadStatus = "more";
      }
    },
    async checkFavoritesStatus(goodsList) {
      const promises = goodsList.map(async (item) => {
        try {
          const checkRes = await util_api.api.favorite.check(item.id);
          item.isFavorited = checkRes.data === true || checkRes.data === "true";
        } catch (e) {
          item.isFavorited = false;
        }
      });
      await Promise.all(promises);
    },
    // 下拉刷新
    async onRefresh() {
      this.isRefreshing = true;
      this.page = 1;
      this.hasMore = true;
      this.feedList = [];
      this.loadStatus = "more";
      try {
        await this.loadFeedList();
      } catch (e) {
        common_vendor.index.showToast({
          title: "刷新失败",
          icon: "none"
        });
      } finally {
        setTimeout(() => {
          this.isRefreshing = false;
          common_vendor.index.stopPullDownRefresh();
        }, 500);
      }
    },
    loadMore() {
      if (!this.hasMore) {
        return;
      }
      this.page++;
      this.loadFeedList();
    },
    getFeedNickname(feed) {
      return feed.username;
    },
    getImageClass(length, index) {
      if (length === 1)
        return "single";
      if (length === 2)
        return "double";
      return "triple";
    },
    feedImages(feed) {
      if (feed.images && feed.images.length > 0) {
        return feed.images;
      }
      if (feed.image) {
        return [feed.image];
      }
      return [];
    },
    previewImage(images, index) {
      common_vendor.index.previewImage({
        urls: images,
        current: index
      });
    },
    async handleFavorite(id) {
      const token = common_vendor.index.getStorageSync("token");
      if (!token) {
        common_vendor.index.showToast({
          title: "请先登录",
          icon: "none"
        });
        setTimeout(() => {
          common_vendor.index.navigateTo({
            url: "/pages/login/login"
          });
        }, 1500);
        return;
      }
      const feed = this.feedList.find((f) => f.id === id);
      if (!feed)
        return;
      try {
        if (feed.isFavorited) {
          await util_api.api.favorite.remove(id);
          feed.favoriteCount = Math.max(0, feed.favoriteCount - 1);
          feed.isFavorited = false;
        } else {
          await util_api.api.favorite.add(id);
          feed.favoriteCount++;
          feed.isFavorited = true;
        }
        common_vendor.index.showToast({
          title: feed.isFavorited ? "收藏成功" : "取消收藏",
          icon: "success"
        });
      } catch (e) {
        feed.isFavorited = !feed.isFavorited;
        if (feed.isFavorited) {
          feed.favoriteCount++;
        } else {
          feed.favoriteCount = Math.max(0, feed.favoriteCount - 1);
        }
        common_vendor.index.showToast({
          title: "操作失败",
          icon: "none"
        });
      }
    },
    async toggleComments(goodsId) {
      if (this.expandedCommentId === goodsId) {
        this.expandedCommentId = null;
      } else {
        this.expandedCommentId = goodsId;
        if (!this.commentsMap[goodsId]) {
          await this.loadComments(goodsId);
        }
      }
    },
    getComments(goodsId) {
      return this.commentsMap[goodsId] || [];
    },
    async loadComments(goodsId) {
      try {
        const res = await util_api.api.comment.getList(goodsId);
        this.commentsMap[goodsId] = res.data || [];
      } catch (e) {
        common_vendor.index.showToast({
          title: "加载评论失败",
          icon: "none"
        });
        this.commentsMap[goodsId] = [];
      }
    },
    getUserInfo() {
      this.userInfo = common_vendor.index.getStorageSync("userInfo");
    },
    updateCurrentUserFeedInfo() {
      if (!this.userInfo)
        return;
      const currentUserId = this.userInfo.id || this.userInfo.userId;
      if (!currentUserId)
        return;
      this.feedList.forEach((feed) => {
        const feedUserId = feed.userId || feed.user_id;
        if (feedUserId === currentUserId) {
          if (this.userInfo.avatar) {
            feed.avatar = this.userInfo.avatar;
          }
          if (this.userInfo.username) {
            feed.username = this.userInfo.username;
          }
        }
      });
    },
    async submitComment(goodsId) {
      if (!this.userInfo) {
        common_vendor.index.showToast({
          title: "请先登录",
          icon: "none"
        });
        setTimeout(() => {
          common_vendor.index.navigateTo({
            url: "/pages/login/login"
          });
        }, 1500);
        return;
      }
      const content = this.commentInputs[goodsId] || "";
      if (!content.trim()) {
        common_vendor.index.showToast({
          title: "请输入评论内容",
          icon: "none"
        });
        return;
      }
      try {
        const userId = this.userInfo.id || this.userInfo.userId;
        const res = await util_api.api.comment.add({
          goodsId,
          userId,
          content: content.trim()
        });
        if (!this.commentsMap[goodsId]) {
          this.commentsMap[goodsId] = [];
        }
        this.commentsMap[goodsId].unshift(res.data);
        this.commentInputs[goodsId] = "";
        const feed = this.feedList.find((f) => f.id === goodsId);
        if (feed) {
          feed.commentCount++;
        }
        common_vendor.index.showToast({
          title: "评论成功",
          icon: "success"
        });
      } catch (e) {
        common_vendor.index.showToast({
          title: "评论失败",
          icon: "none"
        });
      }
    },
    canDeleteComment(feed, comment) {
      if (!this.userInfo)
        return false;
      const currentUserId = this.userInfo.id || this.userInfo.userId;
      const commentUserId = comment.userId || comment.user_id;
      const feedUserId = feed.userId || feed.user_id;
      if (currentUserId === commentUserId)
        return true;
      if (currentUserId === feedUserId)
        return true;
      return false;
    },
    async deleteComment(goodsId, commentId) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条评论吗？",
        confirmColor: "#ff4d4f",
        success: async (res) => {
          if (res.confirm) {
            try {
              const userId = this.userInfo.id || this.userInfo.userId;
              await util_api.api.comment.delete(commentId, userId);
              this.commentsMap[goodsId] = this.commentsMap[goodsId].filter((c) => c.id !== commentId);
              const feed = this.feedList.find((f) => f.id === goodsId);
              if (feed) {
                feed.commentCount--;
              }
              common_vendor.index.showToast({
                title: "删除成功",
                icon: "success"
              });
            } catch (e) {
              common_vendor.index.showToast({
                title: "删除失败",
                icon: "none"
              });
            }
          }
        }
      });
    },
    handleFollow(id) {
      common_vendor.index.showToast({
        title: "关注功能开发中",
        icon: "none"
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
    a: common_vendor.f($data.feedList, (feed, k0, i0) => {
      return common_vendor.e({
        a: feed.avatar || feed.sellerAvatar || "/static/logo.png",
        b: common_vendor.t($options.getFeedNickname(feed)),
        c: common_vendor.t(feed.createTime),
        d: common_vendor.o(($event) => $options.handleFollow(feed.id), feed.id),
        e: common_vendor.t(feed.description),
        f: common_vendor.o(($event) => $options.goDetail(feed.id), feed.id),
        g: $options.feedImages(feed).length > 0
      }, $options.feedImages(feed).length > 0 ? {
        h: common_vendor.f($options.feedImages(feed), (img, index, i1) => {
          return {
            a: index,
            b: common_vendor.n($options.getImageClass($options.feedImages(feed).length, index)),
            c: img,
            d: common_vendor.o(($event) => $options.previewImage($options.feedImages(feed), index), index)
          };
        }),
        i: common_vendor.o(($event) => $options.goDetail(feed.id), feed.id)
      } : {}, {
        j: "dea7d214-0-" + i0,
        k: common_vendor.p({
          type: feed.isFavorited ? "heart-filled" : "heart",
          size: "40",
          color: feed.isFavorited ? "#ff4d4f" : "#999"
        }),
        l: common_vendor.t(feed.favoriteCount),
        m: common_vendor.o(($event) => $options.handleFavorite(feed.id), feed.id),
        n: "dea7d214-1-" + i0,
        o: common_vendor.p({
          type: $data.expandedCommentId === feed.id ? "chat-filled" : "chat",
          size: "40",
          color: "#999"
        }),
        p: common_vendor.t(feed.commentCount),
        q: common_vendor.o(($event) => $options.toggleComments(feed.id), feed.id),
        r: $data.expandedCommentId === feed.id
      }, $data.expandedCommentId === feed.id ? common_vendor.e({
        s: common_vendor.f($options.getComments(feed.id), (comment, k1, i1) => {
          return common_vendor.e({
            a: comment.avatar || comment.userAvatar || "/static/logo.png",
            b: common_vendor.t(comment.username || "未知用户"),
            c: common_vendor.t(comment.createTime || comment.time || ""),
            d: $options.canDeleteComment(feed, comment)
          }, $options.canDeleteComment(feed, comment) ? {
            e: common_vendor.o(($event) => $options.deleteComment(feed.id, comment.id), comment.id)
          } : {}, {
            f: common_vendor.t(comment.content || ""),
            g: comment.id
          });
        }),
        t: $options.getComments(feed.id).length === 0
      }, $options.getComments(feed.id).length === 0 ? {} : {}, {
        v: $data.userInfo
      }, $data.userInfo ? {
        w: common_vendor.o(($event) => $options.submitComment(feed.id), feed.id),
        x: $data.commentInputs[feed.id],
        y: common_vendor.o(($event) => $data.commentInputs[feed.id] = $event.detail.value, feed.id),
        z: common_vendor.o(($event) => $options.submitComment(feed.id), feed.id)
      } : {}) : {}, {
        A: feed.id
      });
    }),
    b: $data.feedList.length > 0
  }, $data.feedList.length > 0 ? {
    c: common_vendor.p({
      status: $data.loadStatus
    })
  } : {}, {
    d: $data.feedList.length === 0
  }, $data.feedList.length === 0 ? {} : {}, {
    e: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args), "93"),
    f: common_vendor.o((...args) => $options.onRefresh && $options.onRefresh(...args), "bc"),
    g: $data.isRefreshing
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/find/find.js.map
