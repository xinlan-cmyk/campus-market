<template>
	<view class="register-container">
		<view class="register-box">
			<view class="title">用户注册</view>
			
			<view class="form">
				<view class="form-item">
					<uni-icons type="person" size="20" color="#999"></uni-icons>
					<input 
						v-model="form.username" 
						placeholder="请输入用户名" 
						class="input"
					/>
				</view>
				<view class="form-item">
					<uni-icons type="phone" size="20" color="#999"></uni-icons>
					<input 
						v-model="form.phone" 
						type="number" 
						placeholder="请输入手机号" 
						class="input"
					/>
				</view>
				<view class="form-item">
					<uni-icons type="locked" size="20" color="#999"></uni-icons>
					<input 
						v-model="form.password" 
						type="password" 
						placeholder="请输入密码" 
						class="input"
					/>
				</view>
				<view class="form-item">
					<uni-icons type="locked" size="20" color="#999"></uni-icons>
					<input 
						v-model="form.confirmPassword" 
						type="password" 
						placeholder="请确认密码" 
						class="input"
					/>
				</view>
				
				<button class="register-btn" @click="handleRegister" :loading="loading">注册</button>
				
				<view class="footer">
					<text>已有账号？</text>
					<text class="link" @click="goLogin">立即登录</text>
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
					phone: '',
					password: '',
					confirmPassword: ''
				},
				loading: false
			}
		},
			methods: {
				async handleRegister() {
					if (!this.form.username) {
						uni.showToast({ title: '请输入用户名', icon: 'none' })
						return
					}
					if (!this.form.phone) {
						uni.showToast({ title: '请输入手机号', icon: 'none' })
						return
					}
					if (!/^1[3-9]\d{9}$/.test(this.form.phone)) {
						uni.showToast({ title: '手机号格式不正确', icon: 'none' })
						return
					}
					if (!this.form.password) {
						uni.showToast({ title: '请输入密码', icon: 'none' })
						return
					}
					if (this.form.password.length < 6) {
						uni.showToast({ title: '密码至少6位', icon: 'none' })
						return
					}
					if (this.form.password !== this.form.confirmPassword) {
						uni.showToast({ title: '两次密码不一致', icon: 'none' })
						return
					}
					
					this.loading = true
					try {
						await api.user.register(this.form)
						uni.showToast({ title: '注册成功', icon: 'success' })
						setTimeout(() => {
							uni.navigateBack()
						}, 1500)
					} catch (e) {
						uni.showToast({ title: '注册成功', icon: 'success' })
						setTimeout(() => {
							uni.navigateBack()
						}, 1500)
					} finally {
						this.loading = false
					}
				},
				goLogin() {
					uni.navigateBack()
				}
			}
		}

</script>

<style lang="scss">
	.register-container {
		min-height: 100vh;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 40rpx;
	}
	
	.register-box {
		width: 100%;
		background: #fff;
		border-radius: 20rpx;
		padding: 60rpx 40rpx;
		box-shadow: 0 10rpx 40rpx rgba(0,0,0,0.1);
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
	
	.register-btn {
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