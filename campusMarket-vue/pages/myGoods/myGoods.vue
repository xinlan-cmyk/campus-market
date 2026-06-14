<template>
	<view class="my-goods-container">
		<scroll-view scroll-y class="goods-scroll" @scrolltolower="loadMore">
			<view class="goods-list" v-if="goodsList.length > 0">
				<view class="goods-item" v-for="item in goodsList" :key="item.id" @click="goDetail(item.id)">
					<image class="goods-image" :src="item.image || (item.images && item.images[0]) || '/static/logo.png'" mode="aspectFill"></image>
					<view class="goods-info">
						<view class="goods-title">{{item.title || item.name}}</view>
						<view class="goods-price">¥{{item.price}}</view>
						<view class="goods-meta">
							<text class="status" :class="item.status">{{getStatusText(item.status)}}</text>
							<text class="time">{{item.createTime}}</text>
						</view>
					</view>
					<view class="action-buttons">
						<button class="edit-btn" @click.stop="editGoods(item.id)">编辑</button>
						<button class="delete-btn" @click.stop="deleteGoods(item.id)">删除</button>
					</view>
				</view>
			</view>
			
			<view class="empty-state" v-else>
				<text class="icon-list">&#xe62a;</text>
				<text class="empty-text">暂无发布的商品</text>
			</view>
			
			<uni-load-more :status="loadStatus" v-if="goodsList.length > 0"></uni-load-more>
		</scroll-view>
	</view>
</template>

<script>
	import api from '@/util/api.js'
	
	export default {
		data() {
			return {
				goodsList: [],
				page: 1,
				pageSize: 10,
				loadStatus: 'more',
				hasMore: true
			}
		},
		onLoad() {
			this.loadGoodsList()
		},
		onShow() {
			this.page = 1
			this.hasMore = true
			this.loadGoodsList()
		},
		methods: {
			async loadGoodsList() {
						if (!this.hasMore || this.loadStatus === 'loading') return
						
						// 获取当前登录用户信息
						this.userInfo = uni.getStorageSync('userInfo')
            
						const userId = this.userInfo.id
						
						if (!userId) {
							uni.showToast({ title: '请先登录', icon: 'none' })
							return
						}
						
						this.loadStatus = 'loading'
						try {
							// 使用 getGoodsByUserId 接口获取用户发布的商品
							const res = await api.goods.getGoodsByUserId(userId)
							let data = res.data || []
					
					if (this.page === 1) {
						this.goodsList = data
					} else {
						this.goodsList = [...this.goodsList, ...data]
					}
					
					if (data.length < this.pageSize) {
						this.hasMore = false
						this.loadStatus = 'noMore'
					} else {
						this.loadStatus = 'more'
					}
				} catch (e) {
					uni.showToast({ title: '加载失败', icon: 'none' })
					this.loadStatus = 'more'
				}
			},
			loadMore() {
				if (!this.hasMore) return
				this.page++
				this.loadGoodsList()
			},
			getStatusText(status) {
				const statusMap = {
					'1': '出售中',
					'0': '已售出/已下架',
				}
				return statusMap[status] || '出售中'
			},
			goDetail(id) {
				uni.navigateTo({ url: `/pages/detail/detail?id=${id}` })
			},
			editGoods(id) {
				uni.navigateTo({ url: `/pages/publish/publish?id=${id}` })
			},
			deleteGoods(id) {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这个商品吗？',
					confirmColor: '#ff4d4f',
					success: async (res) => {
						if (res.confirm) {
							try {
								await api.goods.delete(id)
								uni.showToast({ title: '删除成功', icon: 'success' })
								this.loadGoodsList()
							} catch (e) {
								uni.showToast({ title: '删除失败', icon: 'none' })
							}
						}
					}
				})
			}
		}
	}
</script>

<style lang="scss">
	.my-goods-container {
		min-height: 100vh;
		background: #f5f5f5;
	}
	
	.goods-scroll {
		height: 100vh;
	}
	
	.goods-list {
		padding: 20rpx;
	}
	
	.goods-item {
		background: #fff;
		border-radius: 16rpx;
		padding: 24rpx;
		margin-bottom: 20rpx;
		display: flex;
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
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	
	.goods-title {
		font-size: 28rpx;
		color: #333;
		line-height: 1.4;
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
	}
	
	.goods-price {
		font-size: 32rpx;
		color: #ff4d4f;
		font-weight: bold;
	}
	
	.goods-meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.status {
		font-size: 22rpx;
		color: #fff;
		padding: 4rpx 12rpx;
		border-radius: 8rpx;
		background: #667eea;
		
		&.sold {
			background: #52c41a;
		}
		
		&.offline {
			background: #999;
		}
	}
	
	.time {
		font-size: 22rpx;
		color: #999;
	}
	
	.action-buttons {
		display: flex;
		flex-direction: column;
		justify-content: space-around;
		margin-left: 20rpx;
	}
	
	.edit-btn, .delete-btn {
		width: 120rpx;
		height: 50rpx;
		line-height: 50rpx;
		font-size: 24rpx;
		border-radius: 8rpx;
		border: none;
		
		&::after {
			border: none;
		}
	}
	
	.edit-btn {
		background: #667eea;
		color: #fff;
	}
	
	.delete-btn {
		background: #fff0f0;
		color: #ff4d4f;
	}
	
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 100rpx 0;
	}
	
	.icon-list {
		font-family: 'customicons' !important;
		font-size: 100rpx;
		color: #ccc;
		speak: none;
		font-style: normal;
		font-weight: normal;
		font-variant: normal;
		text-transform: none;
		line-height: 1;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}
	
	.empty-text {
		font-size: 28rpx;
		color: #999;
		margin-top: 20rpx;
	}
</style>