<template>
  <view class="favorite-container">
    <view class="header">
      <view class="count">共 {{favoriteList.length}} 个商品</view>
    </view>

    <view v-if="favoriteList.length === 0" class="empty">
      <image src="/static/favorites.png" mode="aspectFit"></image>
      <view class="empty-text">暂无收藏</view>
      <view class="empty-tip">去首页逛逛吧</view>
    </view>

    <view v-else class="favorite-list">
      <view class="favorite-item" v-for="item in favoriteList" :key="item.id" @click="goDetail(item.goodsId)">
        <image class="goods-image" :src="item.image" mode="aspectFill"></image>
        <view class="goods-info">
          <view class="goods-title">{{item.title}}</view>
          <view class="goods-price">¥{{item.price}}</view>
          <view class="goods-meta">
            <text class="seller">{{item.sellerName}}</text>
            <text class="time">{{item.createTime}}</text>
          </view>
        </view>
        <view class="delete-btn" @click.stop="removeFavorite(item.goodsId)">
          <uni-icons type="heart-filled" size="24" color="#ff4d4f"></uni-icons>
        </view>
      </view>
    </view>

    <uni-load-more :status="loadStatus"></uni-load-more>
  </view>
</template>

<script>
  import api from '@/util/api.js'

  export default {
    data() {
      return {
        favoriteList: [],
        page: 1,
        pageSize: 10,
        loadStatus: 'more'
      }
    },
    onLoad() {
      this.checkLogin()
      this.loadFavorites()
    },
    onUnload() {
      // 获取页面栈，更新上一页的收藏数量
      const pages = getCurrentPages()
      if (pages.length >= 2) {
        const prevPage = pages[pages.length - 2]
        if (prevPage.route === 'pages/mine/mine') {
          prevPage.setData && prevPage.setData({
            favoriteCount: this.favoriteList.length
          })
        }
      }
    },
    onPullDownRefresh() {
      this.page = 1
      this.loadFavorites()
    },
    onReachBottom() {
      if (this.loadStatus === 'more') {
        this.page++
        this.loadFavorites()
      }
    },
    methods: {
      checkLogin() {
        const token = uni.getStorageSync('token')
        if (!token) {
          uni.showModal({
            title: '提示',
            content: '请先登录',
            success: (res) => {
              if (res.confirm) {
                uni.navigateTo({
                  url: '/pages/login/login'
                })
              } else {
                uni.switchTab({
                  url: '/pages/index/index'
                })
              }
            }
          })
        }
      },
      async loadFavorites() {
        if (this.loadStatus === 'loading') return
        this.loadStatus = 'loading'

        // 获取当前登录用户信息
        this.userInfo = uni.getStorageSync('userInfo')

        const userId = this.userInfo.id

        try {
          const res = await api.favorite.getList(userId)
          const favoriteData = res.data || []

          // 获取每个收藏商品的详细信息
          const goodsList = await Promise.all(
            favoriteData.map(async (item) => {
              const goodsRes = await api.goods.getDetail(item.goodsId)
              return {
                ...goodsRes.data,
                createTime: item.createTime,
                goodsId: item.goodsId
              }
            })
          )
          if (this.page === 1) {
            this.favoriteList = goodsList
            uni.stopPullDownRefresh()
          } else {
            this.favoriteList = [...this.favoriteList, ...goodsList]
          }
          this.loadStatus = favoriteData.length < this.pageSize ? 'noMore' : 'more'
        } catch (e) {
          if (this.page === 1) {
            uni.stopPullDownRefresh()
          }
          this.loadStatus = 'noMore'
          uni.showToast({
            title: '加载收藏失败',
            icon: 'none'
          })
        }
      },
      async removeFavorite(goodsId) {
        uni.showModal({
          title: '提示',
          content: '确定取消收藏吗？',
          success: async (res) => {
            if (res.confirm) {
              try {
                await api.favorite.remove(goodsId)
                this.favoriteList = this.favoriteList.filter(item => item.goodsId !== goodsId)
                uni.showToast({
                  title: '取消收藏',
                  icon: 'success'
                })
              } catch (e) {
                this.favoriteList = this.favoriteList.filter(item => item.goodsId !== goodsId)
                uni.showToast({
                  title: '取消收藏',
                  icon: 'success'
                })
              }
            }
          }
        })
      },
      goDetail(id) {
        uni.navigateTo({
          url: `/pages/detail/detail?id=${id}`
        })
      }
    }
  }
</script>

<style lang="scss">
  .favorite-container {
    min-height: 100vh;
    background: #f5f5f5;
  }

  .header {
    background: #fff;
    padding: 30rpx;
    margin-bottom: 20rpx;
  }

  .title {
    font-size: 32rpx;
    color: #333;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .count {
    font-size: 26rpx;
    color: #999;
  }

  .empty {
    text-align: center;
    padding: 100rpx 0;

    image {
      width: 200rpx;
      height: 200rpx;
      opacity: 0.3;
    }

    .empty-text {
      font-size: 32rpx;
      color: #999;
      margin-top: 30rpx;
    }

    .empty-tip {
      font-size: 26rpx;
      color: #666;
      margin-top: 20rpx;
    }
  }

  .favorite-list {
    padding: 20rpx;
  }

  .favorite-item {
    background: #fff;
    border-radius: 12rpx;
    padding: 20rpx;
    margin-bottom: 20rpx;
    display: flex;
    align-items: center;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  }

  .goods-image {
    width: 160rpx;
    height: 160rpx;
    border-radius: 12rpx;
    background: #f5f5f5;
  }

  .goods-info {
    flex: 1;
    margin-left: 20rpx;
  }

  .goods-title {
    font-size: 28rpx;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    margin-bottom: 10rpx;
  }

  .goods-price {
    font-size: 32rpx;
    color: #ff4d4f;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .goods-meta {
    display: flex;
    font-size: 22rpx;
    color: #999;

    text {
      margin-right: 20rpx;
    }
  }

  .delete-btn {
    padding: 10rpx;
  }
</style>