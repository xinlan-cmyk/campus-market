d:\uni-app\campusMarket\pages\chat\chat.vue
<template>
  <view class="chat-container">
    <view class="chat-header">
      <view class="back-btn" @click="goBack">
        <uni-icons type="back" size="32" color="#333"></uni-icons>
      </view>
      <view class="chat-title">{{receiverName}}</view>
      <view class="header-right"></view>
    </view>

    <scroll-view class="chat-content" scroll-y :scroll-into-view="scrollToId" :scroll-with-animation="true">
      <view class="message-list">
        <view v-for="(msg, index) in messageList" :key="index" :id="'msg-' + index"
          :class="['message-item', msg.isSelf ? 'self' : 'other']">
          <image class="avatar" :src="msg.isSelf ? userAvatar : '/static/logo.png'" mode="aspectFill"></image>
          <view class="message-bubble">
            <text>{{msg.content}}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="chat-input">
      <input class="input" v-model="inputText" placeholder="请输入消息" @confirm="sendMessage" />
      <button class="send-btn" @click="sendMessage">发送</button>
    </view>
  </view>
</template>

<script>
  import api from '@/util/api.js'

  export default {
    data() {
      return {
        receiverId: '', // 卖家ID（后端字段）
        receiverName: '',
        goodsId: '',
        senderId: '', // 当前登录用户ID（发送者）
        inputText: '',
        messageList: [],
        userAvatar: '',
        scrollToId: ''
      }
    },
    onLoad(options) {
      this.receiverId =
        Number(options.receiverId) || 0

      this.receiverName =
        decodeURIComponent(
          options.receiverName || '用户'
        )

      this.goodsId =
        Number(options.goodsId) || 0

      this.loadUserInfo()

      this.markAsRead()

      this.loadChatHistory()

      this.startPolling()
    },
    onUnload() {
      if (this.pollingTimer) {
        clearInterval(this.pollingTimer)
      }
    },
    methods: {
      async markAsRead() {

        try {

          await api.chat.read(
            this.receiverId
          )

          console.log('已标记已读')

        } catch (e) {

          console.log(
            '标记已读失败',
            e
          )
        }
      },
      async loadUserInfo() {
        try {
          const userInfo = uni.getStorageSync('userInfo')
          this.userAvatar = userInfo.avatar || '/static/logo.png'
          // 获取当前登录用户ID
          this.senderId = userInfo.id || userInfo.userId || 0
        } catch (e) {
          this.userAvatar = '/static/logo.png'
          this.senderId = 0
        }
      },
      async loadChatHistory() {
        // 验证参数
        if (!this.senderId || !this.receiverId || !this.goodsId) {
          console.log('聊天参数不完整', {
            senderId: this.senderId,
            receiverId: this.receiverId,
            goodsId: this.goodsId
          })
          return
        }

        try {
          const res = await api.chat.getHistory(this.senderId, this.receiverId, this.goodsId)
          if (res.code === 200) {
            // 根据 senderId 判断消息是否是自己发送的
            this.messageList = (res.data || []).map(msg => ({
              ...msg,
              isSelf: msg.senderId === this.senderId
            }))
            this.scrollToBottom()
          } else {
            console.log('加载聊天记录失败', res.message)
          }
        } catch (e) {
          console.log('加载聊天记录失败', e)
        }
      },
      async sendMessage() {
        // 验证输入
        if (!this.inputText.trim()) {
          return
        }

        // 验证当前用户ID
        if (!this.senderId) {
          uni.showToast({
            title: '请重新登录',
            icon: 'none'
          })
          return
        }

        const content = this.inputText.trim()
        this.inputText = ''

        // 先显示自己发送的消息
        const newMsg = {
          content,
          isSelf: true,
          sendTime: new Date().toLocaleTimeString()
        }
        this.messageList.push(newMsg)
        this.scrollToBottom()

        try {
          await api.chat.send({
            senderId: this.senderId, // 当前登录用户ID（发送者）
            receiverId: this.receiverId, // 卖家ID（接收者）
            goodsId: this.goodsId,
            content
          })
        } catch (e) {
          uni.showToast({
            title: '发送失败',
            icon: 'none'
          })
        }
      },
      startPolling() {
        this.pollingTimer = setInterval(() => {
          this.loadChatHistory()
        }, 3000)
      },
      scrollToBottom() {
        setTimeout(() => {
          if (this.messageList.length > 0) {
            this.scrollToId = 'msg-' + (this.messageList.length - 1)
          }
        }, 100)
      },
      goBack() {
        uni.navigateBack()
      }
    }
  }
</script>

<style lang="scss">
  .chat-container {
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: #f5f5f5;
  }

  .chat-header {
    height: 88rpx;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20rpx;
    border-bottom: 1rpx solid #eee;
  }

  .back-btn {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .chat-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
  }

  .header-right {
    width: 60rpx;
  }

  .chat-content {
    flex: 1;
    padding: 20rpx;
  }

  .message-list {
    display: flex;
    flex-direction: column;
  }

  .message-item {
    display: flex;
    margin-bottom: 30rpx;

    &.self {
      flex-direction: row-reverse;

      .message-bubble {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
        border-radius: 24rpx 6rpx 24rpx 24rpx;
      }
    }

    &.other {
      .message-bubble {
        background: #fff;
        color: #333;
        border-radius: 6rpx 24rpx 24rpx 24rpx;
      }
    }
  }

  .avatar {
    width: 70rpx;
    height: 70rpx;
    border-radius: 50%;
    margin: 0 15rpx;
  }

  .message-bubble {
    max-width: 70%;
    padding: 20rpx 25rpx;
    font-size: 28rpx;
    line-height: 1.5;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
  }

  .chat-input {
    height: 100rpx;
    background: #fff;
    display: flex;
    align-items: center;
    padding: 0 20rpx;
    border-top: 1rpx solid #eee;
  }

  .input {
    flex: 1;
    height: 60rpx;
    background: #f5f5f5;
    border-radius: 30rpx;
    padding: 0 25rpx;
    font-size: 28rpx;
  }

  .send-btn {
    width: 120rpx;
    height: 60rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border-radius: 30rpx;
    font-size: 28rpx;
    border: none;
    margin-left: 20rpx;

    &::after {
      border: none;
    }
  }
</style>