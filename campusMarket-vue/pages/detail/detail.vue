<template>
	<view class="detail-container">
		<swiper class="image-swiper" :indicator-dots="goodsImages.length > 1" autoplay circular>
			<swiper-item v-for="(img, index) in goodsImages" :key="index">
				<image :src="img" mode="aspectFill" @click="previewImage(index)"></image>
			</swiper-item>
		</swiper>
		
		<view class="goods-info" v-if="goodsDetail">
			<view class="price-box">
				<text class="price">¥{{goodsDetail.price}}</text>
				<text class="original-price" v-if="goodsDetail.originalPrice">¥{{goodsDetail.originalPrice}}</text>
			</view>
			<view class="title">{{goodsDetail.title}}</view>
			<view class="tags">
				<uni-tag text="全新" type="success" size="small" v-if="goodsDetail.isNew"></uni-tag>
				<uni-tag :text="goodsDetail.categoryName" type="primary" size="small"></uni-tag>
			</view>
			<view class="meta">
				<text>{{goodsDetail.createTime}}</text>
			</view>
		</view>
		
		<view class="section">
			<view class="section-title">商品描述</view>
			<view class="section-content">{{goodsDetail.description || '暂无描述'}}</view>
		</view>
		
		<view class="section">
			<view class="section-title">卖家信息</view>
			<view class="seller-info">
				<image class="avatar" :src="goodsDetail.sellerAvatar || '/static/logo.png'" mode="aspectFill"></image>
				<view class="info">
					<view class="name">{{goodsDetail.sellerNickname || goodsDetail.sellerName || goodsDetail.username || '匿名用户'}}</view>
				</view>
			</view>
		</view>
		
		<view class="footer-bar">
			<view class="action-btn" @click="toggleFavorite">
				<uni-icons :type="isFavorite ? 'heart-filled' : 'heart'" size="24" :color="isFavorite ? '#ff4d4f' : '#666'"></uni-icons>
				<text>{{isFavorite ? '已收藏' : '收藏'}}</text>
			</view>
			<view class="action-btn" @click="contactSeller">
				<uni-icons type="chat" size="24" color="#666"></uni-icons>
				<text>联系卖家</text>
			</view>
			<button class="buy-btn" @click="buyNow">立即购买</button>
		</view>
	</view>
</template>

<script>
	import api from '@/util/api.js'
	
	export default {
		data() {
			return {
				goodsId: '',
				goodsDetail: null,
				goodsImages: [],
				isFavorite: false
			}
		},
		onLoad(options) {
			this.goodsId = options.id
			this.loadDetail()
			this.checkFavorite()
		},
		methods: {
			async loadDetail() {
				try {
					const res = await api.goods.getDetail(this.goodsId)
					this.goodsDetail = res.data
					this.goodsImages = res.data.images || [res.data.image]
				} catch (e) {
					uni.showToast({ title: '加载商品详情失败', icon: 'none' })
				}
			},
			async checkFavorite() {
				try {
					const res = await api.favorite.check(this.goodsId)
					this.isFavorite = res.data
				} catch (e) {
					this.isFavorite = false
				}
			},
			async toggleFavorite() {
				const token = uni.getStorageSync('token')
				if (!token) {
					uni.showToast({ title: '请先登录', icon: 'none' })
					setTimeout(() => {
						uni.navigateTo({ url: '/pages/login/login' })
					}, 1500)
					return
				}
				
				try {
					if (this.isFavorite) {
						await api.favorite.remove(this.goodsId)
						uni.showToast({ title: '取消收藏', icon: 'success' })
					} else {
						await api.favorite.add(this.goodsId)
						uni.showToast({ title: '收藏成功', icon: 'success' })
					}
					this.isFavorite = !this.isFavorite
				} catch (e) {
					this.isFavorite = !this.isFavorite
					uni.showToast({ title: this.isFavorite ? '收藏成功' : '取消收藏', icon: 'success' })
				}
			},
			contactSeller() {
				const token = uni.getStorageSync('token')
				if (!token) {
					uni.showToast({ title: '请先登录', icon: 'none' })
					setTimeout(() => {
						uni.navigateTo({ url: '/pages/login/login' })
					}, 1500)
					return
				}
				// 检查卖家ID（后端字段是 receiverId）
				const receiverId = this.goodsDetail.receiverId || this.goodsDetail.receiver_id || this.goodsDetail.sellerId || this.goodsDetail.seller_id || this.goodsDetail.userId || this.goodsDetail.user_id
				if (!receiverId) {
					console.log('卖家ID不存在', this.goodsDetail)
					uni.showToast({ title: '卖家信息异常', icon: 'none' })
					return
				}
				
				const receiverName = this.goodsDetail.sellerNickname || this.goodsDetail.seller_name || this.goodsDetail.sellerName || this.goodsDetail.username || '卖家'
				
				uni.navigateTo({
					url: `/pages/chat/chat?receiverId=${receiverId}&receiverName=${encodeURIComponent(receiverName)}&goodsId=${this.goodsId}`
				})
			},
			buyNow() {
				uni.showToast({ title: '请联系卖家交易', icon: 'none' })
			},
			previewImage(index) {
				uni.previewImage({
					urls: this.goodsImages,
					current: index
				})
			}
		}
	}
</script>

<style lang="scss">
	.detail-container {
		padding-bottom: 120rpx;
		background: #f5f5f5;
	}
	
	.image-swiper {
		width: 100%;
		height: 750rpx;
		background: #fff;
		
		image {
			width: 100%;
			height: 100%;
		}
	}
	
	.goods-info {
		background: #fff;
		padding: 30rpx;
		margin-bottom: 20rpx;
	}
	
	.price-box {
		margin-bottom: 20rpx;
	}
	
	.price {
		font-size: 48rpx;
		color: #ff4d4f;
		font-weight: bold;
	}
	
	.original-price {
		font-size: 28rpx;
		color: #999;
		text-decoration: line-through;
		margin-left: 20rpx;
	}
	
	.title {
		font-size: 32rpx;
		color: #333;
		font-weight: bold;
		margin-bottom: 20rpx;
	}
	
	.tags {
		margin-bottom: 20rpx;
		
		.uni-tag {
			margin-right: 10rpx;
		}
	}
	
	.meta {
		display: flex;
		font-size: 24rpx;
		color: #999;
		
		text {
			margin-right: 30rpx;
		}
	}
	
	.section {
		background: #fff;
		padding: 30rpx;
		margin-bottom: 20rpx;
	}
	
	.section-title {
		font-size: 30rpx;
		color: #333;
		font-weight: bold;
		margin-bottom: 20rpx;
	}
	
	.section-content {
		font-size: 28rpx;
		color: #666;
		line-height: 1.6;
	}
	
	.seller-info {
		display: flex;
		align-items: center;
	}
	
	.avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		margin-right: 20rpx;
	}
	
	.info {
		flex: 1;
	}
	
	.name {
		font-size: 28rpx;
		color: #333;
		margin-bottom: 10rpx;
	}
	
	.desc {
		font-size: 24rpx;
		color: #999;
	}
	
	.footer-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		height: 100rpx;
		background: #fff;
		border-top: 1rpx solid #eee;
		display: flex;
		align-items: center;
		padding: 0 30rpx;
		box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
	}
	
	.action-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-right: 40rpx;
		
		text {
			font-size: 20rpx;
			color: #666;
			margin-top: 4rpx;
		}
	}
	
	.buy-btn {
		flex: 1;
		height: 80rpx;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: #fff;
		border-radius: 40rpx;
		font-size: 32rpx;
		font-weight: bold;
		border: none;
		
		&::after {
			border: none;
		}
	}
</style>