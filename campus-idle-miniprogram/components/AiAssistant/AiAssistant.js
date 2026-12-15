const ai = require('../../utils/ai.js')

let msgSeq = 0

Component({
    data: {
        visible: false,
        inputText: '',
        loading: false,
        messages: [],
        scrollToId: '',
        source: 'local',
        offlineReason: '',
        userInitial: '我',
        quickList: [
            '怎么发布闲置物品？',
            'AI 识图怎么用？',
            '怎么私信卖家？',
            '商品审核要多久？'
        ]
    },

    lifetimes: {
        attached() {
            let initial = '我'
            try {
                const app = getApp()
                const u = app.globalData.user
                if (u && (u.nickname || u.username)) initial = (u.nickname || u.username).charAt(0)
            } catch (e) {}
            this.setData({ userInitial: initial })
        }
    },

    methods: {
        openPanel() {
            this.setData({ visible: true })
            // 打开时探测云函数是否在线，状态栏实时显示「AI 在线 / 演示模式」及原因
            ai.checkBackend().then(res => {
                this.setData({
                    source: res.online ? 'ai' : 'local',
                    offlineReason: res.reason || ''
                })
            })
        },
        closePanel() {
            this.setData({ visible: false })
        },
        onInput(e) {
            this.setData({ inputText: e.detail.value })
        },
        sendQuick(e) {
            this.send(e.currentTarget.dataset.q)
        },
        send(preset) {
            const text = String((preset !== undefined ? preset : this.data.inputText) || '').trim()
            if (!text || this.data.loading) return

            const msgs = this.data.messages.concat([{
                id: ++msgSeq, role: 'user', content: text
            }])
            this.setData({ messages: msgs, inputText: '', loading: true, scrollToId: 'msg-' + msgSeq })

            // 只传最近 10 轮
            const history = msgs.slice(-10).map(m => ({ role: m.role, content: m.content }))
            ai.aiChat(history).then(res => {
                const reply = {
                    id: ++msgSeq,
                    role: 'assistant',
                    content: res.text || '抱歉，我暂时无法回答～'
                }
                this.setData({
                    messages: this.data.messages.concat([reply]),
                    loading: false,
                    source: res.source || 'local',
                    scrollToId: 'msg-' + msgSeq
                })
            })
        }
    }
})
