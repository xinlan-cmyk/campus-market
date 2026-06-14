d:\uni-app\campusMarket\pages\message\message.vue
<template>
  <view class="message-container">
    <!-- <view class="header">
			<view class="title">消息通知</view>
			<view class="unread" v-if="totalUnread > 0">{{totalUnread}} 条未读</view>
		</view> -->

    <!-- 聊天消息 -->
    <view class="section" v-if="chatList.length > 0">
      <view class="section-header">聊天消息</view>
      <view class="chat-list">
        <view class="chat-item" v-for="item in chatList" :key="item.id" @click="goToChat(item)">
          <image class="chat-avatar" :src="item.avatar || '/static/logo.png'" mode="aspectFill"></image>
          <view class="chat-info">
            <view class="chat-title">{{item.displayName || item.username}}</view>
            <view class="chat-desc">{{item.lastMessage || '暂无消息'}}</view>
          </view>
          <view class="chat-right">
            <view class="chat-time">{{item.lastTime}}</view>
            <view class="chat-unread" v-if="item.unreadCount > 0">{{item.unreadCount}}</view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="chatList.length === 0" class="empty">
      <uni-icons type="chat" size="80" color="#999"></uni-icons>
      <view class="empty-text">暂无消息</view>
    </view>
  </view>
</template>

<script>
  import api from '@/util/api.js'

  export default {
    data() {
      return {
        chatList: [],
        chatUnreadCount: 0,
        totalUnread: 0,
        isLogin: false
      }
    },
    onLoad() {
      this.checkLogin()
    },
    onShow() {
      if (this.isLogin) {
        this.loadChatList()
        this.loadUnreadCount()
      }
    },
    onPullDownRefresh() {
      if (!this.isLogin) return
      this.loadChatList()
      this.loadUnreadCount()
      uni.stopPullDownRefresh()
    },
    methods: {
      checkLogin() {
        const token = uni.getStorageSync('token')
        if (!token) {
          uni.showModal({
            title: '提示',
            content: '请先登录后查看消息',
            showCancel: false,
            success: () => {
              uni.switchTab({
                url: '/pages/index/index'
              })
            }
          })
          this.isLogin = false
        } else {
          this.isLogin = true
          this.loadChatList()
          this.loadUnreadCount()
        }
      },
      async loadChatList() {
        try {
          const res = await api.chat.getChatList()

          console.log('当前登录用户：',
            uni.getStorageSync('userInfo'))

          console.log('聊天列表原始数据：',
            res.data)

          this.chatList = (res.data || []).map(item => {

            return {
              ...item,

              // 显示名称直接使用后端返回的用户名
              displayName: item.username || `用户${item.targetId}`,

              // 聊天对象ID
              displayId: item.targetId,

              // 默认头像
              avatar: '/static/logo.png'
            }
          })

          console.log(
            '处理后的聊天列表：',
            this.chatList
          )

        } catch (e) {

          console.error(
            '加载聊天列表失败',
            e
          )

          uni.showToast({
            title: '聊天列表加载失败',
            icon: 'none'
          })
        }
      },
      async loadUnreadCount() {
        try {
          const chatRes = await api.chat.getUnreadCount()
          this.chatUnreadCount = chatRes.data || 0
          this.totalUnread = this.chatUnreadCount

          // 更新tabBar消息提醒
          if (this.totalUnread > 0) {
            uni.setTabBarBadge({
              index: 3,
              text: this.totalUnread > 99 ? '99+' : String(this.totalUnread)
            })
          } else {
            uni.removeTabBarBadge({
              index: 3
            })
          }
        } catch (e) {
          console.error('获取未读计数失败', e)
        }
      },
      goToChat(item) {
        console.log('聊天列表项数据:', item)

        // 使用处理后的 displayId 和 displayName
        const receiverId = item.displayId || item.targetId
        const receiverName = item.displayName || '用户'

        if (!receiverId) {
          uni.showToast({
            title: '聊天信息异常',
            icon: 'none'
          })
          return
        }

        uni.navigateTo({
          url: `/pages/chat/chat?receiverId=${receiverId}&receiverName=${encodeURIComponent(receiverName)}&goodsId=${item.goodsId}`
        })

        // 清除该聊天的未读计数
        item.unreadCount = 0
        this.chatUnreadCount =
          this.chatList.reduce(
            (sum, item) =>
            sum + (item.unreadCount || 0),
            0
          )

        this.totalUnread =
          this.unreadCount +
          this.chatUnreadCount
        this.updateTabBarBadge()
      },
      updateTabBarBadge() {
        if (this.totalUnread > 0) {
          uni.setTabBarBadge({
            index: 3,
            text: this.totalUnread > 99 ? '99+' : String(this.totalUnread)
          })
        } else {
          uni.removeTabBarBadge({
            index: 3
          })
        }
      }
    }
  }
</script>

<style lang="scss">
  .message-container {
    min-height: 100vh;
    background: #f5f5f5;
  }

  .header {
    background: #fff;
    padding: 30rpx;
    margin-bottom: 20rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .title {
    font-size: 32rpx;
    color: #333;
    font-weight: bold;
  }

  .unread {
    font-size: 26rpx;
    color: #667eea;
  }

  .section {
    background: #fff;
    margin-bottom: 20rpx;
  }

  .section-header {
    font-size: 28rpx;
    color: #999;
    padding: 20rpx 30rpx;
    border-bottom: 1rpx solid #f5f5f5;
  }

  .chat-list {
    padding: 0 20rpx;
  }

  .chat-item {
    display: flex;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }
  }

  .chat-avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    margin-right: 20rpx;
  }

  .chat-info {
    flex: 1;
  }

  .chat-title {
    font-size: 28rpx;
    color: #333;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .chat-desc {
    font-size: 26rpx;
    color: #999;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chat-right {
    text-align: right;
  }

  .chat-time {
    font-size: 22rpx;
    color: #999;
    margin-bottom: 10rpx;
  }

  .chat-unread {
    display: inline-block;
    min-width: 36rpx;
    height: 36rpx;
    background: #ff4d4f;
    color: #fff;
    border-radius: 18rpx;
    font-size: 22rpx;
    line-height: 36rpx;
    text-align: center;
    padding: 0 10rpx;
  }

  .empty {
    text-align: center;
    padding: 100rpx 0;

    .empty-text {
      font-size: 32rpx;
      color: #999;
      margin-top: 30rpx;
    }
  }

  .message-list {
    padding: 20rpx;
  }

  .message-item {
    background: #fff;
    border-radius: 12rpx;
    padding: 20rpx;
    margin-bottom: 20rpx;
    display: flex;
    align-items: center;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  }

  .message-icon {
    width: 60rpx;
    height: 60rpx;
    border-radius: 50%;
    background: #f5f5f5;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20rpx;
    position: relative;
  }

  .unread-dot {
    position: absolute;
    top: 0;
    right: 0;
    width: 16rpx;
    height: 16rpx;
    background: #ff4d4f;
    border-radius: 50%;
  }

  .message-content {
    flex: 1;
  }

  .message-title {
    font-size: 28rpx;
    color: #333;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .message-desc {
    font-size: 26rpx;
    color: #666;
    margin-bottom: 10rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .message-time {
    font-size: 22rpx;
    color: #999;
  }

  .message-type {
    margin-left: 20rpx;
  }
</style>