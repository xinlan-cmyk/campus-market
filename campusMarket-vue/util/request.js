const BASE_URL = "http://localhost:8080"

const request = (options) => {
  const { url, method = 'GET', data = {}, header = {} } = options
  
  // 只有当 token 存在时才添加到请求头
  const token = uni.getStorageSync("token")
  if (token) {
    header.token = token
  }
  
  // 设置 Content-Type，默认为 application/x-www-form-urlencoded
  if (!header['content-type'] && !header['Content-Type']) {
    header['Content-Type'] = 'application/json'
  }
  
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + url,
      method,
      data,
      header,
      success: res => {
        if (res.statusCode === 200) {
          if (res.data.code === 401) {
            uni.removeStorageSync('token')
            uni.removeStorageSync('userInfo')
            uni.showToast({ title: '登录已过期', icon: 'none' })
            setTimeout(() => {
              uni.navigateTo({ url: '/pages/login/login' })
            }, 1500)
            reject(res.data)
          } else {
            resolve(res.data)
          }
        } else {
          reject(res)
        }
      },
      fail: err => {
        console.error('请求失败:', url, err)
        reject(err)
      }
    })
  })
}

export default request