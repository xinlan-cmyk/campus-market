<script>
  import api from '@/util/api.js'
  import store from '@/util/store.js'

  export default {
    data() {
      return {
        userInfo: {}
      }
    },

    onLoad() {
      this.userInfo = store.getUserInfo()
      // 订阅用户信息变化
      store.subscribe('userInfo', (newUserInfo) => {
        this.userInfo = newUserInfo || {}
      })
    },

    onUnload() {
      // 取消订阅
      store.unsubscribe('userInfo')
    },
    onLaunch: function() {
      this.loadUnreadCount()
    },
    onShow: function() {
      console.log('App Show')
      this.loadUnreadCount()
    },
    onHide: function() {
      console.log('App Hide')
    },
    methods: {
      async loadUnreadCount() {
        try {
          const token = uni.getStorageSync('token')
          if (!token) return

          const chatRes = await api.chat.getUnreadCount()
          const unreadCount = chatRes.data || 0

          if (unreadCount > 0) {
            uni.setTabBarBadge({
              index: 3,
              text: unreadCount > 99 ? '99+' : String(unreadCount)
            })
          } else {
            uni.removeTabBarBadge({
              index: 3
            })
          }
        } catch (e) {
          console.error('获取未读消息计数失败:', e)
        }
      }
    }
  }
</script>

<style lang="scss">
  /*每个页面公共css */
  @import '@/uni_modules/uni-scss/index.scss';
  /* #ifndef APP-NVUE */
  @import '@/static/customicons.css';

  // 设置整个项目的背景色
  page {
    background-color: #f5f5f5;
  }

  /* #endif */
  .example-info {
    font-size: 14px;
    color: #333;
    padding: 10px;
  }
</style>