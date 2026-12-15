/**
 * 校园闲置物品平台 - 小程序全局配置（本地演示数据版）
 *
 * 展示用：所有数据打包在小程序里，不依赖电脑和后端。
 * 朋友随时扫码都能看。若以后想连后端，把 utils/api.js 里的数据源切回网络请求即可。
 */
App({
    globalData: {
        appName: '校闲小栈',
        // 当前演示用户（模拟登录态，展示用）
        user: null,
        // AI 后端地址：手机与电脑连同一 WiFi、电脑后端启动时可体验真 AI。
        // 换网络后把这里改成电脑新的局域网 IP 即可（WiFi 设置里可查）。
        aiBaseUrl: 'http://192.168.43.7:8080'
    },

    onLaunch() {
        try {
            const user = wx.getStorageSync('user')
            if (user) this.globalData.user = user
        } catch (e) {
            // 缓存读取失败不影响启动
        }
        // 初始化微信云开发（AI 云函数依赖）。环境 ID 已配置，
        // 云函数部署后真 AI 立即生效；未部署/调用失败时 AI 自动降级到本地模拟。
        this.globalData.env = 'cloud1-d8ggfwh5bf0db5a41'
        try {
            if (wx.cloud) {
                wx.cloud.init({ env: this.globalData.env, traceUser: true })
                this.globalData.cloudReady = true
            }
        } catch (e) {
            this.globalData.cloudReady = false
        }
    },

    /** 模拟登录：直接从演示用户里按昵称找 */
    setLogin(user) {
        this.globalData.user = user
        try { wx.setStorageSync('user', user) } catch (e) {}
    },

    logout() {
        this.globalData.user = null
        try { wx.removeStorageSync('user') } catch (e) {}
    },

    isLogin() {
        return !!(this.globalData.user && this.globalData.user.id)
    }
})
