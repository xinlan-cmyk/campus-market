<template>
	<view class="category-container">
		<view class="category-tabs">
			<scroll-view scroll-x class="tabs-scroll">
				<view 
					class="tab-item" 
					:class="{ active: activeCategory == item.id }"
					v-for="item in categoryList" 
					:key="item.id"
					@click="switchCategory(item)"
				>
					{{item.name}}
				</view>
			</scroll-view>
		</view>
		
		<view class="category-header">
			<view class="category-title">{{categoryName}}</view>
			<view class="category-count">共 {{goodsList.length}} 个商品</view>
		</view>
		
		<view class="goods-list">
			<view class="goods-item" v-for="item in goodsList" :key="item.id" @click="goDetail(item.id)">
				<image class="goods-image" :src="item.image" mode="aspectFill"></image>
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
</template>

<script>
	import api from '@/util/api.js'
	
	export default {
		data() {
			return {
				categoryId: '',
				categoryName: '',
				activeCategory: '',
				categoryList: [
					{ id: 1, name: '数码' },
					{ id: 2, name: '图书' },
					{ id: 3, name: '服饰' },
					{ id: 4, name: '生活' },
					{ id: 5, name: '运动' },
					{ id: 6, name: '美妆' },
					{ id: 7, name: '食品' },
					{ id: 8, name: '其他' }
				],
				goodsList: [],
				page: 1,
				pageSize: 10,
				loadStatus: 'more'
			}
		},
		onLoad(options) {
			this.categoryId = options.id || 1
			this.activeCategory = this.categoryId
			const category = this.categoryList.find(c => c.id == this.categoryId)
			this.categoryName = category ? category.name : '商品分类'
			this.loadGoods()
			this.loadCategories()
		},
		onPullDownRefresh() {
			this.page = 1
			this.loadGoods()
		},
		onReachBottom() {
			if (this.loadStatus === 'more') {
				this.page++
				this.loadGoods()
			}
		},
		methods: {
			async loadCategories() {
				try {
					const res = await api.category.getList()
					if (res.data && res.data.length > 0) {
						this.categoryList = res.data
					}
					const category = this.categoryList.find(c => c.id == this.categoryId)
					if (category) {
						this.categoryName = category.name
						// 重新设置选中状态，确保从首页跳转过来时高亮正确
						this.activeCategory = this.categoryId
					}
				} catch (e) {
					console.log('加载分类失败')
				}
			},
			switchCategory(item) {
				this.categoryId = item.id
				this.activeCategory = item.id
				this.categoryName = item.name
				this.page = 1
				this.goodsList = []
				this.loadGoods()
			},
			async loadGoods() {
				if (this.loadStatus === 'loading') return
				this.loadStatus = 'loading'
				
				try {
					const res = await api.goods.getByCategory(this.categoryId)
					
					if (this.page === 1) {
						this.goodsList = res.data || []
						uni.stopPullDownRefresh()
					} else { 
						this.goodsList = [...this.goodsList, ...(res.data || [])]
					}
					this.loadStatus = (res.data || []).length < this.pageSize ? 'noMore' : 'more'
					
				} catch (e) {
					if (this.page === 1) {
						uni.stopPullDownRefresh() 
					}
					this.loadStatus = 'noMore'
					uni.showToast({ title: '加载商品失败', icon: 'none' })
				}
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
	.category-container {
		min-height: 100vh;
		background: #f5f5f5;
	}
	
	.category-tabs {
		background: #fff;
		padding: 20rpx 0;
		border-bottom: 1rpx solid #f0f0f0;
		position: sticky;
		top: 0;
		z-index: 100;
	}
	
	.tabs-scroll {
		white-space: nowrap;
		padding: 0 20rpx;
	}
	
	.tab-item {
		display: inline-block;
		padding: 16rpx 32rpx;
		font-size: 28rpx;
		color: #666;
		border-radius: 40rpx;
		margin-right: 20rpx;
		background: #f5f5f5;
		
		&.active {
			background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
			color: #fff;
		}
	}
	
	.category-header {
		background: #fff;
		padding: 30rpx;
		margin-bottom: 20rpx;
	}
	
	.category-title {
		font-size: 32rpx;
		color: #333;
		font-weight: bold;
		margin-bottom: 10rpx;
	}
	
	.category-count {
		font-size: 26rpx;
		color: #999;
	}
	
	.goods-list {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		padding: 20rpx;
	}
	
	.goods-item {
		width: 48%;
		background: #fff;
		border-radius: 12rpx;
		overflow: hidden;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.1);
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