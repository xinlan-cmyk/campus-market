<template>
  <view class="login-container">
    <view class="login-box">
      <view class="logo">
        <image src="/static/logo.png" mode="aspectFit"></image>
      </view>
      <view class="title">校园二手市场</view>

      <view class="form">
        <view class="form-item">
          <uni-icons type="person" size="20" color="#999"></uni-icons>
          <input v-model="form.username" placeholder="请输入用户名" class="input" />
        </view>
        <view class="form-item">
          <uni-icons type="locked" size="20" color="#999"></uni-icons>
          <input v-model="form.password" type="password" placeholder="请输入密码" class="input" />
        </view>

        <button class="login-btn" @click="handleLogin" :loading="loading">登录</button>

        <view class="footer">
          <text>还没有账号？</text>
          <text class="link" @click="goRegister">立即注册</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
  import api from '@/util/api.js'

  export default {
    data() {
      return {
        form: {
          username: '',
          password: ''
        },
        loading: false
      }
    },

    methods: {

      // 登录
      async handleLogin() {

        if (!this.form.username) {
          uni.showToast({
            title: '请输入用户名',
            icon: 'none'
          })
          return
        }

        if (!this.form.password) {
          uni.showToast({
            title: '请输入密码',
            icon: 'none'
          })
          return
        }

        this.loading = true

        try {

          const res = await api.user.login(this.form)

          console.log('登录返回：', res)

          // 先检查接口是否成功返回
          if (res.code !== 200 && res.code !== 0) {
            throw new Error(res.message || '登录失败')
          }

          // 检查 data 是否存在
          if (!res.data) {
            throw new Error(res.message || '未获取到数据')
          }

          // 根据后端实际返回结构修改
          const token = res.data.token

          if (!token) {
            throw new Error('未获取到Token')
          }

          uni.setStorageSync('token', token)

          let userInfo = null
          if (res.data?.userInfo) {
            userInfo = res.data.userInfo
          } else if (res.data?.user) {
            userInfo = res.data.user
          } else if (res.data?.data) {
            userInfo = res.data.data
          } else if (res.user) {
            userInfo = res.user
          } else if (res.data) {
            // 如果 data 本身就是用户对象
            userInfo = res.data
          }

          console.log('保存的用户信息：', userInfo)

          if (userInfo) {
            uni.setStorageSync('userInfo', userInfo)
          } else {
            // 如果没有返回用户信息，尝试从用户名构建基本信息
            const basicInfo = {
              username: this.form.username,
              nickname: this.form.username
            }
            uni.setStorageSync('userInfo', basicInfo)
            console.log('使用默认用户信息：', basicInfo)
          }

          uni.showToast({
            title: '登录成功',
            icon: 'success'
          })

          setTimeout(() => {
            uni.switchTab({
              url: '/pages/index/index'
            })
          }, 1500)

        } catch (e) {

          console.error('登录失败：', e)

          let msg = '登录失败'

          if (typeof e === 'string') {
            msg = e
          } else if (e?.msg) {
            msg = e.msg
          } else if (e?.message) {
            msg = e.message
          } else if (e?.errMsg) {
            msg = e.errMsg
          }

          uni.showToast({
            title: msg,
            icon: 'none'
          })

        } finally {

          this.loading = false

        }
      },

      // 跳转注册
      goRegister() {
        uni.navigateTo({
          url: '/pages/register/register'
        })
      }

    }
  }
</script>

<style lang="scss">
  .login-container {
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40rpx;
  }

  .login-box {
    width: 100%;
    background: #fff;
    border-radius: 20rpx;
    padding: 60rpx 40rpx;
    box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
  }

  .logo {
    text-align: center;
    margin-bottom: 30rpx;

    image {
      width: 120rpx;
      height: 120rpx;
    }
  }

  .title {
    text-align: center;
    font-size: 40rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 60rpx;
  }

  .form {
    margin-top: 40rpx;
  }

  .form-item {
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 50rpx;
    padding: 24rpx 30rpx;
    margin-bottom: 30rpx;
  }

  .input {
    flex: 1;
    margin-left: 20rpx;
    font-size: 28rpx;
  }

  .login-btn {
    width: 100%;
    height: 88rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border-radius: 50rpx;
    font-size: 32rpx;
    font-weight: bold;
    margin-top: 40rpx;
    border: none;

    &::after {
      border: none;
    }
  }

  .footer {
    text-align: center;
    margin-top: 40rpx;
    font-size: 26rpx;
    color: #999;
  }

  .link {
    color: #667eea;
    margin-left: 10rpx;
  }
</style>