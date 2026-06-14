<template>
  <view class="container">
    <view class="header">
      <view class="search-box" @click="goSearch">
        <uni-icons type="search" size="18" color="#999"></uni-icons>
        <text class="search-text">搜索商品</text>
      </view>
    </view>

    <swiper class="banner" indicator-dots autoplay circular :interval="3000">
      <swiper-item v-for="(item, index) in bannerList" :key="index">
        <image :src="item.image" mode="aspectFill" lazy-load></image>
      </swiper-item>
    </swiper>

    <view class="category-section">
      <view class="category-item" v-for="item in categoryList" :key="item.id" @click="goCategory(item.id)">
        <image :src="item.icon" mode="aspectFit" lazy-load></image>
        <text>{{item.name}}</text>
      </view>
    </view>

    <view class="goods-section">
      <view class="section-title">最新发布</view>
      <view class="goods-list">
        <view class="goods-item" v-for="item in goodsList" :key="item.id" @click="goDetail(item.id)">
          <image class="goods-image" :src="item.image" mode="aspectFill" lazy-load></image>
          <view class="goods-info">
            <view class="goods-title">{{item.title}}</view>
            <view class="goods-price">¥{{item.price}}</view>
            <view class="goods-meta">
              <text class="seller">{{item.sellerName}}</text>
              <text class="time">{{item.createTime}}</text>
            </view>
          </view>
        </view>
      </view>
      <uni-load-more :status="loadStatus"></uni-load-more>
    </view>
  </view>
</template>

<script>
  import api from '@/util/api.js'

  export default {
    data() {
      return {
        hasMore: true,
        bannerList: [{
            image: '/static/c1.png'
          },
          {
            image: '/static/c2.png'
          },
          {
            image: '/static/c3.png'
          }
        ],
        categoryList: [],
        // cicon 文件夹下的 PNG 图标文件名列表
        iconFiles: ['icon1.png', 'icon2.png', 'icon3.png', 'icon4.png', 'icon5.png', 'icon6.png', 'icon7.png',
          'icon8.png'
        ],
        // 默认分类数据（作为 fallback）
        defaultCategories: [{
            id: 1,
            name: '数码'
          },
          {
            id: 2,
            name: '服饰'
          },
          {
            id: 3,
            name: '图书'
          },
          {
            id: 4,
            name: '运动'
          },
          {
            id: 5,
            name: '生活'
          },
          {
            id: 6,
            name: '食品'
          },
          {
            id: 7,
            name: '美妆'
          },
          {
            id: 8,
            name: '其他'
          }
        ],
        goodsList: [],
        page: 1,
        pageSize: 10,
        loadStatus: 'more',
        isRefresh: false
      }
    },
    onLoad() {
      this.loadBanners()
      this.loadCategories()
      this.loadGoods()
      this.initPage()
    },
    onShow() {
      // 页面显示时刷新列表
      this.page = 1
      this.isRefresh = true
      this.loadGoods()
      this.hasMore = true
    },
    onPullDownRefresh() {
      this.page = 1
      this.isRefresh = true
      this.hasMore = true
      this.loadGoods()
    },
    onReachBottom() {
      if (!this.hasMore) return
      if (this.loadStatus === 'more') {
        this.page++
        this.loadGoods()
      }
    },
    methods: {

      async initPage() {
        // 使用 Promise.all 并行请求
        const [bannerRes, categoryRes] = await Promise.all([
          this.loadBanners(),
          this.loadCategories()
        ])

        // 先渲染分类和轮播图
        if (bannerRes) this.bannerList = bannerRes
        if (categoryRes) this.categoryList = categoryRes

        // 商品列表可以稍晚加载，不阻塞首屏
        setTimeout(() => {
          this.loadGoods()
        }, 300)
      },

      async loadBanners() {
        try {
          const res = await api.banner.getList()
          return res.data || this.bannerList
        } catch {
          return this.bannerList // 使用默认数据
        }
      },

      async loadCategories() {
        try {
          const res = await api.category.getList()
          return this.processCategories(res.data || this.defaultCategories)
        } catch {
          return this.processCategories(this.defaultCategories)
        }
      },

      processCategories(categories) {
        return categories.map((item, index) => ({
          ...item,
          icon: `/static/cicon/${this.iconFiles[index % this.iconFiles.length]}`
        }))
      },
      async loadBanners() {
        try {
          const res = await api.banner.getList()
          this.bannerList = res.data || this.bannerList
        } catch (e) {
          console.log('加载轮播图失败，使用默认数据')
        }
      },
      async loadCategories() {
        try {
          const res = await api.category.getList()
          // 使用后端数据或默认数据
          const categories = res.data && res.data.length > 0 ? res.data : this.defaultCategories

          // 定义 id 到图标名称的映射表
          // 遍历数据，动态注入 icon 路径（使用 static/cicon/ 下的 PNG 图标）
          this.categoryList = categories.map((item, index) => {
            return {
              ...item,
              // 循环使用 cicon 文件夹下的 PNG 图标
              icon: `/static/cicon/${this.iconFiles[index % this.iconFiles.length]}`
            }
          })
        } catch (e) {
          console.log('加载分类失败，使用默认数据')
          // 使用默认分类数据
          // 使用默认分类数据，循环注入 cicon 图标
          this.categoryList = this.defaultCategories.map((item, index) => ({
            ...item,
            icon: `/static/cicon/${this.iconFiles[index % this.iconFiles.length]}`
          }))
        }
      },
      async loadGoods() {
        if (this.loadStatus === 'loading') return
        this.loadStatus = 'loading'
        try {
          const res = await api.goods.getList({
            page: this.page,
            pageSize: this.pageSize
          })
          if (this.isRefresh) {
            this.goodsList = res.data || []
            this.isRefresh = false
            uni.stopPullDownRefresh()
          } else {
            this.goodsList = [...this.goodsList, ...(res.data || [])]
          }
          // 如果返回空数组或数据长度小于每页大小，说明已经到底
          const list = res.data || []

          if (this.isRefresh) {
            this.goodsList = list
            this.isRefresh = false
            uni.stopPullDownRefresh()
          } else {
            this.goodsList = [...this.goodsList, ...list]
          }

          // 当前页数据不足 pageSize，说明已经到底
          if (list.length < this.pageSize) {
            this.hasMore = false
            this.loadStatus = 'noMore'
          } else {
            this.hasMore = true
            this.loadStatus = 'more'
          }
        } catch (e) {
          this.loadStatus = 'more'
          if (this.isRefresh) {
            uni.stopPullDownRefresh()
          }
          uni.showToast({
            title: '加载商品失败',
            icon: 'none'
          })
        }
      },
      goSearch() {
        uni.navigateTo({
          url: '/pages/search/search'
        })
      },
      goCategory(categoryId) {
        uni.navigateTo({
          url: `/pages/category/category?id=${categoryId}`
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
  .container {
    background-color: #f5f5f5;
    min-height: 100vh;
  }

  .header {
    background: #fff;
    padding: 20rpx 30rpx;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .search-box {
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 40rpx;
    padding: 16rpx 30rpx;
  }

  .search-text {
    margin-left: 16rpx;
    color: #999;
    font-size: 28rpx;
  }

  .banner {
    width: 100%;
    height: 320rpx;
    margin: 20rpx 0;

    image {
      width: 100%;
      height: 100%;
    }
  }

  .category-section {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-around;
    background: #fff;
    padding: 24rpx 10rpx;
    margin-bottom: 20rpx;
    border-radius: 16rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
  }

  .category-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 25%;
    padding: 16rpx 0;
    border-radius: 12rpx;
    transition: all 0.3s ease;

    &:active {
      background-color: #f5f7fa;
      transform: scale(0.95);
    }

    image {
      width: 72rpx;
      height: 72rpx;
      margin-bottom: 12rpx;
      border-radius: 16rpx;

      padding: 8rpx;
    }

    text {
      font-size: 24rpx;
      color: #333;
      font-weight: 500;
      text-align: center;
    }
  }

  .goods-section {
    background: #fff;
    padding: 20rpx;
  }

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
    padding-left: 10rpx;
  }

  .goods-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .goods-item {
    width: 48%;
    background: #fff;
    border-radius: 12rpx;
    overflow: hidden;
    margin-bottom: 20rpx;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  }

  .goods-image {
    width: 100%;
    height: 340rpx;
    background: #f5f5f5;
  }

  .goods-info {
    padding: 16rpx;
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
    justify-content: space-between;
    font-size: 22rpx;
    color: #999;
  }
</style>