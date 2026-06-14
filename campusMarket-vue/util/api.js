import request from './request'

// 用户相关
const user = {
  login: (data) => request({
    url: '/user/login',
    method: 'POST',
    data
  }),
  register: (data) => request({
    url: '/user/register',
    method: 'POST',
    data
  }),
  getInfo: () => request({
    url: '/user/info',
    method: 'GET'
  }),
  update: (data) => request({
    url: '/user/update',
    method: 'PUT',
    data
  })
}

// 商品相关
const goods = {
  getList: (params = {}) => request({
    url: '/goods/list',
    method: 'GET',
    data: params
  }),
  getDetail: (id) => request({
    url: `/goods/detail/${id}`,
    method: 'GET'
  }),
  add: (data) => request({
    url: '/goods/add',
    method: 'POST',
    data
  }),
  delete: (id) => request({
    url: `/goods/delete/${id}`,
    method: 'DELETE'
  }),
  update: (data) => request({
    url: '/goods/update',
    method: 'PUT',
    data
  }),
  getByCategory: (categoryId, params = {}) => request({
    url: `/goods/category/${categoryId}`,
    method: 'GET',
    data: params
  }),
  getGoodsByUserId: (userId) => request({
    url: `/goods/user/${userId}`,
    method: 'GET'
  }),
  search: (params) => request({
    url: '/goods/search',
    method: 'GET',
    data: params
  })
}

// 分类相关
const category = {
  getList: () => request({
    url: '/category/list',
    method: 'GET'
  })
}

// 收藏相关
const favorite = {
  add: (goodsId) => {
    const userInfo = uni.getStorageSync('userInfo')
    const userId = userInfo?.id || userInfo?.userId
    return request({
      url: `/favorite/add?userId=${userId}&goodsId=${goodsId}`,
      method: 'POST',
      data: {}
    })
  },
  remove: (goodsId) => {
    const userInfo = uni.getStorageSync('userInfo')
    const userId = userInfo?.id || userInfo?.userId
    return request({
      url: `/favorite/remove?userId=${userId}&goodsId=${goodsId}`,
      method: 'DELETE',
      data: {}
    })
  },
  getList: (userId) => request({
    url: `/favorite/list/${userId}`,
    method: 'GET'
  }),
  check: (goodsId) => {
    const userInfo = uni.getStorageSync('userInfo')
    const userId = userInfo.id
    return request({
      url: `/favorite/check?userId=${userId}&goodsId=${goodsId}`,
      method: 'GET'
    })
  },
  count: (goodsId) => request({
    url: `/favorite/count/${goodsId}`,
    method: 'GET'
  })
}

// 首页轮播
const banner = {
  getList: () => request({
    url: '/banner/list',
    method: 'GET'
  })
}

// 评论相关
const comment = {
  add: (data) => request({
    url: '/comment/add',
    method: 'POST',
    data
  }),
  getList: (goodsId) => request({
    url: `/comment/list/${goodsId}`,
    method: 'GET'
  }),
  delete: (commentId, userId) => request({
    url: '/comment/delete',
    method: 'DELETE',
    data: {
      commentId,
      userId
    }
  })
}



// 聊天相关
const chat = {
  getHistory: (senderId, receiverId, goodsId) => request({
    url: `/chat/history?senderId=${senderId}&receiverId=${receiverId}&goodsId=${goodsId}`,
    method: 'GET'
  }),
  send: (data) => request({
    url: '/chat/send',
    method: 'POST',
    data
  }),
  getChatList: () => request({
    url: '/chat/list',
    method: 'GET'
  }),
  getUnreadCount: () => request({
    url: '/chat/unread',
    method: 'GET'
  }),
  read(targetId) {
  	return request({
  		url: `/chat/read/${targetId}`,
  		method: 'POST'
  	})
  }
}

export default {
  user,
  goods,
  category,
  favorite,
  // message,
  banner,
  comment,
  chat
}