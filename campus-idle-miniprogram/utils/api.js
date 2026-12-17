/**
 * 数据访问层（本地演示版）
 *
 * 页面统一通过这里取数，函数签名和后端接口一一对应。
 * 所有方法返回 Promise，页面用 .then() 即可，和真实网络请求写法一致。
 * 以后要连真后端，只需把这里改成 wx.request，页面代码不用动。
 *
 * 数据隔离规则（2026-11-27 重构）：
 * - 每个用户的数据用 userId 作后缀隔离：myPublished_<uid> / collect_<uid> / myDemand_<uid>
 * - 「我发布的」只返回本人商品（mock 按 sellerId 归属 + 本人本地发布），不再 fallback 到全部
 * - 首页展示所有用户审核通过的商品
 * - 管理员横跨所有用户取数：待审核 / 全部商品 / 全部成交记录
 */
const mock = require('./mockData.js')
const app = getApp()

// 通用缓存读写
function readSet(key) {
    try { return wx.getStorageSync(key) || [] } catch (e) { return [] }
}
function writeSet(key, arr) {
    try { wx.setStorageSync(key, arr) } catch (e) {}
}
function readObj(key) {
    try { return wx.getStorageSync(key) || {} } catch (e) { return {} }
}

// ===== 当前用户 / 隔离 key =====
function currentUser() {
    return (app && app.globalData && app.globalData.user) || null
}
function currentUid() {
    const u = currentUser()
    return u ? u.id : null
}
function isAdmin() {
    const u = currentUser()
    return !!(u && u.role === 2)
}
function userKey(prefix) {
    const uid = currentUid()
    return uid != null ? prefix + '_' + uid : prefix + '_guest'
}
function readUserSet(prefix) { return readSet(userKey(prefix)) }
function writeUserSet(prefix, arr) { writeSet(userKey(prefix), arr) }

// ===== 用户账户体系 =====
// 注册用户、资料/状态/角色改动都存本地缓存，叠加在 mock 基础用户之上。
// 这样改 mockData.js 时基础数据即时生效，用户自己的改动也不丢失。
function registeredUsers() { return readSet('registeredUsers') }
function writeRegisteredUsers(arr) { writeSet('registeredUsers', arr) }
function userOverrides() { return readObj('userOverrides') }
function writeUserOverrides(m) { writeSet('userOverrides', m) }

// 敏感词、商品删除记录
function sensitiveWords() { return readSet('sensitiveWords') }
function writeSensitiveWords(arr) { writeSet('sensitiveWords', arr) }
function deletedGoods() { return readSet('deletedGoods') }
function writeDeletedGoods(arr) { writeSet('deletedGoods', arr) }
// 改价覆盖表：本人改价后覆盖 mock / 本地商品原价，首页与详情统一读到新价
function priceOverride() { return readObj('goodsPriceOverride') }
function setPriceOverride(id, price) {
    const m = priceOverride()
    m[String(id)] = String(price)
    writeSet('goodsPriceOverride', m)
}
/** 把价格覆盖应用到商品对象（不改原对象） */
function applyPrice(g) {
    const p = priceOverride()[String(g && g.id)]
    return p != null ? Object.assign({}, g, { price: p }) : g
}
// 求购管理：改价覆盖 + 删除记录（管理员）
function demandPriceOverride() { return readObj('demandPriceOverride') }
function setDemandPriceOverride(id, price) {
    const m = demandPriceOverride()
    m[String(id)] = String(price)
    writeSet('demandPriceOverride', m)
}
function deletedDemands() { return readSet('deletedDemands') }
function writeDeletedDemands(arr) { writeSet('deletedDemands', arr) }

// ===== 私聊（一对一会话）=====
// 会话按「双方 id 组合」存储，与当前登录者无关，因此任意账号登录都能看到同一会话的完整对话。
// key 形如 '2_3'（小 id 在前），value 为消息数组 [{id,fromId,toId,text,time,read}]。
function pairKey(a, b) {
    const x = String(a), y = String(b)
    return x < y ? x + '_' + y : y + '_' + x
}
function chatSessions() { return readObj('chatSessions') }
function writeChatSessions(m) { writeSet('chatSessions', m) }

// ===== 云端真实私聊 =====
// 消息统一存云数据库（chat 云函数），所有账号共享同一份数据，跨设备可收发。
// 云开发未就绪 / 云函数未部署时，自动降级到本地缓存，保证页面不报错。
function chatUseCloud() {
    return !!(app && app.globalData && app.globalData.cloudReady && wx.cloud)
}
function callChatCloud(action, payload) {
    return new Promise((resolve, reject) => {
        if (!chatUseCloud()) { reject(new Error('云开发未就绪')); return }
        wx.cloud.callFunction({
            name: 'chat',
            data: Object.assign({ action: action }, payload || {})
        }).then(res => {
            const r = res && res.result
            if (r && r.code === 200) { resolve(r); return }
            reject(new Error((r && r.msg) || '云函数返回异常'))
        }).catch(err => reject(err))
    })
}

function shortTime(t) {
    if (!t) return ''
    const s = String(t)
    if (s.length >= 16) {
        const d = s.slice(0, 10)
        return d === formatNow().slice(0, 10) ? s.slice(11, 16) : s.slice(5, 10)
    }
    return s
}
/** 首次使用时把 mock 预置消息灌入会话（只灌一次，之后以本地存储为准） */
function ensureChatSeed() {
    const m = chatSessions()
    let changed = false
    ;(mock.messages || []).forEach(msg => {
        const key = pairKey(msg.sendUserId, msg.recvUserId)
        if (!m[key]) { m[key] = []; changed = true }
        if (!m[key].some(x => String(x.id) === String(msg.id))) {
            m[key].push({
                id: msg.id,
                fromId: String(msg.sendUserId),
                toId: String(msg.recvUserId),
                text: msg.content,
                time: msg.time || msg.createTime,
                read: msg.read != null ? !!msg.read : true
            })
            changed = true
        }
    })
    if (changed) writeChatSessions(m)
    return m
}

/** 合并基础用户 + 注册用户 + 改动覆盖，得到全部账户 */
function allUsers() {
    const ov = userOverrides()
    const apply = u => Object.assign({}, u, ov[String(u.id)] || {})
    return mock.users.map(apply).concat(registeredUsers().map(apply))
        .filter(u => !u.deleted)
}

/** 解析头像字段：新格式为 JSON {url} 或 {emoji,bg}；旧格式为渐变字符串 */
function parseAvatar(avatar, nickname) {
    const fallback = { url: '', emoji: (nickname || '?').charAt(0), bg: '#409EFF' }
    if (!avatar) return fallback
    if (avatar.indexOf('{') === 0) {
        try {
            const o = JSON.parse(avatar)
            return {
                url: o.url || '',
                emoji: o.emoji || (nickname || '?').charAt(0),
                bg: o.bg || '#409EFF'
            }
        } catch (e) { return fallback }
    }
    return fallback
}

/** 按 id 或账号/昵称找用户 */
function findUser(account) {
    return allUsers().find(u =>
        String(u.id) === String(account) || u.username === account || u.nickname === account)
}

/** 管理员对商品的状态覆盖：{ id: 'offline' | 'approved' }（下架/上架，全局生效） */
function statusOverride() { return readObj('goodsStatusOverride') }
function setStatusOverride(id, st) {
    const m = statusOverride()
    m[String(id)] = st
    writeSet('goodsStatusOverride', m)
}

/** 汇总所有用户本地发布的商品（管理员用） */
function allLocalPublished() {
    let all = []
    mock.users.forEach(u => {
        (readSet('myPublished_' + u.id) || []).forEach(g => all.push(g))
    })
    // 兼容早期版本的全局缓存
    const legacy = readSet('myPublished') || []
    legacy.forEach(g => { if (!all.some(x => String(x.id) === String(g.id))) all.push(g) })
    return all
}

/** 在所有用户的发布缓存中删除指定 id 的商品 */
function removeLocalPublished(id) {
    mock.users.forEach(u => {
        const key = 'myPublished_' + u.id
        const arr = readSet(key) || []
        const next = arr.filter(g => String(g.id) !== String(id))
        if (next.length !== arr.length) writeSet(key, next)
    })
    const lk = 'myPublished'
    const la = readSet(lk) || []
    const nextLegacy = la.filter(g => String(g.id) !== String(id))
    if (nextLegacy.length !== la.length) writeSet(lk, nextLegacy)
}

/** 在所有用户的发布缓存中找到 id 并执行更新 */
function updateLocalPublished(id, updater) {
    let found = false
    mock.users.forEach(u => {
        const key = 'myPublished_' + u.id
        const arr = readSet(key) || []
        let changed = false
        arr.forEach(g => {
            if (String(g.id) === String(id)) { updater(g); found = true; changed = true }
        })
        if (changed) writeSet(key, arr)
    })
    const lk = 'myPublished'
    const la = readSet(lk) || []
    let lc = false
    la.forEach(g => { if (String(g.id) === String(id)) { updater(g); found = true; lc = true } })
    if (lc) writeSet(lk, la)
    return found
}

/** 演示成交记录：买家/卖家各有归属，管理员可见全部 */
function demoOrders() {
    const goods = id => mock.goods.find(x => String(x.id) === String(id)) || mock.goods[0]
    const name = id => { const u = mock.users.find(x => x.id === id); return u ? u.nickname : '' }
    const make = (id, goodsId, buyerId, sellerId, status, time) => {
        const g = goods(goodsId)
        return {
            id: id, goodsId: g.id, goodsName: g.title, price: g.price, imgUrl: g.imgUrl,
            buyerId: buyerId, sellerId: sellerId,
            buyerName: name(buyerId), sellerName: name(sellerId) || g.sellerName,
            tradeAddress: g.address, createTime: time, status: status
        }
    }
    return [
        make('D2026112001', 101, 3, 2, '已完成', '2026-11-20 14:30:00'),
        make('D2026112102', 102, 2, 3, '已完成', '2026-11-21 10:15:00'),
        make('D2026112303', 103, 100004, 2, '交易中', '2026-11-23 16:40:00'),
        make('D2026112504', 106, 2, 3, '已完成', '2026-11-25 09:20:00')
    ]
}

const api = {
    // ===== 敏感词管理（管理员） =====
    getSensitiveWords() {
        const defaults = ['违禁品', '走私', '刷单', '诈骗']
        const custom = sensitiveWords()
        return Promise.resolve({ code: 200, data: defaults.concat(custom) })
    },

    addSensitiveWord(word) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        word = (word || '').trim()
        if (!word) return Promise.resolve({ code: 500, msg: '请输入敏感词' })
        const list = sensitiveWords()
        if (list.indexOf(word) >= 0) return Promise.resolve({ code: 500, msg: '该词已存在' })
        list.push(word)
        writeSensitiveWords(list)
        return Promise.resolve({ code: 200, msg: '已添加' })
    },

    deleteSensitiveWord(word) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const list = sensitiveWords().filter(w => w !== word)
        writeSensitiveWords(list)
        return Promise.resolve({ code: 200, msg: '已删除' })
    },

    // ===== 数据看板（管理员） =====
    getDashboard() {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const users = allUsers()
        const deleted = deletedGoods()
        const locals = allLocalPublished().filter(g => deleted.indexOf(String(g.id)) < 0)
        // 全部商品（基础 + 本地发布，排除已删除），用于多维图表
        const allGoods = mock.goods.filter(g => deleted.indexOf(String(g.id)) < 0).concat(locals)
        const goodsCount = allGoods.length
        const orders = demoOrders()
        const pending = locals.filter(g => g.status === 'pending').length

        // 审核状态分布（基础 mock 商品无审核字段，视为已通过；本地发布按状态判定）
        const isApproved = g => g.auditStatus === 1 || g.status === 'approved' ||
            (g.status == null && g.auditStatus == null)
        const isRejected = g => g.auditStatus === 2 || g.status === 'rejected'
        const approved = allGoods.filter(isApproved).length
        const rejected = allGoods.filter(isRejected).length
        const audit = [
            { name: '已通过', value: approved, color: '#67C23A' },
            { name: '待审核', value: pending, color: '#E6A23C' },
            { name: '已驳回', value: rejected, color: '#F56C6C' }
        ]

        // 分类分布（取前 6）
        const catMap = {}
        allGoods.forEach(g => { const c = g.category || '其他'; catMap[c] = (catMap[c] || 0) + 1 })
        const catMax = Math.max(1, ...Object.values(catMap))
        const categories = Object.keys(catMap).map(name => ({
            name, value: catMap[name], pct: Math.round(catMap[name] / catMax * 100)
        })).sort((a, b) => b.value - a.value).slice(0, 6)
        const catColors = ['#409EFF', '#7B68EE', '#67C23A', '#E6A23C', '#F56C6C', '#17A2B8']
        categories.forEach((c, i) => { c.color = catColors[i % catColors.length] })

        // 价格区间分布
        const ranges = [{ name: '0-30', min: 0, max: 30 }, { name: '31-100', min: 30, max: 100 },
            { name: '101-300', min: 100, max: 300 }, { name: '300+', min: 300, max: Infinity }]
        const prices = ranges.map((r, i) => ({ name: r.name, value: 0, color: catColors[i % catColors.length] }))
        allGoods.forEach(g => {
            const p = Number(g.price) || 0
            const idx = ranges.findIndex(r => p >= r.min && p < r.max)
            if (idx >= 0) prices[idx].value++
        })
        const priceMax = Math.max(1, ...prices.map(p => p.value))
        prices.forEach(p => { p.h = Math.max(p.value ? 10 : 0, Math.round(p.value / priceMax * 100)) })

        // 发布达人榜（取前 5）
        const sellerMap = {}
        allGoods.forEach(g => { const n = g.sellerName || g.publisher || '匿名同学'; sellerMap[n] = (sellerMap[n] || 0) + 1 })
        const sellerMax = Math.max(1, ...Object.values(sellerMap))
        const sellers = Object.keys(sellerMap).map((name, i) => ({
            name, value: sellerMap[name], pct: Math.round(sellerMap[name] / sellerMax * 100),
            color: catColors[i % catColors.length]
        })).sort((a, b) => b.value - a.value).slice(0, 5)

        // 审核完成率
        const auditRate = goodsCount ? Math.round(approved / goodsCount * 100) : 0

        return Promise.resolve({
            code: 200,
            data: {
                userCount: users.length,
                goodsCount: goodsCount,
                orderCount: orders.length,
                pendingCount: pending,
                audit: audit,
                auditRate: auditRate,
                categories: categories,
                prices: prices,
                sellers: sellers
            }
        })
    },

    /** 管理员删除商品 */
    deleteGoods(id) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const list = deletedGoods()
        if (list.indexOf(String(id)) < 0) list.push(String(id))
        writeDeletedGoods(list)
        return Promise.resolve({ code: 200, msg: '已删除' })
    },

    /** 驳回商品（带理由） */
    rejectGoodsWithReason(id, reason) {
        updateLocalPublished(id, g => {
            g.status = 'rejected'
            g.reason = reason || '不符合平台规范'
            g.reviewTime = formatNow()
        })
        return Promise.resolve({ code: 200, msg: '已驳回' })
    },

    /** 解析头像（供页面渲染） */
    parseAvatar(avatar, nickname) { return parseAvatar(avatar, nickname) },

    /** 商品列表（首页）——所有用户审核通过的商品，排除管理员下架的 */
    getGoodsList(params) {
        const { category } = params || {}
        const ov = statusOverride()
        const localApproved = allLocalPublished().filter(g => g.status === 'approved')
        let list = mock.goods.concat(localApproved)
        const deleted = deletedGoods()
        list = list.filter(g => ov[String(g.id)] !== 'offline' && deleted.indexOf(String(g.id)) < 0)
        if (category && category !== '全部') {
            list = list.filter(g => g.category === category)
        }
        return Promise.resolve({ code: 200, data: list.map(applyPrice) })
    },

    /** 待审核商品列表（管理员用——横跨所有用户） */
    getPendingGoods() {
        const pending = allLocalPublished().filter(g => g.status === 'pending')
        return Promise.resolve({ code: 200, data: pending })
    },

    /** 全部商品（管理员用：mock + 所有用户本地发布，含状态） */
    getAllGoodsForAdmin() {
        const ov = statusOverride()
        const locals = allLocalPublished()
        const localIds = locals.map(g => String(g.id))
        const list = []
        mock.goods.forEach(g => {
            if (localIds.indexOf(String(g.id)) >= 0) return
            list.push(Object.assign({}, g, {
                _source: 'mock',
                status: ov[String(g.id)] === 'offline' ? 'offline' : 'approved'
            }))
        })
        locals.forEach(g => {
            const st = ov[String(g.id)] || g.status || 'approved'
            list.push(Object.assign({}, g, { _source: 'local', status: st }))
        })
        // 关键修复：过滤掉已删除商品，否则管理员点删除后列表仍显示
        const deleted = deletedGoods()
        const filtered = list.filter(g => deleted.indexOf(String(g.id)) < 0)
        return Promise.resolve({ code: 200, data: filtered.map(applyPrice) })
    },

    /** 管理员上架/下架任意商品 */
    setGoodsStatus(id, status) {
        setStatusOverride(id, status)
        updateLocalPublished(id, g => { g.status = status })
        return Promise.resolve({ code: 200, msg: status === 'offline' ? '已下架' : '已上架' })
    },

    /** 审核通过（管理员） */
    approveGoods(id) {
        updateLocalPublished(id, g => { g.status = 'approved'; g.reviewTime = formatNow() })
        return Promise.resolve({ code: 200, msg: '已通过' })
    },

    /** 审核驳回（管理员） */
    rejectGoods(id) {
        updateLocalPublished(id, g => { g.status = 'rejected'; g.reviewTime = formatNow() })
        return Promise.resolve({ code: 200, msg: '已驳回' })
    },

    /** 商品详情（含所有用户本地发布的商品） */
    getGoodsDetail(id) {
        let g = mock.goods.find(item => String(item.id) === String(id))
        if (!g) {
            g = allLocalPublished().find(item => String(item.id) === String(id)) || null
        }
        return Promise.resolve({ code: 200, data: g ? applyPrice(g) : null })
    },

    /** 本人改价：覆盖商品价格（首页/详情/我的发布统一生效） */
    editMyGoodsPrice(id, price) {
        const me = currentUser()
        if (!me) return Promise.resolve({ code: 401, msg: '请先登录' })
        const p = String(price == null ? '' : price).trim()
        if (!p || isNaN(Number(p)) || Number(p) < 0) return Promise.resolve({ code: 400, msg: '请输入有效价格' })
        setPriceOverride(id, p)
        // 本地发布的商品同步改价
        updateLocalPublished(id, g => { g.price = p })
        return Promise.resolve({ code: 200, msg: '改价成功' })
    },

    /** 本人删除：从我的发布移除，并在全站下架 */
    deleteMyGoods(id) {
        const me = currentUser()
        if (!me) return Promise.resolve({ code: 401, msg: '请先登录' })
        // 本地发布的商品直接删除
        removeLocalPublished(id)
        // mock 商品通过在全站下架实现
        const list = deletedGoods()
        if (list.indexOf(String(id)) < 0) list.push(String(id))
        writeDeletedGoods(list)
        return Promise.resolve({ code: 200, msg: '删除成功' })
    },

    /** 分类列表 */
    getCategories() {
        const set = []
        mock.goods.forEach(g => {
            if (g.category && set.indexOf(g.category) < 0) set.push(g.category)
        })
        return Promise.resolve({ code: 200, data: ['全部'].concat(set) })
    },

    /** 求购列表（应用管理员改价与删除） */
    getDemandList() {
        const priceOv = demandPriceOverride()
        const deleted = deletedDemands()
        const list = mock.demand
            .filter(d => deleted.indexOf(String(d.id)) < 0)
            .map(d => priceOv[String(d.id)] != null
                ? Object.assign({}, d, { price: priceOv[String(d.id)], expectPrice: priceOv[String(d.id)] })
                : d)
        return Promise.resolve({ code: 200, data: list })
    },

    /** 管理员：改求购价格 */
    editDemandPrice(id, price) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const p = String(price == null ? '' : price).trim()
        if (!p || isNaN(Number(p)) || Number(p) < 0) return Promise.resolve({ code: 400, msg: '请输入有效价格' })
        setDemandPriceOverride(id, p)
        return Promise.resolve({ code: 200, msg: '改价成功' })
    },

    /** 管理员：删除求购 */
    deleteDemand(id) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const list = deletedDemands()
        if (list.indexOf(String(id)) < 0) list.push(String(id))
        writeDeletedDemands(list)
        return Promise.resolve({ code: 200, msg: '删除成功' })
    },

    /** 登录：注册账户校验密码；内置演示账户任意密码；封禁账户禁止登录 */
    login(username, password) {
        if (!username || !password) {
            return Promise.resolve({ code: 500, msg: '请输入账号和密码' })
        }
        const u = findUser(username)
        if (!u) {
            return Promise.resolve({ code: 500, msg: '账号不存在，请先注册' })
        }
        if (u.status === 0) {
            return Promise.resolve({ code: 500, msg: '该账号已被封禁，请联系管理员' })
        }
        // 注册账户必须密码正确；内置演示账户为展示方便，任意非空密码即可
        if (u.password && u.password !== password) {
            return Promise.resolve({ code: 500, msg: '密码错误' })
        }
        app.setLogin(u)
        return Promise.resolve({ code: 200, data: u })
    },

    /** 注册新账户 */
    register(form) {
        const username = (form.username || '').trim()
        const password = (form.password || '').trim()
        const nickname = (form.nickname || '').trim()
        if (!username || !password || !nickname) {
            return Promise.resolve({ code: 500, msg: '请填写账号、密码和昵称' })
        }
        if (username.length < 2 || username.length > 20) {
            return Promise.resolve({ code: 500, msg: '账号长度需 2～20 位' })
        }
        if (password.length < 6) {
            return Promise.resolve({ code: 500, msg: '密码至少 6 位' })
        }
        if (findUser(username)) {
            return Promise.resolve({ code: 500, msg: '该账号已存在，请换一个' })
        }
        const u = {
            id: 'u_' + Date.now(),
            username: username,
            password: password,
            nickname: nickname,
            avatar: form.avatar || '',
            role: 1,
            status: 1,
            createTime: formatNow()
        }
        const list = registeredUsers()
        list.push(u)
        writeRegisteredUsers(list)
        app.setLogin(u)
        return Promise.resolve({ code: 200, data: u, msg: '注册成功' })
    },

    /** 一键体验：以普通用户身份进入（保留作为快速入口，不作为默认流程） */
    quickLogin() {
        const u = allUsers().find(item => item.role === 1 && item.status !== 0) || mock.users[0]
        if (!u) {
            return Promise.resolve({ code: 500, msg: '暂无法进入，请稍后重试' })
        }
        app.setLogin(u)
        return Promise.resolve({ code: 200, data: u })
    },

    /** 全部账户（求购联系人选择等内部用途） */
    getDemoUsers() {
        return Promise.resolve({ code: 200, data: allUsers() })
    },

    /** 管理员：查看全部账户 */
    getAllUsers() {
        const me = currentUser()
        if (!me || me.role !== 2) {
            return Promise.resolve({ code: 403, msg: '无权限', data: [] })
        }
        return Promise.resolve({ code: 200, data: allUsers() })
    },

    /** 修改个人资料（昵称/头像），用户改自己；管理员可改任意用户 */
    updateProfile(userId, patch) {
        const me = currentUser()
        if (!me) return Promise.resolve({ code: 500, msg: '请先登录' })
        const targetId = userId || me.id
        if (String(targetId) !== String(me.id) && me.role !== 2) {
            return Promise.resolve({ code: 403, msg: '只能修改自己的资料' })
        }
        const target = allUsers().find(u => String(u.id) === String(targetId))
        if (!target) return Promise.resolve({ code: 500, msg: '用户不存在' })
        const ov = userOverrides()
        const cur = ov[String(target.id)] || {}
        ov[String(target.id)] = Object.assign({}, cur, patch)
        writeUserOverrides(ov)
        // 若改的是当前登录用户，同步登录态
        if (String(target.id) === String(me.id)) {
            app.setLogin(Object.assign({}, me, patch))
        }
        return Promise.resolve({ code: 200, msg: '资料已保存' })
    },

    /** 管理员：封禁/解封账户（status: 0 封禁 / 1 正常） */
    setUserStatus(userId, status) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const ov = userOverrides()
        const cur = ov[String(userId)] || {}
        ov[String(userId)] = Object.assign({}, cur, { status: status })
        writeUserOverrides(ov)
        return Promise.resolve({ code: 200, msg: status === 0 ? '已封禁' : '已解封' })
    },

    /** 管理员：设置角色（role: 1 普通 / 2 管理员） */
    setUserRole(userId, role) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const ov = userOverrides()
        const cur = ov[String(userId)] || {}
        ov[String(userId)] = Object.assign({}, cur, { role: role })
        writeUserOverrides(ov)
        // 改的是自己则同步登录态
        const me = currentUser()
        if (me && String(me.id) === String(userId)) {
            app.setLogin(Object.assign({}, me, { role: role }))
        }
        return Promise.resolve({ code: 200, msg: role === 2 ? '已设为管理员' : '已取消管理员' })
    },

    /** 管理员：删除账户（内置账户只标记删除，注册账户真实移除） */
    deleteUser(userId) {
        if (!isAdmin()) return Promise.resolve({ code: 403, msg: '无权限' })
        const me = currentUser()
        if (me && String(me.id) === String(userId)) {
            return Promise.resolve({ code: 500, msg: '不能删除自己的账号' })
        }
        const reg = registeredUsers()
        const idx = reg.findIndex(u => String(u.id) === String(userId))
        if (idx >= 0) {
            reg.splice(idx, 1)
            writeRegisteredUsers(reg)
        } else {
            const ov = userOverrides()
            const cur = ov[String(userId)] || {}
            ov[String(userId)] = Object.assign({}, cur, { deleted: true, status: 0 })
            writeUserOverrides(ov)
        }
        return Promise.resolve({ code: 200, msg: '已删除' })
    },

    /** 收藏：是否已收藏（按用户隔离） */
    isCollected(goodsId) {
        const set = readUserSet('collect')
        return Promise.resolve({ code: 200, data: set.indexOf(String(goodsId)) >= 0 })
    },

    /** 收藏/取消收藏（按用户隔离） */
    toggleCollect(goodsId) {
        const set = readUserSet('collect')
        const key = String(goodsId)
        const idx = set.indexOf(key)
        if (idx >= 0) set.splice(idx, 1)
        else set.push(key)
        writeUserSet('collect', set)
        return Promise.resolve({ code: 200, data: idx < 0 })
    },

    /** 我的收藏列表（按用户隔离） */
    getCollectList() {
        const set = readUserSet('collect')
        const list = mock.goods.filter(g => set.indexOf(String(g.id)) >= 0)
        return Promise.resolve({ code: 200, data: list })
    },

    /** 我发布的：仅本人商品（mock 按 sellerId 归属 + 本人本地发布，未登录返回空） */
    getMyGoods() {
        const me = currentUser()
        if (!me) return Promise.resolve({ code: 200, data: [] })
        const local = readUserSet('myPublished')
        const mockMine = mock.goods.filter(g =>
            g.sellerId === me.id || (me.nickname && g.sellerName === me.nickname))
        return Promise.resolve({ code: 200, data: local.concat(mockMine).map(applyPrice) })
    },

    /** 我发布的（含本地新发布）——兼容原调用 */
    getAllMyGoods() { return api.getMyGoods() },

    /** 订单：管理员看全部成交记录；普通用户只看与自己相关的（买家或卖家） */
    getOrders() {
        const all = demoOrders()
        const me = currentUser()
        if (me && me.role === 2) {
            return Promise.resolve({ code: 200, data: all, isAdmin: true })
        }
        if (!me) return Promise.resolve({ code: 200, data: [], isAdmin: false })
        const mine = all.filter(o => o.buyerId === me.id || o.sellerId === me.id)
        return Promise.resolve({ code: 200, data: mine, isAdmin: false })
    },

    /** 会话列表：优先云端，未部署云函数时降级本地 */
    getConversations() {
        const me = currentUser()
        const myId = me ? String(me.id) : null
        // 云端：从云数据库聚合我的会话
        if (myId && chatUseCloud()) {
            return callChatCloud('conversations', { myId: myId }).then(res => {
                const list = (res.data || []).map(c => {
                    const otherId = String(c.userId)
                    const other = allUsers().find(u => String(u.id) === otherId)
                    const name = other ? (other.nickname || other.username) : ('用户' + otherId)
                    const av = other ? parseAvatar(other.avatar, name) : null
                    return {
                        userId: otherId,
                        name: name,
                        avatarText: av ? av.emoji : name.charAt(0),
                        avatarBg: av ? av.bg : '#409EFF',
                        lastMessage: c.lastMessage,
                        time: shortTime(c.time),
                        unread: c.unread || 0
                    }
                })
                return { code: 200, data: list, source: 'cloud' }
            }).catch(() => localConversations())
        }
        return localConversations()
    },

    /** 聊天记录：优先云端，未部署云函数时降级本地 */
    getChatMessages(otherId) {
        const me = currentUser()
        const myId = me ? String(me.id) : ''
        const other = allUsers().find(u => String(u.id) === String(otherId))
        const otherName = other ? (other.nickname || other.username) : '卖家'
        if (myId && chatUseCloud()) {
            return callChatCloud('list', { myId: myId, otherId: String(otherId) }).then(res => {
                const msgs = res.data || []
                return {
                    code: 200,
                    data: msgs.map(m => ({
                        id: m.id,
                        from: String(m.fromId) === String(myId) ? 'me' : 'other',
                        text: m.text,
                        time: shortTime(m.time)
                    })),
                    myName: me ? (me.nickname || me.username || '我') : '我',
                    otherName: otherName,
                    source: 'cloud'
                }
            }).catch(() => localChatMessages(otherId, myId, otherName))
        }
        return localChatMessages(otherId, myId, otherName)
    },

    /** 发送私信：优先写云数据库（对方立刻可见），未部署云函数时降级本地 */
    sendChatMessage(otherId, text) {
        const me = currentUser()
        if (!me) return Promise.resolve({ code: 401, msg: '请先登录' })
        const content = String(text || '').trim()
        if (!content) return Promise.resolve({ code: 500, msg: '内容不能为空' })
        if (String(me.id) === String(otherId)) return Promise.resolve({ code: 500, msg: '不能和自己聊天' })

        if (chatUseCloud()) {
            return callChatCloud('send', {
                fromId: String(me.id),
                toId: String(otherId),
                text: content,
                time: formatNow()
            }).then(res => ({
                code: 200,
                msg: '已发送',
                data: { id: res.data && res.data.id },
                source: 'cloud'
            })).catch(() => localSendChatMessage(otherId, content, me))
        }
        return localSendChatMessage(otherId, content, me)
    },

    /** 发布商品（按用户隔离存储，新发布先进待审核） */
    publishGoods(form) {
        const me = currentUser()
        const list = readUserSet('myPublished')
        const item = {
            id: 'local-' + Date.now(),
            title: form.title,
            price: String(form.price || ''),
            category: form.category || '其他',
            quality: form.quality || '',
            tradeWay: form.tradeWay || '面议',
            address: form.address || '',
            desc: form.desc || '',
            imgUrl: form.imgUrl || '',
            sellerId: me ? me.id : null,
            sellerName: (me && me.nickname) || '我',
            createTime: formatNow(),
            status: 'pending'
        }
        list.unshift(item)
        writeUserSet('myPublished', list)
        return Promise.resolve({ code: 200, msg: '发布成功，待审核', data: item })
    },

    /** 发布求购（按用户隔离存储） */
    publishDemand(form) {
        const me = currentUser()
        const list = readUserSet('myDemand')
        list.unshift({
            id: 'local-' + Date.now(),
            title: form.title,
            desc: form.desc || '',
            price: String(form.price || ''),
            publisher: (me && me.nickname) || '我'
        })
        writeUserSet('myDemand', list)
        return Promise.resolve({ code: 200, msg: '发布成功' })
    },

    /** 求购列表（含本人新发布） */
    getAllDemand() {
        const local = readUserSet('myDemand')
        return api.getDemandList().then(res => ({
            code: 200,
            data: local.concat(res.data)
        }))
    },

    /** 本人发布的求购改价：只改 myDemand_<uid> 里自己那条 */
    editMyDemandPrice(id, price) {
        const me = currentUser()
        if (!me) return Promise.resolve({ code: 401, msg: '请先登录' })
        const p = String(price == null ? '' : price).trim()
        if (!p || isNaN(Number(p)) || Number(p) < 0) return Promise.resolve({ code: 400, msg: '请输入有效价格' })
        const list = readUserSet('myDemand')
        let hit = false
        list.forEach(d => { if (String(d.id) === String(id)) { d.price = p; d.expectPrice = p; hit = true } })
        if (!hit) return Promise.resolve({ code: 403, msg: '只能修改自己发布的求购' })
        writeUserSet('myDemand', list)
        return Promise.resolve({ code: 200, msg: '改价成功' })
    },

    /** 本人发布的求购删除：只删 myDemand_<uid> 里自己那条 */
    deleteMyDemand(id) {
        const me = currentUser()
        if (!me) return Promise.resolve({ code: 401, msg: '请先登录' })
        const list = readUserSet('myDemand')
        const next = list.filter(d => String(d.id) !== String(id))
        if (next.length === list.length) return Promise.resolve({ code: 403, msg: '只能删除自己发布的求购' })
        writeUserSet('myDemand', next)
        return Promise.resolve({ code: 200, msg: '删除成功' })
    }
}

// ===== 本地降级实现（云函数未部署时使用，逻辑与改造前一致）=====
function localSendChatMessage(otherId, content, me) {
    const sessions = ensureChatSeed()
    const key = pairKey(me.id, otherId)
    if (!sessions[key]) sessions[key] = []
    const id = 'm' + Date.now() + Math.floor(Math.random() * 1000)
    sessions[key].push({
        id: id,
        fromId: String(me.id),
        toId: String(otherId),
        text: content,
        time: formatNow(),
        read: false
    })
    writeChatSessions(sessions)
    return Promise.resolve({ code: 200, msg: '已发送(本地)', data: { id: id }, source: 'local' })
}

function localChatMessages(otherId, myId, otherName) {
    const sessions = ensureChatSeed()
    const key = pairKey(myId, otherId)
    let msgs = (sessions[key] || []).slice()
    let changed = false
    msgs.forEach(m => { if (String(m.toId) === String(myId) && !m.read) { m.read = true; changed = true } })
    if (changed) { sessions[key] = msgs; writeChatSessions(sessions) }
    const me = currentUser()
    return Promise.resolve({
        code: 200,
        source: 'local',
        data: msgs.map(m => ({
            id: m.id,
            from: String(m.fromId) === String(myId) ? 'me' : 'other',
            text: m.text,
            time: shortTime(m.time)
        })),
        myName: me ? (me.nickname || me.username || '我') : '我',
        otherName: otherName || '卖家'
    })
}

function localConversations() {
    const me = currentUser()
    const myId = me ? String(me.id) : null
    const sessions = ensureChatSeed()
    const list = []
    Object.keys(sessions).forEach(key => {
        const msgs = sessions[key] || []
        if (!msgs.length) return
        const parts = key.split('_')
        if (myId != null && parts.indexOf(myId) < 0) return
        const otherId = myId != null ? (parts[0] === myId ? parts[1] : parts[0]) : parts[parts.length - 1]
        const other = allUsers().find(u => String(u.id) === String(otherId))
        const name = other ? (other.nickname || other.username) : ('用户' + otherId)
        const av = other ? parseAvatar(other.avatar, name) : null
        const last = msgs[msgs.length - 1]
        const unread = msgs.filter(m => String(m.toId) === String(myId) && !m.read).length
        list.push({
            userId: otherId,
            name: name,
            avatarText: av ? av.emoji : name.charAt(0),
            avatarBg: av ? av.bg : '#409EFF',
            lastMessage: last.text,
            time: shortTime(last.time),
            unread: unread
        })
    })
    list.sort((a, b) => {
        const ka = Object.keys(sessions).find(k => k.indexOf(myId) >= 0 && k.split('_').indexOf(a.userId) >= 0) || ''
        const kb = Object.keys(sessions).find(k => k.indexOf(myId) >= 0 && k.split('_').indexOf(b.userId) >= 0) || ''
        const ta = (sessions[ka] || []).slice(-1)[0]
        const tb = (sessions[kb] || []).slice(-1)[0]
        return String((tb && tb.time) || '').localeCompare(String((ta && ta.time) || ''))
    })
    return Promise.resolve({ code: 200, data: list, source: 'local' })
}

function formatNow() {
    const d = new Date()
    const p = n => (n < 10 ? '0' + n : '' + n)
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
        ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}

module.exports = api
