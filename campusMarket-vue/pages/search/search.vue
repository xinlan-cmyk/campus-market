<template>
	<view class="search-container">
		<view class="search-header">
			<view class="search-box">
				<uni-icons type="search" size="18" color="#999"></uni-icons>
				<input 
					v-model="keyword" 
					placeholder="搜索商品" 
					class="search-input"
					@confirm="handleSearch"
					focus
				/>
				<uni-icons v-if="keyword" type="clear" size="18" color="#999" @click="clearKeyword"></uni-icons>
			</view>
			<view class="search-btn" @click="handleSearch">搜索</view>
		</view>
		
		<view v-if="!hasSearched" class="search-content">
			<view class="section" v-if="hotKeywords.length > 0">
				<view class="section-title">热门搜索</view>
				<view class="keyword-list">
					<view 
						class="keyword-item" 
						v-for="(item, index) in hotKeywords" 
						:key="index"
						@click="searchByKeyword(item)"
					>
						{{item}}
					</view>
				</view>
			</view>
			
			<view class="section" v-if="searchHistory.length > 0">
				<view class="section-header">
					<view class="section-title">搜索历史</view>
					<uni-icons type="trash" size="18" color="#999" @click="clearHistory"></uni-icons>
				</view>
				<view class="keyword-list">
					<view 
						class="keyword-item" 
						v-for="(item, index) in searchHistory" 
						:key="index"
						@click="searchByKeyword(item)"
					>
						{{item}}
					</view>
				</view>
			</view>
		</view>
		
		<view v-else class="search-result">
		<view v-if="goodsList.length > 0" class="search-result">
			<view class="result-header">
				<text>找到 {{goodsList.length}} 个相关商品</text>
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
		<view v-else class="empty-state">
			<image src="/static/empty.png" class="empty-image" mode="aspectFit"></image>
			<text class="empty-text">暂无相关商品</text>
			<text class="empty-hint">试试其他关键词吧~</text>
		</view>
		</view>
	</view>
</template>

<script>
	import api from '@/util/api.js'
	
	export default {
		data() {
			return {
				keyword: '',
				hotKeywords: ['iPhone', '教材', '自行车', '电脑', '耳机'],
				searchHistory: [],
				goodsList: [],
				hasSearched: false,
				page: 1,
				pageSize: 10,
				loadStatus: 'more'
			}
		},
		onLoad() {
			this.loadHistory()
		},
		onReachBottom() {
			if (this.hasSearched && this.loadStatus === 'more') {
				this.page++
				this.handleSearch()
			}
		},
		methods: {
			loadHistory() {
				const history = uni.getStorageSync('searchHistory') || []
				this.searchHistory = history
			},
			saveHistory(keyword) {
				let history = uni.getStorageSync('searchHistory') || []
				history = history.filter(item => item !== keyword)
				history.unshift(keyword)
				if (history.length > 10) {
					history = history.slice(0, 10)
				}
				uni.setStorageSync('searchHistory', history)
				this.searchHistory = history
			},
			clearHistory() {
				uni.showModal({
					title: '提示',
					content: '确定清空搜索历史吗？',
					success: (res) => {
						if (res.confirm) {
							uni.removeStorageSync('searchHistory')
							this.searchHistory = []
						}
					}
				})
			},
			clearKeyword() {
				this.keyword = ''
			},
			searchByKeyword(keyword) {
				this.keyword = keyword
				this.handleSearch()
			},
			async handleSearch(isRefresh = false) {
				if (!this.keyword.trim()) {
					uni.showToast({ title: '请输入搜索关键词', icon: 'none' })
					return
				}
				
				if (isRefresh) {
					this.page = 1
					this.goodsList = []
				}
				
				if (this.loadStatus === 'loading') return
				this.loadStatus = 'loading'
				this.hasSearched = true
				
				if (this.page === 1) {
					this.saveHistory(this.keyword)
				}
				
				try {
					const res = await api.goods.search({
						keyword: this.keyword,
						page: this.page,
						pageSize: this.pageSize
					})
					if (this.page === 1) {
						this.goodsList = res.data || []
					} else {
						this.goodsList = [...this.goodsList, ...(res.data || [])]
					}
					this.loadStatus = (res.data || []).length < this.pageSize ? 'noMore' : 'more'
				} catch (e) {
					this.loadStatus = 'noMore'
					uni.showToast({ title: '搜索失败', icon: 'none' })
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
	.search-container {
		min-height: 100vh;
		background: #f5f5f5;
	}
	
	.search-header {
		display: flex;
		align-items: center;
		padding: 20rpx 30rpx;
		background: #fff;
		position: sticky;
		top: 0;
		z-index: 100;
	}
	
	.search-box {
		flex: 1;
		display: flex;
		align-items: center;
		background: #f5f5f5;
		border-radius: 40rpx;
		padding: 16rpx 24rpx;
	}
	
	.search-input {
		flex: 1;
		margin: 0 16rpx;
		font-size: 28rpx;
	}
	
	.search-btn {
		margin-left: 20rpx;
		font-size: 28rpx;
		color: #667eea;
	}
	
	.search-content {
		padding: 30rpx;
	}
	
	.section {
		background: #fff;
		border-radius: 12rpx;
		padding: 30rpx;
		margin-bottom: 20rpx;
	}
	
	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 20rpx;
	}
	
	.section-title {
		font-size: 30rpx;
		color: #333;
		font-weight: bold;
		margin-bottom: 20rpx;
	}
	
	.keyword-list {
		display: flex;
		flex-wrap: wrap;
	}
	
	.keyword-item {
		padding: 12rpx 24rpx;
		background: #f5f5f5;
		border-radius: 30rpx;
		margin-right: 20rpx;
		margin-bottom: 20rpx;
		font-size: 26rpx;
		color: #666;
	}
	
	.search-result {
		padding: 20rpx;
	}
	
	.result-header {
		padding: 20rpx 0;
		font-size: 26rpx;
		color: #999;
		text-align: center;
	}
	
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 200rpx 0;
	}
	
	.empty-image {
		width: 300rpx;
		height: 300rpx;
		margin-bottom: 30rpx;
	}
	
	.empty-text {
		font-size: 28rpx;
		color: #999;
		margin-bottom: 10rpx;
	}
	
	.empty-hint {
		font-size: 24rpx;
		color: #ccc;
	}
	
	.goods-list {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		margin-top: 20rpx;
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