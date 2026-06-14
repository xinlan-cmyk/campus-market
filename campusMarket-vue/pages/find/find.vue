<template>
  <view class="find-container">
    <!-- 动态列表 -->
    <scroll-view 
      scroll-y 
      class="feed-scroll" 
      @scrolltolower="loadMore"
      refresher-enabled 
      @refresherrefresh="onRefresh"
      :refresher-triggered="isRefreshing"
    >
      <view class="feed-list">
        <view class="feed-item" v-for="feed in feedList" :key="feed.id">
          <!-- 用户信息 -->
          <view class="user-info">
            <image class="avatar" :src="feed.avatar || feed.sellerAvatar || '/static/logo.png'" mode="aspectFill">
            </image>
            <view class="user-detail">
              <text class="nickname">{{getFeedNickname(feed)}}</text>
              <text class="time">{{feed.createTime}}</text>
            </view>
            <view class="follow-btn" @click.stop="handleFollow(feed.id)">
              <text>+ 关注</text>
            </view>
          </view>

          <!-- 内容描述 -->
          <view class="feed-content" @click="goDetail(feed.id)">
            <text>{{feed.description}}</text>
          </view>

          <!-- 图片列表 -->
          <view class="image-grid" v-if="feedImages(feed).length > 0" @click="goDetail(feed.id)">
            <image v-for="(img, index) in feedImages(feed)" :key="index" class="feed-image"
              :class="getImageClass(feedImages(feed).length, index)" :src="img" mode="aspectFill"
              @click.stop="previewImage(feedImages(feed), index)"></image>
          </view>

          <!-- 互动栏 -->
          <view class="actions">
            <view class="action-item" @click.stop="handleFavorite(feed.id)">
              <uni-icons :type="feed.isFavorited ? 'heart-filled' : 'heart'" size="40"
                :color="feed.isFavorited ? '#ff4d4f' : '#999'" />
              <text>{{feed.favoriteCount}}</text>
            </view>
            <view class="action-item" @click.stop="toggleComments(feed.id)">
              <uni-icons :type="expandedCommentId === feed.id ? 'chat-filled' : 'chat'" size="40" color="#999" />
              <text>{{feed.commentCount}}</text>
            </view>
          </view>

          <!-- 评论下拉区域 -->
          <view class="comments-section" v-if="expandedCommentId === feed.id">
            <scroll-view scroll-y class="comment-list">
              <view class="comment-item" v-for="comment in getComments(feed.id)" :key="comment.id">
                <image class="comment-avatar" :src="comment.avatar || comment.userAvatar || '/static/logo.png'" mode="aspectFill"></image>
                <view class="comment-body">
                  <view class="comment-user-info">
                    <text class="comment-nickname">{{comment.username || '未知用户'}}</text>
                    <text class="comment-time">{{comment.createTime || comment.time || ''}}</text>
                    <view class="delete-btn" v-if="canDeleteComment(feed, comment)"
                      @click.stop="deleteComment(feed.id, comment.id)">
                      <text>删除</text>
                    </view>
                  </view>
                  <text class="comment-content-text">{{comment.content || ''}}</text>
                </view>
              </view>
              <view class="no-comment" v-if="getComments(feed.id).length === 0">
                <text>暂无评论</text>
              </view>
            </scroll-view>
            <view class="comment-input-area" v-if="userInfo">
              <input v-model="commentInputs[feed.id]" placeholder="发表评论" class="comment-input"
                @confirm="submitComment(feed.id)" />
              <button class="send-btn" @click="submitComment(feed.id)">发送</button>
            </view>
            <view class="no-login-hint" v-else>
              <text>登录后可发表评论</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 有数据时显示加载更多提示 -->
		<uni-load-more :status="loadStatus" v-if="feedList.length > 0"></uni-load-more>
		<!-- 没有数据时显示空状态 -->
		<view class="empty-state" v-if="feedList.length === 0">
			<text class="icon-list">&#xe62a;</text>
			<text class="empty-text">暂无动态</text>
		</view>
    </scroll-view>
  </view>
</template>

<script>
  import api from '@/util/api.js'

  export default {
    // 页面配置
    options: {
      pullToRefresh: true // 启用下拉刷新
    },
    data() {
      return {
        feedList: [],
        page: 1,
        pageSize: 10,
        loadStatus: 'more',
        hasMore: true,
        isRefreshing: false, // 下拉刷新状态
        expandedCommentId: null, // 当前展开评论的商品 ID
        commentsMap: {}, // 存储各商品的评论 { goodsId: comments[] }
        commentInputs: {}, // 存储各商品的评论输入 { goodsId: inputValue }
        userInfo: null // 当前登录用户信息
      }
    },
    onLoad() {
      this.getUserInfo()
      this.loadFeedList()
      this.handleFavorite()
    },
    onShow() {
      // 页面显示时刷新数据
      this.getUserInfo()
    },
    onPullDownRefresh() {
      // 处理下拉刷新
      this.onRefresh()
    },
    methods: {
      async getFavoriteCount(goodsList) {
        const promises = goodsList.map(async (item) => {
          try {
            const countRes = await api.favorite.count(item.id)
            let count = countRes.data?.data ?? countRes.data
            item.favoriteCount = parseInt(count) || 0
          } catch (e) {
            item.favoriteCount = 0
          }
        })
        await Promise.all(promises)
      },
      async loadFeedList() {
        // 防止重复请求：如果没有更多数据或正在加载中，直接返回
        if (!this.hasMore || this.loadStatus === 'loading') return

        this.loadStatus = 'loading'
        try {
          const res = await api.goods.getList({
            page: this.page,
            pageSize: this.pageSize
          })
          let data = res.data || []

          // 如果返回数据少于 pageSize，说明没有更多数据了
          if (data.length === 0 || data.length < this.pageSize) {
            this.hasMore = false
            this.loadStatus = 'noMore'
          } else {
            this.loadStatus = 'more'
          }

          // 先获取收藏数量（无论是否登录）
          await this.getFavoriteCount(data)

          // 用户登录后再检查收藏状态
          if (this.userInfo) {
            await this.checkFavoritesStatus(data)
          }

          // 处理新加载的数据
          const newItems = data.map(item => ({
            ...item,
            isFavorited: item.isFavorited || false,
            favoriteCount: parseInt(item.favoriteCount) || 0,
            commentCount: parseInt(item.commentCount) || 0
          }))
          
          if (this.page === 1) {
            // 第一页：按时间倒序排序（最新的在前）
            this.feedList = newItems.sort((a, b) => {
              const timeA = new Date(a.createTime || 0).getTime()
              const timeB = new Date(b.createTime || 0).getTime()
              return timeB - timeA
            })
          } else {
            // 加载更多：合并后重新按时间倒序排序
            this.feedList = [...this.feedList, ...newItems].sort((a, b) => {
              const timeA = new Date(a.createTime || 0).getTime()
              const timeB = new Date(b.createTime || 0).getTime()
              return timeB - timeA
            })
          }

          // 更新当前用户发布动态的最新信息
          this.updateCurrentUserFeedInfo()
        } catch (e) {
          uni.showToast({
            title: '加载失败',
            icon: 'none'
          })
          this.loadStatus = 'more'
        }
      },
      async checkFavoritesStatus(goodsList) {
        const promises = goodsList.map(async (item) => {
          try {
            const checkRes = await api.favorite.check(item.id)
            item.isFavorited =
              checkRes.data === true ||
              checkRes.data === 'true'
          } catch (e) {
            item.isFavorited = false
          }
        })

        await Promise.all(promises)
      },
      // 下拉刷新
      async onRefresh() {
        this.isRefreshing = true
        this.page = 1
        this.hasMore = true
        this.feedList = []
        this.loadStatus = 'more'
        
        try {
          await this.loadFeedList()
        } catch (e) {
          uni.showToast({
            title: '刷新失败',
            icon: 'none'
          })
        } finally {
          // 延迟结束刷新状态，让用户体验更好
          setTimeout(() => {
            this.isRefreshing = false
            // 停止下拉刷新动画
            uni.stopPullDownRefresh()
          }, 500)
        }
      },
      
      loadMore() {
        // 如果没有更多数据，不再发起请求
        if (!this.hasMore) {
          return
        }
        this.page++
        this.loadFeedList()
      },
      getFeedNickname(feed) {
        return feed.username
      },
      getImageClass(length, index) {
        if (length === 1) return 'single'
        if (length === 2) return 'double'
        return 'triple'
      },
      feedImages(feed) {
        // 兼容 images 数组和 image 单张图片字段
        if (feed.images && feed.images.length > 0) {
          return feed.images
        }
        if (feed.image) {
          return [feed.image]
        }
        return []
      },
      previewImage(images, index) {
        uni.previewImage({
          urls: images,
          current: index
        })
      },
      async handleFavorite(id) {
        // 检查登录状态
        const token = uni.getStorageSync('token')
        if (!token) {
          uni.showToast({
            title: '请先登录',
            icon: 'none'
          })
          setTimeout(() => {
            uni.navigateTo({
              url: '/pages/login/login'
            })
          }, 1500)
          return
        }

        const feed = this.feedList.find(f => f.id === id)
        if (!feed) return

        try {
          if (feed.isFavorited) {
            await api.favorite.remove(id)
            // 本地更新收藏数量
            feed.favoriteCount = Math.max(0, feed.favoriteCount - 1)
            feed.isFavorited = false
          } else {
            await api.favorite.add(id)
            // 本地更新收藏数量
            feed.favoriteCount++
            feed.isFavorited = true
          }
          uni.showToast({
            title: feed.isFavorited ? '收藏成功' : '取消收藏',
            icon: 'success'
          })
        } catch (e) {
          // 如果接口失败，恢复状态
          feed.isFavorited = !feed.isFavorited
          if (feed.isFavorited) {
            feed.favoriteCount++
          } else {
            feed.favoriteCount = Math.max(0, feed.favoriteCount - 1)
          }
          uni.showToast({
            title: '操作失败',
            icon: 'none'
          })
        }
      },
      async toggleComments(goodsId) {
        // 切换评论展开状态
        if (this.expandedCommentId === goodsId) {
          this.expandedCommentId = null
        } else {
          this.expandedCommentId = goodsId
          // 如果还没加载过评论，先加载
          if (!this.commentsMap[goodsId]) {
            await this.loadComments(goodsId)
          }
        }
      },
      getComments(goodsId) {
        // 获取指定商品的评论列表
        return this.commentsMap[goodsId] || []
      },

      async loadComments(goodsId) {
        try {
          const res = await api.comment.getList(goodsId)
          this.commentsMap[goodsId] = res.data || []
        } catch (e) {
          uni.showToast({
            title: '加载评论失败',
            icon: 'none'
          })
          this.commentsMap[goodsId] = []
        }
      },
      getUserInfo() {
        this.userInfo = uni.getStorageSync('userInfo')
      },
      updateCurrentUserFeedInfo() {
        // 如果用户已登录，更新当前用户发布的动态信息为最新
        if (!this.userInfo) return

        const currentUserId = this.userInfo.id || this.userInfo.userId
        if (!currentUserId) return

        this.feedList.forEach(feed => {
          const feedUserId = feed.userId || feed.user_id
          if (feedUserId === currentUserId) {
            // 用最新的用户信息更新动态
            if (this.userInfo.avatar) {
              feed.avatar = this.userInfo.avatar
            }
            if (this.userInfo.username) {
              feed.username = this.userInfo.username
            }
          }
        })
      },
      async submitComment(goodsId) {
        // 检查登录状态
        if (!this.userInfo) {
          uni.showToast({
            title: '请先登录',
            icon: 'none'
          })
          setTimeout(() => {
            uni.navigateTo({
              url: '/pages/login/login'
            })
          }, 1500)
          return
        }

        const content = this.commentInputs[goodsId] || ''
        if (!content.trim()) {
          uni.showToast({
            title: '请输入评论内容',
            icon: 'none'
          })
          return
        }

        try {
          const userId = this.userInfo.id || this.userInfo.userId
          const res = await api.comment.add({
            goodsId: goodsId,
            userId: userId,
            content: content.trim()
          })

          // 更新评论列表
          if (!this.commentsMap[goodsId]) {
            this.commentsMap[goodsId] = []
          }
          this.commentsMap[goodsId].unshift(res.data)
          this.commentInputs[goodsId] = ''

          // 更新商品的评论数
          const feed = this.feedList.find(f => f.id === goodsId)
          if (feed) {
            feed.commentCount++
          }

          uni.showToast({
            title: '评论成功',
            icon: 'success'
          })
        } catch (e) {
          uni.showToast({
            title: '评论失败',
            icon: 'none'
          })
        }
      },
      canDeleteComment(feed, comment) {
        // 未登录不能删除
        if (!this.userInfo) return false

        const currentUserId = this.userInfo.id || this.userInfo.userId
        const commentUserId = comment.userId || comment.user_id
        const feedUserId = feed.userId || feed.user_id

        // 可以删除自己发表的评论
        if (currentUserId === commentUserId) return true

        // 可以删除自己商品下的任何评论
        if (currentUserId === feedUserId) return true

        return false
      },
      async deleteComment(goodsId, commentId) {
        uni.showModal({
          title: '确认删除',
          content: '确定要删除这条评论吗？',
          confirmColor: '#ff4d4f',
          success: async (res) => {
            if (res.confirm) {
              try {
                const userId = this.userInfo.id || this.userInfo.userId
                await api.comment.delete(commentId, userId)

                // 更新评论列表
                this.commentsMap[goodsId] = this.commentsMap[goodsId].filter(c => c.id !== commentId)

                // 更新商品的评论数
                const feed = this.feedList.find(f => f.id === goodsId)
                if (feed) {
                  feed.commentCount--
                }

                uni.showToast({
                  title: '删除成功',
                  icon: 'success'
                })
              } catch (e) {
                uni.showToast({
                  title: '删除失败',
                  icon: 'none'
                })
              }
            }
          }
        })
      },
      handleFollow(id) {
        uni.showToast({
          title: '关注功能开发中',
          icon: 'none'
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
  @import '/static/customicons.css';

  .find-container {
    min-height: 100vh;
    background: #f5f5f5;
  }

  /* 滚动区域 */
  .feed-scroll {
    height: 100vh;
  }

  /* 动态列表 */
  .feed-list {
    padding: 20rpx;
  }

  /* 动态项 */
  .feed-item {
    background: #fff;
    border-radius: 16rpx;
    padding: 24rpx;
    margin-bottom: 20rpx;
  }

  /* 用户信息 */
  .user-info {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
  }

  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    background: #f5f5f5;
  }

  .user-detail {
    flex: 1;
    margin-left: 20rpx;
    display: flex;
    flex-direction: column;
  }

  .nickname {
    font-size: 30rpx;
    color: #333;
    font-weight: bold;
  }

  .user-detail .time {
    font-size: 24rpx;
    color: #999;
    margin-top: 6rpx;
  }

  .follow-btn {
    background: linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%);
    padding: 12rpx 28rpx;
    border-radius: 40rpx;
  }

  .follow-btn text {
    font-size: 24rpx;
    color: #fff;
  }

  /* 内容描述 */
  .feed-content {
    font-size: 28rpx;
    color: #333;
    line-height: 1.6;
    margin-bottom: 20rpx;
  }

  /* 图片网格 */
  .image-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10rpx;
    margin-bottom: 20rpx;
  }

  .feed-image {
    width: calc(33.33% - 7rpx);
    height: 220rpx;
    border-radius: 12rpx;
    background: #f5f5f5;
  }

  .feed-image.single {
    width: 100%;
    height: 400rpx;
  }

  .feed-image.double {
    width: calc(50% - 5rpx);
    height: 280rpx;
  }

  /* 互动栏 */
  .actions {
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding-top: 20rpx;
    border-top: 1rpx solid #f5f5f5;
  }

  .action-item {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: #999;
  }

  .action-item text {
    margin-left: 8rpx;
  }

  /* 评论下拉区域 */
  .comments-section {
    background: #fafafa;
    padding: 20rpx;
    border-radius: 0 0 16rpx 16rpx;
    margin-top: -20rpx;
    margin-bottom: 20rpx;
  }

  .comment-list {
    max-height: 400rpx;
  }

  .comment-item {
    display: flex;
    margin-bottom: 20rpx;
  }

  .comment-avatar {
    width: 60rpx;
    height: 60rpx;
    border-radius: 50%;
    background: #f5f5f5;
  }

  .comment-body {
    flex: 1;
    margin-left: 16rpx;
  }

  .comment-user-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8rpx;
  }

  .comment-nickname {
    font-size: 24rpx;
    color: #333;
    font-weight: bold;
  }

  .comment-time {
    font-size: 20rpx;
    color: #999;
  }

  .comment-content-text {
    font-size: 26rpx;
    color: #333;
    line-height: 1.5;
  }

  .delete-btn {
    padding: 6rpx 16rpx;
    background: #fff0f0;
    border-radius: 8rpx;
  }

  .delete-btn text {
    font-size: 22rpx;
    color: #ff4d4f;
  }

  .no-comment {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 30rpx;
    font-size: 26rpx;
    color: #999;
  }

  .no-login-hint {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx;
    font-size: 24rpx;
    color: #999;
    background: #f5f5f5;
    border-radius: 32rpx;
  }

  .comment-input-area {
    display: flex;
    align-items: center;
    padding: 16rpx 0;
    border-top: 1rpx solid #f0f0f0;
  }

  .comment-input {
    flex: 1;
    height: 64rpx;
    background: #fff;
    border-radius: 32rpx;
    padding: 0 24rpx;
    font-size: 26rpx;
  }

  .send-btn {
    margin-left: 16rpx;
    padding: 12rpx 32rpx;
    background: #667eea;
    color: #fff;
    border-radius: 32rpx;
    font-size: 26rpx;
    border: none;
  }

  .send-btn::after {
    border: none;
  }

  /* 空状态图标 */
  .icon-list {
    font-family: 'customicons' !important;
    font-size: 40rpx;
    speak: none;
    font-style: normal;
    font-weight: normal;
    font-variant: normal;
    text-transform: none;
    line-height: 1;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* 空状态 */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 200rpx 0;
  }

  .empty-text {
    font-size: 28rpx;
    color: #ccc;
    margin-top: 20rpx;
  }
  
  /* 加载更多状态文字 */
  ::v-deep .uni-load-more__content {
    color: #999;
    font-size: 26rpx;
  }
</style>