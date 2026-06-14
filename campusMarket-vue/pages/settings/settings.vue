<template>
  <view class="settings-container">
    <view class="form-section">
      <view class="form-item">
        <text class="label">用户名</text>
        <input class="input" v-model="formData.username" placeholder="请输入用户名"  />
      </view>

      <view class="form-item">
        <text class="label">昵称</text>
        <input class="input" v-model="formData.nickname" placeholder="请输入昵称" />
      </view>

      <view class="form-item">
        <text class="label">密码</text>
        <input class="input" type="password" v-model="formData.password" placeholder="请输入新密码（不修改留空）" />
      </view>

      <view class="form-item">
        <text class="label">头像</text>
        <view class="avatar-uploader">
          <image class="avatar-preview" :src="formData.avatar || '/static/logo.png'" mode="aspectFill"
            @click="chooseAvatar"></image>
          <text class="avatar-tip">点击更换</text>
        </view>
      </view>

      <view class="form-item">
        <text class="label">个人简介</text>
        <textarea class="textarea" v-model="formData.desc" placeholder="请输入个人简介" maxlength="100" />
      </view>
    </view>

    <view class="button-section">
      <button class="submit-btn" @click="handleSubmit">保存修改</button>
    </view>
  </view>
</template>

<script>
  import api from '@/util/api.js'

  export default {
    data() {
      return {
        formData: {
          username: '',
          nickname: '',
          password: '',
          avatar: '',
          desc: ''
        }
      }
    },
    onLoad() {
      this.loadUserInfo()
    },
    methods: {
      async loadUserInfo() {
        // 先从本地存储读取基础信息
        const localUserInfo = uni.getStorageSync('userInfo')
        if (localUserInfo) {
          this.formData.username = localUserInfo.username || ''
        }

        // 调用后端API获取最新用户信息
        try {
          const res = await api.user.getInfo()
          const userInfo = res.data?.userInfo || res.data?.data || res.data
          if (userInfo) {
            this.formData.username = userInfo.username || this.formData.username
            this.formData.nickname = userInfo.nickname || userInfo.nickName || ''
            this.formData.avatar = userInfo.avatar || ''
            this.formData.desc = userInfo.desc || ''

            // 更新本地存储
            uni.setStorageSync('userInfo', userInfo)
          }
        } catch (e) {
          console.error('获取用户信息失败:', e)
        }
      },
      chooseAvatar() {
        uni.chooseImage({
          count: 1,
          sizeType: ['compressed'],
          sourceType: ['album', 'camera'],
          success: (res) => {
            this.formData.avatar = res.tempFilePaths[0]
          }
        })
      },
      async handleSubmit() {
        if (!this.formData.nickname.trim()) {
          uni.showToast({
            title: '昵称不能为空',
            icon: 'none'
          })
          return
        }

        try {
          const userInfo = uni.getStorageSync('userInfo')
          const userId = userInfo?.id || userInfo?.userId

          console.log('当前用户信息:', userInfo)
          console.log('用户ID:', userId)

          if (!userId) {
            uni.showToast({
              title: '用户信息异常，请重新登录',
              icon: 'none'
            })
            return
          }

          const updateData = {
            id: userId,
            username:this.formData.username.trim(),
            nickname: this.formData.nickname.trim(),
            avatar: this.formData.avatar,
            desc: this.formData.desc.trim(),
            password: this.formData.password.trim() || ''
          }

          const res = await api.user.update(updateData)

          // 更新本地存储的用户信息
          const updatedUserInfo = {
            ...userInfo,
            nickname: this.formData.nickname,
            avatar: this.formData.avatar,
            desc: this.formData.desc
          }
          uni.setStorageSync('userInfo', updatedUserInfo)
          console.log('本地存储已更新:', updatedUserInfo)

          uni.showToast({
            title: '保存成功',
            icon: 'success'
          })
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        } catch (e) {
          uni.showToast({
            title: '保存失败',
            icon: 'none'
          })
        }
      }
    }
  }
</script>

<style lang="scss">
  .settings-container {
    min-height: 100vh;
    background: #f5f5f5;
    padding: 20rpx;
  }

  .form-section {
    background: #fff;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-bottom: 30rpx;
  }

  .form-item {
    display: flex;
    align-items: center;
    margin-bottom: 30rpx;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .label {
    width: 140rpx;
    font-size: 28rpx;
    color: #333;
  }

  .input {
    flex: 1;
    height: 80rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    padding: 0 20rpx;
    font-size: 28rpx;
  }

  .avatar-uploader {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .avatar-preview {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background: #f5f5f5;
    margin-bottom: 10rpx;
  }

  .avatar-tip {
    font-size: 24rpx;
    color: #999;
  }

  .textarea {
    flex: 1;
    min-height: 150rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    padding: 20rpx;
    font-size: 28rpx;
    line-height: 1.5;
  }

  .button-section {
    padding: 20rpx;
  }

  .submit-btn {
    width: 100%;
    height: 88rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    font-size: 30rpx;
    border-radius: 44rpx;
    border: none;

    &::after {
      border: none;
    }
  }
</style>