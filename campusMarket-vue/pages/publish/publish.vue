<template>
	<view class="publish-container">
		<view class="form-section">
			<view class="form-item">
				<view class="label">商品标题</view>
				<input v-model="form.title" placeholder="请输入商品标题" class="input" maxlength="50" />
			</view>
			
			<view class="form-item">
				<view class="label">商品描述</view>
				<textarea 
					v-model="form.description" 
					placeholder="请详细描述商品信息（品牌、型号、新旧程度等）" 
					class="textarea"
					maxlength="500"
				></textarea>
			</view>
			
			<view class="form-item">
				<view class="label">商品图片</view>
				<view class="image-list">
					<view class="image-item" v-for="(img, index) in form.images" :key="index" @click="previewImage(index)">
						<image :src="img" mode="aspectFill"></image>
						<view class="delete-btn" @click.stop="deleteImage(index)">
							<uni-icons type="close" size="16" color="#fff"></uni-icons>
						</view>
					</view>
					<view class="add-image" @click="chooseImage" v-if="form.images.length < 9">
						<uni-icons type="plusempty" size="40" color="#999"></uni-icons>
						<text>添加图片</text>
					</view>
				</view>
			</view>
			
			<view class="form-item">
				<view class="label">商品分类</view>
				<picker :value="categoryIndex" :range="categoryList" range-key="name" @change="onCategoryChange">
					<view class="picker">
						{{categoryList[categoryIndex] ? categoryList[categoryIndex].name : '请选择分类'}}
						<uni-icons type="arrowright" size="16" color="#999"></uni-icons>
					</view>
				</picker>
			</view>
			
			<view class="form-item">
				<view class="label">出售价格</view>
				<view class="price-input">
					<text class="unit">¥</text>
					<input v-model="form.price" type="digit" placeholder="请输入价格" class="input" />
				</view>
			</view>
		
		<view class="submit-section">
			<button class="submit-btn" @click="handleSubmit" :loading="loading">发布商品</button>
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
					title: '',
					description: '',
					images: [],
					categoryId: '',
					price: '0',
					originalPrice: '',
					condition: 'used',
					tradeType: ['face']
				},
				categoryList: [],
				categoryIndex: 0,
				loading: false
			}
		},
		onLoad() {
			this.loadCategories()
			this.checkLogin()
		},
		onShow() {
			// 页面显示时重置表单
			this.resetForm()
		},
		methods: {
			resetForm() {
				this.form = {
					title: '',
					description: '',
					images: [],
					categoryId: '',
					price: '0',
					originalPrice: '',
					condition: 'used',
					tradeType: ['face']
				}
				// 重置分类选择为数码
				const digitalIndex = this.categoryList.findIndex(c => c.name === '数码')
				if (digitalIndex !== -1) {
					this.categoryIndex = digitalIndex
					this.form.categoryId = this.categoryList[digitalIndex].id
				} else {
					this.categoryIndex = 0
				}
			},
			checkLogin() {
				const token = uni.getStorageSync('token')
				if (!token) {
					uni.showModal({
						title: '提示',
						content: '请先登录后再发布商品',
						success: (res) => {
							if (res.confirm) {
								uni.navigateTo({ url: '/pages/login/login' })
							} else {
								uni.switchTab({ url: '/pages/index/index' })
							}
						}
					})
				}
			},
			async loadCategories() {
				try {
					const res = await api.category.getList()
					this.categoryList = res.data || []
					
					const digitalIndex = this.categoryList.findIndex(c => c.name === '数码')
					if (digitalIndex !== -1) {
						this.categoryIndex = digitalIndex
						this.form.categoryId = this.categoryList[digitalIndex].id
					}
				} catch (e) {
					uni.showToast({ title: '加载分类失败', icon: 'none' })
				}
			},
			chooseImage() {
					uni.chooseImage({
						count: 9 - this.form.images.length,
						sizeType: ['compressed'],
						sourceType: ['album', 'camera'],
						success: (res) => {
							this.form.images = [...this.form.images, ...res.tempFilePaths]
						}
					})
				},
        async uploadImage(filePath) {
            return new Promise((resolve, reject) => {
                uni.uploadFile({
                    url: 'http://localhost:8080/upload',
                    filePath: filePath,
                    name: 'file',
                    
                    header:{
                      token:uni.getStorageSync("token")
                    },
                    success: (res) => {
                        const data = JSON.parse(res.data)
        
                        resolve(data.data)
                    },
        
                    fail: reject
                })
            })
        },
				previewImage(index) {
					uni.previewImage({
						urls: this.form.images,
						current: index
					})
				},
			deleteImage(index) {
				this.form.images.splice(index, 1)
			},
			onCategoryChange(e) {
				this.categoryIndex = e.detail.value
				this.form.categoryId = this.categoryList[this.categoryIndex].id
			},
			onConditionChange(e) {
				this.form.condition = e.detail.value
			},
			onTradeTypeChange(e) {
				this.form.tradeType = e.detail.value
			},
			async handleSubmit() {
					// 检查登录状态
					const token = uni.getStorageSync('token')
					if (!token) {
						uni.showModal({
							title: '提示',
							content: '请先登录后再发布商品',
							showCancel: false,
							success: () => {
								uni.navigateTo({ url: '/pages/login/login' })
							}
						})
						return
					}
					
					if (!this.form.title || this.form.title.trim().length < 3) {
						uni.showToast({ title: '标题至少3个字符', icon: 'none' })
						return
					}
					if (!this.form.description || this.form.description.trim().length < 8) {
						uni.showToast({ title: '描述至少8个字符', icon: 'none' })
						return
					}
					if (this.form.images.length === 0) {
						uni.showToast({ title: '请至少上传一张图片', icon: 'none' })
						return
					}
					if (!this.form.categoryId) {
						uni.showToast({ title: '请选择商品分类', icon: 'none' })
						return
					}
          
          // 上传第一张图片
          const imageUrl = await this.uploadImage(this.form.images[0])
          
          // 获取当前登录用户信息
          const userInfo = uni.getStorageSync('userInfo')
          
          const goodsData = {
              title: this.form.title,
              description: this.form.description,
              price: this.form.price,
              categoryId: this.form.categoryId,
              image: imageUrl,
              userId: userInfo.id,
              username: userInfo.username,
              nickname: userInfo.nickname,
          }
          
          this.loading = true
          try {
              const res = await api.goods.add(goodsData)
              uni.showToast({ title: '发布成功', icon: 'success' })
              setTimeout(() => {
                  const pages = getCurrentPages()
                  if (pages.length > 1) {
                      uni.navigateBack()
                  } else {
                      uni.switchTab({ url: '/pages/find/find' })
                  }
              }, 1500)
          } catch (e) {
              uni.showToast({ title: '发布失败', icon: 'none' })
          } finally {
              this.loading = false
          }
			}
		}
	}
</script>

<style lang="scss">
	.publish-container {
		min-height: 100vh;
		background: #f5f5f5;
		padding-bottom: 200rpx;
	}
	
	.form-section {
		background: #fff;
		padding: 30rpx;
	}
	
	.form-item {
		margin-bottom: 40rpx;
	}
	
	.label {
		font-size: 28rpx;
		color: #333;
		font-weight: bold;
		margin-bottom: 20rpx;
	}
	
	.input {
		width: 100%;
		height: 80rpx;
		background: #f5f5f5;
		border-radius: 12rpx;
		padding: 0 24rpx;
		font-size: 28rpx;
	}
	
	.textarea {
		width: 100%;
		min-height: 200rpx;
		background: #f5f5f5;
		border-radius: 12rpx;
		padding: 24rpx;
		font-size: 28rpx;
	}
	
	.image-list {
		display: flex;
		flex-wrap: wrap;
	}
	
	.image-item {
		width: 200rpx;
		height: 200rpx;
		margin-right: 20rpx;
		margin-bottom: 20rpx;
		position: relative;
		border-radius: 12rpx;
		overflow: hidden;
		
		image {
			width: 100%;
			height: 100%;
		}
	}
	
	.delete-btn {
		position: absolute;
		top: 10rpx;
		right: 10rpx;
		width: 40rpx;
		height: 40rpx;
		background: rgba(0,0,0,0.5);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.add-image {
		width: 200rpx;
		height: 200rpx;
		background: #f5f5f5;
		border-radius: 12rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		
		text {
			font-size: 24rpx;
			color: #999;
			margin-top: 10rpx;
		}
	}
	
	.picker {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 80rpx;
		background: #f5f5f5;
		border-radius: 12rpx;
		padding: 0 24rpx;
		font-size: 28rpx;
		color: #333;
	}
	
	.price-input {
		display: flex;
		align-items: center;
		background: #f5f5f5;
		border-radius: 12rpx;
		padding: 0 24rpx;
		height: 80rpx;
		
		.unit {
			font-size: 32rpx;
			color: #ff4d4f;
			font-weight: bold;
			margin-right: 10rpx;
		}
		
		.input {
			flex: 1;
			padding: 0;
		}
	}
	
	radio-group, checkbox-group {
		display: flex;
		flex-wrap: wrap;
	}
	
	.radio-item, .checkbox-item {
		display: flex;
		align-items: center;
		margin-right: 40rpx;
		margin-bottom: 20rpx;
		font-size: 28rpx;
		color: #333;
		
		radio, checkbox {
			margin-right: 10rpx;
		}
	}
	
	.submit-section {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 20rpx 30rpx;
		background: #fff;
		border-top: 1rpx solid #eee;
	}
	
	.submit-btn {
		width: 100%;
		height: 88rpx;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: #fff;
		border-radius: 44rpx;
		font-size: 32rpx;
		font-weight: bold;
		border: none;
		
		&::after {
			border: none;
		}
	}
</style>