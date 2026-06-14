"use strict";
const common_vendor = require("../common/vendor.js");
const util_request = require("./request.js");
const user = {
  login: (data) => util_request.request({
    url: "/user/login",
    method: "POST",
    data
  }),
  register: (data) => util_request.request({
    url: "/user/register",
    method: "POST",
    data
  }),
  getInfo: () => util_request.request({
    url: "/user/info",
    method: "GET"
  }),
  update: (data) => util_request.request({
    url: "/user/update",
    method: "PUT",
    data
  })
};
const goods = {
  getList: (params = {}) => util_request.request({
    url: "/goods/list",
    method: "GET",
    data: params
  }),
  getDetail: (id) => util_request.request({
    url: `/goods/detail/${id}`,
    method: "GET"
  }),
  add: (data) => util_request.request({
    url: "/goods/add",
    method: "POST",
    data
  }),
  delete: (id) => util_request.request({
    url: `/goods/delete/${id}`,
    method: "DELETE"
  }),
  update: (data) => util_request.request({
    url: "/goods/update",
    method: "PUT",
    data
  }),
  getByCategory: (categoryId, params = {}) => util_request.request({
    url: `/goods/category/${categoryId}`,
    method: "GET",
    data: params
  }),
  getGoodsByUserId: (userId) => util_request.request({
    url: `/goods/user/${userId}`,
    method: "GET"
  }),
  search: (params) => util_request.request({
    url: "/goods/search",
    method: "GET",
    data: params
  })
};
const category = {
  getList: () => util_request.request({
    url: "/category/list",
    method: "GET"
  })
};
const favorite = {
  add: (goodsId) => {
    const userInfo = common_vendor.index.getStorageSync("userInfo");
    const userId = (userInfo == null ? void 0 : userInfo.id) || (userInfo == null ? void 0 : userInfo.userId);
    return util_request.request({
      url: `/favorite/add?userId=${userId}&goodsId=${goodsId}`,
      method: "POST",
      data: {}
    });
  },
  remove: (goodsId) => {
    const userInfo = common_vendor.index.getStorageSync("userInfo");
    const userId = (userInfo == null ? void 0 : userInfo.id) || (userInfo == null ? void 0 : userInfo.userId);
    return util_request.request({
      url: `/favorite/remove?userId=${userId}&goodsId=${goodsId}`,
      method: "DELETE",
      data: {}
    });
  },
  getList: (userId) => util_request.request({
    url: `/favorite/list/${userId}`,
    method: "GET"
  }),
  check: (goodsId) => {
    const userInfo = common_vendor.index.getStorageSync("userInfo");
    const userId = userInfo.id;
    return util_request.request({
      url: `/favorite/check?userId=${userId}&goodsId=${goodsId}`,
      method: "GET"
    });
  },
  count: (goodsId) => util_request.request({
    url: `/favorite/count/${goodsId}`,
    method: "GET"
  })
};
const banner = {
  getList: () => util_request.request({
    url: "/banner/list",
    method: "GET"
  })
};
const comment = {
  add: (data) => util_request.request({
    url: "/comment/add",
    method: "POST",
    data
  }),
  getList: (goodsId) => util_request.request({
    url: `/comment/list/${goodsId}`,
    method: "GET"
  }),
  delete: (commentId, userId) => util_request.request({
    url: "/comment/delete",
    method: "DELETE",
    data: {
      commentId,
      userId
    }
  })
};
const chat = {
  getHistory: (senderId, receiverId, goodsId) => util_request.request({
    url: `/chat/history?senderId=${senderId}&receiverId=${receiverId}&goodsId=${goodsId}`,
    method: "GET"
  }),
  send: (data) => util_request.request({
    url: "/chat/send",
    method: "POST",
    data
  }),
  getChatList: () => util_request.request({
    url: "/chat/list",
    method: "GET"
  }),
  getUnreadCount: () => util_request.request({
    url: "/chat/unread",
    method: "GET"
  }),
  read(targetId) {
    return util_request.request({
      url: `/chat/read/${targetId}`,
      method: "POST"
    });
  }
};
const api = {
  user,
  goods,
  category,
  favorite,
  // message,
  banner,
  comment,
  chat
};
exports.api = api;
//# sourceMappingURL=../../.sourcemap/mp-weixin/util/api.js.map
