<template>
	<view class="mine-container">
		<view class="user-section">
			<view class="user-info" v-if="userInfo">
				<image class="avatar" :src="userInfo.avatar || '/static/logo.png'" mode="aspectFill"></image>
				<view class="info">
					<view class="nickname">{{userInfo.username}}</view>
					<view class="desc">{{userInfo.desc || '这个人很懒，什么都没写'}}</view>
				</view>
				<uni-icons type="gear" size="24" color="#666" @click="goSettings"></uni-icons>
			</view>
			<view class="user-info" v-else @click="goLogin">
				<image class="avatar" src="/static/logo.png" mode="aspectFill"></image>
				<view class="info">
					<view class="nickname">点击登录</view>
					<view class="desc">登录后查看更多功能</view>
				</view>
				<uni-icons type="arrowright" size="24" color="#666"></uni-icons>
			</view>
		</view>
		
		<view class="menu-section">
			<view class="menu-item" @click="goMyGoods">
				<uni-icons type="shop" size="24" color="#667eea"></uni-icons>
				<text class="menu-text">我的商品</text>
				<uni-icons type="arrowright" size="16" color="#999"></uni-icons>
			</view>
			<view class="menu-item" @click="goFavorite">
				<uni-icons type="heart" size="24" color="#ff4d4f"></uni-icons>
				<text class="menu-text">我的收藏</text>
				<uni-icons type="arrowright" size="16" color="#999"></uni-icons>
			</view>
			<view class="menu-item" @click="goSettings">
				<uni-icons type="gear" size="24" color="#666"></uni-icons>
				<text class="menu-text">个人设置</text>
				<uni-icons type="arrowright" size="16" color="#999"></uni-icons>
			</view>
			<view class="menu-item" @click="showAbout">
				<uni-icons type="info" size="24" color="#666"></uni-icons>
				<text class="menu-text">关于我们</text>
				<uni-icons type="arrowright" size="16" color="#999"></uni-icons>
			</view>
			<view class="menu-item" v-if="userInfo" @click="handleLogout">
				<uni-icons type="logout" size="24" color="#666"></uni-icons>
				<text class="menu-text">退出登录</text>
				<uni-icons type="arrowright" size="16" color="#999"></uni-icons>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				userInfo: null,
				favoriteCount: 0
			}
		},
		onLoad() {
				this.loadUserInfo()
			},
		onShow() {
				this.loadUserInfo()
			},
			methods: {
				loadUserInfo() {
					this.userInfo = uni.getStorageSync('userInfo')
				},
				goLogin() {
					uni.navigateTo({ url: '/pages/login/login' })
				},
				goMyGoods() {
					if (!this.userInfo) {
						this.goLogin()
						return
					}
					uni.navigateTo({ url: '/pages/myGoods/myGoods' })
				},
				goFavorite() {
					if (!this.userInfo) {
						this.goLogin()
						return
					}
					uni.navigateTo({ url: '/pages/favorite/favorite' })
				},
				goSettings() {
					if (!this.userInfo) {
						this.goLogin()
						return
					}
					uni.navigateTo({ url: '/pages/settings/settings' })
				},
			showAbout() {
				uni.showModal({
					title: '关于我们',
					content: '校园二手交易平台\n版本：v1.0.0\n\n为校园学生提供便捷的二手物品交易服务',
					showCancel: false
				})
			},
			handleLogout() {
				uni.showModal({
					title: '提示',
					content: '确定退出登录吗？',
					success: (res) => {
						if (res.confirm) {
							uni.removeStorageSync('token')
							uni.removeStorageSync('userInfo')
							this.userInfo = null
							this.favoriteCount = 0
							uni.showToast({ title: '已退出登录', icon: 'success' })
						}
					}
				})
			}
		}
	}
</script>

<style lang="scss">
	.mine-container {
		min-height: 100vh;
		background: #f5f5f5;
	}
	
	.user-section {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		padding: 60rpx 30rpx 40rpx;
		color: #fff;
	}
	
	.user-info {
		display: flex;
		align-items: center;
		margin-bottom: 40rpx;
	}
	
	.avatar {
		width: 100rpx;
		height: 100rpx;
		border-radius: 50%;
		border: 4rpx solid #fff;
		margin-right: 20rpx;
	}
	
	.info {
		flex: 1;
	}
	
	.nickname {
		font-size: 32rpx;
		font-weight: bold;
		margin-bottom: 10rpx;
	}
	
	.desc {
		font-size: 26rpx;
		opacity: 0.8;
	}
	
	.menu-section {
		background: #fff;
		margin: 20rpx;
		border-radius: 12rpx;
		padding: 20rpx 0;
	}
	
	.menu-item {
		display: flex;
		align-items: center;
		padding: 24rpx 30rpx;
		border-bottom: 1rpx solid #f5f5f5;
		
		&:last-child {
			border-bottom: none;
		}
	}
	
	.menu-text {
		flex: 1;
		font-size: 28rpx;
		color: #333;
		margin-left: 20rpx;
	}
</style>